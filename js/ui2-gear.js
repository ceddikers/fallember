'use strict';
// (plan 41) The fighter's page at the Gate, after the user's notes: "Equipment should have specific menus for each,
// listing the equipment and letting you scroll/hover over them. Abilities/Arts should be similar to that and have an
// easy to understand loadout - left side is unequipped, right side is equipped. Support drag/drop movement/replacement."
// Every fighter uses the same layout and facing, with their own colours and effects.
//
// One page per fighter (Town mode 'kit'), with a tab for each kind of gear, one for skills and one for the ultimate's
// charge. The old screens (pick, art, charge) open the matching tab here. Game rules are untouched: equipping goes
// through Forge.wear, skills through the same Bank.arts record artsToggle writes.

// Each fighter's colours and the motes drifting behind their page.
const THEMES = {
  hero:    { hot: ['#fff2cc', '#ffc062', '#ff7a2a', '#c8401c', '#6a1c10'], mote: 'spark' },
  mage:    { hot: ['#ffffff', '#ffdbe6', '#f294b2', '#b4506e', '#4e1e30'], mote: 'snow' },
  duelist: { hot: ['#f6f2ff', '#d4c2ff', '#a274f2', '#6a3cb8', '#2e1a5a'], mote: 'cut' },
  archer:  { hot: ['#f8f4d4', '#e8ce76', '#a8c658', '#5e8a30', '#24381a'], mote: 'leaf' },
  healer:  { hot: ['#fffbea', '#ffeaa4', '#f5c84a', '#c08a22', '#5a3c10'], mote: 'ring' },
};
// draw with a fighter's colours: the shared hot steps are swapped for theirs while fn runs
function withTheme(kind, fn) {
  const T = THEMES[kind]; if (!T) return fn();
  const was = HY.hot.slice(); T.hot.forEach((c, i) => { HY.hot[i] = c; });
  try { return fn(); } finally { was.forEach((c, i) => { HY.hot[i] = c; }); }
}

// (plan 41) a menu sound of its own where sfx.js has one (named per action, told whose page it is), else the old one
const snd2 = (n, fb) => Sfx.play(typeof SOUNDS !== 'undefined' && SOUNDS[n] ? n : fb, 0, Bank.who);

// The run owns its copies. A smith's temper follows the piece, and a found relic
// stays in the pack for the normal keep-or-lose decision when the run ends.
const CampGear = {
  member(kind) { return kind === 'hero' ? Run.s : Run.s.party.find(p => p.kind === kind); },
  worn(kind) { return this.member(kind).gear; },
  slots() { return Strap.has() ? SLOTS.concat('charm2') : SLOTS; },
  wornPiece(slot, kind = Bank.who) { return this.worn(kind).find(p => p.slot === slot); },
  wearer(uid) { return runKinds(Run.s).find(k => this.worn(k).some(p => p.uid === uid)); },
  strap() { return runKinds(Run.s).find(k => this.wornPiece('charm2', k)); },
  all() { return Run.s.spareGear.concat(...runKinds(Run.s).map(k => this.worn(k))); },
  prepare() {
    const s = Run.s;
    s.spareGear ||= [];
    // Starting gear (including older saves) only has an id and level. Recover
    // the original slot and inventory identity, even for two matching charms.
    const used = new Set(this.all().map(p => p.uid));
    let latest = null;
    for (const k of runKinds(s)) {
      const W = Bank.wornAll[k] || {};
      for (const [i, p] of this.worn(k).entries()) {
        if (p.slot) continue;
        const slot = this.slots().find(a => !used.has(W[a]) && Bank.piece(W[a])?.id === p.id);
        p.slot = slot || GEAR[p.id].slot;
        p.uid = slot ? W[slot] : 'start-' + k + '-' + i;
        used.add(p.uid);
      }
    }
    for (const { uid, id, lv } of Bank.gear) {
      if (used.has(uid)) continue;
      // A fighter joining later brings their own Gate loadout with them.
      const owner = Bank.wearer(uid);
      if (owner && !runKinds(s).includes(owner)) continue;
      s.spareGear.push({ uid, id, lv });
    }
    for (const [key, count] of Object.entries(s.pack)) {
      const item = ITEMS[key];
      if (item?.kind !== 'relic') continue;
      for (let i = 0; i < count; i++) {
        const uid = key + '-' + i;
        if (used.has(uid)) continue;
        const p = { uid, id: item.gear, lv: 0, found: true };
        s.spareGear.push(p);
        if (runKinds(s).some(k => fitsWho(GEAR[p.id], k))) latest = p;
      }
    }
    return latest;
  },
  owned(slot) {
    return this.all().filter(p => GEAR[p.id].slot === slot).sort((a, b) =>
      Number(!!b.found) - Number(!!a.found) || GEAR[b.id].rar - GEAR[a.id].rar || b.lv - a.lv ||
      String(a.uid).localeCompare(String(b.uid)));
  },
  wear(slot, piece) {
    const who = Bank.who, s = Run.s;
    if (!this.slots().includes(slot)) return 'Slot unavailable';
    if (piece && (!this.owned(slot === 'charm2' ? 'charm' : slot).includes(piece) || !fitsWho(GEAR[piece.id], who))) return 'This piece cannot be equipped here';
    if (piece && slot === 'charm2' && this.wornPiece('charm')?.id === piece.id) return 'Already in the charm slot';
    const kinds = runKinds(s), before = kinds.map(k => fighterWith(k, this.worn(k)).hp);
    // A transfer frees its old slot. The entire party shares one Spare Strap.
    for (const k of kinds) {
      const gear = this.worn(k);
      for (const p of gear.slice()) {
        const duplicate = k === who && slot === 'charm' && p.slot === 'charm2' && piece?.id === p.id;
        if (p !== piece && !duplicate && !(p.slot === slot && (k === who || slot === 'charm2'))) continue;
        gear.splice(gear.indexOf(p), 1);
        delete p.slot;
        s.spareGear.push(p);
      }
    }
    if (piece) {
      s.spareGear.splice(s.spareGear.indexOf(piece), 1);
      piece.slot = slot;
      this.worn(who).push(piece);
      this.worn(who).sort((a, b) => this.slots().indexOf(a.slot) - this.slots().indexOf(b.slot));
    }
    kinds.forEach((k, i) => {
      const m = this.member(k), delta = fighterWith(k, m.gear).hp - before[i];
      if (!delta) return;
      // Preserve run bonuses and missing HP. Remember damage beyond the 1 HP
      // floor so taking armor off and on cannot heal a badly hurt fighter.
      if (m.gearStop !== s.n || m.hp !== 1) m.gearOverflow = 0;
      m.gearStop = s.n;
      m.hpMax += delta;
      if (m.hp <= 0) return;
      const hp = m.hp + delta - (m.gearOverflow || 0);
      m.hp = Math.max(1, hp);
      m.gearOverflow = m.hp - hp;
    });
  },
};

const G2 = {
  R: [], drag: null, flashes: {},
  rect(x, y, w, h, o) { this.R.push(Object.assign({ x, y, w, h }, o)); },
  at(x, y) { for (let i = this.R.length - 1; i >= 0; i--) { const q = this.R[i]; if (x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h) return q; } return null; },

  equipment() { return this.only === 'gear' ? CampGear : Bank; },
  current(who) { return this.only === 'gear' ? CampGear.worn(who) : wornNowOf(who); },
  party() { return this.only ? runKinds(Run.s) : ['hero'].concat(partyOf()); },
  only: null,          // campfire section, either gear or skills
  tabs(who) {
    if (this.only === 'gear') return CampGear.slots();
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
      if (this.equipment().wornPiece(tab)) L.push({ off: true, act: () => this.wear(T, tab, null) });
      return L;
    }
    if (tab === 'charge') return (OD_KITS[who] || []).filter(id => odKnown(who, id)).map(id => ({ odMode: id, act: () => {
      if (odModeOf(who) === id) { T.say('Already in use.'); Sfx.play('uiMove'); return; }
      odSaved().pick[who] = id; Bank.save(); Sfx.play('brace'); this.flash('od:' + id); } }));
    if (tab === 'outfit') return Fits.list(who).map(on => ({ fit: true, on, act: () => { if (Fits.now(who) === on) { T.say('Already equipped.'); Sfx.play('uiMove'); return; } Fits.wear(who, on); snd2('equip', 'brace'); this.flash('fit:' + on); } }));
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
    const was = this.equipment().wornPiece(slot);
    if (p && was && was.uid === p.uid) { T.say('Already equipped.'); Sfx.play('uiMove'); return; }
    const no = this.only === 'gear' ? CampGear.wear(slot, p) : Forge.wear(slot, p ? p.uid : null); if (no) return T.no(no + '.');
    snd2(p ? 'equip' : 'unequip', p ? 'brace' : 'uiBack');
    this.flash(p ? 'gear:' + p.uid : 'off');
    if (!p) T.sel = 0;
    T.say(p ? 'Equipped: ' + gearName(p) : 'Unequipped: ' + gearName(was));
  },
  // the record artsToggle keeps (js/arts.js), written for any change at once
  setArts(T, who, skills, ult, landed) {
    const A = ARTS[who];
    Bank.arts = Bank.arts || {};
    Bank.arts[who] = { skills: A.skills.filter(x => skills.includes(x)), left: artsLeft(who, skills), ult, v: A.v || 1 };
    applyArts(); Bank.save();
    this.R = []; this.drag = null; // The same row can now hold a different skill.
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
    T.say('Skill slots are full. Choose a skill to replace.');
  },
  place(T, id, slot) {
    const who = Bank.who, A = ARTS[who], L = artsOf(who), isUlt = A.ults.includes(id);
    if (slot === 'ult') { if (!isUlt) return T.no('Only ultimates go in the ultimate slot.'); if (L.ult === id) return; return this.setArts(T, who, L.skills, id, id); }
    if (isUlt) return T.no('Ultimates only go in the ultimate slot.');
    if (L.skills.includes(id)) return;          // (already equipped: where it sits follows the fight's order)
    const out = L.skills[slot];
    let sk = L.skills.filter(x => x !== out);
    if (sk.length >= A.max) sk = sk.slice(0, A.max - 1);
    this.setArts(T, who, sk.concat([id]), L.ult, id);
    if (out) T.say(MOVES[id].name + ' replaced ' + MOVES[out].name + '.');
  },
  unequip(T, id) {
    const who = Bank.who, A = ARTS[who], L = artsOf(who);
    if (A.ults.includes(id)) return T.no('One ultimate must stay equipped. Equip another ultimate to replace it.');
    if (L.skills.length <= 1) return T.no('At least one skill must stay equipped.');
    this.setArts(T, who, L.skills.filter(x => x !== id), L.ult, null);
  },
  actSkill(T, e) {
    if (e.col === 0) return this.equip(T, e.id);
    if (T.hold) {
      if (e.ult) return T.no('Only ultimates go in the ultimate slot.');
      const h = T.hold; T.hold = null; T.sel = e.slot;
      return this.place(T, h, e.slot);
    }
    if (e.id) return this.unequip(T, e.id);
    T.say('Empty slot. Choose a skill on the left, or drag one here.'); T.col = 0; T.sel = 0; Sfx.play('uiMove');
  },
  flash(key) { this.flashes[key] = UIA.now(); this.burstKey = key; },

  // ---------------------------------------------------------------- keys and mouse

  enterTab(T) {
    // A drag and its drop targets belong to one fighter on one tab.
    uiClearTargets(); this.drag = null; this.R = [];
    T.col = 0; T.hold = null; T.msg = null; T.gfirst = 0; T.skillFirst = 0;
    const tab = T.tab;
    if (this.slot(tab)) { const w = this.equipment().wornPiece(tab), i = T.rows().findIndex(r => r.piece && w && r.piece.uid === w.uid); T.sel = Math.max(0, i); }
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
    if (T.presets) return PartyPresets.key(T, code);
    if (code === 'KeyR' && !this.only && typeof PartyPresets !== 'undefined') return PartyPresets.open(T);
    if (DODGE_KEYS.has(code) || code === 'Backspace') {
      if (this.drag) { this.drag = null; Sfx.play('uiBack'); return true; }
      if (T.hold) {
        // Return to the skill that opened the swap, even on a later page.
        T.col = 0; T.sel = Math.max(0, this.cols(Bank.who)[0].findIndex(e => e.id === T.hold));
        T.hold = null; T.say('Swap cancelled.'); Sfx.play('uiBack'); return true;
      }
      T.back(); return true;
    }
    if (this.only === 'skills' && (code === 'KeyQ' || code === 'KeyE')) return this.party().length > 1 ? this.whoStep(T, code === 'KeyE' ? 1 : -1) : true;
    if (code === 'KeyQ' || code === 'KeyE') return this.tabStep(T, code === 'KeyE' ? 1 : -1);
    if (code === 'Tab') return this.whoStep(T, 1);
    const rows = T.rows(), sk = T.tab === 'skills';
    const n = sk && T.hold ? rows.length - 1 : rows.length; // A regular skill cannot replace the ultimate.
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
    if (T.presets) return PartyPresets.pointer(T, x, y, false);
    if (this.drag) return;
    const r = this.at(x, y);
    if (!r || r.k !== 'row') return;
    if ((r.col || 0) !== (T.col || 0) || r.i !== T.sel) {
      if (T.hold && (r.col === 0 || r.ult)) return;
      T.col = r.col || 0; T.sel = r.i; Sfx.play('uiMove');
    }
  },
  down(T, x, y, button) {
    if (button === 2) { this.key(T, 'Backspace'); return; }
    if (T.presets) return PartyPresets.pointer(T, x, y, true);
    const r = this.at(x, y);
    if (!r) return;
    if (r.k === 'presets' && !this.only) return PartyPresets.open(T);
    if (r.k === 'tab') return this.setTab(T, r.tab);
    if (r.k === 'who') return this.setWho(T, r.kind);
    if (r.k === 'skillPage') {
      if (T.hold) return;
      T.col = 0; T.sel = T.skillFirst = r.first; Sfx.play('uiMove'); return;
    }
    if (r.k === 'more') { T.sel = r.i; Sfx.play('uiMove'); return; }
    if (r.k === 'upLv') { if (T.sel !== r.i) { T.sel = r.i; this.upSide(T); Sfx.play('uiMove'); } return; }
    if (r.k !== 'row') return;
    if (T.hold && r.col === 1) return this.actSkill(T, this.cols(Bank.who)[1][r.i]);
    if (r.col === 0) T.hold = null;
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
    this.move(x, y); // A quick drag can end outside the canvas before the first mousemove.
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
    TK.start(); this.R = [];
    if (T.presets) return PartyPresets.draw(T);
    const g = UI.g, who = Bank.who, TH = THEMES[who] || THEMES.hero, open = UIA.since('town.screen', T.n);
    const tabOpen = UIA.since('gear.tab', T.tab), name = KITS[who].name.toUpperCase();
    TK.back(name, open, { dark: 0.8, lean: 1 });
    this.motes(TH);
    const FX = 14, CX = 214;
    this.frame(T, who, FX, 52, 188, 268, open);
    this.tabsRow(T, who, CX, 54, open);
    if (T.tab === 'skills') this.skills(T, who, CX, 84, tabOpen);
    else if (T.tab === 'upgrades') this.upgrades(T, who, CX, 84, tabOpen);
    else this.list(T, who, CX, 84, tabOpen);
    titleSlab(name, open, { n: 3 });
    if (!this.only && typeof PartyPresets !== 'undefined') PartyPresets.button();
    if (!this.only) TK.embers();
    if (this.burstKey) { const q = this.R.find(r => r.key === this.burstKey); if (q) Sparks.burst(q.x + q.w * 0.7, q.y + q.h / 2, 12, 1, [HOT[0], HOT[1], HOT[2]]); this.burstKey = null; }
    TK.sparks();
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
  frame(T, who, x, y, w, h, open) {
    const g = UI.g, k = back(open - 0.08, 0.3), dx = Math.round((1 - k) * -60), X = x + dx;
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
    // Keep the figure still while the player browses the list. The item under
    // their feet is what they have on, even if its row has scrolled away.
    const ny = y + h - 28, top = y + 48;
    const bottom = T.tab === 'skills' ? this.nextSkill(who, X, ny, w) : this.slot(T.tab) ? this.equipped(T.tab, who, X, ny, w) : ny;
    const nm = `full.${who}.stand`, im = pic(nm, 2);
    if (im) {
      const fk = back(UIA.since('gear.who', who) - 0.05, 0.3), scale = Math.min(1, (bottom - top - 6) / im.height);
      const px = X + Math.round((w - im.width * scale) / 2), py = Math.round(bottom - 6 - im.height * scale);
      g.save(); g.globalAlpha *= clamp(fk * 1.4, 0, 1); g.translate(px, py); g.scale(scale, scale);
      posed(g, nm, 2, 0, 0, { side: 1 }); g.restore();
    }
    // the name plate: name and level
    blade(g, X + 6, ny, w - 12, 24, 6, 8, steel);
    txt(g, KITS[who].name.toUpperCase(), X + 18, ny + 4, 2, CREAM, { outline: INK });
    // (2026-12-13) and what they are, over it (his name is the player's own, and can be long)
    if (who !== 'hero' && typeof CAST_ROLES !== 'undefined') uiText(CAST_ROLES[who].toUpperCase(), X + w - 18, ny + 10, { color: HY.body, align: 'right' });
    uiText('LV ' + Levels.level(who), X + w - 22, ny + (who === 'hero' ? (X + 18 + bigText(KITS[who].name.toUpperCase(), 2, CREAM, {}).tw > X + w - 62 ? -4 : 15) : 20), { color: HOT[0], align: 'right', track: 1 });
  },

  equipped(slot, who, x, bottom, w) {
    const p = this.equipment().wornPiece(slot), y = bottom - 39;
    slab(UI.g, x + 6, y, w - 12, 39, 4, '#120e16');
    turnMark(who, x + 15, y + 4, HOT);
    uiText('EQUIPPED', x + 30, y + 13, { color: HOT[1], track: 1 });
    const label = slot === 'weapon' ? WEAPON_NAME[who] : SLOT_NAME[slot];
    uiText(label.toUpperCase(), x + w - 16, y + 13, { color: HY.dim, align: 'right' });
    if (p) itemLabel(p.id, x + 15, y + 30, { tile: true, lv: p.lv, maxWidth: w - 30 });
    else uiText('Empty slot', x + 15, y + 30, { color: HY.dim });
    return y;
  },

  nextSkill(who, x, bottom, w) {
    const I = Levels.intro(who), pending = I && I.pending[0], id = pending || Levels.upcoming(who);
    if (!id) return bottom;
    const m = MOVES[id], lv = LEARN[who][id].lv, R = Levels.rec(who);
    const lines = uiWrapLines(SkillPreview.tips[id] || m.hint, w - 28);
    const y = bottom - 41 - lines.length * 10;
    slab(UI.g, x + 6, y, w - 12, bottom - y, 4, '#120e16');
    const n = pending && Math.max(1, I.next - I.wins);
    uiText(pending ? 'PREVIEW IN ' + n + (n === 1 ? ' WIN' : ' WINS') : 'NEXT SKILL   /   LV ' + lv, x + 15, y + 12, { color: HOT[1], track: 1 });
    uiText(m.name, x + 15, y + 25, { color: CREAM });
    lines.forEach((l, i) => uiText(l, x + 15, y + 37 + i * 10, { color: HY.dim }));
    const since = Math.max(1, ...Levels.order(who).map(key => LEARN[who][key].lv).filter(l => l <= R.lv));
    const progress = pending ? 1 - n / (I.next === 2 ? 2 : 3) : (R.lv - since + R.xp / lvNeed(R.lv)) / (lv - since);
    uiBox(x + 15, bottom - 8, w - 30, 2, HY.faint);
    uiBox(x + 15, bottom - 8, Math.round((w - 30) * clamp(progress, 0, 1)), 2, HOT[1]);
    return y;
  },

  // the tabs: one leaning blade each, the open one heated steel
  tabsRow(T, who, x, y, open) {
    const g = UI.g, L = this.tabs(who), k = ease(open - 0.1, 0.25);
    let X = x + Math.round((1 - k) * 30);
    if (this.only !== 'skills') { const q = shownKey('Q'); uiText(q, X, y + 13, { color: HY.dim }); X += uiTextW(q) + 6; }
    // (plan 70) with every tab open they no longer fit the row: a shorter word and less room round each
    const width = s => uiTextW(s, { track: 1 });
    const weaponW = Math.max(...Object.values(WEAPON_NAME).map(n => width(n.toUpperCase())));
    const textW = (tab, name) => tab === 'weapon' ? weaponW : width(name);
    const room = UW - x - 12 - (this.only === 'skills' ? 0 : uiTextW(shownKey('Q')) + uiTextW(shownKey('E')) + 8);
    const wide = L.reduce((n, tab) => n + textW(tab, this.tabName(tab, who)) + 26, 0) > room;
    const nameOf = tab => wide && tab === 'charge' ? 'CHARGE' : wide && tab === 'charm2' ? 'STRAP' : this.tabName(tab, who);
    const pad = wide ? Math.max(6, Math.min(22, Math.floor((room - L.reduce((n, tab) => n + textW(tab, nameOf(tab)) + 4, 0)) / L.length))) : 22;
    for (const tab of L) {
      const s = nameOf(tab), w = textW(tab, s) + pad, on = tab === T.tab, over = !on && mouseIn(X, y, w, 20);
      if (on) { slab(g, X + 3, y + 3, w, 20, 6, '#05040a'); blade(g, X, y, w, 20, 6, 0, steel); }
      else slab(g, X, y + 3, w, 17, 5, over ? '#2e2224' : '#1c1416');
      uiText(s, X + Math.round((w - width(s)) / 2) + 1, y + 14, { color: on ? HOT[0] : over ? CREAM : HY.dim, track: 1 });
      if (tab === 'upgrades' && Ups.owed(who).length) uiBox(X + w - 6, y + 4, 3, 3, '#ffb84a');
      if (tab === 'skills' && Fresh.any('art.' + who + '.')) uiBox(X + w - 6, y + 4, 3, 3, '#ffb84a');
      this.rect(X, y, w, 20, { k: 'tab', tab });
      X += w + 4;
    }
    if (this.only !== 'skills') uiText(shownKey('E'), X + 2, y + 13, { color: HY.dim });
  },

  // (plan 70) the level upgrades: the levels down the side, and the lit level's two cards
  upgrades(T, who, x, y, open) {
    const g = UI.g, lvl = Levels.level(who), w = 88, h = 21, gap = 2;          // (plan 91: ten rows, so slim ones: the level, and on the right the picked one's picture, PICK, or a lock)
    UP_LEVELS.forEach((lv, i) => {
      const on = i === T.sel, id = Ups.pick(who, lv), shut = lvl < lv, k = back(open - 0.025 * i, 0.22), rx = x + Math.round((1 - k) * -40), ry = y + 1 + i * (h + gap), over = !on && mouseIn(rx, ry, w, h);
      if (on) { slab(g, rx + 3, ry + 3, w, h, 5, '#05040a', 6); blade(g, rx, ry, w + 6, h, 5, 6, steel); }
      else { slab(g, rx, ry, w, h, 5, over ? '#2e2224' : 'rgba(24,17,18,0.92)'); g.fillStyle = shut ? '#3a2a26' : HOT[id ? 3 : 1]; g.fillRect(rx + 7, ry + 4, 2, h - 8); }
      uiText('LEVEL ' + lv, rx + 13, ry + 14, { color: shut ? HY.dim : on ? HOT[0] : CREAM, track: 1 });
      const im = id && !shut && boonIcon('up.' + id);
      if (im) g.drawImage(im, rx + 77 - (im.width >> 1), ry + (h - im.height >> 1));
      else if (shut) { uiBox(rx + 74, ry + 6, 5, 1, HY.dim); uiBox(rx + 73, ry + 7, 1, 3, HY.dim); uiBox(rx + 79, ry + 7, 1, 3, HY.dim); uiBox(rx + 72, ry + 10, 9, 6, HY.dim); }
      else uiText('PICK', rx + 87, ry + 14, { color: Math.sin(UIK.t * 5) > -0.3 ? '#ffb84a' : HY.gold, align: 'right' });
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
  // Both the arrows and the card follow Forge.wear and CampGear.wear. Putting
  // a duplicate in the main slot frees the strap. The reverse is refused.
  pieceAt(who, slot) {
    return this.only === 'gear' ? CampGear.wornPiece(slot, who) : Bank.piece(Bank.wornOf(who)[slot]);
  },
  preview(who, slot, p) {
    if (slot === 'charm2' && p && this.pieceAt(who, 'charm')?.id === p.id) return null;
    const set = [];
    for (const s of SLOTS.concat('charm2')) {
      const q = s === slot ? p : this.pieceAt(who, s);
      if (q && !(s === 'charm2' && slot === 'charm' && p?.id === q.id)) set.push(q);
    }
    return fighterWith(who, set);
  },
  // Show mixed changes as a pair of arrows. Avoid ranking perks or awarding
  // an upgrade for a stat the character cannot use.
  versus(who, p, slot = GEAR[p.id].slot) {
    const id = q => q ? q.id + ':' + q.lv : '-';
    const key = who + ':' + SLOTS.concat('charm2').map(s => id(this.pieceAt(who, s))).join() + '|' + slot + ':' + id(p);
    const C = this.vsC || (this.vsC = {});
    if (key in C) return C[key];
    const b = this.preview(who, slot, p);
    if (!b) return C[key] = 0;
    const a = fighterWith(who, this.current(who));
    const changes = [b.hp - a.hp, ...Object.keys(STAT_NAME).filter(k => k !== 'hp' && lvUses(who, k)).map(k => b.st[k] - a.st[k])];
    return C[key] = (changes.some(d => d > 0) ? 1 : 0) | (changes.some(d => d < 0) ? 2 : 0);
  },
  list(T, who, x, y, open) {
    const g = UI.g, rows = T.rows(), n = rows.length, rh = 18, gap = 3, W = 196, bot = 318, fit = Math.floor((bot - y + gap) / (rh + gap));
    let first = clamp(T.gfirst || 0, 0, Math.max(0, n - fit));
    if (T.sel < first) first = T.sel; else if (T.sel >= first + fit) first = T.sel - fit + 1;
    T.gfirst = first = clamp(first, 0, Math.max(0, n - fit));
    const lean = 6;
    if (!n) { TK.card(x, y, W, 44, { lean: 8 }); uiWrap(T.tab === 'charge' ? 'Only one charge type learned so far.' : 'No gear for this slot yet. Gear is crafted in town.', x + 16, y + 18, W - 30, { color: HY.dim }); }
    for (let i = first; i < Math.min(n, first + fit); i++) {
      const r = rows[i], on = i === T.sel, ry = y + (i - first) * (rh + gap), k = back(open - 0.04 * (i - first), 0.22), rx = x + Math.round((1 - k) * -40);
      const key = r.piece ? 'gear:' + r.piece.uid : r.odMode ? 'od:' + r.odMode : r.fit ? 'fit:' + r.on : 'off', fl = UIA.now() - (this.flashes[key] || -9);
      if (on) { slab(g, rx + 3, ry + 3, W, rh, lean, '#05040a'); blade(g, rx, ry, W + 8, rh, lean, 8, steel); }
      else { slab(g, rx, ry, W, rh, lean, 'rgba(24,17,18,0.92)'); g.fillStyle = HOT[4]; g.fillRect(rx + Math.max(0, lean) + 2, ry + 3, 2, rh - 6); }
      if (fl < 0.35) { g.save(); g.globalAlpha = 1 - fl / 0.35; slab(g, rx, ry, W + 8, rh, lean, HOT[0]); g.restore(); }
      const tx = rx + 12 + Math.max(0, lean), R = rx + W - 6;
      if (r.piece) {
        const p = r.piece, by = this.equipment().wearer(p.uid);
        const at2 = by === who && (this.equipment().wornPiece('charm2')?.uid === p.uid) !== (T.tab === 'charm2');          // (it's on them, in the other of the two places a charm can go)
        const space = at2 ? 82 : by === who ? 57 : by ? uiTextW(KITS[by].name) + 20 : p.found ? 44 : 20;
        itemLabel(p.id, tx, ry + 12, { lv: p.lv, tile: true, col: on ? '#ffffff' : undefined, maxWidth: R - tx - space });
        if (at2) uiText(T.tab === 'charm2' ? 'in the charm slot' : 'on the strap', R, ry + 12, { color: HY.dim, align: 'right' });
        else if (by === who) uiText('EQUIPPED', R, ry + 12, { color: on ? HOT[0] : HY.gold, align: 'right', track: 1 });
        else if (by) {
          const colors = THEMES[by].hot;
          turnMark(by, R - uiTextW(KITS[by].name) - 14, ry + 4, colors);
          uiText(KITS[by].name, R, ry + 12, { color: colors[1], align: 'right' });
        }
        else if (p.found) uiText('IN PACK', R, ry + 12, { color: HY.gold, align: 'right' });
        else {
          const d = this.versus(who, p, T.tab);
          for (let q = 0; q < 4; q++) {
            if (d & 1) uiBox(R - (d === 3 ? 12 : 4) - q, ry + 6 + q, 1 + q * 2, 1, GEAR_UP);
            if (d & 2) uiBox(R - 4 - q, ry + 12 - q, 1 + q * 2, 1, GEAR_DOWN);
          }
        }
      } else if (r.odMode) {
        const use = odModeOf(who) === r.odMode;
        uiText(OD_MODES[r.odMode].name, tx, ry + 12, { color: on ? '#ffffff' : use ? HY.gold : HY.body });
        if (use) uiText('IN USE', R, ry + 12, { color: on ? HOT[0] : HY.gold, align: 'right', track: 1 });
      } else if (r.fit) {
        const use = Fits.now(who) === r.on;
        uiText(Fits.label(who, r.on), tx, ry + 12, { color: on ? '#ffffff' : use ? HY.gold : HY.body });
        if (use) uiText('EQUIPPED', R, ry + 12, { color: on ? HOT[0] : HY.gold, align: 'right', track: 1 });
      } else uiText('Unequip', tx, ry + 12, { color: on ? '#ffffff' : HY.dim });
      this.rect(rx, ry, W + 8, rh, { k: 'row', i, col: 0, key });
    }
    // more above or below: small arrows that scroll when pressed
    if (first > 0) { uiText('more above', x + W, y - 3, { color: HY.dim, align: 'right' }); this.rect(x + W - 60, y - 11, 60, 10, { k: 'more', i: first - 1 }); }
    if (first + fit < n) { uiText('more below', x + W, bot + 6, { color: HY.dim, align: 'right' }); this.rect(x + W - 60, bot - 2, 60, 10, { k: 'more', i: first + fit }); }
    if (n > fit) { const bh = Math.max(12, Math.round((bot - y) * fit / n)), by = y + Math.round((bot - y - bh) * first / Math.max(1, n - fit)); uiBox(x - 6, y, 1, bot - y, '#2a2022'); uiBox(x - 7, by, 3, bh, HOT[2]); }
    this.card(T, who, x + W + 16, y, 200, bot - y, rows[T.sel], open);
  },
  // A transfer leaves the old slot empty. A second fighter can also lose
  // their charm when the party's single Spare Strap changes hands.
  transfers(who, slot, p, x, y, w) {
    const by = this.equipment().wearer(p.uid);
    const strap = slot === 'charm2' && (this.only === 'gear' ? CampGear.strap() : Strap.on());
    const lost = new Map();
    if (by && by !== who) lost.set(by, [p]);
    if (strap && strap !== who) {
      const old = this.pieceAt(strap, 'charm2');
      if (old.uid !== p.uid) lost.set(strap, (lost.get(strap) || []).concat(old));
    }
    for (const [kind, pieces] of lost) {
      const colors = THEMES[kind].hot, stats = gearTotals(pieces).stat;
      turnMark(kind, x, y - 9, colors);
      const label = (strap === kind ? 'Strap from ' : 'From ') + KITS[kind].name;
      let dx = 19 + uiText(label, x + 14, y, { color: colors[1] });
      // Taking off heavy armor can restore speed. Keep the sign and colour
      // with each whole stat, even when the row has to wrap.
      for (const k in stats) {
        if (!stats[k] || !lvUses(kind, k)) continue;
        const gain = stats[k] < 0, text = (gain ? '+' : '') + -stats[k] + (k === 'crit' || k === 'cdmg' ? '%' : '') + ' ' + STAT_NAME[k];
        if (dx + uiTextW(text) > w) { y += 11; dx = 14; }
        dx += uiText(text, x + dx, y, { color: gain ? GEAR_UP : GEAR_DOWN }) + 5;
      }
      y += 14;
    }
    return y;
  },
  card(T, who, X, Y, W, H, r, open) {
    const g = UI.g, k = ease(open - 0.06, 0.24);
    g.save(); g.translate(Math.round((1 - k) * 40), 0);
    TK.card(X, Y, W, H, { lean: 10 });
    const x = X + 20, tw = W - 34;
    let y = Y + 18;
    if (r && (r.piece || r.off)) {
      const slot = T.tab, was = this.equipment().wornPiece(slot), same = was && was.uid === r.piece?.uid;
      const cur = fighterWith(who, this.current(who)), alt = this.preview(who, slot, r.piece);
      if (r.piece) {
        y = T.drawPiece(r.piece.id, r.piece.lv, x, y, tw, { who }) + 4;
        if (!alt) y = uiWrap('Already in the charm slot. A fighter can equip only one of each charm.', x, y, tw, { color: GEAR_DOWN }) + 3;
        else if (!same) {
          y = this.transfers(who, slot, r.piece, x, y, tw);
          if (slot === 'charm' && this.pieceAt(who, 'charm2')?.id === r.piece.id) {
            y = uiWrap('The Spare Strap slot will be empty.', x, y, tw, { color: HY.body }) + 3;
          }
        }
      } else y = uiWrap('Unequip ' + gearName(was) + '.', x, y, tw, { color: HY.body }) + 4;
      uiBox(x, y - 6, tw, 1, HOT[4]);
      turnMark(who, x, y - 1, HOT);
      uiText(same || !alt ? 'CURRENT STATS' : r.off ? 'IF UNEQUIPPED' : 'IF EQUIPPED', x + 15, y + 8, { color: HOT[1], track: 1 });
      this.stats(x, y + 21, tw, cur, alt || cur, who, Y + H - 6);
    } else if (r && r.odMode) {
      TK.head(OD_MODES[r.odMode].name.toUpperCase(), x, y); y += 14;
      y = uiWrap(OD_MODES[r.odMode].short, x, y, tw, { color: HY.body }) + 8;
      uiWrap(odModeOf(who) === r.odMode ? 'In use.' : 'Space or click: use this charge type.', x, y, tw, { color: HY.dim });
      y = Y + H - 60; uiWrap('Ultimates cost no Focus. The ring keeps its charge on a run. Breaks, defeated enemies and clean blocks also add a little charge. More charge types are learned in fights.', x, y, tw, { color: HY.faint });
    } else if (r && r.fit) Fits.card(who, r.on, X, Y, W, H, x, y, tw);
    else if (T.tab !== 'charge') {
      TK.head('STATS', x, y); y += 12;
      const H0 = fighterWith(who, this.current(who)); this.stats(x, y, tw, H0, H0, who);
    }
    g.restore();
  },
  stats(x, y, w, cur, alt, who, bottom = Infinity) {
    const val = (H, k) => (k === 'hp' ? H.hp : H.st[k]), fmt = (k, v) => (k === 'cdmg' ? 'x' + (CRIT_BASE + v / 100).toFixed(2) : v + (k === 'crit' ? '%' : ''));
    const keys = ['hp', 'str', 'mag', 'def', 'res', 'spd', 'crit', 'cdmg'].filter(k => lvUses(who, k));
    // Long +5 descriptions need a compact grid for unchanged totals. Keep
    // changed values on full rows so the delta and both numbers remain legible.
    const changed = keys.filter(k => val(cur, k) !== val(alt, k));
    const compact = y + (keys.length - 1) * 11 > bottom;
    for (const k of compact ? changed : keys) {
      const a = val(cur, k), b = val(alt, k);
      uiText(STAT_NAME[k], x, y, { color: HY.dim });
      if (a !== b) {
        const d = b - a, col = d > 0 ? GEAR_UP : GEAR_DOWN, dt = (d > 0 ? '+' : '-') + (k === 'cdmg' ? (Math.abs(d) / 100).toFixed(2) : Math.abs(d) + (k === 'crit' ? '%' : ''));
        const dw = uiText(dt, x + w, y, { color: col, align: 'right', edge: 'line' });
        uiText(fmt(k, a) + ' > ' + fmt(k, b), x + w - dw - 6, y, { color: col, align: 'right' });
      } else uiText(fmt(k, a), x + w, y, { color: HY.cream, align: 'right' });
      y += 11;
    }
    if (compact) {
      const same = keys.filter(k => !changed.includes(k)), half = Math.floor(w / 2);
      same.forEach((k, i) => {
        const cx = x + (i % 2) * (half + 4), cy = y + Math.floor(i / 2) * 10;
        if (cy > bottom) return;
        uiText(STAT_NAME[k], cx, cy, { color: HY.dim });
        uiText(fmt(k, val(cur, k)), cx + half - 4, cy, { color: HY.cream, align: 'right' });
      });
      y += Math.ceil(same.length / 2) * 10;
    }
    return y;
  },

  // the skills tab: NOT EQUIPPED on the left, EQUIPPED on the right, and the chosen one in full underneath
  skills(T, who, x, y, open) {
    const g = UI.g, [Lc, Rc] = this.cols(who), A = ARTS[who], W = 196, gap = 2, D = this.drag;
    const head = (s, hx, n) => { TK.head(s, hx, y + 6); if (n) uiText(n, hx + W - (hx === x + 8 ? 8 : 0), y + 6, { color: HY.dim, align: 'right' }); };
    head('NOT EQUIPPED', x + 8, Lc.length ? '' : 'none');
    if (!T.hold) head('EQUIPPED', x + W + 20, artsOf(who).skills.length + ' / ' + A.max + ' skills');
    const top = y + 14, bot = 230, fit = 7;
    // Keep full-height targets even when a fighter has learned every skill and unequipped most of them.
    const last = Math.max(0, Lc.length - fit);
    let first = clamp(T.skillFirst || 0, 0, last);
    if (!T.col) first = clamp(first, Math.max(0, T.sel - fit + 1), Math.min(last, T.sel));
    T.skillFirst = first;
    if (last) {
      const mid = x + W - 44;
      uiText((first + 1) + '-' + (first + fit) + ' / ' + Lc.length, mid, y + 6, { color: HY.dim, align: 'center' });
      for (const d of [-1, 1]) {
        const nx = mid + d * 33, next = clamp(first + d * fit, 0, last), active = next !== first && !T.hold;
        slab(g, nx - 9, y - 5, 18, 14, 3, active ? HOT[4] : '#1c1416');
        uiText(d < 0 ? '<' : '>', nx, y + 6, { color: active ? HOT[1] : HY.faint, align: 'center' });
        if (active) this.rect(nx - 9, y - 5, 18, 14, { k: 'skillPage', first: next });
      }
    }
    // the columns' areas (dropping a skill on one moves it there)
    this.rect(x - 4, top - 2, W + 12, bot - top + 4, { k: 'colArea', col: 0 });
    this.rect(x + W + 16, top - 2, W + 12, bot - top + 4, { k: 'colArea', col: 1 });
    if (D && D.moved) {
      const tc = D.from === 0 ? 1 : 0, ax = tc ? x + W + 16 : x - 4, a = 0.12 + 0.06 * Math.sin(UIA.now() * 8);
      g.save(); g.globalAlpha = a; slab(g, ax, top - 2, W + 12, bot - top + 4, 0, HOT[2]); g.restore();
    }
    const drawCol = (C, cx, col) => {
      const start = col ? 0 : first, n = Math.max(1, col ? C.length : Math.min(fit, C.length));
      const rh = Math.min(20, Math.floor((bot - top - 12) / n) - gap);
      C.slice(start, start + n).forEach((e, j) => {
        const i = start + j, ry = top + j * (rh + gap) + (e.ult ? 12 : 0), on = T.col === col && T.sel === i && !(D && D.moved);
        const k = back(open - 0.035 * j - col * 0.05, 0.22), rx = cx + Math.round((1 - k) * (col ? 40 : -40)), lean = 6;
        const key = 'art:' + e.id, fl = UIA.now() - (this.flashes[key] || -9), lifted = D && D.moved && D.from === col && D.i === i;
        if (col === 1 && e.slot === 'ult') uiText('ULTIMATE', cx, ry - 3, { color: HOT[2], track: 2 });
        if (col === 0 && e.ult && (!j || !C[i - 1].ult)) uiText('ULTIMATES', cx + 8, ry - 3, { color: HOT[2], track: 2 });
        if (!e.id) {          // an empty slot: an outline waiting for a skill
          g.fillStyle = on ? HOT[2] : '#3a2a2c';
          for (let q = 0; q < W; q += 4) { g.fillRect(rx + q, ry, 2, 1); g.fillRect(rx + q, ry + rh - 1, 2, 1); }
          uiText(T.hold ? 'Space: equip here' : 'empty slot', rx + 12, ry + Math.round(rh / 2) + 4, { color: on ? CREAM : HY.faint });
        } else {
          g.save(); if (lifted) g.globalAlpha = 0.3;
          if (on) { slab(g, rx + 2, ry + 2, W, rh, lean, '#05040a'); blade(g, rx, ry, W + 8, rh, lean, 8, steel); }
          else { slab(g, rx, ry, W, rh, lean, 'rgba(24,17,18,0.92)'); g.fillStyle = col ? HOT[2] : HOT[4]; g.fillRect(rx + Math.max(0, lean) + 2, ry + 3, 2, rh - 6); }
          if (fl < 0.4) { g.save(); g.globalAlpha = 1 - fl / 0.4; slab(g, rx, ry, W + 8, rh, lean, HOT[0]); g.restore(); }
          const M = MOVES[e.id], tx = rx + 12 + Math.max(0, lean), mid = ry + Math.round(rh / 2) + 3;
          uiText(M.name, tx, mid, { color: on ? '#ffffff' : e.ult ? '#ffd08a' : col ? CREAM : HY.body });
          const tag = moveCostTag(M);
          uiText(tag, rx + W - 6, mid, { color: on ? HOT[0] : HY.dim, align: 'right', track: 1 });
          // (plan 58) Simon's: whether it builds Marks or spends them, in its own colour, before the cost
          const ro = M.who === 'duelist' && !M.ult ? markRole(M) : '', rw = ro ? { build: 'BUILDS', spend: 'SPENDS', both: 'BOTH' }[ro] : '';
          const tw = uiTextW(tag, { track: 1 }) + (rw ? uiTextW(rw, { track: 1 }) + 10 : 0);
          if (rw) uiText(rw, rx + W - 16 - uiTextW(tag, { track: 1 }), mid, { color: MARK_ROLE_COL[ro], align: 'right', track: 1 });
          const fk = 'art.' + who + '.' + e.id;
          if (Fresh.is(fk)) {
            if (tx + uiTextW(M.name) + 26 <= rx + W - 12 - tw) Fresh.draw(rx + W - 12 - tw, mid);
            else uiBox(rx + 12, mid - 6, 4, 4, '#ffb84a');
          }
          if (on) Fresh.look(fk);
          g.restore();
        }
        // where a dragged skill would land: the slot under the cursor glows
        if (D && D.moved && col === 1 && D.from === 0 && (e.slot === 'ult') === D.ult &&
            D.x >= rx && D.x < rx + W + 8 && D.y >= ry && D.y < ry + rh) {
          g.save(); g.globalAlpha = 0.5; slab(g, rx - 2, ry - 1, W + 12, rh + 2, 6, HOT[1]); g.restore();
        }
        this.rect(rx, ry, W + 8, rh, { k: 'row', i, col, id: e.id, ult: !!e.ult, key });
      });
      if (!C.length && col === 0) uiWrap('Every learned skill is equipped. New skills unlock at higher levels.', cx + 4, top + 12, W - 8, { color: HY.faint });
    };
    drawCol(Lc, x, 0);
    drawCol(Rc, x + W + 20, 1);
    // the arrow between them: which way Space moves the chosen skill
    const ax = x + W + 6, ay = Math.round((top + bot) / 2), dir = T.col === 0 ? 1 : -1;
    g.fillStyle = HOT[2]; for (let j = 0; j < 4; j++) g.fillRect(ax + (dir > 0 ? j : 3 - j), ay - 3 + j, 1, 7 - j * 2);
    // a skill being held for a swap (keys), floating by the right column
    if (T.hold) {
      const s = 'SWAP IN: ' + MOVES[T.hold].name.toUpperCase(), sw = uiTextW(s, { track: 1 }) + 20, sx = x + W + 20 + W - sw, sy = y - 5;
      blade(g, sx, sy, sw, 14, 4, 6, steel); uiText(s, sx + 10, sy + 10, { color: HOT[0], track: 1 });
    }
    // the chosen skill in full
    const sel = (D && D.moved) ? { id: D.id } : T.hold ? { id: T.hold } : (T.col === 1 ? Rc : Lc)[T.sel];
    const changes = sel && sel.id && typeof upLines === 'function' ? upLines(Bank.who, MOVES[sel.id]) : [];
    const by = 244 - Math.min(2, changes.length) * 6, bw = W * 2 + 28;
    TK.card(x, by, bw, 318 - by, { lean: 8 });
    if (sel && sel.id) {
      const M = MOVES[sel.id];
      // Every line stays above the controls: from 5 lines on they sit closer, and from 7 on (four or five upgrades) the name is small and shares its row with the cost.
      const E = echoLines(M), rowsOf = t => t ? uiWrapLines(t, bw - 40).length : 0;
      const lines = rowsOf(M.hint) + rowsOf(M.note) + changes.reduce((n, e) => n + rowsOf(e.s), 0) + E.filter(e => !e.short).length;
      const tight = lines >= 7, dense = lines >= 5, lh = lines >= 6 ? 9 : dense ? 10 : 11, gapY = dense ? 0 : 1, name = M.name.toUpperCase(), sy = by + (tight ? 11 : 22);
      if (tight) uiText(name, x + 18, sy, { color: CREAM, track: 1 }); else txt(g, name, x + 18, by + 8, 2, CREAM, { outline: INK });
      const nx = x + 18 + (tight ? uiTextW(name, { track: 1 }) : bigText(name, 2, CREAM, { outline: INK }).tw) + 16, cost = moveCostTag(M), scale = scaleStat(M) ? 'SCALES WITH ' + scaleStat(M) : '';
      uiText(cost, x + bw - 16, by + (tight ? 11 : 16), { color: HOT[1], align: 'right', track: 1 });
      if (scale) uiText(scale, x + bw - 16 - (tight ? uiTextW(cost, { track: 1 }) + 14 : 0), by + (tight ? 11 : 28), { color: HY.dim, align: 'right', track: 1 });
      let ty = by + (tight ? 21 : dense ? 38 : 40);
      const ml = M.who === 'duelist' && !M.ult ? markWord(M) : '';          // (plan 58) builder or spender, beside the name
      if (ml) uiText(ml, nx, sy, { color: MARK_ROLE_COL[markRole(M)], track: 1 });
      ty = uiWrap(M.hint || '', x + 18, ty, bw - 40, { color: HY.body }, lh);
      if (M.note) ty = uiWrap(M.note, x + 18, ty + gapY, bw - 40, { color: HY.gold }, lh);
      // (2026-12-12) her Echoes: what it leaves beside the name, what it consumes under the rest
      for (const e of changes) ty = uiWrap(e.s, x + 18, ty + gapY, bw - 40, { color: HOT[1] }, lh);
      for (const e of E) if (e.short) uiTextTint(e.short, nx, sy, { color: HY.cream }); else uiTextTint(e.s, x + 18, ty + gapY, { color: HY.cream });
    } else uiWrap('Empty slot. Equip a skill from the left column.', x + 18, by + 20, bw - 40, { color: HY.dim });
  },

  // a dragged skill follows the cursor as a small steel blade
  ghost(D) {
    const g = UI.g, s = MOVES[D.id].name, w = uiTextW(s) + 28, x = clamp(Math.round(D.x - 14), 4, UW - w - 6), y = clamp(Math.round(D.y - 26), 4, UH - 26);
    g.save(); g.globalAlpha = 0.92;
    slab(g, x + 4, y + 4, w, 18, 6, '#05040a'); blade(g, x, y, w, 18, 6, 8, steel);
    uiText(s, x + 12, y + 13, { color: '#ffffff' });
    g.restore();
  },

  foot(T) {
    const tab = T.tab, sk = tab === 'skills', many = this.party().length > 1, rows = T.rows(), r = rows[T.sel];
    let say;
    if (sk) say = T.hold ? 'Choose a skill to replace. Shift cancels.' : T.col === 0 ? 'Space or drag right to equip.' : 'Space or drag left to unequip.';
    else if (tab === 'charge') say = 'Space: choose how the ultimate ring fills.';
    else if (tab === 'outfit') say = 'Outfits only change appearance.';
    else if (tab === 'upgrades') { const lv = UP_LEVELS[T.sel]; say = Levels.level(Bank.who) < lv ? 'Unlocks at level ' + lv + '.' : Ups.pick(Bank.who, lv) ? 'Upgrades can be changed for free in town.' : 'Choose one upgrade to keep in every run.'; }
    else if (this.only === 'gear') say = 'Gear changes last for this run only.';
    else say = r && r.off ? 'Unequip this piece and leave the slot empty.' : 'Green and red arrows compare stats, not effects.';
    const verb = r && r.off ? 'unequip' : sk ? (T.hold ? 'swap' : T.col === 0 ? 'equip' : 'unequip') : tab === 'charge' ? 'use' : tab === 'outfit' ? 'equip' : tab === 'upgrades' ? 'pick' : 'equip';
    const pairs = [['ARROWS', 'choose'], ['SPACE', verb]].concat(this.only === 'skills' ? [] : [['Q', ''], ['E', 'tabs']], many ? [['TAB', 'fighter']] : [], [['SHIFT', T.hold ? 'cancel' : 'back']]);
    TK.foot(say, pairs, T.denyT, T.msg);
  },
};

// ---------------------------------------------------------------- into the town

if (typeof Town !== 'undefined') (function () {
  const tOpen = Town.open, tRows = Town.rows, tKey = Town.key, tClick = Town.click, tHover = Town.hover, tDraw = Town.draw;
  Town.open = function (mode, keep) {
    this.presets = null;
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

// Camp shares the Gate's controls. Only skills are written to the town save.
const CampSkills = {
  on: false, tab: 'skills', mode: 'kit', col: 0, sel: 0, hold: null, n: 0, t0: 0, msg: null, denyT: undefined, backDir: 0, gfirst: 0,
  open(gear = false) {
    const found = gear && CampGear.prepare();
    const P = runKinds(Run.s).filter(artsChoice);
    this.on = true; this.n++; this.t0 = App.wall; this.msg = null; this.tab = gear ? 'weapon' : 'skills'; G2.only = gear ? 'gear' : 'skills'; G2.drag = null;
    Fresh.clear(); Bank.who = gear ? 'hero' : P.find(k => Fresh.any('art.' + k + '.')) || P[0] || 'hero';
    if (found) {
      Bank.who = runKinds(Run.s).find(k => fitsWho(GEAR[found.id], k));
      this.tab = GEAR[found.id].slot;
    }
    G2.enterTab(this);
    if (found) this.sel = Math.max(0, this.rows().findIndex(r => r.piece === found));
    UIA.v['town.screen'] = undefined; Sfx.play('ui');
  },
  shut() {
    uiClearTargets();
    if (G2.only === 'skills') for (const k of runKinds(Run.s)) for (const id of ARTS[k] ? ARTS[k].skills.concat(ARTS[k].ults) : []) if (Fresh.is('art.' + k + '.' + id) && artsKnown(k, id)) Fresh.look('art.' + k + '.' + id);
    Fresh.clear(); this.on = false; this.hold = null; G2.only = null; G2.drag = null; Bank.who = 'hero'; },
  back() { this.shut(); Sfx.play('uiBack'); UIA.v['run.screen'] = RunUI.n = (RunUI.n || 0) + 1; UIA.t['run.screen'] = UIA.now() - 0.1; return true; },
  say(text) { this.msg = { text, t0: App.wall }; },
  no(text) { this.say(text); this.denyT = UIA.now(); Sfx.play('deny'); },
  rows() { return G2.rows(this); },
  owned(slot) { return CampGear.owned(slot); },
  drawPiece(...args) { return Town.drawPiece(...args); },
};
if (typeof RunUI !== 'undefined') (function () {
  const C = CampSkills, b = { key: RunUI.key, hover: RunUI.hover, click: RunUI.click, draw: RunUI.draw, open: RunUI.open };
  RunUI.key = function (code) { return C.on ? G2.key(C, code) : b.key.call(this, code); };
  RunUI.hover = function (x, y) { return C.on ? G2.hover(C, x, y) : b.hover.call(this, x, y); };
  RunUI.click = function (x, y, button) { return C.on ? G2.down(C, x, y, button) : b.click.call(this, x, y, button); };
  RunUI.draw = function (t) { return C.on ? withTheme(Bank.who, () => G2.draw(C, t)) : b.draw.call(this, t); };
  RunUI.open = function (mode) { if (C.on) C.shut(); return b.open.call(this, mode); };
})();

// (plan 41) a fighter's page in the run menu (PARTY) takes their colours too
if (typeof RunUI !== 'undefined' && RunUI.drawPage) {
  const rPage = RunUI.drawPage;
  RunUI.drawPage = function (t) { return this.page === 'party' ? withTheme(this.whoKind(), () => rPage.call(this, t)) : rPage.call(this, t); };
}
