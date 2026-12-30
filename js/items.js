'use strict';
// Items (v0.8.1, docs/plan/done/04 sections 5 and 6). The user: "enemies have chances to drop items that are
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
  // (plan 30) area 1's rare runaway: only a Quickscale that is caught gives one (js/foes/quickscale-moves.js)
  quicksilverScale: { name: 'Quicksilver Scale', rar: 3, kind: 'part', from: 'quickscale' },
  emberShard:  { name: 'Ember Shard', rar: 2, kind: 'essence' },
  frostBloom:  { name: 'Frost Bloom', rar: 2, kind: 'essence' },
  stormGlass:  { name: 'Storm Glass', rar: 2, kind: 'essence' },
  lightMote:   { name: 'Light Mote', rar: 2, kind: 'essence' },
  // (v0.25.0: the first boss is the shell beast, and this is its trophy)
  bossTrophy:  { name: 'Boss Crest', rar: 3, kind: 'trophy' },
  heartstone:  { name: 'Heartstone', rar: 4, kind: 'core' },
  firstFlame:  { name: 'First Flame', rar: 5, kind: 'core' },
};
const ESSENCES = Object.keys(ITEMS).filter(id => ITEMS[id].kind === 'essence');

// The early lists are [common, rare, epic]. The sea and the last area list
// materials in any order, sometimes with two of the same grade (partRolls).
const DROPS_OF = {
  tusker: ['bristleHide', 'hookedTusk', 'boarIvory'],
  duskwing: ['duskFeather', 'hookedTalon', 'redCrest'],
  golem: ['runedStone', 'ironBand', 'runeCore'],
  shellbeast: ['shellScale', 'tidePlate', 'brineHeart'],
  quickscale: ['quicksilverScale'],          // (plan 30: one, every time it is caught; never from the tables)
};
const ELITE_KIND = { golem: true, smith: true, pilgrim: true, sweeper: true, ropedman: true, glutton: true, skiffman: true, surveyor: true, diver: true, sleeper: true, onefell: true, twostayed: true };          // (plan 27: the Ember Smith, area 2 act 1's elite)

// The chances, for each enemy defeated. common: [chance, how many]. embers: [least, most]. print: a
// blueprint the smith doesn't have yet (plan 04, section 6: 1%, 15%, and always from a boss while any is
// left to find). relic: about 1 in 40 elite kills and treasure stops.
// (plan 35) with more relics, and ones that change how a fight plays, they are easier to find: about 1 in 16 elite
// kills (was 1 in 40), and about 1 in 7 treasure stops (RELIC_TREASURE, js/run.js; it was 1 in 40 too)
const RELIC_CHANCE = 0.06, RELIC_TREASURE = 0.15;
const DROP_TABLE = {
  normal: { common: [0.70, 1], rare: 0.15, epic: 0.02, print: 0.01, embers: [3, 5] },
  steppe: { common: [0.70, 1], rare: 0.25, epic: 0.08, print: 0.01, embers: [3, 5] },          // (2026-12-13) area 2's common enemies, below
  ash:    { common: [0.9, 2], rare: 0.4, epic: 0.15, print: 0.01, embers: [3, 5] },
  elite:  { common: [1, 2], rare: 0.60, epic: 0.20, legend: 0.03, print: 0.15, relic: RELIC_CHANCE, embers: [12, 16] },
  boss:   { rare: 1, epic: 0.50, legend: 0.15, mythic: 0.02, print: 1, trophy: true, embers: [40, 40] },
};
// (2026-12-13) Every weapon of the steppe wants one of these enemies' epic parts. At 2% each, whole runs of area 2 beat the
// dragon with their blueprints in hand and nothing made (tools/autorun.html?area=2).
const STEPPE_FOES = ['jackal', 'beetle', 'ashwalker', 'gleaner', 'kite', 'ram', 'rodbearer', 'whelp', 'brazier', 'coaltoad', 'stiltwalker', 'hollowmail', 'doorman', 'strider', 'cairn', 'cinderpicker', 'glowmaw', 'chainwarden', 'beadcounter', 'lamptail', 'sweeper', 'ropedman', 'glutton', 'anchorman', 'roothanger', 'titheman', 'coldblades', 'chaingang', 'skiffman', 'surveyor', 'diver', 'sleeper', 'onefell', 'twostayed', 'snuffer', 'cantor', 'ringwalker', 'swordplanter', 'quiet'];
// (2026-12-23) area 2's own common enemies: about ten kinds share few fights, so its recipes took 10 to 17 runs; they drop more of each
const ASH_FOES = new Set(STEPPE_FOES.slice(0, STEPPE_FOES.indexOf('cinderpicker')));
const dropRow = (kind, tier) => DROP_TABLE[tier !== 'normal' ? tier : ASH_FOES.has(kind) ? 'ash' : STEPPE_FOES.includes(kind) ? 'steppe' : tier];
// Playing well raises the odds, so the reward follows the hands and not only the dice:
const DROP_SKILL = {
  broken: 2,        // an enemy defeated while broken: its rare and epic chances are multiplied by this
  counter: 0.05,    // each counter landed on an enemy: added to its rare chance
  untouched: 1,     // a fight won without losing health: this many more rolls on every enemy
};
const FALL_KEEPS = 1;   // items of the player's choice that come home from a run that ends in a fall (v0.60.0: on top of every common one)
// (v0.60.0) What a fallen run brings home without asking: every common material (crafting needs them by the handful)
const fallKeepsAll = id => ITEMS[id] && ITEMS[id].rar === 1 && (ITEMS[id].kind === 'part' || ITEMS[id].kind === 'essence');
// (v0.60.0) An item in plain words: what it is, and what it is for (the pieces the smith knows that use it)
function itemInfo(id) {
  const I = ITEMS[id]; if (!I) return '';
  const G = I.gear && typeof GEAR !== 'undefined' ? GEAR[I.gear] : null;
  if (I.kind === 'print' && G) {
    const parts = (G.needs || []).map(([part, n]) => ITEMS[part].name + ' x' + n);
    if (G.embers) parts.push(G.embers + ' embers');
    return 'Bring this blueprint home to unlock ' + G.name + ' (' + G.slot + ').' + (parts.length ? ' Requires ' + parts.join(', ') + '.' : '');
  }
  if (I.kind === 'relic' && G) return 'Equip ' + G.name + ' (' + G.slot + ') at the Gate. No crafting needed.';
  const what = I.where ? RARITY[I.rar].name + ' material. ' + I.where : I.kind === 'part' && I.from ? RARITY[I.rar].name + ' material from the ' + KITS[I.from].name.replace(/^The /, '') + '.' : I.kind === 'essence' ? 'Crafting essence found in treasure.' : I.kind === 'trophy' ? 'Crafting trophy dropped by a boss.' : RARITY[I.rar].name + ' crafting material.';
  if (I.line?.includes('heartstone')) return what + ' Trade ' + TRADE_N + ' for 1 ' + ITEMS[tradeOf(id)].name + ' at the Stall.';
  // Once the run ends, the Bank has the prints that actually came home.
  // Other prints can still be in the discarded pack after a loss.
  const known = id2 => typeof Bank === 'undefined' || !Bank.knows || Bank.knows(id2) ||
    (typeof Run !== 'undefined' && Run.s && !Run.s.result && Run.s.pack?.['bp_' + id2]);
  const uses = typeof GEAR === 'undefined' ? [] : Object.keys(GEAR).filter(g => known(g) &&
    ((GEAR[g].needs || []).some(n => n[0] === id) || (GEAR[g].last && Object.values(GEAR[g].last).includes(id))));
  return what + ' ' + (uses.length ? 'Used for ' + uses.slice(0, 4).map(g => GEAR[g].name).join(', ') + (uses.length > 4 ? ' and more' : '') + '.' : 'Not used by any known recipe.');
}

// (2026-12-12) The chance of one of a foe's own materials on one roll, from the table above (0: it never drops that one:
// a boss skips its common material). What the Archive shows beside a drop once it has been found.
function dropTier(kind) {
  if (typeof ACTS !== 'undefined') {
    let boss = false, plain = false;
    for (const id in ACTS) {
      const E = ACTS[id].enc || (typeof ENCOUNTERS !== 'undefined' ? ENCOUNTERS : {});
      if ((E.boss || []).some(f => f.kinds && f.kinds[0] === kind)) boss = true;
      if (['early', 'late'].some(t => (E[t] || []).some(f => (f.kinds || []).includes(kind)))) plain = true;
    }
    if (boss && !plain) return 'boss';
  }
  return ELITE_KIND[kind] ? 'elite' : 'normal';
}
// Keep the extras already paid by these bosses. Bosses do not roll a common,
// so that die is available without changing the rest of a seeded reward.
const BOSS_EXTRA_PART = {
  pilot: ['gullFeather', 1], host: ['goodLinen', 1], whaler: ['whaleRope', 1], brack: ['lanternPaper', 1],
  nell: ['weatherGlass', 0.5], hester: ['frostBloom', 0.5], strangerlast: ['driftglass', 0.5],
};
// The Archive and the payout use the same odds. Two materials of a grade
// share its one roll equally. A break and counters apply before that split.
function partRolls(kind, tier, o = {}) {
  const T = dropRow(kind, tier), D = DROPS_OF[kind] || [], k = o.broken ? DROP_SKILL.broken : 1;
  const rolls = [
    { ids: [], chance: T.common?.[0] || 0, count: T.common?.[1] || 1 },
    { ids: [], chance: Math.min(1, T.rare * k + DROP_SKILL.counter * (o.counters || 0)), count: 1 },
    { ids: [], chance: Math.min(1, T.epic * k), count: 1 },
  ];
  // Early enemies, including the climb's shared drops, use positional
  // slots. The later enemy lists use parts with explicit trade lines.
  const byGrade = D.some(id => ITEMS[id]?.line);
  const extra = byGrade && tier === 'boss' && BOSS_EXTRA_PART[kind];
  D.forEach((id, i) => {
    if (extra && id === extra[0]) {
      rolls[0] = { ids: [id], chance: Math.min(1, extra[1] * k), count: 1 };
      return;
    }
    const slot = byGrade ? ITEMS[id]?.rar - 1 : i;
    if (rolls[slot] && !(extra && slot === 0)) rolls[slot].ids.push(id);
  });
  return rolls;
}
function dropChance(kind, id) {
  if (kind === 'quickscale') return id === 'quicksilverScale' ? 1 : 0;          // (one each time it is caught)
  const roll = partRolls(kind, dropTier(kind)).find(slot => slot.ids.includes(id));
  return roll ? roll.chance / roll.ids.length : 0;
}
// a foe's materials, without any it can never drop
const dropsOfFoe = kind => (DROPS_OF[kind] || []).filter(id => dropChance(kind, id) > 0);

// One roll of an enemy's drops. r: a seeded source. o: { broken, counters, again, have } (again: a further
// roll, which never gives a second trophy; have: the pieces whose blueprint or relic is already owned or
// in the pack, added to as more drop). Every chance takes one number from r whether it hits or not, so
// one roll always uses the same count of numbers.
// A First Flame (2026-12-23): 1 boss in 50 gave one, so a Mythic weapon took about 15 cleared areas. The last boss of an area
// always gives one the first time the area is cleared, and 3 times in 10 after that.
function flameChance(tier, usual) {
  const s = typeof Run !== 'undefined' && Run.s; if (tier !== 'boss' || !s || !s.act || s.act % 3) return usual;
  return Bank.story['cleared' + Math.ceil(s.act / 3)] ? 0.3 : 1;
}
function dropRoll(r, kind, tier, o = {}) {
  const T = dropRow(kind, tier), out = [];
  const x = [r(), r(), r(), r(), r(), r(), r(), r(), r()], have = o.have || {};
  // a blueprint (never on a further roll: an untouched fight doesn't double them), and a relic
  if (T.print && !o.again && x[5] < T.print) {
    let pool = printPool(tier, have);
    // Area filters can remove every Epic or better after the boss pool
    // preferred them. Fall back to the Rares eligible in this area.
    if (tier === 'boss' && !pool.length) pool = printPool('normal', have);
    if (pool.length) { const id = pool[Math.floor(x[6] * pool.length)]; have[id] = true; out.push(['bp_' + id, 1]); }
  }
  if (T.relic && !o.again && x[7] < T.relic) { const id = relicPick(x[8], have); if (id) { have[id] = true; out.push(['relic_' + id, 1]); } }
  partRolls(kind, tier, o).forEach(({ ids, chance, count }, i) => {
    if (ids.length && x[i] < chance) out.push([ids[Math.floor(x[i] / chance * ids.length)], count]);
  });
  if (T.legend && x[3] < T.legend) out.push(['heartstone', 1]);
  if (T.mythic && x[4] < flameChance(tier, T.mythic)) out.push(['firstFlame', 1]);
  if (T.trophy && !o.again) out.push(['bossTrophy', 1]);
  return out;
}

// Everything a won fight drops. units: the fight's enemies (kind, fellBroken, countered); kind: the
// node ('fight', 'elite' or 'boss': the first enemy of a boss fight is the boss); untouched: no health
// lost. Returns { items: [[id, n], ...] rarest first, embers }.
function dropsFor(r, units, kind, untouched, have = {}) {
  const got = {};
  let embers = 0;
  const standIn = kind === 'elite' && !units.some(v => ELITE_KIND[v.kind]);          // (v0.77.0) an elite stop of plain kinds (area 2's for now): its first is the elite
  units.forEach((u, i) => {
    const tier = kind === 'boss' && i === 0 ? 'boss' : ELITE_KIND[u.kind] || (standIn && i === 0) ? 'elite' : 'normal', T = dropRow(u.kind, tier);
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
// (2026-12-23) who is written down as met and beaten: everyone who fights. It went by who drops something, so fourteen
// bosses who drop nothing of their own (they give a weapon) had no page in the Archive, no face at the Hearth and no rematch.
function foeKept(k) {
  if (DROPS_OF[k]) return true; const K = KITS[k];
  return !!K && !K.passive && (K.moves || []).length > 0 && !(typeof ROSTER !== 'undefined' && ROSTER.includes(k)) && !(typeof DEST_SKIP !== 'undefined' && DEST_SKIP[k]);
}
// a save from before that: those it can be sure of (the weapon only they give, a time against them, an area cleared) count as beaten once
function seenMend(B) {
  const sure = k => { if (!foeKept(k)) return; const o = B.know(k); if (!o.met) o.met = 1; if (!o.felled) o.felled = 1; };
  const own = id => !!B.prints[id] || B.gear.some(p => p.id === id), st = B.story;
  if (typeof ROAD_GIVES !== 'undefined') for (const k in ROAD_GIVES) for (const i of ROAD_GIVES[k]) { const G = ITEMS[i] && ITEMS[i].gear; if (G && GEAR[G] && (GEAR[G].own || GEAR[G].sable) && own(G)) sure(k); }
  for (const k in st.fast || {}) sure(k);
  if (typeof ACTS !== 'undefined') for (const n of [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18]) if ((n > 15 ? st.cleared6 || (+st.reach6 || 1) > n - 15 : n > 12 ? st.cleared5 || (+st.reach5 || 1) > n - 12 : n > 9 ? st.cleared4 || (+st.reach4 || 1) > n - 9 : st.cleared3 || (+st.reach3 || 1) > n - 6) && ACTS[n] && ACTS[n].enc) for (const f of ACTS[n].enc.boss || []) for (const k of f.kinds || []) sure(k);
}
// The title and the loader must agree about whether a file is recoverable.
function bankRead(key) {
  for (const suffix of ['', '.bak']) {
    const raw = localStorage.getItem(key + suffix);
    if (!raw) continue;
    try {
      const data = JSON.parse(raw);
      if (data && typeof data === 'object' && !Array.isArray(data) && (data.gear == null || Array.isArray(data.gear)))
        return { data, raw, spare: !!suffix };
    } catch (e) { /* Try the previous copy. */ }
  }
  return {};
}
const Bank = {
  key: 'hyuugame.bank', items: {}, embers: 0, runs: 0, wins: 0, homes: 0,          // (homes: runs ended by going home by choice)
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
  pouch: typeof POUCH_START !== 'undefined' ? Object.assign({}, POUCH_START) : {},          // (v0.48.0) bottles for the Item command: { id: count }
  lore: {},         // (v0.44.0) moves learned from monsters: { archer: [move ids] } (plan 13, section 3c)
  lv: {},           // (v0.41.0) each fighter's level, experience and what levels have added (js/levels.js)
  story: {},        // (v0.18.0, plan 07) what has happened for good: intro (seen, v0.19.0), metMage, cleared1
  load() {
    try {
      // (polish, 2026-12-23) a save that can't be read (the browser or the computer stopped halfway through writing it) used to start the player from
      // nothing, and the next save wrote over it. The last good one is kept beside it now, and comes back.
      if (typeof Slots !== 'undefined') Slots.watch();
      const { data: s, raw, spare } = bankRead(this.key);
      this.mended = !!spare;
      if (s && !spare && Store.canWrite) try { localStorage.setItem(this.key + '.bak', raw); } catch (e) { /* keep the existing backup */ }
      if (!s) { this.story.lessons86 = true; this.story.metFx = {}; this.story.looked = { _gloss: true }; return; }          // (v0.86.0) a new save starts on the new lessons
      for (const id in s.items || {}) if (ITEMS[id] && !ITEMS[id].gear && s.items[id] > 0) this.items[id] = Math.floor(s.items[id]);
      for (const k of ['embers', 'runs', 'wins', 'homes', 'elites']) if (typeof s[k] === 'number') this[k] = Math.max(0, Math.floor(s[k]));
      // The camp, presets and the Collector refer to individual copies, including identical charms.
      // Removing a piece leaves a gap. Renumbering the rest on reload used to give camp extra gear.
      const validId = n => Number.isSafeInteger(n) && n > 0, used = new Set();
      if (validId(s.uid)) this.uid = Math.max(this.uid, s.uid);
      for (const p of s.gear || []) if (p && GEAR[p.id]) {
        const uid = validId(p.uid) && !used.has(p.uid) ? p.uid : this.uid;
        this.uid = Math.max(this.uid, uid + 1); used.add(uid);
        this.gear.push({ uid, id: p.id, lv: clamp(Math.floor(p.lv || 0), 0, gearLimit(GEAR[p.id])) });
        if (p.worn) this.wornOf(typeof p.by === 'string' && KITS[p.by] ? p.by : 'hero')[p.two ? 'charm2' : GEAR[p.id].slot] = uid;
      }
      for (const id in s.prints || {}) if (GEAR[id]) this.prints[id] = true;
      for (const k in s.seen || {}) { const e = s.seen[k]; if (foeKept(k) && e) { const o = this.know(k); o.met = Math.max(0, Math.floor(e.met || 0)); o.felled = Math.max(0, Math.floor(e.felled || 0)); for (const id in e.drops || {}) if (ITEMS[id]) o.drops[id] = true; } }
      for (const id in s.told || {}) this.told[id] = true;
      for (const k in s.aff || {}) if (['weak', 'resist', 'normal'].includes(s.aff[k])) this.aff[k] = s.aff[k];
      // JSON.parse has already made independent objects. Keep lists as lists, including the group drawing.
      if (s.story) Object.assign(this.story, s.story);
      if (this.story.a5Draw && !Array.isArray(this.story.a5Draw))
        this.story.a5Draw = Object.values(this.story.a5Draw).filter(k => typeof k === 'string');
      if (s.pouch && typeof s.pouch === 'object' && typeof POUCH !== 'undefined') { this.pouch = {}; for (const id of POUCH_ORDER) this.pouch[id] = clamp(Math.floor(s.pouch[id] || 0), 0, POUCH_MAX); if (!s.pouchEach) pouchReset(); }          // (v0.48.0; plan 106: a save from before holds what was left, not what each fight starts with)
      for (const k in s.lore || {}) if (Array.isArray(s.lore[k])) this.lore[k] = s.lore[k].filter(id => typeof id === 'string' && (typeof MOVES === 'undefined' || MOVES[id]));
      if (s.arts && typeof s.arts === 'object') for (const k in s.arts) if (s.arts[k] && Array.isArray(s.arts[k].skills)) this.arts[k] = { skills: s.arts[k].skills.filter(x => typeof x === 'string'), left: Array.isArray(s.arts[k].left) ? s.arts[k].left.filter(x => typeof x === 'string') : [], ult: s.arts[k].ult, v: s.arts[k].v };
      // (v0.41.0) levels
      for (const k in s.lv || {}) {
        const L = s.lv[k];
        if (!L || typeof L.lv !== 'number') continue;
        const gain = {};
        for (const st in L.gain || {}) if (typeof L.gain[st] === 'number') gain[st] = Math.max(0, Math.floor(L.gain[st]));
        const lv = clamp(Math.floor(L.lv), 1, LV_MAX);
        this.lv[k] = { lv, xp: lv === LV_MAX ? 0 : Math.max(0, Math.floor(L.xp || 0)), gain };
      }
      if (Array.isArray(s.party)) this.party = s.party.filter(k => typeof k === 'string').slice(0, 4);
      // (a save from before the story: she came after the first run, and the area may have been cleared)
      if (!s.story) { if (this.runs > 0) this.story.metMage = true; if (this.wins > 0) this.story.cleared1 = true; }
      if (!s.skillCurve && typeof Levels !== 'undefined') Levels.migrateSkills();
      if (typeof applyArts === 'function') applyArts();
      if (!this.story.metFx && this.runs > 0) this.story.metFx = { all: true };
      // (v0.86.0, plan 34) a save from before the short lessons has had the long ones: the basics count as taught
      if (this.runs > 0 && !this.story.lessons86) { for (const id of ['skills', 'counter', 'heat', 'stagger', 'items', 'dodge', 'analyze', 'speed', 'evasion', 'map', 'boons', 'embers']) this.story['taught.' + id] = true; if (this.story['taught.mage']) this.story['taught.elements'] = true; if (this.story['taught.duelist']) this.story['taught.unmask'] = true; if (this.story['taught.archer']) this.story['taught.study'] = true; }
      this.story.lessons86 = true;          // (v0.86.0, plan 34) a save from before statuses were met: its glossary keeps every page
      if (this.story.cleared1) this.story.beatShell = true;          // (v0.47.0) a save that beat the Shell Beast when it ended the area
      seenMend(this);
    } catch (e) { if (typeof Slots !== 'undefined') Slots.fail(this.key); }
  },
  falls() { return Math.max(0, this.runs - this.wins - (this.homes || 0)); },          // (2026-12-23) runs lost: going home by choice counted as one
  save() {
    if (!Store.canWrite) return;
    Store.writes++;
    try {
      const raw = JSON.stringify(this.data());
      if (typeof Slots !== 'undefined') return Slots.write(this.key, raw);
      localStorage.setItem(this.key, raw); return true;
    } catch (e) { if (typeof Slots !== 'undefined') Slots.fail(this.key); return false; }
  },
  // everything saved, as one object (2026-12-15: also kept with a run's save, js/runsave.js)
  data() {
    const gear = this.gear.map(({ uid, id, lv }) => {
      const by = this.wearer(uid);
      return by ? { uid, id, lv, worn: 1, by, two: this.wornAll[by].charm2 === uid ? 1 : undefined } : { uid, id, lv, worn: 0 };
    });
    return { at: Date.now(), uid: this.uid, items: this.items, embers: this.embers, runs: this.runs, wins: this.wins, homes: this.homes, gear, prints: this.prints, seen: this.seen, elites: this.elites, told: this.told, aff: this.aff, story: this.story, party: this.party, arts: this.arts, skillCurve: 1, lv: this.lv, lore: this.lore, pouch: this.pouch, pouchEach: 1 };
  },
  // Something comes home. A blueprint is learned and a relic becomes a piece owned; the rest is stored.
  add(id, n = 1) {
    if (n > 0) { const H = this.story.had = this.story.had || {}; H[id] = true; }          // (v0.56.0: ever had, for itemHad)
    const I = ITEMS[id];
    if (I && I.kind === 'print') { this.prints[I.gear] = true; return; }
    if (I && I.kind === 'relic') { for (let i = 0; i < n; i++) this.gear.push({ uid: this.uid++, id: I.gear, lv: 0 }); return; }
    this.items[id] = (this.items[id] || 0) + n;
  },
  knows(id) { return !!(GEAR[id] && !GEAR[id].base && (GEAR[id].known || this.prints[id])); },
  // what is known of a kind of monster (made on first asking)
  know(kind) { return this.seen[kind] || (this.seen[kind] = { met: 0, felled: 0, drops: {} }); },
  piece(uid) { return this.gear.find(p => p.uid === uid) || null; },
  // what a fight showed of the enemies' elements (the engine notes it in F.aff), kept from now on; saved
  // with everything else when the run ends
  learn(F) {
    for (const k in F.aff || {}) this.aff[k] = F.aff[k];
    // (v0.44.0) lore she saw, kept only when the fight is won; F.loreNew: what was new, for her moment on the victory screen
    if (F.over === 'won' && F.lore && !F.loreDone) {
      F.loreDone = true; F.loreNew = [];
      const L = (this.lore.archer = this.lore.archer || []);
      for (const k in F.lore) if (!L.includes(F.lore[k])) { L.push(F.lore[k]); F.loreNew.push(F.lore[k]); }
      if (F.loreNew.length && typeof applyArts === 'function') applyArts();
    }
  },
  // an element of a kind of monster: 'weak', 'resist', 'normal', or null (not tried yet: '?')
  affOf(kind, el, F) { const k = kind + ':' + el; return (F && F.aff && F.aff[k]) || this.aff[k] || null; },
  wornPiece(slot) { return this.piece(this.worn[slot]); },
};

// (plan 106) After a boss, and after half of the elites: one more of an item in every fight of this run, on the run's own dice.
// Potions come most. At POUCH_MAX there is no room for more. Returns what was added.
const POUCH_WEIGHT = { potion: 50, draught: 25, clear: 15, ash: 10, honey: 0, rain: 0, pin: 0 };
// (2026-12-13, plan 27) on the steppe half of the Clearwater that would drop is one of its own two bottles: Copper Pins on
// the Storm Ridge, Rain Water in the other acts
const steppeBottle = id => (id === 'clear' && typeof Run !== 'undefined' && Run.s && typeof areaOf === 'function' && areaOf(Run.s) === 2 && (Run.s.n || 0) % 2 ? (actNo(Run.s) === 2 ? 'pin' : 'rain') : id);
function pouchDrops(rng, kind) {
  const n = kind === 'boss' ? 1 : kind === 'elite' ? (rng() < 0.5 ? 1 : 0) : 0, got = [];
  for (let i = 0; i < n; i++) {
    let r = rng() * 100, id = 'potion';
    for (const k of POUCH_ORDER) if ((r -= POUCH_WEIGHT[k]) < 0) { id = steppeBottle(k); break; }
    if ((Bank.pouch[id] || 0) < pouchMax()) { Bank.pouch[id] = (Bank.pouch[id] || 0) + 1; got.push(id); }
  }
  return got;
}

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
const ROSTER_ROLE = { mage: 'Casts elemental spells charged by key presses.', duelist: 'Attacks quickly, adds Marks, then spends Marks on a finisher.', archer: 'Holds and releases shots to build Steady for a guaranteed crit.', healer: 'Rings bells on the beat to heal, bless and revive allies.' };
// (v0.47.0) each joins in their act of area 1 (js/acts.js): the duelist in act 2, the archer and the healer in act 3
function rosterOpen(kind) { return kind === 'mage' ? !!Bank.story.metMage : !!KITS[kind] && (!!Bank.story['met' + kind.charAt(0).toUpperCase() + kind.slice(1)] || !!Bank.story.cleared1); }
// (v0.33.0) Auto-battle opens once the whole roster has joined (the user: "auto battle can be unlocked later on once you
// have the full party")
// (v0.56.0) A material the player has come across: carried, ever brought home, or seen to drop. Others show as ? ? ?
// (the user: "they shouldnt show stuff players havent experienced yet").
function itemHad(id) {
  const I = ITEMS[id]; if (!I) return false;
  if ((Bank.items[id] || 0) > 0 || (Bank.story.had && Bank.story.had[id])) return true;
  if (I.from && Bank.seen[I.from] && Bank.seen[I.from].drops && Bank.seen[I.from].drops[id]) return true;
  const rs = typeof Run !== 'undefined' && Run.s; return !!(rs && rs.pack && rs.pack[id]);
}
const itemShown = id => (itemHad(id) ? ITEMS[id].name : '? ? ?');
const metKind = k => !!(Bank.seen[k] && Bank.seen[k].met);
// a practice fight offered (Yard, Options, the number keys): every monster in it met (the Sparring Golem always)
const practiceOK = id => (FIGHTS[id].enemies || []).every(e => e.kind === 'golem' || metKind(e.kind));
function autoOpen() { return ROSTER.every(rosterOpen); }
// (v0.50.0) everyone who has joined goes. The user: "picking isnt needed with the swap function i think". The first
// two in the order they joined start on the stage, the rest on the bench, and the swap changes that in a fight.
function partyOf() {
  const all = ROSTER.filter(rosterOpen);
  return [...new Set((Bank.party || []).filter(k => all.includes(k)).concat(all))];
}

function townOpen(id) {
  if (id === 'stall') return Bank.elites > 0;
  if (id === 'archive') return Bank.wins > 0;
  return id !== 'tannery';
}
const TOWN_WAITS = {
  stall: 'Defeat an elite to open the charm stall',
  archive: 'Clear an area to open the Archive',
  tannery: 'The armorer is still out on the road',
};

// Trade three matching parts for one of the next grade. Area 6's lines
// finish with a Legendary Heartstone. No trade makes a Mythic.
const TRADE_N = 3;
function tradeOf(id) {
  const I = ITEMS[id], L = I && I.kind === 'part' ? I.line || DROPS_OF[I.from] : null, i = L ? L.indexOf(id) : -1;
  return i >= 0 && i < L.length - 1 ? L[i + 1] : null;
}

// (v0.86.0) NEW tags. The user picked "a small tag on anything new since you last looked": a skill just learned in
// the Gate's Arts list, a lesson in the glossary, a blueprint at the Forge. What has been looked at is kept in
// Bank.story.looked; the first time this runs on a save, everything already there counts as looked at, so only what
// comes after shows. A tag stays up for the rest of the visit once looked at (Fresh.now) and is gone the next time.
const Fresh = {
  now: new Set(),
  // every key there is to look at now: arts learned (fighters who have joined), lessons seen, blueprints owned
  keys() {
    const out = [];
    // (only what is learned, by level or the story: a fighter's starting skills come with them and are never new)
    if (typeof ARTS !== 'undefined') for (const k in ARTS) if (k === 'hero' || rosterOpen(k)) for (const id of ARTS[k].skills.concat(ARTS[k].ults)) if (artsKnown(k, id) && (LEARN[k] || {})[id]) out.push('art.' + k + '.' + id);
    if (typeof COACH !== 'undefined') for (const id in COACH) if (coachTaught(id)) out.push('lesson.' + id);
    if (typeof GLOSSARY !== 'undefined') for (const e of GLOSSARY) if (e.id && !e.lesson && glossShown(e)) out.push('gloss.' + e.id);          // (glossary pages met)
    for (const id in GEAR) if (!GEAR[id].known && Bank.prints[id]) out.push('print.' + id);
    return out;
  },
  book() {
    let L = Bank.story.looked;
    if (!L || typeof L !== 'object') { L = Bank.story.looked = {}; for (const k of this.keys()) L[k] = true; }
    if (!L._gloss) { L._gloss = true; for (const k of this.keys()) if (k.startsWith('gloss.')) L[k] = true; }          // (a save from before glossary tags: what it has is not new)
    return L;
  },
  is(key) { const p = key.split('.'); if (p[0] === 'art' && !(LEARN[p[1]] || {})[p[2]]) return false; return !this.book()[key] || this.now.has(key); },
  // the cursor is on it: looked at (its tag stays up until the menu is next opened)
  look(key) { const L = this.book(); if (!L[key]) { L[key] = true; this.now.add(key); if (typeof Bank.save === 'function') Bank.save(); } },
  any(pre) { return this.keys().some(k => k.startsWith(pre) && this.is(k)); },
  clear() { this.now.clear(); },
  // the tag itself: a small ember-gold NEW, right-aligned at (x, y)
  draw(x, y) { const w = uiTextW('NEW', { track: 1 }) + 5; uiBox(x - w, y - 8, w, 10, '#ffb84a'); uiBox(x - w, y - 8, w, 1, '#fff0c0'); uiBox(x - w, y + 1, w, 1, '#c0701c'); uiText('NEW', x - 2, y, { color: '#2a1206', align: 'right', track: 1 }); return w; },
};
