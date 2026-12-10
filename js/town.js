'use strict';
// The town (v0.9.0, docs/plan/04 section 8), as a menu. The user asked for "the main hub town", where
// what a run brings home is turned into gear. The plan's street comes later ("A list can stand in for
// the street until it is drawn"); these are its first four places:
//
//  - The Gate: choose the sword, armor and charm he sets out in, and start a run.
//  - The Forge: craft a piece from a blueprint, temper one, break one down. Until the armourer and the
//    charm-maker are brought back (they arrive with events, later), the smith makes all three kinds.
//  - The Storehouse: everything that has come home.
//  - The Yard: the practice fights, given a home.
// The game opens here, and a run ends here.
// (v0.10.0) The street is drawn now (js/street.js): mode 'street' is the hero walking it, and these
// screens open from its doors. The list of places (mode 'town') is still there, on Tab.

// (v0.11.0) The other doors (plan 04, section 8). Places open by what has been done (items.js, townOpen):
//  - The Hearth: the fire. A line or two of the tale after a run, and the tale so far.
//  - The Charm-maker's stall (after the first elite falls): charms are made here, not at the Forge, and
//    three parts of a monster trade up into one of its next grade.
//  - The Archive (after the area is first cleared): every monster met, what it does and what it drops.
//  - (v0.86.0, plan 34) The Tannery's door is gone: its house stands dark on the street. The smith makes armor.
// Coming home from a run, he walks in through the Gate to what is new (mode 'home'), then the street.
// No keeper is drawn: the people are the user's to design.

const PLACES = [
  { id: 'gate', name: 'The Gate', text: 'Choose your sword, armor and charm, and set out on a run.' },
  { id: 'forge', name: 'The Forge', text: 'Craft gear from blueprints, temper it, break it down.' },
  { id: 'stall', name: "The Charm-maker's Stall", text: 'Craft charms. Trade materials up.' },
  { id: 'store', name: 'The Storehouse', text: 'Everything you have brought home.' },
  { id: 'yard', name: 'The Yard', text: 'Practice against monsters you have met. Nothing is at stake.' },
  { id: 'hearth', name: 'The Hearth', text: 'The fire, and the tale so far.' },
  { id: 'archive', name: 'The Archive', text: 'Every monster met: what it does, what it drops.' },
];
// (v0.86.1) a stat a piece would raise, and one it would lower
const GEAR_UP = '#7ee06a', GEAR_DOWN = '#ff6a56';
const TOWN_TITLE = { town: 'THE TOWN', gate: 'THE GATE', dest: 'DESTINATION', pick: 'THE GATE', forge: 'THE FORGE', craft: 'CRAFT', temper: 'TEMPER', break: 'BREAK DOWN', store: 'THE STOREHOUSE', yard: 'THE YARD',
  stall: 'THE STALL', trade: 'TRADE UP', archive: 'THE ARCHIVE', hearth: 'THE HEARTH', home: 'HOME', party: 'THE PARTY', arts: 'SKILLS', art: 'SKILLS', kit: 'THE GATE', charge: 'ULTIMATE CHARGE' };
// (craft is reached from the Forge or from the stall: Town.from says which)
const TOWN_UP = { town: 'street', gate: 'street', forge: 'street', store: 'street', yard: 'street', pick: 'kit', kit: 'gate', craft: 'forge', temper: 'forge', break: 'forge',
  dest: 'gate', stall: 'street', trade: 'stall', archive: 'street', hearth: 'street', home: 'street', party: 'gate', arts: 'gate', art: 'kit', charge: 'kit' };
// (v0.57.6) The Gate shows the party's faces; one picked opens their gear (mode 'kit': sword, armor, charm, arts).
// The user: "can we make it so it shows the player's portraits instead and when you click on them, it shows the gear".
// At home the duelist has his mask off.
const GATE_FACE = { hero: ['hero', 'smirk'], mage: ['mage', 'happy'], duelist: ['duelistBare', 'smirk'], archer: ['archer', 'grin'], healer: ['healer', 'smile'] };

// The Hearth's lines (plan 04, section 8: "a line or two of story after each run"; plan 02, section 4: "a
// few lines at the base after a run ... nothing to read at length"). Each is said once, the first time
// he comes home with its `when` true, two at most at a time, in this order (but the line of a place that
// has just opened comes first). c: { won, runs, wins, falls,
// elites, prints, relics } as they stand at home. They are written on plan 02's sketch of the world (the
// ember in the sword that carries him home, the cliff road, the people who follow him back), which is
// "the user's to decide": placeholders, to be rewritten.
// who, mood: the face drawn beside the line (js/portraits.js): the one the line is about. Keepers stand on
// the right of the line, looking left at it; the party on the left, looking right.
const HEARTH_LINES = [
  { id: 'first', who: 'hero', mood: 'neutral', when: c => c.runs >= 1, text: 'The town at the bottom of the cliff road is pretty much empty now. Only two fires are still lit, the forge and this one.' },
  { id: 'mage', who: 'mage', mood: 'happy', opens: 'mage', when: c => c.met, text: 'The girl from the shrine ate at this fire tonight. Looks like she\'s staying. From now on, she goes up the road with him.' },
  { id: 'fall', who: 'hero', mood: 'hurt', when: c => !c.won && !c.home, text: 'He fell on the road, and the ember in his sword carried him home again.' },
  { id: 'elite', who: 'charm', mood: 'holdup', opens: 'stall', when: c => c.elites >= 1, text: 'Word got around that one of the big ones on the road is dead. A charm-maker came up from the valley to see it for herself, and she opened a stall by the Gate.' },
  { id: 'print', who: 'smith', mood: 'appraise', when: c => c.prints >= 1, text: 'A blueprint came home in the pack. The smith read it twice and didn\'t give it back.' },
  { id: 'relic', who: 'hero', mood: 'surprised', when: c => c.relics >= 1, text: 'Something old came home in one piece. Nobody in town knows who made it.' },
  { id: 'clear', who: 'scholar', mood: 'excited', opens: 'archive', when: c => c.wins >= 1, text: 'The road is safe as far as the first rise now. A scholar came down it to write about everything that lives up there, and opened the Archive.' },
  { id: 'fall3', who: 'hero', mood: 'determined', when: c => c.falls >= 3, text: 'He\'s fallen three times now. At least he knows where the monsters on the road are waiting.' },
  { id: 'clear3', who: 'hero', mood: 'smirk', when: c => c.wins >= 3, text: 'He\'s cleared the first rise three times now, and the road keeps going up past it.' },
];
// the elements the Archive lists on a page, with the colour each is marked in
const ARCHIVE_ELS = [['fire', 'Fire', '#ff8a2e'], ['frost', 'Frost', '#8fd8ff'], ['storm', 'Storm', '#c9a0ff'], ['water', 'Water', '#4fa8e8'], ['earth', 'Earth', '#b08a58'], ['wind', 'Wind', '#9ee0b0']];
// the kinds of monster the Archive has a page for
const BOOK_KINDS = Object.keys(DROPS_OF);
// where the blueprint of a piece is found, by its rarity
const PRINT_FROM = { 2: 'Its blueprint drops from any enemy, now and then, and from elites.', 3: 'Its blueprint drops from elites and bosses.', 4: 'Its blueprint drops from bosses.', 5: 'Its blueprint drops from bosses.' };

const Town = {
  mode: 'street', sels: {}, slot: 'weapon', arm: null, msg: null, n: 0, visit: 0, flash: null,
  from: 'forge', news: null,       // from: where the craft list was opened; news: what the homecoming shows
  LX: 18, LW: 276, DX: 308, DW: 322, TOP: 82,

  get sel() { return this.sels[this.mode] || 0; },
  set sel(v) { this.sels[this.mode] = v; },

  open(mode, keep) {
    if (App.screen !== 'town') { this.visit++; uiWipeStart(); }
    else if (mode !== this.mode && !UIA.setSnap) uiSettleStart(FADE);          // (v0.85.0) one place in town to another: a quick fade
    App.screen = 'town'; App.runKind = null;
    if (mode !== this.mode) Fresh.clear();          // (v0.86.0) NEW tags looked at in the list just left come down
    this.mode = mode; this.n++; this.arm = null; this.t0 = App.wall;
    if (!['gate', 'kit', 'pick', 'art', 'charge'].includes(mode)) Bank.who = 'hero';          // (outfitting someone else is the Gate's business only)
    if (!['hero'].concat(partyOf()).includes(Bank.who)) Bank.who = 'hero';
    if (!keep) this.sel = 0;
    if (mode === 'pick') { const i = this.rows().findIndex(r => r.piece && Bank.worn[this.slot] === r.piece.uid); this.sel = Math.max(0, i); }
    this.sel = clamp(this.sel, 0, Math.max(0, this.rows().length - 1));
    Street.put(mode);          // a place opened from the list: he is standing at its door
  },
  say(text) { this.msg = { text, t0: App.wall }; },
  // (2026-12-10) the line said (on the street too): it rises in and fades out instead of blinking on and off
  drawMsg() {
    const a = this.msg ? App.wall - this.msg.t0 : 9;
    if (a >= 1.8) return;
    const k = Math.min(1, a / 0.08, (1.8 - a) / 0.3), g = UI.g;
    g.save(); g.globalAlpha *= clamp(k, 0, 1);
    uiText(this.msg.text, AW / 2, AH - 22 + Math.round((1 - Math.min(1, a / 0.08)) * 3), { color: '#ffe08c', edge: 'line', align: 'center' });
    g.restore();
  },
  no(text) { this.say(text); this.denyT = UIA.now(); Sfx.play('deny'); },

  // the pieces owned, the best first
  owned(slot) {
    return Bank.gear.filter(p => !slot || GEAR[p.id].slot === slot)
      .sort((a, b) => SLOTS.indexOf(GEAR[a.id].slot) - SLOTS.indexOf(GEAR[b.id].slot) || GEAR[b.id].rar - GEAR[a.id].rar || b.lv - a.lv || a.uid - b.uid);
  },
  isWorn(p) { return !!Bank.wearer(p.uid); },

  // the choices of the current screen
  // (v0.86.1) every act that can be set out for: those reached in each area open; with the usual level there, and
  // whether the hero's level still gets full XP (lvXpK in js/levels.js gives less once he is past it)
  dests() {
    if (typeof ACTS === 'undefined') return [];
    const out = [], hero = Levels.level('hero');
    const add = (area, n) => {
      const id = area === 2 ? 3 + n : n, A = ACTS[id]; if (!A) return;
      const par = lvPar(n, area), k = lvXpK(hero, par);
      out.push({ area, id, label: 'Area ' + area + ' · Act ' + n + ': ' + A.name,
        text: 'Usual level ' + par + '.  ' + (k >= 1 ? 'Full XP for your level.' : k > 0.5 ? 'Less XP: you are past this act.' : 'Little XP: you are well past this act.') });
    };
    const r1 = Bank.story.cleared1 ? 3 : clamp(+Bank.story.reach1 || 1, 1, 3);
    for (let n = 1; n <= r1; n++) add(1, n);
    if (Bank.story.cleared1 && ACTS[4]) { const r2 = Bank.story.cleared2 ? 3 : clamp(+Bank.story.reach2 || 1, 1, 3); for (let n = 1; n <= r2; n++) add(2, n); }
    return out;
  },
  rows() {
    const m = this.mode;
    if (m === 'town') return PLACES.filter(P => townOpen(P.id)).map(P => ({          // (2026-12-10) only the open ones (show only unlocked)
 place: P, shut: !townOpen(P.id), act: () => { if (!townOpen(P.id)) return this.no(TOWN_WAITS[P.id]); Sfx.play('ui'); this.open(P.id); } }));
    // (v0.57.6) everyone who has joined, by their face; then Set out
    if (m === 'gate') return ['hero'].concat(partyOf()).map(kind => ({ face: kind, act: () => { Sfx.play('ui'); Bank.who = kind; this.open('kit'); } }))
      // (v0.50.0: no Party row any more. Everyone who has joined goes, and the swap picks who fights.)
      // (v0.66.0) once area 1 is cleared, a Set out for each area
      .concat((Bank.story.cleared1 && typeof ACTS !== 'undefined' && ACTS[4] ? [1, 2] : [1]).map(area => ({ label: 'Set out', go: true, area,
        act: () => { Sfx.play('ui'); Bank.who = 'hero'; App.area = area; App.pickAct = null; App.seed = Bank.runs + 1; Run.start(App.seed); } })))
      // (v0.86.1) the user: "some people may want to go through act 1 again for exp": any act already reached
      .concat(this.dests().length > 1 ? [{ label: 'Choose destination', go: true, dest: true, act: () => { Sfx.play('ui'); this.open('dest'); this.sel = this.dests().length - 1; } }] : []);
    if (m === 'dest') return this.dests().map(D => ({ label: D.label, text: D.text, dest: D.id, act: () => { Sfx.play('ui'); Bank.who = 'hero'; App.area = D.area; App.pickAct = D.id; App.seed = Bank.runs + 1; Run.start(App.seed); } }));
    if (m === 'kit') return SLOTS.map(slot => ({ slot, piece: Bank.wornPiece(slot), act: () => { Sfx.play('ui'); this.slot = slot; this.open('pick'); } }))
      // (v0.26.0) the skills and ultimate they carry, where there is a choice (js/arts.js)
      .concat(ARTS[Bank.who] && artsChoice(Bank.who) ? [{ label: 'Arts', artsRow: true, act: () => { Sfx.play('ui'); this.who = Bank.who; this.open('art'); } }] : [])
      // (v0.62.0) how their ultimate's gauge fills (engine.js OD_MODES)
      .concat(OD_KITS[Bank.who] && OD_KITS[Bank.who].filter(id => odKnown(Bank.who, id)).length > 1 ? [{ label: 'Ultimate charge', chargeRow: true, act: () => { Sfx.play('ui'); this.open('charge'); } }] : []);
    // (v0.62.0) the ways they know to fill it (only the ones learned show)
    if (m === 'charge') return (OD_KITS[Bank.who] || []).filter(id => odKnown(Bank.who, id)).map(id => ({ odMode: id, act: () => { odSaved().pick[Bank.who] = id; Bank.save(); Sfx.play('brace'); this.open('kit', true); } }));
    if (m === 'art') { const who = ARTS[this.who] ? this.who : 'hero', A = ARTS[who]; return A.skills.concat(A.ults).filter(id => artsKnown(who, id)).map(id => ({ art: id, who, act: () => { if (!artsKnown(who, id)) return this.no('Not learned yet: ' + Levels.waits(who, id).toLowerCase() + '.'); if (artsToggle(who, id)) Sfx.play('brace'); else this.no(artsOf(who).skills.includes(id) ? 'At least one must stay equipped.' : 'No room: unequip one first.'); } })); }
    if (m === 'pick') return this.owned(this.slot).filter(p => fitsWho(GEAR[p.id], Bank.who)).map(p => ({ piece: p, act: () => { Forge.wear(this.slot, p.uid); Sfx.play('brace'); this.open('kit', true); } }))
      .concat([{ label: 'Nothing', none: true, act: () => { Forge.wear(this.slot, null); Sfx.play('uiBack'); this.open('kit', true); } }]);
    if (m === 'forge') return [
      { label: 'Craft', text: 'Make a new piece from a blueprint, materials and embers.', act: () => { Sfx.play('ui'); this.from = 'forge'; this.open('craft'); } },
      { label: 'Temper', text: 'Raise a piece from +1 to +5. More of its stats each step.', act: () => { Sfx.play('ui'); this.open('temper'); } },
      { label: 'Break down', text: 'Take a piece apart for half its materials.', act: () => { Sfx.play('ui'); this.open('break'); } },
    ];
    if (m === 'stall') return [
      { label: 'Craft', text: 'Make a charm from a blueprint, materials and embers.', act: () => { Sfx.play('ui'); this.from = 'stall'; this.open('craft'); } },
      { label: 'Trade up', text: TRADE_N + ' materials of one monster make one of its next grade.', act: () => { Sfx.play('ui'); this.open('trade'); } },
    ];
    if (m === 'trade') return Object.keys(ITEMS).filter(id => tradeOf(id) && itemHad(id)).map(          // (v0.56.0: only parts come across)
      id => ({ trade: id, to: tradeOf(id), act: () => this.trade(id) }));
    // (v0.57.6) only the monsters met: nothing shown before it is found
    if (m === 'archive') return BOOK_KINDS.filter(kind => Bank.seen[kind] && Bank.seen[kind].met).map(kind => ({ kind, met: Bank.seen[kind] && Bank.seen[kind].met ? Bank.seen[kind] : null, act: () => {} }));
    // (charms are the charm-maker's once the stall is open; until then the smith makes them too)
    // (v0.56.0) not another fighter's gear before they have joined
    // (v0.57.6) only what there is a blueprint for (the user: "this menu should not show what we cant craft yet")
    if (m === 'craft') return Object.keys(GEAR).filter(id => !GEAR[id].relic && Bank.knows(id) && (!GEAR[id].who || GEAR[id].who === 'hero' || rosterOpen(GEAR[id].who)) && (!townOpen('stall') || (GEAR[id].slot === 'charm') === (this.from === 'stall')))
      .sort((a, b) => SLOTS.indexOf(GEAR[a].slot) - SLOTS.indexOf(GEAR[b].slot) || GEAR[a].rar - GEAR[b].rar)
      .map(id => ({ gear: id, known: Bank.knows(id), act: () => this.craft(id) }));
    if (m === 'temper') return this.owned().map(p => ({ piece: p, act: () => this.temper(p) }));
    if (m === 'break') return this.owned().filter(p => !GEAR[p.id].relic && !GEAR[p.id].base).map(p => ({ piece: p, act: () => this.breakDown(p) }));
    if (m === 'yard') return LESSON_COURSES.map(c => ({ label: 'Lesson: ' + c.name, course: c, tag: courseLearned(c) || (c.required && Bank.story.tutorial) ? 'learned' : c.reward ? 'reward' : '', act: () => { Sfx.play('ui'); Tutorial.start(c.id, 'yard'); } }))          // (v0.56.0) only monsters met, and spars only with those who have joined
          .concat(FIGHT_ORDER.filter(practiceOK).concat(typeof SPAR_ORDER !== 'undefined' ? SPAR_ORDER.filter(id => !FIGHTS[id].with || rosterOpen(FIGHTS[id].with)) : []).map(id => ({ label: FIGHTS[id].name, fight: id, act: () => { Sfx.play('ui'); App.fight = id; App.backTo = 'town'; newFight(); } })));
    return [];
  },

  craft(id) {
    if (!Bank.knows(id)) return this.no('No blueprint for it yet');
    const no = Forge.craft(id);
    if (no) return this.no(no);
    Sfx.play('thud'); Sfx.play('flare', 0.12);
    this.flash = { t0: UIA.now() };
    this.say('Forged: ' + GEAR[id].name);
  },
  temper(p) {
    const no = Forge.temper(p.uid);
    if (no) return this.no(no);
    Sfx.play('thud'); Sfx.play('flare', 0.12);
    this.flash = { t0: UIA.now() };
    this.say(gearName(p) + (p.lv >= TEMPER_MAX && GEAR[p.id].fx5 ? ': its effect grows' : ''));
  },
  trade(id) {
    const no = Forge.trade(id);
    if (no) return this.no(no);
    Sfx.play('coin');
    this.flash = { t0: UIA.now() };
    this.say(TRADE_N + ' ' + ITEMS[id].name + ' for 1 ' + ITEMS[tradeOf(id)].name);
  },
  // He comes home from a run: in through the Gate. If the fire has a line for him, or something in town
  // is new (a place opened, a blueprint learned, a relic, a monster first met), that is shown first.
  home() {
    const s = Run.s, B = s && s.before, lines = [], news = [];
    Street.put('gate', -44, -1);
    if (B) {
      s.before = null;
      const prints = Object.keys(Bank.prints).filter(id => !B.prints[id]), relics = Bank.gear.filter(p => GEAR[p.id].relic && !B.relics.includes(p.id)).map(p => p.id);
      const kinds = Object.keys(Bank.seen).filter(k => Bank.seen[k].met && !B.kinds.includes(k));
      for (const id of ['stall', 'archive']) if (!B.open[id] && townOpen(id)) news.push({ open: id, text: PLACES.find(P => P.id === id).name + ' has opened' });
      if (!Bank.told.mage && partyOf().includes('mage')) news.push({ open: 'mage', text: 'The mage joins the party' });
      // (2026-12-10) the others who joined on this run, once each
      for (const k of ['duelist', 'archer', 'healer']) if (!Bank.told['join_' + k] && rosterOpen(k) && Bank.story['met' + k.charAt(0).toUpperCase() + k.slice(1)]) { Bank.told['join_' + k] = true; news.push({ open: k, text: 'The ' + k + ' joins the party' }); }
      for (const id of prints) news.push({ gear: id, text: 'Blueprint learned' });
      for (const id of relics) news.push({ gear: id, text: 'A relic, ready to equip' });
      if (kinds.length && townOpen('archive')) news.push({ text: 'Written into the Archive: ' + kinds.map(k => KITS[k].name).join(', ') });
      const c = { won: s.result === 'won', home: s.result === 'home', met: !!Bank.story.metMage, runs: Bank.runs, wins: Bank.wins, falls: Bank.runs - Bank.wins, elites: Bank.elites, prints: Object.keys(Bank.prints).length, relics: Bank.gear.filter(p => GEAR[p.id].relic).length };
      const due = HEARTH_LINES.filter(L => !Bank.told[L.id] && L.when(c)), now = L => (L.opens && news.some(n => n.open === L.opens) ? (PLACES.some(P => P.id === L.opens) ? 0 : 1) : 2);          // (2026-12-10) a place that just opened is explained first; the rest wait for the next homecoming
      for (const L of due.sort((a, b) => now(a) - now(b)).slice(0, 2).sort((a, b) => HEARTH_LINES.indexOf(a) - HEARTH_LINES.indexOf(b))) { Bank.told[L.id] = true; lines.push(L); }
      if (lines.length) Bank.save();
    }
    if (!lines.length && !news.length) return this.open('street');
    this.news = { lines, news };
    this.open('home');
    if (news.some(n => n.open)) Sfx.play('flare', 0.25);
  },
  // (asked twice: the first press arms it)
  breakDown(p) {
    if (this.isWorn(p)) return this.no('It is equipped. Unequip it at the Gate first');
    if (this.arm !== p.uid) { this.arm = p.uid; Sfx.play('uiMove'); return; }
    const name = gearName(p), no = Forge.breakDown(p.uid);
    if (no) return this.no(no);
    this.arm = null; Sfx.play('crack');
    this.sel = clamp(this.sel, 0, Math.max(0, this.rows().length - 1));
    this.say('Broken down: ' + name);
  },

  up() { return this.mode === 'craft' ? this.from : TOWN_UP[this.mode]; },
  back() {
    const up = this.up();
    if (!up) return false;
    Sfx.play('uiBack'); this.open(up, true);
    return true;
  },
  key(code) {
    if (this.mode === 'street') return Street.key(code);
    if (code === 'Tab' && this.mode === 'town') return this.back();
    const rows = this.rows(), n = rows.length;
    if (code === 'Escape') { Options.open = true; Sfx.play('ui'); return true; }          // (2026-12-10) Escape is always Options; Shift or Backspace goes back
    if (DODGE_KEYS.has(code) || code === 'Backspace') { this.back(); return true; }
    if (!n) { if (ACT_KEYS.has(code)) this.back(); return true; }
    if (code === 'ArrowUp' || code === 'KeyW' || code === 'ArrowLeft' || code === 'KeyA') { this.sel = (this.sel + n - 1) % n; this.arm = null; Sfx.play('uiMove'); }
    else if (code === 'ArrowDown' || code === 'KeyS' || code === 'ArrowRight' || code === 'KeyD') { this.sel = (this.sel + 1) % n; this.arm = null; Sfx.play('uiMove'); }
    else if (ACT_KEYS.has(code)) { if (App.wall - this.t0 < 0.2) return true; rows[clamp(this.sel, 0, n - 1)].act(); }
    else return false;
    return true;
  },
  click(x, y, button) {
    if (this.mode === 'street') return Street.click(x, y, button);
    if (button === 2) { this.back(); return; }
    const L = this.layout(), i = L.rowAt(x, y);
    if (i < 0) { if (!this.rows().length) this.back(); return; }
    // (v0.56.0) one click takes the row (the cursor has already lit it); Break down still asks twice
    if (i !== this.sel) { this.sel = i; this.arm = null; }
    this.key('Space');
  },
  // (v0.56.0) the cursor lights the row under it, as the arrows would
  hover(x, y) {
    if (this.mode === 'street' || !this.rows().length) return;
    const L = this.layout(), i = L.rowAt(x, y);
    if (i < 0 || i === this.sel) return;
    // (v0.57.6) a long list holds still while the cursor moves over it (it scrolls only when the chosen row
    // would leave sight), so every row seen can be lit
    this.sel = i; this.arm = null; Sfx.play('uiMove');
  },

  // ---------------------------------------------------------------- drawing

  // where the rows are: a list scrolls so the chosen row stays in sight
  layout() {
    if (this.mode === 'gate') return this.gateLayout();
    const rows = this.rows(), m = this.mode, h = m === 'forge' || m === 'stall' || m === 'dest' ? 36 : m === 'gate' ? (rows.length > 4 ? 25 : 28) : m === 'town' || m === 'kit' ? 28 : 16, gap = h > 20 ? (m === 'gate' && rows.length > 4 ? 2 : m === 'town' ? 3 : 5) : 2;
    // (v0.57.6) the scroll stays where it was until the chosen row would leave sight (it used to keep the chosen row
    // in the middle, so a row lit by the cursor slid away from under it)
    const fit = Math.floor((330 - this.TOP) / (h + gap)), n = rows.length, F = this.firsts = this.firsts || {};
    let first = n > fit ? clamp(F[m] || 0, 0, n - fit) : 0;
    if (this.sel < first) first = this.sel; else if (this.sel >= first + fit) first = this.sel - fit + 1;
    first = n > fit ? clamp(first, 0, n - fit) : 0; F[m] = first;
    const yOf = i => this.TOP + (i - first) * (h + gap), X = this.LX, W = this.LW;
    return { rows, h, gap, fit, first, last: Math.min(n, first + fit), yOf, X, W,
      rowAt: (x, y) => { if (x < X || x > X + W) return -1; for (let i = first; i < Math.min(n, first + fit); i++) if (y >= yOf(i) && y < yOf(i) + h) return i; return -1; } };
  },

  // (v0.57.6) the Gate: a card per face, three to a row, centred under the title; Set out across the bottom
  gateLayout() {
    const rows = this.rows(), X = this.LX, W = this.LW, CW = 80, CH = 92, per = 3, rects = [];
    const faces = rows.filter(r => r.face).length;
    rows.forEach((r, i) => {
      if (r.go) { const gs = rows.filter(q => q.go), k = gs.indexOf(r), gw = Math.floor((W - 8 * (gs.length - 1)) / gs.length); rects.push([X + k * (gw + 8), 296, gw, 28]); return; }
      const row = Math.floor(i / per), inRow = Math.min(per, faces - row * per), col = i % per, step = CW + 8;
      rects.push([Math.round(X + W / 2 - (inRow * step - 8) / 2 + col * step), this.TOP + 2 + row * (CH + 8), CW, CH]);
    });
    const at = (x, y) => rects.findIndex(([rx, ry, rw, rh]) => x >= rx && x < rx + rw && y >= ry && y < ry + rh);
    return { rows, rects, first: 0, last: rows.length, X, W, h: 28, yOf: i => rects[i][1], rowAt: at };
  },

  drawGate(t, w, open) {
    const L = this.layout(), g = UI.g, ps = UIA.since('town.sel', this.n + ':' + this.sel);
    L.rows.forEach((r, i) => {
      const k = uiEase(open - 0.06 - i * 0.05, 0.14);
      if (k <= 0) return;
      const [x0, y0, cw, ch] = L.rects[i], on = i === this.sel;
      if (r.go) {
        const x = x0 + Math.round((1 - k) * -50) + (on ? Math.round(5 * uiBack(ps, 0.09)) : 0);
        uiRow(x, y0, cw, ch, on, w, { sweep: uiEase(ps, 0.12) });
        const two = L.rows.some(q => q.area === 2);          // (v0.66.0) one for each area
        if (r.dest) { uiText('DESTINATION', x + 10, y0 + 18, { font: 'M', color: on ? '#fff2cc' : '#ffd08a', track: 1 }); return; }          // (v0.86.1)
        uiText(two ? 'AREA ' + r.area : 'SET OUT', x + 14, y0 + 18, { font: 'M', color: on ? '#fff2cc' : '#ffd08a', track: 2 });
        // (v0.86.1) where Set out goes: the furthest act reached in that area (Destination picks another)
        const prevArea = App.area; App.area = r.area; const an = typeof actStart === 'function' ? (actStart() - 1) % 3 + 1 : 1; App.area = prevArea;
        uiText(cw > 150 ? (two ? (r.area === 2 ? 'the steppe' : 'the road') + ', act ' + an : 'begin a run, act ' + an) : 'act ' + an, x + cw - 10, y0 + 17, { color: HY.dim, align: 'right' });
        return;
      }
      // the card: a dark slab, hot along its foot when chosen, the face lifting a little
      const y = y0 + Math.round((1 - k) * 24) - (on ? Math.round(3 * uiBack(ps, 0.12)) : 0), [pw, pm] = GATE_FACE[r.face] || [r.face, 'neutral'];
      g.save(); g.globalAlpha *= k;
      uiBox(x0, y, cw, ch, on ? 'rgba(60,24,14,0.85)' : 'rgba(14,8,10,0.72)');
      if (on) { uiBox(x0, y + ch - 2, cw, 2, HY.hot[1]); uiBox(x0, y, 1, ch, HY.hot[2]); uiBox(x0 + cw - 1, y, 1, ch, HY.hot[3]); }
      uiPortrait(pw, on ? pm : 'neutral', x0 + (cw - 64) / 2, y + 5, 64, { alpha: on ? 1 : 0.82 });
      uiText(KITS[r.face].name.toUpperCase(), x0 + cw / 2, y + 79, { color: on ? '#ffffff' : HY.cream, align: 'center', track: 1 });
      uiText('LV ' + Levels.level(r.face), x0 + cw / 2, y + 88, { color: on ? HY.gold : HY.dim, align: 'center' });          // (2026-12-10: clear of the hot foot)
      g.restore();
    });
  },

  draw(t) {
    if (this.mode === 'street') return Street.drawHud(t);
    const g = UI.g, w = UIA.now(), m = this.mode, open = UIA.since('town.screen', this.n);
    uiBox(0, 0, AW, AH, 'rgba(10,5,5,0.58)');
    // (2026-12-05) inside the inn: the user's picture of the Hearth fills the screen, under the title and the
    // slab (which lets it glow through)
    // (v0.56.0) the picture shows the whole party: only once all of them have joined (the user: "the tavern shouldnt show
    // the full party until everyone has joined")
    if ((m === 'hearth' || m === 'home') && PicArt.has('scene.hearth') && autoOpen()) {
      g.save(); g.globalAlpha = clamp(open / 0.3, 0, 1); uiPic('scene.hearth', 0, 0);
      g.globalAlpha *= 0.3; uiBox(0, 0, AW, AH, '#0b0809'); g.restore();
    }
    // the title, slashed in from the left; embers at the top right
    g.save(); g.translate(-Math.round((1 - uiEase(open, 0.13)) * 90), 0);
    uiCut(0, 20, 348, 46, { cut: 'right', lean: 18, fade: 4, embers: 6 });
    uiText(m === 'kit' || m === 'pick' ? KITS[Bank.who].name.toUpperCase() : TOWN_TITLE[m], 20, 54, { font: 'M', n: 2, color: '#ffd08a', track: 3, cut: true });
    g.restore();
    const emb = Math.round(UIA.tween('town.embers', Bank.embers, 0.4, 0.05));
    uiEmber(AW - 22, 34, HY.hot[2]);
    uiText(String(emb), AW - 28, 41, { color: emb !== Bank.embers ? '#fff2cc' : HY.gold, align: 'right', edge: 'line' });
    uiText('EMBERS', AW - 28, 52, { color: HY.dim, align: 'right', edge: 'line' });
    if (m === 'store') this.drawStore(open);
    else if (m === 'hearth' || m === 'home') this.drawHearth(open);
    else { /* (with the Gate's longer list the rows would stand over their heads) */ if (m === 'gate') this.drawGate(t, w, open); else this.drawRows(t, w, open); this.drawDetail(t, w, open); }
    this.drawMsg();
    uiText(VERSION, AW - 7, AH - 7, { color: HY.body, edge: 'line', align: 'right' });
    // (2026-12-10) the key bar names what Space does on the row chosen: a lesson starts, a destination sets out; with
    // nothing in the list there is nothing to choose
    const cur = this.rows()[this.sel] || {}, none = !this.rows().length;
    const verb = none ? null : { town: 'enter', gate: cur.dest ? 'choose' : cur.go ? 'set out' : 'gear', dest: 'set out', kit: 'change', pick: 'equip', charge: 'use it', arts: 'open', art: 'take or leave', party: partyOf().includes(cur.member) ? 'send home' : 'take along', forge: 'open', stall: 'open', craft: 'craft', trade: 'trade', temper: 'temper', break: this.arm ? 'break it' : 'break down', yard: cur.course ? 'start' : 'fight' }[m];
    uiKeys(m === 'home' ? [['SPACE', 'go on']] : m === 'store' || m === 'hearth' ? [['SHIFT', 'back'], ['ESC', 'options']] : (none ? [] : [['ARROWS', 'choose']]).concat(verb ? [['SPACE', verb]] : [], this.up() ? [['SHIFT', 'back']] : [['ESC', 'options']]), 320, AH - 5);
  },

  // (v0.41.0) A weapon in its owner's hands (plan 13): they do their victory with it each time a new piece is
  // picked, then hold the pose, in a light of its rarity. Looks.over only lasts for this drawing.
  drawWeaponOn(id, cx, floor, open) {
    const G = GEAR[id]; if (!G || G.slot !== 'weapon' || !WEAPON_LOOKS[id]) return false;
    const kind = G.who || 'hero', g = UI.g, now = App.wall, k = uiEase(open - 0.1, 0.2);
    if (this.wpnId !== id) { this.wpnId = id; this.wpnT = now; }
    const S = this.wpnS = this.wpnS || {}, t = Math.max(0, now - this.wpnT - 0.05);
    Looks.over[kind] = id;
    const st = vicSprite(S[kind] = S[kind] || {}, kind, t);
    delete Looks.over[kind];
    const col = hexRGB(RARITY[G.rar].col), pulse = G.rar >= 4 ? 0.85 + 0.15 * Math.sin(now * 3) : 1;
    g.save(); g.globalAlpha = k * 0.22 * pulse;
    const rg = g.createRadialGradient(cx, floor - 44, 4, cx, floor - 44, 60);
    rg.addColorStop(0, `rgb(${col.join()})`); rg.addColorStop(1, `rgba(${col.join()},0)`);
    g.fillStyle = rg; g.fillRect(cx - 60, floor - 104, 120, 120);
    g.globalAlpha = k * 0.5; uiBox(cx - 18, floor - 2, 36, 3, '#05030a');
    g.restore();
    g.save(); g.scale(2, 2); sprDraw(g, st, Math.round(cx / 2), Math.round(floor / 2), { alpha: k }); g.restore();
    return true;
  },

  // (v0.83.0) the Gate: the chosen fighter standing in the empty foot of the panel, holding what they wear (their
  // victory pose, played once as they are picked), in a warm glow
  drawFighterOn(kind, cx, floor, open) {
    if (typeof vicSprite !== 'function') return;
    const g = UI.g, now = App.wall, k = uiEase(open - 0.1, 0.2), wp = Bank.piece(Bank.wornOf(kind).weapon);
    if (this.figKind !== kind) { this.figKind = kind; this.figT = now; }
    const S = this.figS = this.figS || {}, t = Math.max(0, now - this.figT - 0.05);
    if (wp && WEAPON_LOOKS[wp.id]) Looks.over[kind] = wp.id;
    const st = vicSprite(S[kind] = S[kind] || {}, kind, t);
    delete Looks.over[kind];
    g.save(); g.globalAlpha = k * 0.18;
    const rg = g.createRadialGradient(cx, floor - 44, 4, cx, floor - 44, 60);
    rg.addColorStop(0, '#ff9a4a'); rg.addColorStop(1, 'rgba(255,154,74,0)');
    g.fillStyle = rg; g.fillRect(cx - 60, floor - 104, 120, 120);
    g.globalAlpha = k * 0.5; uiBox(cx - 18, floor - 2, 36, 3, '#05030a');
    g.restore();
    g.save(); g.scale(2, 2); sprDraw(g, st, Math.round(cx / 2), Math.round(floor / 2), { alpha: k }); g.restore();
  },

  drawRows(t, w, open) {
    const L = this.layout(), g = UI.g, m = this.mode;
    const ps = UIA.since('town.sel', this.n + ':' + this.sel), deny = uiDeny(w - (this.denyT === undefined ? -9 : this.denyT));
    if (!L.rows.length) uiWrap(m === 'pick' ? 'Nothing to equip here yet.' : m === 'craft' ? 'No blueprints yet. They drop from monsters on the road.' : m === 'trade' ? 'No materials to trade yet.' : m === 'archive' ? 'No monsters met yet.' : 'You own no gear yet. Craft a piece first.', L.X + 10, this.TOP + 12, L.W - 20, { color: HY.faint, edge: 'line' });
    for (let i = L.first; i < L.last; i++) {
      const r = L.rows[i], k = uiEase(open - 0.06 - (i - L.first) * 0.04, 0.12);
      if (k <= 0) continue;
      const y = L.yOf(i), h = L.h, on = i === this.sel, x = L.X + Math.round((1 - k) * -50) + (on ? Math.round(5 * uiBack(ps, 0.09)) + deny : 0);
      const dim = (r.gear && !r.known) || (m === 'break' && r.piece && this.isWorn(r.piece)) || r.shut || (r.kind && !r.met) || (r.art && !artsKnown(r.who, r.art)) || (r.trade && (Bank.items[r.trade] || 0) < TRADE_N);
      uiRow(x, y, L.W, h, on, w, { sweep: uiEase(ps, 0.12), dim });
      const tx = x + 14, col = on ? '#ffffff' : HY.body;
      if (r.place) {
        uiText(r.place.name.toUpperCase(), tx, y + 11, { color: r.shut ? HY.dim : on ? '#ffffff' : HY.cream, track: 1 });
        uiText(r.shut ? 'closed: no one runs it yet' : r.place.text, tx, y + 22, { color: r.shut ? HY.faint : on ? HY.body : HY.dim });
      } else if (r.trade) {
        // a part, how many are at home, and whether three can be traded
        const I = ITEMS[r.trade], have = Bank.items[r.trade] || 0;
        uiGems(tx + (I.rar - 1) * 5, y + 5, I.rar);
        uiText(I.name, tx + I.rar * 5 + 4, y + 11, { color: on ? '#ffffff' : RARITY[I.rar].col });
        uiText(have + ' / ' + TRADE_N, x + L.W - 10, y + 11, { color: have >= TRADE_N ? HY.gold : HY.faint, align: 'right' });
      } else if (r.course) {
        // (v0.20.1) a lesson: learned, or its reward still to be had
        uiText(r.label, tx, y + 11, { color: on ? '#ffffff' : HY.body });
        if (r.tag) uiText(r.tag === 'learned' ? 'learned' : 'reward', x + L.W - 10, y + 11, { color: r.tag === 'learned' ? HY.faint : HY.gold, align: 'right' });
      } else if (r.kind) {
        uiText(r.met ? KITS[r.kind].name : '? ? ?', tx, y + 11, { color: !r.met ? HY.faint : on ? '#ffffff' : HY.cream });
        uiText(r.met ? (ELITE_KIND[r.kind] ? 'elite  ·  ' : '') + 'felled ' + r.met.felled : 'not met', x + L.W - 10, y + 11, { color: r.met ? HY.dim : HY.faint, align: 'right' });
      } else if (r.text) {
        uiText(r.label.toUpperCase(), tx, y + 14, { color: on ? '#ffffff' : HY.cream, track: 1 });
        if (r.label === 'Craft' && Fresh.keys().some(k => k.startsWith('print.') && Fresh.is(k) && (GEAR[k.slice(6)].slot === 'charm') === (m === 'stall'))) Fresh.draw(x + L.W - 10, y + 14);          // (v0.86.0)
        uiText(r.text, tx, y + 28, { color: on ? HY.body : HY.dim });
      } else if (r.slot) {
        // a slot at the Gate: what it is, and what is in it
        uiText((r.slot === 'weapon' ? WEAPON_NAME[Bank.who] : SLOT_NAME[r.slot]).toUpperCase(), tx, y + 11, { color: HY.hot[2], track: 1 });
        if (r.piece) this.pieceName(r.piece.id, r.piece.lv, tx, y + 23, on);
        else uiText('nothing', tx, y + 23, { color: HY.faint });
        const have = this.owned(r.slot).filter(p => fitsWho(GEAR[p.id], Bank.who)).length;
        uiText(have ? have + ' owned' : 'none owned', x + L.W - 10, y + 11, { color: HY.dim, align: 'right' });
      } else if (r.artsRow) {
        uiText('SKILLS', tx, y + 11, { color: HY.hot[2], track: 1 });
        uiText('skills and ultimates equipped', tx, y + 23, { color: on ? '#ffffff' : HY.cream });
        if (Fresh.any('art.')) Fresh.draw(x + L.W - 10, y + 11);          // (v0.86.0) a skill learned since the last look
      } else if (r.chargeRow) {
        uiText('ULTIMATE CHARGE', tx, y + 11, { color: HY.hot[2], track: 1 });
        uiText(OD_MODES[odModeOf(Bank.who)].name, x + this.LW - 10, y + 11, { color: on ? '#ffffff' : '#ffd08a', align: 'right' });
      } else if (r.odMode) {
        const use = odModeOf(Bank.who) === r.odMode;
        uiText(OD_MODES[r.odMode].name, tx, y + 11, { color: use ? '#ffd08a' : on ? '#ffffff' : HY.body });
        uiText(use ? 'IN USE' : '', x + this.LW - 10, y + 11, { color: HY.gold, align: 'right' });
      } else if (r.art) {
        const L = artsOf(r.who), A = ARTS[r.who], isUlt = A.ults.includes(r.art), has = isUlt ? L.ult === r.art : L.skills.includes(r.art), locked = !artsKnown(r.who, r.art);
        uiText(locked ? '? ? ?' : MOVES[r.art].name, tx, y + 11, { color: locked ? HY.faint : has ? (isUlt ? '#ffd08a' : '#ffffff') : HY.dim });
        const st = locked ? Levels.waits(r.who, r.art) : has ? (isUlt ? 'ULTIMATE EQUIPPED' : 'EQUIPPED') : isUlt ? 'ultimate unequipped' : 'unequipped';
        uiText(st, x + this.LW - 10, y + 11, { color: locked ? HY.dim : has ? HY.gold : HY.faint, align: 'right' });
        // (v0.86.0) learned since the last look: NEW until the list is left
        if (!locked) { const fk = 'art.' + r.who + '.' + r.art; if (Fresh.is(fk)) Fresh.draw(x + this.LW - 18 - uiTextW(st), y + 11); if (on) Fresh.look(fk); }
      } else if (r.go) {
        uiText('SET OUT', tx, y + 18, { font: 'M', color: on ? '#fff2cc' : '#ffd08a', track: 2 });
        uiText('begin a run', x + L.W - 10, y + 17, { color: HY.dim, align: 'right' });
      } else if (r.gear) {
        const G = GEAR[r.gear], own = Bank.gear.filter(p => p.id === r.gear).length;
        if (r.known) {
          this.pieceName(r.gear, 0, tx, y + 11, on);
          const can = !Forge.short(G.needs, G.embers);
          // (v0.83.0) who it is for, a weapon's wielder (anyone can wear armor and charms), before what is owned
          const tag = own ? 'own ' + own : can ? 'can make' : '', fw = G.slot === 'weapon' ? KITS[G.who || 'hero'].name : '';
          uiText(tag, x + L.W - 10, y + 11, { color: own ? HY.dim : HY.gold, align: 'right' });
          if (fw) uiText(fw, x + L.W - 10 - (tag ? uiTextW(tag) + 10 : 0), y + 11, { color: HY.faint, align: 'right' });
          // (v0.86.0) a blueprint brought home since the last look
          if (!G.known) { const fk = 'print.' + r.gear; if (Fresh.is(fk)) Fresh.draw(x + L.W - 10 - (tag ? uiTextW(tag) + 10 : 0) - (fw ? uiTextW(fw) + 10 : 0), y + 11); if (on) Fresh.look(fk); }
        }
      } else if (r.piece) {
        const p = r.piece, worn = this.isWorn(p);
        this.pieceName(p.id, p.lv, tx, y + 11, on);
        const tag = m === 'break' && this.arm === p.uid ? 'press again' : worn ? 'equipped' : m === 'temper' && p.lv >= TEMPER_MAX ? 'finished' : '';
        if (tag) uiText(tag, x + L.W - 10, y + 11, { color: tag === 'press again' ? '#fff2cc' : HY.dim, align: 'right' });
      } else {
        uiText(r.label, tx, y + 11, { color: col });
      }
    }
    // more above or below
    if (L.first > 0) uiText('more', L.X + L.W - 10, this.TOP - 4, { color: HY.dim, align: 'right', edge: 'line' });
    if (L.last < L.rows.length) uiText('more', L.X + L.W - 10, L.yOf(L.last) + 7, { color: HY.dim, align: 'right', edge: 'line' });
  },

  // a piece's name with its rarity's gems, at a baseline
  pieceName(id, lv, x, y, on) {
    const G = GEAR[id];
    uiGems(x + (G.rar - 1) * 5, y - 6, G.rar);
    return uiText(G.name + (lv ? ' +' + lv : ''), x + G.rar * 5 + 4, y, { color: on ? '#ffffff' : RARITY[G.rar].col });
  },

  // A piece in full: name, kind, stats, effect. next: also what the next temper step gives. Returns
  // the y under it.
  drawPiece(id, lv, x, y, w, o = {}) {
    const G = GEAR[id], S = gearStat(G, lv), N = o.next && lv < TEMPER_MAX ? gearStat(G, lv + 1) : null;
    this.pieceName(id, lv, x, y, false);
    uiText((G.relic ? 'RELIC  ·  ' : '') + RARITY[G.rar].name.toUpperCase() + ' ' + slotName(G).toUpperCase() + (G.who ? '  ·  ' + KITS[G.who].name.toUpperCase() : ''), x, y + 12, { color: HY.dim, track: 1 });
    y += 27;
    for (const k in S) {
      uiText(statText(k, S[k]), x, y, { color: HY.cream });
      if (N && N[k] !== S[k]) uiText('>  +' + N[k] + (k === 'crit' || k === 'cdmg' ? '%' : ''), x + 86, y, { color: HY.gold });
      y += 11;
    }
    y += 3;
    const text = gearText(G, lv);
    if (text) y = uiWrap(text, x, y, w, { color: HY.gold });
    else { uiText('No special effect.', x, y, { color: HY.faint }); y += 11; }
    // what +5 will do to the effect, while tempering toward it
    if (o.next && lv < TEMPER_MAX && G.text5) { y += 2; uiText('AT +' + TEMPER_MAX, x, y, { color: HY.hot[2], track: 1 }); y = uiWrap(G.text5, x, y + 11, w, { color: HY.dim }); }
    return y;
  },

  // a cost: materials as have / need, then embers; what is short is red (red only ever means "can't")
  drawCost(needs, embers, x, y, w, title) {
    uiText(title, x, y, { color: HY.hot[2], track: 1 }); y += 12;
    for (const [id, n] of needs) {
      const I = ITEMS[id], have = Bank.items[id] || 0;
      uiGems(x + (I.rar - 1) * 5, y - 6, I.rar);
      // (v0.83.0) the recipe names what it needs, even before one is found (faint until then): no "? ? ?" rows
      uiText(I.name, x + I.rar * 5 + 4, y, { color: itemHad(id) ? RARITY[I.rar].col : HY.faint });
      uiText(have + ' / ' + n, x + w, y, { color: have < n ? '#e8503a' : HY.cream, align: 'right' });
      y += 11;
    }
    uiText('Embers', x, y, { color: HY.body });
    // (v0.83.0) the price, then what is at home in brackets ("300 / 25" read backwards)
    const hv = `  (have ${Bank.embers})`;
    uiText(hv, x + w, y, { color: HY.dim, align: 'right' });
    uiText(String(embers), x + w - uiTextW(hv), y, { color: Bank.embers < embers ? '#e8503a' : HY.cream, align: 'right' });
    return y + 11;
  },

  // The hero's health and stats in two columns. alt: with another set of pieces on; where it differs the
  // row reads "30 > 44", gold when it rises.
  // (v0.41.0) a fighter's level, and how far to the next
  drawLevel(kind, x, y, w) {
    const R = Levels.rec(kind), need = lvNeed(R.lv), max = R.lv >= LV_MAX;
    uiText('LEVEL ' + R.lv, x, y, { color: HY.cream, track: 1 });
    uiText(max ? 'highest level' : R.xp + ' / ' + need + ' to the next', x + w, y, { color: HY.dim, align: 'right' });
    uiBox(x, y + 4, w, 2, '#2a1a14'); if (!max) uiBox(x, y + 4, Math.round(w * R.xp / need), 2, HY.hot[1]);
    // (v0.59.0) what they grow best in, so the bonus can be aimed (their three likeliest stats)
    const G = LV_GROWTH[kind]; if (G) uiText('Grows best in: ' + Object.keys(G).sort((a, b) => G[b] - G[a]).slice(0, 3).map(k => STAT_NAME[k]).join(', '), x, y + 15, { color: HY.dim });
    return y + (G ? 25 : 14);
  },

  drawHero(x, y, cur, alt) {          // (v0.86.1: GEAR_UP / GEAR_DOWN mark what a piece would change)
    const val = (H, k) => (k === 'hp' ? H.hp : H.st[k]), fmt = (k, v) => (k === 'cdmg' ? 'x' + (CRIT_BASE + v / 100).toFixed(2) : v + (k === 'crit' ? '%' : ''));
    const base = heroWith([]);
    ['hp', 'str', 'mag', 'def', 'res', 'spd', 'crit', 'cdmg'].forEach((k, i) => {
      const cx = x + (i % 2) * 150, cy = y + Math.floor(i / 2) * 11, a = val(cur, k), b = alt ? val(alt, k) : a;
      uiText(STAT_NAME[k], cx, cy, { color: HY.dim });
      // (v0.86.1) the user: a before/after when gear is put on or swapped, "green for + in a stat, red for -"
      if (b !== a) {
        const d = b - a, dt = (d > 0 ? '+' : '-') + (k === 'cdmg' ? (Math.abs(d) / 100).toFixed(2) : Math.abs(d) + (k === 'crit' ? '%' : '')), col = d > 0 ? GEAR_UP : GEAR_DOWN;
        const dw = uiText(dt, cx + 136, cy, { color: col, align: 'right', edge: 'line' });
        uiText(fmt(k, a) + ' > ' + fmt(k, b), cx + 136 - dw - 5, cy, { color: col, align: 'right' });
      }
      else uiText(fmt(k, a), cx + 136, cy, { color: a > val(base, k) ? HY.gold : HY.cream, align: 'right' });
    });
    return y + 44;
  },

  drawDetail(t, w, open) {
    const g = UI.g, m = this.mode, rows = this.rows(), r = rows[clamp(this.sel, 0, rows.length - 1)], X = this.DX, W = this.DW, x = X + 26, tw = W - 44;
    g.save(); g.translate(Math.round((1 - uiEase(open, 0.14)) * 70), 0);
    uiCut(X, 76, W, 258, { cut: 'left', lean: 16, fade: 4, embers: 3 });
    // a piece just forged or tempered: the slab's edge flares for a moment
    const fl = this.flash ? w - this.flash.t0 : 9;
    if (fl >= 0 && fl < 0.3 && uiMotion()) for (let j = 0; j < 258; j += 2) uiBox(X + Math.round(16 * (1 - j / 258)) - 2 - Math.round(fl * 30), 76 + j, 3 + Math.round(fl * 30), 1, fl < 0.1 ? '#ffffff' : HY.hot[1]);
    let y = 96;
    const worn = wornNow(), H = fighterWith(Bank.who, worn);
    const head = s => { uiText(s, x, y, { color: HY.hot[2], track: 2 }); y += 13; };
    const line = () => { uiBox(x, y - 4, tw, 1, HY.hot[4]); y += 9; };
    if (m === 'town') {
      const P = r && r.place;
      if (P && r.shut) { head(P.name.toUpperCase()); y = uiWrap(TOWN_WAITS[P.id] + '.', x, y, tw, { color: HY.body }) + 8; line(); }
      head('AT HOME');
      const mats = itemCount(Bank.items), prints = Object.keys(GEAR).filter(id => !GEAR[id].relic && !GEAR[id].base), known = prints.filter(id => Bank.knows(id)).length;
      [['Embers', Bank.embers], ['Materials', mats], ['Gear', Bank.gear.length], ['Blueprints', known + ' of ' + prints.length], ['Runs', Bank.runs], ['Areas cleared', Bank.wins]].forEach(([a, b]) => {
        uiText(a, x, y, { color: HY.body }); uiText(String(b), x + 150, y, { color: HY.cream, align: 'right' }); y += 11;
      });
      y += 6; line(); head('EQUIPPED');
      for (const s of SLOTS) {
        const p = Bank.wornPiece(s);
        uiText(SLOT_NAME[s], x, y, { color: HY.dim });
        if (p) this.pieceName(p.id, p.lv, x + 46, y, false); else uiText('nothing', x + 46, y, { color: HY.faint });
        y += 12;
      }
      y += 5; line(); head('THE HERO');
      this.drawHero(x, y, H);
    } else if (m === 'gate' && r && r.face) {
      // (v0.57.6) a face picked out: their level and stats, and what they wear
      const kind = r.face;
      head(KITS[kind].name.toUpperCase());
      y = this.drawLevel(kind, x, y, tw) + 2;
      y = this.drawHero(x, y, fighterWith(kind, wornNowOf(kind))) + 6; line();
      for (const s of SLOTS) {
        const p = Bank.piece(Bank.wornOf(kind)[s]);
        uiText((s === 'weapon' ? WEAPON_NAME[kind] : SLOT_NAME[s]).toUpperCase(), x, y, { color: HY.hot[2], track: 1 });
        if (p) this.pieceName(p.id, p.lv, x + 70, y, false); else uiText('nothing', x + 70, y, { color: HY.faint });
        y += 13;
      }
      this.drawFighterOn(kind, x + tw - 56, 312, open);
      uiWrap('Space or click: change gear and arts.', x, 318, tw - 110, { color: HY.dim });
    } else if (m === 'gate') {
      // Set out: what everyone's gear does on the run
      head('SPECIAL EFFECTS');
      const fx = [];
      for (const kind of ['hero'].concat(partyOf())) for (const q of wornNowOf(kind)) { const s = gearText(GEAR[q.id], q.lv); if (s) fx.push(KITS[kind].name + ': ' + s); }
      if (!fx.length) uiWrap('None. Only rare gear and better has one.', x, y, tw, { color: HY.faint });
      for (const s of fx) { if (y > 296) break; y = uiWrap(s, x, y, tw, { color: HY.gold }) + 2; }
      uiWrap('Equipped gear stays as it is for the whole run.', x, 318, tw, { color: HY.dim });
    } else if (m === 'dest' && r && r.dest && this.drawDest) {
      this.drawDest(r.dest, x, y, tw, open);          // (2026-12-10) the act's foes and their drops (js/destfoes.js)
    } else if (m === 'kit' || m === 'pick') {
      // the hero as he would set out; while choosing a piece, what wearing it would change
      let alt = null;
      if (m === 'pick' && r) { const set = SLOTS.map(s => (s === this.slot ? (r.piece || null) : Bank.wornPiece(s))).filter(Boolean).map(p => ({ id: p.id, lv: p.lv })); alt = fighterWith(Bank.who, set); }
      head(alt ? 'BEFORE > AFTER' : 'THE ' + KITS[Bank.who].name.toUpperCase());
      // (v0.86.1) what it takes the place of
      if (alt) { const was = Bank.wornPiece(this.slot), same = was && r.piece && was.uid === r.piece.uid; uiText(same ? 'Equipped now' : was ? 'Replaces ' + gearName(was) : 'Nothing equipped here now', x, y, { color: HY.dim }); y += 12; }
      if (!alt) y = this.drawLevel(Bank.who, x, y, tw) + 2;
      y = this.drawHero(x, y, H, alt) + 6; line();
      const p = m === 'pick' ? r && r.piece : r && r.slot ? r.piece : null;
      if (p) { const on = m === 'pick' && this.drawWeaponOn(p.id, X + W - 58, y + 104, open); this.drawPiece(p.id, p.lv, x, y + 2, on ? tw - 104 : tw); }
      else if (r && r.chargeRow) {
        const md = odModeOf(Bank.who);
        head('ULTIMATE CHARGE');
        y = uiWrap('Their ultimate costs no Focus. It has its own ring by their HP bar, and it is ready when the ring is full. The ring keeps its charge from fight to fight on a run.', x, y, tw, { color: HY.body }) + 6;
        uiText(OD_MODES[md].name.toUpperCase(), x, y, { color: '#ffd08a', track: 1 }); y += 12;
        y = uiWrap(OD_MODES[md].short, x, y, tw, { color: HY.gold }) + 6;
        uiWrap('More ways to fill it are learned by fighting.', x, y, tw, { color: HY.dim });
      }
      else if (r && r.artsRow) {
        const A = artsOf(Bank.who);
        head('EQUIPPED');
        for (const id of A.skills.concat([A.ult])) { uiText(MOVES[id].name, x, y, { color: id === A.ult ? '#ffd08a' : HY.body }); y += 11; }
      } else uiWrap(m === 'pick' ? 'Equip nothing in this slot.' : 'Nothing equipped. Space: choose a piece.', x, y + 2, tw, { color: HY.faint });
    } else if (m === 'charge') {
      // (v0.62.0) a way to fill the ultimate's gauge: what fills it
      if (r && r.odMode) {
        head(OD_MODES[r.odMode].name.toUpperCase());
        y = uiWrap(OD_MODES[r.odMode].short, x, y, tw, { color: HY.body }) + 8;
        uiWrap(odModeOf(Bank.who) === r.odMode ? 'This is the one in use.' : 'Space: fill the ultimate this way instead.', x, y, tw, { color: HY.dim });
      }
      uiWrap('More ways to fill it are learned by fighting.', x, 318, tw, { color: HY.dim });
    } else if (m === 'art') {
      // a move: what it is, what it costs, what it does
      const M = r && r.art ? MOVES[r.art] : null;
      if (M && !artsKnown(r.who, r.art)) {
        head('NOT LEARNED YET');
        const R = LEARN[r.who][r.art];
        y = uiWrap(R.lv ? KITS[r.who].name + ' learns it at level ' + R.lv + '. Now level ' + Levels.level(r.who) + '.' : (R.story === 'beatShell' && !metKind('shellbeast') ? 'Learned later, on the road' : R.says || 'Later') + '.', x, y, tw, { color: HY.body }) + 6;
        uiWrap('What it does stays hidden until then.', x, y, tw, { color: HY.dim });
      } else if (M) {
        const A = ARTS[r.who], L = artsOf(r.who);
        head(M.name.toUpperCase());
        uiText(M.ult ? 'ultimate' : M.cost + ' focus', x + tw, y - 13, { color: HY.dim, align: 'right' });
        y = uiWrap(M.hint || '', x, y, tw, { color: HY.body }) + 4;
        if (M.note) y = uiWrap(M.note, x, y, tw, { color: HY.gold }) + 4;
        y += 4; line();
        y = uiWrap(KITS[r.who].name + ' has ' + L.skills.length + ' of ' + A.max + ' skills and one ultimate equipped.', x, y, tw, { color: HY.dim });
        uiWrap('Space: equip or unequip. It stays that way for the whole run.', x, 318, tw, { color: HY.dim });
      }
    } else if (m === 'forge') {
      head('THE SMITH');
      y = uiWrap('A recipe is a blueprint, materials and embers. What comes out is always the same: the luck is in finding the materials, never in the forge.', x, y, tw, { color: HY.body }) + 6;
      y = uiWrap('He knows the common pieces. Every other blueprint has to be found on a run and brought home.', x, y, tw, { color: HY.dim }) + 4;
      y = uiWrap(townOpen('stall') ? 'Swords and armor are made here. Charms are made at the stall by the Gate.' : 'Until the charm-maker comes, he makes charms too.', x, y, tw, { color: HY.dim }) + 8;
      line(); head('AT HOME');
      const B = itemList(Bank.items);
      if (B.length) uiItems(B.slice(0, 16), x, y, { w: tw, cols: 2 }); else uiWrap('No materials yet. Monsters drop them. Clear the area, or go home with H on the map, to bring them all back. If you fall, you keep the common materials and one more item.', x, y, tw, { color: HY.faint });
    } else if (m === 'stall') {
      head('THE CHARM-MAKER');
      y = uiWrap('Charms fit anyone. They are made here from a blueprint, materials and embers, as at the Forge. Tempering and breaking down are still the smith\'s work.', x, y, tw, { color: HY.body }) + 6;
      y = uiWrap(TRADE_N + ' materials of one monster can be traded for one of its next grade: common for rare, rare for epic. Nothing trades into the rarest materials.', x, y, tw, { color: HY.dim }) + 8;
      line(); head('AT HOME');
      const B = itemList(Bank.items);
      if (B.length) uiItems(B.slice(0, 16), x, y, { w: tw, cols: 2 }); else uiWrap('No materials yet.', x, y, tw, { color: HY.faint });
    } else if (m === 'trade' && r) {
      const A = ITEMS[r.trade], Z = ITEMS[r.to], have = Bank.items[r.trade] || 0, item = (I, yy) => { uiGems(x + (I.rar - 1) * 5, yy - 6, I.rar); uiText(I.name, x + I.rar * 5 + 4, yy, { color: RARITY[I.rar].col }); };
      head('GIVE ' + TRADE_N);
      item(A, y); uiText(have + ' / ' + TRADE_N, x + tw, y, { color: have < TRADE_N ? '#e8503a' : HY.cream, align: 'right' }); y += 18;
      head('GET 1');
      item(Z, y); uiText('have ' + (Bank.items[r.to] || 0), x + tw, y, { color: HY.dim, align: 'right' }); y += 18;
      line();
      y = uiWrap('Both come from the ' + KITS[A.from].name + '. A trade costs no embers and cannot be undone.', x, y, tw, { color: HY.body }) + 8;
      // the pieces that ask for what he would get
      const uses = Object.keys(GEAR).filter(id => Bank.knows(id) && (GEAR[id].needs || []).some(n => n[0] === r.to));
      if (uses.length) { head('USED IN'); for (const id of uses.slice(0, 8)) { this.pieceName(id, 0, x, y, false); y += 11; } }
    } else if (m === 'archive' && r) {
      const K = KITS[r.kind], S = Object.assign({}, STATS0, K.stats), D = DROPS_OF[r.kind];
      if (!r.met) {
        head('? ? ?');
        uiWrap('Not met yet. A page is written the first time he fights it.', x, y, tw, { color: HY.faint });
      } else {
        // (v0.25.0) the tally sits beside the name: a boss's page needs the foot of the panel for its drops
        uiText('met ' + r.met.met + '  ·  felled ' + r.met.felled, x + tw, y, { color: HY.dim, align: 'right' });
        head(K.name.toUpperCase() + (ELITE_KIND[r.kind] ? '  ·  ELITE' : ''));
        [['HP', K.hp], ['STR', S.str], ['DEF', S.def], ['RES', S.res], ['SPD', S.spd], ['Stagger', K.stagger]].forEach(([a, b], i) => {
          const cx = x + (i % 2) * 150, cy = y + Math.floor(i / 2) * 11;
          uiText(a, cx, cy, { color: HY.dim }); uiText(String(b), cx + 136, cy, { color: HY.cream, align: 'right' });
        });
        y += 39;
        // (v0.25.0) plates: how many, what each takes off a blow, and what breaks them
        if (K.plates) { uiText('Plates', x, y, { color: HY.dim }); uiText(K.plates.n + ', ' + K.plates.each + ' Plate each', x + 136, y, { color: HY.cream, align: 'right' }); uiText('broken by Sunder', x + tw, y, { color: HY.dim, align: 'right' }); y += 11; }
        // (v0.25.0, plan 04 section 8) its elements: what the party has found by trying them (Bank.aff, from
        // the engine's notes); an element never tried on it stays unknown
        line(); head('ITS ELEMENTS');
        ARCHIVE_ELS.forEach(([el, name, col], i) => {
          const k = Bank.affOf(r.kind, el), cx = x + (i % 3) * Math.floor(tw / 3), cy = y + Math.floor(i / 3) * 11;
          uiBox(cx, cy - 6, 3, 6, k ? col : HY.faint);
          uiText(name, cx + 6, cy, { color: k ? HY.cream : HY.faint });
          uiText(k === 'weak' ? 'weak' : k === 'resist' ? 'resists' : k ? 'plain' : '?', cx + Math.floor(tw / 3) - 8, cy, { color: k === 'weak' ? '#ff9a6a' : k === 'resist' ? '#9a98ae' : HY.dim, align: 'right' });
        });
        y += 25; line(); head('ITS MOVES');
        // (two columns once it has more than five: a boss has many)
        const two = K.moves.length > 5, half = Math.ceil(K.moves.length / 2), cw = two ? Math.floor(tw / 2) - 6 : tw;
        K.moves.forEach((id, i) => {
          const n = MOVES[id].blows.length, cx = x + (two && i >= half ? cw + 12 : 0), cy = y + (two ? (i >= half ? i - half : i) : i) * 11;
          uiText(MOVES[id].name, cx, cy, { color: HY.cream }); uiText(n ? n + (n > 1 ? ' blows' : ' blow') : 'no blow', cx + cw, cy, { color: HY.dim, align: 'right' });
        });
        y += (two ? half : K.moves.length) * 11 + 3;
        // (v0.44.0) the lore the archer can learn from it: its name once she has it, "? ? ?" until then
        const LO = typeof LORE !== 'undefined' && LORE[r.kind];
        if (LO && ((Bank.lore || {}).archer || []).includes(LO.move)) {
          const has = ((Bank.lore || {}).archer || []).includes(LO.move);
          uiText('Archer lore', x, y, { color: HY.dim });
          uiText(has ? MOVES[LO.move].name + '  (watched: ' + MOVES[LO.from].name + ')' : '? ? ?', x + tw, y, { color: has ? '#b8f08a' : HY.faint, align: 'right' });
          y += 12;
        }
        line(); head('IT DROPS');
        if (!D.some(id => r.met.drops[id])) { uiText('Nothing yet.', x, y, { color: HY.faint }); y += 11; }
        for (const id of D.filter(id => r.met.drops[id])) {
          const I = ITEMS[id], seen = r.met.drops[id];
          uiGems(x + (I.rar - 1) * 5, y - 6, I.rar);
          uiText(seen ? I.name : '? ? ?', x + I.rar * 5 + 4, y, { color: seen ? RARITY[I.rar].col : HY.faint });
          uiText(seen ? 'have ' + (Bank.items[id] || 0) : 'not seen', x + tw, y, { color: seen ? HY.dim : HY.faint, align: 'right' });
          y += 11;
        }
      }
    } else if (m === 'craft' && r) {
      const G = GEAR[r.gear];
      if (r.known) {
        const on = this.drawWeaponOn(r.gear, X + W - 58, y + 92, open);
        y = Math.max(this.drawPiece(r.gear, 0, x, y, on ? tw - 104 : tw) + 8, on ? y + 104 : 0); line();
        this.drawCost(G.needs, G.embers, x, y, tw, 'NEEDS');
      } else {
        uiGems(x + (G.rar - 1) * 5, y - 6, G.rar);
        uiText('? ? ?', x + G.rar * 5 + 4, y, { color: HY.faint });
        uiText(RARITY[G.rar].name.toUpperCase() + ' ' + slotName(G).toUpperCase(), x, y + 12, { color: HY.dim, track: 1 });
        y = uiWrap((this.from === 'stall' ? 'The charm-maker' : 'The smith') + ' has no blueprint for this piece.', x, y + 30, tw, { color: HY.body }) + 4;
        uiWrap(PRINT_FROM[G.rar] || '', x, y, tw, { color: HY.dim });
      }
    } else if (m === 'temper' && r) {
      const p = r.piece, G = GEAR[p.id];
      const on = this.drawWeaponOn(p.id, X + W - 58, y + 92, open);
      y = Math.max(this.drawPiece(p.id, p.lv, x, y, on ? tw - 104 : tw, { next: true }) + 8, on ? y + 104 : 0); line();
      if (p.lv >= TEMPER_MAX) uiText('Tempered as far as it goes.', x, y, { color: HY.dim });
      else { const C = temperCost(G, p.lv); this.drawCost(C.needs, C.embers, x, y, tw, 'TO +' + (p.lv + 1)); }
    } else if (m === 'break' && r) {
      const p = r.piece, G = GEAR[p.id], on = this.drawWeaponOn(p.id, X + W - 58, y + 92, open);
      y = Math.max(this.drawPiece(p.id, p.lv, x, y, on ? tw - 104 : tw) + 8, on ? y + 104 : 0); line();
      head('RETURNS');
      uiItems(breakYield(G), x, y, { w: tw, cols: 1 });
      uiWrap(this.isWorn(p) ? 'It is equipped. Unequip it at the Gate first.' : p.lv ? 'The tempering is lost with it.' : 'Half its materials. The embers are spent.', x, 318, tw, { color: HY.dim });
    } else if (m === 'yard' && r && r.course) {
      // (v0.20.0) the master's lessons; (v0.20.1) in courses, each but the first with a reward the first time
      const c = r.course, R = c.reward, learned = courseLearned(c) || (c.required && Bank.story.tutorial);
      head(c.name.toUpperCase());
      y = uiWrap(c.teaches + ' The sparring master teaches it against the golem, one thing at a time.', x, y, tw, { color: HY.body }) + 6;
      line();
      if (R) {
        head(learned ? 'REWARD (GIVEN)' : 'REWARD, THE FIRST TIME');
        y = uiWrap('Pass every lesson in it. A lesson skipped after three misses does not count.', x, y, tw, { color: HY.dim }) + 4;
        uiText(R.embers + ' embers', x, y, { color: learned ? HY.dim : HY.hot[2] }); y += 12;
        uiItems(Object.entries(R.items || {}), x, y, { w: tw, cols: 1 });
      } else uiWrap(learned ? 'Learned.' : 'No reward: this is the first lesson.', x, y, tw, { color: HY.dim });
    } else if (m === 'yard' && r) {
      const def = FIGHTS[r.fight], kinds = [];
      for (const e of def.enemies) if (!kinds.includes(e.kind)) kinds.push(e.kind);
      head(def.name.toUpperCase());
      for (const k of kinds) {
        const K = KITS[k];
        uiText(K.name, x, y, { color: HY.cream }); uiText(K.hp + ' HP', x + tw, y, { color: HY.dim, align: 'right' }); y += 11;
        y = uiWrap(K.moves.map(id => MOVES[id].name).join('  ·  '), x + 8, y, tw - 8, { color: HY.dim }) + 4;
      }
      y += 4; line();
      uiWrap((FIGHTS[r.fight].with ? 'Practice with the ' + FIGHTS[r.fight].with + ' at your side. ' + ROSTER_ROLE[FIGHTS[r.fight].with] + ' No gear.' : 'Practice: he fights as he is, without his gear.') + ' Nothing is won or lost. P shows the timing ring, R starts the fight again, T comes back to town.', x, y, tw, { color: HY.body });
    }
    g.restore();
  },

  // The Hearth, and the homecoming: the fire's lines on one slab. At the Hearth, every line heard so far
  // and the road's tally; coming home, the new lines and what is new in town, dealt in one at a time.
  drawHearth(open) {
    const g = UI.g, X = 18, W = 604, home = this.mode === 'home', x = X + 30, tw = W - 64;
    g.save(); g.translate(0, Math.round((1 - uiEase(open, 0.14)) * 30));
    uiCut(X, 76, W, 258, { cut: 'left', lean: 16, fade: 4, embers: 5, a: 0.82 });
    let y = 98;
    let lines = home ? this.news.lines : HEARTH_LINES.filter(L => Bank.told[L.id]);
    uiText('BY THE FIRE', x, y, { color: HY.hot[2], track: 2 }); y += 16;
    if (!lines.length) y = uiWrap(home ? 'The fire is burning. Nothing is said tonight.' : 'The fire is lit. No one is here yet. Come back after a run: news from town is told here.', x, y, tw, { color: HY.faint }) + 6;
    // (2026-12-05) each line has the face of the one it is about beside it (js/portraits.js): 64 pixels
    // coming home, 32 in the Hearth's list. The party stands left of the line, keepers right of it.
    const P = home ? 64 : 32, gap = P + 10;
    const rowH = L => {
      const n = uiWrapLines(L.text, L.who ? tw - gap : tw - 10).length * 11;
      return L.who ? Math.max(P, n + (home ? 12 : 2)) + (home ? 8 : 3) : n + 6;
    };
    if (!home) {   // the newest lines that fit above the tally; the oldest drop off the top
      let room = 292 - y, k = lines.length;
      while (k > 0 && room - rowH(lines[k - 1]) >= 0) room -= rowH(lines[--k]);
      lines = lines.slice(k);
    }
    lines.forEach((L, i) => {
      const k = home ? clamp((open - 0.2 - i * 0.5) / 0.3, 0, 1) : 1, h = rowH(L);
      if (k <= 0) return;
      const color = home || i === lines.length - 1 ? HY.cream : HY.body;
      g.save(); g.globalAlpha = k;
      if (L.who && TalkFaces.has(L.who)) {
        const top = y - 8, right = TalkFaces.face(L.who) < 0, slide = Math.round((1 - k) * 8) * (right ? 1 : -1);
        uiPortrait(L.who, L.mood, (right ? x + tw - P : x) + slide, top, P);
        uiWrap(L.text, right ? x : x + gap, y + (home ? 10 : 1), tw - gap, { color });
      } else {
        uiBox(x, y - 7, 2, 2, HY.hot[1]);
        uiWrap(L.text, x + 10, y, tw - 10, { color });
      }
      g.restore();
      y += h;
    });
    if (home) {
      const N = this.news.news, t0 = 0.3 + lines.length * 0.5;
      if (N.length) {
        y += 4; uiBox(x, y - 4, tw, 1, HY.hot[4]); y += 10;
        uiText('NEW IN TOWN', x, y, { color: HY.hot[2], track: 2 }); y += 15;
        N.forEach((n, i) => {
          const q = open - t0 - i * 0.14;
          if (q <= 0 || y > 318) return;
          const fresh = q < 0.12;
          if (n.gear) { const tx = this.pieceName(n.gear, 0, x, y, fresh); uiText(n.text, x + tw, y, { color: HY.dim, align: 'right' }); }
          else uiText(n.text, x, y, { color: fresh ? '#ffffff' : n.open ? '#ffd08a' : HY.cream });
          y += 12;
        });
      }
    } else {
      const met = BOOK_KINDS.filter(k => Bank.seen[k] && Bank.seen[k].met).length, open8 = PLACES.filter(P => townOpen(P.id)).length;
      uiBox(x, 300, tw, 1, HY.hot[4]);
      uiText('THE ROAD SO FAR', x, 314, { color: HY.hot[2], track: 2 });
      uiText(`Runs ${Bank.runs}  ·  areas cleared ${Bank.wins}  ·  falls ${Bank.runs - Bank.wins}  ·  elites felled ${Bank.elites}  ·  monsters met ${met} of ${BOOK_KINDS.length}  ·  doors open ${open8} of ${PLACES.length}`, x, 326, { color: HY.body });
    }
    g.restore();
  },

  // The Storehouse: everything that has come home, on one slab.
  drawStore(open) {
    const g = UI.g, X = 18, W = 604;
    g.save(); g.translate(0, Math.round((1 - uiEase(open, 0.14)) * 30));
    uiCut(X, 76, W, 258, { cut: 'left', lean: 16, fade: 4, embers: 3 });
    const x0 = X + 28, colW = 190;
    // materials, by where they come from
    const groups = [['TUSKER', id => ITEMS[id].from === 'tusker'], ['DUSKWING', id => ITEMS[id].from === 'duskwing'], ['GOLEM', id => ITEMS[id].from === 'golem'], ['ESSENCES', id => ITEMS[id].kind === 'essence'], ['RAREST', id => ITEMS[id].kind === 'trophy' || ITEMS[id].kind === 'core']];
    let y = 96;
    uiText('MATERIALS', x0, y, { color: HY.hot[2], track: 2 }); y += 14;
    // (v0.57.6) only what has come home at least once, and a group only once something in it has (the user: "this
    // should also not show stuff we dont have like even ??? just show as we unlock")
    let any = false;
    for (const [name, is] of groups) {
      const ids = Object.keys(ITEMS).filter(id => !ITEMS[id].gear && is(id) && (itemHad(id) || Bank.items[id]));
      if (!ids.length) continue;
      any = true;
      uiText(name, x0, y, { color: HY.dim, track: 1 }); y += 11;
      for (const id of ids) {
        const I = ITEMS[id], n = Bank.items[id] || 0;
        uiGems(x0 + (I.rar - 1) * 5, y - 6, I.rar);
        uiText(itemShown(id), x0 + I.rar * 5 + 4, y, { color: n ? RARITY[I.rar].col : HY.faint });          // (v0.56.0)
        uiText(n ? 'x' + n : '-', x0 + colW - 24, y, { color: n ? HY.cream : HY.faint, align: 'right' });
        y += 10;
      }
      y += 3;
    }
    if (!any) uiWrap('None yet. Monsters on the road drop them.', x0, y, colW - 20, { color: HY.faint });
    // gear owned
    const x1 = x0 + colW, own = this.owned();
    y = 96;
    uiText('GEAR', x1, y, { color: HY.hot[2], track: 2 }); y += 14;
    if (!own.length) y = uiWrap('None yet. The Forge makes it.', x1, y, colW - 20, { color: HY.faint });
    own.slice(0, 19).forEach(p => { this.pieceName(p.id, p.lv, x1, y, false); if (this.isWorn(p)) uiText('equipped', x1 + colW - 14, y, { color: HY.dim, align: 'right' }); y += 11; });
    if (own.length > 19) uiText('and ' + (own.length - 19) + ' more', x1, y, { color: HY.dim });
    // blueprints: the ones found, and how many are still out there
    const x2 = x1 + colW, all = Object.keys(GEAR).filter(id => !GEAR[id].relic && !GEAR[id].base), found = all.filter(id => Bank.knows(id) && !GEAR[id].known);
    y = 96;
    uiText('BLUEPRINTS', x2, y, { color: HY.hot[2], track: 2 }); y += 14;
    uiText('The smith knows ' + all.filter(id => GEAR[id].known).length + '.', x2, y, { color: HY.dim }); y += 11;
    uiText(found.length ? 'Found: ' + found.length : 'None found yet.', x2, y, { color: found.length ? HY.cream : HY.faint }); y += 12;
    for (const id of found.slice(0, 13)) { this.pieceName(id, 0, x2, y, false); y += 11; }
    g.restore();
  },
};
