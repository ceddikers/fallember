'use strict';
// The town (v0.9.0, docs/plan/done/04 section 8), as a menu. The user asked for "the main hub town", where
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
  { id: 'gate', name: 'The Gate', text: 'Choose gear and skills, then start a run.' },
  { id: 'forge', name: 'The Forge', text: 'Craft, temper and break down gear.' },
  { id: 'stall', name: "The Charm-maker's Stall", text: 'Craft charms and trade materials.' },
  { id: 'store', name: 'The Storehouse', text: 'Materials and gear brought home from runs.' },
  { id: 'yard', name: 'The Yard', text: 'Lessons and practice fights. A loss costs nothing.' },
  { id: 'hearth', name: 'The Hearth', text: 'News from town, beaten elites and bosses, and records.' },
  { id: 'archive', name: 'The Archive', text: 'Stats, moves and drops of every enemy met.' },
];
// (v0.86.1) a stat a piece would raise, and one it would lower
const GEAR_UP = '#7ee06a', GEAR_DOWN = '#ff6a56';
const TOWN_TITLE = { town: 'THE TOWN', gate: 'THE GATE', dest: 'DESTINATION', pick: 'THE GATE', forge: 'THE FORGE', craft: 'CRAFT', temper: 'TEMPER', break: 'BREAK DOWN', store: 'THE STOREHOUSE', yard: 'THE YARD', drillFoe: 'CHOOSE AN ENEMY', drillMove: 'ATTACK PRACTICE',
  stall: 'THE STALL', trade: 'TRADE UP', archive: 'THE ARCHIVE', hearth: 'THE HEARTH', home: 'HOME', party: 'THE PARTY', arts: 'SKILLS', art: 'SKILLS', kit: 'THE GATE', charge: 'ULTIMATE CHARGE' };
// (craft is reached from the Forge or from the stall: Town.from says which)
const TOWN_UP = { town: 'street', gate: 'street', forge: 'street', store: 'street', yard: 'street', drillFoe: 'yard', drillMove: 'drillFoe', pick: 'kit', kit: 'gate', craft: 'forge', temper: 'forge', break: 'forge',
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
  { id: 'first', who: 'hero', mood: 'neutral', when: c => c.runs >= 1, text: 'You used to be able to tell who was home by the smoke. Now there are just two fires in town, the forge and this one.' },
  { id: 'mage', who: 'mage', mood: 'happy', opens: 'mage', when: c => c.met, text: 'Sophie asked if she could leave a few books by the fire. She filled a whole shelf. Looks like she\'s staying.' },
  { id: 'fall', who: 'hero', mood: 'hurt', when: c => !c.won && !c.home, text: 'The ember brought him home. He woke up with his hand still wrapped round the hilt.' },
  { id: 'elite', who: 'charm', mood: 'holdup', opens: 'stall', when: c => c.elites >= 1, text: 'Word got around that one of the big ones on the road is dead. A charm-maker came up from the valley to see it for herself, and she opened a stall by the Gate.' },
  { id: 'print', who: 'smith', mood: 'appraise', when: c => c.prints >= 1, text: 'A blueprint came home in the pack. The smith read it twice and didn\'t give it back.' },
  { id: 'relic', who: 'hero', mood: 'surprised', when: c => c.relics >= 1, text: 'Something old came home in one piece. Nobody in town knows who made it.' },
  { id: 'clear', who: 'scholar', mood: 'excited', opens: 'archive', when: c => c.wins >= 1, text: 'The road is safe as far as the first rise now. A scholar came to town to write about everything that lives up there, and opened the Archive.' },
  { id: 'fall3', who: 'hero', mood: 'determined', when: c => c.falls >= 3, text: 'Third time he\'s fallen. The smith was still up when he got back. They sat by the fire till it was light.' },
  { id: 'clear3', who: 'hero', mood: 'smirk', when: c => c.wins >= 3, text: 'He used to go straight to bed when he made it back. Now he sits up half the night telling everyone how it went.' },
  // (2026-12-23) nothing was said here after area 1. Small things, from the fires and the people who come by; the big ones have scenes of their own
  { id: 'fall10', who: 'hero', mood: 'hurt', when: c => c.falls >= 10, text: 'He\'s fallen ten times now. Somebody leaves soup by the fire for when he wakes up. Nobody will say who.' },
  { id: 'painter', who: 'smith', mood: 'appraise', when: c => c.felled('inkmaster'), text: 'There\'s a picture of them nailed up outside the Forge. They look ten feet tall in it. The painter was sitting on the ground at the time.' },
  { id: 'dealer', who: 'mage', mood: 'happy', when: c => c.met && c.felled('dealer'), text: 'He keeps a deck of cards by the fire now. Sophie has beaten him nine times in a row.' },
  { id: 'drummer', who: 'hero', mood: 'smirk', when: c => c.felled('drummer'), text: 'Everybody at the fire had to shout tonight. The ringing from those drums still hasn\'t gone away.' },
  { id: 'court', who: 'smith', mood: 'appraise', when: c => c.felled('magistrate'), text: 'He told the smith they\'d been to court and got off. The smith didn\'t ask what for.' },
  { id: 'reaper', who: 'scholar', mood: 'excited', when: c => c.felled('reaper'), text: 'Something\'s growing in the cracks by the door, right where they knock the mud off their boots. The scholar has asked everyone to step over it.' },
];
// the elements the Archive lists on a page, with the colour each is marked in
const ARCHIVE_ELS = [['fire', 'Fire', '#ff8a2e'], ['frost', 'Frost', '#8fd8ff'], ['storm', 'Storm', '#c9a0ff'], ['water', 'Water', '#4fa8e8'], ['earth', 'Earth', '#b08a58'], ['wind', 'Wind', '#9ee0b0']];
// the kinds of monster the Archive has a page for
// (2026-12-12) asked when it is needed, not once as this file loads: most foes are added by files loaded after it, so the
// Archive only ever listed the first five. Every foe met, a boss's later forms (same name) on one page.
// Foes with no materials of their own still get a page (an empty list: nothing to drop).
for (const k of ['sable', 'hunterNest', 'gleaner', 'pilgrim', 'ashmother', 'ashpainter']) if (!DROPS_OF[k]) DROPS_OF[k] = [];
function bookKinds() {
  const names = {}, nest = Bank.seen.hunterNest && Bank.seen.hunterNest.met;          // (the Hunter at the nest is the fuller page)
  return Object.keys(DROPS_OF).concat(Object.keys(Bank.seen)).filter((k, i, L) => L.indexOf(k) === i && KITS[k] && Bank.seen[k] && Bank.seen[k].met && !(k === 'hunter' && nest) && !KITS[k].passive && !KITS[k].ldgPiece && (KITS[k].moves || []).length && !ROSTER.includes(k) && k !== 'hero' && !DEST_SKIP[k])          // (nor a rod, a lamp or a heap they fight beside)
    .filter(k => { const n = foePage(k); if (names[n]) return false; return (names[n] = true); });
}
// (polish, 2026-12-23) in the order they are met on the road, and where that is: 'Area 1, act 2' (nothing for one met everywhere)
const bookActs = kind => Object.keys(ACTS).map(Number).filter(n => n > 0).sort((a, b) => a - b).filter(n => ACTS[n] && typeof destKinds === 'function' && destKinds(n).some(k => samePage(k, kind)));
const bookPlace = kind => { const L = bookActs(kind); return L.length && L.length < 3 ? 'Area ' + Math.ceil(L[0] / 3) + ', act ' + ((L[0] - 1) % 3 + 1) : L.length ? 'Area ' + Math.ceil(L[0] / 3) : ''; };
// its face, large (twice its size, or as it is for one whose head is big): the same spot the turn order shows
function bookFace(kind, x, y, w, h) {
  const st = Portraits.of({ kind }), A = ART[KITS[kind].art], f = A.face || { x: 0, y: -30 }, k = (f.size || 26) < 34 ? 2 : 1, sw = Math.round(w / k), sh = Math.round(h / k);
  const sx = clamp(Math.round(f.x - st.ox - sw / 2), 0, Math.max(0, st.w - sw)), sy = clamp(Math.round(f.y - st.oy - sh / 2), 0, Math.max(0, st.h - sh)), g = UI.g; g.imageSmoothingEnabled = false;
  g.drawImage(st.c, sx, sy, sw, sh, x, y, w, h);
}
function bookSorted() {
  const key = Bank.seen && Object.keys(Bank.seen).length; if (bookSorted.key === key && bookSorted.for === Bank.seen) return bookSorted.L;          // (asked every frame)
  const at = {}, L = bookKinds(); for (const k of L) { const A = bookActs(k); at[k] = (A[0] || 10) * 100 + (foeRank(k) > 1 ? 60 : ELITE_KIND[k] ? 50 : 0); }
  bookSorted.key = key; bookSorted.for = Bank.seen; return (bookSorted.L = L.map((k, i) => [k, i]).sort((a, b) => at[a[0]] - at[b[0]] || a[1] - b[1]).map(q => q[0]));
}
// where the blueprint of a piece is found, by its rarity
const PRINT_FROM = { 2: 'Regular enemies and elites can drop this blueprint.', 3: 'Its blueprint drops from elites and bosses.', 4: 'Its blueprint drops from bosses.', 5: 'Its blueprint drops from bosses.' };

const Town = {
  mode: 'street', sels: {}, slot: 'weapon', arm: null, msg: null, n: 0, visit: 0, flash: null,
  from: 'forge', news: null,       // from: where the craft list was opened; news: what the homecoming shows
  LX: 18, LW: 272, DX: 300, DW: 332, TOP: 70,

  get sel() { return this.sels[this.mode] || 0; },
  set sel(v) { this.sels[this.mode] = v; },

  open(mode, keep) {
    uiClearTargets();
    if (App.screen !== 'town') {
      this.visit++;
      if (App.screen === 'fight' && uiSettleStart()) {
        UIA.v['town.screen'] = this.n + 1; UIA.t['town.screen'] = UIA.now() + SETTLE.dim;
      } else uiWipeStart();
    }
    else if (mode !== this.mode && !UIA.setSnap && (mode === 'street' || this.mode === 'street')) uiSettleStart(FADE);          // (v0.85.0) to and from the street: a quick fade
    // A place opened from the Tab list returns there, including after a practice fight.
    if (mode === 'street' || mode === 'town' || mode === 'home') this.listDoor = null;
    else if (this.mode === 'town') this.listDoor = mode;
    // A second click before the next frame must not reuse the old screen's rows.
    if (typeof TK !== 'undefined') { TK.rects = []; TK.prev = []; }
    this.figs = [];
    // (plan 40) one screen to another opens behind a hot cut (coverOpen): forward going deeper, the other way going back
    this.backDir = !!this.backing; this.backing = false;
    App.screen = 'town'; App.runKind = null;
    if (mode !== this.mode) Fresh.clear();          // (v0.86.0) NEW tags looked at in the list just left come down
    if (mode === 'gate' && !['kit', 'dest', 'pick', 'art', 'charge', 'party'].includes(this.mode)) this.goDest = null;          // (a new visit: Set out goes to the newest area again)
    if (mode === 'dest') this.previewAct = null;
    this.mode = mode; this.n++; this.arm = null; this.t0 = App.wall; this.look = null; if (typeof Trophies !== 'undefined') Trophies.look = null;
    if (!['gate', 'kit', 'pick', 'art', 'charge'].includes(mode)) Bank.who = 'hero';          // (outfitting someone else is the Gate's business only)
    if (!['hero'].concat(partyOf()).includes(Bank.who)) Bank.who = 'hero';
    if (!keep) this.sel = 0;
    if (mode === 'pick') { const i = this.rows().findIndex(r => r.piece && Bank.worn[this.slot] === r.piece.uid); this.sel = Math.max(0, i); }
    this.sel = clamp(this.sel, 0, Math.max(0, this.rows().length - 1));
    Street.put(mode);          // a place opened from the list: he is standing at its door
  },
  say(text) { this.msg = { text, t0: App.wall }; },
  no(text) { this.say(text); this.denyT = UIA.now(); Sfx.play('deny'); },

  // the pieces owned, the best first
  owned(slot) {
    return Bank.gear.filter(p => !slot || GEAR[p.id].slot === slot)
      .sort((a, b) => SLOTS.indexOf(GEAR[a.id].slot) - SLOTS.indexOf(GEAR[b.id].slot) || whoAt(a.id) - whoAt(b.id) || GEAR[b.id].rar - GEAR[a.id].rar || b.lv - a.lv || a.uid - b.uid);
  },
  isWorn(p) { return !!Bank.wearer(p.uid); },

  // the choices of the current screen
  // (v0.86.1) every act that can be set out for: those reached in each area open; with the usual level there, and
  // whether the hero's level still gets full XP (lvXpK and lvXpSay in js/levels.js: less once he is past it)
  // (2026-12-11) where Set out goes: the selected area or the newest one, always from Act 1
  goDest: null,
  goArea() { return typeof ACTS === 'undefined' ? 1 : Bank.story.cleared2 && ACTS[7] ? 3 : Bank.story.cleared1 && ACTS[4] ? 2 : 1; },          // (plan 52: area 3 once area 2 is cleared)
  // the Gate's figures (gateParty records them as it draws): the one under the cursor, if any
  figs: [],
  figAt() { const M = App.mouse || [-1, -1], f = this.figs.find(([x, y, w, h]) => M[0] >= x && M[0] < x + w && M[1] >= y && M[1] < y + h); return f ? f[4] : null; },
  dests() { return this.reachedActs().filter(d => (d.id - 1) % 3 === 0); },
  // Q/E browses known enemies and drops. Only the area is selectable.
  previewFor(id) {
    return this.reachedActs().filter(d => Math.floor((d.id - 1) / 3) === Math.floor((id - 1) / 3));
  },
  reachedActs() {
    if (typeof ACTS === 'undefined') return [];
    const out = [], hero = Levels.level('hero');
    const add = (area, n) => {
      const id = 3 * (area - 1) + n, A = ACTS[id]; if (!A) return;
      const par = lvPar(n, area);
      out.push({ area, id, label: 'Area ' + area + ' · Act ' + n + ': ' + A.name,
        text: 'Usual level ' + par + '.  ' + lvXpSay(hero, par) });
    };
    const r1 = Bank.story.cleared1 ? 3 : clamp(+Bank.story.reach1 || 1, 1, 3);
    for (let n = 1; n <= r1; n++) add(1, n);
    if (Bank.story.cleared1 && ACTS[4]) { const r2 = Bank.story.cleared2 ? 3 : clamp(+Bank.story.reach2 || 1, 1, 3); for (let n = 1; n <= r2; n++) add(2, n); }
    if (Bank.story.cleared2 && ACTS[7]) { const r3 = Bank.story.cleared3 ? 3 : clamp(+Bank.story.reach3 || 1, 1, 3); for (let n = 1; n <= r3; n++) add(3, n); }          // (plan 52)
    return out;
  },
  rows() {
    const m = this.mode;
    if (m === 'town') return PLACES.filter(P => townOpen(P.id)).map(P => ({          // (2026-12-10) only the open ones (show only unlocked)
 place: P, shut: !townOpen(P.id), act: () => { if (!townOpen(P.id)) return this.no(TOWN_WAITS[P.id]); Sfx.play('ui'); this.open(P.id); } }));
    // (v0.57.6) everyone who has joined, by their face; then Set out
    // (2026-12-11) the user: "the gate menu should be party, destination, set out ... its a bit crowded with everyone
    // written". Party opens the fighter page (Tab there goes through everyone; a figure clicked opens that one),
    // Destination chooses where Set out goes and comes back here, Set out leaves.
    if (m === 'gate') return [{ label: 'Party', party: true, act: () => { Sfx.play('ui'); Bank.who = this.figAt() || (typeof Ups !== 'undefined' && Ups.waiting()[0]) || 'hero'; this.open('kit'); } }]
      .concat(this.reachedActs().length > 1 ? [{ label: 'Destination', go: true, dest: true, act: () => { Sfx.play('ui'); this.open('dest'); const D = this.goDest; this.sel = D ? Math.max(0, this.dests().findIndex(q => q.id === D.id)) : this.dests().length - 1; } }] : [])
      .concat([{ label: 'Set out', go: true, area: this.goArea(), act: () => { const D = this.goDest; Sfx.play('ui'); Bank.who = 'hero'; App.area = D ? D.area : this.goArea(); App.seed = Bank.runs + 1; areaViewThen(App.area, () => Run.start(App.seed)); } }]);
    if (m === 'dest') return this.dests().map(D => ({ label: D.label, text: D.text, dest: D.id, act: () => { Sfx.play('ui'); this.goDest = D; this.backing = true; this.open('gate'); this.sel = this.rows().length - 1; } }));
    if (m === 'kit') return SLOTS.map(slot => ({ slot, piece: Bank.wornPiece(slot), act: () => { Sfx.play('ui'); this.slot = slot; this.open('pick'); } }))
      // (v0.26.0) the skills and ultimate they carry, where there is a choice (js/arts.js)
      .concat(ARTS[Bank.who] && artsChoice(Bank.who) ? [{ label: 'Arts', artsRow: true, act: () => { Sfx.play('ui'); this.who = Bank.who; this.open('art'); } }] : [])
      // (v0.62.0) how their ultimate's gauge fills (engine.js OD_MODES)
      .concat(OD_KITS[Bank.who] && OD_KITS[Bank.who].filter(id => odKnown(Bank.who, id)).length > 1 ? [{ label: 'Ultimate charge', chargeRow: true, act: () => { Sfx.play('ui'); this.open('charge'); } }] : []);
    // (v0.62.0) the ways they know to fill it (only the ones learned show)
    if (m === 'charge') return (OD_KITS[Bank.who] || []).filter(id => odKnown(Bank.who, id)).map(id => ({ odMode: id, act: () => { odSaved().pick[Bank.who] = id; Bank.save(); Sfx.play('equip'); this.open('kit', true); } }));
    if (m === 'art') { const who = ARTS[this.who] ? this.who : 'hero', A = ARTS[who]; return A.skills.concat(A.ults).filter(id => artsKnown(who, id)).map(id => ({ art: id, who, act: () => { if (!artsKnown(who, id)) return this.no('Not learned yet: ' + Levels.waits(who, id).toLowerCase() + '.'); if (artsToggle(who, id)) Sfx.play('brace'); else this.no(artsOf(who).skills.includes(id) ? 'At least one must stay equipped.' : 'No room: unequip one first.'); } })); }
    if (m === 'pick') return this.owned(this.slot).filter(p => fitsWho(GEAR[p.id], Bank.who)).map(p => ({ piece: p, act: () => { Forge.wear(this.slot, p.uid); Sfx.play('equip'); this.open('kit', true); } }))
      .concat([{ label: 'Nothing', none: true, act: () => { Forge.wear(this.slot, null); Sfx.play('unequip'); this.open('kit', true); } }]);
    if (m === 'forge') return [
      { label: 'Craft', text: 'Spend materials and embers to craft gear from a blueprint.', act: () => { Sfx.play('ui'); this.from = 'forge'; this.open('craft'); } },
      { label: 'Temper', text: !Bank.wins ? 'Raise gear stats permanently. Starter gear only costs embers.' : 'Raise stats and improve Rare or better gear at +5. Clear Areas 1 to 4 to ascend weapons and armor.', act: () => { Sfx.play('ui'); this.open('temper'); } },
      { label: 'Break down', text: 'Break down a crafted piece for half of its materials. Embers are not returned.', act: () => { Sfx.play('ui'); this.open('break'); } },
    ];
    if (m === 'stall') return [
      { label: 'Craft', text: 'Spend materials and embers to craft a charm from a blueprint.', act: () => { Sfx.play('ui'); this.from = 'stall'; this.open('craft'); } },
      { label: 'Trade up', text: 'Trade ' + TRADE_N + ' matching materials for 1 of the next grade.', act: () => { Sfx.play('ui'); this.open('trade'); } },
    ];
    if (m === 'trade') return Object.keys(ITEMS).filter(id => tradeOf(id) && itemHad(id)).map(          // (v0.56.0: only parts come across)
      id => ({ trade: id, to: tradeOf(id), act: () => this.trade(id) }));
    // (v0.57.6) only the monsters met: nothing shown before it is found
    if (m === 'archive') return bookSorted().map(kind => ({ kind, met: Bank.seen[kind], act: () => {} }));
    // (charms are the charm-maker's once the stall is open; until then the smith makes them too)
    // (v0.56.0) not another fighter's gear before they have joined
    // (v0.57.6) only what there is a blueprint for (the user: "this menu should not show what we cant craft yet")
    if (m === 'craft') return Object.keys(GEAR).filter(id => !GEAR[id].relic && Bank.knows(id) && (!GEAR[id].who || GEAR[id].who === 'hero' || rosterOpen(GEAR[id].who)) && (!townOpen('stall') || (GEAR[id].slot === 'charm') === (this.from === 'stall')))
      .sort((a, b) => SLOTS.indexOf(GEAR[a].slot) - SLOTS.indexOf(GEAR[b].slot) || whoAt(a) - whoAt(b) || GEAR[a].rar - GEAR[b].rar)
      .map(id => ({ gear: id, known: Bank.knows(id), act: () => this.craft(id) }));
    if (m === 'temper') return this.owned().map(p => ({ piece: p, act: () => this.temper(p) }));
    if (m === 'break') return this.owned().filter(p => !GEAR[p.id].relic && !GEAR[p.id].base).map(p => ({ piece: p, act: () => this.breakDown(p) }));
    if (m === 'drillFoe' || m === 'drillMove') return YardDrill.rows(m);
    if (m === 'yard') return LESSON_COURSES.map(c => ({ label: 'Lesson: ' + c.name, course: c, tag: courseLearned(c) || (c.required && Bank.story.tutorial) ? 'learned' : c.reward ? 'reward' : '', act: () => { Sfx.play('ui'); Tutorial.start(c.id, 'yard'); } }))          // (v0.56.0) only monsters met, and spars only with those who have joined
          .concat(typeof YardDrill === 'undefined' ? [] : [YardDrill.entry])
          .concat(FIGHT_ORDER.filter(practiceOK).concat(typeof SPAR_ORDER !== 'undefined' ? SPAR_ORDER.filter(id => !FIGHTS[id].with || rosterOpen(FIGHTS[id].with)) : []).map(id => ({ label: FIGHTS[id].name, fight: id, act: () => { Sfx.play('ui'); App.fight = id; App.backTo = 'town'; newFight(); } })));
    return [];
  },

  craft(id, sure) {
    if (!Bank.knows(id)) return this.no('No blueprint for this piece yet');
    // (2026-12-23) one Space too many after forging a sword forged it again, and the embers were gone
    { const have = Bank.gear.filter(p => p.id === id).length; if (have && !sure && !Forge.short(GEAR[id].needs, GEAR[id].embers) && typeof Confirm !== 'undefined') { Confirm.ask('Owned: ' + have + '. Craft another ' + GEAR[id].name + '?', () => this.craft(id, true)); return; } }
    const choose = typeof ForgeShow !== 'undefined' && ForgeShow.canShow(false);
    const no = Forge.craft(id, !choose);
    if (no) return this.no(no);
    if (!(App.live && uiMotion())) Sfx.play('forge');          // (else each blow sounds as it lands: js/forgefx.js)
    this.flash = { t0: UIA.now() };
    this.say('Crafted: ' + GEAR[id].name);
  },
  temper(p) {
    const a = nextAscension(p);
    if (a) {
      if (a.locked) return this.no('Clear Area ' + a.rank + ' to unlock this rank.');
      if (Bank.embers < a.embers) return this.no('Not enough embers');
      return Confirm.ask('Ascend ' + GEAR[p.id].name + ' to rank ' + a.name + ' for ' + a.embers + ' embers?', () => {
        const no = Forge.ascend(p.uid, a.rank);
        if (no) return this.no(no);
        this.sel = Math.max(0, this.rows().findIndex(r => r.piece === p));
        this.flash = { t0: UIA.now() };
        this.say(gearName(p) + ' ascended');
        Sfx.play('temper');
      });
    }
    const no = Forge.temper(p.uid);
    if (no) return this.no(no);
    if (!(App.live && uiMotion())) Sfx.play('temper');
    this.flash = { t0: UIA.now() };
    this.say(gearName(p) + (p.lv >= TEMPER_MAX && GEAR[p.id].fx5 ? ': effect improved' : ''));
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
      const next = s.firstClear && typeof RunEnd !== 'undefined' && RunEnd.next(s); if (next) news.push({ open: 'gate', join: true, text: `Area ${next.n} is open: ${next.name}` });
      for (const id of ['stall', 'archive']) if (!B.open[id] && townOpen(id)) news.push({ open: id, text: PLACES.find(P => P.id === id).name + ' has opened' });
      if (typeof Arena !== 'undefined' && Arena.here() && !Bank.told.arena) { Bank.told.arena = true; news.push({ open: 'arena', text: 'The Arena has opened' }); }          // (plan 86)
      if (typeof Arena !== 'undefined' && s.firstClear && s.result === 'won' && areaOf(s) === 6 && Arena.open(arT('last')) && !Bank.told.arenaLast) {
        Bank.told.arenaLast = true; news.push({ open: 'arena', join: true, text: 'The Last is open at the Arena' });
      }
      // Two other unlocks can postpone Sophie's Hearth line until a later run.
      // The join notice is independent. Older saves only tracked her line.
      if (!Bank.told.mage && !Bank.told.join_mage && partyOf().includes('mage')) {
        Bank.told.join_mage = true;
        news.push({ open: 'mage', join: true, text: KITS.mage.name + ' joins the party' });
      }
      // (2026-12-10) the others who joined on this run, once each
      for (const k of ['duelist', 'archer', 'healer']) if (!Bank.told['join_' + k] && rosterOpen(k) && Bank.story['met' + k.charAt(0).toUpperCase() + k.slice(1)]) { Bank.told['join_' + k] = true; news.push({ open: k, join: true, text: KITS[k].name + ' joins the party' }); }
      for (const id of prints) news.push({ gear: id, text: 'Blueprint learned' });
      for (const id of relics) news.push({ gear: id, text: 'Relic ready to equip' });
      if (kinds.length && townOpen('archive')) news.push({ archive: kinds.map(k => KITS[k].name) });
      const c = { won: s.result === 'won', home: s.result === 'home', met: !!Bank.story.metMage, runs: Bank.runs, wins: Bank.wins, falls: Bank.falls(), elites: Bank.elites, prints: Object.keys(Bank.prints).length, relics: Bank.gear.filter(p => GEAR[p.id].relic).length, felled: k => !!(Bank.seen[k] && Bank.seen[k].felled) };
      const due = HEARTH_LINES.filter(L => !Bank.told[L.id] && L.when(c)), now = L => (L.opens && news.some(n => n.open === L.opens) ? (PLACES.some(P => P.id === L.opens) ? 0 : 1) : 2);          // (2026-12-10) a place that just opened is explained first; the rest wait for the next homecoming
      for (const L of due.sort((a, b) => now(a) - now(b)).slice(0, 2).sort((a, b) => HEARTH_LINES.indexOf(a) - HEARTH_LINES.indexOf(b))) { Bank.told[L.id] = true; lines.push(L); }
      if (lines.length || news.some(n => n.join || n.open === 'arena')) Bank.save();
    }
    if (!lines.length && !news.length) return this.open('street');
    this.news = { lines, news, revealing: App.live && uiMotion() };
    this.open('home');
    if (news.some(n => n.open)) Sfx.play('flare', 0.25);
  },
  // (asked twice: the first press arms it)
  breakDown(p) {
    if (this.isWorn(p)) return this.no('This piece is equipped. Unequip it at the Gate first');
    if (this.arm !== p.uid) { this.arm = p.uid; Sfx.play('uiMove'); return; }
    const name = gearName(p), no = Forge.breakDown(p.uid);
    if (no) return this.no(no);
    this.arm = null; Sfx.play('salvage');
    this.sel = clamp(this.sel, 0, Math.max(0, this.rows().length - 1));
    this.say('Broken down: ' + name);
  },

  up() { return this.mode === this.listDoor ? 'town' : this.mode === 'craft' ? this.from : TOWN_UP[this.mode]; },
  back() {
    const up = this.up();
    if (!up) return false;
    Sfx.play('uiBack'); this.backing = true; this.open(up, true);
    return true;
  },
  key(code) {
    if (this.mode === 'street') return Street.key(code);
    if (code === 'Tab' && this.mode === 'town') return this.back();
    const rows = this.rows(), n = rows.length;
    if (code === 'Escape') { Options.open = true; Sfx.play('ui'); return true; }          // (2026-12-10) Escape is always Options; Shift or Backspace goes back
    if (DODGE_KEYS.has(code) || code === 'Backspace') { this.back(); return true; }
    // (2026-12-23) what could only be pointed at with a mouse: the faces at the Hearth, the enemies in Destination
    const lr = code === 'ArrowLeft' || code === 'KeyA' ? -1 : code === 'ArrowRight' || code === 'KeyD' ? 1 : 0, ud = code === 'ArrowUp' || code === 'KeyW' ? -1 : code === 'ArrowDown' || code === 'KeyS' ? 1 : 0;
    // A quick confirm after landing reveals this page before it can advance.
    if (this.mode === 'home' && this.news.revealing && ACT_KEYS.has(code)) {
      this.news.browsing = true; Sfx.play('ui'); return true;
    }
    if (this.mode === 'home' && this.news.pages > 1) {
      const d = lr || ud || (code === 'PageUp' || code === 'KeyQ' ? -1 : code === 'PageDown' || code === 'KeyE' ? 1 : 0);
      if (d) { this.turnNews(d); return true; }
      if (ACT_KEYS.has(code) && this.news.page + 1 < this.news.pages) { this.turnNews(1); return true; }
    }
    if (this.mode === 'hearth' && typeof Trophies !== 'undefined' && (lr || ud)) { if (Trophies.step(lr, ud)) Sfx.play('uiMove'); return true; }
    if (this.mode === 'dest' && n && (code === 'KeyQ' || code === 'KeyE')) {
      const acts = this.previewFor(rows[this.sel].dest);
      const i = Math.max(0, acts.findIndex(d => d.id === this.previewAct));
      this.previewAct = acts[(i + (code === 'KeyQ' ? -1 : 1) + acts.length) % acts.length].id;
      this.look = null; Sfx.play('uiMove'); return true;
    }
    if (this.mode === 'dest' && lr && this.lookN > 0) { this.look = this.look == null ? (lr > 0 ? 0 : this.lookN - 1) : (this.look + lr + this.lookN) % this.lookN; Sfx.play('uiMove'); return true; }
    // (2026-12-23) the Archive runs to eighty pages: Q and E go from one act's enemies to the next
    if (this.mode === 'archive' && (code === 'KeyQ' || code === 'KeyE') && n) {
      const d = code === 'KeyE' ? 1 : -1, at = i => bookActs(rows[i].kind)[0] || 0; let i = clamp(this.sel, 0, n - 1); const was = at(i);
      while (i + d >= 0 && i + d < n && at(i) === was) i += d;
      if (d < 0) { const a = at(i); while (i > 0 && at(i - 1) === a) i--; } this.sel = i; Sfx.play('uiMove'); return true;
    }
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
    if (this.mode === 'home') {
      if (!(this.news.pages > 1)) this.key('Space'); // Longer lists have page buttons and a footer.
      return;
    }
    const L = this.layout(), i = L.rowAt(x, y);
    if (i < 0) { if (!this.rows().length) this.back(); return; }
    if (this.mode === 'gate') App.mouse = [x, y]; // A first click can land on a fighter without a preceding mousemove.
    // (v0.56.0) one click takes the row (the cursor has already lit it); Break down still asks twice
    if (i !== this.sel) { this.sel = i; this.arm = null; }
    this.key('Space');
  },
  // (v0.56.0) the cursor lights the row under it, as the arrows would
  hover(x, y) {
    this.look = null; if (typeof Trophies !== 'undefined') Trophies.look = null;
    if (this.mode === 'street' || !this.rows().length) return;
    const L = this.layout(), i = L.rowAt(x, y);
    if (i < 0 || i === this.sel) return;
    // (v0.57.6) a long list holds still while the cursor moves over it (it scrolls only when the chosen row
    // would leave sight), so every row seen can be lit
    this.sel = i; this.arm = null; Sfx.play('uiMove');
  },

  // ---------------------------------------------------------------- drawing

  // where the rows are: a list scrolls so the chosen row stays in sight. (plan 40) The rows are drawn tilted, so where
  // each one is on screen is recorded as it is drawn (TK.rects, js/ui2-town.js) and the mouse asks that.
  layout() {
    const rows = this.rows(), m = this.mode, n = rows.length, rowAt = (x, y) => TK.rowAt(x, y);
    if (TK_CMD[m]) return { rows, first: 0, last: n, fit: n, rowAt };
    const two = m === 'town' || m === 'dest', h = two ? 28 : 16, gap = two ? 4 : 3, top = TK.LIST_TOP;
    // (v0.57.6) the scroll stays where it was until the chosen row would leave sight (it used to keep the chosen row
    // in the middle, so a row lit by the cursor slid away from under it)
    // Reserve a fixed shelf for drops. The row under the pointer should stay put as pages change.
    const fit = m === 'archive' ? 8 : Math.floor((TK.LIST_BOT - top + gap) / (h + gap)), F = this.firsts = this.firsts || {};
    let first = n > fit ? clamp(F[m] || 0, 0, n - fit) : 0;
    if (this.sel < first) first = this.sel; else if (this.sel >= first + fit) first = this.sel - fit + 1;
    first = n > fit ? clamp(first, 0, n - fit) : 0; F[m] = first;
    return { rows, h, gap, fit, first, last: Math.min(n, first + fit), yOf: i => top + (i - first) * (h + gap), X: this.LX, W: this.LW, rowAt };
  },

  // (v0.57.6) The Gate shows the party; one picked opens their gear. (plan 40) Everyone and Set out as one command list;
  // the party standing below the commands (pointing at one chooses them); the card beside them shows the one
  // chosen (level, stats, what they wear) or where the run goes.
  drawGate(open, selT) {
    const rows = this.rows(), r = rows[this.sel] || {}, two = rows.some(q => q.area >= 2);
    const items = rows.map(q => {
      if (q.party) return { k: 'PARTY', tag: typeof Ups !== 'undefined' && Ups.waiting().length ? 'NEW UPGRADES' : (1 + partyOf().length) + (partyOf().length ? ' FIGHTERS' : ' FIGHTER') };
      if (q.dest) return { k: 'DESTINATION', tag: this.goDest ? 'CHOSEN' : this.dests().length === 1 ? 'PREVIEW' : this.dests().length + ' AREAS' };
      return { k: 'SET OUT', tag: (two ? 'AREA ' + (this.goDest ? this.goDest.area : q.area) + ' \u00b7 ' : '') + 'ACT 1' };
    });
    const big = rows.length > 6;
    TK.cmd(items, { x: 22, y: 64, step: big ? 31 : 34, stag: big ? 4 : 7, slope: -0.06, side: 1, n: 2, n2: 2, minW: 176 }, this.sel, selT, open);          // (n2 2: DESTINATION fits when chosen)
    gateParty(this, rows, open);
    const X = 312, Y = 56, W = 318, H = r.go && !r.dest && Bank.runs ? 260 : 152, k = ease(open - 0.1, 0.25), cx = X + Math.round((1 - k) * 60), x = cx + 22, tw = W - 40;
    TK.card(cx, Y, W, H);
    let y = Y + 18;
    if (r.party) {
      // (2026-12-11) Party: everyone, their level and weapon; the one pointed at is lit
      TK.head('THE PARTY', x, y); y += 16;
      const hov = this.figAt();
      for (const kind of ['hero'].concat(partyOf())) {
        const w = Bank.piece(Bank.wornOf(kind).weapon), on = hov === kind;
        uiText(KITS[kind].name.toUpperCase(), x, y, { color: on ? '#ffffff' : HOT[2], track: 1 });
        uiText('LV ' + Levels.level(kind), x + 64, y, { color: on ? HY.cream : HY.dim });
        const owed = typeof Ups !== 'undefined' && Ups.owed(kind).length > 0;          // (2026-12-23: in place of the weapon: a long name ran under it)
        if (owed) uiText('PICK UPGRADE', x + 100, y, { color: Math.sin(UIK.t * 5) > -0.3 ? '#ffb84a' : HY.gold, track: 1 }); else if (w) this.pieceName(w.id, w.lv, x + 100, y, on); else uiText('no weapon', x + 100, y, { color: HY.faint });
        y += 15;
      }
      uiWrap(typeof Ups !== 'undefined' && Ups.waiting().length ? "Upgrade available. Space: open the fighter's page." : partyOf().length ? 'Space: open gear and skills for every fighter.' : 'Space: open gear and skills.', x, Math.max(y + 4, 176), tw, { color: HY.dim });
    } else if (r.face) {
      const kind = r.face;
      TK.head(KITS[kind].name.toUpperCase(), x, y); y += 13;
      y = this.drawLevel(kind, x, y, tw) + 2;
      y = this.drawHero(x, y, fighterWith(kind, wornNowOf(kind)), null, kind) + 4;
      for (const s of wearSlots(kind)) {
        const p = Bank.piece(Bank.wornOf(kind)[s]);
        uiText((s === 'weapon' ? WEAPON_NAME[kind] : SLOT_NAME[s]).toUpperCase(), x, y, { color: HOT[2], track: 1 });
        if (p) this.pieceName(p.id, p.lv, x + 70, y, false); else uiText('nothing', x + 70, y, { color: HY.faint });
        y += 12;
      }
    } else if (r.dest) {
      TK.head('DESTINATION', x, y); y += 13;
      y = uiWrap('Choose an area. Each new run starts in Act 1. Boons last through all three acts.', x, y, tw, { color: HY.body }) + 5;
      for (const D of this.dests()) { if (y > 196) break; const ch = this.goDest && this.goDest.id === D.id; uiText(D.label, x, y, { color: ch ? HY.gold : HY.cream }); if (ch) uiText('chosen', x + tw, y, { color: HY.gold, align: 'right' }); y += 11; }
    } else if (r.go) gateGoCard(this, r, x, y, tw, Y + H - 10);
    gateTag(this);
  },

  draw(t) {
    if (this.mode === 'street') return Street.drawHud(t);
    TK.start();
    const g = UI.g, w = UIA.now(), m = this.mode, open = UIA.since('town.screen', this.n), selT = TK.selT('town.sel', this.n + ':' + this.sel);
    this.selTime = selT;
    const tabs = typeof CraftTabs !== 'undefined' && CraftTabs.shown(this);
    const title = m === 'kit' || m === 'pick' ? KITS[Bank.who].name.toUpperCase() : tabs ? { craft: 'CRAFT ', temper: 'TEMPER ', break: 'BREAK ' }[m] + CraftTabs.name(CraftTabs.cur).toUpperCase() : TOWN_TITLE[m];
    // (2026-12-05) inside the inn: the user's picture of the Hearth fills the screen. (v0.56.0) It shows the whole party:
    // only once all of them have joined (the user: "the tavern shouldnt show the full party until everyone has joined")
    const hearth = (m === 'hearth' || m === 'home') && PicArt.has('scene.hearth') && autoOpen();
    if (hearth) { g.save(); g.globalAlpha = clamp(open / 0.3, 0, 1); uiPic('scene.hearth', 0, 0); g.restore(); }
    // (plan 40) choosing a destination: the act's own field behind, once it has been painted (never painted here: that
    // would stall the screen and change the stage's lights)
    const DA = m === 'dest' && typeof ACTS !== 'undefined' ? ACTS[(this.rows()[this.sel] || {}).dest] : null, DF = DA && Stage.cache[DA.field];
    // (plan 42) the user's painting of the area, when there is one (area.road, area.steppe: js/art2-data.js), over the field
    const AV = DA && AREA_VIEW[DA.area || 1], AVon = AV && PicArt.has(AV);
    if (AVon) uiPic(AV, 0, 0); else if (DF) g.drawImage(DF.bg, -Stage.M, -Stage.M);
    TK.back(title.replace(/^THE /, ''), open, { dark: hearth ? 0.45 : AVon ? 0.5 : DF ? 0.62 : 0.78, band: !hearth });
    if (m === 'store') this.drawStore(open);
    else if (m === 'hearth' || m === 'home') this.drawHearth(open);
    else if (m === 'gate') this.drawGate(open, selT);
    else { this.drawRows(t, w, open, selT); this.drawDetail(t, w, open); }
    titleSlab(title, open, { n: bigText(title, 3, CREAM).tw > 312 ? 2 : 3 });
    if (typeof CraftTabs !== 'undefined') CraftTabs.draw(this, open);          // (2026-12-13: a tab per fighter, js/ui2-craft.js)
    TK.embers();
    TK.sparks();
    // (2026-12-10) the key bar names what Space does on the row chosen: a lesson starts, a destination sets out; with
    // nothing in the list there is nothing to choose. (plan 40) The footer also says what the row does, in plain words.
    const rows = this.rows(), cur = rows[this.sel] || {}, none = !rows.length;
    const verb = none || (m === 'temper' && cur.piece && (cur.piece.lv >= gearLimit(GEAR[cur.piece.id]) || nextAscension(cur.piece)?.locked)) || (m === 'break' && cur.piece && this.isWorn(cur.piece)) ? null : { town: 'enter', gate: cur.dest ? 'choose' : cur.go ? 'set out' : 'gear', dest: 'choose', kit: 'change', pick: 'equip', charge: 'use it', arts: 'open', art: 'take or leave', party: partyOf().includes(cur.member) ? 'send home' : 'take along', forge: 'open', stall: 'open', craft: 'craft', trade: 'trade', temper: m === 'temper' && nextAscension(cur.piece) ? 'ascend' : 'temper', break: this.arm ? 'confirm' : 'break down', drillFoe: 'choose', drillMove: 'practice', yard: cur.drill ? 'choose' : cur.course ? 'start' : 'fight' }[m];
    const homePages = m === 'home' && this.news.pages > 1;
    const pairs = m === 'home' && this.news.revealing ? [['SPACE', 'show all'], ['SHIFT', 'street']] : homePages ? [['ARROWS', 'pages'], ['SPACE', this.news.page + 1 < this.news.pages ? 'next' : 'continue'], ['SHIFT', 'street']] : m === 'home' ? [['SPACE', 'continue']] : m === 'store' ? [['ARROWS', 'look'], ['SHIFT', 'back'], ['ESC', 'options']] : m === 'hearth' ? (typeof Trophies !== 'undefined' && Trophies.list().length ? [['ARROWS', 'look']] : []).concat([['SHIFT', 'back'], ['ESC', 'options']]) : (none ? [] : [['ARROWS', 'choose']]).concat(verb ? [['SPACE', verb]] : [], this.up() ? [['SHIFT', 'back']] : [['ESC', 'options']]);
    if (tabs) pairs.splice(1, 0, ['Q', ''], ['E', 'tabs']); else if (m === 'archive' && rows.length > 8) pairs.splice(1, 0, ['Q', ''], ['E', 'next act']); else if (m === 'dest' && this.lookN) pairs.splice(1, 0, ['A', ''], ['D', 'enemies']);
    if (m === 'dest' && cur.dest && this.previewFor(cur.dest).length > 1) pairs.splice(1, 0, ['Q', ''], ['E', 'preview']);
    if (m === 'craft' && cur.gear && typeof CraftTabs !== 'undefined' && CraftTabs.recipients(cur.gear).length > 1) pairs.splice(-1, 0, ['TAB', 'fighter']);
    const say = homePages ? 'Discoveries from this run.' : m === 'home' ? 'Back in town.' : m === 'store' ? 'Materials and gear brought home from runs.' : m === 'hearth' ? 'News from town, beaten elites and bosses, and records.' : townSay(this, m, none ? null : cur);
    TK.foot(say, pairs, this.denyT, this.msg);
    TK.version();
    coverOpen(open, this.backDir ? -1 : 1);
  },
  // (v0.41.0) A weapon in its owner's hands (plan 13): they do their victory with it each time a new piece is
  // picked, then hold the pose, in a light of its rarity. Looks.over only lasts for this drawing.
  drawWeaponOn(id, cx, floor, open) {
    const G = GEAR[id]; if (!G || G.slot !== 'weapon' || !WEAPON_LOOKS[id]) return false;
    const kind = G.who || 'hero', g = UI.g, now = App.wall, k = uiEase(open - 0.1, 0.2);
    // Fit the complete victory pose inside the preview, including the sword
    // sweep and raised rapier or lantern. Keep one scale throughout a pose.
    const scale = ['hero', 'duelist', 'healer'].includes(kind) ? 1.5 : 2;
    if (kind === 'hero' || kind === 'duelist') cx -= 16;
    if (kind === 'hero') floor -= 14; // The trailing scarf swings below his feet.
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
    g.save(); g.translate(cx, floor); g.scale(scale, scale); sprDraw(g, st, 0, 0, { alpha: k }); g.restore();
    return true;
  },

  // (v0.83.0) the Gate: the chosen fighter standing in the empty foot of the panel, holding what they wear (their
  // victory pose, played once as they are picked), in a warm glow
  drawFighterOn(kind, cx, floor, open) {
    if (typeof vicSprite !== 'function') return;
    const g = UI.g, now = App.wall, k = uiEase(open - 0.1, 0.2);
    if (this.figKind !== kind) { this.figKind = kind; this.figT = now; }
    const S = this.figS = this.figS || {}, t = Math.max(0, now - this.figT - 0.05);
    const st = vicSprite(S[kind] = S[kind] || {}, kind, t);
    g.save(); g.globalAlpha = k * 0.18;
    const rg = g.createRadialGradient(cx, floor - 44, 4, cx, floor - 44, 60);
    rg.addColorStop(0, '#ff9a4a'); rg.addColorStop(1, 'rgba(255,154,74,0)');
    g.fillStyle = rg; g.fillRect(cx - 60, floor - 104, 120, 120);
    g.globalAlpha = k * 0.5; uiBox(cx - 18, floor - 2, 36, 3, '#05030a');
    g.restore();
    g.save(); g.scale(2, 2); sprDraw(g, st, Math.round(cx / 2), Math.round(floor / 2), { alpha: k }); g.restore();
  },

  // (plan 40) a long list: tilted rows, the chosen one a steel blade (TK.list); a short menu: the big command list
  drawRows(t, w, open, selT) {
    const L = this.layout(), m = this.mode, deny = uiDeny(w - (this.denyT === undefined ? -9 : this.denyT));
    if (TK_CMD[m]) return this.drawCmd(open, selT);
    if (!L.rows.length) {
      const k = ease(open, 0.2), x = this.LX + Math.round((1 - k) * -40);
      TK.card(x, TK.LIST_TOP, this.LW, 44, { lean: 8 });
      uiWrap(townSay(this, m, null), x + 18, TK.LIST_TOP + 18, this.LW - 34, { color: HY.dim });
      return;
    }
    TK.list({ rows: L.rows, x: this.LX, y: L.yOf(L.first), w: this.LW, h: L.h, gap: L.gap, first: L.first, last: L.last, sel: this.sel, selT, open: typeof CraftTabs !== 'undefined' && CraftTabs.shown(this) ? Math.min(open, UIA.since('craft.tab', CraftTabs.cur) + 0.12) : open, deny,
      dim: r => (r.gear && !r.known) || (m === 'break' && r.piece && this.isWorn(r.piece)) || r.shut || (r.kind && !r.met) || (r.art && !artsKnown(r.who, r.art)) || (r.trade && (Bank.items[r.trade] || 0) < TRADE_N),
      draw: (r, i, x, y, rw, h, on) => townRow(this, m, r, x, y, rw, h, on) });
    // more above or below
    const R = this.LX + this.LW - 2;
    if (L.first > 0) uiText('more above', R, TK.LIST_TOP - 4, { color: HY.dim, align: 'right' });
    if (L.last < L.rows.length) uiText('more below', R, L.yOf(L.last) - 1, { color: HY.dim, align: 'right' });
  },
  // the short menus: a fighter's three slots, skills and ultimate charge (kit); the Forge's and the stall's work
  drawCmd(open, selT) {
    const m = this.mode, rows = this.rows();
    let items;
    if (m === 'kit') items = rows.map(r => r.slot ? { k: (r.slot === 'weapon' ? WEAPON_NAME[Bank.who] : SLOT_NAME[r.slot]).toUpperCase(), tag: r.piece ? gearName(r.piece) : 'nothing equipped' }
      : r.artsRow ? { k: 'SKILLS', tag: Fresh.any('art.') ? 'NEW' : artsOf(Bank.who).skills.length + ' equipped' }
      : { k: 'ULTIMATE CHARGE', tag: OD_MODES[odModeOf(Bank.who)].name });
    else items = rows.map(r => ({ k: r.label.toUpperCase(), tag: r.party && typeof Ups !== 'undefined' && Ups.waiting().length ? 'PICK AN UPGRADE' : r.label === 'Craft' && Fresh.keys().some(k => k.startsWith('print.') && Fresh.is(k) && (GEAR[k.slice(6)].slot === 'charm') === (m === 'stall')) ? 'NEW' : typeof TownReady !== 'undefined' ? TownReady.tag(r.label, m) : '' }));          // (v0.86.0)
    // the fighter being outfitted, standing under their list
    if (m === 'kit') { const nm = `full.${Bank.who}.stand`, im = pic(nm, 1); if (im) { const k = back(open - 0.2, 0.3); posed(UI.g, nm, 1, Math.round(206 - im.width / 2 - (1 - k) * 60), 320 - im.height, {}); } }
    TK.cmd(items, { x: 22, y: 70, step: 38, stag: 8, slope: -0.05, side: 1, n: 2, n2: m === 'kit' ? 2 : 3, minW: 190, maxW: 286 }, this.sel, selT, open);
  },
  // a piece's name with its rarity's gems, at a baseline
  pieceName(id, lv, x, y, on, tile) {          // (2026-12-13: with its picture, js/itemicons.js)
    return itemLabel(id, x, y, { lv, tile, col: on ? '#ffffff' : undefined });
  },

  // A piece in full: name, kind, stats, effect. next: also what the next temper step gives. Returns
  // the y under it.
  drawPiece(id, lv, x, y, w, o = {}) {
    const G = GEAR[id], S = gearStat(G, lv), N = o.next && lv < gearLimit(G) ? gearStat(G, lv + 1) : null;
    this.pieceName(id, lv, x, y, false, true);
    // (2026-12-13) what it is and who can equip it, in their colour; armor and charms say anyone
    const FR = itemFor(id), w0 = uiText(FR.text, x, y + 14, { color: FR.col }) || uiTextW(FR.text);
    uiText(RARITY[G.rar].name + (G.relic ? ' relic' : ''), x + w0 + 8, y + 14, { color: itemTierInk(G.rar) });
    y += 2;
    y += 27;
    if (o.compact) y = uiWrap(Object.keys(S).map(k => statText(k, S[k])).join('    '), x, y, w, { color: HY.cream });
    else for (const k in S) {
      const idle = o.who && !lvUses(o.who, k);          // (2026-12-22: a charm's stat this fighter has no use for)
      uiText(statText(k, S[k]) + (idle ? '   ' + KITS[o.who].name + ' does not use it' : ''), x, y, { color: idle ? HY.faint : HY.cream });
      if (N && N[k] !== S[k]) uiText('>  +' + N[k] + (k === 'crit' || k === 'cdmg' ? '%' : ''), x + 86, y, { color: HY.gold });
      y += 11;
    }
    y += 3;
    const text = gearText(G, lv);
    if (text) y = uiWrap(text, x, y, w, { color: HY.gold });
    else { uiText(G.rar === 1 && G.slot !== 'charm' ? 'Stats only. Effects start at Rare.' : 'No special effect.', x, y, { color: HY.faint }); y += 11; }
    // what +5 will do to the effect, while tempering toward it
    if (o.next && lv < TEMPER_MAX && G.text5) {
      // Keep the full description when equipped. In a side-by-side upgrade
      // preview, skip sentences already printed immediately above.
      const sentences = s => s.split(/(?<=\.) +/);
      const base = sentences(text);
      const added = sentences(G.text5).filter(s => !base.includes(s)).join(' ');
      y += 2;
      uiText('AT +' + TEMPER_MAX, x, y, { color: HY.hot[2], track: 1 });
      y = uiWrap(added || G.text5, x, y + 11, w, { color: HY.dim });
    }
    return y;
  },

  // a cost: materials as have / need, then embers; what is short is red (red only ever means "can't")
  drawCost(needs, embers, x, y, w, title, compact = false) {
    uiText(title, x, y, { color: HY.hot[2], track: 1 }); y += 12;
    const cols = compact && needs.length > 1 ? 2 : 1, cw = cols === 2 ? Math.floor((w - 12) / 2) : w;
    needs.forEach(([id, n], i) => {
      const have = Bank.items[id] || 0, count = have + ' / ' + n;
      const cx = x + (i % cols) * (cw + 12), cy = y + Math.floor(i / cols) * 13;
      // (v0.83.0) the recipe names what it needs, even before one is found (faint until then): no "? ? ?" rows
      itemLabel(id, cx, cy, { col: itemHad(id) ? undefined : HY.faint, dim: !itemHad(id), maxWidth: cw - uiTextW(count) - 4 });
      uiText(count, cx + cw, cy, { color: have < n ? '#e8503a' : HY.cream, align: 'right' });
    });
    y += Math.ceil(needs.length / cols) * 13;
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
    uiText(max ? 'highest level' : R.xp + ' / ' + need + ' to next level', x + w, y, { color: HY.dim, align: 'right' });
    uiBox(x, y + 4, w, 2, '#2a1a14'); if (!max) uiBox(x, y + 4, Math.round(w * R.xp / need), 2, HY.hot[1]);
    // (v0.59.0) what they grow best in, so the bonus can be aimed (their three likeliest stats)
    const G = LV_GROWTH[kind]; if (G) uiText('Grows best in: ' + Object.keys(G).sort((a, b) => G[b] - G[a]).slice(0, 3).map(k => STAT_NAME[k]).join(', '), x, y + 15, { color: HY.dim });
    return y + (G ? 25 : 14);
  },

  drawHero(x, y, cur, alt, who = Bank.who) {          // (v0.86.1: GEAR_UP / GEAR_DOWN mark what a piece would change)
    const val = (H, k) => (k === 'hp' ? H.hp : H.st[k]), fmt = (k, v) => (k === 'cdmg' ? 'x' + (CRIT_BASE + v / 100).toFixed(2) : v + (k === 'crit' ? '%' : ''));
    const base = heroWith([]);
    ['hp', 'str', 'mag', 'def', 'res', 'spd', 'crit', 'cdmg'].filter(k => lvUses(who, k)).forEach((k, i) => {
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
    const g = UI.g, m = this.mode, rows = this.rows(), r = rows[clamp(this.sel, 0, rows.length - 1)], X = this.DX, W = this.DW, x = X + 28, tw = W - 48;
    // Keep the fighter targets on the card while it slides in.
    const slide = Math.round((1 - ease(open - 0.06, 0.24)) * 70);
    g.save(); g.translate(slide, 0);
    // (an Archive page is the longest: its card starts higher, under the embers)
    const CY = m === 'archive' ? 46 : 62, CH = 318 - CY;
    TK.card(X, CY, W, CH);
    // a piece just forged or tempered: the card's edge flares for a moment
    const fl = this.flash ? w - this.flash.t0 : 9;
    if (fl >= 0 && fl < 0.3 && uiMotion()) for (let j = 0; j < CH; j += 2) uiBox(X + Math.round(14 * (1 - j / CH)) - 2 - Math.round(fl * 30), CY + j, 3 + Math.round(fl * 30), 1, fl < 0.1 ? '#ffffff' : HY.hot[1]);
    let y = CY + (m === 'archive' ? 18 : 20);
    const worn = wornNow(), H = fighterWith(Bank.who, worn);
    // A completed Archive page has two rows of affinities, learned lore, notes and the drop list.
    const head = s => { uiText(s, x, y, { color: HY.hot[2], track: 2 }); y += m === 'archive' ? 11 : 13; };
    const line = () => { uiBox(x, y - 4, tw, 1, HY.hot[4]); y += m === 'archive' ? 6 : 9; };
    if (m === 'town') {
      const P = r && r.place;
      if (P && r.shut) { head(P.name.toUpperCase()); y = uiWrap(TOWN_WAITS[P.id] + '.', x, y, tw, { color: HY.body }) + 8; line(); }
      head('AT HOME');
      const mats = itemCount(Bank.items), prints = Object.keys(GEAR).filter(id => !GEAR[id].relic && !GEAR[id].base), known = prints.filter(id => Bank.knows(id)).length;
      [['Embers', Bank.embers], ['Materials', mats], ['Gear', Bank.gear.length], ['Blueprints', known + ' of ' + prints.length], ['Runs', Bank.runs], ['Areas cleared', Bank.wins]].forEach(([a, b]) => {
        uiText(a, x, y, { color: HY.body }); uiText(String(b), x + 150, y, { color: HY.cream, align: 'right' }); y += 11;
      });
      y += 6; line(); head('EQUIPPED');
      for (const s of wearSlots(Bank.who)) {
        const p = Bank.wornPiece(s);
        uiText(SLOT_NAME[s], x, y, { color: HY.dim });
        if (p) this.pieceName(p.id, p.lv, x + 46, y, false); else uiText('nothing', x + 46, y, { color: HY.faint });
        y += 12;
      }
      y += 5; line(); head(KITS.hero.name.toUpperCase());
      this.drawHero(x, y, H);
    } else if (m === 'gate' && r && r.face) {
      // (v0.57.6) a face picked out: their level and stats, and what they wear
      const kind = r.face;
      head(KITS[kind].name.toUpperCase());
      y = this.drawLevel(kind, x, y, tw) + 2;
      y = this.drawHero(x, y, fighterWith(kind, wornNowOf(kind)), null, kind) + 6; line();
      for (const s of wearSlots(kind)) {
        const p = Bank.piece(Bank.wornOf(kind)[s]);
        uiText((s === 'weapon' ? WEAPON_NAME[kind] : SLOT_NAME[s]).toUpperCase(), x, y, { color: HY.hot[2], track: 1 });
        if (p) this.pieceName(p.id, p.lv, x + 70, y, false); else uiText('nothing', x + 70, y, { color: HY.faint });
        y += 13;
      }
    } else if (m === 'gate' && r && r.party) {
      // (2026-12-11) Party: everyone in a short list, their level and weapon
      head('THE PARTY');
      for (const kind of ['hero'].concat(partyOf())) {
        const w = Bank.piece(Bank.wornOf(kind).weapon), on = this.figAt() === kind;
        uiText(KITS[kind].name.toUpperCase(), x, y, { color: on ? '#ffffff' : HY.hot[2], track: 1 });
        uiText('LV ' + Levels.level(kind), x + 70, y, { color: on ? HY.cream : HY.dim });
        if (w) this.pieceName(w.id, w.lv, x + 110, y, on); else uiText('no weapon', x + 110, y, { color: HY.faint });
        y += 14;
      }
    } else if (m === 'gate') {
      // Set out: what everyone's gear does on the run
      head('SPECIAL EFFECTS');
      const fx = [];
      for (const kind of ['hero'].concat(partyOf())) for (const q of wornNowOf(kind)) { const s = gearText(GEAR[q.id], q.lv); if (s) fx.push(KITS[kind].name + ': ' + s); }
      if (!fx.length) uiWrap('None. Only rare gear and better has one.', x, y, tw, { color: HY.faint });
      for (const s of fx) { if (y > 296) break; y = uiWrap(s, x, y, tw, { color: HY.gold }) + 2; }
    } else if (m === 'dest' && r && r.dest && this.drawDest) {
      // (plan 40) the act's name across the top of the card
      const acts = this.previewFor(r.dest), D = acts.find(d => d.id === this.previewAct) || acts[0];
      if (!D) return;
      {
        const many = typeof destKinds === 'function' && destKinds(D.id).length > 10;
        const [aa, nm] = [D.label.split(': ')[0], D.label.split(': ').slice(1).join(': ')], k = back(UIA.since('town.destcard', D.id), 0.28);
        uiText(aa.toUpperCase(), x, y, { color: HOT[1], track: 1 });
        if (!many) { txt(g, nm.toUpperCase(), x + Math.round((1 - k) * 30), y + 5, 2, CREAM, { outline: INK }); y += 30; } else { uiText(nm.toUpperCase(), x + tw, y, { color: CREAM, align: 'right' }); }
        y += 18;
      }
      this.drawDest(D.id, x, y, tw, open);          // (2026-12-10) the act's foes and their drops (js/destfoes.js)
    } else if (m === 'kit' || m === 'pick') {
      // the hero as he would set out; while choosing a piece, what wearing it would change
      let alt = null;
      if (m === 'pick' && r) { const set = SLOTS.map(s => (s === this.slot ? (r.piece || null) : Bank.wornPiece(s))).filter(Boolean).map(p => ({ id: p.id, lv: p.lv })); alt = fighterWith(Bank.who, set); }
      head(alt ? 'BEFORE > AFTER' : KITS[Bank.who].name.toUpperCase());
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
        uiWrap('Breaking an enemy, beating one and blocking clean fill it a little too. More ways to fill it are learned by fighting.', x, y, tw, { color: HY.dim });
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
        uiWrap(odModeOf(Bank.who) === r.odMode ? 'In use.' : 'Space: fill the ultimate this way instead.', x, y, tw, { color: HY.dim });
      }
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
        uiText(moveCostTag(M).toLowerCase(), x + tw, y - 13, { color: HY.dim, align: 'right' });
        y = uiWrap(M.hint || '', x, y, tw, { color: HY.body }) + 4;
        if (M.note) y = uiWrap(M.note, x, y, tw, { color: HY.gold }) + 4;
        for (const e of echoLines(M)) for (const l of uiWrapLines(e.s, tw)) { uiTextTint(l, x, y, { color: HY.cream }); y += 11; }
        y += 4; line();
        y = uiWrap(KITS[r.who].name + ' has ' + L.skills.length + ' of ' + A.max + ' skills and one ultimate equipped.', x, y, tw, { color: HY.dim });
      }
    } else if (m === 'forge') {
      head('THE SMITH');
      y = uiWrap('Crafting costs materials and embers. Each crafted piece has exactly the stats shown.', x, y, tw, { color: HY.body }) + 6;
      y = uiWrap('Common recipes are known from the start. Blueprints brought home unlock more.', x, y, tw, { color: HY.dim }) + 4;
      y = uiWrap(townOpen('stall') ? "The smith makes weapons and armor. The Charm-maker's Stall makes charms." : "The smith makes charms until the Charm-maker's Stall opens.", x, y, tw, { color: HY.dim }) + 8;
      line(); y = this.drawMade(x, y, tw, G => G.slot !== 'charm' || !townOpen('stall'));
      line(); head('MATERIALS OWNED');
      const B = itemList(Bank.items), fit = Math.max(2, Math.floor((318 - y) / 14)) * 2;
      if (B.length) { uiItems(B.slice(0, B.length > fit ? fit - 1 : fit), x, y, { w: tw, cols: 2 }); if (B.length > fit) uiText('and ' + (B.length - fit + 1) + ' more', x + Math.floor(tw / 2), y + (fit / 2 - 1) * 14, { color: HY.dim }); } else uiWrap('No materials yet. Enemies drop materials. To keep every material, clear the area or press H on the map to go home. A lost run still keeps the common materials and one more item.', x, y, tw, { color: HY.faint });
    } else if (m === 'stall') {
      head('THE CHARM-MAKER');
      y = uiWrap('Any fighter can equip a crafted charm. Charms are tempered and broken down at the Forge.', x, y, tw, { color: HY.body }) + 6;
      y = uiWrap(TRADE_N + ' matching materials trade for 1 of the next grade. Area 6 Epics trade for Heartstones.', x, y, tw, { color: HY.dim }) + 8;
      line(); y = this.drawMade(x, y, tw, G => G.slot === 'charm');
      line(); head('MATERIALS OWNED');
      const B = itemList(Bank.items), fit = Math.max(2, Math.floor((318 - y) / 14)) * 2;
      if (B.length) { uiItems(B.slice(0, B.length > fit ? fit - 1 : fit), x, y, { w: tw, cols: 2 }); if (B.length > fit) uiText('and ' + (B.length - fit + 1) + ' more', x + Math.floor(tw / 2), y + (fit / 2 - 1) * 14, { color: HY.dim }); } else uiWrap('No materials yet.', x, y, tw, { color: HY.faint });
    } else if (m === 'trade' && r) {
      const A = ITEMS[r.trade], Z = ITEMS[r.to], have = Bank.items[r.trade] || 0, item = (id, yy) => itemLabel(id, x, yy, { tile: true });
      head('GIVE ' + TRADE_N);
      item(r.trade, y); uiText(have + ' / ' + TRADE_N, x + tw, y, { color: have < TRADE_N ? '#e8503a' : HY.cream, align: 'right' }); y += 18;
      head('GET 1');
      item(r.to, y); uiText('have ' + (Bank.items[r.to] || 0), x + tw, y, { color: HY.dim, align: 'right' }); y += 18;
      line();
      const source = A.from && KITS[A.from] ? 'Both materials come from the ' + KITS[A.from].name.replace(/^The /, '') + '. ' : A.where ? A.where.split('.')[0] + '. ' : '';
      y = uiWrap(source + 'A trade costs no embers and cannot be undone.', x, y, tw, { color: HY.body }) + 8;
      // the pieces that ask for what he would get
      const uses = Object.keys(GEAR).filter(id => Bank.knows(id) && (GEAR[id].needs || []).some(n => n[0] === r.to));
      if (uses.length) { head('USED IN'); y += 2; for (const id of uses.slice(0, 7)) { this.pieceName(id, 0, x, y, false); y += 13; } }
    } else if (m === 'archive' && r) {
      const K = KITS[r.kind], S = Object.assign({}, STATS0, K.stats), D = dropsOfFoe(r.kind).filter(id => ITEMS[id]);
      if (!r.met) {
        head('? ? ?');
        uiWrap('Fight this enemy to add it to the Archive.', x, y, tw, { color: HY.faint });
      } else {
        // (polish, 2026-12-23) its picture at the top right, and where it is met; the numbers stand beside it
        const AN = typeof archerNote === 'function' && archerNote(r.kind), PW = 56, at = bookPlace(r.kind), nw = tw - PW - 10, boss = foeRank(r.kind) > 1;
        slab(g, x + tw - PW + 3, y - 7, PW, 48, 5, HY.hot[4]); slab(g, x + tw - PW, y - 10, PW, 48, 5, '#453642');
        g.save(); g.beginPath(); g.moveTo(x + tw - PW + 5, y - 10); g.lineTo(x + tw + 5, y - 10); g.lineTo(x + tw, y + 38); g.lineTo(x + tw - PW, y + 38); g.closePath(); g.clip(); bookFace(r.kind, x + tw - PW, y - 11, PW + 4, 50); g.restore();
        const title = K.name.toUpperCase(), rank = boss ? 'BOSS' : ELITE_KIND[r.kind] ? 'ELITE' : '';
        const track = uiTextW(title, { track: 2 }) + uiTextW(rank) + 8 > nw ? 0 : 2;
        uiText(title, x, y, { color: HY.hot[2], track });
        if (rank) uiText(rank, x + nw, y, { color: boss ? '#ff9a6a' : HY.gold, align: 'right' });
        uiText((at ? at + '  ·  ' : '') + 'met ' + r.met.met + '  ·  beaten ' + r.met.felled, x, y + 11, { color: HY.dim }); y += 24;
        const c3 = Math.floor(nw / 3);
        [['HP', K.hp], ['STR', S.str], ['DEF', S.def], ['RES', S.res], ['SPD', S.spd], ['Stagger', K.stagger]].forEach(([a, b], i) => {
          const cx = x + (i % 3) * c3, cy = y + Math.floor(i / 3) * 11;
          uiText(a, cx, cy, { color: HY.dim }); uiText(String(b), cx + c3 - 10, cy, { color: HY.cream, align: 'right' });
        });
        y += AN ? 23 : 27;
        // (v0.25.0) plates: how many, what each takes off a blow, and what breaks them
        if (K.plates) { uiText('Plates', x, y, { color: HY.dim }); uiText(K.plates.n + ' with ' + K.plates.each + ' Plate each', x + 136, y, { color: HY.cream, align: 'right' }); uiText('broken by Sunder', x + tw, y, { color: HY.dim, align: 'right' }); y += 11; }
        // (v0.25.0, plan 04 section 8) its elements: what the party has found by trying them (Bank.aff, from
        // the engine's notes); an element never tried on it stays unknown
        line(); head('ELEMENTS');
        // (only the ones tried on it: no rows of question marks)
        const els = ARCHIVE_ELS.filter(([el]) => Bank.affOf(r.kind, el));
        if (!els.length) uiText('No elements tried yet.', x, y, { color: HY.faint });
        els.forEach(([el, name, col], i) => {
          const k = Bank.affOf(r.kind, el), cx = x + (i % 3) * Math.floor(tw / 3), cy = y + Math.floor(i / 3) * 11;
          uiBox(cx, cy - 6, 3, 6, col); uiText(name, cx + 6, cy, { color: HY.cream });
          uiText(k === 'weak' ? 'weak' : k === 'resist' ? 'resists' : 'normal', cx + Math.floor(tw / 3) - 8, cy, { color: k === 'weak' ? '#ff9a6a' : k === 'resist' ? '#9a98ae' : HY.dim, align: 'right' });
        });
        y += (els.length > 3 ? 11 : 0) + (AN ? 9 : 14); line(); head('MOVES');
        // Split earlier on pages with notes so the drops stay inside the card.
        const mv = K.moves.filter((id, i, L) => L.findIndex(q => MOVES[q].name === MOVES[id].name) === i);          // (a move with two versions is one line)
        const more = mv.length > 16 ? mv.length - 15 : 0; if (more) mv.length = 15;          // (the Collector and everything he has borrowed)
        const two = mv.length > (AN ? 3 : 4), half = Math.ceil(mv.length / 2), cw = two ? Math.floor(tw / 2) - 6 : tw, lh = two ? 10 : 11;
        mv.forEach((id, i) => {
          const cx = x + (two && i >= half ? cw + 12 : 0), cy = y + (two ? (i >= half ? i - half : i) : i) * lh;
          uiText(MOVES[id].name, cx, cy, { color: HY.cream }); uiText(foeHits(id), cx + cw, cy, { color: HY.dim, align: 'right' });
        });
        if (more) uiText('and ' + more + ' more', x + cw + 12, y + (half - 1) * lh, { color: HY.dim });
        y += (two ? half : mv.length) * lh + (AN ? 0 : 3);
        // (v0.44.0) the lore the archer can learn from it: its name once she has it, "? ? ?" until then
        const LO = typeof LORE !== 'undefined' && LORE[r.kind];
        if (LO && ((Bank.lore || {}).archer || []).includes(LO.move)) {
          const has = ((Bank.lore || {}).archer || []).includes(LO.move);
          uiText(KITS.archer.name + "'s lore", x, y, { color: HY.dim });
          uiText(has ? MOVES[LO.move].name + '  (watched: ' + MOVES[LO.from].name + ')' : '? ? ?', x + tw, y, { color: has ? '#b8f08a' : HY.faint, align: 'right' });
          y += 12;
        }
        // (plan 27, lore pages) what the archer has to say about it, once she has studied one (js/archer-notes.js)
        if (AN) { line(); head(KITS.archer.name.toUpperCase() + "'S NOTES"); y = uiWrap(AN, x, y, tw, { color: '#b8f08a' }, 10); }
        // (2026-12-23) what an optional boss gives when it is beaten: a weapon of its own, not materials
        const GV = typeof ROAD_GIVES !== 'undefined' && r.met.felled ? (ROAD_GIVES[r.kind] || []).filter(i => ITEMS[i] && ITEMS[i].gear) : [];
        if (GV.length || D.length) {
          const left = this.LX + 18, right = this.LX + this.LW - 14, drops = D.filter(id => r.met.drops[id]);
          TK.card(this.LX, 226, this.LW, 92, { lean: 8 });
          y = 241;
          if (GV.length) {
            TK.head('FIRST WIN REWARD', left, y); y += 13;
            for (const i of GV) {
              itemLabel(i, left, y, { text: GEAR[ITEMS[i].gear].name });
              if (Bank.gear.some(p => p.id === ITEMS[i].gear)) uiText('owned', right, y, { color: HY.dim, align: 'right' });
              y += 13;
            }
            y += 2;
          }
          if (D.length) {
            TK.head('DROPS', left, y); y += 12;
            if (!drops.length) uiText('No drops found yet.', left, y, { color: HY.faint });
            for (const id of drops) {
              itemLabel(id, left, y, { gems: false });
              uiText('have ' + (Bank.items[id] || 0), right, y, { color: HY.dim, align: 'right' });
              uiText(Math.round(dropChance(r.kind, id) * 1000) / 10 + '% chance', right - 52, y, { color: HY.cream, align: 'right' });
              y += 12;
            }
          }
        }
      }
    } else if (m === 'craft' && r) {
      const G = GEAR[r.gear];
      if (r.known) {
        const on = this.drawWeaponOn(r.gear, X + W - 58, y + 92, open);
        y = Math.max(this.drawPiece(r.gear, 0, x, y, on ? tw - 104 : tw, { compact: true }) + 4, on ? y + 104 : 0); line();
        y = this.drawCost(G.needs, G.embers, x, y, tw, 'NEEDS', true) + 4;
        if (typeof CraftTabs !== 'undefined') CraftTabs.compare(r.gear, 0, x, y, tw, 309, slide);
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
      const asc = nextAscension(p);
      if (asc) {
        const why = asc.locked ? 'Clear Area ' + asc.rank + ' to unlock' : Bank.embers + ' / ' + asc.embers + ' embers';
        uiText('ASCEND ' + asc.name, x, y, { color: HY.gold, track: 1 });
        uiText(why, x + 94, y, { color: asc.locked ? HY.dim : Bank.embers < asc.embers ? '#ff9888' : CREAM });
      } else if (p.lv >= TEMPER_MAX) uiText(G.slot === 'charm' ? 'Fully tempered.' : 'Fully ascended.', x, y, { color: HY.gold });
      else { const C = temperCost(G, p.lv); this.drawCost(C.needs, C.embers, x, y, tw, 'TO +' + (p.lv + 1)); }
    } else if (m === 'break' && r) {
      const p = r.piece, G = GEAR[p.id], on = this.drawWeaponOn(p.id, X + W - 58, y + 92, open);
      y = Math.max(this.drawPiece(p.id, p.lv, x, y, on ? tw - 104 : tw) + 8, on ? y + 104 : 0); line();
      head('RETURNS');
      uiItems(breakYield(G), x, y, { w: tw, cols: 1 });
    } else if (r && r.drill) {
      const k = r.foe, moves = k && YardDrill.moves(k);
      head(k ? foeLabel(k).toUpperCase() : 'ATTACK PRACTICE');
      if (k) {
        bookFace(k, x, y, 56, 48);
        const hits = r.move && MOVES[r.move].blows.filter(b => b.input === 'guard').length;
        y = Math.max(y + 62, uiWrap(r.move ? r.label + '  /  ' + hits + (hits === 1 ? ' hit' : ' hits') : 'Attacks to practice: ' + moves.length, x + 65, y + 14, tw - 65, { color: HY.cream }) + 8);
        line();
      }
      y = uiWrap(r.move ? 'Watch for the tell. Block with Space or dodge with Shift. The same attack repeats after a short break.' : k ? moves.map(id => MOVES[id].name).slice(0, 5).join('  /  ') : 'Choose an enemy and practice one attack at a time. Each attempt starts at full HP with the same timing.', x, y, tw, { color: HY.body }) + 10;
      line();
      uiWrap('R: retry. T: choose another attack. Practice gives no rewards and costs nothing.', x, y, tw, { color: HY.dim });
    } else if (m === 'yard' && r && r.course) {
      // (v0.20.0) the master's lessons; (v0.20.1) in courses, each but the first with a reward the first time
      const c = r.course, R = c.reward, learned = courseLearned(c) || (c.required && Bank.story.tutorial);
      head(c.name.toUpperCase());
      y = uiWrap(c.teaches + ' The sparring master teaches one lesson at a time against the golem.', x, y, tw, { color: HY.body }) + 6;
      line();
      if (R) {
        head(learned ? 'REWARD EARNED' : 'FIRST CLEAR REWARD');
        y = uiWrap('Pass every lesson in this course to earn the reward. A lesson skipped after three misses does not count.', x, y, tw, { color: HY.dim }) + 4;
        uiText(R.embers + ' embers', x, y, { color: learned ? HY.dim : HY.hot[2] }); y += 12;
        uiItems(Object.entries(R.items || {}), x, y, { w: tw, cols: 1 });
      } else uiWrap(learned ? 'Learned.' : 'The first lesson has no reward.', x, y, tw, { color: HY.dim });
    } else if (m === 'yard' && r && r.rematch) {
      // (polish, 2026-12-23) one of the elites and bosses met, as the Archive shows it (js/yardboss.js)
      const q = r.rematch, k = q.enc.kinds[0], K = KITS[k], PW = 56, seen = Bank.seen[k] || {};
      // Same encounter stats as YardBoss.start, before party-size scaling.
      const foe = runEnemy({ kind: k }, q.enc, q.kind, { act: q.act }, q.enc.scale, q.road);
      const S = Object.assign({}, STATS0, K.stats, foe.stats);
      slab(g, x + tw - PW + 3, y - 7, PW, 48, 5, HY.hot[4]); slab(g, x + tw - PW, y - 10, PW, 48, 5, '#453642');
      g.save(); g.beginPath(); g.moveTo(x + tw - PW + 5, y - 10); g.lineTo(x + tw + 5, y - 10); g.lineTo(x + tw, y + 38); g.lineTo(x + tw - PW, y + 38); g.closePath(); g.clip(); bookFace(k, x + tw - PW, y - 11, PW + 4, 50); g.restore();
      const title = r.label.toUpperCase(), track = uiTextW(title, { track: 2 }) > tw - PW - 8 ? 0 : 2;
      uiText(r2Fit(title, tw - PW - 8), x, y, { color: HY.hot[2], track });
      uiText('Area ' + Math.ceil(q.act / 3) + ', act ' + ((q.act - 1) % 3 + 1) + '  ·  ' + (q.road ? 'optional boss' : q.kind), x, y + 11, { color: HY.dim });
      uiText('met ' + (seen.met || 0) + '  ·  beaten ' + (seen.felled || 0), x, y + 22, { color: HY.dim }); y += 44; line();
      const c3 = Math.floor(tw / 3);
      [['HP', foe.hpMax ?? K.hp], ['STR', S.str], ['DEF', S.def], ['RES', S.res], ['SPD', S.spd], ['Stagger', foe.stagMax ?? K.stagger ?? 0]].forEach(([a, b], i) => { const cx = x + (i % 3) * c3, cy = y + Math.floor(i / 3) * 11; uiText(a, cx, cy, { color: HY.dim }); uiText(String(b), cx + c3 - 12, cy, { color: HY.cream, align: 'right' }); });
      y += 27; line();
      y = uiWrap((q.enc.solo ? heroName() + ' fights alone.' : 'The party fights with its current gear and skills.') + ' All ultimates start ready. There are no boons or rewards.', x, y, tw, { color: HY.body }) + 6;
      { const F1 = ((Bank.story || {}).yardFast || {})[yardKey(q)], F2 = k === 'rival' ? 0 : ((Bank.story || {}).fast || {})[sameFoe(k)]; if (F1 || F2) line(); if (F1) { uiText('Fastest win in the Yard', x, y, { color: HY.dim }); uiText(WinPlaque.clock(F1), x + tw, y, { color: '#ffe08c', align: 'right' }); y += 12; } if (F2) { uiText('Fastest win on a run', x, y, { color: HY.dim }); uiText(WinPlaque.clock(F2), x + tw, y, { color: HY.cream, align: 'right' }); y += 12; } }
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
      uiWrap((FIGHTS[r.fight].with ? 'Practice fight. ' + KITS[FIGHTS[r.fight].with].name + ' fights as an ally. ' + ROSTER_ROLE[FIGHTS[r.fight].with] + ' Gear is not used.' : 'Practice fight. Gear is not used.') + ' Practice gives no rewards and costs nothing. P shows how early or late each press is, R restarts, T returns to town.', x, y, tw, { color: HY.body });
    }
    g.restore();
  },

  // The Hearth, and the homecoming: the fire's lines on one slab. At the Hearth, every line heard so far
  // and the road's tally; coming home, the new lines and what is new in town, dealt in one at a time.
  // (2026-12-23) how many of the pieces the smith knows are owned: a bar to fill, of what has been found and nothing else
  drawMade(x, y, w, of) {
    const K = Object.keys(GEAR).filter(id => !GEAR[id].base && !GEAR[id].relic && GEAR[id].needs && of(GEAR[id]) && Bank.knows(id)), have = K.filter(id => Bank.gear.some(p => p.id === id)).length, all = K.length > 0 && have === K.length;
    uiText(all ? 'ALL PIECES OWNED' : 'PIECES OWNED', x, y, { color: all ? '#ffe08c' : HY.hot[2], track: 2 }); uiText(have + ' of ' + K.length + ' known', x + w, y, { color: all ? '#ffe08c' : HY.cream, align: 'right' });
    uiBar(x, y + 5, w, 3, K.length ? have / K.length : 0, all ? '#ffe08c' : HY.hot[2]); return y + 18;
  },
  // Lay out discoveries only after the return scene is assembled. Other town
  // unlocks (including the Dealer) can add news after home() returns.
  drawNews(x, y, w, open) {
    const N = this.news, step = 16;
    if (!N.news.length) return;
    if (!N.entries) {
      const rank = n => n.join ? 200 : n.open ? 100 : n.gear ? 10 + GEAR[n.gear].rar : 0;
      N.entries = N.news.slice().sort((a, b) => rank(b) - rank(a)).flatMap(n => {
        if (!n.archive) return [n];
        // Keep each name whole, including across a page break.
        const rows = [], label = 'New in the Archive';
        let names = '';
        for (const name of n.archive) {
          if (names && uiTextW(label) + 12 + uiTextW(names + ', ' + name) > w) {
            rows.push({ names }); names = '';
          }
          names += (names ? ', ' : '') + name;
        }
        if (names) rows.push({ names });
        return rows.map(r => ({ text: label, names: r.names }));
      });
      N.page = 0;
    }
    const fit = Math.max(1, Math.floor((309 - y - 32) / step) + 1);
    N.pages = Math.ceil(N.entries.length / fit);
    N.page = clamp(N.page, 0, N.pages - 1);
    uiBox(x, y, w, 1, HY.hot[4]);
    y += 14;
    uiText('NEW IN TOWN', x, y, { color: HY.hot[2], track: 2 });
    if (N.pages > 1) {
      const mid = x + w - 74;
      uiText((N.page + 1) + ' / ' + N.pages, mid, y, { color: HY.cream, align: 'center' });
      for (const d of [-1, 1]) {
        const bx = mid + d * 50, can = N.page + d >= 0 && N.page + d < N.pages;
        const over = can && App.mouse && Math.abs(App.mouse[0] - bx) < 23 && Math.abs(App.mouse[1] - y + 3) < 8;
        uiBox(bx - 23, y - 10, 46, 14, over ? HOT[3] : HY.coal[2]);
        uiText(d < 0 ? '< PREV' : 'NEXT >', bx, y, { color: can ? HY.cream : HY.faint, align: 'center' });
        if (can && TK.live()) hit(bx - 23, y - 10, 46, 14, () => {}, {
          id: 'home.news' + d, click: () => { if (this.mode === 'home' && this.news === N) this.turnNews(d); }
        });
      }
    }
    y += 18;
    const start = N.page * fit;
    N.entries.slice(start, start + fit).forEach((n, i) => {
      const q = N.browsing || !uiMotion() ? 1 : open - 0.3 - N.lines.length * 0.5 - i * 0.12;
      if (q <= 0) { N.revealing = true; return; }
      const fresh = q < 0.12, yy = y + i * step;
      if (n.gear) {
        this.pieceName(n.gear, 0, x, yy, fresh);
        uiText(n.text, x + w, yy, { color: HY.dim, align: 'right' });
      } else if (n.names) {
        if (!i || !N.entries[start + i - 1].names) uiText(n.text, x, yy, { color: HY.dim });
        uiText(n.names, x + uiTextW(n.text) + 12, yy, { color: HY.cream });
      } else uiText(n.text, x, yy, { color: fresh ? '#ffffff' : n.open ? '#ffd08a' : HY.cream });
    });
  },
  turnNews(d) {
    const N = this.news, p = clamp(N.page + d, 0, N.pages - 1);
    if (p !== N.page) { N.browsing = true; N.page = p; Sfx.play('uiMove'); }
  },
  drawHearth(open) {
    const g = UI.g, X = 18, W = 604, home = this.mode === 'home', wall = !home && typeof Trophies !== 'undefined' && Trophies.any(), x = X + 30, tw = wall ? 250 : W - 64;
    if (home) {
      if (this.news.browsing || !uiMotion()) open = 1e6;
      this.news.revealing = false;
    }
    g.save(); g.translate(0, Math.round((1 - ease(open - 0.04, 0.24)) * 30));
    TK.card(X, 60, W, 258, { color: 'rgba(20,14,15,0.86)' });
    if (wall) Trophies.draw(X + 306, 80, W - 340, open);
    let y = 80;
    let lines = home ? this.news.lines : HEARTH_LINES.filter(L => Bank.told[L.id]);
    uiText('BY THE FIRE', x, y, { color: HY.hot[2], track: 2 }); y += 16;
    if (!lines.length) y = uiWrap(home ? 'No news from town this time.' : 'No news yet. News from town appears here after a run.', x, y, tw, { color: HY.faint }) + 6;
    // Use the small portrait sheets when a long list shares the card with two stories.
    // coming home, 32 in the Hearth's list. The party stands left of the line, keepers right of it.
    const P = home && (lines.length < 2 || this.news.news.length <= 3) ? 64 : 32, gap = P + 10;
    const rowH = L => {
      const n = uiWrapLines(L.text, L.who ? tw - gap : tw - 10).length * 11;
      return L.who ? Math.max(P, n + (home ? 12 : 2)) + (home ? 8 : 3) : n + 6;
    };
    if (!home) {   // the newest lines that fit above the tally; the oldest drop off the top
      let room = 280 - y, k = lines.length;
      while (k > 0 && room - rowH(lines[k - 1]) >= 0) room -= rowH(lines[--k]);
      lines = lines.slice(k);
    }
    lines.forEach((L, i) => {
      const k = home ? clamp((open - 0.2 - i * 0.5) / 0.3, 0, 1) : 1, h = rowH(L);
      if (home && k < 1) this.news.revealing = true;
      if (k <= 0) { y += h; return; }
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
      this.drawNews(x, y, tw, open);
    } else {
      const met = bookKinds().length;
      uiBox(x, 288, W - 64, 1, HY.hot[4]);
      uiText('TOTALS', x, 300, { color: HY.hot[2], track: 2 });
      uiText(`Runs ${Bank.runs}  ·  areas cleared ${Bank.wins}  ·  runs lost ${Bank.falls()}  ·  elites beaten ${Bank.elites}  ·  kinds of enemy met ${met}`, x, 312, { color: HY.body });
    }
    g.restore();
  },

  // The Storehouse: everything that has come home, on one slab.
  drawStore(open) {
    const g = UI.g, X = 18, W = 604;
    g.save(); g.translate(0, Math.round((1 - ease(open - 0.04, 0.24)) * 30));
    TK.card(X, 60, W, 258);
    const x0 = X + 30, colW = 190;
    // materials, by where they come from
    const groups = [['TUSKER', id => ITEMS[id].from === 'tusker'], ['DUSKWING', id => ITEMS[id].from === 'duskwing'], ['GOLEM', id => ITEMS[id].from === 'golem'], ['ESSENCES', id => ITEMS[id].kind === 'essence'], ['RAREST', id => ITEMS[id].kind === 'trophy' || ITEMS[id].kind === 'core']];
    let y = 80;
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
        itemLabel(id, x0, y, { text: itemShown(id), col: n ? undefined : HY.faint, dim: !n });          // (v0.56.0)
        uiText(n ? 'x' + n : '-', x0 + colW - 24, y, { color: n ? HY.cream : HY.faint, align: 'right' });
        y += 10;
      }
      y += 3;
    }
    if (!any) uiWrap('None yet. Monsters on the road drop them.', x0, y, colW - 20, { color: HY.faint });
    // gear owned
    const x1 = x0 + colW, own = this.owned();
    y = 80;
    uiText('GEAR', x1, y, { color: HY.hot[2], track: 2 }); y += 14;
    if (!own.length) y = uiWrap('None yet. The Forge makes it.', x1, y, colW - 20, { color: HY.faint });
    own.slice(0, 19).forEach(p => { this.pieceName(p.id, p.lv, x1, y, false); if (this.isWorn(p)) uiText('equipped', x1 + colW - 14, y, { color: HY.dim, align: 'right' }); y += 11; });
    if (own.length > 19) uiText('and ' + (own.length - 19) + ' more', x1, y, { color: HY.dim });
    // blueprints: the ones found, and how many are still out there
    const x2 = x1 + colW, all = Object.keys(GEAR).filter(id => !GEAR[id].relic && !GEAR[id].base), found = all.filter(id => Bank.knows(id) && !GEAR[id].known);
    y = 80;
    uiText('BLUEPRINTS', x2, y, { color: HY.hot[2], track: 2 }); y += 14;
    uiText('The smith knows ' + all.filter(id => GEAR[id].known).length + '.', x2, y, { color: HY.dim }); y += 11;
    uiText(found.length ? 'Found: ' + found.length : 'None found yet.', x2, y, { color: found.length ? HY.cream : HY.faint }); y += 12;
    for (const id of found.slice(0, 13)) { this.pieceName(id, 0, x2, y, false); y += 11; }
    g.restore();
  },
};

// (plan 42) each area's painting (docs/look/art-round2/area-views): the Destination screen and the first time out
const AREA_VIEW = { 1: 'area.road', 2: 'area.steppe', 3: 'area.top' };
// the first time the party sets out for an area, its painting with a few lines before the map (once per save)
const AREA_VIEW_LINES = {
  1: [{ text: 'From our roof you could follow the road past the shrine, across the lake, all the way up to the Abbey.' },
    { text: 'We used to count the lights in the windows. He\'d make me start over every time one moved.' }],
  2: [{ text: 'Past the mountain, everything is burnt flat. The ash is still warm under your boots.' },
    { text: 'The hole in the sky looks bigger from out here. And somewhere past the hills there\'s a dragon, and it\'s been eating the embers that fall.' }],
};
function areaViewThen(area, go) {
  const key = 'areaView' + area, pic = AREA_VIEW[area];
  if (Bank.story[key] || !AREA_VIEW_LINES[area] || !pic || !PicArt.has(pic) || typeof Cutscene === 'undefined') return go();
  Bank.story[key] = true; Bank.save();
  PORTRAIT_ART['scene.cs.' + pic] = PORTRAIT_ART[pic];
  CUTSCENES[key] = [{ pic, desc: '', lines: AREA_VIEW_LINES[area] }];
  Cutscene.play(key, go);
}
