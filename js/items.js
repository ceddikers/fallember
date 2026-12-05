'use strict';
// Items (v0.8.1, docs/plan/04 sections 5 and 6). The user: "enemies have chances to drop items that are
// used for crafting etc. Then the player, if they complete a run, can use those items in the main hub
// town ... Maybe there can be a small chance to get a really rare items during a run that you can bring
// back?" and "Common -> Rare - Epic -> Legendary -> Mythic (these are probably gonna have to be super
// rare drops from bosses)".
//
//  - Every kind of monster has its own parts, in three grades (common, rare, epic).
//  - Essences come from treasure. Embers are the currency kept between runs: every kill gives a few.
//  - What drops goes into the run's pack. Beat the boss and all of it comes home; fall, and the embers
//    come home with one item of your choice (FALL_KEEPS).
//  - Home is the Bank, kept in the browser's storage. The town's Storehouse shows it (town.js).
// v0.9.0: blueprints and relics (gear.js). A blueprint teaches the smith one piece; a relic is a finished
// Legendary piece found whole. Both ride home in the pack like anything else; at home a blueprint becomes
// a known recipe and a relic a piece you own (Bank.add).

const RARITY = {
  1: { name: 'Common', col: '#f4e6cc' },
  2: { name: 'Rare', col: '#ff9a4a' },
  3: { name: 'Epic', col: '#ffc062' },
  4: { name: 'Legendary', col: '#fff6e6' },
  5: { name: 'Mythic', col: '#ff4a5a' },
};

// kind: 'part' (from: the monster), 'essence', 'trophy', or 'core' (the two rarest materials).
const ITEMS = {
  bristleHide: { name: 'Bristle Hide', rar: 1, kind: 'part', from: 'tusker' },
  hookedTusk:  { name: 'Hooked Tusk', rar: 2, kind: 'part', from: 'tusker' },
  boarIvory:   { name: "Boar-king's Ivory", rar: 3, kind: 'part', from: 'tusker' },
  duskFeather: { name: 'Dusk Feather', rar: 1, kind: 'part', from: 'duskwing' },
  hookedTalon: { name: 'Hooked Talon', rar: 2, kind: 'part', from: 'duskwing' },
  redCrest:    { name: 'Red Crest Plume', rar: 3, kind: 'part', from: 'duskwing' },
  runedStone:  { name: 'Runed Stone', rar: 1, kind: 'part', from: 'golem' },
  ironBand:    { name: 'Iron Band', rar: 2, kind: 'part', from: 'golem' },
  runeCore:    { name: 'Rune Core', rar: 3, kind: 'part', from: 'golem' },
  // (v0.25.0) the shell beast, area 1's boss
  shellScale:  { name: 'Shell Scale', rar: 1, kind: 'part', from: 'shellbeast' },
  tidePlate:   { name: 'Tide Plate', rar: 2, kind: 'part', from: 'shellbeast' },
  brineHeart:  { name: 'Brine Heart', rar: 3, kind: 'part', from: 'shellbeast' },
  emberShard:  { name: 'Ember Shard', rar: 2, kind: 'essence' },
  frostBloom:  { name: 'Frost Bloom', rar: 2, kind: 'essence' },
  stormGlass:  { name: 'Storm Glass', rar: 2, kind: 'essence' },
  lightMote:   { name: 'Light Mote', rar: 2, kind: 'essence' },
  // (v0.25.0: the first boss is the shell beast, and this is its trophy)
  bossTrophy:  { name: 'Shell Beast Crest', rar: 3, kind: 'trophy' },
  heartstone:  { name: 'Heartstone', rar: 4, kind: 'core' },
  firstFlame:  { name: 'First Flame', rar: 5, kind: 'core' },
};
const ESSENCES = Object.keys(ITEMS).filter(id => ITEMS[id].kind === 'essence');

// What each kind of monster drops: [common, rare, epic]. An elite kind rolls on the elite table.
const DROPS_OF = {
  tusker: ['bristleHide', 'hookedTusk', 'boarIvory'],
  duskwing: ['duskFeather', 'hookedTalon', 'redCrest'],
  golem: ['runedStone', 'ironBand', 'runeCore'],
  shellbeast: ['shellScale', 'tidePlate', 'brineHeart'],
};
const ELITE_KIND = { golem: true };

// The chances, for each enemy defeated. common: [chance, how many]. embers: [least, most]. print: a
// blueprint the smith doesn't have yet (plan 04, section 6: 1%, 15%, and always from a boss while any is
// left to find). relic: about 1 in 40 elite kills and treasure stops.
const RELIC_CHANCE = 0.025;
const DROP_TABLE = {
  normal: { common: [0.70, 1], rare: 0.15, epic: 0.02, print: 0.01, embers: [3, 5] },
  elite:  { common: [1, 2], rare: 0.60, epic: 0.20, legend: 0.03, print: 0.15, relic: RELIC_CHANCE, embers: [12, 16] },
  boss:   { rare: 1, epic: 0.50, legend: 0.15, mythic: 0.02, print: 1, trophy: true, embers: [40, 40] },
};
// Playing well raises the odds, so the reward follows the hands and not only the dice:
const DROP_SKILL = {
  broken: 2,        // an enemy defeated while broken: its rare and epic chances are multiplied by this
  counter: 0.05,    // each counter landed on an enemy: added to its rare chance
  untouched: 1,     // a fight won without losing health: this many more rolls on every enemy
};
const FALL_KEEPS = 1;   // items of the player's choice that come home from a run that ends in a fall

// One roll of an enemy's drops. r: a seeded source. o: { broken, counters, again, have } (again: a further
// roll, which never gives a second trophy; have: the pieces whose blueprint or relic is already owned or
// in the pack, added to as more drop). Every chance takes one number from r whether it hits or not, so
// one roll always uses the same count of numbers.
function dropRoll(r, kind, tier, o = {}) {
  const T = DROP_TABLE[tier], D = DROPS_OF[kind] || [], out = [], k = o.broken ? DROP_SKILL.broken : 1;
  const x = [r(), r(), r(), r(), r(), r(), r(), r(), r()], have = o.have || {};
  // a blueprint (never on a further roll: an untouched fight doesn't double them), and a relic
  if (T.print && !o.again && x[5] < T.print) { const pool = printPool(tier, have); if (pool.length) { const id = pool[Math.floor(x[6] * pool.length)]; have[id] = true; out.push(['bp_' + id, 1]); } }
  if (T.relic && !o.again && x[7] < T.relic) { const id = relicPick(x[8], have); if (id) { have[id] = true; out.push(['relic_' + id, 1]); } }
  if (T.common && x[0] < T.common[0] && D[0]) out.push([D[0], T.common[1]]);
  if (T.rare && x[1] < T.rare * k + DROP_SKILL.counter * (o.counters || 0) && D[1]) out.push([D[1], 1]);
  if (T.epic && x[2] < T.epic * k && D[2]) out.push([D[2], 1]);
  if (T.legend && x[3] < T.legend) out.push(['heartstone', 1]);
  if (T.mythic && x[4] < T.mythic) out.push(['firstFlame', 1]);
  if (T.trophy && !o.again) out.push(['bossTrophy', 1]);
  return out;
}

// Everything a won fight drops. units: the fight's enemies (kind, fellBroken, countered); kind: the
// node ('fight', 'elite' or 'boss': the first enemy of a boss fight is the boss); untouched: no health
// lost. Returns { items: [[id, n], ...] rarest first, embers }.
function dropsFor(r, units, kind, untouched, have = {}) {
  const got = {};
  let embers = 0;
  units.forEach((u, i) => {
    const tier = kind === 'boss' && i === 0 ? 'boss' : ELITE_KIND[u.kind] ? 'elite' : 'normal', T = DROP_TABLE[tier];
    const o = { broken: !!u.fellBroken, counters: u.countered || 0, have };
    for (let n = 0; n <= (untouched ? DROP_SKILL.untouched : 0); n++)
      for (const [id, c] of dropRoll(r, u.kind, tier, Object.assign({ again: n > 0 }, o))) got[id] = (got[id] || 0) + c;
    embers += T.embers[0] + Math.floor(r() * (T.embers[1] - T.embers[0] + 1));
  });
  return { items: itemList(got), embers };
}

// A pile of items ({ id: count }) as a list of [id, count], rarest first, then by name.
function itemList(pile) {
  return Object.keys(pile).filter(id => pile[id] > 0 && ITEMS[id]).map(id => [id, pile[id]])
    .sort((a, b) => ITEMS[b[0]].rar - ITEMS[a[0]].rar || (ITEMS[a[0]].name < ITEMS[b[0]].name ? -1 : 1));
}
const itemCount = pile => Object.values(pile).reduce((a, n) => a + n, 0);

// Home: what has come back from runs. Saved in the browser beside the settings; a test page (Store.canWrite
// false) never writes it.
// v0.9.0, with the town: gear (the pieces owned: { uid, id, lv }), prints (the blueprints found, by
// piece), worn (the uid in each slot, or null).
// v0.11.0, with the town's other doors: seen (each kind of monster met: { met: fights, felled, drops: the
// parts it has been seen to drop }), elites (elite fights won), told (the Hearth's lines already heard).
// These are things known, not things carried: they come home from a fallen run too.
const Bank = {
  key: 'hyuugame.bank', items: {}, embers: 0, runs: 0, wins: 0,
  gear: [], prints: {}, uid: 1,
  // (v0.26.0) everyone has their own three slots. who: whose are being looked at (the Gate's outfitting);
  // worn is theirs, so what was written for the hero's slots serves them all. wornOf(kind): anyone's.
  who: 'hero', wornAll: { hero: { weapon: null, armor: null, charm: null } },
  get worn() { return this.wornOf(this.who); },
  wornOf(kind) { return this.wornAll[kind] || (this.wornAll[kind] = { weapon: null, armor: null, charm: null }); },
  wearer(uid) { for (const k in this.wornAll) for (const s in this.wornAll[k]) if (this.wornAll[k][s] === uid) return k; return null; },
  seen: {}, elites: 0, told: {},
  aff: {},          // (v0.13.0) what is known of each monster's elements: { 'tusker:frost': 'weak' | 'resist' | 'normal' }
  arts: {},         // (v0.26.0) the skills and ultimate each fighter carries, chosen at the Gate (js/arts.js)
  party: null,      // (v0.26.0) who goes with the hero, chosen at the Gate (null: never chosen)
  story: {},        // (v0.18.0, plan 07) what has happened for good: intro (seen, v0.19.0), metMage, cleared1
  load() {
    try {
      const s = JSON.parse(localStorage.getItem(this.key) || 'null');
      if (!s) return;
      for (const id in s.items || {}) if (ITEMS[id] && !ITEMS[id].gear && s.items[id] > 0) this.items[id] = Math.floor(s.items[id]);
      for (const k of ['embers', 'runs', 'wins', 'elites']) if (typeof s[k] === 'number') this[k] = Math.max(0, Math.floor(s[k]));
      for (const p of s.gear || []) if (p && GEAR[p.id]) { this.gear.push({ uid: this.uid++, id: p.id, lv: clamp(Math.floor(p.lv || 0), 0, TEMPER_MAX) }); if (p.worn) this.wornOf(typeof p.by === 'string' && KITS[p.by] ? p.by : 'hero')[GEAR[p.id].slot] = this.uid - 1; }
      for (const id in s.prints || {}) if (GEAR[id]) this.prints[id] = true;
      for (const k in s.seen || {}) { const e = s.seen[k]; if (DROPS_OF[k] && e) { const o = this.know(k); o.met = Math.max(0, Math.floor(e.met || 0)); o.felled = Math.max(0, Math.floor(e.felled || 0)); for (const id in e.drops || {}) if (ITEMS[id]) o.drops[id] = true; } }
      for (const id in s.told || {}) this.told[id] = true;
      for (const k in s.aff || {}) if (['weak', 'resist', 'normal'].includes(s.aff[k])) this.aff[k] = s.aff[k];
      for (const k in s.story || {}) if (s.story[k]) this.story[k] = true;
      if (s.arts && typeof s.arts === 'object') for (const k in s.arts) if (s.arts[k] && Array.isArray(s.arts[k].skills)) this.arts[k] = { skills: s.arts[k].skills.filter(x => typeof x === 'string'), ult: s.arts[k].ult };
      if (typeof applyArts === 'function') applyArts();
      if (Array.isArray(s.party)) this.party = s.party.filter(k => typeof k === 'string').slice(0, 4);
      // (a save from before the story: she came after the first run, and the area may have been cleared)
      if (!s.story) { if (this.runs > 0) this.story.metMage = true; if (this.wins > 0) this.story.cleared1 = true; }
    } catch (e) { /* no storage: start empty */ }
  },
  save() {
    if (!Store.canWrite) return;
    Store.writes++;
    const gear = this.gear.map(p => { const by = this.wearer(p.uid); return by ? { id: p.id, lv: p.lv, worn: 1, by } : { id: p.id, lv: p.lv, worn: 0 }; });
    try { localStorage.setItem(this.key, JSON.stringify({ items: this.items, embers: this.embers, runs: this.runs, wins: this.wins, gear, prints: this.prints, seen: this.seen, elites: this.elites, told: this.told, aff: this.aff, story: this.story, party: this.party, arts: this.arts })); } catch (e) { /* ignore */ }
  },
  // Something comes home. A blueprint is learned and a relic becomes a piece owned; the rest is stored.
  add(id, n = 1) {
    const I = ITEMS[id];
    if (I && I.kind === 'print') { this.prints[I.gear] = true; return; }
    if (I && I.kind === 'relic') { for (let i = 0; i < n; i++) this.gear.push({ uid: this.uid++, id: I.gear, lv: 0 }); return; }
    this.items[id] = (this.items[id] || 0) + n;
  },
  knows(id) { return !!(GEAR[id] && (GEAR[id].known || this.prints[id])); },
  // what is known of a kind of monster (made on first asking)
  know(kind) { return this.seen[kind] || (this.seen[kind] = { met: 0, felled: 0, drops: {} }); },
  piece(uid) { return this.gear.find(p => p.uid === uid) || null; },
  // what a fight showed of the enemies' elements (the engine notes it in F.aff), kept from now on; saved
  // with everything else when the run ends
  learn(F) { for (const k in F.aff || {}) this.aff[k] = F.aff[k]; },
  // an element of a kind of monster: 'weak', 'resist', 'normal', or null (not tried yet: '?')
  affOf(kind, el, F) { const k = kind + ':' + el; return (F && F.aff && F.aff[k]) || this.aff[k] || null; },
  wornPiece(slot) { return this.piece(this.worn[slot]); },
};

// ---------------------------------------------------------------- the town's doors (plan 04, section 8)

// "A building is a dark doorway until its keeper arrives, then it lights up." What opens each place:
//  - the Charm-maker's stall: "after an elite kill the first time";
//  - the Archive: "after the first boss" (the first time the area is cleared);
//  - the Tannery: its armourer is met in an event, and events are not built, so it stays dark;
//  - the Yard is open from the start (chosen in v0.9.0), like the Gate, Forge, Storehouse and Hearth.
// Who walks the road with the hero (v0.13.0, plan 02 section 3: "runs start with the hero alone; party
// member 2 joins after the first story milestone"). (v0.18.0, plan 07) The milestone is meeting her on
// the road, at the shrine on the first run (run.js, EVENTS.shrine); from then on she goes with him.
// (v0.26.0) The roster: the hero leads, and up to PARTY_MAX of those who have joined go with him, chosen at the
// Gate (the user, 2026-12-05: "party picked from a roster"). The mage joins at the shrine. The duelist, the
// archer and the healer are to join in later areas (plan 07); until those are built they come to town once
// the first area is cleared. Bank.party: who was chosen (null: never chosen, so whoever came first goes).
const ROSTER = ['mage', 'duelist', 'archer', 'healer'], PARTY_MAX = 2;
const ROSTER_ROLE = { mage: 'Elemental caster. Presses build her spells.', duelist: 'Quick strings. Marks, then a finisher.', archer: 'Hold and release. Steady aim, sure crits.', healer: 'Bell tolls on the beat. Mends, blessings, raises the fallen.' };
function rosterOpen(kind) { return kind === 'mage' ? !!Bank.story.metMage : !!Bank.story.cleared1 && !!KITS[kind]; }
// (v0.33.0) Auto-battle opens once the whole roster has joined (the user: "auto battle can be unlocked later on once you
// have the full party")
function autoOpen() { return ROSTER.every(rosterOpen); }
function partyOf() {
  const open = ROSTER.filter(rosterOpen);
  if (!Bank.party) return open.slice(0, 1);
  return Bank.party.filter(k => open.includes(k)).slice(0, PARTY_MAX);
}
function partyToggle(kind) {
  const now = partyOf(), i = now.indexOf(kind);
  if (i >= 0) now.splice(i, 1); else { if (now.length >= PARTY_MAX) return false; now.push(kind); }
  Bank.party = ROSTER.filter(k => now.includes(k)); Bank.save();
  return true;
}

function townOpen(id) {
  if (id === 'stall') return Bank.elites > 0;
  if (id === 'archive') return Bank.wins > 0;
  return id !== 'tannery';
}
const TOWN_WAITS = {
  stall: 'The charm-maker comes when an elite has fallen',
  archive: 'The scholar comes when the area is cleared',
  tannery: 'The armourer is still out on the road',
};

// Trading up (section 7): "three materials of one rarity make one of the next, within the same monster's
// line. Never into Mythic." Only a monster's parts have a line, so nothing reaches Legendary this way.
const TRADE_N = 3;
function tradeOf(id) {
  const I = ITEMS[id], L = I && I.kind === 'part' ? DROPS_OF[I.from] : null, i = L ? L.indexOf(id) : -1;
  return i >= 0 && i < L.length - 1 ? L[i + 1] : null;
}
