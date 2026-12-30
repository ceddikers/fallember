'use strict';
// The Arena (docs/plan/86-arena.md): six rows of super bosses, fought with a run you've already finished. A place in town, open once area 1 is
// done. Its screens are js/arena-ui.js, the runs lying ready js/arena-ready.js, what you can win js/arena-gear.js and js/arena-calls.js, the
// fights themselves js/foes/ar-*.js (docs/plan/87 and 88).
//
//   ARENA       the eight tournaments and their rounds
//   ArenaBook   what's kept, beside the save and not in it: finished runs, the tournament under way, how far each has been, the prizes
//   Arena       a fight going on in here: the run it borrows, how a round starts, what happens after it, practice
//
// A round is fought with its own enemies (kinds) as soon as they're in KITS. Until then it's the one it is made from (now), stronger. A last
// round whose boss isn't built yet is left out, so that tournament has four.

const ARENA = [
  { id: 'stone', name: 'Stone', area: 1, lv: 7, legs: 1, rounds: [
    { id: 'golem', name: 'The Golem, Awake', kinds: ['arGolem'], field: 'arquarry', now: { name: 'The Sparring Golem', kinds: ['golem'], field: 'yard', hp: 12500, str: 40, spd: 30 } },
    { id: 'stag', name: 'The White Stag in Winter', kinds: ['arStag'], field: 'arwinter', now: { name: 'The White Stag', kinds: ['stag'], field: 'mistpine', hp: 13000, str: 42, spd: 32 } },
    { id: 'shaft', name: 'The Thing in the Shaft', kinds: ['arShaft'], field: 'arshaft', row: true, now: { name: 'The Thing on the Roof', kinds: ['roof'], field: 'mine', hp: 13500, str: 44, spd: 34 } },
    { id: 'sable', name: 'Sable, and Sable', kinds: ['arSable'], field: 'arclock', now: { name: 'Sable', kinds: ['sable'], field: 'abbey', hp: 15000, str: 45 } },
    { id: 'mammoth', name: 'The Old Mammoth', kinds: ['arMammoth'], field: 'arroad', row: true, last: true },
  ] },
  { id: 'fire', name: 'Fire', area: 2, lv: 13, legs: 2, rounds: [
    { id: 'outrider', name: 'The Outrider, at Full Gallop', kinds: ['arOutrider'], field: 'arwagon', now: { name: 'The Outrider', kinds: ['outrider', 'outhorse'], field: 'steppe', hp: 26000, str: 104 } },
    { id: 'sixshot', name: 'Six-Shot, Under the Stars', kinds: ['arSixshot'], field: 'arstars', now: { name: 'Six-Shot', kinds: ['sixshot'], field: 'hillsnight', hp: 28000, str: 100 } },
    { id: 'smith', name: 'The Ember Smith and the Long Sword', kinds: ['arSmith'], field: 'arhall', now: { name: 'The Ember Smith', kinds: ['smith'], field: 'hills', hp: 29000, str: 108, spd: 34 } },
    { id: 'blacksun', name: 'The Black Sun at Noon', kinds: ['arBlacksun'], field: 'arnoon', now: { name: 'The Black Sun', kinds: ['blackSun'], field: 'tornsky', hp: 32000, str: 100, spd: 34 } },
    { id: 'lion', name: 'The Lion and the Man', kinds: ['arLion'], field: 'argrass', last: true },
  ] },
  { id: 'sky', name: 'Sky', area: 3, lv: 19, legs: 3, rounds: [
    { id: 'surveyor', name: 'The Surveyor', kinds: ['arSurveyor'], field: 'arhills', now: { name: 'The Surveyor', kinds: ['surveyor'], field: 'tornedge', hp: 34000, str: 140, spd: 40 } },
    { id: 'eel', name: 'The Cloud Eel', kinds: ['arEel'], field: 'areel', row: true, now: { name: 'The Cloud Eel', kinds: ['cloudeel'], field: 'ridge', hp: 36000, str: 150, spd: 38 } },
    { id: 'haru', name: 'Lord Haru', kinds: ['arHaru'], field: 'archerry', now: { name: 'Lord Haru', kinds: ['haru'], field: 'gatebloom', hp: 40000, str: 150 } },
    { id: 'drummer', name: 'The Storm Drummer', kinds: ['arDrummer'], field: 'ardrums', now: { name: 'The Storm Drummer', kinds: ['drummer'], field: 'ridgenight', hp: 42000, str: 160 } },
    { id: 'spider', name: 'What Caught the Hills', kinds: ['arSpider'], field: 'arweb', row: true, last: true },
  ] },
  { id: 'salt', name: 'Salt', area: 4, lv: 25, legs: 4, rounds: [
    { id: 'diver', name: 'The Diver, All the Way Down', kinds: ['arDiver'], field: 'artrench', now: { name: 'The Diver', kinds: ['diver'], field: 'seafloor', hp: 46000, str: 135, spd: 40 } },
    { id: 'hare', name: 'The White Hare', kinds: ['arHare'], field: 'arsalt', now: { name: 'The Sleeper', kinds: ['sleeper'], field: 'shore', hp: 60000, str: 140, spd: 40 } },
    { id: 'fell', name: 'The One Who Fell', kinds: ['arFell'], field: 'arstreet', now: { name: 'The One Who Fell', kinds: ['onefell'], field: 'nightsquare', hp: 50000, str: 140, spd: 42 } },
    { id: 'giant', name: 'The Giant', kinds: ['arGiant'], field: 'arpalm', now: { name: "The Giant's Hands", kinds: ['handR', 'handL'], field: 'tornedge', hp: 32000, str: 135, spd: 38 } },
    { id: 'ammonite', name: 'The Last Ammonite', kinds: ['arAmmonite'], field: 'arbottom', last: true },
  ] },
  { id: 'glass', name: 'Glass', area: 5, lv: 28, legs: 5, rounds: [
    { id: 'gale', name: 'Gale, in Iron Boots', kinds: ['arGale'], field: 'arwind', now: { name: 'Iris', kinds: ['iris'], field: 'lightrock', hp: 50000, str: 122, spd: 44 } },
    { id: 'scald', name: 'Scald, Locked in Ice', kinds: ['arScald'], field: 'arember', now: { name: 'The Octopus', kinds: ['octopus'], field: 'opensea', hp: 52000, str: 122, spd: 40 } },
    { id: 'lode', name: 'Lode, With Half a Sword', kinds: ['arLode'], field: 'ariron', now: { name: 'The Shadow Player', kinds: ['shadowplayer'], field: 'raftdark', hp: 52000, str: 122, spd: 42 } },
    { id: 'nadir', name: 'Nadir, Who Chained the Moon', kinds: ['arNadir'], field: 'armoon', now: { name: 'Brack', kinds: ['brack'], field: 'raftsalt', hp: 58000, str: 130, spd: 40 } },
    { id: 'peacock', name: 'The Black Peacock', kinds: ['arPeacock'], field: 'arglass', last: true },
  ] },
  // (Iron and Light, 88 sections 7 and 8: each opens once the one before it is won, and only when all five of its fights are in)
  { id: 'iron', name: 'Iron', area: 5, lv: 28, legs: 5, after: 'glass', rounds: [
    { id: 'terminus', name: 'Terminus, on the Last Train', kinds: ['arTerminus'], field: 'arrail' },
    { id: 'latch', name: 'Latch, With the Last Key', kinds: ['arLatch'], field: 'ardoors' },
    { id: 'marrow', name: 'Marrow, Who Carries a Giant', kinds: ['arMarrow'], field: 'arcoffin' },
    { id: 'pulse', name: 'Pulse, With the Engine Running', kinds: ['arPulse'], field: 'arpiston' },
    { id: 'mantle', name: "Mantle, in the Last Dragon's Skin", kinds: ['arMantle'], field: 'ardragon', last: true },
  ] },
  { id: 'light', name: 'Light', area: 5, lv: 28, legs: 5, after: 'iron', rounds: [
    { id: 'salvo', name: 'Salvo, Before the Bang', kinds: ['arSalvo'], field: 'arfuse' },
    { id: 'weir', name: 'Weir, Who Never Left the Waterfall', kinds: ['arWeir'], field: 'arfalls' },
    { id: 'margin', name: 'Margin, Between the Panels', kinds: ['arMargin'], field: 'arpages' },
    { id: 'gambit', name: 'Gambit, Three Moves Ahead', kinds: ['arGambit'], field: 'arboard' },
    { id: 'lancet', name: 'Lancet, out of the Window', kinds: ['arLancet'], field: 'archurch', last: true },
  ] },
  { id: 'last', name: 'The Last', area: 6, lv: 30, legs: 5, rounds: [
    { id: 'ink', name: 'The Ink Master', kinds: ['arInk'], field: 'arpaper', now: { name: 'The Ink Master', kinds: ['inkmaster'], field: 'steppe', hp: 58000, str: 140 } },
    { id: 'shroud', name: 'The Shrouded Man, and the Night', kinds: ['arShroud'], field: 'arnight', now: { name: 'The Shrouded Man', kinds: ['shroud'], field: 'ridgenight', hp: 60000, str: 145 } },
    { id: 'knight', name: 'The Ash Knight', kinds: ['arKnight'], field: 'arash', last: true },
    { id: 'nobody', name: '???', kinds: ['arNobody'], field: 'arflat', now: { name: '???', kinds: ['nobody4'], field: 'tornsky', hp: 60000, str: 150 } },
    { id: 'lights', name: 'The Four Lights', kinds: ['arLights'], field: 'arbeach', last: true },
  ] },
];
const arT = id => ARENA.find(T => T.id === id);
// who has a song of their own (js/songs/arena-*.js): from its second half on it's the one with '-2'
const AR_SONG = { arMammoth: 'ar-mammoth', arLion: 'ar-lion', arSpider: 'ar-spider', arAmmonite: 'ar-ammonite', arGale: 'ar-gale', arScald: 'ar-scald', arLode: 'ar-lode', arNadir: 'ar-nadir', arPeacock: 'ar-peacock', arTerminus: 'ar-terminus', arLatch: 'ar-latch', arMarrow: 'ar-marrow', arPulse: 'ar-pulse', arMantle: 'ar-mantle', arSalvo: 'ar-salvo', arWeir: 'ar-weir', arMargin: 'ar-margin', arGambit: 'ar-gambit', arLancet: 'ar-lancet', arGolem: 'ar-golem', arEel: 'ar-eel', arHaru: 'ar-haru',
  // the ones the road has too play what they play there, until they get their own (docs/plan/86-arena.md section 9)
  arStag: 'elite-stag', arShaft: 'elite-roof', arSable: 'boss-sable', arOutrider: 'boss-outrider', arSixshot: 'boss-sixshot', arSmith: 'elite-smith', arBlacksun: 'boss-blacksun', arSurveyor: 'elite-surveyor', arDrummer: 'boss-drummer', arDiver: 'elite-diver', arHare: 'elite-sleeper', arFell: 'elite-onefell', arGiant: 'boss-hands', arInk: 'boss-inkmaster', arShroud: 'boss-shroud', arKnight: 'ar-knight', arNobody: 'boss-nobody-4', arNobodyB: 'boss-nobody-4', arNobodyC: 'ar-nobody', arLights: 'ar-lights' };
// what else a fight needs later on, for the ones that turn into somebody with a song of their own
const AR_ALSO = { arNobody: ['ar-nobody'] };
const arSongOf = u => { const id = AR_SONG[u.kind]; return id && SONGS[id] ? (u.arHalf && SONGS[id + '-2'] ? id + '-2' : id) : undefined; };
const arBuilt = R => R.kinds.every(k => KITS[k]);
// the rounds there are to fight now
const arRounds = T => T.rounds.filter(R => arBuilt(R) || R.now && R.now.kinds.every(k => KITS[k]));
const arCopy = v => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const AR_ROOM = 12, AR_LOST = 3;
// levels past the tournament's own: its enemies go up by about two thirds of what the party did (docs/plan/86, section 6)
const AR_CATCH = { hp: 0.055, str: 0.03 };

// ---------------------------------------------------------------- what's kept

const ArenaBook = {
  d: null, slot: null, mem: {}, bad: false,
  key(n) { return Slots.keyOf(n || Slots.cur()) + '.arena'; },
  blank() { return { v: 1, uid: 1, runs: [], lost: [], going: null, won: {}, reached: {}, gifts: {}, called: {}, told: {} }; },
  read(n) {
    const k = this.key(n); let d = null;
    try { d = JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { d = null; }
    d = d || this.mem[k]; const b = this.blank(); return d && d.v ? Object.assign(b, d) : b;
  },
  get() { const k = this.key(); if (!this.d || this.slot !== k) { this.d = this.read(); this.slot = k; } return this.d; },
  // change it: read again first, so what another open page has added stays; f changes it. False if the browser had no room
  put(f) {
    const k = this.key(), d = this.read(), r = f(d);
    if (r === false) return false;
    if (!Store.canWrite) this.mem[k] = d;
    else try {
      const raw = JSON.stringify(d);
      if (Slots.write) {
        if (!Slots.write(k, raw)) { this.bad = true; return false; }
      } else localStorage.setItem(k, raw);
    } catch (e) { this.bad = true; return false; }
    this.d = d; this.slot = k; this.bad = false;
    return r === undefined ? true : r;
  },
  clear(n) { const k = this.key(n); delete this.mem[k]; if (this.slot === k) this.d = null; if (Store.canWrite) try { if (Slots.write) Slots.write(k, null); else localStorage.removeItem(k); } catch (e) { this.bad = true; } },
};

// ---------------------------------------------------------------- the Arena

const Arena = {
  on: null,          // the fight or the break going on: { kind: 'row' | 'whole' | 'half' | 'big' | 'move', T, R, i, G, move }
  own: null,          // the player's own things while a run's are in their place
  last: null,          // the end of the last tournament: what beat them, or what they won

  // ------------------------------------------------ what's open
  open(T) { return T.after ? !!this.won(arT(T.after)) && T.rounds.every(arBuilt) : T.id === 'last' ? !!Bank.story.cleared6 && T.rounds.some(arBuilt) : !!Bank.story['cleared' + T.area]; },
  list() { return ARENA.filter(T => this.open(T)); },
  here() { return !!Bank.story.cleared1; },
  // how many of a tournament's rounds have been stood in front of
  reached(T) { return Math.min(arRounds(T).length, ArenaBook.get().reached[T.id] || 0); },
  won(T) { return ArenaBook.get().won[T.id] || 0; },
  enc(R) { return arBuilt(R) ? { name: R.name, kinds: R.kinds, field: R.field, row: R.row, own: true } : Object.assign({}, R.now); },
  face(R) { return this.enc(R).kinds[0]; },

  // ------------------------------------------------ keeping a run
  // Everything a run was, as it ended. Its gear gets numbers of its own (the ones at home are given out again at every load) and keeps its
  // slot: without one the campfire's gear screen takes it for a piece from home.
  // A run where nobody opened that screen has no slots yet: then it's the piece's own, and a second charm hangs on the Spare Strap.
  pieces(L, tag) {
    const G = (L || []).filter(p => p && GEAR[p.id]), used = new Set(G.map(p => p.slot).filter(Boolean));
    return G.map((p, i) => { let slot = p.slot; if (!slot) { slot = GEAR[p.id].slot; if (slot === 'charm' && used.has('charm')) slot = 'charm2'; used.add(slot); } return { uid: tag + '-' + i, id: p.id, lv: p.lv || 0, slot }; });
  },
  hpNow(kind, gear) { return fighterWith(kind, gear).hp; },
  make(s) {
    const d = ArenaBook.get(), id = 'r' + d.uid, H = this.pieces(s.gear, id + '-hero');
    const R = { id, when: Date.now(), area: areaOf(s), seed: s.seed, lock: false, boons: s.boons.slice(), gear: H, hpMax: s.hpMax, hp0: this.hpNow('hero', H),
      party: (s.party || []).map(p => { const g = this.pieces(p.gear, id + '-' + p.kind); return { kind: p.kind, hpMax: p.hpMax, hp0: this.hpNow(p.kind, g), gear: g }; }),
      arts: arCopy(Bank.arts), lore: arCopy((Bank.lore || {}).archer || []), odPick: arCopy((Bank.story.od || {}).pick), boat: arCopy(s.boat), a5Won: s.a5Won, paintWho: arCopy(s.paintWho) };
    R.lv = {}; for (const k of ['hero'].concat(R.party.map(p => p.kind))) R.lv[k] = Levels.level(k);
    return R;
  },
  keep(s) {
    const R = this.make(s), ok = ArenaBook.put(d => { R.id = 'r' + d.uid++; d.runs.unshift(R); while (d.runs.length > AR_ROOM + 3) { const i = d.runs.map(r => !r.lock).lastIndexOf(true); d.runs.splice(i > 0 ? i : d.runs.length - 1, 1); } });
    this.fresh = { s, id: R.id }; this.lostRoom = ok === false; return R;
  },
  // the runs lost: the three that got furthest, small (only the One Who Fell uses them)
  mourn(s, by) {
    if (!s || (s.fights || 0) < 3) return; const far = (s.act || 1) * 100 + (s.n || 0);
    const R = { far, when: Date.now(), area: areaOf(s), arts: arCopy((Bank.arts || {}).hero), boons: s.boons.filter(e => boonWho(e) === 'hero' || !boonWho(e)).slice(0, 8), by: by || null };
    ArenaBook.put(d => { d.lost = d.lost.concat(R).sort((a, b) => b.far - a.far).slice(0, AR_LOST); });
  },
  runs() { return ArenaBook.get().runs; },
  run(id) { return typeof ArenaReady !== 'undefined' && ArenaReady[id] ? ArenaReady[id].make() : this.runs().find(r => r.id === id) || null; },
  name(R) { return R.name || (R.ready ? 'Ready-made run' : 'Area ' + R.area + ', ' + arDay(R.when)); },
  full() { return this.runs().length > AR_ROOM; },
  rename(id, name) { ArenaBook.put(d => { const r = d.runs.find(q => q.id === id); if (r) r.name = name || undefined; }); },
  lock(id) { ArenaBook.put(d => { const r = d.runs.find(q => q.id === id); if (r) r.lock = !r.lock; }); },
  drop(id) { ArenaBook.put(d => { d.runs = d.runs.filter(q => q.id !== id); }); },
  // is a run strong enough for a tournament: the health it would have in there now against what one of that level has. 0 weak, 1 close, 2 fine
  fit(R, T) {
    const lv = Levels.level('hero'), up = R.ready ? 2 : R.area >= T.area ? 1 : 0, short = T.lv - lv;
    return short > 4 || (R.area < T.area - 1 && !R.ready) ? 0 : short > 1 || !up ? 1 : 2;
  },

  // ------------------------------------------------ the borrowed run
  // a kept run as something to fight with: levels, upgrades and bonds are read as they are now, so its health is worked out again
  seat(R, T, seed) {
    const grow = (kind, m) => Math.max(1, Math.round(m.hpMax + this.hpNow(kind, m.gear) - m.hp0)), hp = grow('hero', R);
    const s = { seed, r: makeRng(seed), map: { nodes: {}, edges: {}, rows: 9 }, story: false, at: null, path: [], hp, hpMax: hp, gold: 0, boons: R.boons.filter(e => BOONS[boonId(e)]), fights: 9, n: 5, result: 'arena', practice: true, sisAway: true,
      gear: arCopy(R.gear), act: T.area * 3, party: R.party.filter(p => KITS[p.kind]).map(p => { const h = grow(p.kind, p); return { kind: p.kind, hp: h, hpMax: h, gear: arCopy(p.gear), od: 0 }; }),
      pack: {}, embers: 0, home: null, seen: {}, elites: 0, before: null, od: 0, spareGear: [], a5Won: R.a5Won || 0, paintWho: arCopy(R.paintWho) || [], arena: T.id };
    if (R.boat) { s.boat = arCopy(R.boat); delete s.boat.ring; delete s.boat.ult; }
    return s;
  },
  // put the run's skills in everybody's hands and take the player's own out, until off()
  wear(G) {
    if (this.own) return; const S = Bank.story, od = S.od || (S.od = {});
    this.own = { s: Run.s, arts: Bank.arts, lore: (Bank.lore || {}).archer, pick: od.pick, pouch: Bank.pouch, story: JSON.stringify(S), who: Bank.who, auto: App.auto };
    Bank.arts = G.arts; Bank.pouch = G.pouch; Bank.lore.archer = Array.from(new Set((this.own.lore || []).concat(G.lore || []))); if (G.odPick) od.pick = Object.assign({}, od.pick, G.odPick);
    Run.s = G.s; applyArts();
  },
  // what was learned stays learned (effects seen, moves tried, lessons, how close it was); anything else a fight wrote into the story goes back
  KEEP: /^(near|yardFast|metFx|od|ups|tried|bestRow|lostRow|taught.*|lesson.*|coach.*|seen.*|had|arenaClaim)$/,
  story(S) { const was = JSON.parse(this.own.story), out = Object.assign({}, S); for (const k of new Set(Object.keys(S).concat(Object.keys(was)))) if (!this.KEEP.test(k) && JSON.stringify(S[k]) !== JSON.stringify(was[k])) { if (k in was) out[k] = was[k]; else delete out[k]; } if (out.od) { out.od = Object.assign({}, out.od); if (this.own.pick) out.od.pick = this.own.pick; else delete out.od.pick; } return out; },
  off() {
    if (!this.own) return; const o = this.own, S = this.story(Bank.story);
    for (const k in Bank.story) if (!(k in S)) delete Bank.story[k]; Object.assign(Bank.story, S);
    // Attack drills temporarily disable Auto while the player practices a defence.
    if (this.on?.kind === 'move') { App.auto = o.auto; App.autoAt = null; }
    Bank.arts = o.arts; Bank.pouch = o.pouch; Bank.lore.archer = o.lore || []; Bank.who = 'hero'; Run.s = o.s; this.own = null; this.on = null;
    App.runKind = null; if (App.fight === 'run') App.fight = FIGHT_ORDER[0]; delete FIGHTS.run; applyArts(); Bank.save();
  },

  // ------------------------------------------------ a tournament
  going() { return ArenaBook.get().going; },
  start(T, R) {
    const seed = (Date.now() % 1000000) + 1, s = this.seat(R, T, seed);
    const G = { T: T.id, round: 0, seed, run: R.id, name: this.name(R), s, arts: arCopy(R.arts) || {}, lore: arCopy(R.lore) || [], odPick: arCopy(R.odPick) || null, pouch: Object.assign({}, Bank.pouch), when: Date.now(), xp: 0 };
    this.last = null; this.note(T, 0); this.save(G); this.go(G);
  },
  note(T, i) { ArenaBook.put(d => { d.reached[T.id] = Math.max(d.reached[T.id] || 0, i + 1); }); },
  // the tournament as it stands, written down (what a run's dice are up to with it)
  save(G) { const s = G.s, c = Object.assign({}, G, { s: Object.assign({}, s, { r: s.r && s.r.state ? s.r.state() : 0 }), when: Date.now() }); const ok = ArenaBook.put(d => { d.going = arCopy(c); }); if (ok) RunSave.shownAt = App.wall; return ok; },
  back() { const g = arCopy(this.going()); if (!g || !arT(g.T)) return null; g.s.r = makeRng(g.s.r >>> 0); g.s.boons = g.s.boons.filter(e => BOONS[boonId(e)]); return g; },
  resume() { if (this.resumePrize()) return true; const G = this.back(); if (!G) return false; this.go(G, true); return true; },
  // to the break before a round (still: straight to its screen, as when it's opened again)
  go(G, still) {
    this.wear(G); const T = arT(G.T), L = arRounds(T); G.round = Math.min(G.round, L.length - 1); this.on = { kind: 'row', T, G, i: G.round, R: L[G.round] };
    for (const m of [G.s].concat(G.s.party)) { m.hp = m.hpMax; } this.note(T, G.round);
    App.runKind = null; RunUI.open('arena');
  },
  stop() { const G = this.on && this.on.G; if (!G || !this.save(G)) return; this.off(); Town.open('arena', true); },
  // given up, or left in the middle: the same as losing it
  quit() { ArenaBook.put(d => { d.going = null; }); this.off(); Town.open('arena', true); },

  // how strong an enemy is: as written for the level the tournament is meant for, and two thirds of the way up with a party past it (past 30 by lvCatch, js/levels.js:
  // with AR_CATCH all the way the last tournament was harder at 50 than at 30)
  scale(T, k) { const over = Math.max(0, Math.min(LV_ROAD, Levels.level('hero')) - T.lv); return (1 + over * AR_CATCH[k]) * lvCatch(k); },
  // the fight itself. o: { T, R, G } and for practice { part, move }
  def(o) {
    const { T, R } = o, E = this.enc(R), s = Run.s, all = s.party.map(p => ({ kind: p.kind, hp: p.hp, hpMax: p.hpMax, stats: Run.statsOf(p.kind), od: p.od || 0 }));
    const first = KITS[E.kinds[0]], hpK = E.own ? 1 : E.hp / first.hp, strK = E.own ? 1 : E.str / first.stats.str;
    const foes = placeEnemies(E.kinds).map((e, i) => { const K = KITS[e.kind]; e.hpMax = Math.round(K.hp * hpK * this.scale(T, 'hp')); e.stats = { str: Math.round(K.stats.str * strK * this.scale(T, 'str')) }; if (E.spd && !i) e.stats.spd = E.spd; if (!E.own && K.stagger) e.stagMax = Math.round(K.stagger * (K.boss ? 1.1 : 1.7)); if (K.arX != null) e.x = K.arX; if (K.arY) e.y = FIGHT_Y + K.arY; return e; });
    const def = withParty({ name: E.name, heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y, hp: s.hp, hpMax: s.hpMax, stats: Run.stats(), od: s.od || 0 }], enemies: foes }, all.slice(0, PARTY_MAX), all.slice(PARTY_MAX));
    if (E.row || first.arRow) arRow(def);
    def.field = FIELDS[E.field] ? E.field : 'cliff'; def.act = 3; def.area = T.area; def.encounterTier = 'boss'; def.arena = { T: T.id, R: R.id, i: arRounds(T).indexOf(R), own: !!E.own, practice: o.kind !== 'row' }; def.ultCap = true;
    if (o.kind !== 'row') def.duel = true;          // practice has no run kind, and this is what keeps Both of Us off his menu there
    if (typeof KITS[E.kinds[0]].arDef === 'function') KITS[E.kinds[0]].arDef(def, o);
    return def;
  },
  // everybody in here is a boss to a bad effect, whatever they are on the road (fightBossy, js/engine.js)
  tough(F) { if (F) for (const u of F.units) if (u.side === 'enemy') u.bossy = true; return F; },
  seedOf(G, i) { return (G.seed * 131 + i * 7919 + (G.tries || 0) * 101) >>> 0; },
  fight() {
    const O = this.on, G = O.G; if (!G) return; this.save(G); G.s.n = 5 + O.i; G.s.label = O.T.name.toUpperCase() + ' · ROUND ' + (O.i + 1);
    startRunFight(Run.dress(this.def(O)), this.seedOf(G, O.i), Run.mods(), 'boss'); this.tough(App.F);
  },
  // a round is over: the way they stand now, their rings and the bag go on to the next one
  after(F) {
    const O = this.on; if (O.kind !== 'row') return this.practiceOver();
    const G = O.G, s = G.s, mine = F.units.filter(u => u.side === 'hero').concat(F.bench || []);
    if (F.over !== 'won') { this.last = { lost: true, T: O.T, R: O.R, i: O.i, name: G.name, run: G.run, by: this.fell(F), near: HowClose.get(F) }; ArenaBook.put(d => { d.going = null; d.fell = d.fell || {}; d.fell[O.T.id] = (d.fell[O.T.id] || 0) + 1; }); G.over = true; RunUI.open('arenaLost'); return; }
    const at = k => mine.find(u => u.kind === k); s.od = (at('hero') || {}).od || 0; if (typeof upKeepHeat === 'function') upKeepHeat(F, s); for (const p of s.party) p.od = (at(p.kind) || {}).od || 0;
    s.party.sort((a, b) => { const i = mine.findIndex(q => q.kind === a.kind), j = mine.findIndex(q => q.kind === b.kind); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j); });
    if (F.emberUsed) s.emberUsed = true; if (F.recipe != null) s.recipe = F.recipe;
    for (const k of new Set(F.units.filter(u => u.side === 'enemy').map(u => u.kind))) ArenaBook.put(d => { const B = d.beat = d.beat || {}; B[k] = (B[k] || 0) + 1; });
    const L = arRounds(O.T); if (O.i + 1 < L.length) { G.round = O.i + 1; for (const m of [s].concat(s.party)) m.hp = m.hpMax; this.on = { kind: 'row', T: O.T, G, i: G.round, R: L[G.round] }; this.note(O.T, G.round); this.save(G); RunUI.open('arena'); Sfx.play('coin'); return; }
    this.win(O);
  },
  // all of it beaten: what there is to pick (js/arena-gear.js), and the first time the boss that comes when it's called (js/arena-calls.js)
  win(O) {
    const gifts = typeof ArenaGifts !== 'undefined' ? ArenaGifts.offer(O.T) : [];
    this.last = { won: true, n: this.won(O.T) + 1, T: O.T, name: O.G.name, gifts };
    this.recordWin(this.last);
    RunUI.open('arenaWon'); Sfx.play('flare');
  },
  // The prize offer and victory must survive the same write. A reload before
  // the player clicks a card never needs to play the final round again.
  recordWin(L) {
    const { T, n, name, gifts } = L;
    L.unsaved = !ArenaBook.put(d => {
      if (d.pendingPrize || (d.won[T.id] || 0) !== n - 1) return false;
      d.going = null; d.won[T.id] = n;
      if (typeof ArenaGifts !== 'undefined') d.pendingPrize = { id: T.id, n, name, gifts };
    });
    if (!L.unsaved) this.preparePrize(L);
  },
  preparePrize(L) {
    L.call = L.n === 1 && typeof ArenaCalls !== 'undefined' ? ArenaCalls.give(L.T) : null;
    if (typeof ArenaGifts === 'undefined') return;
    const receipt = ArenaGifts.receipt(L.T, L.n);
    if (!L.gifts.length || receipt) this.claim(L, receipt?.gift);
  },
  claim(L, id) {
    // If bank storage succeeded but the Arena book failed, retry the same
    // choice only. The receipt prevents paying twice after a reload.
    L.retry = !ArenaGifts.take(L.T, id, L.n);
    if (L.retry) { L.choice = id; Sfx.play('deny'); return; }
    if (id) L.took = id; else L.embers = ArenaGifts.embers(L.T);
    L.at = UIA.now(); RunUI.sel = 0;
  },
  resumePrize() {
    const P = ArenaBook.get().pendingPrize, T = P && arT(P.id);
    if (!T || P.n !== this.won(T) || !Array.isArray(P.gifts) || typeof ArenaGifts === 'undefined') return false;
    const valid = ArenaGifts.of(T), gifts = P.gifts.filter(id => valid.includes(id));
    const L = this.last = { won: true, T, n: P.n, name: P.name, gifts, resumed: true };
    this.preparePrize(L);
    App.runKind = null;
    RunUI.open('arenaWon');
    return true;
  },
  // out of the last screen: home, or the same tournament again with the same run
  leave() { const L = this.last; this.off(); Town.open('arena', true); return L; },
  again() { const L = this.last, R = L && this.run(L.run); this.off(); if (!R) return Town.open('arena', true); this.start(L.T, R); },

  // ------------------------------------------------ what beat them
  // the last blow that put somebody down: whose move, which of its hits, and how early or late the press was
  hit(F, a, b, u, dmg) { const H = F.arHits = F.arHits || []; H.push({ id: a.id, n: a.blows.filter(q => q.input === 'guard').indexOf(b) + 1, of: a.blows.filter(q => q.input === 'guard').length, who: u.kind, dmg, d: b.d, grade: b.grade, down: u.hp <= 0, t: F.t }); if (H.length > 60) H.shift(); },
  fell(F) { const H = (F.arHits || []).filter(h => h.down).pop() || (F.arHits || []).slice(-1)[0]; return H && MOVES[H.id] ? Object.assign({ name: MOVES[H.id].name }, H) : null; },

  // ------------------------------------------------ practice
  // every enemy that has been stood in front of: { T, R }
  known() { const out = []; for (const T of this.list()) arRounds(T).slice(0, this.reached(T)).forEach((R, i) => out.push({ T, R, i })); return out; },
  // its attacks, each to be practiced by itself
  moves(R) { const out = []; for (const k of this.enc(R).kinds) for (const id of KITS[k].arDrill || KITS[k].moves || []) if (MOVES[id] && MOVES[id].name && MOVES[id].blows && MOVES[id].blows.some(b => b.input === 'guard') && !(typeof YardDrill !== 'undefined' && !KITS[k].arDrill && !YardDrill.moves(k).includes(id))) out.push({ kind: k, id }); return out; },
  parts(R) { const K = KITS[this.enc(R).kinds[0]], P = [{ part: 'whole', label: 'Whole fight' }]; if (K.arHalf) P.push({ part: 'half', label: 'Second half' }); if (K.arBig) P.push({ part: 'big', label: 'Big move only' }); return P; },
  practice(T, R, run, part = 'whole', move = null) {
    this.off(); const seed = (Date.now() % 1000000) + 1, s = this.seat(run, T, seed); s.od = OD_MAX; for (const p of s.party) p.od = OD_MAX;
    const G = { T: T.id, seed, run: run.id, s, arts: arCopy(run.arts) || {}, lore: arCopy(run.lore) || [], odPick: arCopy(run.odPick) || null, pouch: Object.assign({}, Bank.pouch), tries: 0 };
    this.wear(G); this.on = { kind: part, T, R, G, move, i: 0 }; this.again1();
  },
  // once more from the start (R)
  again1() {
    const O = this.on, G = O.G, s = G.s; if (!O || O.kind === 'row') return; for (const m of [s].concat(s.party)) { m.hp = m.hpMax; m.od = OD_MAX; } delete s.emberUsed; delete s.rtpUsed; if (s.boat) { delete s.boat.ring; delete s.boat.ult; } G.tries++; G.pouch = Bank.pouch = Object.assign({}, this.own.pouch);
    if (O.kind === 'move') return this.drill();
    FIGHTS.arena = this.def(O); App.fight = 'arena'; App.runKind = null; App.yardKind = 'boss'; beginFight(Run.dress(FIGHTS.arena), this.seedOf(G, 0), Run.mods());
    const F = this.tough(App.F), u = F.units.find(q => q.side === 'enemy'), K = KITS[u.kind]; F.pouch = pouchFill(F.mods); if (O.kind === 'half') K.arHalf(F, u); if (O.kind === 'big') K.arBig(F, u);
  },
  // one attack, over and over (the Yard's own way of doing it: js/yarddrill.js, YardDrill.update)
  drill() {
    const O = this.on, D = this.def(Object.assign({}, O, { kind: 'drill' })), F = App.F = this.tough(makeFight(Run.dress(D), { seed: this.seedOf(O.G, 0), windows: Settings.windows, hold: Math.max(0, Settings.offset) / 1000, readT: readTime(), mods: Run.mods() }));
    O.n = (O.n || 0) + 1; F.drill = { round: O.n, arena: true }; if (O.n === 1) YardDrill.best = 0; YardDrill.round = O.n; FIGHTS.drill = D; App.fight = 'drill'; App.runKind = null; App.yardKind = 'boss'; App.auto = false; App.acc = App.overAt = 0; App.screen = 'fight'; LevelShow.on = false; Stage.use(D.field); View.reset(F); Fx.clear(); Menu.reset();
    const u = F.turn = F.units.find(q => q.side === 'enemy' && q.kind === O.move.kind) || F.living('enemy')[0], H = F.living('hero'), K = KITS[u.kind]; if (K.arSet) K.arSet(F, u, O.move.id);
    fightStart(F, u, O.move.id, H[Math.floor(F.aimRng() * H.length)]); F.drill.attack = F.act;
  },
  practiceOver() { this.leavePractice(); },
  // back to the list of what there is to practice against this one, on the row it was started from
  leavePractice() {
    const O = this.on, q = O ? { kind: O.kind, move: O.move } : {}; this.off(); delete FIGHTS.arena; delete FIGHTS.drill; App.yardKind = null; App.fight = FIGHT_ORDER[0]; const P = typeof ArenaUI !== 'undefined' && ArenaUI.foe; Town.open(P ? 'arenaPart' : 'arenaFoe', true);
    if (P) { const i = Town.rows().findIndex(r => q.kind === 'move' ? r.move && q.move && r.move.id === q.move.id : r.part === q.kind); if (i >= 0) Town.sel = i; }
  },
};
// days as people say them
function arDay(ms) { const d = new Date(ms); return ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][d.getMonth()] + ' ' + d.getDate(); }
// side by side instead of in a wedge, for a fight whose hits run along the ground from one to the next: Ash in the middle
const AR_ROW = [262, 314, 210];
function arRow(def) { const H = def.heroes; H.forEach((h, i) => { h.x = H.length === 2 ? [246, 298][i] : AR_ROW[i]; h.y = FIGHT_Y; }); def.arRow = true; }

// ---------------------------------------------------------------- hooked in
{
  const live = () => !!Arena.on;
  // a run won is kept, one lost is remembered (after runsave.js has let go of it)
  const er = Run.endRun; Run.endRun = function () {
    const s = this.s, res = s && s.result, r = er.apply(this, arguments);
    try { if (res === 'won' && !s.practice) Arena.keep(s); else if (res === 'lost' && !s.practice) Arena.mourn(s, s.arFell); } catch (e) { console.error('arena keep', e); } return r;
  };
  // the health a level brought on the very last boss comes after the run has been kept: it goes to the kept one too. In here everyone has it at once
  const lh = lvRunHp; lvRunHp = function (q) {
    const s = Run.s, r = lh.apply(this, arguments), up = E => (E.ups.hp || 0) + [E.first, E.bonus].reduce((a, b) => a + (b && b.k === 'hp' ? b.add : 0), 0);
    if (live() && Arena.on.kind === 'row' && Arena.on.G.s === s) { for (const E of q || []) { const n = up(E), m = E.kind === 'hero' ? s : s.party.find(p => p.kind === E.kind); if (n && m) { m.hpMax += n; m.hp = m.hpMax; } } if (!Arena.last) Arena.save(Arena.on.G); }
    else if (Arena.fresh && Arena.fresh.s === s) ArenaBook.put(d => { const R = d.runs.find(x => x.id === Arena.fresh.id); if (R) for (const E of q || []) { const n = up(E), m = E.kind === 'hero' ? R : R.party.find(p => p.kind === E.kind); if (n && m) m.hpMax += n; } });
    return r;
  };
  const af = Run.afterFight; Run.afterFight = function (F, kind) { if (live()) return Arena.after(F); if (F && F.over === 'lost' && this.s) { const H = F.stats && F.stats.hurtBy; this.s.arFell = H && MOVES[H[0]] ? { id: H[0], kind: (F.units.find(u => u.side === 'enemy') || {}).kind } : null; } return af.apply(this, arguments); };
  // a save in between writes down the player's own skills, bag and story
  const dt = Bank.data; Bank.data = function () { const d = dt.apply(this, arguments), o = Arena.own; if (!o) return d; d.arts = o.arts; d.pouch = o.pouch; d.lore = Object.assign({}, d.lore, { archer: o.lore || [] }); d.story = Arena.story(Bank.story); return d; };
  // five wins pay like four elites and a boss
  const xp = Levels.xpOf; Levels.xpOf = function (F, kind) { const A = F && F.def && F.def.arena; return xp.call(this, F, A && !A.practice && A.i < 4 ? 'elite' : kind); };
  // every hit that got through in here, for "what did it" on the screen after losing, and for how the balance bots read a fight
  const fr = fightResolve; fightResolve = function (F, a, b) {
    if (!F.def || !F.def.arena || a.actor.side !== 'enemy' || b.input !== 'guard') return fr.apply(this, arguments);
    const L = F.units.filter(u => u.side === 'hero' && !u.down).map(u => [u, u.hp]), r = fr.apply(this, arguments); for (const [u, hp] of L) if (u.hp < hp || u.down) Arena.hit(F, a, b, u, hp - Math.max(0, u.hp)); return r;
  };
  // the next round's place is painted first
  // The white lines on the horizon are the last boss's legs (js/fields-arena-kit.js, arHorizon). Once it has fallen there aren't any, in any tournament but its own, where it's back.
  // The fields are painted in a worker that can't see the book, so it gets told first, and the ones that were painted before are painted again
  const LINED = ['arroad', 'arroadup', 'argrass', 'arweb', 'arwebup', 'arwebend', 'arbottom', 'arbottomlate', 'arglass'], linesGone = () => !!ArenaBook.get().won.last;
  if (typeof FieldWork !== 'undefined') {
    let told = null; const nx = FieldWork.next; FieldWork.next = function () { if (this.w && this.w !== told) { told = this.w; globalThis.AR_NOLINES = linesGone(); if (AR_NOLINES) this.w.postMessage({ src: [URL.createObjectURL(new Blob(['self.AR_NOLINES = true;'], { type: 'text/javascript' }))] }); } return nx.apply(this, arguments); };
    const to = Town.open; Town.open = function (id) {
      if (id === 'arena' && linesGone() !== !!globalThis.AR_NOLINES) { globalThis.AR_NOLINES = linesGone(); for (const f of LINED) delete Stage.cache[f]; if (FieldWork.state !== 'off') { for (const w of [FieldWork.w, FieldWork.w2]) if (w) w.terminate(); FieldWork.w = FieldWork.w2 = null; FieldWork.busy = FieldWork.busy2 = null; FieldWork.state = 'off'; FieldWork.start(); } }
      return to.apply(this, arguments);
    };
  }
  if (typeof FieldWork !== 'undefined') { const lf = FieldWork.left; FieldWork.left = function () { const L = lf.apply(this, arguments), O = Arena.on; if (!O || !O.R) return L; const rs = arRounds(O.T), w = [O.R, rs[rs.indexOf(O.R) + 1]].filter(Boolean).map(R => Arena.enc(R).field).filter(f => L.includes(f)); return w.concat(L.filter(f => !w.includes(f))); }; }
  // the cap on ultimates one after another starts in area 4 on the road. In here it's always on
  const us = ultimateStack; ultimateStack = function (F, m, target, stack) { if (!F.def || !F.def.ultCap || !m.ult || target.side !== 'enemy') return us.apply(this, arguments); const total = stack * (fxHas(target, 'vuln') ? FX.vuln.mul : 1); return total > 4 ? stack * (4 + (total - 4) * 0.7) / total : stack; };
  // Bottled Ember fills every ring in every boss fight. A tournament counts as one: round 1 only
  const rm = Run.runMod; Run.runMod = function (k) { return k === 'bossRing' && live() && Arena.on.kind === 'row' && Arena.on.i > 0 ? 0 : rm.apply(this, arguments); };
  // what Tess learned from an enemy in here is hers to keep, whatever run was borrowed
  const bl = Bank.learn; Bank.learn = function (F) { const r = bl.apply(this, arguments), n = F && F.loreNew; if (Arena.own && n && n.length) Arena.own.lore = Array.from(new Set((Arena.own.lore || []).concat(n))); return r; };
  // nothing is dropped in here, and it isn't a fight on the road: no loot flying, no line about better drops, no best times or trophies
  const quiet = (O, k, v) => { const f0 = O[k]; O[k] = function () { return live() ? v() : f0.apply(this, arguments); }; };
  quiet(Spoils, 'peek', () => null); quiet(GoodLoot, 'earned', () => []); quiet(Trophies, 'record', () => undefined);
  // the plaque after a win says which round it was
  const pm = WinPlaque.make, pd = WinPlaque.draw;
  WinPlaque.make = function (F) {
    if (!live()) return pm.apply(this, arguments); this.F = F; this.P = null; this.hit = false; const O = Arena.on, u = F.units.find(q => q.side === 'enemy' && KITS[q.kind] && !KITS[q.kind].thing); if (!u || F.nobFake) return;
    this.P = { k: u.kind, name: Arena.enc(O.R).name, tries: 0, n: 0, secs: Math.max(1, Math.round(F.t)), best: 0, fast: false, yard: false, rank: 3, first: false, ar: O.kind === 'row' ? 'ROUND ' + (O.i + 1) + ' OF ' + arRounds(O.T).length : 'PRACTICE' };
  };
  WinPlaque.draw = function (F, age) { pd.apply(this, arguments); const P = this.P; if (P && P.ar && age > 0.5) uiText(P.ar, 68, 125, { color: '#ffe08c', track: 1, edge: 'line' }); };
  // how close it was: the Arena's own numbers, never mixed with the road's. An enemy that goes through more than one health bar says so itself
  const hg = HowClose.get, hl = HowClose.left; HowClose.left = function (u) { const K = KITS[u.kind]; return K && K.arLeft ? clamp(K.arLeft(u), 0, 1) : hl.apply(this, arguments); };
  HowClose.get = function (F) {
    if (!live() || this.F === F || !F || F.over !== 'lost') return hg.apply(this, arguments); const S = Bank.story, B = ArenaBook.get(), was = {}; for (const k of ['near', 'tries']) { was[k] = S[k]; S[k] = arCopy(B[k] || {}); }
    try { return hg.apply(this, arguments); } finally { const now = { near: S.near, tries: S.tries }; for (const k of ['near', 'tries']) { if (was[k]) S[k] = was[k]; else delete S[k]; } ArenaBook.put(d => { Object.assign(d, now); }); Bank.save(); }
  };
  // its own songs first (arSong in the kit: a song, or which one for this moment). An elite that stands in for its bigger self plays the one it has on the road
  const mp = Music.pick; Music.pick = function () {
    const F = App.F; if (!live() || App.screen !== 'fight' || !F || F.over) return mp.apply(this, arguments); const E = F.units.filter(u => u.side === 'enemy' && KITS[u.kind]);
    for (const u of E) { const q = KITS[u.kind].arSong, id = typeof q === 'function' ? q(F, u) : q || arSongOf(u); if (id !== undefined) return id; }
    if (E.some(u => KITS[u.kind].boss)) return mp.apply(this, arguments); const a = App.runKind, b = App.yardKind; App.runKind = a ? 'elite' : a; App.yardKind = 'elite'; try { return mp.apply(this, arguments); } finally { App.runKind = a; App.yardKind = b; }
  };
  // the songs of the fight that's next are fetched while you're still on the screen before it, so it never starts in silence
  const mu = Music.update; Music.update = function () {
    const r = mu.apply(this, arguments), O = Arena.on; if (!O || !O.R || !arBuilt(O.R) || this.preloading || Score.loading || Score.failed || !Score.index || !Settings.music) return r;
    const id = AR_SONG[O.R.kinds[0]], k = [id, id + '-2', ...(AR_ALSO[O.R.kinds[0]] || [])].find(q => SONGS[q] && !Score.readyAhead(q)); if (k) { this.preloading = true; Score.need(k).catch(() => {}).finally(() => { this.preloading = false; }); }
    return r;
  };
  // the gear screen offers what's at home as well: not a second one of a piece the run already has, unless the one at home is better
  const cg = CampGear.prepare; CampGear.prepare = function () { const r = cg.apply(this, arguments); if (live()) { const s = Run.s, L = this.all(); s.spareGear = s.spareGear.filter(p => !Bank.piece(p.uid) || !L.some(q => q !== p && q.id === p.id && !Bank.piece(q.uid) && (q.lv || 0) >= (p.lv || 0))); } return r; };
  // practice: R starts it again, T leaves it
  const nf = newFight; newFight = function () { if (live() && Arena.on.kind !== 'row') return Arena.again1(); return nf.apply(this, arguments); };
  const lp = leavePractice; leavePractice = function () { if (live() && Arena.on.kind !== 'row') return Arena.leavePractice(); return lp.apply(this, arguments); };
  if (typeof YardDrill !== 'undefined') { const rt = YardDrill.retry, ex = YardDrill.exit; YardDrill.retry = function () { if (live() && Arena.on.kind === 'move') return Arena.again1(); return rt.apply(this, arguments); }; YardDrill.exit = function () { if (live() && Arena.on.kind === 'move') return Arena.leavePractice(); return ex.apply(this, arguments); }; }
  // anything that goes to town or the title lets go of the borrowed run first
  for (const S of [Town, Title]) { const op = S.open; S.open = function () { if (Arena.own) Arena.off(); return op.apply(this, arguments); }; }
  // The slot manager owns deletion of both the road and Arena saves.
  const start = Title.start; Title.start = function () {
    if (Arena.resumePrize()) return;
    return start.apply(this, arguments);
  };
  // in a tournament the way out is in Options, and it asks
  Options.rows.splice(Options.rows.findIndex(r => r.label === 'Back to town') + 1, 0, { label: 'Leave the tournament', tab: null, only: () => App.screen === 'fight' && live() && Arena.on.kind === 'row' && !App.F.over, get: () => '', step() { Options.open = false; Confirm.ask('Leave the tournament? The next attempt starts from round 1.', () => { Sfx.play('uiBack'); Arena.quit(); }); }, hint: 'Leaving during a fight counts as a loss.' });
}
