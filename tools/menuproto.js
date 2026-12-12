'use strict';
// A menu prototype (2026-12-11), not wired into the game. The user asked for menus that feel like Persona 5
// Royal's: tilted, posed, punchy, every change a motion. Built from Fallember's own pieces (coal slabs, sword
// cuts, ember, its title letters, the party's pictures and eye-strip cut-ins), not P5's look.
//
// Keys: Up/Down choose, Enter opens (Party), Esc back, Left/Right pick a fighter, 1 2 3 switch layouts.
// ?film=1: no clock of its own; tools drive it through window.P5 (key, step, frame).

const W = AW, H = AH;
const cv = document.getElementById('game'), ctx = cv.getContext('2d');
const Q = new URLSearchParams(location.search), FILM = Q.has('film');
const COAL = HY.coal, HOT = HY.hot, RED = '#c8283a', CREAM = '#f4e6cc', INK = '#120d0e';

const ITEMS = [
  { k: 'PARTY',   who: 'hero',    pose: 2, say: 'See who is with you, and how they are doing.' },
  { k: 'SKILLS',  who: 'mage',    pose: 2, say: 'Every move your fighters know.' },
  { k: 'GEAR',    who: 'duelist', pose: 3, say: 'Weapons and charms. Change what each fighter wears.' },
  { k: 'ITEMS',   who: 'healer',  pose: 0, say: 'The pouch: four things you can use in a fight.' },
  { k: 'BONDS',   who: 'archer',  pose: 0, say: 'How close your fighters are, and the moves they share.' },
  { k: 'LORE',    who: 'mage',    pose: 1, say: 'What you have learned about the monsters.' },
  { k: 'OPTIONS', who: 'duelist', pose: 1, say: 'Sound, timing and how the game looks.' },
];
const PARTY = [
  { who: 'hero',    name: 'HERO',    lv: 9, hp: [412, 520], fo: [3, 5], tag: 'SWORD  ·  FIRE' },
  { who: 'mage',    name: 'MAGE',    lv: 9, hp: [288, 340], fo: [5, 6], tag: 'GRIMOIRE  ·  FROST AND STORM' },
  { who: 'duelist', name: 'DUELIST', lv: 8, hp: [350, 410], fo: [2, 5], tag: 'RAPIER  ·  MARKS' },
  { who: 'archer',  name: 'ARCHER',  lv: 8, hp: [376, 390], fo: [4, 5], tag: 'BOW  ·  LORE' },
  { who: 'healer',  name: 'HEALER',  lv: 8, hp: [300, 330], fo: [6, 6], tag: 'LANTERN  ·  SONGS' },
];
// Three layouts that differ in shape. side: which way the list juts; band: the ember band's lean.
const LAY = [
  { name: 'A  CASCADE', LX: 30, LY: 62, step: 37, stag: 10, slope: -0.07, side: 1, pose: 'half', px: 478 },
  { name: 'B  SPLIT',   LX: 404, LY: 70, step: 38, stag: -8, slope: -0.13, side: -1, pose: 'half', px: 170 },
  { name: 'C  STRIP',   LX: 26, LY: 100, step: 36, stag: 0, slope: -0.1, side: 1, pose: 'full', px: 486, strip: true },
];

const S = { t: 0, layout: 0, scr: 'menu', sel: 0, selT: -9, prev: -1, openT: 0, pSel: 0, pPrev: -1, pSelT: -9, trans: null, denyT: -9, sparks: [] };

// ---------------------------------------------------------------- canvases and pictures

const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
const [LC, LG] = mk(W, H), [PC, PG] = mk(W, H), [CC, CG] = mk(160, 300);
const picCache = new Map();
// a picture enlarged n times without smoothing; tint: the same shape in one colour (outlines, shadows)
function pic(name, n, tint) {
  const key = name + n + (tint || '');
  if (picCache.has(key)) return picCache.get(key);
  const im = PicArt.get(name);
  if (!im) return null;
  const [c, g] = mk(im.naturalWidth * n, im.naturalHeight * n);
  g.drawImage(im, 0, 0, c.width, c.height);
  if (tint) { g.globalCompositeOperation = 'source-in'; g.fillStyle = tint; g.fillRect(0, 0, c.width, c.height); }
  picCache.set(key, c);
  return c;
}

// The game's title letters at n times, one flat colour, an outline, and sheared (y moves by `shear` per x):
// tilted words that stay on the pixel grid. o.hollow draws only the outline.
const textCache2 = new Map();
function bigText(s, n, fill, o = {}) {
  const key = [s, n, fill, o.outline, o.shear, o.track, o.hollow, o.ow].join('|');
  if (textCache2.has(key)) return textCache2.get(key);
  const L = lettersOf(s, FONT_E, o.track || 0);
  let p = { w: L.w + 2, h: FONT_E.cap + 2 }; p.m = new Uint8Array(p.w * p.h);
  for (const [g, gx] of L.out) g.rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') p.m[(1 + g.y + j) * p.w + 1 + gx + i] = 1; });
  for (let q = n; q > 1;) { const f = q % 3 === 0 ? 3 : 2; p = scaleMask(p, f); q /= f; }
  const sh = o.shear || 0, ow = o.outline ? (o.ow || 1) : 0, pad = ow + 1, extra = Math.ceil(Math.abs(sh) * p.w);
  const w = p.w + pad * 2, h = p.h + pad * 2 + extra;
  const dy = x => Math.round(sh < 0 ? extra + sh * x : sh * x);
  const on = (x, y) => { x -= pad; if (x < 0 || x >= p.w) return false; y -= pad + dy(x); return y >= 0 && y < p.h && p.m[y * p.w + x] === 1; };
  const [c, g] = mk(w, h), img = g.createImageData(w, h), px = new Uint32Array(img.data.buffer);
  const F = packRGB(...cssRGB(fill).slice(0, 3)), O = o.outline ? packRGB(...cssRGB(o.outline).slice(0, 3)) : 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (on(x, y)) { if (!o.hollow) px[y * w + x] = F; continue; }
    if (!ow) continue;
    let near = false;
    for (let j = -ow; j <= ow && !near; j++) for (let i = -ow; i <= ow; i++) if (on(x + i, y + j)) { near = true; break; }
    if (near) px[y * w + x] = O;
  }
  g.putImageData(img, 0, 0);
  const T = { c, w, h, pad, tw: p.w, th: p.h };
  textCache2.set(key, T);
  return T;
}
const drawT = (g, T, x, y) => g.drawImage(T.c, Math.round(x - T.pad), Math.round(y - T.pad));

// a slab leaning by `lean` over its height, filled row by row so its edges stay crisp; tip: a blade point at the right end
function slab(g, x, y, w, h, lean, color, tip = 0) {
  g.fillStyle = color;
  for (let j = 0; j < h; j++) {
    const xo = Math.round(lean * (1 - j / h)), t = tip ? Math.round(tip * Math.abs(j - (h - 1) / 2) / ((h - 1) / 2)) : 0;
    g.fillRect(Math.round(x) + xo, Math.round(y) + j, Math.round(w) - t, 1);
  }
}
// copies a layer onto the sheet with each column moved up or down: the whole layer tilts and stays pixel-sharp
function shearBlit(src, slope, pivot, g = UI.g) {
  for (let x = 0; x < W; x++) { const d = Math.round((x - pivot) * slope); g.drawImage(src, x, 0, 1, H, x, d, 1, H); }
}
const ease = (q, d) => { const k = clamp(q / d, 0, 1); return 1 - Math.pow(1 - k, 3); };
const back = (q, d, c = 1.9) => { const k = clamp(q / d, 0, 1); return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const snd = n => { try { Sfx.real(n); } catch (e) {} };

function burst(x, y, n, dir = 1) {
  for (let i = 0; i < n; i++) {
    const a = (Math.random() - 0.5) * 1.8, v = 60 + Math.random() * 150;
    S.sparks.push({ x, y, vx: Math.cos(a) * v * dir, vy: Math.sin(a) * v - 30, l: 0.25 + Math.random() * 0.3, a: 0 });
  }
}

// ---------------------------------------------------------------- the backdrop

function backdrop(lean, word, wordAge, wordX) {
  const g = UI.g, t = S.t;
  g.fillStyle = COAL[0]; g.fillRect(0, 0, W, H);
  // the ember band: a broad cut leaning across the screen, darker at its edges, a hot hairline on each side
  for (let y = 0; y < H; y++) {
    const c = lean > 0 ? 400 - y * 0.55 : 240 + y * 0.55, w0 = 170;
    g.fillStyle = '#150a0b'; g.fillRect(Math.round(c), y, w0, 1);
    g.fillStyle = '#1f0e0e'; g.fillRect(Math.round(c + 26), y, w0 - 52, 1);
    g.fillStyle = '#28110f'; for (let x = 0; x < 70; x++) if (bayer(x, y) < 0.5) g.fillRect(Math.round(c + 50 + x), y, 1, 1);
    g.fillStyle = '#6a1c10'; g.fillRect(Math.round(c), y, 1, 1); g.fillRect(Math.round(c + w0), y, 1, 1);
    if (hash2(y, 3, 1) < 0.12) { g.fillStyle = HOT[3]; g.fillRect(Math.round(c + w0 + 1), y, 1, 1); }
  }
  // thin slash lines drifting along the band
  g.fillStyle = '#211617';
  for (let k = 0; k < 6; k++) {
    const off = ((t * (10 + k * 3) + k * 151) % 820) - 90;
    for (let y = 0; y < H; y++) if ((y + k * 7) % 23 < 15) g.fillRect(Math.round(off + (lean > 0 ? -y * 0.55 : y * 0.55)), y, 1, 1);
  }
  // the giant word behind everything, cropped by the screen, drifting
  if (word) {
    const T = bigText(word, 8, '#1a0e0f', { outline: '#2c1314', shear: -0.12, ow: 2 }), k = ease(wordAge, 0.35);
    drawT(g, T, wordX + (1 - k) * 70 * lean - ((t * 5) % 30) * lean, 6);
  }
  // embers rising
  for (let i = 0; i < 46; i++) {
    const sp = 8 + hash2(i, 1, 4) * 22, y = H + 10 - ((t * sp + hash2(i, 2, 4) * (H + 20)) % (H + 20));
    const x = hash2(i, 3, 4) * W + Math.sin(t * 1.3 + i) * 4, f = (t * 3 + i) % 1;
    g.fillStyle = f < 0.15 ? HOT[1] : i % 3 ? HOT[3] : HOT[2];
    g.fillRect(Math.round(x), Math.round(y), 1, 1);
    if (i % 7 === 0) g.fillRect(Math.round(x), Math.round(y) + 1, 1, 1);
  }
  // a hollow band of the game's name scrolling along the foot
  const F = bigText('FALLEMBER  ·  FALLEMBER  ·  FALLEMBER  ·  ', 2, COAL[0], { outline: '#2a1a1b', hollow: true });
  const sx = -((t * 18) % (F.tw / 3));
  drawT(g, F, sx, 300); drawT(g, F, sx + F.tw, 300);
}

// ---------------------------------------------------------------- a word whose letters pop in one by one

function popWord(g, s, x, y, n, age, color, first) {
  const L = lettersOf(s, FONT_E, 1), jag = [0, -2, 1, -1, 2, 0, -1, 1];
  L.out.forEach(([gl, gx], j) => {
    const ch = s.replace(/ /g, '')[j], k = ease(age - j * 0.028, 0.13);
    if (k <= 0) return;
    const T = bigText(ch, n, j === 0 && first ? first : color, {});
    drawT(g, T, x + gx * n, y + jag[j % 8] - (1 - k) * 12);
  });
}

// ---------------------------------------------------------------- the main menu

function drawMenu() {
  const L = LAY[S.layout], it = ITEMS[S.sel], t = S.t, open = t - S.openT, side = L.side;
  backdrop(side, it.k, t - S.selT, side > 0 ? 250 : -60);
  if (L.strip) drawStrip(it, open);
  drawPose(L, open);

  // the list, drawn flat on a layer and then tilted onto the sheet
  LG.clearRect(0, 0, W, H);
  const save = UI.g; UI.g = LG;
  let selBox = null;
  ITEMS.forEach((m, i) => {
    if (i === S.sel) return;
    const inK = back(open - 0.08 - i * 0.035, 0.3), x = L.LX + i * L.stag - (1 - inK) * 220 * side, y = L.LY + i * L.step;
    const T = bigText(m.k, 2, '#cbb9a6', { outline: COAL[0] }), w = T.tw + 34;
    const bx = side > 0 ? x : x + 150 - w;
    slab(LG, bx, y, w, 28, 8, '#191213');
    slab(LG, bx, y + 28, w - 8, 2, 0, '#3a1a16');
    LG.fillStyle = HOT[3]; LG.fillRect(Math.round(bx + 8), y + 6, 2, 16);
    drawT(LG, T, bx + 18, y + 4);
  });
  {
    const i = S.sel, m = ITEMS[i], age = t - S.selT, inK = back(open - 0.08 - i * 0.035, 0.3), kk = back(age, 0.24);
    const x = L.LX + i * L.stag - (1 - inK) * 220 * side + 18 * kk * side, y = L.LY + i * L.step - 3;
    const T = bigText(m.k, 3, INK, {}), w = T.tw + 56, bx = side > 0 ? x : x + 150 - w;
    slab(LG, bx + 7 * side, y + 6, w + 10, 36, 12, RED, 10);            // the red slab behind, a step off
    slab(LG, bx, y, w * ease(age, 0.1) + 10, 36, 12, CREAM, 12);         // the cream blade, swept out
    for (let j = 0; j < 3; j++) { LG.fillStyle = HOT[j]; LG.fillRect(Math.round(bx + 14 - j), y + 36 + j, Math.round((w - 20) * ease(age, 0.18)), 1); }
    popWord(LG, m.k, bx + 22, y + 4, 3, age, INK, RED);
    uiTrail(bx - 6, y + 42, Math.round(w * 0.8), ease(age, 0.2));
    selBox = { x: side > 0 ? bx + w + 6 : bx, y: y + 18 };
  }
  UI.g = save;
  shearBlit(LC, L.slope, L.LX);
  if (S.burstFor !== S.selT && selBox && t - S.selT < 0.05) {
    S.burstFor = S.selT;
    burst(selBox.x, selBox.y + Math.round((selBox.x - L.LX) * L.slope), 12, side);
  }

  // the line along the foot: what the choice does, in plain words
  const g = UI.g, dk = uiDeny(t - S.denyT);
  slab(g, -10, 326, W + 20, 22, 10, COAL[0]);
  g.fillStyle = RED; g.fillRect(0, 325, W, 1);
  uiText(t - S.denyT < 1.2 ? 'Only PARTY opens in this prototype.' : it.say, 24 + dk, 341, { color: CREAM });
  uiText('ENTER OPEN    ESC BACK    1  2  3  LAYOUT', W - 18, 341, { color: HY.dim, align: 'right' });
  // the corner: where you are, and which layout this is
  const TL = bigText('STORM RIDGE', 2, CREAM, { outline: RED, shear: -0.05 }), ty = L.strip ? 70 : 10;
  if (L.strip) { drawT(g, TL, W - TL.tw - 18, ty); uiText('ACT 2  ·  LAYOUT ' + L.name, W - 20, ty + 38, { color: HY.faint, align: 'right' }); }
  else { drawT(g, TL, side > 0 ? 18 : W - TL.tw - 18, ty); uiText('ACT 2  ·  LAYOUT ' + L.name, side > 0 ? 20 : W - 20, 48, { color: HY.faint, align: side > 0 ? 'left' : 'right' }); }

  coverOpen(open, side);
}

// the chosen command's fighter, posing beside the list: cream outline, red shadow, cut in on every change
function drawPose(L, open) {
  const t = S.t, age = t - S.selT;
  PG.clearRect(0, 0, W, H);
  const one = (m, k, out) => {
    const name = L.pose === 'half' ? `half.${m.who}.${m.pose}` : `full.${m.who}.${m.pose % 2 ? 'victory' : 'stand'}`;
    const im = pic(name, 2), sil = pic(name, 2, CREAM), sh = pic(name, 2, RED), dk = pic(name, 2, '#05040a');
    if (!im) return;
    const bob = Math.round(Math.sin(t * 2.1) * 1.4), flip = L.side < 0 && !out;
    let x = L.px - im.width / 2, y = (L.pose === 'half' ? H - im.height + 16 : H - im.height - 30) + bob;
    x += out ? -L.side * 80 * k : (1 - k) * 90 * L.side;
    const put = (c, dx, dy) => {
      if (flip) { PG.save(); PG.translate(Math.round(x + dx) + c.width, Math.round(y + dy)); PG.scale(-1, 1); PG.drawImage(c, 0, 0); PG.restore(); }
      else PG.drawImage(c, Math.round(x + dx), Math.round(y + dy));
    };
    PG.globalAlpha = out ? 1 - k : 1;
    put(dk, 16 * L.side, 10);
    put(sh, -14 * L.side + Math.sin(t * 1.4) * 2, 6);
    for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) put(sil, dx, dy);
    put(im, 0, 0);
    PG.globalAlpha = 1;
  };
  if (S.prev >= 0 && age < 0.18) one(ITEMS[S.prev], ease(age, 0.18), true);
  const inK = Math.min(ease(age, 0.26), ease(open - 0.12, 0.3));
  one(ITEMS[S.sel], inK, false);
  // the new pose is cut in along a leaning line, with a hot edge where the cut is
  const sweep = ease(Math.min(age, open - 0.12), 0.2);
  if (sweep < 1) {
    PG.globalCompositeOperation = 'destination-out';
    for (let y = 0; y < H; y++) {
      const b = Math.round((L.side > 0 ? 300 : 0) + sweep * 380 - y * 0.5);
      if (L.side > 0) PG.fillRect(b, y, W, 1); else PG.fillRect(0, y, Math.max(0, 340 - (b - 0)), 1);
    }
    PG.globalCompositeOperation = 'source-over';
    for (let y = 0; y < H; y++) {
      const b = Math.round((L.side > 0 ? 300 : 0) + sweep * 380 - y * 0.5), ex = L.side > 0 ? b : 340 - b;
      PG.fillStyle = HOT[0]; PG.fillRect(ex, y, 2, 1); PG.fillStyle = HOT[2]; PG.fillRect(ex + (L.side > 0 ? 2 : -1), y, 1, 1);
    }
  }
  UI.g.drawImage(PC, 0, 0);
}

// layout C: the fighter's eye strip across the top, tilted, sliding in when the choice changes
function drawStrip(it, open) {
  const im = PicArt.get('cutin.' + it.who), age = Math.min(S.t - S.selT, open - 0.05);
  if (!im) return;
  const k = ease(age, 0.22), [c, g] = [LC, LG];
  g.clearRect(0, 0, W, H);
  g.fillStyle = COAL[0]; g.fillRect(0, 26, W, im.naturalHeight + 8);
  g.drawImage(im, Math.round((1 - k) * -W), 30);
  g.fillStyle = HOT[1]; g.fillRect(0, 26, Math.round(W * k), 1); g.fillStyle = RED; g.fillRect(0, 30 + im.naturalHeight + 3, Math.round(W * k), 2);
  shearBlit(c, -0.035, 0);
}

// the screen opening: a hot cut runs across and everything behind it is there
function coverOpen(open, side) {
  if (open > 0.4) return;
  const g = UI.g, k = ease(open, 0.34);
  for (let y = 0; y < H; y++) {
    const b = Math.round(-120 + k * (W + 300) - y * 0.45);
    g.fillStyle = COAL[0];
    if (side > 0) g.fillRect(b, y, W, 1); else g.fillRect(0, y, W - b, 1);
    const ex = side > 0 ? b : W - b;
    g.fillStyle = HOT[0]; g.fillRect(ex - 1, y, 2, 1); g.fillStyle = HOT[2]; g.fillRect(ex + side * 2, y, 1, 1);
  }
}

// ---------------------------------------------------------------- the party screen

function drawParty() {
  const t = S.t, P = PARTY[S.pSel], age = t - S.pSelT, g = UI.g;
  backdrop(1, P.name, age, 210);
  // the title, huge and tilted, with a red slab under it
  slab(g, -10, 10, 300, 52, 16, RED, 0);
  slab(g, -10, 62, 260, 3, 0, HOT[2]);
  drawT(g, bigText('PARTY', 4, CREAM, { outline: INK, ow: 2, shear: -0.06 }), 20, 10);
  // the chosen fighter's line, top right
  const nm = bigText(P.name, 3, CREAM, { outline: RED, shear: -0.05 });
  const nk = ease(age, 0.2);
  drawT(g, nm, W - nm.tw - 24 + (1 - nk) * 40, 14);
  uiText(P.tag, W - 24, 58, { color: HOT[1], align: 'right' });

  LG.clearRect(0, 0, W, H);
  const order = [0, 1, 2, 3, 4].filter(i => i !== S.pSel).concat([S.pSel]);
  for (const i of order) card(i);
  shearBlit(LC, -0.035, 0);

  slab(g, -10, 326, W + 20, 22, 10, COAL[0]);
  g.fillStyle = RED; g.fillRect(0, 325, W, 1);
  uiText(`${P.name}  ·  LEVEL ${P.lv}  ·  HP ${P.hp[0]} / ${P.hp[1]}`, 24, 341, { color: CREAM });
  uiText('LEFT  RIGHT  CHOOSE    ESC BACK', W - 18, 341, { color: HY.dim, align: 'right' });
}

function card(i) {
  const P = PARTY[i], on = i === S.pSel, t = S.t, cw = 110, ch = 226, lean = 18;
  const kOn = on ? back(t - S.pSelT, 0.26) : i === S.pPrev ? 1 - ease(t - S.pSelT, 0.18) : 0;
  const inK = back(t - S.partyT - 0.42 - i * 0.05, 0.3);
  const x = 22 + i * 122 + (1 - inK) * (i % 2 ? 1 : -1) * 0, y = 84 - kOn * 16 + (1 - inK) * 260;
  // the card on its own canvas: back, fighter, then everything outside its leaning sides cut away
  CG.clearRect(0, 0, CC.width, CC.height);
  for (let j = 0; j < ch; j++) {
    const k = j / ch;
    CG.fillStyle = on ? (k < 0.5 ? '#241718' : k < 0.8 ? '#2e1a17' : '#3a1c14') : (k < 0.6 ? '#151011' : '#1a1213');
    CG.fillRect(0, j, cw + lean, 1);
  }
  if (on) { CG.fillStyle = '#4a2014'; for (let j = ch - 70; j < ch; j++) for (let q = 0; q < cw + lean; q++) if (bayer(q, j) < (j - ch + 70) / 90) CG.fillRect(q, j, 1, 1); }
  const pose = on && t - S.pSelT > 0.05 ? 'victory' : 'stand', im = pic(`full.${P.who}.${pose}`, 2), sil = pic(`full.${P.who}.${pose}`, 2, on ? CREAM : '#2a2022');
  if (im) {
    const pop = on ? (1 - ease(t - S.pSelT - 0.05, 0.2)) * 14 : 0, bob = on ? Math.round(Math.sin(t * 2.4) * 1.2) : 0;
    const ix = Math.round((cw + lean) / 2 - im.width / 2), iy = Math.round(6 + pop + bob);
    if (on) for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2]]) CG.drawImage(sil, ix + dx, iy + dy);
    CG.drawImage(im, ix, iy);
    if (!on) { CG.globalCompositeOperation = 'source-atop'; CG.fillStyle = 'rgba(11,8,9,0.55)'; CG.fillRect(0, 0, CC.width, CC.height); CG.globalCompositeOperation = 'source-over'; }
  }
  // the name plate, a blade across the foot
  slab(CG, 0, ch - 58, cw + lean - 2, 27, 6, on ? CREAM : '#2a2022', 8);
  drawT(CG, bigText(P.name, 2, on ? INK : HY.dim, {}), 8, ch - 56);
  slab(CG, 0, ch - 30, cw + lean, 30, 0, '#0e0a0b');
  const save = UI.g; UI.g = CG;
  uiText('LV ' + P.lv, 8, ch - 18, { color: on ? HOT[1] : HY.faint });
  uiBar(36, ch - 23, cw - 34, 4, P.hp[0] / P.hp[1], on ? '#e8c070' : '#7a6a50');
  for (let f = 0; f < P.fo[1]; f++) { CG.fillStyle = f < P.fo[0] ? (on ? HOT[2] : '#6a3a2a') : '#2a2022'; CG.fillRect(36 + f * 7, ch - 13, 4, 4); }
  UI.g = save;
  CG.globalCompositeOperation = 'destination-out';
  for (let j = 0; j < ch; j++) { const xo = Math.round(lean * (1 - j / ch)); CG.fillRect(0, j, xo, 1); CG.fillRect(xo + cw, j, CC.width, 1); }
  CG.fillRect(0, ch, CC.width, CC.height);
  CG.globalCompositeOperation = 'source-over';
  // the edge: hot on the chosen card
  for (let j = 0; j < ch; j++) {
    const xo = Math.round(lean * (1 - j / ch));
    CG.fillStyle = on ? HOT[1] : '#2c2224'; CG.fillRect(xo + cw - 1, j, 1, 1);
    if (on) { CG.fillStyle = HOT[3]; CG.fillRect(xo, j, 1, 1); }
  }
  if (on) { slab(LG, x + 6, y + 6, cw, ch, lean, RED); }
  LG.drawImage(CC, Math.round(x), Math.round(y));
}

// ---------------------------------------------------------------- the cut-in between screens

// all five eye strips slam across, one after another, then leave the other way
function drawStrips(age) {
  const g = UI.g, bh = 72;
  PARTY.forEach((P, k) => {
    const im = PicArt.get('cutin.' + P.who), dir = k % 2 ? -1 : 1;
    let x = dir * (1 - ease(age - k * 0.045, 0.16)) * (W + 40);
    if (age > 0.62) x = -dir * ease(age - 0.62 - k * 0.035, 0.16) * (W + 40);
    const y = k * bh;
    for (let j = 0; j < bh; j++) { g.fillStyle = j < 3 || j > bh - 4 ? HOT[3] : COAL[0]; g.fillRect(Math.round(x + (bh - j) * 0.4 * dir) - 30, y + j, W + 60, 1); }
    if (im) g.drawImage(im, Math.round(x), y + Math.round((bh - im.naturalHeight) / 2));
    g.fillStyle = HOT[0]; g.fillRect(Math.round(x) - 30, y, W + 60, 1);
  });
}
function drawWipe(age) {
  const g = UI.g, k = ease(age, 0.2);
  for (let y = 0; y < H; y++) {
    const b = Math.round(-150 + k * (W + 320) - (H - y) * 0.45);
    g.fillStyle = COAL[0]; g.fillRect(0, y, b, 1);
    g.fillStyle = HOT[0]; g.fillRect(b, y, 2, 1); g.fillStyle = HOT[2]; g.fillRect(b + 2, y, 1, 1);
  }
}

// ---------------------------------------------------------------- input, clock, drawing

function key(code) {
  if (S.trans) return;
  const up = ['ArrowUp', 'KeyW'], dn = ['ArrowDown', 'KeyS'], lf = ['ArrowLeft', 'KeyA', 'KeyQ'], rt = ['ArrowRight', 'KeyD', 'KeyE'];
  if (code.startsWith('Digit')) { const n = +code.slice(5) - 1; if (n >= 0 && n < 3) { S.layout = n; S.scr = 'menu'; S.openT = S.t; S.selT = S.t; S.prev = -1; snd('wipe'); } return; }
  if (S.scr === 'menu') {
    if (up.includes(code) || dn.includes(code)) { S.prev = S.sel; S.sel = (S.sel + (up.includes(code) ? -1 : 1) + ITEMS.length) % ITEMS.length; S.selT = S.t; snd('uiMove'); }
    else if (code === 'Enter' || code === 'Space') {
      if (S.sel === 0) { S.trans = { kind: 'strips', t0: S.t }; snd('wipe'); setTimeoutT(0.3, () => snd('cardIn')); }
      else { S.denyT = S.t; snd('deny'); }
    } else if (code === 'Escape') { S.openT = S.t; S.selT = S.t; S.prev = -1; snd('wipe'); }
  } else if (S.scr === 'party') {
    if (lf.includes(code) || rt.includes(code)) { S.pPrev = S.pSel; S.pSel = (S.pSel + (lf.includes(code) ? -1 : 1) + 5) % 5; S.pSelT = S.t; snd('uiMove'); }
    else if (code === 'Escape') { S.trans = { kind: 'wipe', t0: S.t }; snd('uiBack'); }
  }
}
const timers = [];
function setTimeoutT(d, fn) { timers.push([S.t + d, fn]); }

function step(dt) {
  S.t += dt;
  for (let i = timers.length - 1; i >= 0; i--) if (S.t >= timers[i][0]) { timers[i][1](); timers.splice(i, 1); }
  for (const p of S.sparks) { p.a += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.vx *= 0.93; }
  S.sparks = S.sparks.filter(p => p.a < p.l);
  const T = S.trans;
  if (T) {
    const a = S.t - T.t0;
    if (T.kind === 'strips' && a >= 0.5 && S.scr !== 'party') { S.scr = 'party'; S.partyT = S.t - 0.4; S.pSelT = S.t + 0.05; S.pPrev = -1; }
    if (T.kind === 'strips' && a > 0.95) S.trans = null;
    if (T.kind === 'wipe' && a >= 0.22) { S.scr = 'menu'; S.openT = S.t - 0.05; S.selT = S.t - 0.05; S.prev = -1; S.trans = null; }
  }
}

function render() {
  uiBegin();
  if (S.scr === 'menu') drawMenu(); else drawParty();
  const g = UI.g;
  for (const p of S.sparks) { const k = p.a / p.l; g.fillStyle = k < 0.3 ? HOT[0] : k < 0.6 ? HOT[1] : HOT[2]; g.fillRect(Math.round(p.x), Math.round(p.y), k < 0.4 ? 2 : 1, 1); }
  if (S.trans) { const a = S.t - S.trans.t0; if (S.trans.kind === 'strips') drawStrips(a); else drawWipe(a); }
  // on the page: as large as fits, whole pixels where possible
  const dpr = window.devicePixelRatio || 1, cw = Math.round(innerWidth * dpr), chh = Math.round(innerHeight * dpr);
  if (cv.width !== cw || cv.height !== chh) { cv.width = cw; cv.height = chh; }
  const s = Math.min(cw / W, chh / H), dw = Math.round(W * s), dh = Math.round(H * s);
  ctx.imageSmoothingEnabled = false; ctx.fillStyle = '#05040a'; ctx.fillRect(0, 0, cw, chh);
  ctx.drawImage(UI.c, Math.round((cw - dw) / 2), Math.round((chh - dh) / 2), dw, dh);
}

PicArt.warm('half.'); PicArt.warm('full.'); PicArt.warm('cutin.');
window.P5 = { key: c => { key(c); }, step: dt => { step(dt); render(); }, frame: () => UI.c.toDataURL('image/png'), S,
  ready: () => Object.keys(PORTRAIT_ART).filter(n => /^(half|full|cutin)\./.test(n)).every(n => PicArt.get(n)) };
// ?film=1&keys=0.8:ArrowDown,1.2:Enter&len=6&fps=20&layout=0: plays the keys on its own clock and puts every
// frame in <pre id="frames"> (one data URL a line) for tools/mkproto.py to read back.
if (FILM) {
  const fps = +(Q.get('fps') || 20), len = +(Q.get('len') || 6), keys = (Q.get('keys') || '').split(',').filter(Boolean).map(s => { const [a, b] = s.split(':'); return [+a, b]; });
  S.layout = +(Q.get('layout') || 0);
  const go = () => {
    if (!P5.ready()) return setTimeout(go, 50);
    const out = [];
    for (let f = 0; f <= len * fps; f++) {
      const t0 = f / fps;
      for (const k of keys) if (k[0] <= t0 && !k.done) { k.done = true; key(k[1]); }
      step(f ? 1 / fps : 0); render();
      out.push(UI.c.toDataURL('image/png'));
    }
    const pre = document.createElement('pre'); pre.id = 'frames'; pre.textContent = out.join('\n'); document.body.appendChild(pre);
  };
  go();
} else {
  addEventListener('keydown', e => { Sfx.start(); if (/^(Arrow|Space|Enter|Escape|Key|Digit)/.test(e.code)) e.preventDefault(); key(e.code); });
  addEventListener('mousedown', () => Sfx.start());
  let last = performance.now();
  const loop = now => { step(Math.min(0.05, (now - last) / 1000)); last = now; render(); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  cv.focus();
}
