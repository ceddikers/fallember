'use strict';
// The interface kit (plan 40, docs/ui-kit.md): the look the user approved in the concept (tools/proto/kit.js, 2026-12-11)
// for the whole game. Forged steel, embers, sword cuts and the party's own pictures, with the feel of Persona 5 Royal.
// Pieces only: each screen draws itself with them. Drawing never touches the fight clock (plan 40, the timing rule).

// The clock and the screen the kit's motion reads, the keys a click presses, and where the menu art is
const UIK = {
  get t() { return App.uiT || 0; },
  get name() { return App.screen + (App.screen === 'run' && typeof RunUI !== 'undefined' ? ':' + RunUI.mode : ''); },
  key(code) { padSend('keydown', code); padSend('keyup', code); },
  trans: null, home: null, debugHits: false,
  art: (document.currentScript ? document.currentScript.src : '').replace(/js\/uikit\.js.*$/, 'art/menu/'),
};
// The concept's kit (2026-12-11): the user saw the menu prototype and asked to take the look to the whole game, "the
// entire menu screen and setting out for a fight and the map and fight ui". Persona 5 Royal's FEEL (tilt, poses, punch,
// every change a motion) built from Fallember's own pieces: coal slabs, sword cuts, ember, its title letters, the party's
// pictures and eye strips. Not wired into the game: tools/proto/index.html runs it.
//
// Everything is drawn on the 640 x 360 sheet (UI.g) and shown without smoothing.

const UW = AW, UH = AH;          // (not W and H: tool pages use those names)
const COAL = HY.coal, HOT = HY.hot, RED = '#b0361c', CREAM = '#f4e6cc', INK = '#120d0e';
const PARTY_KINDS = ['hero', 'mage', 'duelist', 'archer', 'healer'];

const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
const [LC, LG] = mk(UW, UH), [PC, PG] = mk(UW, UH), [CC, CG] = mk(200, 320);

// a picture enlarged n times without smoothing; tint: the same shape in one colour (outlines, shadows)
const picCache = new Map();
// The new menu art (2026-12-11, the user's pictures cut by tools/cutart.py into tools/proto/art): drawn at its own
// size where the old pictures were doubled, and its half-size cut where they were drawn as they are.
const NEW_ART = {};
const newArtName = name => {
  let m = /^half\.(\w+)\.(\d)$/.exec(name);
  if (m) return `${m[1]}-menu-${m[2]}`;
  m = /^full\.(\w+)\.(stand|action|victory)$/.exec(name);
  if (m) return m[2] === 'victory' ? `${m[1]}-victory` : `${m[1]}-card-${m[2] === 'stand' ? 0 : 1}`;
  return null;
};
function loadNewArt() {
  for (const w of PARTY_KINDS) for (const b of ['menu-0', 'menu-1', 'menu-2', 'menu-3', 'card-0', 'card-1', 'victory']) for (const s of ['', '-s']) {
    const im = new Image(), k = `${w}-${b}${s}`; NEW_ART[k] = im; im.src = UIK.art + k + '.png';
  }
}
const newArtReady = () => Object.values(NEW_ART).every(im => im.complete);
function artFor(name, n) {
  const b = newArtName(name), im = b && NEW_ART[b + (n >= 2 ? '' : '-s')];
  return im && im.complete && im.naturalWidth ? im : null;
}
function pic(name, n = 1, tint) {
  const key = name + n + (tint || '');
  if (picCache.has(key)) return picCache.get(key);
  const nu = artFor(name, n), im = nu || PicArt.get(name);
  if (!im) return null;
  if (nu) n = 1;
  const [c, g] = mk(im.naturalWidth * n, im.naturalHeight * n);
  g.drawImage(im, 0, 0, c.width, c.height);
  if (tint) { g.globalCompositeOperation = 'source-in'; g.fillStyle = tint; g.fillRect(0, 0, c.width, c.height); }
  picCache.set(key, c);
  return c;
}
// a picture with the look every pose has here: a dark shadow, a red one, a cream outline
function posed(g, name, n, x, y, o = {}) {
  const im = pic(name, n);
  if (!im) return null;
  const side = o.side || 1, put = (c, dx, dy) => {
    if (o.flip) { g.save(); g.translate(Math.round(x + dx) + c.width, Math.round(y + dy)); g.scale(-1, 1); g.drawImage(c, 0, 0); g.restore(); }
    else g.drawImage(c, Math.round(x + dx), Math.round(y + dy));
  };
  if (o.alpha !== undefined) g.globalAlpha = o.alpha;
  // (its own look) a dark cast shadow and a low ember glow behind; then a dark outline, and the fire's light catching
  // one side as a hot rim (the light in every picture comes from the right, the fire)
  const ol = o.outline === undefined ? true : o.outline, on = artFor(name, n) ? 1 : n;
  if (o.shadow !== false) { put(pic(name, n, '#05040a'), 12 * side, 8); put(pic(name, n, '#3a120c'), -8 * side + (o.sway || 0), 4); }
  if (ol) {
    for (const [dx, dy] of [[-on, 0], [on, 0], [0, -on], [0, on]]) put(pic(name, n, INK), dx, dy);
    put(pic(name, n, HOT[3]), 2 * on, 0); put(pic(name, n, HOT[1]), on, -on);
  }
  put(im, 0, 0);
  if (o.dim) { put(pic(name, n, 'rgba(8,6,7,' + o.dim + ')'), 0, 0); }
  g.globalAlpha = 1;
  return im;
}

// The game's title letters at n times, one flat colour, an outline, and sheared (y moves by `shear` per x):
// tilted words that stay on the pixel grid. o.hollow draws only the outline; o.font 'S' the small letters.
const textCache2 = new Map();
function bigText(s, n, fill, o = {}) {
  s = String(nameIn(s));
  const key = [s, n, fill, o.outline, o.shear, o.track, o.hollow, o.ow, o.font].join('|');
  const cached = textCache2.get(key);
  if (cached) { cached.used = true; return cached; }
  const FT = o.font === 'S' ? FONT_S : FONT_E, L = lettersOf(s, FT, o.track || 0);
  let p = { w: L.w + 2, h: FT.cap + 2 }; p.m = new Uint8Array(p.w * p.h);
  for (const [g, gx] of L.out) g.rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') p.m[(1 + g.y + j) * p.w + 1 + gx + i] = 1; });
  for (let q = n; q > 1;) { const f = q % 3 === 0 ? 3 : 2; p = scaleMask(p, f); q /= f; }
  const sh = o.shear || 0, ow = o.outline ? (o.ow || 1) : 0, pad = ow + 1, extra = Math.ceil(Math.abs(sh) * p.w);
  const w = p.w + pad * 2, h = p.h + pad * 2 + extra;
  const dy = x => Math.round(sh < 0 ? extra + sh * x : sh * x);
  const [c, g] = mk(w, h), img = g.createImageData(w, h), px = new Uint32Array(img.data.buffer);
  const F = packRGB(...cssRGB(fill).slice(0, 3)), O = o.outline ? packRGB(...cssRGB(o.outline).slice(0, 3)) : 0;
  // (2026-12-30: the outline spread from the letters a column and a row at a time, not looked for round every dot)
  const ink = new Uint8Array(w * h), col = ow ? new Uint8Array(w * h) : null;
  for (let x = 0; x < p.w; x++) {
    const X = x + pad, y0 = pad + dy(x);
    for (let y = 0, k = x, i = y0 * w + X; y < p.h; y++, k += p.w, i += w) if (p.m[k] === 1) {
      ink[i] = 1; if (!o.hollow) px[i] = F;
      if (ow) for (let j = -ow, q = i - ow * w; j <= ow; j++, q += w) col[q] = 1;
    }
  }
  if (ow) for (let i = 0; i < col.length; i++) if (col[i]) for (let j = -ow; j <= ow; j++) if (!ink[i + j]) px[i + j] = O;
  g.putImageData(img, 0, 0);
  const T = { c, w, h, pad, tw: p.w, th: p.h, extra };
  return keepText(textCache2, key, T);
}
const drawT = (g, T, x, y) => g.drawImage(T.c, Math.round(x - T.pad), Math.round(y - T.pad));
// big words in one call: txt(g, s, x, y, n, fill, o) with o.align 'left' | 'center' | 'right'
function txt(g, s, x, y, n, fill, o = {}) {
  const T = bigText(s, n, fill, o);
  drawT(g, T, o.align === 'center' ? x - T.tw / 2 : o.align === 'right' ? x - T.tw : x, y);
  return T.tw;
}
// small words on any context (uiText draws on UI.g)
function small(g, s, x, y, o = {}) { const save = UI.g; UI.g = g; const w = uiText(s, x, y, o); UI.g = save; return w; }

// a slab leaning by `lean` over its height, filled row by row so its edges stay crisp; tip: a blade point at the right end
function slab(g, x, y, w, h, lean, color, tip = 0) {
  g.fillStyle = color;
  // (2026-12-30: rows that are alike go down as one)
  const X = Math.round(x), Y = Math.round(y), W = Math.round(w), m = (h - 1) / 2; let j0 = 0, a = 0, b = 0, j = 0;
  for (; j < h; j++) {
    const xo = Math.round(lean * (1 - j / h)), t = tip ? Math.round(tip * Math.abs(j - m) / Math.max(1, m)) : 0;
    if (j && (!lean || xo !== a || t !== b)) { g.fillRect(X + a, Y + j0, W - b, j - j0); j0 = j; }
    a = xo; b = t;
  }
  if (j) g.fillRect(X + a, Y + j0, W - b, j - j0);
}
// a forged blade: a slab filled row by row in the colour fn(j, h) gives each row (steel bevel on top, a hot edge
// along the bottom), with the same lean and point as slab()
function blade(g, x, y, w, h, lean, tip, fn) {
  // (2026-12-30: rows that are alike go down as one)
  const X = Math.round(x), Y = Math.round(y), W = Math.round(w), m = (h - 1) / 2; let j0 = 0, a = 0, b = 0, c = null, j = 0;
  for (; j < h; j++) {
    const xo = Math.round(lean * (1 - j / h)), t = tip ? Math.round(tip * Math.abs(j - m) / Math.max(1, m)) : 0, q = fn(j, h);
    if (j && (xo !== a || t !== b || q !== c)) { g.fillStyle = c; g.fillRect(X + a, Y + j0, W - b, j - j0); j0 = j; }
    a = xo; b = t; c = q;
  }
  if (j) { g.fillStyle = c; g.fillRect(X + a, Y + j0, W - b, j - j0); }
}
// heated steel: a pale bevel, dark steel going darker, and the cutting edge glowing ember-hot
const steel = (j, h) => (j === 0 ? '#7e6a66' : j === 1 ? '#45383a' : j >= h - 1 ? HOT[1] : j >= h - 2 ? HOT[2] : j >= h - 3 ? HOT[3] : j < h / 2 ? '#2b2124' : '#211a1c');
// copies a layer onto the sheet with each column moved up or down: the whole layer tilts and stays pixel-sharp
function shearBlit(src, slope, pivot, g = UI.g, x0 = 0, x1 = UW) {
  // Neighbouring columns often land on the same row. Copy that exact strip
  // once, keeping the same pixel steps at either end of the slope.
  for (let x = x0; x < x1;) {
    const start = x, d = Math.round((x - pivot) * slope);
    do { x++; } while (x < x1 && Math.round((x - pivot) * slope) === d);
    g.drawImage(src, start, 0, x - start, UH, start, d, x - start, UH);
  }
}
const ease = (q, d) => { const k = clamp(q / d, 0, 1); return 1 - Math.pow(1 - k, 3); };
const back = (q, d, c = 1.45) => { const k = clamp(q / d, 0, 1); return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const snd = n => { if (snd.mute) return; try { Sfx.real(n); } catch (e) {} };

// ---------------------------------------------------------------- the mouse (ease of use: everything works by mouse too)
// Each frame the screens mark what can be pointed at: hit(x, y, w, h, to, o). Pointing at one makes it the chosen one
// (to()), clicking it chooses it (o.click, or Enter). Right click is back (Escape); the wheel is up and down.
const Mouse = { x: -99, y: -99, hits: [], last: [], hoverId: null };
function hit(x, y, w, h, to, o = {}) { Mouse.hits.push({ x, y, w, h, to, click: o.click, id: o.id || [UIK.name, Math.round(x), Math.round(y)].join(':') }); }
const mouseIn = (x, y, w, h) => Mouse.x >= x && Mouse.x < x + w && Mouse.y >= y && Mouse.y < y + h;
function hitAt(x, y) { for (let i = Mouse.last.length - 1; i >= 0; i--) { const q = Mouse.last[i]; if (x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h) return q; } return null; }
// move the choice to i by pressing a key quietly until it is there (so a screen's own key rules decide what changes)
function steer(get, i, key = 'ArrowDown', max = 16) {
  if (get() === i) return;
  snd.mute = true;
  try { for (let k = 0; k < max && get() !== i; k++) UIK.key(key); } finally { snd.mute = false; }
  snd('uiMove');
}
// back to where a sub-screen was opened from (the Gate or the pause menu)

// ---------------------------------------------------------------- sparks

const Sparks = {
  list: [],
  burst(x, y, n, dir = 1, col) {
    for (let i = 0; i < n; i++) {
      const a = (Math.random() - 0.5) * 1.4, v = 40 + Math.random() * 110;
      this.list.push({ x, y, vx: Math.cos(a) * v * dir, vy: Math.sin(a) * v * 0.6 - 40 - Math.random() * 50, l: 0.45 + Math.random() * 0.5, a: 0, col, w: Math.random() * 6 });
    }
  },
  step(dt) { for (const p of this.list) { p.a += dt; p.x += (p.vx + Math.sin(p.a * 9 + p.w) * 14) * dt; p.y += p.vy * dt; p.vy -= 30 * dt; p.vx *= 0.9; } this.list = this.list.filter(p => p.a < p.l); },
  draw(g) { for (const p of this.list) { const k = p.a / p.l; g.fillStyle = p.col ? p.col[Math.min(2, Math.floor(k * 3))] : k < 0.3 ? HOT[0] : k < 0.6 ? HOT[1] : HOT[2]; g.fillRect(Math.round(p.x), Math.round(p.y), 1, k < 0.3 ? 2 : 1); } },
};

// ---------------------------------------------------------------- the backdrop every menu sits on

// (2026-12-30) This ground took 29,000 single dots a picture, most of what every menu cost: 15 to 20 ms on a busy computer. What repeats is kept as pictures
// and put down whole, dot for dot the same.
// the band's solid dots: its dither, the hot hairlines and the sparks on them (HOT is the colour of whoever's page it is)
function bandDots(right, bx, cx, w0) {
  const M = bandDots.M || (bandDots.M = new Map()), key = (right ? 'r' : 'l') + bx + HOT[3]; let c = M.get(key); if (c) return c;
  if (M.size > 11) M.clear(); let g; [c, g] = mk(UW, UH);
  for (let y = 0; y < UH; y++) {
    const c = cx(y);
    g.fillStyle = '#28110f'; for (let x = 0; x < 70; x += 2) if (bayer(x + (y & 1), y) < 0.5) g.fillRect(Math.round(c + 50 + x + (y & 1)), y, 1, 1);
    g.fillStyle = '#6a1c10'; g.fillRect(Math.round(c), y, 1, 1); g.fillRect(Math.round(c + w0), y, 1, 1);
    if (hash2(y, 3, 1) < 0.12) { g.fillStyle = HOT[3]; g.fillRect(Math.round(c + w0 + 1), y, 1, 1); }
  }
  M.set(key, c); return c;
}
// one dash of a slash line, rows y0 to y1 of the fifteen that start at top: only so many steps are possible, and each is kept
function slashDash(g, off, sl, y0, y1, top) {
  if (y1 <= y0) return; const D = slashDash.D || (slashDash.D = { M: new Map(), n: 0, cg: mk(480, 256) }), at = j => Math.round(off + (top + j) * sl), x0 = at(0), dir = sl < 0 ? -1 : 1;
  let sig = sl < 0 ? 1 : 0, was = x0; for (let j = 1; j < 15; j++) { const x = at(j); sig = sig << 1 | (x !== was ? 1 : 0); was = x; }
  let n = D.M.get(sig);
  if (n === undefined) {
    if (D.n >= 768) { D.M.clear(); D.n = 0; D.cg[1].clearRect(0, 0, 480, 256); } n = D.n++; D.M.set(sig, n);
    const q = D.cg[1], ax = (n % 48) * 10 + (dir < 0 ? 9 : 0), ay = Math.floor(n / 48) * 16; q.fillStyle = '#211617'; for (let j = 0; j < 15; j++) q.fillRect(ax + at(j) - x0, ay + j, 1, 1);
  }
  const l = dir < 0 ? x0 - 9 : x0; if (l < -10 || l >= UW) return;
  g.drawImage(D.cg[0], (n % 48) * 10, Math.floor(n / 48) * 16 + y0 - top, 10, y1 - y0, l, y0, 10, y1 - y0);
}
// the rows the forge's glow is made of
function footRows() {
  if (footRows.c) return footRows.c; const [c, g] = mk(UW, 18), col = ['', '#2a0e0a', '#4a160c'];
  for (let odd = 0; odd < 2; odd++) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) for (let x = odd; x < UW; x += 2) { const s = (x - odd) & 2 ? b : a; if (s) { g.fillStyle = col[s]; g.fillRect(x, (odd * 3 + a) * 3 + b, 1, 1); } }
  return (footRows.c = c);
}
function backdrop(lean, word, wordAge, wordX, o = {}) {
  const g = UI.g, t = UIK.t;
  if (!o.clear) { g.fillStyle = COAL[0]; g.fillRect(0, 0, UW, UH); }
  // the ember band: a broad cut leaning across the screen, a hot hairline on each side
  if (o.band !== false) {
    const cx = y => (lean > 0 ? (o.bandX || 400) - y * 0.55 : (o.bandX || 240) + y * 0.55), w0 = 170;
    // (two see-through fills, rows that are alike as one; everything solid on them comes from a picture)
    for (const [col, dx, w] of [[o.clear ? 'rgba(21,10,11,0.75)' : '#150a0b', 0, w0], [o.clear ? 'rgba(31,14,14,0.75)' : '#1f0e0e', 26, w0 - 52]]) {
      g.fillStyle = col; let y0 = 0, a = Math.round(cx(0) + dx);
      for (let y = 1; y <= UH; y++) { const b = y < UH ? Math.round(cx(y) + dx) : NaN; if (b !== a) { g.fillRect(a, y0, w, y - y0); y0 = y; a = b; } }
    }
    g.drawImage(bandDots(lean > 0, o.bandX || (lean > 0 ? 400 : 240), cx, w0), 0, 0);
  }
  // thin slash lines drifting along the band
  g.fillStyle = '#211617';
  for (let k = 0; k < 6; k++) {
    const off = ((t * (10 + k * 3) + k * 151) % 820) - 90;
    for (let y = -((k * 7) % 23); y < UH; y += 23) slashDash(g, off, lean > 0 ? -0.55 : 0.55, Math.max(0, y), Math.min(UH, y + 15), y);
  }
  // the giant word behind everything, cropped by the screen, drifting
  if (word) {
    const T = bigText(word, o.wordN || 8, '#1a0e0f', { outline: '#2c1314', shear: -0.12, ow: 2 }), k = ease(wordAge, 0.35);
    drawT(g, T, wordX + (1 - k) * 70 * lean - ((t * 5) % 30) * lean, o.wordY === undefined ? 6 : o.wordY);
  }
  embers(g, t, 46);
  if (o.foot !== false) {
    // the forge's glow coming up from below the screen, dithered, breathing slowly
    const br = 0.85 + Math.sin(t * 1.3) * 0.15;
    for (let y = UH - 70; y < UH; y++) {
      const d = (y - (UH - 70)) / 70 * br, x = y & 1, m = d * 0.75, h = d * 0.3;
      // (the dither repeats every four dots, so a row is one of a few pictures: which of its two kinds of dots are lit, and how)
      const a = bayer(x, y) < m ? (bayer(x + 1, y) < h ? 2 : 1) : 0, b = bayer(x + 2, y) < m ? (bayer(x + 3, y) < h ? 2 : 1) : 0;
      if (a || b) g.drawImage(footRows(), 0, (x * 3 + a) * 3 + b, UW, 1, 0, y, UW, 1);
    }
    // ash: grey flakes falling slowly, the other way from the embers
    for (let i = 0; i < 22; i++) {
      const sp = 6 + hash2(i, 5, 4) * 10, y = ((t * sp + hash2(i, 6, 4) * (UH + 20)) % (UH + 20)) - 10, x = (hash2(i, 7, 4) * UW + t * 6 + Math.sin(t + i) * 6) % UW;
      g.fillStyle = i % 3 ? '#3a3234' : '#5a5052'; g.fillRect(Math.round(x), Math.round(y), i % 4 ? 1 : 2, 1);
    }
  }
}
function embers(g, t, n) {
  for (let i = 0; i < n; i++) {
    const sp = 8 + hash2(i, 1, 4) * 22, y = UH + 10 - ((t * sp + hash2(i, 2, 4) * (UH + 20)) % (UH + 20));
    const x = hash2(i, 3, 4) * UW + Math.sin(t * 1.3 + i) * 4, f = (t * 3 + i) % 1;
    g.fillStyle = f < 0.15 ? HOT[1] : i % 3 ? HOT[3] : HOT[2];
    g.fillRect(Math.round(x), Math.round(y), 1, 1);
    if (i % 7 === 0) g.fillRect(Math.round(x), Math.round(y) + 1, 1, 1);
  }
}

// a word whose letters pop in one by one, at uneven heights; first: the first letter's colour
function popWord(g, s, x, y, n, age, color, first, o = {}) {
  const L = lettersOf(s, FONT_E, o.track === undefined ? 1 : o.track), jag = [0, -2, 1, -1, 2, 0, -1, 1], ch = s.replace(/ /g, '');
  L.out.forEach(([gl, gx], j) => {
    const k = ease(age - j * 0.028, 0.13);
    if (k <= 0) return;
    drawT(g, bigText(ch[j], n, j === 0 && first ? first : color, o.outline ? { outline: o.outline } : {}), x + gx * n, y + jag[j % 8] - (1 - k) * 12);
  });
  return L.w * n;
}

// a list of tilted command slabs: the chosen one a cream blade that punches out. Drawn flat on the layer and then
// tilted. A row's optional drawTop(g, x, y, width) receives its animated top edge before the tilt.
// rows: [{k, dim}], at: {x, y, step, stag, slope, side, n}, sel, selT, openAge. Returns where the chosen tip is.
function cmdList(rows, at, sel, selT, openAge) {
  if (!cmdList.glide) cmdList.glide = {};
  const t = UIK.t, side = at.side || 1, n = at.n || 2, rh = 14 * n, rowH = rh + 0;
  LG.clearRect(0, 0, UW, UH);
  let tip = null;
  // the rows under the chosen one step down to make room for its taller blade
  // (2026-12-12) the chosen row's big word shrinks a step at a time until it fits at.maxW (it ran under the Forge's panel)
  let n2 = at.n2 || n + 1;
  if (at.maxW && sel >= 0 && rows[sel]) { const m = rows[sel], tw = k => lettersOf(m.k, FONT_E, 1).w * k; while (n2 > n && (sel * (at.stag || 0)) + 18 + tw(n2) + 56 + (m.tag ? uiTextW(m.tag) + 14 : 0) > at.maxW) n2--; }
  const h2 = at.selH || 12 * n2 + 6;
  const push = at.selH ? at.extra : Math.max(0, h2 - at.step + 6) * ease(t - selT, 0.18);
  const place = i => {
    const inK = back(openAge - 0.08 - i * 0.035, 0.3);
    return [at.x + i * (at.stag || 0) - (1 - inK) * 240 * side, at.y + i * at.step + (sel >= 0 && i > sel ? push : 0) - (sel >= 0 && i < sel ? 3 : 0)];
  };
  const tagW = m => (m.tag ? uiTextW(m.tag) + 14 : 0) + (m.pip ? 12 : 0);
  // (2026-12-16) a row's pip: a small diamond in a colour, left of its tag (Simon's Mark builders and spenders)
  const pip = (m, rx, cy, dim) => { if (!m.pip) return; const px0 = Math.round(rx - (m.tag ? uiTextW(m.tag) + 6 : 0) - 4), c = dim ? '#5a4a46' : m.pip;
    LG.fillStyle = COAL[0]; for (let d = -4; d <= 4; d++) { const k = 4 - Math.abs(d); LG.fillRect(px0 - k, Math.round(cy) + d, 2 * k + 1, 1); }
    LG.fillStyle = c; for (let d = -3; d <= 3; d++) { const k = 3 - Math.abs(d); LG.fillRect(px0 - k, Math.round(cy) + d, 2 * k + 1, 1); }
    LG.fillStyle = '#ffffff'; if (!dim) LG.fillRect(px0 - 1, Math.round(cy) - 2, 1, 1); };
  rows.forEach((m, i) => {
    if (i === sel) return;
    const [x, y] = place(i), T = bigText(m.k, n, m.dim ? '#6a5a54' : m.col || '#cbb9a6', { outline: COAL[0] }), w = Math.max(at.minW || 0, T.tw + 34 + tagW(m));
    const bx = side > 0 ? x : x + (at.w || 150) - w;
    if (at.get) hit(bx, y + Math.round((bx + w / 2 - at.x) * (at.slope || 0)) - 2, w, Math.max(rowH, at.step - 2), () => steer(at.get, i, at.key), { id: 'row' + i + UIK.name });
    slab(LG, bx, y, w, rowH, 8, '#191213');
    slab(LG, bx, y + rowH, w - 8, 2, 0, '#3a1a16');
    if (m.drawTop) m.drawTop(LG, Math.round(bx) + 8, Math.round(y), w);
    if (m.num) small(LG, m.num, bx + (m.num.length > 1 ? 2 : 8), y + rowH - 4, { color: m.dim ? '#6a5a54' : HOT[1] });          // (2026-12-12) the key that picks it
    else { LG.fillStyle = m.dim ? '#3a2a26' : HOT[3]; LG.fillRect(Math.round(bx + 8), y + 6, 2, rowH - 12); }
    drawT(LG, T, bx + 18, y + Math.round((rowH - T.th) / 2));
    if (m.tag) small(LG, m.tag, bx + w - 10, y + rowH - 4, { color: HOT[2], align: 'right' });
    pip(m, bx + w - 10, y + rowH / 2, m.dim);
  });
  if (sel >= 0 && rows[sel] && !at.hideSel) {
    const m = at.selTag === false ? Object.assign({}, rows[sel], { tag: '' }) : rows[sel], age = t - selT, kk = back(age, 0.3, 1.4), [x0, y0] = place(sel);
    // (smoother) the blade glides from the row it was on to the new one instead of jumping
    const key = at.x + ',' + at.y, G = cmdList.glide[key] || (cmdList.glide[key] = { sel, selT, y: y0, from: y0 });
    if (G.selT !== selT) { G.from = G.y; G.sel = sel; G.selT = selT; }
    const gy = UIK.t - selT > 1e-6 && G.from !== undefined ? G.from + (y0 - G.from) * ease(age, 0.11) : y0; G.y = gy;
    const x = x0 + (at.punch === undefined ? 18 : at.punch) * kk * side, y = Math.round(gy) - 3, T = bigText(m.k, n2, INK, {}), w = Math.max(at.minSel || at.minW || 0, T.tw + (at.pad || 56) + tagW(m)), bx = side > 0 ? x : x + (at.w || 150) - w;
    const bw = w * ease(age, 0.1) + 10;
    if (at.get) hit(bx, y + Math.round((bx + w / 2 - at.x) * (at.slope || 0)), w, h2, () => {}, { id: 'row' + sel + UIK.name });
    slab(LG, bx + 4 * side, y + 4, bw, h2, 12, '#05040a', 12);
    blade(LG, bx, y, bw, h2, 12, 12, steel);
    if (m.drawTop && bw > 12) m.drawTop(LG, Math.round(bx) + 12, y, Math.round(bw) - 12);
    // a bright quench running along the hot edge, over and over
    const qx = bx + ((age * 220) % (bw + 60)) - 30;
    for (let j = 1; j <= 2; j++) { LG.fillStyle = j === 1 ? HOT[0] : HOT[1]; const xo = Math.round(12 * (1 - (h2 - j) / h2)); LG.fillRect(Math.round(Math.max(bx + xo, qx)), y + h2 - j, Math.max(0, Math.round(Math.min(16, bx + bw - 14 - qx))), 1); }
    // the ember mark at the hilt end
    if (m.num) small(LG, m.num, bx + (m.num.length > 1 ? 6 : 10), y + Math.round(h2 / 2) + 3, { color: HOT[1] });
    else { const mx = Math.round(bx + 12), my = Math.round(y + h2 / 2 - 1), f = 0.6 + Math.sin(t * 6) * 0.4; LG.fillStyle = f > 0.5 ? HOT[1] : HOT[2]; LG.fillRect(mx - 1, my - 3, 3, 7); LG.fillRect(mx - 3, my - 1, 7, 3); LG.fillStyle = HOT[0]; LG.fillRect(mx, my, 1, 1); }
    popWord(LG, m.k, bx + 22, y + Math.round((h2 - 3 - 10 * n2) / 2), n2, age, m.col || HOT[0], null, { outline: HOT[4] });
    // The compact combat list only has four pixels before the next label.
    const trail = at.selH && sel < rows.length - 1 ? 2 : 6;
    const save = UI.g; UI.g = LG; uiTrail(bx - 6, y + h2 + trail, Math.round(w * 0.8), ease(age, 0.2)); UI.g = save;
    if (m.tag) small(LG, m.tag, bx + w - 6, y + h2 - 6, { color: HOT[1], align: 'right' });
    pip(m, bx + w - 6, y + h2 - 9, m.dim);
    tip = { x: side > 0 ? bx + w + 6 : bx, y: y + h2 / 2, box: { x: bx, y: y + Math.round((bx + w / 2 - at.x) * (at.slope || 0)), w, h: h2, n: n2 } };
  }
  shearBlit(LC, at.slope || 0, at.x);
  if (tip) { tip.y += Math.round((tip.x - at.x) * (at.slope || 0)); if (UIK.t - selT < 0.04 && cmdList.last !== selT) { cmdList.last = selT; Sparks.burst(tip.x, tip.y, 12, side); } }
  return tip;
}

// the line along the foot: what the choice does, in plain words, and the keys
function footBar(say, keys, o = {}) {
  const g = UI.g, dk = o.deny ? uiDeny(UIK.t - o.deny) : 0;
  slab(g, -10, 326, UW + 20, 22, 10, COAL[0]);
  g.fillStyle = HOT[3]; g.fillRect(0, 325, UW, 1); g.fillStyle = HOT[4]; g.fillRect(0, 326, UW, 1);
  if (say) uiText(say, 24 + dk, 341, { color: CREAM });
  if (keys) keyButtons(keys, UW - 18, 341);
}
// the key hints along the foot, right-aligned; ESC / ENTER / TAB ones are buttons too
function keyButtons(keys, xr, y) {
  const parts = keys.split(/ {3,}/).map(p => p.trim().replace(/ +/g, ' ')), gap = 16, ws = parts.map(p => uiTextW(p)), total = ws.reduce((a, b) => a + b, 0) + gap * (parts.length - 1);
  let x = xr - total;
  parts.forEach((p, i) => {
    const k0 = p.trim().split(/\s+/)[0], code = { ESC: 'Escape', ENTER: 'Enter', TAB: 'Tab' }[k0];
    const over = code && mouseIn(x - 4, y - 10, ws[i] + 8, 14);
    if (code) hit(x - 4, y - 10, ws[i] + 8, 14, () => {}, { click: () => UIK.key(code), id: 'key' + k0 });
    if (over) { UI.g.fillStyle = HOT[3]; UI.g.fillRect(x - 3, y + 3, ws[i] + 6, 1); }
    uiText(p, x, y, { color: over ? HOT[0] : code ? HY.body : HY.dim });
    x += ws[i] + gap;
  });
}
// a big tilted screen title on a red slab, top left
function titleSlab(word, age, o = {}) {
  const g = UI.g, k = back(age, 0.3), n = o.n || 4, T = bigText(word, n, CREAM, { outline: INK, ow: 2, shear: -0.06 });
  const x = -10 - (1 - k) * 260;
  blade(g, x, 10, T.tw + 70, 12 * n + 6, 16, 14, steel);
  drawT(g, T, x + 30, 8);
  return T.tw + 60;
}

// a blade-shaped bar on any context
function bar(g, x, y, w, h, k, col, lag) { const save = UI.g; UI.g = g; uiBar(x, y, w, h, k, col, lag); UI.g = save; }

// ---------------------------------------------------------------- the screen switcher and its cuts

// The transitions (plan 40 picks one per job):
// 'cut' (a hot line sweeps and the new screen is behind it), 'strips' (the five eye strips slam across), 'wipe'
// (coal sweeps over, then the new screen cuts open), 'flash' (a white slash, for fights).
// all five eye strips slam across, one after another, then leave the other way
function drawStrips(age, who = PARTY_KINDS) {
  const g = UI.g, bh = Math.ceil(UH / who.length);
  who.forEach((k0, k) => {
    const im = PicArt.get('cutin.' + k0), dir = k % 2 ? -1 : 1;
    let x = dir * (1 - ease(age - k * 0.045, 0.16)) * (UW + 40);
    if (age > 0.62) x = -dir * ease(age - 0.62 - k * 0.035, 0.16) * (UW + 40);
    const y = k * bh;
    for (let j = 0; j < bh; j++) { g.fillStyle = j < 3 || j > bh - 4 ? HOT[3] : COAL[0]; g.fillRect(Math.round(x + (bh - j) * 0.4 * dir) - 30, y + j, UW + 60, 1); }
    if (im) g.drawImage(im, Math.round(x), y + Math.round((bh - im.naturalHeight) / 2));
    g.fillStyle = HOT[0]; g.fillRect(Math.round(x) - 30, y, UW + 60, 1);
  });
}
// coal sweeps over along a leaning line (out), the new screen opens behind its own cut
function drawWipe(age, d = 0.22) {
  const g = UI.g, k = ease(age, d);
  for (let y = 0; y < UH; y++) {
    const b = Math.round(-150 + k * (UW + 320) - (UH - y) * 0.45);
    g.fillStyle = COAL[0]; g.fillRect(0, y, b, 1);
    g.fillStyle = HOT[0]; g.fillRect(b, y, 2, 1); g.fillStyle = HOT[2]; g.fillRect(b + 2, y, 1, 1);
  }
}
// a screen opening: a hot cut runs across and everything behind it is there
function coverOpen(open, side = 1) {
  if (open > 0.4) return;
  const g = UI.g, k = ease(open, 0.34);
  for (let y = 0; y < UH; y++) {
    const b = Math.round(-120 + k * (UW + 300) - y * 0.45);
    g.fillStyle = COAL[0];
    if (side > 0) g.fillRect(b, y, UW, 1); else g.fillRect(0, y, UW - b, 1);
    const ex = side > 0 ? b : UW - b;
    g.fillStyle = HOT[0]; g.fillRect(ex - 1, y, 2, 1); g.fillStyle = HOT[2]; g.fillRect(ex + side * 2, y, 1, 1);
  }
}
// into a fight: a white-hot slash splits the screen, the halves slide apart
function drawFlash(age) {
  const g = UI.g;
  if (age < 0.28) {
    const k = ease(age, 0.12);
    g.fillStyle = 'rgba(5,4,10,' + Math.min(1, age / 0.1) + ')'; g.fillRect(0, 0, UW, UH);
    for (let y = 0; y < UH; y++) { const x = Math.round(UW * 1.1 - y * 1.2 - (1 - k) * 500); g.fillStyle = HOT[0]; g.fillRect(x - 2, y, 4, 1); g.fillStyle = HOT[1]; g.fillRect(x + 2, y, 2, 1); }
  } else {
    const k = ease(age - 0.28, 0.3);
    for (let y = 0; y < UH; y++) {
      const x = Math.round(UW * 1.1 - y * 1.2), sp = k * 420;
      g.fillStyle = COAL[0]; g.fillRect(0, y, Math.max(0, x - sp), 1); g.fillRect(x + sp, y, UW, 1);
      g.fillStyle = HOT[1]; g.fillRect(Math.round(x - sp), y, 1, 1); g.fillRect(Math.round(x + sp), y, 1, 1);
    }
  }
}

// ---------------------------------------------------------------- the mouse in the game
// A screen drawn with the kit marks what can be pointed at with hit(); main.js calls uikitFrameStart before a frame
// is drawn and uikitFrameEnd after, and asks uikitMouse(...) first when the mouse moves or clicks.
function uikitFrameStart() { Mouse.hits = []; }
function uikitFrameEnd() { Mouse.last = Mouse.hits; }
// 'move' | 'click' | 'right' at sheet x, y: true when a kit hit took it
function uikitMouse(kind, x, y) {
  Mouse.x = x; Mouse.y = y;
  const h = hitAt(x, y);
  if (!h) { Mouse.hoverId = null; return false; }
  if (kind === 'right') return false;
  if (h.id !== Mouse.hoverId) { h.to(); Mouse.hoverId = h.id; }
  if (kind === 'click') (h.click || (() => UIK.key('Enter')))();
  return true;
}
loadNewArt();          // (the user's menu pictures, art/menu/: ready a moment after the page opens)
