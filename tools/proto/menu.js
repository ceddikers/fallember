'use strict';
// The concept: the pause menu and the party screen (2026-12-11; see kit.js).

// Three layouts that differ in shape. side: which way the list juts.
const LAY = [
  { name: 'A  CASCADE', LX: 30, LY: 62, step: 37, stag: 10, slope: -0.07, side: 1, pose: 'half', px: 478 },
  { name: 'B  SPLIT',   LX: 404, LY: 70, step: 38, stag: -8, slope: -0.13, side: -1, pose: 'half', px: 170 },
  { name: 'C  STRIP',   LX: 26, LY: 100, step: 36, stag: 0, slope: -0.1, side: 1, pose: 'full', px: 486, strip: true },
];
const MENU_ITEMS = [
  { k: 'PARTY',   who: 'hero',    pose: 2, say: 'See who is with you, and how they are doing.', to: 'party' },
  { k: 'ARTS',    who: 'mage',    pose: 2, say: 'The moves each fighter has equipped.', to: 'arts' },
  { k: 'GEAR',    who: 'duelist', pose: 3, say: 'Weapons, armor and charms. Change what each fighter has equipped.', to: 'gear' },
  { k: 'PACK',    who: 'healer',  pose: 0, say: 'The pouch: things you can use in a fight.', to: 'pack' },
  { k: 'BOONS',   who: 'archer',  pose: 0, say: 'The gifts you have picked up on this run.', to: 'boons' },
  { k: 'OPTIONS', who: 'duelist', pose: 1, say: 'Sound, timing and how the game looks.', to: 'options' },
  { k: 'MAP',     who: 'archer',  pose: 3, say: 'Back to the road.', to: 'map' },
];

const MenuScr = {
  layout: 0, sel: 0, selT: -9, prev: -1, denyT: -9,
  enter() { this.selT = Proto.t; this.prev = -1; },
  key(code) {
    const up = ['ArrowUp', 'KeyW'], dn = ['ArrowDown', 'KeyS'];
    if (code.startsWith('Digit')) { const n = +code.slice(5) - 1; if (n >= 0 && n < 3) { this.layout = n; Proto.openT = Proto.t; this.selT = Proto.t; this.prev = -1; snd('wipe'); } return; }
    if (up.includes(code) || dn.includes(code)) { this.prev = this.sel; this.sel = (this.sel + (up.includes(code) ? -1 : 1) + MENU_ITEMS.length) % MENU_ITEMS.length; this.selT = Proto.t; snd('uiMove'); }
    else if (code === 'Enter' || code === 'Space') {
      const it = MENU_ITEMS[this.sel];
      if (Proto.screens[it.to]) Proto.go(it.to, null, it.to === 'party' ? 'strips' : it.to === 'map' ? 'wipe' : 'cut');
      else { this.denyT = Proto.t; snd('deny'); }
    } else if (code === 'Escape') Proto.go('map', null, 'wipe');
  },
  draw() {
    const L = LAY[this.layout], it = MENU_ITEMS[this.sel], t = Proto.t, open = Proto.age, side = L.side;
    backdrop(side, it.k, t - this.selT, side > 0 ? 250 : -60);
    if (L.strip) this.strip(it, open);
    this.pose(L, open);
    cmdList(MENU_ITEMS, { x: L.LX, y: L.LY, step: L.step, stag: L.stag, slope: L.slope, side, w: L.w, get: () => this.sel }, this.sel, this.selT, open);
    footBar(t - this.denyT < 1.2 ? 'Not drawn in this concept yet.' : it.say, 'ENTER OPEN    ESC MAP    1  2  3  LAYOUT', { deny: this.denyT });
    const g = UI.g, TL = bigText('STORM RIDGE', 2, CREAM, { outline: RED, shear: -0.05 }), ty = L.strip ? 70 : 10;
    if (L.strip) { drawT(g, TL, W - TL.tw - 18, ty); uiText('ACT 2  ·  LAYOUT ' + L.name, W - 20, ty + 38, { color: HY.faint, align: 'right' }); }
    else { drawT(g, TL, side > 0 ? 18 : W - TL.tw - 18, ty); uiText('ACT 2  ·  LAYOUT ' + L.name, side > 0 ? 20 : W - 20, 48, { color: HY.faint, align: side > 0 ? 'left' : 'right' }); }
    coverOpen(open, side);
  },
  // the chosen command's fighter, posing beside the list, cut in on every change
  pose(L, open) {
    const t = Proto.t, age = t - this.selT;
    PG.clearRect(0, 0, W, H);
    const one = (m, k, out) => {
      const name = L.pose === 'half' ? `half.${m.who}.${m.pose}` : `full.${m.who}.${m.pose % 2 ? 'victory' : 'stand'}`, im = pic(name, 2);
      if (!im) return;
      const bob = Math.round(Math.sin(t * 2.1) * 1.4);
      let x = L.px - im.width / 2, y = (L.pose === 'half' ? H - im.height + 16 : H - im.height - 30) + bob;
      x += out ? -L.side * 80 * k : (1 - k) * 90 * L.side;
      posed(PG, name, 2, x, y, { side: L.side, flip: L.side < 0 && !out, sway: Math.sin(t * 1.4) * 2, alpha: out ? 1 - k : 1 });
    };
    if (this.prev >= 0 && age < 0.18) one(MENU_ITEMS[this.prev], ease(age, 0.18), true);
    one(MENU_ITEMS[this.sel], Math.min(ease(age, 0.26), ease(open - 0.12, 0.3)), false);
    cutIn(PG, Math.min(age, open - 0.12), L.side);
    UI.g.drawImage(PC, 0, 0);
  },
  strip(it, open) {
    const im = PicArt.get('cutin.' + it.who), age = Math.min(Proto.t - this.selT, open - 0.05);
    if (!im) return;
    const k = ease(age, 0.22);
    LG.clearRect(0, 0, W, H);
    LG.fillStyle = COAL[0]; LG.fillRect(0, 26, W, im.naturalHeight + 8);
    LG.drawImage(im, Math.round((1 - k) * -W), 30);
    LG.fillStyle = HOT[1]; LG.fillRect(0, 26, Math.round(W * k), 1); LG.fillStyle = RED; LG.fillRect(0, 30 + im.naturalHeight + 3, Math.round(W * k), 2);
    shearBlit(LC, -0.035, 0);
  },
};
// a layer's new picture cut in along a leaning line, a hot edge where the cut is (age: since it changed)
function cutIn(g, age, side = 1, x0 = 300, span = 380) {
  const sweep = ease(age, 0.2);
  if (sweep >= 1) return;
  g.globalCompositeOperation = 'destination-out';
  for (let y = 0; y < H; y++) {
    const b = Math.round((side > 0 ? x0 : 0) + sweep * span - y * 0.5);
    if (side > 0) g.fillRect(b, y, W, 1); else g.fillRect(0, y, Math.max(0, 340 - b), 1);
  }
  g.globalCompositeOperation = 'source-over';
  for (let y = 0; y < H; y++) {
    const b = Math.round((side > 0 ? x0 : 0) + sweep * span - y * 0.5), ex = side > 0 ? b : 340 - b;
    g.fillStyle = HOT[0]; g.fillRect(ex, y, 2, 1); g.fillStyle = HOT[2]; g.fillRect(ex + (side > 0 ? 2 : -1), y, 1, 1);
  }
}
Proto.add('menu', MenuScr);

// ---------------------------------------------------------------- the party: five tilted cards

const PARTY_DATA = {
  hero:    { name: 'HERO',    lv: 9, hp: [412, 520], fo: [3, 5], tag: 'SWORD  ·  FIRE' },
  mage:    { name: 'MAGE',    lv: 9, hp: [288, 340], fo: [5, 6], tag: 'GRIMOIRE  ·  FROST AND STORM' },
  duelist: { name: 'DUELIST', lv: 8, hp: [350, 410], fo: [2, 5], tag: 'RAPIER  ·  MARKS' },
  archer:  { name: 'ARCHER',  lv: 8, hp: [376, 390], fo: [4, 5], tag: 'BOW  ·  LORE' },
  healer:  { name: 'HEALER',  lv: 8, hp: [300, 330], fo: [6, 6], tag: 'LANTERN  ·  SONGS' },
};
const PartyScr = {
  sel: 0, prev: -1, selT: -9,
  enter() { this.selT = Proto.t + 0.05; this.prev = -1; },
  key(code) {
    const lf = ['ArrowLeft', 'KeyA', 'KeyQ'], rt = ['ArrowRight', 'KeyD', 'KeyE'];
    if (lf.includes(code) || rt.includes(code)) { this.prev = this.sel; this.sel = (this.sel + (lf.includes(code) ? -1 : 1) + 5) % 5; this.selT = Proto.t; snd('uiMove'); }
    else if (code === 'Enter' || code === 'Space') Proto.go('status', PARTY_KINDS[this.sel], 'cut');
    else if (code === 'Escape') goBack();
  },
  draw() {
    const t = Proto.t, kind = PARTY_KINDS[this.sel], P = PARTY_DATA[kind], age = t - this.selT, g = UI.g;
    backdrop(1, P.name, age, 210);
    titleSlab('PARTY', Proto.age);
    const nm = bigText(P.name, 3, CREAM, { outline: RED, shear: -0.05 }), nk = ease(age, 0.2);
    drawT(g, nm, W - nm.tw - 24 + (1 - nk) * 40, 14);
    uiText(P.tag, W - 24, 58, { color: HOT[1], align: 'right' });
    LG.clearRect(0, 0, W, H);
    const order = [0, 1, 2, 3, 4].filter(i => i !== this.sel).concat([this.sel]);
    for (const i of order) this.card(i);
    shearBlit(LC, -0.035, 0);
    footBar(`${P.name}  ·  LEVEL ${P.lv}  ·  HP ${P.hp[0]} / ${P.hp[1]}`, 'LEFT  RIGHT  CHOOSE    ENTER  STATUS    ESC BACK');
  },
  card(i) {
    const kind = PARTY_KINDS[i], P = PARTY_DATA[kind], on = i === this.sel, t = Proto.t, cw = 110, ch = 226, lean = 18;
    const kOn = on ? back(t - this.selT, 0.26) : i === this.prev ? 1 - ease(t - this.selT, 0.18) : 0;
    const inK = back(Proto.age - 0.02 - i * 0.05, 0.3);
    const x = 22 + i * 122, y = 84 - kOn * 16 + (1 - inK) * 260;
    CG.clearRect(0, 0, CC.width, CC.height);
    for (let j = 0; j < ch; j++) { const k = j / ch; CG.fillStyle = on ? (k < 0.5 ? '#241718' : k < 0.8 ? '#2e1a17' : '#3a1c14') : (k < 0.6 ? '#151011' : '#1a1213'); CG.fillRect(0, j, cw + lean, 1); }
    if (on) { CG.fillStyle = '#4a2014'; for (let j = ch - 70; j < ch; j++) for (let q = 0; q < cw + lean; q++) if (bayer(q, j) < (j - ch + 70) / 90) CG.fillRect(q, j, 1, 1); }
    const pose = on && t - this.selT > 0.05 ? 'victory' : 'stand', name = `full.${kind}.${pose}`, im = pic(name, 2);
    if (im) {
      const pop = on ? (1 - ease(t - this.selT - 0.05, 0.2)) * 14 : 0, bob = on ? Math.round(Math.sin(t * 2.4) * 1.2) : 0;
      const ix = Math.round((cw + lean) / 2 - im.width / 2), iy = Math.round(6 + pop + bob);
      if (on) for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2]]) CG.drawImage(pic(name, 2, CREAM), ix + dx, iy + dy);
      CG.drawImage(im, ix, iy);
      if (!on) { CG.globalCompositeOperation = 'source-atop'; CG.fillStyle = 'rgba(11,8,9,0.55)'; CG.fillRect(0, 0, CC.width, CC.height); CG.globalCompositeOperation = 'source-over'; }
    }
    if (on) blade(CG, 0, ch - 58, cw + lean - 2, 27, 6, 8, steel); else slab(CG, 0, ch - 58, cw + lean - 2, 27, 6, '#2a2022', 8);
    drawT(CG, bigText(P.name, 2, on ? HOT[0] : HY.dim, on ? { outline: HOT[4] } : {}), 8, ch - 56);
    slab(CG, 0, ch - 30, cw + lean, 30, 0, '#0e0a0b');
    small(CG, 'LV ' + P.lv, 8, ch - 18, { color: on ? HOT[1] : HY.faint });
    bar(CG, 36, ch - 23, cw - 34, 4, P.hp[0] / P.hp[1], on ? '#e8c070' : '#7a6a50');
    for (let f = 0; f < P.fo[1]; f++) { CG.fillStyle = f < P.fo[0] ? (on ? HOT[2] : '#6a3a2a') : '#2a2022'; CG.fillRect(36 + f * 7, ch - 13, 4, 4); }
    CG.globalCompositeOperation = 'destination-out';
    for (let j = 0; j < ch; j++) { const xo = Math.round(lean * (1 - j / ch)); CG.fillRect(0, j, xo, 1); CG.fillRect(xo + cw, j, CC.width, 1); }
    CG.fillRect(0, ch, CC.width, CC.height);
    CG.globalCompositeOperation = 'source-over';
    for (let j = 0; j < ch; j++) { const xo = Math.round(lean * (1 - j / ch)); CG.fillStyle = on ? HOT[1] : '#2c2224'; CG.fillRect(xo + cw - 1, j, 1, 1); if (on) { CG.fillStyle = HOT[3]; CG.fillRect(xo, j, 1, 1); } }
    if (on) slab(LG, x + 6, y + 6, cw, ch, lean, HOT[3]);
    LG.drawImage(CC, Math.round(x), Math.round(y));
    hit(x + 4, y, cw + lean - 8, ch, () => steer(() => this.sel, i, 'ArrowRight'), { id: 'card' + i });
  },
};
Proto.add('party', PartyScr);
