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

// One number or word as a picture, kept for next time. sk: a NUM_STYLE name. n: 1, 2 or 3 times the
// lettering's size. o: font ('S' small, 'M' the game's own lettering), tone (which of the style's fills),
// flash (all white, for the first moment), cut (the line under it).
const numCache = new Map();
function numArt(text, sk, n = 1, o = {}) {
  const key = [text, sk, n, o.font || 'M', o.tone || '', o.flash ? 1 : 0, o.cut ? 1 : 0].join('|');
  let T = numCache.get(key);
  if (T) return T;
  if (numCache.size > 500) numCache.clear();
  const S = NUM_STYLE[sk] || NUM_STYLE.plain, F = FONTS[o.font || 'M'], L = lettersOf(String(text), F, o.font === 'S' ? 0 : 1);
  let p = { w: L.w + 3, h: F.cap + 4 };
  p.m = new Uint8Array(p.w * p.h);
  for (const [g, gx] of L.out) g.rows.forEach((r, j) => {
    for (let i = 0; i < r.length; i++) if (r[i] === '#' && 1 + g.y + j < p.h) { p.m[(1 + g.y + j) * p.w + 1 + gx + i] = 1; if (S.bold && o.font !== 'S') p.m[(1 + g.y + j) * p.w + 2 + gx + i] = 1; }
  });
  for (let q = n; q > 1;) { const f = q % 3 === 0 ? 3 : 2; p = scaleMask(p, f); q /= f; }
  // the lean: each row pushed aside, the top the furthest
  const sl = S.slant || 0, sh = j => Math.round((p.h - 1 - j) * Math.abs(sl)), lean = sh(0);
  const pad = 2 + n, under = o.cut && S.under ? 2 + n : 0, w = p.w + lean + pad * 2, h = p.h + pad * 2 + under;
  const on = (x, y) => { y -= pad; if (y < 0 || y >= p.h) return false; x -= pad + (sl >= 0 ? sh(y) : lean - sh(y)); return x >= 0 && x < p.w && p.m[y * p.w + x] === 1; };
  const near = (x, y, r) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 1 && on(x + i, y + j)) return true; return false; };
  const fill = ((o.tone && S[o.tone]) || S.fill).map(c => packRGB(...hexRGB(c))), line = packRGB(...hexRGB(S.line)), drop = packRGB(...hexRGB(S.drop)), white = packRGB(255, 255, 255);
  const top = pad + n, tall = F.cap * n, img = new ImageData(w, h), px = new Uint32Array(img.data.buffer), D = n > 1 ? 2 : 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let c = 0;
    if (on(x, y)) {
      const k = clamp((y - top) / tall, 0, 0.999);
      // lit along the top edge of every stroke; below it the colour runs down through the style's tones
      c = o.flash ? white : !on(x, y - 1) && k < 0.6 ? fill[0] : fill[Math.min(fill.length - 1, 1 + Math.floor(k * (fill.length - 1) + (bayer(x, y) - 0.5) * 0.7))];
    }
    else if (near(x, y, 1)) c = line;
    else if (near(x - D, y - D, 1) || (D > 1 && near(x - 1, y - 1, 1))) c = drop;          // a hard shadow, down and to the right
    px[y * w + x] = c;
  }
  if (under) {
    // the line under it: one stroke, thick where it starts and running out to a point past the last figure
    const U = S.under.map(c => packRGB(...hexRGB(c))), y0 = pad + p.h + 1, x0 = pad - 1, x1 = w - 1;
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

const Nums = {
  // What a number or word of this kind looks like. by: the art name of whoever caused it (its style).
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

  // Draws every number and word. o.hidden: the names and health over the enemies are put away (a counter
  // or an ultimate has the camera), so the numbers sit lower. o.minY: nothing goes above this line.
  draw(t, o = {}) {
    const g = UI.g, minY = o.minY || 36, live = View.nums.filter(e => t >= e.t0 && t < e.t0 + e.life);
    // where each one belongs: over its fighter, stacked; a stack that would run off the top is let down
    const slot = e => {
      const v = View.of(e.u), tg = v.tag ? View.toUI(v.tag.x, v.tag.y) : { x: e.u.x, y: e.u.y - 60 };
      const base = e.u.side === 'hero' || o.hidden ? 3 : 24 + (e.u.broken ? 10 : 0);          // (over the name, and over BROKEN when that is up)
      const lift = e.liftT !== undefined ? lerp(e.liftFrom, e.lift, easeOut((t - e.liftT) / 0.12)) : e.lift;          // (making room is eased, not a jump)
      return { x: tg.x, y: tg.y - base - lift };
    };
    const down = {};
    for (const e of live) { const s = slot(e), over = minY - (s.y - e.spec.n * FONTS[e.spec.font || 'M'].cap - 2); if (over > (down[e.u.id] || 0)) down[e.u.id] = over; }
    for (const e of live) {
      const q = t - e.t0, s = slot(e), N = e.spec;
      if (q > e.life - 0.16 && Math.floor(q * 30) % 2) continue;                              // it goes out in a flicker
      s.y += down[e.u.id] || 0;
      // the jump from the point of contact to its place, in an arc, then a slow drift up
      const k = uiMotion() ? easeOut(q / 0.2) : 1, from = e.from ? View.toUI(e.from.x, e.from.y) : s;
      let x = lerp(from.x, s.x, k), y = lerp(from.y, s.y, k) - (e.from ? Math.sin(Math.PI * k) * 9 : 0) - Math.round(3 * smooth((q - 0.2) / 0.5));
      // it lands a size too large and white, for two frames; a word counted up again jumps once more
      const qb = e.bumpT !== undefined ? t - e.bumpT : q, pop = uiMotion() && qb >= 0 && qb < 0.05 && N.n > 1, flash = qb >= 0 && qb < 0.035;
      const A = numArt(e.text, N.style, N.n + (pop ? 1 : 0), { font: N.font, tone: N.tone, flash, cut: N.cut });
      const crit = e.kind === 'crit' && q < 0.36 && Math.floor(q * 24) % 2;
      const B = crit ? numArt(e.text, N.style, N.n, { tone: 'gold', cut: N.cut }) : A;
      const G = N.tag ? numArt(N.tag, N.tagStyle || N.style, 1, { font: 'S', tone: N.tagTone }) : null;
      // the timing word sits at the number's upper left, tucked into its lean
      const W = B.w + (G ? G.w : 0);
      x = clamp(Math.round(x), Math.ceil(W / 2) + 4, AW - Math.ceil(W / 2) - 6); y = Math.max(Math.round(y), minY + B.h);
      // a word that came with a number (BREAK! with the blow that broke it) stands beside the number, on
      // its line, on whichever side has room
      const R = e.beside && e.beside.at && t < e.beside.t0 + e.beside.life ? e.beside.at : null;
      if (R && k >= 1) { x = R.right + 6 + W > AW - 6 ? R.left - 6 - Math.ceil(W / 2) : R.right + 6 + Math.ceil(W / 2); y = R.y; }
      else if (R) { const tx = R.right + 6 + W > AW - 6 ? R.left - 6 - Math.ceil(W / 2) : R.right + 6 + Math.ceil(W / 2); x = Math.round(lerp(from.x, tx, k)); y = Math.round(lerp(from.y, R.y, k) - Math.sin(Math.PI * k) * 9); }
      e.at = { left: x - Math.round(W / 2), right: x + Math.round(W / 2), y };
      if (qb >= 0 && qb < 0.1 && e.bumpT !== undefined) y -= 2;
      const left = x - Math.round(W / 2);
      if (G) g.drawImage(G.c, left - G.pad + Math.min(4, B.lean >> 1), y - (B.base - B.pad) + (N.n > 1 ? 1 : 0) - G.pad);
      g.drawImage(B.c, left + (G ? G.w : 0) - B.pad, y - B.base);
    }
  },
};
