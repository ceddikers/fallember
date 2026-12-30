'use strict';
// Numbers and words over the fighters (v0.8.6).
//
// The user: "numbers can be more stylized, and ill want each char to have their own kind of persona
// style/color". Every fighter's damage is lettered in that fighter's own hand:
//   the hero      embers: leaning forward like his cuts, pale gold at the top and burning at the foot, a
//                 hot sword-cut drawn under a clean hit
//   the golem     cut stone: upright and heavy, cold grey with its amber runes under it
//   the Tusker    tusk and blood: leaning back, ivory running to rust
//   the Duskwing  dusk: thin and leaning hard, violet with the red of its ruff at the foot
// A new fighter needs one entry in NUM_STYLE under its art's name.
//
// Where they go (v0.8.5 had them over the enemy's name and health, over each other, off the screen's edge
// and left behind by the camera): each one starts at the point of contact and jumps to its place over the
// head of the fighter it is about, above that fighter's name and health. It stays with the fighter as it
// moves and as the camera moves; later ones push earlier ones up; nothing leaves the screen.

const NUM_STYLE = {
  hero: {
    slant: 0.3, line: '#1c0806', drop: '#7a1620', under: ['#fff2cc', '#ffb24a', '#ff7a2a', '#c8401c'],
    fill: ['#fffbe8', '#ffe9a8', '#ffc45a', '#ff8a2e', '#d8402c'],
    dim: ['#fff8ec', '#f4e6cc', '#e8c890', '#c89a5a', '#8a5a34'],          // a press only good: the fire is lower
    ash: ['#d8d4dc', '#aaa6b6', '#8a8698', '#6a6678', '#4a4656'],          // a miss: the blade went through cold
    white: ['#ffffff', '#ffffff', '#fff6dc', '#ffe08c', '#ffb24a'],        // a critical hit: white-hot
    gold: ['#ffffff', '#fff6dc', '#ffe08c', '#ffc45a', '#e89a3a'],
  },
  // the mage (v0.13.1, softer with her new look): rounded upright lettering, white to rose, a plum line
  mage: {
    slant: 0.12, line: '#2a0a18', drop: '#7a2a50', under: ['#fff0f6', '#ffc8dc', '#f582ac', '#8a2a50'],
    fill: ['#ffffff', '#fff2f7', '#ffd0e2', '#f78ab2', '#c8487a'],
    dim: ['#fffafc', '#f6e8ee', '#e8c4d4', '#c890a8', '#8a5a70'],
    ash: ['#d8d4dc', '#aaa6b6', '#8a8698', '#6a6678', '#4a4656'],
    white: ['#ffffff', '#ffffff', '#fff2f7', '#ffd0e2', '#f78ab2'],
    gold: ['#ffffff', '#fff6dc', '#ffe08c', '#ffc45a', '#e89a3a'],
  },
  // (v0.26.0) the duelist: thin, sharply slanted lettering, white to violet, a blade's flourish
  duelist: {
    slant: 0.42, line: '#10061e', drop: '#3a1a78', under: ['#f0e4ff', '#c8a0ff', '#8a50f0', '#4a2090'],
    fill: ['#ffffff', '#f4ecff', '#dcc4ff', '#a878ff', '#6a3ac8'],
    dim: ['#faf8fc', '#e8e2f0', '#c8b8dc', '#9a84b8', '#5e4a7c'],
    ash: ['#d8d4dc', '#aaa6b6', '#8a8698', '#6a6678', '#4a4656'],
    white: ['#ffffff', '#ffffff', '#f4ecff', '#dcc4ff', '#a878ff'],
    gold: ['#ffffff', '#fff6dc', '#ffe08c', '#ffc45a', '#e89a3a'],
  },
  // the archer: upright and plain, pale to moss green, a hunter's tally
  archer: {
    slant: 0.06, line: '#081406', drop: '#1e4a12', under: ['#f0ffd8', '#b8e88a', '#6ab03c', '#2e6a1c'],
    fill: ['#ffffff', '#f4ffe4', '#d0f4a8', '#8ed05a', '#4a8a2a'],
    dim: ['#fafcf6', '#e6ecdc', '#c0d0a8', '#8ea474', '#566a44'],
    ash: ['#d8d4dc', '#aaa6b6', '#8a8698', '#6a6678', '#4a4656'],
    white: ['#ffffff', '#ffffff', '#f4ffe4', '#d0f4a8', '#8ed05a'],
    gold: ['#ffffff', '#fff6dc', '#ffe08c', '#ffc45a', '#e89a3a'],
  },
  // the healer: round and soft, white to lantern amber
  healer: {
    slant: 0.1, line: '#1c1004', drop: '#6a440c', under: ['#fff8dc', '#ffe08c', '#f0a830', '#a8701c'],
    fill: ['#ffffff', '#fffbe6', '#ffeeb0', '#f8c860', '#d8902a'],
    dim: ['#fffcf4', '#f2ecdc', '#dcccA4', '#b89c68', '#7c6438'],
    ash: ['#d8d4dc', '#aaa6b6', '#8a8698', '#6a6678', '#4a4656'],
    white: ['#ffffff', '#ffffff', '#fffbe6', '#ffeeb0', '#f8c860'],
    gold: ['#ffffff', '#fff6dc', '#ffe08c', '#ffc45a', '#e89a3a'],
  },
  // health her rain restores (v0.14.1: water, she is an elemental mage), and her Stone Ward's size
  water: { slant: 0.12, line: '#04101c', drop: '#0c2a5a', fill: ['#ffffff', '#e8f6ff', '#b8e0ff', '#6ab0f4', '#2a6ac8'] },
  earth: { slant: 0.08, line: '#140c04', drop: '#4a2e14', fill: ['#ffffff', '#fff2dc', '#f0cc94', '#c8904a', '#8a5a2a'] },
  // (warm light: health restored by gear)
  light: { slant: 0.12, line: '#1c1004', drop: '#5a3a0c', fill: ['#ffffff', '#fffbe0', '#ffeaa0', '#f4c860', '#c8902a'] },
  weak: { slant: 0.2, line: '#14060a', drop: '#5a1420', fill: ['#ffffff', '#ffe8d8', '#ffb08a', '#ff6a4a'] },
  resist: { slant: 0, line: '#0e0a14', drop: '#2a2238', fill: ['#e4e0ec', '#b8b0c8', '#8a8298'] },
  golem: {
    slant: 0, bold: true, line: '#0c0e14', drop: '#1c2430', under: ['#ffe6a0', '#ffa63a', '#a0501c', '#a0501c'],
    fill: ['#ffffff', '#dfe6f0', '#b4bfce', '#8894a8', '#5c6678'],
  },
  tusker: {
    slant: -0.22, line: '#1a0c08', drop: '#4a1a10',
    fill: ['#fffaf0', '#f6e6c4', '#e2b488', '#c86a3e', '#8a2a1c'],
  },
  duskwing: {
    slant: -0.42, line: '#0a0612', drop: '#3a1048',
    fill: ['#fbf2ff', '#e2c2f8', '#b488e0', '#8a4cc0', '#c8283e'],
  },
  // words that belong to no one
  break: { slant: 0.2, line: '#1c0806', drop: '#6a3a10', fill: ['#ffffff', '#fff6dc', '#ffe08c', '#ffc062', '#e88a2a'] },
  haste: { slant: 0.2, line: '#1c0806', drop: '#5a4010', fill: ['#ffffff', '#fff2cc', '#ffe08c'] },
  slow: { slant: 0, line: '#0e0a14', drop: '#2a2238', fill: ['#ece4f4', '#c8b8d8', '#9a8ab0'] },
  plain: { slant: 0, line: '#14070a', drop: '#2a1a1c', fill: ['#ffffff', '#f4e6cc', '#d8c8a8'] },
};

// Match the actual Scale2x / Scale3x passes, including sizes that round up.
function numScale(n) {
  let scale = 1;
  for (let q = n; q > 1;) { const f = q % 3 === 0 ? 3 : 2; scale *= f; q /= f; }
  return scale;
}

// Measuring a stack on impact needs the resting width, even when the only
// picture being shown is the larger white flash. Include the mask's margins.
function numWidth(text, sk, n, font) {
  const F = FONTS[font || 'M'], S = NUM_STYLE[sk] || NUM_STYLE.plain;
  const w = letterWidth(String(text), F, font === 'S' ? 0 : 1), scale = numScale(n);
  return (w + 3) * scale + Math.round(((F.cap + 4) * scale - 1) * Math.abs(S.slant || 0));
}

// Each glyph has at least one blank column on either side, even when bold.
// Scale2x and Scale3x leave these columns empty, so a digit can be enlarged
// once and used in every damage value. Slant, lighting and outlines stay
// relative to the whole number.
const numGlyphs = new WeakMap();
function numGlyph(g, F, n, bold) {
  let scales = numGlyphs.get(g);
  if (!scales) numGlyphs.set(g, scales = []);
  const key = n * 2 + (bold ? 1 : 0);
  if (scales[key]) return scales[key];
  const w = g.w + (bold ? 1 : 0), h = F.cap + 4, m = new Uint8Array(w * h);
  for (let j = 0; j < g.rows.length && 1 + g.y + j < h; j++) {
    const r = g.rows[j], row = (1 + g.y + j) * w;
    for (let x = 0; x < r.length; x++) if (r[x] === '#') {
      m[row + x] = 1;
      if (bold) m[row + x + 1] = 1;
    }
  }
  let p = { w, h, m };
  for (let q = n; q > 1;) { const f = q % 3 === 0 ? 3 : 2; p = scaleMask(p, f); q /= f; }
  return scales[key] = p;
}

// One number or word as a picture, kept for next time. sk: a NUM_STYLE name. n: 1, 2 or 3 times the
// lettering's size. o: font ('S' small, 'M' the game's own lettering), tone (which of the style's fills),
// flash (all white, for the first moment), cut (the line under it).
const numCache = new Map();
function numArt(text, sk, n = 1, o = {}) {
  const key = [text, sk, n, o.font || 'M', o.tone || '', o.flash ? 1 : 0, o.cut ? 1 : 0, o.bold ? 1 : 0].join('|');
  let T = numCache.get(key);
  if (T) return T;
  // A new damage value should only displace one old picture during a combo.
  if (numCache.size > 500) numCache.delete(numCache.keys().next().value);
  const S = NUM_STYLE[sk] || NUM_STYLE.plain, F = FONTS[o.font || 'M'], L = lettersOf(String(text), F, o.font === 'S' ? 0 : 1);
  const scale = numScale(n), p = { w: (L.w + 3) * scale, h: (F.cap + 4) * scale }, bold = (S.bold || o.bold) && o.font !== 'S';
  // the lean: each row pushed aside, the top the furthest
  const sl = S.slant || 0, sh = j => Math.round((p.h - 1 - j) * Math.abs(sl)), lean = sh(0);
  const pad = 2 + n, under = o.cut && S.under ? 2 + n : 0, w = p.w + lean + pad * 2, h = p.h + pad * 2 + under;
  const fill = !o.flash && ((o.tone && S[o.tone]) || S.fill).map(c => packRGB(...hexRGB(c))), line = packRGB(...hexRGB(S.line)), drop = packRGB(...hexRGB(S.drop)), white = packRGB(255, 255, 255);
  const top = pad + n, tall = F.cap * n, img = new ImageData(w, h), px = new Uint32Array(img.data.buffer), D = n > 1 ? 2 : 1;
  // Stamp the slanted strokes and their one-pixel outline into the blank image once.
  // A stroke is 3 and its eight neighbours get bit 1, preserving any other stroke.
  for (const [g, gx] of L.out) {
    const glyph = numGlyph(g, F, n, bold), x0 = pad + (1 + gx) * scale;
    for (let j = 0; j < glyph.h; j++) {
      const shift = sh(j), row = (pad + j) * w + x0 + (sl >= 0 ? shift : lean - shift);
      for (let x = 0; x < glyph.w; x++) if (glyph.m[j * glyph.w + x]) {
        const i = row + x;
        px[i - w - 1] |= 1; px[i - w] |= 1; px[i - w + 1] |= 1;
        px[i - 1] |= 1; px[i] = 3; px[i + 1] |= 1;
        px[i + w - 1] |= 1; px[i + w] |= 1; px[i + w + 1] |= 1;
      }
    }
  }
  // Work upwards so the highlight and shadow can still read the masks above.
  // The padding covers one pixel of outline and D pixels of shadow down and right.
  for (let y = pad + p.h + D; y >= pad - 1; y--) {
    const k = clamp((y - top) / tall, 0, 0.999);
    for (let x = pad - 1; x <= w - pad + D; x++) {
      const i = y * w + x;
      if (px[i] === 3) {
        // Lit along the top edge of every stroke, shaded down through the style's tones.
        px[i] = o.flash ? white : px[i - w] !== 3 && k < 0.6 ? fill[0] : fill[Math.min(fill.length - 1, 1 + Math.floor(k * (fill.length - 1) + (bayer(x, y) - 0.5) * 0.7))];
      } else if (px[i]) px[i] = line;
      else if (px[i - w - 1] || (D > 1 && px[i - 2 * (w + 1)])) px[i] = drop;
    }
  }
  if (under) {
    // the line under it: one stroke, thick where it starts and running out to a point past the last figure
    const U = !o.flash && S.under.map(c => packRGB(...hexRGB(c))), y0 = pad + p.h + 1, x0 = pad - 1, x1 = w - 1;
    for (let x = x0; x <= x1; x++) {
      const k = (x - x0) / (x1 - x0), y = y0 + Math.round((0.5 - k) * 1.6 * n), th = k < 0.7 ? Math.min(n, 2) : 1;
      for (let d = 0; d < th; d++) { const i = (y + d) * w + x; if (y + d < h) px[i] = o.flash ? white : U[d === 0 ? (k < 0.5 ? 0 : 1) : 2]; }
      if (y + th < h && !px[(y + th) * w + x]) px[(y + th) * w + x] = line;
      if (y - 1 >= 0 && !px[(y - 1) * w + x]) px[(y - 1) * w + x] = line;
    }
  }
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  cv.getContext('2d').putImageData(img, 0, 0);
  T = { c: cv, w: p.w + lean, h: p.h, pad, lean: sl > 0 ? lean : 0, base: pad + n * (1 + F.cap) };
  numCache.set(key, T);
  return T;
}

// (v0.52.1) KINDLED in each fighter's own hand, and the letters themselves are the fire. The user: "change the font
// to kindled, make it more fire-y? and different for each character", then "make the letters themselves have the
// effect, not like words with a separate effect". So no lettering is drawn: each letter is a shape of heat, white-hot
// at its foot and cooler up its strokes, the heat crawling through it, and flames grow out of its top edges as one
// body with it (the same heat rising, as in skBlaze). Before it catches it lies dark like a coal. Each fighter:
//   hero     heavy, leaning; ember fire blown back like his cuts; the heat crawls up fast; catches left to right
//   mage     round, upright; rose fire in soft low tongues; slow soft shimmer; the word bobs; catches from the middle
//   archer   plain, upright; green fire in tall straight streamers; the heat runs in upright streaks; catches upward
//   duelist  thin, leaning hard, a blade line under it; violet fire streaming sideways; the heat races along the
//            word; slides in from behind him and catches in a flash
//   healer   soft; lantern-gold fire, calm and even like a candle; a slow steady glow; brightens slowly
const KIN_WORD = {
  hero: { style: 'hero', bold: true, wind: 0.32, wisp: 1, len: 22, catch: 'fuse', crawl: [0, -60, 0.32, 3],
    pal: BLAZE },
  mage: { style: 'mage', wind: -0.06, wisp: 0.4, len: 16, minCool: 0.3, catch: 'mid', bob: 1, crawl: [0, -14, 0.2, 5],
    pal: [[0.9, '#ffffff', 1], [0.72, '#ffe2f0', 1], [0.52, '#ffa8d0', 1], [0.34, '#e8649e', 0.95], [0.2, '#a83472', 0.75], [0.11, '#561040', 0.45]] },
  archer: { style: 'archer', wind: 0, wisp: 1, len: 26, minCool: 0.2, catch: 'rise', crawl: [0, -45, 0.3, 2],
    pal: [[0.9, '#f8ffe8', 1], [0.72, '#d4f89a', 1], [0.52, '#8edc52', 1], [0.34, '#46a42c', 0.95], [0.2, '#1e6420', 0.75], [0.11, '#0a2e10', 0.45]] },
  duelist: { style: 'duelist', wind: 0.75, wisp: 1, len: 16, catch: 'slash', cut: true, crawl: [-90, 0, 0.32, 3],
    pal: [[0.9, '#ffffff', 1], [0.72, '#eadcff', 1], [0.52, '#b88eff', 1], [0.34, '#7a48e4', 0.95], [0.2, '#44209c', 0.75], [0.11, '#1c0a4c', 0.45]] },
  healer: { style: 'healer', wind: 0, wisp: 0.3, len: 18, minCool: 0.42, catch: 'glow', front: 0.3, crawl: [0, -8, 0.12, 6],
    pal: [[0.9, '#fffdf0', 1], [0.72, '#fff0b4', 1], [0.52, '#ffd468', 1], [0.34, '#eca032', 0.95], [0.2, '#a8641a', 0.75], [0.11, '#4a2a0a', 0.45]] },
};
for (const k in KIN_WORD) KIN_WORD[k].rgba = blazePal(KIN_WORD[k].pal);
// which pixels of a word's picture are letter (not outline or shadow), kept for next time
const kinMasks = new Map();
function kinMask(text, N) {
  const key = text + '|' + N.style + '|' + N.n + '|' + (N.bold ? 1 : 0);
  let M = kinMasks.get(key);
  if (M) return M;
  const A = numArt(text, N.style, N.n, { flash: true, bold: N.bold, cut: N.cut }), d = A.c.getContext('2d').getImageData(0, 0, A.c.width, A.c.height).data;
  M = { w: A.c.width, h: A.c.height, m: new Uint8Array(A.c.width * A.c.height) };
  for (let i = 0; i < M.m.length; i++) if (d[i * 4] === 255 && d[i * 4 + 1] === 255 && d[i * 4 + 2] === 255 && d[i * 4 + 3] === 255) M.m[i] = 1;
  kinMasks.set(key, M);
  return M;
}
// smooth noise over a grid of g pixels, 0 .. 1
function kinNoise(x, y, g, seed) {
  const fx = x / g, fy = y / g, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
  const a = hash2(ix, iy, seed), b = hash2(ix + 1, iy, seed), c = hash2(ix, iy + 1, seed), d = hash2(ix + 1, iy + 1, seed);
  return (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
}
// a burning KINDLED whose letters' corner is at (bx, by), q seconds after it came
function kinWordBurn(g, e, N, bx, by, q, t) {
  const K = N.kin, M = kinMask(e.text, N), len = K.len, side = Math.ceil(Math.abs(K.wind) * len) + 4;
  // (v0.52.4) room above for the flare: the flames leap to about twice their height as it catches, then settle
  const LH = Math.ceil(len * 1.9), W = M.w + side * 2, H = M.h + LH, x0 = bx - side, y0 = by - LH, seed = 7 + e.text.length, tick = Math.floor(t * 14);
  const C = K.catch;
  // (v0.52.4) the end: the word burns away from the top down, a white-hot line eating through the letters and rising
  // off them as flame, in place of flickering out
  const bq = clamp((q - (e.life - 0.42)) / 0.38, 0, 1), boost = 1 + 1.1 * Math.exp(-Math.max(0, q - 0.12) / 0.22) * (q > 0.04 ? 1 : 0) + 0.6 * bq;
  const caught = (fx, fy) => {
    const k = C === 'fuse' ? (q - 0.02 - fx * 0.32) / 0.08 : C === 'mid' ? (q - 0.03 - Math.abs(fx - 0.5) * 0.4) / 0.1
      : C === 'rise' ? (q - 0.03 - (1 - fy) * 0.25) / 0.08 : C === 'slash' ? (q - 0.02 - (1 - fx) * 0.1) / 0.05 : (q - 0.05) / 0.45;
    return clamp(k, 0, 1);
  };
  const [vx, vy, amp, gr] = K.crawl, ox = t * vx, oy = t * vy;
  // heat in each letter pixel: hottest at the stroke's foot, crawling with the fighter's own motion; a coal till caught
  const L = new Float32Array(W * H), SRC = new Float32Array(W * H);
  for (let my = 0; my < M.h; my++) for (let mx = 0; mx < M.w; mx++) if (M.m[my * M.w + mx]) {
    const idx = (my + LH) * W + mx + side;
    if (bq > 0) {
      const thr = bq * (M.h + 10) - 5 + (kinNoise(mx, 0, 3, seed + 9) - 0.5) * 8;
      if (my < thr) continue;                                                  // burned away
      if (my < thr + 2.5) { SRC[idx] = 1; continue; }                          // the burning line, white-hot
    }
    const fy = my / M.h, n = kinNoise(mx + ox, my + oy, gr, seed), lit = 0.6 + 0.32 * fy + amp * (n - 0.5) * 2;
    const k = caught(mx / M.w, fy);
    // (v0.52.4) the catching front runs white-hot through the letter as it lights
    L[idx] = 0.26 + (Math.max(0.56, lit) - 0.26) * k + (K.front != null ? K.front : 0.95) * Math.sin(Math.PI * k);
  }
  // the heat rising off them, a row at a time from the bottom, cooling column by column into flames
  const F = new Float32Array(W * H), inv = 1 / (len * boost), wisp = K.wisp, minCool = K.minCool || 0, sideW = 1 - 0.6 * wisp, mid = 2 + 2 * wisp, kn = 1 / (sideW * 2 + mid);
  const cA = new Float32Array((W >> 1) + 2);
  for (let k = 0; k < cA.length; k++) { const r = hash2(k, Math.floor(t * 4 + hash2(k, 5, seed)), seed + 7); cA[k] = (1 - wisp) * (0.5 + 0.6 * r) + wisp * (r < 0.32 ? 0.15 + r : 1.1 + r * 1.3); }
  for (let j = H - 1; j >= 0; j--) {
    const sj = Math.sin(j * 0.35 + t * 6 + seed) * 1.2 * wisp;
    for (let i = 0; i < W; i++) {
      let v = Math.max(L[j * W + i], SRC[j * W + i]);
      if (j < H - 1) {
        const r = hash2(i, j + tick * 3, seed + tick), sx = clamp(i + Math.round((r - 0.5) * 1.4 + K.wind + sj * Math.cos(i * 0.2)), 1, W - 2), b = (j + 1) * W + sx;
        const below = (F[b - 1] * sideW + F[b] * mid + F[b + 1] * sideW) * kn;
        if (below > 0) v = Math.max(v, below - inv * Math.max(minCool, cA[i >> 1]));
      }
      F[j * W + i] = v;
    }
  }
  // drawn: the heat in the fighter's colour bands, and nothing else. (v0.52.3, the user: "less bordered and more in line
  // with the effect ... write the word with the effect": no dark edge and no shadow.) The letters are the hottest
  // part of the fire; round them burns a thin flickering rim of the fire's own red, ragged and changing, in place of a
  // drawn edge; the letters' own edges flicker cooler too, so they burn rather than stop.
  const PAL = K.rgba, lo = PAL[PAL.length - 1][0], img = new ImageData(W, H), px = new Uint32Array(img.data.buffer);
  const isL = (i, j) => i >= 0 && j >= 0 && i < W && j < H && L[j * W + i] > 0;
  const band = (k, v) => { for (const [lim, col] of PAL) if (v >= lim) { px[k] = col; return; } };
  const fl = (i, j, s2) => kinNoise(i * 1.0 + ox * 0.5, j + oy * 0.5 + t * 20, 2, seed + s2);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i, a1 = isL(i - 1, j) || isL(i + 1, j) || isL(i, j - 1) || isL(i, j + 1);
    let v = F[k];
    if (L[k] > 0) {
      // a letter pixel on the edge burns a little cooler now and then: a ragged, living edge
      const out = !isL(i - 1, j) || !isL(i + 1, j) || !isL(i, j - 1) || !isL(i, j + 1);
      if (out) v -= Math.max(0, fl(i, j, 1) - 0.45) * 0.5;
      band(k, v); continue;
    }
    // between and inside the letters the fire stays below the letters' heat, so they read as the brightest strokes
    if (j >= LH + 2 && j < LH + M.h) v = Math.min(v, 0.5);
    // the rim: the fire's own red hugging each letter, flickering
    const near = a1 ? 1 : isL(i - 2, j) || isL(i + 2, j) || isL(i, j + 2) || isL(i - 1, j - 1) || isL(i + 1, j - 1) || isL(i - 1, j + 1) || isL(i + 1, j + 1) ? 2 : 0;
    if (near) { const f = fl(i, j, 2), r = near === 1 ? 0.3 + 0.2 * f : f > 0.5 ? 0.12 + 0.16 * f : 0; v = Math.max(v, r); }
    // cold gaps riding up the flames, so wisps break off
    if (!near && v > 0 && v < 0.6 && wisp && (hash2((i + (j >> 2)) >> 1, (j + tick * 2) >> 1, seed + 3) * 8 | 0) === 0) v *= 0.5;
    if (v >= lo) band(k, v);
  }
  const cv = kinWordBurn.cv || (kinWordBurn.cv = document.createElement('canvas'));
  if (cv.width < W || cv.height < H) { cv.width = Math.max(cv.width, W); cv.height = Math.max(cv.height, H); }
  const cx = cv.getContext('2d'); cx.clearRect(0, 0, cv.width, cv.height); cx.putImageData(img, 0, 0);
  // (v0.52.4) the fire lights the air round the word in its colour, flaring as it catches and as it burns away
  const gk = clamp(q / 0.3, 0, 1) * (1 - bq * bq) * (0.85 + 0.15 * Math.sin(t * 13)) * (0.7 + 0.5 * (boost - 1));
  if (gk > 0.02) {
    const [r, gg, b] = hexRGB(K.pal[2][1]), R = Math.max(40, W * 0.55), gx = x0 + W / 2, gy = by + M.h * 0.45;
    g.save(); g.globalCompositeOperation = 'lighter'; g.translate(gx, gy); g.scale(1, 0.42);
    const gr2 = g.createRadialGradient(0, 0, 0, 0, 0, R);
    gr2.addColorStop(0, `rgba(${r},${gg},${b},${0.5 * gk})`); gr2.addColorStop(0.5, `rgba(${r},${gg},${b},${0.2 * gk})`); gr2.addColorStop(1, `rgba(${r},${gg},${b},0)`);
    g.fillStyle = gr2; g.fillRect(-R, -R, R * 2, R * 2); g.restore();
  }
  g.drawImage(cv, 0, 0, W, H, x0, y0, W, H);
}

const Nums = {
  cueSide: {},          // how far aside of the keys each fighter's stack stands
  // What a number or word of this kind looks like. by: the art name of whoever caused it ('hero' for Ash): its style.
  // h: the room it takes in the stack. life: seconds it stays.
  spec(kind, by) {
    const st = NUM_STYLE[by] ? by : 'plain';
    switch (kind) {
      case 'crit': return { style: st, n: 3, tone: 'white', tag: 'CRIT', tagTone: 'gold', cut: true, h: 39, life: 1.05 };
      case 'counter': return { style: st, n: 3, cut: true, h: 39, life: 1.05 };
      case 'clean': return { style: st, n: 2, tag: 'CLEAN', tagTone: 'gold', cut: true, h: 28, life: 0.9 };
      case 'good': return { style: st, n: 1, tone: 'dim', tag: 'GOOD', tagTone: 'dim', h: 17, life: 0.8 };
      case 'miss': case 'wrong': return { style: st, n: 1, font: 'S', tone: 'ash', tag: kind === 'wrong' ? 'WRONG KEY' : 'MISS', tagTone: 'ash', h: 13, life: 0.7 };
      case 'taken': return { style: st, n: 2, h: 28, life: 0.9 };
      case 'blocked': return { style: st, n: 1, tag: 'BLOCK', tagStyle: 'plain', h: 17, life: 0.8 };
      case 'perfect': return { style: 'hero', n: 1, tone: 'gold', h: 17, life: 0.75 };
      case 'break': return { style: 'break', n: 2, h: 28, life: 1.0 };
      case 'kindle': { const K = KIN_WORD[st] || KIN_WORD.hero; return { style: K.style, n: 3, tone: K.tone, bold: K.bold, cut: K.cut, kin: K, h: 44, life: 1.4 }; }          // (v0.52.0) KINDLED; (v0.52.1) on fire, in their own hand
      case 'haste': return { style: 'haste', n: 1, font: 'S', h: 13, life: 0.9 };
      case 'slow': return { style: 'slow', n: 1, font: 'S', h: 13, life: 0.9 };
      case 'mend': return { style: 'water', n: 2, h: 28, life: 1.0 };
      case 'glow': return { style: 'light', n: 2, h: 28, life: 1.0 };          // (v0.26.0: the healer's mends, in her lantern's colour)
      case 'weak': return { style: 'weak', n: 1, font: 'S', h: 13, life: 0.9 };
      case 'resist': return { style: 'resist', n: 1, font: 'S', h: 13, life: 0.9 };
      case 'heal': return { style: 'haste', n: 1, h: 17, life: 0.9 };
      case 'tick': return { style: st, n: 1, font: 'S', tone: 'dim', h: 13, life: 0.5 };          // (v0.14.0: each star of an ultimate on every enemy: small and brief, so they don't pile up)
      case 'ward': return { style: 'earth', n: 1, tag: 'WARD', tagStyle: 'plain', h: 17, life: 0.9 };          // (v0.14.0: a ward's size, and what it took)
      case 'warded': return { style: 'earth', n: 1, font: 'S', tag: 'WARDED', tagStyle: 'plain', h: 13, life: 0.8 };          // health restored by a piece of gear
      default: return { style: 'plain', n: 1, font: 'S', h: 13, life: 0.9 };
    }
  },

  // how far each enemy's stack of numbers steps aside (left or right) so that no two lie over each other; eased. Where they lie is
  // guessed from their size, so that it is right from the first frame
  SIDE: new Map(),
  apart(live, t, slot, down) {
    const G = [], out = {};
    for (const u of new Set(live.filter(e => e.u.side === 'enemy' && !e.beside).map(e => e.u))) {
      const B = { u, x: 0, l: 1e6, r: -1e6, a: 1e6, b: -1e6, n: 0 };
      for (const e of live) if (e.u === u && !e.beside && e.spec) {
        const s = slot(e), S = e.spec, w = S.kin ? 60 : numWidth(e.text, S.style, S.n, S.font) + (S.tag ? numWidth(S.tag, S.tagStyle || S.style, 1, 'S') : 0), y = s.y + (down[u.id] || 0);
        B.x = s.x; B.l = Math.min(B.l, s.x - w / 2); B.r = Math.max(B.r, s.x + w / 2); B.a = Math.min(B.a, y - S.n * FONTS[S.font || 'M'].cap); B.b = Math.max(B.b, y + (S.cut ? S.n * 2 : 0));
      }
      G.push(B); out[u.id] = 0;
    }
    G.sort((p, q) => p.x - q.x || p.a - q.a);
    for (let k = 0; k < 4; k++) for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) {
      const p = G[i], q = G[j]; if (Math.min(p.b, q.b) - Math.max(p.a, q.a) <= 1) continue; const over = p.r + out[p.u.id] + 2 - (q.l + out[q.u.id]); if (over > 0) { out[p.u.id] -= over / 2; out[q.u.id] += over / 2; }
    }
    // the right edge of the screen holds: what can't go further right pushes the others left
    for (let i = G.length - 1, wall = AW - 6; i >= 0; i--) { const p = G[i], d = p.r + out[p.u.id] - wall; if (d > 0) out[p.u.id] -= d; if (i && Math.min(p.b, G[i - 1].b) - Math.max(p.a, G[i - 1].a) > 1) wall = p.l + out[p.u.id] - 2; else wall = AW - 6; }
    for (const p of G) {
      const id = p.u.id, was = Nums.SIDE.get(p.u), to = clamp(out[id], -70, 70), dt = was ? clamp(t - was.t, 0, 0.2) : 1, x = !was || t - was.t > 0.3 || t < was.t ? to : Math.abs(to - was.x) < 1 ? to : was.x + (to - was.x) * Math.min(1, dt * 16);
      Nums.SIDE.set(p.u, { x, t }); out[id] = x;
    }
    if (Nums.SIDE.size > 40) Nums.SIDE.clear(); return out;
  },

  // Draws every number and word. o.hidden: the names and health over the enemies are put away (a counter
  // or an ultimate has the camera), so the numbers sit lower. o.minY: nothing goes above this line.
  draw(t, o = {}) {
    const g = UI.g, minY = o.minY || 36, live = View.nums.filter(e => t >= e.t0 && t < e.t0 + e.life && View.of(e.u));          // (2026-12-12: not over someone who swapped out on the same frame: Burn at a turn's start, then auto-battle's swap, stopped the drawing)
    if (!live.length) return;
    // where each one belongs: over its fighter, stacked; a stack that would run off the top is let down
    const slot = (e, raw) => {
      const v = View.of(e.u), tg = v.tag ? View.toUI(v.tag.x, v.tag.y) : { x: e.u.x, y: e.u.y - 60 };
      const base = e.u.side === 'hero' || o.hidden ? 3 : 24 + (e.u.broken ? 10 : 0);          // (over the name, and over BROKEN when that is up)
      const lift = e.liftT !== undefined ? lerp(e.liftFrom, e.lift, easeOut((t - e.liftT) / 0.12)) : e.lift;          // (making room is eased, not a jump)
      const C = !raw && this.cueSide[e.u.id]; return { x: tg.x + (C ? Math.round(C.x) : 0), y: tg.y - base - lift };
    };
    const down = {}, topOf = e => slot(e).y - e.spec.n * FONTS[e.spec.font || 'M'].cap - 2;
    // (2026-12-23) out of room at the top, a stack lets go of its oldest number: the whole pile used to come down over the enemy at every third hit of a string, and go back up
    for (const u of new Set(live.filter(e => e.u.side === 'enemy' && !e.beside).map(e => e.u))) {
      const L = live.filter(e => e.u === u && !e.beside && t < e.t0 + e.life - 0.1).sort((p, q) => q.lift - p.lift);
      while (L.length > 1 && topOf(L[0]) < minY && t - L[0].t0 > 0.32) { const e = L.shift(); e.life = t - e.t0 + 0.09; e.going = true; }
    }
    for (const e of live) if (!e.going) { const s = slot(e), over = minY - (s.y - e.spec.n * FONTS[e.spec.font || 'M'].cap - 2); if (over > (down[e.u.id] || 0)) down[e.u.id] = over; }
    // (2026-12-23) an enemy standing high (the Duskwing): its numbers came down on the party's health; they start under it instead
    if (typeof plateFloor === 'function') for (const e of live) if (e.u.side === 'enemy' && !e.going) { const s = slot(e), v = View.of(e.u), top = s.y - e.spec.n * FONTS[e.spec.font || 'M'].cap - 2, fl = plateFloor(View.F, s.x, top, s.y, v.tag ? View.toUI(v.tag.x, v.tag.y).y : 0); if (fl && fl - top > (down[e.u.id] || 0)) down[e.u.id] = fl - top; }
    if (typeof tagFloor === 'function') for (const u of new Set(live.filter(e => e.u.side === 'enemy' && !e.going).map(e => e.u))) {
      const L = live.filter(e => e.u === u && !e.going).map(e => { const s = slot(e); return { x: s.x, a: s.y - e.spec.n * FONTS[e.spec.font || 'M'].cap - 2, b: s.y }; }), d = down[u.id] || 0, a = Math.min(...L.map(q => q.a)), fl = tagFloor(u, L[0].x, a + d, Math.max(...L.map(q => q.b)) + d);
      if (fl && fl - a > d) down[u.id] = fl - a;
    }
    // (2026-12-23) and never across the keys while there's one still to press (Simon's bar had his last number over it half the time): beside them,
    // for as long as the move lasts, or under them where there's no room
    const cue = typeof CUE_BOX !== 'undefined' && plateClock() - CUE_BOX.t < 0.1, act = View.F && View.F.act;
    for (const u of new Set(live.map(e => e.u))) {
      const L = live.filter(e => e.u === u).map(e => { const s = slot(e, 1), S = e.spec; return { x: s.x, a: s.y - S.n * FONTS[S.font || 'M'].cap - 2, b: s.y, w: S.kin ? 30 : S.n * String(e.text).length * 3.4 + (S.tag ? 22 : 0) }; }), d = down[u.id] || 0, a = Math.min(...L.map(q => q.a)) + d, b = Math.max(...L.map(q => q.b)) + d, w = Math.min(48, Math.max(...L.map(q => q.w)));
      let C = this.cueSide[u.id]; if (C && (C.F !== View.F || t < C.t || t - C.t > 0.3)) C = null;
      if (cue && !(C && C.to && C.act === act) && L[0].x + w > CUE_BOX.x0 && L[0].x - w < CUE_BOX.x1 && a < CUE_BOX.y1 + 4 && b > CUE_BOX.y0 - 2) {
        const to = CUE_BOX.x1 + 14 + w - L[0].x;
        if (to < 100 && L[0].x + to + w < AW - 6) C = { F: View.F, act, x: C ? C.x : L.length < 2 ? to : 0, to }; else down[u.id] = d + CUE_BOX.y1 + 5 - a;
      }
      if (C) { if (C.act !== act) C.to = 0; C.x += (C.to - C.x) * (C.t === undefined ? 0 : Math.min(1, clamp(t - C.t, 0, 0.1) * 16)); C.t = t; if (Math.abs(C.x) < 1 && !C.to) C = null; }
      this.cueSide[u.id] = C;
    }
    // (2026-12-23) two enemies side by side, both hit: their numbers lay over each other. Each one's stack steps aside until they are clear
    const aside = Nums.apart(live, t, slot, down);
    for (const e of live) {
      const q = t - e.t0, s = slot(e), N = e.spec; s.x += Math.round(aside[e.u.id] || 0);
      if (q > e.life - 0.16 && Math.floor(q * 30) % 2 && !N.kin) continue;                              // it goes out in a flicker
      // (2026-12-23: while the plates are away for a finisher too: a number went up to the top of the screen and was on the party's health as they came back. A shift is eased, not a jump:
      // the place it is let down to holds still while the camera moves; only a jump in that place is eased)
      { const to = s.y + (down[e.u.id] || 0), dt = clamp(t - (e.dnT === undefined ? t : e.dnT), 0, 0.1); e.err = (e.err || 0) * Math.exp(-dt * 14); if (e.toY !== undefined && Math.abs(to - e.toY) > 8) e.err += e.toY - to; if (Math.abs(e.err) < 1) e.err = 0; e.toY = to; e.dnT = t; s.y = Math.round(to + e.err); }
      // the jump from the point of contact to its place, in an arc, then a slow drift up
      const k = uiMotion() ? easeOut(q / 0.2) : 1, from = e.from ? View.toUI(e.from.x, e.from.y) : s;
      let x = lerp(from.x, s.x, k), y = lerp(from.y, s.y, k) - (e.from ? Math.sin(Math.PI * k) * 9 : 0) - Math.round(3 * smooth((q - 0.2) / 0.5));
      // it lands a size too large and white, for two frames; a word counted up again jumps once more
      const qb = e.bumpT !== undefined ? t - e.bumpT : q, pop = uiMotion() && qb >= 0 && qb < 0.05 && N.n > 1 && !N.kin, flash = qb >= 0 && qb < 0.035;
      const crit = e.kind === 'crit' && q < 0.36 && Math.floor(q * 24) % 2;
      const B = crit ? numArt(e.text, N.style, N.n, { tone: 'gold', cut: N.cut })
        : numArt(e.text, N.style, N.n + (pop ? 1 : 0), { font: N.font, tone: N.tone, flash, cut: N.cut, bold: N.bold });
      const G = N.tag ? numArt(N.tag, N.tagStyle || N.style, 1, { font: 'S', tone: N.tagTone }) : null;
      // the timing word sits at the number's upper left, tucked into its lean
      const W = B.w + (G ? G.w : 0); { const lx = clamp(Math.round(s.x), Math.ceil(W / 2) + 4, AW - Math.ceil(W / 2) - 6); e.land = { left: lx - Math.round(W / 2), right: lx + Math.round(W / 2), y: Math.max(Math.round(s.y) - 3, minY + B.h) }; }          // (where it will come to rest: the press word keeps off it, js/pressfeel.js)
      x = clamp(Math.round(x), Math.ceil(W / 2) + 4, AW - Math.ceil(W / 2) - 6); y = Math.max(Math.round(y), minY + B.h);
      // a word that came with a number (BREAK! with the blow that broke it) stands beside the number, on
      // its line, on whichever side has room
      const R = e.beside && e.beside.at && t < e.beside.t0 + e.beside.life ? e.beside.at : null;
      if (R && k >= 1) { x = R.right + 6 + W > AW - 6 ? R.left - 6 - Math.ceil(W / 2) : R.right + 6 + Math.ceil(W / 2); y = R.y; }
      else if (R) { const tx = R.right + 6 + W > AW - 6 ? R.left - 6 - Math.ceil(W / 2) : R.right + 6 + Math.ceil(W / 2); x = Math.round(lerp(from.x, tx, k)); y = Math.round(lerp(from.y, R.y, k) - Math.sin(Math.PI * k) * 9); }
      e.at = { left: x - Math.round(W / 2), right: x + Math.round(W / 2), y };
      if (qb >= 0 && qb < 0.1 && e.bumpT !== undefined) y -= 2;
      // (v0.52.1) KINDLED moves in its owner's way: the mage's bobs, the duelist's slides in from behind him
      if (N.kin && N.kin.bob && uiMotion()) y += Math.round(Math.sin(q * 5));
      if (N.kin && N.kin.catch === 'slash' && uiMotion()) x -= Math.round(14 * (1 - easeOut(Math.min(1, q / 0.12))));
      const left = x - Math.round(W / 2);
      if (N.kin) { kinWordBurn(g, e, N, left - B.pad, y - B.base, q, t); continue; }          // (its letters are the fire: no lettering drawn)
      if (G) g.drawImage(G.c, left - G.pad + Math.min(4, B.lean >> 1), y - (B.base - B.pad) + (N.n > 1 ? 1 : 0) - G.pad);
      g.drawImage(B.c, left + (G ? G.w : 0) - B.pad, y - B.base);
    }
  },
};
