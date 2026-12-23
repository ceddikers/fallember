'use strict';
// (plan 41) The fighter's page at the Gate, after the user's notes: "Equipment should have specific menus for each,
// listing the equipment and letting you scroll/hover over them. Abilities/Arts should be similar to that and have an
// easy to understand loadout - left side is unequipped, right side is equipped. Support drag/drop movement/replacement."
// And: "each char also has their own specific stylizations for their menus (color / slightly altered VFX) - even menu
// position? (not combat)".
//
// One page per fighter (Town mode 'kit'), with a tab for each kind of gear, one for skills and one for the ultimate's
// charge. The old screens (pick, art, charge) open the matching tab here. Game rules are untouched: equipping goes
// through Forge.wear, skills through the same Bank.arts record artsToggle writes.

// each fighter's own colours (the five hot steps, light to dark), where their picture stands, which way their rows
// lean, and the motes drifting behind their page
const THEMES = {
  hero:    { hot: ['#fff2cc', '#ffc062', '#ff7a2a', '#c8401c', '#6a1c10'], side: 'L', lean: 1, mote: 'spark' },
  mage:    { hot: ['#ffffff', '#ffdbe6', '#f294b2', '#b4506e', '#4e1e30'], side: 'R', lean: 1, mote: 'snow' },
  duelist: { hot: ['#f6f2ff', '#d4c2ff', '#a274f2', '#6a3cb8', '#2e1a5a'], side: 'L', lean: -1, mote: 'cut' },
  archer:  { hot: ['#f8f4d4', '#e8ce76', '#a8c658', '#5e8a30', '#24381a'], side: 'R', lean: 1, mote: 'leaf' },
  healer:  { hot: ['#fffbea', '#ffeaa4', '#f5c84a', '#c08a22', '#5a3c10'], side: 'L', lean: 1, mote: 'ring' },
};
// draw with a fighter's colours: the shared hot steps are swapped for theirs while fn runs
function withTheme(kind, fn) {
  const T = THEMES[kind]; if (!T) return fn();
  const was = HY.hot.slice(); T.hot.forEach((c, i) => { HY.hot[i] = c; });
  try { return fn(); } finally { was.forEach((c, i) => { HY.hot[i] = c; }); }
}

// (plan 41) a menu sound of its own where sfx.js has one (named per action, told whose page it is), else the old one
const snd2 = (n, fb) => Sfx.play(typeof SOUNDS !== 'undefined' && SOUNDS[n] ? n : fb, 0, Bank.who);

const G2 = {
  R: [], Rp: [], drag: null, flashes: {},
  rect(x, y, w, h, o) { this.R.push(Object.assign({ x, y, w, h }, o)); },
  at(x, y) { const L = this.R.length ? this.R : this.Rp; for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; if (x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h) return q; } return null; },

  party() { return ['hero'].concat(partyOf()); },
  only: null,          // (2026-12-13) one tab alone (a campfire's skills)
  tabs(who) {
    if (this.only) return [this.only];
    const od = OD_KITS[who] && OD_KITS[who].filter(id => odKnown(who, id)).length > 1;
    return SLOTS.concat(typeof Strap !== 'undefined' && Strap.has() ? ['charm2'] : [], ARTS[who] ? ['skills'] : [], od ? ['charge'] : [], typeof Ups !== 'undefined' && UPS[who] && Levels.level(who) >= UP_LEVELS[0] ? ['upgrades'] : [], typeof Fits !== 'undefined' && Fits.owns(who) ? ['outfit'] : []);          // (plan 70: the level upgrades, from level 5)
          // (plan 51: an outfit, once one is won: js/outfits.js)
  },
  tabName(tab, who) { return tab === 'weapon' ? WEAPON_NAME[who].toUpperCase() : tab === 'skills' ? 'SKILLS' : tab === 'charge' ? 'ULTIMATE CHARGE' : tab === 'outfit' ? 'OUTFIT' : tab === 'upgrades' ? 'UPGRADES' : tab === 'charm2' ? 'SPARE STRAP' : SLOT_NAME[tab].toUpperCase(); },
  slot: tab => SLOTS.includes(tab) || tab === 'charm2',

  // ---------------------------------------------------------------- what is on each tab

  rows(T) {
    const who = Bank.who, tab = T.tab || 'weapon';
    if (this.slot(tab)) {
      const L = T.owned(tab === 'charm2' ? 'charm' : tab).filter(p => fitsWho(GEAR[p.id], who)).map(p => ({ piece: p, act: () => this.wear(T, tab, p) }));
      if (Bank.wornPiece(tab)) L.push({ off: true, act: () => this.wear(T, tab, null) });
      return L;
    }
    if (tab === 'charge') return (OD_KITS[who] || []).filter(id => odKnown(who, id)).map(id => ({ odMode: id, act: () => {
      if (odModeOf(who) === id) { T.say('Already in use.'); Sfx.play('uiMove'); return; }
      odSaved().pick[who] = id; Bank.save(); Sfx.play('brace'); this.flash('od:' + id); } }));
    if (tab === 'outfit') return Fits.list(who).map(on => ({ fit: true, on, act: () => { if (Fits.now(who) === on) { T.say('Already wearing it.'); Sfx.play('uiMove'); return; } Fits.wear(who, on); snd2('equip', 'brace'); this.flash('fit:' + on); } }));
    if (tab === 'upgrades') return UP_LEVELS.map(lv => ({ up: lv, act: () => this.pickUp(T, who, lv, T.col || 0) }));
    if (tab === 'skills') return this.cols(who)[T.col || 0].map(e => Object.assign({ act: () => this.actSkill(T, e) }, e));
    return [];
  },
  // the skills tab: what they know but leave behind (left), and the slots they carry into a fight (right)
  cols(who) {
    const A = ARTS[who]; if (!A) return [[], []];
    const L = artsOf(who);
    const left = A.skills.filter(id => artsKnown(who, id) && !L.skills.includes(id)).map(id => ({ id, col: 0 }))
      .concat(A.ults.filter(id => artsKnown(who, id) && id !== L.ult).map(id => ({ id, ult: true, col: 0 })));
    const right = [];
    for (let i = 0; i < A.max; i++) right.push({ slot: i, id: L.skills[i] || null, col: 1 });
    right.push({ slot: 'ult', ult: true, id: L.ult, col: 1 });
    return [left, right];
  },

  // ---------------------------------------------------------------- doing things

  // (plan 70) pick one of a level's two upgrades, or change to the other one: free, as often as they like
  pickUp(T, who, lv, side) {
    const id = UPS[who][lv][side];
    if (Levels.level(who) < lv) return T.no(KITS[who].name + ' needs level ' + lv + ' first.');
    if (Ups.pick(who, lv) === id) { T.say('Already picked.'); Sfx.play('uiMove'); return; }
    Ups.set(who, lv, id); snd2('equip', 'brace'); this.flash('up:' + id); T.say(KITS[who].name + ' now has ' + UPGRADES[id].name + '.');
  },

  wear(T, slot, p) {
    const was = Bank.wornPiece(slot);
    if (p && was && was.uid === p.uid) { T.say('Already equipped.'); Sfx.play('uiMove'); return; }
    const no = Forge.wear(slot, p ? p.uid : null); if (no) return T.no(no + '.');
    snd2(p ? 'equip' : 'unequip', p ? 'brace' : 'uiBack');
    this.flash(p ? 'gear:' + p.uid : 'off');
    if (!p) T.sel = 0;
    T.say(p ? 'Equipped: ' + gearName(p) : 'Taken off: ' + gearName(was));
  },
  // the record artsToggle keeps (js/arts.js), written for any change at once
  setArts(T, who, skills, ult, landed) {
    const A = ARTS[who];
    Bank.arts = Bank.arts || {};
    Bank.arts[who] = { skills: A.skills.filter(x => skills.includes(x)), left: A.skills.filter(x => artsKnown(who, x) && !skills.includes(x)), ult, v: A.v || 1 };
    applyArts(); Bank.save();
    if (landed) { snd2('equip', 'brace'); this.flash('art:' + landed); }
    else snd2('unequip', 'uiBack');
    // the cursor stays in the same column, on a row that is still there
    T.sel = clamp(T.sel, 0, Math.max(0, this.cols(who)[T.col || 0].length - 1));
  },
  equip(T, id) {
    const who = Bank.who, A = ARTS[who], L = artsOf(who);
    if (A.ults.includes(id)) return this.setArts(T, who, L.skills, id, id);
    if (L.skills.length < A.max) return this.setArts(T, who, L.skills.concat([id]), L.ult, id);
    // full: hold it, and the right column asks which one it takes the place of
    T.hold = id; T.col = 1; T.sel = 0; Sfx.play('uiMove');
    T.say('Skills are full. Choose one to swap out.');
  },
  place(T, id, slot) {
    const who = Bank.who, A = ARTS[who], L = artsOf(who), isUlt = A.ults.includes(id);
    if (slot === 'ult') { if (!isUlt) return T.no('Only an ultimate goes in that slot.'); if (L.ult === id) return; return this.setArts(T, who, L.skills, id, id); }
    if (isUlt) return T.no('An ultimate goes in the ultimate slot.');
    if (L.skills.includes(id)) return;          // (already equipped: where it sits follows the fight's order)
    const out = L.skills[slot];
    let sk = L.skills.filter(x => x !== out);
    if (sk.length >= A.max) sk = sk.slice(0, A.max - 1);
    this.setArts(T, who, sk.concat([id]), L.ult, id);
    if (out) T.say(MOVES[id].name + ' in, ' + MOVES[out].name + ' out.');
  },
  unequip(T, id) {
    const who = Bank.who, A = ARTS[who], L = artsOf(who);
    if (A.ults.includes(id)) return T.no('One ultimate always stays equipped. Drag another onto it to swap.');
    if (L.skills.length <= 1) return T.no('At least one skill stays equipped.');
    this.setArts(T, who, L.skills.filter(x => x !== id), L.ult, null);
  },
  actSkill(T, e) {
    if (e.col === 0) return this.equip(T, e.id);
    if (T.hold) { const h = T.hold; T.hold = null; return this.place(T, h, e.slot); }
    if (e.id) return this.unequip(T, e.id);
    T.say('Empty slot. Choose a skill on the left, or drag one here.'); T.col = 0; T.sel = 0; Sfx.play('uiMove');
  },
  flash(key) { this.flashes[key] = UIA.now(); this.burstKey = key; },

  // ---------------------------------------------------------------- keys and mouse

  enterTab(T) {
    T.col = 0; T.hold = null; T.gfirst = 0;
    const tab = T.tab;
    if (this.slot(tab)) { const w = Bank.wornPiece(tab), i = T.rows().findIndex(r => r.piece && w && r.piece.uid === w.uid); T.sel = Math.max(0, i); }
    else if (tab === 'outfit') T.sel = Math.max(0, Fits.list(Bank.who).indexOf(Fits.now(Bank.who)));
    else if (tab === 'upgrades') { const ow = Ups.owed(Bank.who)[0], top = UP_LEVELS.filter(n => n <= Levels.level(Bank.who)).pop(); T.sel = Math.max(0, UP_LEVELS.indexOf(ow || top)); this.upSide(T); }
    else if (tab === 'charge') T.sel = Math.max(0, T.rows().findIndex(r => r.odMode === odModeOf(Bank.who)));
    else { T.sel = 0; if (!this.cols(Bank.who)[0].length) T.col = 1; }
  },
  // the lit card at a level: the one picked, else the left one
  upSide(T) { const lv = UP_LEVELS[T.sel]; T.col = Math.max(0, UPS[Bank.who][lv].indexOf(Ups.pick(Bank.who, lv))); },
  setTab(T, tab) { if (tab === T.tab) return; T.tab = tab; this.enterTab(T); snd2('tab', 'uiMove'); },
  tabStep(T, d) { const L = this.tabs(Bank.who), i = Math.max(0, L.indexOf(T.tab)); this.setTab(T, L[(i + d + L.length) % L.length]); return true; },
  setWho(T, kind) {
    if (kind === Bank.who) return;
    Bank.who = kind; if (!this.tabs(kind).includes(T.tab)) T.tab = 'weapon';
    Fresh.clear(); this.enterTab(T); snd2('fighter', 'ui');
  },
  whoStep(T, d) { const P = this.party(), i = Math.max(0, P.indexOf(Bank.who)); this.setWho(T, P[(i + d + P.length) % P.length]); return true; },

  key(T, code) {
    if (code === 'Escape') { Options.open = true; Sfx.play('ui'); return true; }
    if (DODGE_KEYS.has(code) || code === 'Backspace') { if (T.hold) { T.hold = null; T.say('Swap cancelled.'); Sfx.play('uiBack'); return true; } T.back(); return true; }
    if (this.only && (code === 'KeyQ' || code === 'KeyE')) return this.party().length > 1 ? this.whoStep(T, code === 'KeyE' ? 1 : -1) : true;
    if (code === 'KeyQ' || code === 'KeyE') return this.tabStep(T, code === 'KeyE' ? 1 : -1);
    if (code === 'Tab') return this.whoStep(T, 1);
    const rows = T.rows(), n = rows.length, sk = T.tab === 'skills';
    const up = code === 'ArrowUp' || code === 'KeyW', down = code === 'ArrowDown' || code === 'KeyS';
    const left = code === 'ArrowLeft' || code === 'KeyA', right = code === 'ArrowRight' || code === 'KeyD';
    if (up || down) { if (n) { T.sel = (T.sel + (down ? 1 : n - 1)) % n; if (T.tab === 'upgrades') this.upSide(T); Sfx.play('uiMove'); } return true; }
    if ((left || right) && T.tab === 'upgrades') { const c = right ? 1 : 0; if (c !== T.col) { T.col = c; Sfx.play('uiMove'); } return true; }          // (plan 70: the two cards; Q and E still change tab)
    if (left || right) {
      if (!sk) return this.tabStep(T, right ? 1 : -1);
      const c = right ? 1 : 0; if (c === T.col) return true;
      if (c === 0 && T.hold) return true;          // (holding a skill: choose where it goes, or Shift)
      if (!this.cols(Bank.who)[c].length) return true;
      T.col = c; T.sel = clamp(T.sel, 0, this.cols(Bank.who)[c].length - 1); Sfx.play('uiMove'); return true;
    }
    if (ACT_KEYS.has(code)) { if (App.wall - T.t0 < 0.2) return true; if (n) rows[clamp(T.sel, 0, n - 1)].act(); return true; }
    return false;
  },
  hover(T, x, y) {
    if (this.drag) return;
    const r = this.at(x, y);
    if (!r || r.k !== 'row') return;
    if ((r.col || 0) !== (T.col || 0) || r.i !== T.sel) {
      if (T.hold && r.col === 0) return;
      T.col = r.col || 0; T.sel = r.i; Sfx.play('uiMove');
    }
  },
  down(T, x, y, button) {
    if (button === 2) { this.key(T, 'Backspace'); return; }
    const r = this.at(x, y);
    if (!r) return;
    if (r.k === 'tab') return this.setTab(T, r.tab);
    if (r.k === 'who') return this.setWho(T, r.kind);
    if (r.k === 'more') { T.sel = clamp(T.sel + r.d, 0, T.rows().length - 1); Sfx.play('uiMove'); return; }
    if (r.k === 'upLv') { if (T.sel !== r.i) { T.sel = r.i; this.upSide(T); Sfx.play('uiMove'); } return; }
    if (r.k !== 'row') return;
    T.col = r.col || 0; T.sel = r.i;
    // a skill can be dragged: the press waits to see whether it moves
    if (T.tab === 'skills' && r.id) { this.drag = { id: r.id, ult: !!r.ult, from: r.col, i: r.i, x0: x, y0: y, x, y, moved: false }; return; }
    const row = T.rows()[r.i]; if (row) row.act();
  },
  move(x, y) {
    const D = this.drag; if (!D) return;
    D.x = x; D.y = y;
    if (!D.moved && Math.hypot(x - D.x0, y - D.y0) > 4) { D.moved = true; snd2('pickup', 'uiMove'); }
  },
  up(T, x, y) {
    const D = this.drag; if (!D) return false;
    this.drag = null;
    if (!D.moved) { const e = this.cols(Bank.who)[D.from][D.i]; if (e) this.actSkill(T, e); return true; }
    const r = this.at(x, y), right = this.cols(Bank.who)[1];
    if (r && r.k === 'row' && r.col === 1) { if (D.from === 0 || right[r.i].slot === 'ult') { T.hold = null; this.place(T, D.id, right[r.i].slot); } return true; }
    if (r && (r.k === 'colArea' || r.k === 'row')) {
      const c = r.k === 'colArea' ? r.col : r.col || 0;
      if (c === 0 && D.from === 1) this.unequip(T, D.id);
      else if (c === 1 && D.from === 0) this.equip(T, D.id);
      return true;
    }
    Sfx.play('uiBack');
    return true;
  },

  // ---------------------------------------------------------------- drawing

  draw(T, t) {
    TK.start(); this.Rp = this.R; this.R = [];
    const g = UI.g, who = Bank.who, TH = THEMES[who] || THEMES.hero, open = UIA.since('town.screen', T.n);
    const tabOpen = UIA.since('gear.tab', who + ':' + T.tab), name = KITS[who].name.toUpperCase(), L = TH.side === 'L';
    TK.back(name, open, { dark: 0.8, lean: TH.lean });
    this.motes(TH);
    const FX = L ? 14 : UW - 14 - 188, CX = L ? 214 : 14;
    this.frame(T, who, FX, 52, 188, 268, open, L);
    this.tabsRow(T, who, CX, 54, open);
    if (T.tab === 'skills') this.skills(T, who, CX, 84, tabOpen, TH);
    else if (T.tab === 'upgrades') this.upgrades(T, who, CX, 84, tabOpen, TH);
    else this.list(T, who, CX, 84, tabOpen, TH);
    titleSlab(name, open, { n: 3 });
    if (!this.only) TK.embers();
    if (this.burstKey) { const q = this.R.find(r => r.key === this.burstKey); if (q) Sparks.burst(q.x + q.w * 0.7, q.y + q.h / 2, 12, TH.lean, [HOT[0], HOT[1], HOT[2]]); this.burstKey = null; }
    TK.sparks();
    T.drawMsg();
    this.foot(T);
    TK.version();
    if (this.drag && this.drag.moved) this.ghost(this.drag);
    coverOpen(open, T.backDir ? -1 : 1);
  },

  // the motes drifting behind each fighter's page (slightly different for each)
  motes(TH) {
    if (!uiMotion()) return;
    const g = UI.g, t = UIK.t;
    for (let i = 0; i < 18; i++) {
      const h1 = hash2(i, 7, 3), h2 = hash2(i, 11, 5), sp = 0.6 + h2;
      if (TH.mote === 'snow') {
        const y = ((t * 9 * sp + h1 * 400) % 380) - 10, x = (h2 * UW + Math.sin(t * 0.8 + i) * 10) % UW;
        g.fillStyle = i % 3 ? 'rgba(255,240,246,0.35)' : 'rgba(255,255,255,0.6)'; g.fillRect(Math.round(x), Math.round(y), i % 4 ? 1 : 2, i % 4 ? 1 : 2);
      } else if (TH.mote === 'leaf') {
        const y = ((t * 11 * sp + h1 * 400) % 380) - 10, x = ((h2 * UW - t * 14 * sp) % UW + UW) % UW + Math.sin(t * 2 + i) * 6;
        g.fillStyle = i % 2 ? 'rgba(168,198,88,0.45)' : 'rgba(232,206,118,0.35)'; g.fillRect(Math.round(x), Math.round(y), 2, 1); g.fillRect(Math.round(x) + 1, Math.round(y) + 1, 1, 1);
      } else if (TH.mote === 'cut') {
        const per = 2.6 + h1 * 2, a = ((t + h2 * 9) % per) / 0.35;
        if (a < 1) { const x = h1 * UW, y = h2 * UH, len = 26 + h1 * 30, k = a < 0.5 ? a * 2 : (1 - a) * 2;
          g.fillStyle = `rgba(212,194,255,${0.5 * k})`; for (let j = 0; j < len * Math.min(1, a * 2); j++) g.fillRect(Math.round(x + j), Math.round(y - j * 0.45), 1, 1); }
      } else if (TH.mote === 'ring') {
        const per = 3 + h1 * 2, a = ((t + h2 * 7) % per) / per, r = 3 + a * 22;
        if (a < 0.8) { g.strokeStyle = `rgba(255,234,164,${0.32 * (1 - a / 0.8)})`; g.lineWidth = 1; g.beginPath(); g.arc(Math.round(h1 * UW) + 0.5, Math.round(h2 * UH) + 0.5, r, 0, Math.PI * 2); g.stroke(); }
      } else {
        const y = UH - (((t * 16 * sp + h1 * 400) % 390)), x = h2 * UW + Math.sin(t * 1.6 + i) * 5;
        g.fillStyle = i % 3 ? 'rgba(255,122,42,0.5)' : 'rgba(255,192,98,0.7)'; g.fillRect(Math.round(x), Math.round(y), 1, i % 2 ? 2 : 1);
      }
    }
  },

  // the fighter, centred in their own frame: the party's faces along its top (pointing at one changes fighter)
  frame(T, who, x, y, w, h, open, L) {
    const g = UI.g, k = back(open - 0.08, 0.3), dx = Math.round((1 - k) * (L ? -60 : 60)), X = x + dx;
    TK.card(X, y, w, h, { lean: 10 });
    // the faces
    const P = this.party(), fw = 32, gap = 2, fx0 = X + Math.round((w - (P.length * (fw + gap) - gap)) / 2) + 4;
    P.forEach((kind, i) => {
      const fx = fx0 + i * (fw + gap), on = kind === who, fy = y + 9 - (on ? 2 : 0);
      slab(g, fx + 2, fy + 2, fw, fw, 0, '#05040a');
      g.fillStyle = on ? (THEMES[kind] || THEMES.hero).hot[2] : '#2a2022'; g.fillRect(fx - 1, fy - 1, fw + 2, fw + 2);
      uiPortrait(kind, 'neutral', fx, fy, 32);
      if (!on) { g.fillStyle = 'rgba(10,6,8,0.5)'; g.fillRect(fx, fy, fw, fw); }
      if (!on && mouseIn(fx, fy, fw, fw)) { g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(fx, fy, fw, fw); }
      if (!this.only && typeof Ups !== 'undefined' && Ups.owed(kind).length) { uiBox(fx + fw - 6, fy + 1, 5, 5, '#120d0e'); uiBox(fx + fw - 5, fy + 2, 3, 3, '#ffb84a'); }          // (plan 70: an upgrade to pick)
      this.rect(fx - 1, fy - 1, fw + 2, fw + 2, { k: 'who', kind });
    });
    // the picture: their full-length art at its own size, centred on the frame, feet on the name plate
    const nm = `full.${who}.stand`, im = pic(nm, 2);
    if (im) {
      const fk = back(UIA.since('gear.who', who) - 0.05, 0.3), px = X + Math.round((w - im.width) / 2) + Math.round((1 - fk) * (L ? -24 : 24)), py = y + h - 12 - im.height;
      g.save(); g.globalAlpha *= clamp(fk * 1.4, 0, 1); posed(g, nm, 2, px, py, { side: L ? 1 : -1 }); g.restore();
    }
    // the name plate: name and level
    const ny = y + h - 28;
    blade(g, X + 6, ny, w - 12, 24, 6, 8, steel);
    txt(g, KITS[who].name.toUpperCase(), X + 18, ny + 4, 2, CREAM, { outline: INK });
    // (2026-12-13) and what they are, over it (his name is the player's own, and can be long)
    if (who !== 'hero' && typeof CAST_ROLES !== 'undefined') uiText(CAST_ROLES[who].toUpperCase(), X + w - 18, ny + 10, { color: HY.body, align: 'right' });
    uiText('LV ' + Levels.level(who), X + w - 22, ny + (who === 'hero' ? (X + 18 + bigText(KITS[who].name.toUpperCase(), 2, CREAM, {}).tw > X + w - 62 ? -4 : 15) : 20), { color: HOT[0], align: 'right', track: 1 });
  },

  // the tabs: one leaning blade each, the open one heated steel
  tabsRow(T, who, x, y, open) {
    const g = UI.g, L = this.tabs(who), k = ease(open - 0.1, 0.25);
    let X = x + Math.round((1 - k) * 30);
    if (!this.only) { const q = shownKey('Q'); uiText(q, X, y + 13, { color: HY.dim }); X += uiTextW(q) + 6; }
    // (plan 70) with every tab open they no longer fit the row: a shorter word and less room round each
    const room = 392, wide = L.reduce((n, tab) => n + uiTextW(this.tabName(tab, who), { track: 1 }) + 26, 0) > room, nameOf = tab => (wide && tab === 'charge' ? 'CHARGE' : this.tabName(tab, who));
    const pad = wide ? Math.max(8, Math.min(22, Math.floor((room - L.reduce((n, tab) => n + uiTextW(nameOf(tab), { track: 1 }) + 4, 0)) / L.length))) : 22;
    for (const tab of L) {
      const s = nameOf(tab), w = uiTextW(s, { track: 1 }) + pad, on = tab === T.tab, over = !on && mouseIn(X, y, w, 20);
      if (on) { slab(g, X + 3, y + 3, w, 20, 6, '#05040a'); blade(g, X, y, w, 20, 6, 0, steel); }
      else slab(g, X, y + 3, w, 17, 5, over ? '#2e2224' : '#1c1416');
      uiText(s, X + Math.round(pad / 2) + 1, y + 14, { color: on ? HOT[0] : over ? CREAM : HY.dim, track: 1 });
      if (tab === 'upgrades' && Ups.owed(who).length) uiBox(X + w - 6, y + 4, 3, 3, '#ffb84a');
      if (tab === 'skills' && Fresh.any('art.' + who + '.')) uiBox(X + w - 6, y + 4, 3, 3, '#ffb84a');
      this.rect(X, y, w, 20, { k: 'tab', tab });
      X += w + 4;
    }
    if (!this.only) uiText(shownKey('E'), X + 2, y + 13, { color: HY.dim });
  },

  // (plan 70) the level upgrades: the levels down the side, and the lit level's two cards
  upgrades(T, who, x, y, open, TH) {
    const g = UI.g, lvl = Levels.level(who), w = 88, h = 33, gap = 6;          // (six rows: the level and what it says on the left, the picked one's picture on the right)
    UP_LEVELS.forEach((lv, i) => {
      const on = i === T.sel, id = Ups.pick(who, lv), shut = lvl < lv, k = back(open - 0.04 * i, 0.22), rx = x + Math.round((1 - k) * -40), ry = y + i * (h + gap), over = !on && mouseIn(rx, ry, w, h);
      if (on) { slab(g, rx + 3, ry + 3, w, h, 6, '#05040a', 8); blade(g, rx, ry, w + 6, h, 6, 8, steel); }
      else { slab(g, rx, ry, w, h, 6, over ? '#2e2224' : 'rgba(24,17,18,0.92)'); g.fillStyle = shut ? '#3a2a26' : HOT[id ? 3 : 1]; g.fillRect(rx + 8, ry + 5, 2, h - 10); }
      uiText('LEVEL ' + lv, rx + 14, ry + (id && !shut ? 20 : 14), { color: shut ? HY.dim : on ? HOT[0] : CREAM, track: 1 });
      if (id && !shut) boonIconDraw('up.' + id, rx + 63, ry + 5, { on });
      else uiText(shut ? 'LOCKED' : 'PICK ONE', rx + 14, ry + 26, { color: shut ? HY.dim : Math.sin(UIK.t * 5) > -0.3 ? '#ffb84a' : HY.gold, track: 1 });
      this.rect(rx, ry, w + 6, h, { k: 'upLv', i });
    });
    const lv = UP_LEVELS[T.sel], cw = 150, X = x + w + 12, key = who + ':' + lv, a = UIA.since('up.lv', key), age = UIA.since('up.side', key + T.col);
    UPS[who][lv].forEach((id, side) => {
      const k = uiMotion() ? back(a - side * 0.05, 0.22) : 1, cx = X + side * (cw + 10) + Math.round((1 - k) * 40), ch = 218, fl = UIA.now() - (this.flashes['up:' + id] || -9);
      g.save(); g.globalAlpha *= clamp(k * 1.3, 0, 1);
      upCard(g, id, cx, y + 3, cw, ch, { on: T.col === side, age, mine: Ups.pick(who, lv) === id && lvl >= lv, shut: lvl < lv, style: UPS[who].styles[side] });
      if (fl < 0.35) { g.globalAlpha *= 1 - fl / 0.35; slab(g, cx, y, cw, ch, 8, HOT[0]); }
      g.restore();
      this.rect(cx, y, cw, ch, { k: 'row', i: T.sel, col: side, key: 'up:' + id });
    });
  },

  // a gear tab or the charge tab: a list (scrolls by wheel, keys or its arrows) and the chosen one's card
  // (2026-12-23) are its stats better or worse than what they have equipped there: 1, -1, or 0 for much the same. How hard they would hit
  // times how much they could take; what a piece does besides is on its card. Thirty pieces in a list had nothing to tell them apart by
  versus(who, p, slot = GEAR[p.id].slot) {
    const W = Bank.wornOf(who), key = who + ':' + Levels.level(who) + ':' + SLOTS.concat('charm2').map(s => { const q = Bank.piece(W[s]); return q ? q.id + q.lv : '-'; }).join() + '|' + slot + p.id + p.lv, C = this.vsC || (this.vsC = {}); if (key in C) return C[key];
    const now = wornNowOf(who), worth = f => { const s = f.st; return Math.log(Math.max(s.str, s.mag) * (1 + Math.min(100, s.crit) / 100 * (0.5 + (s.cdmg || 0) / 100))) + Math.log(f.hp * (1 + (s.def + s.res) / 200)) + 0.5 * Math.log(s.spd); };
    const a = worth(fighterWith(who, now)), b = worth(fighterWith(who, wearSlots(who).filter(s => s !== slot).map(s => Bank.piece(W[s])).filter(Boolean).concat({ id: p.id, lv: p.lv }))), d = b - a; return (C[key] = d > 0.01 ? 1 : d < -0.01 ? -1 : 0);
  },
  list(T, who, x, y, open, TH) {
    const g = UI.g, rows = T.rows(), n = rows.length, rh = 18, gap = 3, W = 196, bot = 318, fit = Math.floor((bot - y + gap) / (rh + gap));
    let first = clamp(T.gfirst || 0, 0, Math.max(0, n - fit));
    if (T.sel < first) first = T.sel; else if (T.sel >= first + fit) first = T.sel - fit + 1;
    T.gfirst = first = clamp(first, 0, Math.max(0, n - fit));
    const lean = 6 * TH.lean;
    if (!n) { TK.card(x, y, W, 44, { lean: 8 }); uiWrap(T.tab === 'charge' ? 'Only one way known so far.' : 'Nothing for this slot yet. Pieces are made at the Forge.', x + 16, y + 18, W - 30, { color: HY.dim }); }
    for (let i = first; i < Math.min(n, first + fit); i++) {
      const r = rows[i], on = i === T.sel, ry = y + (i - first) * (rh + gap), k = back(open - 0.04 * (i - first), 0.22), rx = x + Math.round((1 - k) * -40);
      const key = r.piece ? 'gear:' + r.piece.uid : r.odMode ? 'od:' + r.odMode : r.fit ? 'fit:' + r.on : 'off', fl = UIA.now() - (this.flashes[key] || -9);
      if (on) { slab(g, rx + 3, ry + 3, W, rh, lean, '#05040a'); blade(g, rx, ry, W + 8, rh, lean, 8, steel); }
      else { slab(g, rx, ry, W, rh, lean, 'rgba(24,17,18,0.92)'); g.fillStyle = HOT[4]; g.fillRect(rx + Math.max(0, lean) + 2, ry + 3, 2, rh - 6); }
      if (fl < 0.35) { g.save(); g.globalAlpha = 1 - fl / 0.35; slab(g, rx, ry, W + 8, rh, lean, HOT[0]); g.restore(); }
      const tx = rx + 12 + Math.max(0, lean), R = rx + W - 6;
      if (r.piece) {
        const p = r.piece, G = GEAR[p.id], by = Bank.wearer(p.uid);
        itemLabel(p.id, tx, ry + 12, { lv: p.lv, tile: true, col: on ? '#ffffff' : undefined, gems: !by });          // (2026-12-13: its picture; its gems are on its card too)
        const at2 = by === who && (Bank.wornOf(who).charm2 === p.uid) !== (T.tab === 'charm2');          // (it's on them, in the other of the two places a charm can go)
        if (at2) uiText(T.tab === 'charm2' ? 'in the charm slot' : 'on the strap', R, ry + 12, { color: HY.dim, align: 'right' });
        else if (by === who) uiText('EQUIPPED', R, ry + 12, { color: on ? HOT[0] : HY.gold, align: 'right', track: 1 });
        else if (by) uiText('on ' + KITS[by].name, R, ry + 12, { color: HY.dim, align: 'right' });
        else { const d = this.versus(who, p, T.tab); if (d) for (let q = 0; q < 4; q++) { g.fillStyle = d > 0 ? '#8fe07a' : '#d8654a'; g.fillRect(R - 4 - q, d > 0 ? ry + 6 + q : ry + 12 - q, 1 + q * 2, 1); } }
      } else if (r.odMode) {
        const use = odModeOf(who) === r.odMode;
        uiText(OD_MODES[r.odMode].name, tx, ry + 12, { color: on ? '#ffffff' : use ? HY.gold : HY.body });
        if (use) uiText('IN USE', R, ry + 12, { color: on ? HOT[0] : HY.gold, align: 'right', track: 1 });
      } else if (r.fit) {
        const use = Fits.now(who) === r.on;
        uiText(Fits.label(who, r.on), tx, ry + 12, { color: on ? '#ffffff' : use ? HY.gold : HY.body });
        if (use) uiText('WEARING', R, ry + 12, { color: on ? HOT[0] : HY.gold, align: 'right', track: 1 });
      } else uiText('Take it off', tx, ry + 12, { color: on ? '#ffffff' : HY.dim });
      this.rect(rx, ry, W + 8, rh, { k: 'row', i, col: 0, key });
    }
    // more above or below: small arrows that scroll when pressed
    if (first > 0) { uiText('more above', x + W, y - 3, { color: HY.dim, align: 'right' }); this.rect(x + W - 60, y - 11, 60, 10, { k: 'more', d: -1 }); }
    if (first + fit < n) { uiText('more below', x + W, bot + 6, { color: HY.dim, align: 'right' }); this.rect(x + W - 60, bot - 2, 60, 10, { k: 'more', d: 1 }); }
    if (n > fit) { const bh = Math.max(12, Math.round((bot - y) * fit / n)), by = y + Math.round((bot - y - bh) * first / Math.max(1, n - fit)); uiBox(x - 6, y, 1, bot - y, '#2a2022'); uiBox(x - 7, by, 3, bh, HOT[2]); }
    this.card(T, who, x + W + 16, y, 200, bot - y, rows[T.sel], open);
  },
  card(T, who, X, Y, W, H, r, open) {
    const g = UI.g, k = ease(open - 0.06, 0.24);
    g.save(); g.translate(Math.round((1 - k) * 40), 0);
    TK.card(X, Y, W, H, { lean: 10 });
    const x = X + 20, tw = W - 34;
    let y = Y + 18;
    if (r && (r.piece || r.off)) {
      const slot = T.tab, was = Bank.wornPiece(slot);
      if (r.piece) {
        y = T.drawPiece(r.piece.id, r.piece.lv, x, y, tw, { who }) + 4;
        const by = Bank.wearer(r.piece.uid), same = was && was.uid === r.piece.uid;
        uiText(same ? 'Equipped now.' : by && by !== who ? 'On ' + KITS[by].name + ' now: equipping moves it here.' : by === who ? (slot === 'charm2' ? 'Already in the charm slot.' : 'On the strap: equipping moves it here.') : slot === 'charm2' && Strap.on() && Strap.on() !== who ? 'The strap is on ' + KITS[Strap.on()].name + '. Equip to move it.' : was ? 'Replaces ' + gearName(was) + '.' : 'Nothing equipped here now.', x, y, { color: same ? HY.gold : HY.dim }); y += 14;
      } else { uiText('Take off ' + gearName(was) + '.', x, y, { color: HY.body }); y += 14; }
      // the fighter as they would set out with it: every stat, the changes in green and red
      const set = SLOTS.concat('charm2').map(s => (s === slot ? (r.piece || null) : r.piece && Bank.worn[s] === r.piece.uid ? null : Bank.wornPiece(s))).filter(Boolean).map(p => ({ id: p.id, lv: p.lv }));
      TK.head(r.piece && was && was.uid === r.piece.uid ? 'STATS' : 'IF EQUIPPED', x, y); y += 12;
      this.stats(x, y, tw, fighterWith(who, wornNow()), fighterWith(who, set), who);
    } else if (r && r.odMode) {
      TK.head(OD_MODES[r.odMode].name.toUpperCase(), x, y); y += 14;
      y = uiWrap(OD_MODES[r.odMode].short, x, y, tw, { color: HY.body }) + 8;
      uiWrap(odModeOf(who) === r.odMode ? 'This is the one in use.' : 'Space or click: fill the ultimate this way instead.', x, y, tw, { color: HY.dim });
      y = Y + H - 60; uiWrap('Their ultimate costs no Focus. Its ring keeps its charge on a run. Breaking an enemy, beating one and blocking clean fill it a little too. More ways to fill it are learned by fighting.', x, y, tw, { color: HY.faint });
    } else if (r && r.fit) Fits.card(who, r.on, X, Y, W, H, x, y, tw);
    else if (T.tab !== 'charge') {
      TK.head('STATS', x, y); y += 12;
      const H0 = fighterWith(who, wornNow()); this.stats(x, y, tw, H0, H0, who);
    }
    g.restore();
  },
  stats(x, y, w, cur, alt, who) {
    const val = (H, k) => (k === 'hp' ? H.hp : H.st[k]), fmt = (k, v) => (k === 'cdmg' ? 'x' + (CRIT_BASE + v / 100).toFixed(2) : v + (k === 'crit' ? '%' : ''));
    for (const k of ['hp', 'str', 'mag', 'def', 'res', 'spd', 'crit', 'cdmg']) if (lvUses(who, k)) {
      const a = val(cur, k), b = val(alt, k);
      uiText(STAT_NAME[k], x, y, { color: HY.dim });
      if (a !== b) {
        const d = b - a, col = d > 0 ? GEAR_UP : GEAR_DOWN, dt = (d > 0 ? '+' : '-') + (k === 'cdmg' ? (Math.abs(d) / 100).toFixed(2) : Math.abs(d) + (k === 'crit' ? '%' : ''));
        const dw = uiText(dt, x + w, y, { color: col, align: 'right', edge: 'line' });
        uiText(fmt(k, a) + ' > ' + fmt(k, b), x + w - dw - 6, y, { color: col, align: 'right' });
      } else uiText(fmt(k, a), x + w, y, { color: HY.cream, align: 'right' });
      y += 11;
    }
    return y;
  },

  // the skills tab: NOT EQUIPPED on the left, EQUIPPED on the right, and the chosen one in full underneath
  skills(T, who, x, y, open, TH) {
    const g = UI.g, [Lc, Rc] = this.cols(who), A = ARTS[who], W = 196, gap = 3, D = this.drag;
    const head = (s, hx, n) => { TK.head(s, hx, y + 6); if (n) uiText(n, hx + W - (hx === x + 8 ? 8 : 0), y + 6, { color: HY.dim, align: 'right' }); };
    head('NOT EQUIPPED', x + 8, Lc.length ? '' : 'none');
    head('EQUIPPED', x + W + 20, artsOf(who).skills.length + ' / ' + A.max + ' skills');
    const top = y + 14, bot = 238;
    // the columns' areas (dropping a skill on one moves it there)
    this.rect(x - 4, top - 2, W + 12, bot - top + 4, { k: 'colArea', col: 0 });
    this.rect(x + W + 16, top - 2, W + 12, bot - top + 4, { k: 'colArea', col: 1 });
    if (D && D.moved) {
      const tc = D.from === 0 ? 1 : 0, ax = tc ? x + W + 16 : x - 4, a = 0.12 + 0.06 * Math.sin(UIA.now() * 8);
      g.save(); g.globalAlpha = a; slab(g, ax, top - 2, W + 12, bot - top + 4, 0, HOT[2]); g.restore();
    }
    const drawCol = (C, cx, col) => {
      const n = Math.max(1, C.length + (col === 1 ? 1 : 0)), rh = Math.min(20, Math.floor((bot - top - (col === 1 || C.some(e => e.ult) ? 12 : 0)) / n) - gap);
      // (2026-12-23: the lit row last, on a blade as tall as it needs: with nine or more in the column its hot edge cut through its own name)
      C.map((e, i) => i).sort((p, q) => (T.col === col && T.sel === p) - (T.col === col && T.sel === q)).forEach(i => {
        const e = C[i], ry = top + i * (rh + gap) + (col === 1 && e.slot === 'ult' ? 10 : 0) + (col === 0 && e.ult ? 12 : 0), on = T.col === col && T.sel === i && !(D && D.moved);
        const k = back(open - 0.035 * i - col * 0.05, 0.22), rx = cx + Math.round((1 - k) * (col ? 40 : -40)), lean = 6 * TH.lean;
        const key = 'art:' + e.id, fl = UIA.now() - (this.flashes[key] || -9), lifted = D && D.moved && D.from === col && D.i === i;
        if (col === 1 && e.slot === 'ult') uiText('ULTIMATE', cx, ry - 3, { color: HOT[2], track: 2 });
        if (col === 0 && e.ult && !(C[i - 1] || {}).ult) uiText('ULTIMATES', cx + 8, ry - 3, { color: HOT[2], track: 2 });
        if (!e.id) {          // an empty slot: an outline waiting for a skill
          g.fillStyle = on ? HOT[2] : '#3a2a2c';
          for (let q = 0; q < W; q += 4) { g.fillRect(rx + q, ry, 2, 1); g.fillRect(rx + q, ry + rh - 1, 2, 1); }
          uiText(T.hold ? 'Space: put it here' : 'empty slot', rx + 12, ry + Math.round(rh / 2) + 4, { color: on ? CREAM : HY.faint });
        } else {
          g.save(); if (lifted) g.globalAlpha = 0.3;
          if (on) { const bh = Math.max(rh, 16), by = ry - (bh > rh ? 1 : 0); slab(g, rx + 3, by + 3, W, bh, lean, '#05040a'); blade(g, rx, by, W + 8, bh, lean, 8, steel); }
          else { slab(g, rx, ry, W, rh, lean, 'rgba(24,17,18,0.92)'); g.fillStyle = col ? HOT[2] : HOT[4]; g.fillRect(rx + Math.max(0, lean) + 2, ry + 3, 2, rh - 6); }
          if (fl < 0.4) { g.save(); g.globalAlpha = 1 - fl / 0.4; slab(g, rx, ry, W + 8, rh, lean, HOT[0]); g.restore(); }
          const M = MOVES[e.id], tx = rx + 12 + Math.max(0, lean), mid = ry + Math.round(rh / 2) + 4;
          uiText(M.name, tx, mid, { color: on ? '#ffffff' : e.ult ? '#ffd08a' : col ? CREAM : HY.body });
          const tag = moveCostTag(M);
          uiText(tag, rx + W - 6, mid, { color: on ? HOT[0] : HY.dim, align: 'right', track: 1 });
          // (plan 58) Simon's: whether it builds Marks or spends them, in its own colour, before the cost
          const ro = M.who === 'duelist' && !M.ult ? markRole(M) : '', rw = ro ? { build: 'BUILDS', spend: 'SPENDS', both: 'BOTH' }[ro] : '';
          const tw = uiTextW(tag, { track: 1 }) + (rw ? uiTextW(rw, { track: 1 }) + 10 : 0);
          if (rw) uiText(rw, rx + W - 16 - uiTextW(tag, { track: 1 }), mid, { color: MARK_ROLE_COL[ro], align: 'right', track: 1 });
          const fk = 'art.' + who + '.' + e.id; if (Fresh.is(fk)) Fresh.draw(rx + W - 12 - tw, mid); if (on) Fresh.look(fk);
          g.restore();
        }
        // where a dragged skill would land: the slot under the cursor glows
        if (D && D.moved && col === 1 && mouseIn(rx, ry, W + 8, rh) && D.from === 0 && (e.slot === 'ult') === D.ult) { g.save(); g.globalAlpha = 0.5; slab(g, rx - 2, ry - 1, W + 12, rh + 2, 6, HOT[1]); g.restore(); }
        this.rect(rx, ry, W + 8, rh, { k: 'row', i, col, id: e.id, ult: !!e.ult, key });
      });
      if (!C.length && col === 0) uiWrap('Every skill they know is equipped. New skills come with levels.', cx + 4, top + 12, W - 8, { color: HY.faint });
    };
    drawCol(Lc, x, 0);
    drawCol(Rc, x + W + 20, 1);
    // the arrow between them: which way Space moves the chosen skill
    const ax = x + W + 6, ay = Math.round((top + bot) / 2), dir = T.col === 0 ? 1 : -1;
    g.fillStyle = HOT[2]; for (let j = 0; j < 4; j++) g.fillRect(ax + (dir > 0 ? j : 3 - j), ay - 3 + j, 1, 7 - j * 2);
    // a skill being held for a swap (keys), floating by the right column
    if (T.hold) {
      const s = 'SWAP IN: ' + MOVES[T.hold].name.toUpperCase(), sw = uiTextW(s, { track: 1 }) + 20, sx = x + W + 20 + W - sw, sy = y - 8;
      blade(g, sx, sy, sw, 14, 4, 6, steel); uiText(s, sx + 10, sy + 10, { color: HOT[0], track: 1 });
    }
    // the chosen skill in full
    const sel = (D && D.moved) ? { id: D.id } : T.hold ? { id: T.hold } : (T.col === 1 ? Rc : Lc)[T.sel];
    const by = 244 - (sel && sel.id && typeof upLines === 'function' ? Math.min(2, upLines(Bank.who, MOVES[sel.id]).length) * 6 : 0), bw = W * 2 + 28;          // (plan 70: a little taller for an upgrade's line)
    TK.card(x, by, bw, 318 - by, { lean: 8 });
    if (sel && sel.id) {
      const M = MOVES[sel.id];
      txt(g, M.name.toUpperCase(), x + 18, by + 8, 2, CREAM, { outline: INK });
      uiText(moveCostTag(M), x + bw - 16, by + 16, { color: HOT[1], align: 'right', track: 1 }); if (scaleStat(M)) uiText('SCALES WITH ' + scaleStat(M), x + bw - 16, by + 28, { color: HY.dim, align: 'right', track: 1 });
      let ty = by + 40;
      const ml = M.who === 'duelist' && !M.ult ? markWord(M) : '';          // (plan 58) builder or spender, beside the name
      if (ml) uiText(ml, x + 18 + bigText(M.name.toUpperCase(), 2, CREAM, { outline: INK }).tw + 16, by + 22, { color: MARK_ROLE_COL[markRole(M)], track: 1 });
      ty = uiWrap(M.hint || '', x + 18, ty, bw - 40, { color: HY.body });
      if (M.note) ty = uiWrap(M.note, x + 18, ty + 1, bw - 40, { color: HY.gold });
      // (2026-12-12) her Echoes: what it leaves beside the name, what it consumes under the rest
      const ex = x + 18 + bigText(M.name.toUpperCase(), 2, CREAM, { outline: INK }).tw + 16;
      if (typeof upLines === 'function') for (const e of upLines(Bank.who, M)) { ty = uiWrap(e.s, x + 18, ty + 1, bw - 40, { color: HOT[1] }); }          // (plan 70) what their upgrades add to it
      for (const e of echoLines(M)) if (e.s.startsWith('Leaves')) uiTextTint(e.s, ex, by + 22, { color: HY.cream }); else uiTextTint(e.s, x + 18, ty + 1, { color: HY.cream });
    } else uiWrap('An empty slot. Equip a skill from the left to fill it.', x + 18, by + 20, bw - 40, { color: HY.dim });
  },

  // a dragged skill follows the cursor as a small steel blade
  ghost(D) {
    const g = UI.g, s = MOVES[D.id].name, w = uiTextW(s) + 28, x = Math.round(D.x - 14), y = Math.round(D.y - 9);
    g.save(); g.globalAlpha = 0.92;
    slab(g, x + 4, y + 4, w, 18, 6, '#05040a'); blade(g, x, y, w, 18, 6, 8, steel);
    uiText(s, x + 12, y + 13, { color: '#ffffff' });
    g.restore();
  },

  foot(T) {
    const tab = T.tab, sk = tab === 'skills', many = this.party().length > 1, rows = T.rows(), r = rows[T.sel];
    let say;
    if (sk) say = T.hold ? 'Choose the skill it takes the place of. Shift cancels.' : T.col === 0 ? 'Space or drag right to equip.' : 'Space or drag left to take off.';
    else if (tab === 'charge') say = 'How their ultimate ring fills. Space: use this one.';
    else if (tab === 'outfit') say = 'Outfits change how they look and nothing else.';
    else if (tab === 'upgrades') { const lv = UP_LEVELS[T.sel]; say = Levels.level(Bank.who) < lv ? 'Unlocks at level ' + lv + '.' : Ups.pick(Bank.who, lv) ? 'Changing is free in town.' : 'Pick one to keep in every run.'; }
    else say = r && r.off ? 'Take it off. The slot stays empty.' : 'An arrow up: its stats are better than what is equipped. Space or click: equip it.';
    const verb = sk ? (T.hold ? 'swap' : T.col === 0 ? 'equip' : 'take off') : tab === 'charge' ? 'use it' : tab === 'outfit' ? 'wear it' : tab === 'upgrades' ? 'pick' : 'equip';
    const pairs = [['ARROWS', 'choose'], ['SPACE', verb]].concat(this.only ? [] : [['Q', ''], ['E', 'tabs']], many ? [['TAB', 'fighter']] : [], [['SHIFT', T.hold ? 'cancel' : 'back']]);
    TK.foot(say, pairs, T.denyT);
  },
};

// ---------------------------------------------------------------- into the town

if (typeof Town !== 'undefined') (function () {
  const tOpen = Town.open, tRows = Town.rows, tKey = Town.key, tClick = Town.click, tHover = Town.hover, tDraw = Town.draw;
  Town.open = function (mode, keep) {
    // the old screens open the matching tab of the fighter's page
    let tab = null;
    if (mode === 'pick') { tab = this.slot || 'weapon'; mode = 'kit'; keep = true; }
    else if (mode === 'art') { if (this.who) Bank.who = this.who; tab = 'skills'; mode = 'kit'; keep = true; }
    else if (mode === 'charge') { tab = 'charge'; mode = 'kit'; keep = true; }
    const fresh = mode === 'kit' && this.mode !== 'kit';
    if (mode === 'kit' && (fresh || tab)) { this.tab = tab || (typeof Ups !== 'undefined' && Ups.owed(Bank.who).length ? 'upgrades' : 'weapon'); this.col = 0; this.hold = null; }
    tOpen.call(this, mode, keep);
    if (mode === 'kit') { if (!G2.tabs(Bank.who).includes(this.tab)) this.tab = 'weapon'; if (fresh || tab) G2.enterTab(this); }
  };
  Town.rows = function () { return this.mode === 'kit' ? G2.rows(this) : tRows.call(this); };
  Town.key = function (code) { return this.mode === 'kit' ? G2.key(this, code) : tKey.call(this, code); };
  Town.click = function (x, y, button) { return this.mode === 'kit' ? G2.down(this, x, y, button) : tClick.call(this, x, y, button); };
  Town.hover = function (x, y) { return this.mode === 'kit' ? G2.hover(this, x, y) : tHover.call(this, x, y); };
  Town.draw = function (t) { return this.mode === 'kit' ? withTheme(Bank.who, () => G2.draw(this, t)) : tDraw.call(this, t); };
})();

// (2026-12-13) The Gate's skills page at a campfire. The user: "should we able to let players change abilities mid run at a
// campfire?" A skill learned on the road had to wait for town when its fighter's skills were full. Gear stays at the Gate.
const CampSkills = {
  on: false, tab: 'skills', mode: 'kit', col: 0, sel: 0, hold: null, n: 0, t0: 0, msg: null, denyT: undefined, backDir: 0, gfirst: 0,
  open() {
    const P = runKinds(Run.s).filter(artsChoice);
    this.on = true; this.n++; this.t0 = App.wall; this.msg = null; this.tab = 'skills'; G2.only = 'skills'; G2.drag = null;
    Fresh.clear(); Bank.who = P.find(k => Fresh.any('art.' + k + '.')) || P[0] || 'hero';
    G2.enterTab(this); UIA.v['town.screen'] = undefined; Sfx.play('ui');
  },
  shut() {
    for (const k of runKinds(Run.s)) for (const id of ARTS[k] ? ARTS[k].skills.concat(ARTS[k].ults) : []) if (Fresh.is('art.' + k + '.' + id) && artsKnown(k, id)) Fresh.look('art.' + k + '.' + id);
    Fresh.clear(); this.on = false; this.hold = null; G2.only = null; G2.drag = null; Bank.who = 'hero'; },
  back() { this.shut(); Sfx.play('uiBack'); UIA.v['run.screen'] = RunUI.n = (RunUI.n || 0) + 1; UIA.t['run.screen'] = UIA.now() - 0.1; return true; },
  say(text) { this.msg = { text, t0: App.wall }; },
  no(text) { this.say(text); this.denyT = UIA.now(); Sfx.play('deny'); },
  drawMsg() { const a = this.msg ? App.wall - this.msg.t0 : 9; if (a < 1.8) TK.msg(this.msg.text, a, 34); },
  rows() { return G2.rows(this); },
  owned() { return []; },
};
if (typeof RunUI !== 'undefined') (function () {
  const C = CampSkills, b = { key: RunUI.key, hover: RunUI.hover, click: RunUI.click, draw: RunUI.draw, open: RunUI.open };
  RunUI.key = function (code) { return C.on ? G2.key(C, code) : b.key.call(this, code); };
  RunUI.hover = function (x, y) { return C.on ? G2.hover(C, x, y) : b.hover.call(this, x, y); };
  RunUI.click = function (x, y, button) { return C.on ? G2.down(C, x, y, button) : b.click.call(this, x, y, button); };
  RunUI.draw = function (t) { return C.on ? withTheme(Bank.who, () => G2.draw(C, t)) : b.draw.call(this, t); };
  RunUI.open = function (mode) { if (C.on) C.shut(); return b.open.call(this, mode); };
  window.addEventListener('mouseup', e => { if (e.button === 0 && G2.drag && C.on && App.screen === 'run') { const D = G2.drag; G2.up(C, D.x, D.y); } });
})();

// (plan 41) a fighter's page in the run menu (PARTY) takes their colours too
if (typeof RunUI !== 'undefined' && RunUI.drawPage) {
  const rPage = RunUI.drawPage;
  RunUI.drawPage = function (t) { return this.page === 'party' ? withTheme(this.whoKind(), () => rPage.call(this, t)) : rPage.call(this, t); };
}
