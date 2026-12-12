'use strict';
// The concept's menu screens (2026-12-11): Status, Arts, Gear, Pack, Boons, Options. Moves and stats are read from the
// game (KITS, MOVES, POUCH, BOONS); gear and levels are made up for the concept.

const CONCEPT_GEAR = {
  hero:    { weapon: ['Tuskblade', 2], armor: ['Boarhide Coat', 1], charm: ['Ember Locket', 3] },
  mage:    { weapon: ['Runed Grimoire', 2], armor: ['Featherweave Cloak', 1], charm: ['Frostbloom Bead', 2] },
  duelist: { weapon: ['Talon Estoc', 2], armor: ['Windrunner Leathers', 2], charm: ['Quickstep Boots', 3] },
  archer:  { weapon: ['Tusk Recurve', 2], armor: ['Windrunner Leathers', 2], charm: ['Duskfeather Charm', 2] },
  healer:  { weapon: ['Runed Lantern', 2], armor: ['Bastion Coat', 2], charm: ['Tusk Token', 1] },
};
const GEAR_CHOICES = {
  weapon: { hero: [['Tuskblade', 2, { str: 14, cdmg: 10 }], ['Runebreaker', 3, { str: 20, def: 4 }], ['Heartbrand', 4, { str: 26, crit: 6 }], ['Hidebound Sword', 1, { str: 5 }]] },
  armor: [['Boarhide Coat', 1, { def: 8 }], ['Bastion Coat', 2, { def: 16, res: 4 }], ['Runebound Mail', 3, { def: 20, res: 10 }], ['Mirror Mail', 4, { def: 22, res: 18 }]],
  charm: [['Ember Locket', 3, { crit: 8, cdmg: 15 }], ['Tusk Token', 1, { str: 3 }], ['Frostbloom Bead', 2, { mag: 6 }], ['Quickstep Boots', 3, { spd: 6 }]],
};
const WEAPON_WORD = { hero: 'SWORD', mage: 'GRIMOIRE', duelist: 'RAPIER', archer: 'BOW', healer: 'LANTERN' };
const STAT_ROWS = [['HP', 'hp', 900], ['STR', 'str', 60], ['MAG', 'mag', 60], ['DEF', 'def', 50], ['RES', 'res', 50], ['SPD', 'spd', 40], ['CRIT', 'crit', 30], ['CRIT DMG', 'cdmg', 100]];
const rarCol = r => (GEM_COL[r] || GEM_COL[1])[1];
const kitOf = k => KITS[k] || { stats: {} };
function statsOf(k) {
  const K = kitOf(k), s = Object.assign({ hp: K.hp || 400 }, K.stats), lv = PARTY_DATA[k].lv;
  const out = {}; for (const [, id] of STAT_ROWS) out[id] = Math.round((s[id] || 0) * (id === 'hp' ? 1 : 1 + lv * 0.06) + (id === 'cdmg' ? 50 : 0));
  out.hp = PARTY_DATA[k].hp[1];
  return out;
}

// the five faces along the top right, the chosen one bigger and lit (Q / E turn them)
function fighterTabs(sel, selT, o = {}) {
  const g = UI.g, t = Proto.t, x0 = o.x || 372, y0 = o.y || 14;
  PARTY_KINDS.forEach((k, i) => {
    const on = i === sel, kk = on ? back(t - selT, 0.22) : 0, x = x0 + i * 44 + (i > sel ? 10 : 0), y = y0 - kk * 4;
    slab(g, x - 2, y - 2, 42, 40, 8, on ? HOT[2] : '#2a1e20');
    if (on) blade(g, x, y, 38, 36, 8, 0, steel); else slab(g, x, y, 38, 36, 8, '#151011');
    hit(x - 2, y - 2, 42, 40, () => steer(() => Proto.cur.f, i, 'KeyE'), { id: 'ftab' + i });
    const face = pic(`face.${k}.normal.32`, 1);
    if (face) { g.save(); if (!on) g.globalAlpha = 0.45; g.drawImage(face, x + 6, y + 2); g.restore(); }
  });
  uiText('Q', x0 - 12, y0 + 24, { color: HY.faint }); uiText('E', x0 + 5 * 44 + 18, y0 + 24, { color: HY.faint });
}
const tabKeys = (code, S) => {
  const lf = ['KeyQ'], rt = ['KeyE'];
  if (lf.includes(code) || rt.includes(code)) { S.f = (S.f + (lf.includes(code) ? -1 : 1) + 5) % 5; S.fT = Proto.t; snd('uiMove'); return true; }
  return false;
};
// a stamp that slams onto the screen (EQUIPPED), big then settling, a little crooked
function stamp(word, x, y, age, col = RED) {
  if (age < 0 || age > 1.6) return;
  const g = UI.g, k = back(age, 0.16, 3), T = bigText(word, 3, col, { outline: CREAM, ow: 2, shear: -0.12 });
  g.save(); g.globalAlpha = age > 1.2 ? 1 - (age - 1.2) / 0.4 : 1;
  const s = 1 + (1 - k) * 0.6; g.translate(x, y); g.scale(s, s); g.drawImage(T.c, -T.w / 2, -T.h / 2); g.restore();
}

// ---------------------------------------------------------------- Status: one fighter, all their numbers

const StatusScr = {
  f: 0, fT: -9,
  enter(kind) { if (kind) this.f = PARTY_KINDS.indexOf(kind); this.fT = Proto.t; },
  key(code) {
    if (tabKeys(code, this) || code === 'ArrowLeft' || code === 'ArrowRight') { if (code.startsWith('Arrow')) { this.f = (this.f + (code === 'ArrowLeft' ? -1 : 1) + 5) % 5; this.fT = Proto.t; snd('uiMove'); } return; }
    if (code === 'Escape') Proto.go('party', null, 'wipe');
  },
  draw() {
    const k = PARTY_KINDS[this.f], P = PARTY_DATA[k], age = Proto.t - this.fT, g = UI.g, st = statsOf(k);
    backdrop(-1, P.name, age, -40, { bandX: 120 });
    // the pose, big on the left, cut in when the fighter changes
    PG.clearRect(0, 0, W, H);
    const nm = `half.${k}.1`, im = pic(nm, 2);
    if (im) posed(PG, nm, 2, 150 - im.width / 2 - (1 - ease(age, 0.25)) * 70, H - im.height + 16 + Math.round(Math.sin(Proto.t * 2) * 1.2), { side: -1, sway: Math.sin(Proto.t * 1.4) * 2 });
    cutIn(PG, age, -1);
    g.drawImage(PC, 0, 0);
    fighterTabs(this.f, this.fT);
    // name, level and XP
    txt(g, P.name, 300 + (1 - ease(age, 0.2)) * 40, 62, 4, CREAM, { outline: RED, ow: 2, shear: -0.06 });
    txt(g, 'LV', 300, 120, 1, HOT[1]); txt(g, String(P.lv), 318, 112, 2, CREAM, { outline: INK });
    uiText('NEXT LEVEL', 352, 118, { color: HY.faint }); bar(g, 352, 121, 120, 4, 0.62, HOT[1]);
    uiText(P.tag, 620, 118, { color: HY.dim, align: 'right' });
    // the eight stats, tilted rows sliding in one after another
    LG.clearRect(0, 0, W, H);
    STAT_ROWS.forEach(([lab, id, mx], i) => {
      const kk = back(age - 0.05 - i * 0.03, 0.26), x = 300 + i * 4 + (1 - kk) * 200, y = 134 + i * 19;
      slab(LG, x, y, 300, 17, 6, i % 2 ? '#191213' : '#1e1516');
      small(LG, lab, x + 12, y + 12, { color: HY.dim });
      txt(LG, String(st[id]) + (id === 'cdmg' ? '%' : ''), x + 136, y, 2, CREAM, { align: 'right' });
      bar(LG, x + 148, y + 7, 140, 4, Math.min(1, st[id] / mx), id === 'hp' ? '#e8c070' : HOT[2]);
    });
    shearBlit(LC, -0.04, 300);
    // equipped
    const G = CONCEPT_GEAR[k];
    [['weapon', WEAPON_WORD[k]], ['armor', 'ARMOR'], ['charm', 'CHARM']].forEach(([s, lab], i) => {
      const x = 296 + i * 112, y = 318 - 18;
      slab(g, x, y, 108, 20, 6, '#0e0a0b');
      uiText(lab, x + 10, y + 8, { color: HY.faint }); uiText(G[s][0], x + 10, y + 17, { color: rarCol(G[s][1]) });
    });
    footBar(`${P.name} is level ${P.lv}.`, 'Q  E  FIGHTER    ESC BACK');
    coverOpen(Proto.age, -1);
  },
};
Proto.add('status', StatusScr);

// ---------------------------------------------------------------- Arts: the moves a fighter takes into a run

const ArtsScr = {
  f: 0, fT: -9, sel: 0, selT: -9, off: {}, stampT: -9, stampW: '',
  enter() { this.fT = Proto.t; this.selT = Proto.t; },
  rows() {
    const K = kitOf(PARTY_KINDS[this.f]), ids = [K.basic, ...(K.skills || []), K.ult].filter(id => MOVES[id]);
    return ids.map(id => ({ id, k: MOVES[id].name.toUpperCase(), ult: id === K.ult, basic: id === K.basic }));
  },
  key(code) {
    if (tabKeys(code, this)) { this.sel = 0; this.selT = Proto.t; return; }
    const R = this.rows();
    if (code === 'ArrowUp' || code === 'ArrowDown') { this.sel = (this.sel + (code === 'ArrowUp' ? -1 : 1) + R.length) % R.length; this.selT = Proto.t; snd('uiMove'); }
    else if (code === 'Enter' || code === 'Space') {
      const r = R[this.sel]; if (r.basic) { this.stampW = 'ALWAYS ON'; this.stampT = Proto.t; snd('deny'); return; }
      this.off[r.id] = !this.off[r.id]; this.stampW = this.off[r.id] ? 'OFF' : r.ult ? 'ULTIMATE' : 'EQUIPPED'; this.stampT = Proto.t; snd(this.off[r.id] ? 'uiBack' : 'cardIn');
    } else if (code === 'Escape') goBack();
  },
  draw() {
    const k = PARTY_KINDS[this.f], g = UI.g, R = this.rows(), r = R[this.sel] || R[0], m = MOVES[r.id], age = Proto.t - this.selT;
    backdrop(1, 'ARTS', Proto.age, 300);
    titleSlab('ARTS', Proto.age);
    fighterTabs(this.f, this.fT);
    const rows = R.map(q => ({ k: q.k, dim: this.off[q.id], tag: q.ult ? 'ULTIMATE' : this.off[q.id] ? '' : 'EQUIPPED' }));
    cmdList(rows, { x: 22, y: 84, step: 32, stag: 6, slope: -0.05, side: 1, n: 2, minW: 210, get: () => this.sel }, this.sel, this.selT, Proto.age);
    // the chosen move, on a card at the right: name, what it does, its cost and kind of press
    const x = 352 + (1 - ease(age, 0.2)) * 30, y = 74;
    slab(g, x + 6, y + 6, 268, 228, 14, HOT[4]);
    slab(g, x, y, 268, 228, 14, '#140e0f');
    const pn = `half.${k}.${(this.sel % 4)}`, im = pic(pn, 1);
    if (im) { g.save(); g.globalAlpha = 0.5; g.drawImage(im, x + 268 - im.width - 6, y + 228 - im.height); g.restore(); }
    txt(g, m.name.toUpperCase(), x + 22, y + 14, 2, CREAM, { outline: INK, shear: -0.04 });
    const kindWord = { press: 'PRESS', hold: 'HOLD', cast: 'CAST', song: 'SONG', keys: 'KEYS', sweep: 'SWEEP', string: 'KEYS' }[m.kind] || (r.ult ? 'ULT' : 'PRESS');
    slab(g, x + 18, y + 44, 70, 14, 4, CREAM); uiText(kindWord, x + 30, y + 54, { color: INK });
    for (let f = 0; f < (m.cost || 0); f++) { g.fillStyle = HOT[2]; slab(g, x + 98 + f * 9, y + 46, 6, 10, 3, HOT[2]); }
    if (r.ult) uiText('NO FOCUS · FILLS AS YOU FIGHT', x + 98, y + 54, { color: HOT[1] });
    const save = UI.g; UI.g = g; uiWrap(m.hint || '', x + 20, y + 80, 170, { color: HY.body }, 11); if (m.note) uiWrap(m.note, x + 20, y + 140, 170, { color: HY.dim }, 11); UI.g = save;
    stamp(this.stampW, x + 140, y + 120, Proto.t - this.stampT, this.stampW === 'OFF' ? '#6a5a54' : RED);
    footBar('Equipped moves come with this fighter on a run. At least one must stay equipped.', 'Q  E  FIGHTER    ENTER  EQUIP    ESC BACK');
    coverOpen(Proto.age, 1);
  },
};
Proto.add('arts', ArtsScr);

// ---------------------------------------------------------------- Gear: three slots, a before-and-after

const GearScr = {
  f: 0, fT: -9, sel: 0, selT: -9, pick: 0, pickT: -9, stampT: -9, worn: {},
  enter() { this.fT = Proto.t; this.selT = Proto.t; this.pick = 0; },
  slots() { return ['weapon', 'armor', 'charm']; },
  choices(s) { const k = PARTY_KINDS[this.f]; return s === 'weapon' ? (GEAR_CHOICES.weapon[k] || [[CONCEPT_GEAR[k].weapon[0], CONCEPT_GEAR[k].weapon[1], { str: 12 }], ['Emberfall', 5, { str: 30, mag: 10 }]]) : GEAR_CHOICES[s]; },
  key(code) {
    if (tabKeys(code, this)) { this.pick = 0; return; }
    if (code === 'ArrowUp' || code === 'ArrowDown') { this.sel = (this.sel + (code === 'ArrowUp' ? -1 : 1) + 3) % 3; this.selT = Proto.t; this.pick = 0; this.pickT = Proto.t; snd('uiMove'); }
    else if (code === 'ArrowLeft' || code === 'ArrowRight') { const n = this.choices(this.slots()[this.sel]).length; this.pick = (this.pick + (code === 'ArrowLeft' ? -1 : 1) + n) % n; this.pickT = Proto.t; snd('uiMove'); }
    else if (code === 'Enter' || code === 'Space') { const s = this.slots()[this.sel], c = this.choices(s)[this.pick]; this.worn[PARTY_KINDS[this.f] + s] = c; this.stampT = Proto.t; snd('cardIn'); }
    else if (code === 'Escape') goBack();
  },
  draw() {
    const k = PARTY_KINDS[this.f], g = UI.g, S = this.slots(), s = S[this.sel], C = this.choices(s), c = C[this.pick], age = Proto.t - this.pickT;
    backdrop(1, 'GEAR', Proto.age, 300);
    titleSlab('GEAR', Proto.age);
    fighterTabs(this.f, this.fT);
    const nowOf = q => this.worn[k + q] || (q === 'weapon' ? this.choices('weapon')[0] : GEAR_CHOICES[q].find(z => z[0] === CONCEPT_GEAR[k][q][0]) || GEAR_CHOICES[q][0]);
    const rows = S.map(q => ({ k: q === 'weapon' ? WEAPON_WORD[k] : q.toUpperCase(), tag: nowOf(q)[0].toUpperCase() }));
    cmdList(rows, { x: 22, y: 92, step: 40, stag: 8, slope: -0.05, side: 1, n: 2, minW: 200, get: () => this.sel }, this.sel, this.selT, Proto.age);
    // the full figure under the list, holding what they hold
    const fn = `full.${k}.stand`, im = pic(fn, 1);
    if (im) posed(g, fn, 1, 296 - im.width / 2, 318 - im.height, { outline: CREAM, sway: 0 });
    // the choice: a card that turns left and right, its stats against what is equipped
    const now = nowOf(s), x = 350, y = 84, dir = 1;
    slab(g, x + 6, y + 6, 270, 200, 14, HOT[4]); slab(g, x, y, 270, 200, 14, '#140e0f');
    hit(x, y, 270, 200, () => {}, { id: 'gearcard' });
    for (const [ax, code, ch] of [[x + 6, 'ArrowLeft', '<'], [x + 240, 'ArrowRight', '>']]) {
      const over = mouseIn(ax, y + 10, 28, 26);
      slab(g, ax + 2, y + 12, 22, 22, 4, over ? HOT[3] : '#241a1c'); uiText(ch, ax + 13, y + 27, { color: over ? HOT[0] : HOT[1], align: 'center' });
      hit(ax, y + 10, 28, 26, () => {}, { click: () => Proto.key(code), id: 'gear' + ch });
    }
    const kx = (1 - ease(age, 0.16)) * 30 * dir;
    txt(g, c[0].toUpperCase(), x + 30 + kx, y + 14, 2, rarCol(c[1]), { outline: INK });
    uiGems(x + 30, y + 44, c[1]);
    uiText(['', 'COMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHIC'][c[1]], x + 30 + 8 * c[1] + 6, y + 50, { color: HY.dim });
    uiText(c[0] === now[0] ? 'EQUIPPED NOW' : 'REPLACES ' + now[0].toUpperCase(), x + 30, y + 70, { color: c[0] === now[0] ? HOT[1] : HY.dim });
    const ids = [...new Set([...Object.keys(now[2]), ...Object.keys(c[2])])];
    ids.forEach((id, i) => {
      const a = now[2][id] || 0, b = c[2][id] || 0, yy = y + 92 + i * 22, lab = (STAT_ROWS.find(q => q[1] === id) || [id.toUpperCase()])[0];
      slab(g, x + 20, yy, 230, 18, 4, '#1a1213');
      uiText(lab, x + 30, yy + 12, { color: HY.dim });
      txt(g, String(a), x + 120, yy + 2, 1, HY.dim, { align: 'right' });
      uiText('>', x + 132, yy + 12, { color: HY.faint });
      txt(g, String(b), x + 170, yy, 2, b > a ? '#9af0b4' : b < a ? '#ff8a7a' : CREAM, { align: 'right' });
      if (b !== a) uiText((b > a ? '+' : '') + (b - a), x + 214, yy + 12, { color: b > a ? '#9af0b4' : '#ff8a7a' });
    });
    stamp('EQUIPPED', x + 135, y + 110, Proto.t - this.stampT);
    footBar(`Before and after: ${c[0]}.`, 'Q  E  FIGHTER    LEFT  RIGHT  CHOOSE    ENTER  EQUIP    ESC BACK');
    coverOpen(Proto.age, 1);
  },
};
Proto.add('gear', GearScr);

// ---------------------------------------------------------------- Pack: the pouch and what you carry home

const PackScr = {
  sel: 0, selT: -9,
  enter() { this.selT = Proto.t; },
  rows() { return POUCH_ORDER.map(id => ({ id, k: POUCH[id].name.toUpperCase(), n: { potion: 3, draught: 1, clear: 1, ash: 1, honey: 2 }[id] })); },
  key(code) {
    const R = this.rows();
    if (code === 'ArrowUp' || code === 'ArrowDown') { this.sel = (this.sel + (code === 'ArrowUp' ? -1 : 1) + R.length) % R.length; this.selT = Proto.t; snd('uiMove'); }
    else if (code === 'Escape') goBack();
  },
  draw() {
    const g = UI.g, R = this.rows(), r = R[this.sel], it = POUCH[r.id], age = Proto.t - this.selT;
    backdrop(1, 'PACK', Proto.age, 300);
    titleSlab('PACK', Proto.age);
    cmdList(R.map(q => ({ k: q.k, tag: 'x' + q.n })), { x: 22, y: 88, step: 34, stag: 8, slope: -0.06, side: 1, n: 2, minW: 230, get: () => this.sel }, this.sel, this.selT, Proto.age);
    // the bottle, drawn big in its own colours, bobbing
    const cx = 470, cy = 150 + Math.sin(Proto.t * 2) * 3, T = it.tones, sc = back(age, 0.3);
    slab(g, cx - 90, cy - 70, 180, 140, 20, '#140e0f');
    g.save(); g.translate(cx, cy); g.scale(sc, sc);
    const px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    px(-6, -44, 12, 10, '#8a6448'); px(-10, -34, 20, 6, T[2]); px(-22, -28, 44, 58, T[2]); px(-20, -26, 40, 54, T[1]); px(-16, -22, 8, 30, T[0]); px(-20, 18, 40, 10, T[2]);
    g.restore();
    for (let i = 0; i < 8; i++) { const a = Proto.t * 1.5 + i * 0.8; g.fillStyle = T[i % 2]; g.fillRect(Math.round(cx + Math.cos(a) * 60), Math.round(cy + Math.sin(a * 1.3) * 40), 1, 1); }
    txt(g, 'x' + r.n, cx + 60, cy + 30, 3, CREAM, { outline: RED, ow: 2, align: 'center' });
    slab(g, 360, 240, 250, 52, 10, '#0e0a0b');
    const save = UI.g; UI.g = g; uiWrap(it.hint, 376, 258, 220, { color: CREAM }, 11); UI.g = save;
    footBar('Five of each at most. Items work on whoever you point at.', 'UP  DOWN  CHOOSE    ESC BACK');
    coverOpen(Proto.age, 1);
  },
};
Proto.add('pack', PackScr);

// ---------------------------------------------------------------- Boons: the run's gifts as big tilted tiles

const BoonScr = {
  sel: 0, selT: -9,
  ids() { return Object.keys(BOONS).filter(id => boonIcon(id)).slice(0, 10); },
  enter() { this.selT = Proto.t; },
  key(code) {
    const n = this.ids().length, d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -5, ArrowDown: 5 }[code];
    if (d) { this.sel = (this.sel + d + n) % n; this.selT = Proto.t; snd('uiMove'); }
    else if (code === 'Escape') goBack();
  },
  draw() {
    const g = UI.g, ids = this.ids(), id = ids[this.sel], B = BOONS[id], age = Proto.t - this.selT;
    backdrop(1, 'BOONS', Proto.age, 300);
    titleSlab('BOONS', Proto.age);
    LG.clearRect(0, 0, W, H);
    ids.forEach((q, i) => {
      const on = i === this.sel, c = i % 5, r = Math.floor(i / 5), kk = on ? back(age, 0.22) : 0, inK = back(Proto.age - 0.1 - i * 0.03, 0.3);
      const x = 30 + c * 66 + r * 16, y = 94 + r * 80 - kk * 8 + (1 - inK) * 300, ic = boonIcon(q);
      if (on) slab(LG, x + 5, y + 5, 58, 58, 12, HOT[3]);
      if (on) blade(LG, x, y, 58, 58, 12, 0, steel); else slab(LG, x, y, 58, 58, 12, '#191213');
      hit(x, y, 58, 58, () => steer(() => this.sel, i, 'ArrowRight'), { id: 'boon' + i });
      if (ic) { LG.save(); if (!on) LG.globalAlpha = 0.7; LG.drawImage(ic, Math.round(x + 35 - ic.width), Math.round(y + 29 - ic.height), ic.width * 2, ic.height * 2); LG.restore(); }
    });
    shearBlit(LC, -0.05, 30);
    const x = 386, y = 100 + (1 - ease(age, 0.2)) * 20;
    txt(g, (B.name || id).toUpperCase(), x, y, 2, CREAM, { outline: RED, shear: -0.04 });
    uiText(B.tier === 2 ? 'RARE BOON' : 'BOON', x, y + 44, { color: HOT[1] });
    const save = UI.g; UI.g = g; uiWrap(B.text || B.desc || B.hint || '', x, y + 62, 230, { color: HY.body }, 11); UI.g = save;
    footBar('Boons last until the run ends.', 'ARROWS  CHOOSE    ESC BACK');
    coverOpen(Proto.age, 1);
  },
};
Proto.add('boons', BoonScr);

// ---------------------------------------------------------------- Options: five tabs as tilted shards

const P_OPT_TABS = [
  ['BATTLE', [['Timing windows', ['Strict', 'Normal', 'Generous', 'Assist'], 1, 'How wide the window for a press is.'], ['Timing offset', ['-40 ms', '-20 ms', '0 ms', '+20 ms', '+40 ms'], 2, 'Move every timing earlier or later.'], ['Battle speed', ['Slow', 'Calm', 'Normal'], 1, 'How fast fights play.'], ['Enemy HP', ['Numbers', 'Bar only'], 1, 'Show enemy health as numbers.'], ['Enemy moves', ['Name only', 'Name and words'], 1, 'A line of words under each enemy move.']]],
  ['DISPLAY', [['Text speed', ['Slow', 'Normal', 'Fast'], 1, 'How fast words appear.'], ['In town', ['Walk', 'Run'], 1, 'How the hero moves in town.'], ['Depth blur', ['On', 'Off'], 0, 'Blur far things in fights.'], ['Motion', ['Full', 'Reduced'], 0, 'Fewer moving effects.']]],
  ['SOUND', [['Sound', ['0%', '20%', '40%', '60%', '80%', '100%'], 5, 'How loud the sounds are.'], ['Music', ['0%', '20%', '40%', '60%', '80%', '100%'], 4, 'How loud the music is.'], ['Mute in background', ['On', 'Off'], 0, 'Go quiet when the window is away.']]],
  ['PRACTICE', [['Fight', ['Tusker', 'Duskwing', 'Road Ogre'], 0, 'Practise against one foe.'], ['Field', ['Yard', 'Cliff Road', 'Storm Ridge'], 2, 'Where the practice fight is.']]],
  ['HELP', [['Controls', ['Open'], 0, 'Change which key does what.'], ['Glossary', ['Open'], 0, 'Every word the game uses.']]],
];
const OptScr = {
  tab: 0, tabT: -9, sel: 0, selT: -9, vals: {}, valT: -9,
  enter() { this.tabT = Proto.t; this.selT = Proto.t; },
  key(code) {
    const rows = P_OPT_TABS[this.tab][1];
    if (code === 'KeyQ' || code === 'KeyE' || code === 'Tab') { this.tab = (this.tab + (code === 'KeyQ' ? -1 : 1) + 5) % 5; this.tabT = Proto.t; this.sel = 0; this.selT = Proto.t; snd('wipe'); }
    else if (code === 'ArrowUp' || code === 'ArrowDown') { this.sel = (this.sel + (code === 'ArrowUp' ? -1 : 1) + rows.length) % rows.length; this.selT = Proto.t; snd('uiMove'); }
    else if (code === 'ArrowLeft' || code === 'ArrowRight') { const r = rows[this.sel], key = this.tab + ':' + this.sel, v = this.vals[key] ?? r[2]; this.vals[key] = clamp(v + (code === 'ArrowLeft' ? -1 : 1), 0, r[1].length - 1); this.valT = Proto.t; snd('uiMove'); }
    else if (code === 'Escape') goBack();
  },
  draw() {
    const g = UI.g, rows = P_OPT_TABS[this.tab][1], r = rows[this.sel], tage = Proto.t - this.tabT;
    backdrop(1, P_OPT_TABS[this.tab][0], tage, 280);
    titleSlab('OPTIONS', Proto.age, { n: 3 });
    // the tabs: shards in a row, the chosen one cream and lifted
    P_OPT_TABS.forEach(([name], i) => {
      const on = i === this.tab, kk = on ? back(tage, 0.2) : 0, x = 30 + i * 118, y = 70 - kk * 6;
      if (on) slab(g, x + 4, y + 4, 110, 22, 8, '#05040a');
      if (on) blade(g, x, y, 110, 22, 8, 0, steel); else slab(g, x, y, 110, 22, 8, mouseIn(x, y, 110, 22) ? '#2a1e20' : '#191213');
      txt(g, name, x + 58, y + 6, 1, on ? HOT[0] : HY.dim, { align: 'center', outline: on ? HOT[4] : undefined });
      hit(x, y, 110, 22, () => {}, { click: () => steer(() => this.tab, i, 'KeyE'), id: 'otab' + i });
    });
    uiText('Q', 16, 84, { color: HY.faint }); uiText('E', 624, 84, { color: HY.faint });
    // the rows, with their value at the right between two arrows
    LG.clearRect(0, 0, W, H);
    rows.forEach((q, i) => {
      const on = i === this.sel, kk = on ? back(Proto.t - this.selT, 0.22) : 0, inK = back(tage - 0.04 - i * 0.03, 0.26);
      const x = 40 + i * 6 + kk * 10 - (1 - inK) * 300, y = 112 + i * 34, v = this.vals[this.tab + ':' + i] ?? q[2];
      hit(x, y, 540, 28, () => steer(() => this.sel, i), { id: 'orow' + i, click: () => Proto.key('ArrowRight') });
      if (on) { slab(LG, x + 4, y + 4, 540, 28, 10, '#05040a'); blade(LG, x, y, 540, 28, 10, 10, steel); } else slab(LG, x, y, 540, 28, 10, '#191213');
      txt(LG, q[0].toUpperCase(), x + 22, y + 9, 1, on ? HOT[0] : HY.body, on ? { outline: HOT[4] } : {});
      const vw = 140, vx = x + 360, vk = on ? ease(Proto.t - this.valT, 0.14) : 1;
      if (on) { small(LG, '<', vx - 14, y + 19, { color: HOT[1] }); small(LG, '>', vx + vw + 8, y + 19, { color: HOT[1] }); hit(vx - 24, y, 26, 28, () => {}, { click: () => Proto.key('ArrowLeft'), id: 'oL' + i }); hit(vx + vw, y, 26, 28, () => {}, { click: () => Proto.key('ArrowRight'), id: 'oR' + i }); }
      txt(LG, q[1][v].toUpperCase(), vx + vw / 2, y + 7 - (1 - vk) * 6, 2, on ? HOT[1] : CREAM, { align: 'center', outline: INK });
      // dots for where the value sits among its choices
      for (let d = 0; d < q[1].length && q[1].length > 1; d++) { LG.fillStyle = d === v ? (on ? HOT[0] : HOT[2]) : on ? '#6a5a52' : '#3a2a26'; LG.fillRect(vx + vw / 2 - q[1].length * 4 + d * 8, y + 24, 5, 2); }
    });
    shearBlit(LC, -0.035, 40);
    footBar(r[3], 'Q  E  TAB    UP  DOWN    LEFT  RIGHT  CHANGE    ESC BACK');
    coverOpen(Proto.age, 1);
  },
};
Proto.add('options', OptScr);
