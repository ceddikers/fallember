'use strict';
// The run (v0.7.0). The user: "we'll have a roguelike function with normal fights, elites, etc. ... the
// normal enemies should have 2-3 different attack patterns and styles so players need to learn those".
// Their choices: a branching map (the whole area seen, the route picked), boons after fights and gold for
// shops, and a fall ends the run.
//
//  - A run is one area: a map of rows of nodes joined by paths. Row 0 is fights; row 3 is treasure; row 6
//    is a rest before the boss at the top. Between them: fights, elites (from row 2), shops and rests.
//  - The hero's health carries from fight to fight. Focus starts afresh each fight.
//  - A won fight gives gold and a pick of one of three boons (or none); an elite gives more gold and
//    stronger boons. A shop sells boons and mending for gold. A rest heals, or trains a boon.
//  - A fall ends the run; beating the boss clears the area. Either way, Space starts a new run.
//  - The boss is a stand-in until the user's first boss is designed (plan, section 2, decision 4).
// Everything is drawn from the run's seed, so a run can be replayed.

// ---------------------------------------------------------------- boons
// tier 1: common; tier 2: from elites, treasure and the shop's dearer shelf. stat: added to the hero's
// stats (v0.8.0); mod: changes to a fight (FIGHT_MODS in engine.js, added or multiplied); run: changes to
// the run itself.
// (v0.58.0) A tester: "it's not really a choice if I only have three and they're all Him", and "str+4 doesn't
// quite feel like a boon" (levels give stats now). The user: a choice of four, one for each fighter on the field
// and one for the party. So a boon is either party (for everyone) or goes to one fighter, taken as 'id@kind'
// (for: only that one, or those, may take it). gone: no longer offered (the stat boons); a run that has one keeps it.
const BOONS = {
  steady:      { tier: 1, name: 'Steady Stance',  text: 'A good block lets through 25% of the damage instead of 50%.', mod: { goodBlock: 0.25 }, set: true },
  kindling:    { party: true, tier: 1, name: 'Kindling',       text: 'Everyone starts each fight with 2 more Focus.', mod: { startFocus: 2 } },
  lightStep:   { tier: 1, name: 'Light Step',     text: 'A dodge in time gives 1 Focus.', mod: { dodgeFocus: 1 } },
  dressing:    { party: true, tier: 1, name: 'Field Dressing', text: 'Everyone heals 50 HP after each won fight.', run: { healAfter: 50 } },
  riposte:     { tier: 2, name: 'Riposte',        text: 'Counters deal 50% more damage.', mod: { counterMul: 1.5 }, mul: true },
  breaker:     { tier: 2, name: 'Breaker',        text: 'Hits fill the stagger bar 35% faster.', mod: { stagMul: 1.35 }, mul: true },
  crushing:    { tier: 2, name: 'Crushing Blows', text: 'Hits on broken enemies deal double damage.', mod: { breakMult: 2 }, set: true },
  emberHeart:  { tier: 2, name: 'Ember Heart',    text: 'Skills and ultimates deal 25% more damage.', mod: { skillMul: 1.25 }, mul: true },
  lastLight:   { tier: 2, name: 'Last Light',     text: 'The ultimate ring fills a quarter faster.', mod: { odRate: 0.25 } },          // (v0.62.0: was 1 less Focus)
  // (v0.26.0) more of them (the user, 2026-12-05: "start developing boons"). Some use what crafted gear already
  // does to a fight; all: added to everyone's stats, the party's too; for: offered only while that one is on
  // the run, and about their own gauge.
  deepBreath:  { tier: 1, name: 'Deep Breath',    text: 'Bracing heals 8% of max HP.', mod: { braceHeal: 0.08 } },
  hammerWrist: { tier: 1, name: 'Hammer Wrist',   text: 'Counters fill stagger 50% more.', mod: { counterStag: 1.5 }, mul: true },
  gambit:      { tier: 2, name: 'Opening Gambit', text: 'The first clean hit on each enemy is a critical hit.', mod: { openCrit: 1 }, set: true },
  hotStreak:   { tier: 2, name: 'Hot Streak',     text: 'A critical hit gives 1 Focus, once per turn.', mod: { critFocus: 1 }, set: true },
  slipstream:  { tier: 2, name: 'Slipstream',     text: 'A dodge in time gives Haste for 1 turn.', mod: { dodgeHaste: 1 }, set: true },
  stoneGuard:  { tier: 2, name: 'Stone Guard',    text: 'A clean block heals 3% of max HP.', mod: { blockHeal: 0.03 } },
  flourish:    { tier: 1, name: 'Flourish',       text: "The duelist's clean cuts leave 1 more Mark.", mod: { markMore: 1 }, set: true, for: 'duelist' },
  executioner: { tier: 2, name: 'Executioner',    text: "The duelist's finishers deal 12% more for each Mark.", mod: { reapMore: 0.12 }, for: 'duelist' },
  heldBreath:  { tier: 1, name: 'Held Breath',    text: 'The archer starts each fight with 2 Steady.', mod: { steadyStart: 2 }, set: true, for: 'archer' },
  trueFlight:  { tier: 2, name: 'True Flight',    text: "Each point of Steady makes the archer's shots deal 4% more.", mod: { steadyMore: 0.04 }, for: 'archer' },
  evensong:    { tier: 1, name: 'Evensong',       text: 'The healer starts each fight with 2 Resonance.', mod: { chimeStart: 2 }, set: true, for: 'healer' },
  warmLantern: { tier: 2, name: 'Warm Lantern',   text: "At the start of each of the healer's turns, her lantern heals whoever has the lowest HP, more for each Resonance she has.", mod: { glowMore: 0.5 }, set: true, for: 'healer' },
  // (v0.27.0) boons about how you play, ideas taken from Expedition 33's Pictos, Dead Cells, Slay the Spire and
  // Darkest Dungeon (the user: "more universal boons are good! gameplay based ones are good, too"). Our own
  // names and numbers; each one leans on the presses.
  rhythm:      { party: true, tier: 2, name: 'Unbroken Rhythm', text: 'Each clean press in a row, by anyone, makes the party hit 2% harder (up to 20%). A miss, or a hit you fail to block, resets it.', mod: { streakMul: 0.02 }, set: true },
  secondWind:  { party: true, tier: 2, name: 'Second Wind',    text: 'Once per fight, each fighter survives a hit that would knock them out, with 1 HP.', mod: { lastStand: 1 }, set: true },
  shellWill:   { tier: 1, name: 'Shell of Will',  text: 'Bracing also gives a ward worth 10% of max HP until the next turn.', mod: { braceWard: 0.1 }, set: true },
  primer:      { tier: 2, name: 'Riposte Primer', text: 'After a counter, the next attack deals 30% more damage.', mod: { primed: 0.3 }, set: true },
  glassEdge:   { party: true, tier: 2, name: 'Glass Edge',     text: 'Risky: the party deals 30% more damage, but every timing window is 20% smaller.', mod: { glassMul: 1.3, glassTight: 0.8 }, set: true },
  shatter:     { tier: 2, name: 'Shatterpoint',   text: 'Breaking an enemy gives 2 Focus and doubles the Marks on it.', mod: { breakFocus: 2, breakMarks: 1 }, set: true },
  firstLight:  { tier: 1, name: 'Opening Bell',   text: 'The first attack of each fight deals 25% more damage.', mod: { firstMul: 0.25 } },
  reapersDue:  { tier: 1, name: "Reaper's Due",   text: 'Knocking out an enemy gives 1 Focus and heals 5% of max HP.', mod: { killFocus: 1, killHeal: 0.05 } },
  wallBack:    { tier: 2, name: 'Back to the Wall', text: 'Below 33% HP, hits deal 35% more damage.', mod: { lowMul: 0.35 }, set: true },
  coverCall:   { tier: 1, name: 'Covering Call',  text: 'When one hero counters, everyone else gains 1 Focus.', mod: { coverFocus: 1 }, set: true, party: true },
  // one each for the hero and the three newest (the duelist's about his string's gamble)
  bankedFire:  { tier: 1, name: 'Banked Fire',    text: 'Starts each fight with 2 Heat.', mod: { heatStart: 2 }, set: true, for: 'hero' },
  hedge:       { tier: 1, name: 'Gilded Edge',    text: "The duelist's gold zone (where a press lays a golden Mark) is 50% wider.", mod: { perfectMore: 0.2 }, set: true, for: 'duelist' },
  allIn:       { tier: 2, name: 'Golden Hour',    text: "The duelist's golden Marks count as 3 Marks in a finisher, not 2.", mod: { goldMark: 1 }, set: true, for: 'duelist' },
  pitch:       { tier: 1, name: 'Perfect Pitch',  text: "When every press in one of the healer's songs is clean, she gets 1 more Resonance.", mod: { songMore: 1 }, set: true, for: 'healer' },
  // (v0.27.1) more (the user: "add even more boons")
  bloodPrice:  { tier: 1, name: 'Blood Price',    text: 'A critical hit heals 3% of max HP, once per turn.', mod: { critHeal: 0.03 } },
  rattle:      { tier: 1, name: 'Rattling Guard', text: "Clean blocks fill the attacker's stagger bar twice as much.", mod: { blockStag: 2 }, set: true },
  grief:       { tier: 2, name: 'Grief into Fire', text: 'When a fighter falls, the others get 2 Focus and deal 20% more damage for the rest of the fight.', mod: { fallFocus: 2, fallMul: 0.2 }, set: true, party: true },
  barbs:       { tier: 1, name: 'Barbed Guard',   text: 'Blocking a hit in time hurts the attacker for 25% of its damage.', mod: { thorn: 0.25 } },
  tailwind:    { tier: 1, name: 'Tailwind',       text: 'Haste lasts 1 turn longer.', mod: { hasteMore: 1 }, set: true },
  mercy:       { tier: 2, name: 'Mercy Stroke',   text: 'Hits on an enemy below 25% HP deal 40% more damage.', mod: { lowFoeMul: 0.4 }, set: true },
  layered:     { tier: 1, name: 'Layered Wards',  text: 'Wards she makes are 33% stronger.', mod: { wardMul: 1.33 }, set: true, for: ['mage', 'healer', 'archer'] },
  loadedDice:  { party: true, tier: 2, name: 'Loaded Dice',    text: "Risky: everyone gets CRIT +12%, but hits that don't crit deal 10% less.", all: { crit: 12 }, mod: { nonCritMul: 0.9 }, set: true },
  patience:    { tier: 1, name: 'Patient Blade',  text: 'After bracing, the next attack deals 40% more damage.', mod: { braceNext: 0.4 }, set: true },
  tithe:       { party: true, tier: 1, name: 'Ember Tithe',    text: '25% more gold from every fight and chest.', run: { goldMore: 0.25 }, set: true },
  purse:       { party: true, tier: 1, name: "Pilgrim's Purse", text: 'Boons in shops cost 20% less.', run: { priceOff: 0.2 }, set: true },
  wildfire:    { tier: 1, name: 'Wildfire',       text: 'Taking a hit costs only half as much Heat.', mod: { heatKeep: 2 }, set: true, for: 'hero' },
  wellspring:  { tier: 1, name: 'Wellspring',     text: 'The mage starts each fight holding an Echo of water.', mod: { echoStart: 'water' }, set: true, for: 'mage' },
  calmBreath:  { tier: 1, name: 'Calm Breath',    text: "A missed release only halves the archer's Steady instead of emptying it.", mod: { steadyKeep: 1 }, set: true, for: 'archer' },
  oldMask:     { tier: 1, name: 'Well-worn Mask', text: 'The duelist puts his mask back on a turn sooner.', mod: { bareLess: 1 }, set: true, for: 'duelist' },
  harmony:     { tier: 2, name: 'Harmony',        text: "When every press in one of the healer's songs is clean, everyone gets 1 Focus.", mod: { songFocus: 1 }, set: true, for: 'healer' },
  // (plan 21) Sable's own: only beating her offers them (never in a shop or after another fight), one for each of
  // her powers: time, gravity and the void
  hourLock:    { party: true, tier: 2, sable: true, name: 'Hour Lock',   text: 'In every fight, enemies take their first turn later.', mod: { foeLate: 0.6 }, set: true },
  heavyFall:   { party: true, tier: 2, sable: true, name: 'Heavy Fall',  text: "Blocks and counters fill an enemy's stagger bar 60% faster.", mod: { blockStag: 1.6, counterStag: 1.6 }, set: true },
  voidMantle:  { party: true, tier: 2, sable: true, name: 'Void Mantle', text: 'Everyone starts each fight with a shield worth 20% of their max HP.', mod: { startWard: 0.2 }, set: true },
};
const SABLE_BOONS = ['hourLock', 'heavyFall', 'voidMantle'];

const boonId = e => e.split('@')[0], boonWho = e => e.split('@')[1] || null, boonOf = e => BOONS[boonId(e)];
const boonFor = (id, who) => { const B = BOONS[id]; return !B.for || [].concat(B.for).includes(who); };

// ---------------------------------------------------------------- encounters
// Where enemies stand, by how many there are (the fight layouts used so far).
function placeEnemies(kinds) {
  const at = kinds.length === 1 ? [[452, 0]] : kinds.length === 2 ? [[440, 14], [522, -14]] : kinds[2] === 'hunter' ? [[418, 14], [468, -24], [522, 2]] : [[430, 12], [490, -22], [556, 2]];          // (plan 18, hunter: she is big; she comes in nearer, so her tail stays on the screen)
  return kinds.map((k, i) => ({ kind: k, x: at[i][0], y: FIGHT_Y + at[i][1] + (k === 'duskwing' ? -6 : 0) })).map(e => (e.kind === 'shellbeast' ? Object.assign(e, { x: 430 }) : e));   // (the shell beast is long: it stands further in)
}
const ENCOUNTERS = {
  early: [
    { name: 'A Tusker', kinds: ['tusker'] },
    { name: 'Two Duskwings', kinds: ['duskwing', 'duskwing'] },
  ],
  late: [
    { name: 'Two Tuskers', kinds: ['tusker', 'tusker'] },
    { name: 'Tusker and Duskwing', kinds: ['tusker', 'duskwing'] },
    { name: 'Tusker and two Duskwings', kinds: ['tusker', 'duskwing', 'duskwing'] },
  ],
  elite: [
    { name: 'Elite: the Sparring Golem', kinds: ['golem'] },
    { name: 'Elite: Golem and Duskwing', kinds: ['golem', 'duskwing'] },
  ],
  boss: [
    { name: 'The Shell Beast', kinds: ['shellbeast'] },          // (v0.25.0: it was a stand-in, Golem and Tusker)
  ],
};

const NODE = {
  fight:    { name: 'Fight',    text: 'Normal enemies. Gold and a boon.' },
  elite:    { name: 'Elite',    text: 'A tough enemy. More gold, a stronger boon.' },
  rest:     { name: 'Rest',     text: 'Heal, or train a new boon.' },
  shop:     { name: 'Shop',     text: 'Spend gold on boons and mending.' },
  treasure: { name: 'Treasure', text: 'Gold, and a choice of strong boons.' },
  event:    { name: 'Event',    text: 'Something on the road.' },
  boss:     { name: 'Boss',     text: 'The end of the area.' },
};

const MAP_ROWS = 8, MAP_COLS = 4, MAP_STOPS = [13, 15];          // (v0.56.0) stops on an act's map, the boss not counted
// (v0.84.0) maps grow through an area: act 1 as before (7 stops a road), act 2 two rows more, act 3 four
const MAP_SIZE = { 1: { rows: 8, stops: [13, 15] }, 2: { rows: 10, stops: [16, 19] }, 3: { rows: 12, stops: [20, 23] } };
const mapRows = M => (M && M.rows) || MAP_ROWS;
// (v0.84.0) the new kinds of stop, on their own dice so the rest of the map is as it was: Unknown stops (what they
// are is drawn when you step on one), an Ember Well (an ultimate ring filled, a drink, or embers) and a Smith
// (a worn piece tempered for the run). Each takes the place of a plain fight, never two on a row.
function mapExtras(M, r0, act) {
  const ROWS = mapRows(M), last = ROWS - 2, mid = Math.round(last / 2), r = makeRng(Math.floor(r0() * 1e9) >>> 0);
  // (a Well takes a spare campfire's place where it can, a Smith a second shop's: the fights stay as they were)
  const of = t => Object.values(M.nodes).filter(n => n.type === t && n.row > 0 && n.row < last && n.row !== mid);
  const put = (type, n, from = 1, over) => {
    for (let k = 0; k < n; k++) {
      const spare = over && (over === 'shop' ? Object.values(M.nodes).filter(q => q.type === 'shop').length > 1 : true) ? of(over) : [];
      const can = (spare.length ? spare : of('fight')).filter(q => q.row >= from && !Object.values(M.nodes).some(o => o.row === q.row && o.type === type));
      if (!can.length) return;
      can[Math.floor(r() * can.length)].type = type;
    }
  };
  put('unknown', act - 1, 1);          // (and one more where a road event was going to be: roadPlace, js/roadevents.js)
  put('well', 1, 2, 'rest');
  if (act > 1) put('smith', 1, 3, 'shop');          // (act 1 is short, and tuned as it is: no smith there)
}

// ---------------------------------------------------------------- the scripted first run (v0.18.0, plan 07)
// Until Area 1 has been cleared once, its map is set by hand, each stop teaching one thing in order (plan 07
// section 2). A stop with enc fights exactly that; an event stop opens EVENTS[event]. The meeting with the
// mage is only on it until she has been met; after that her stop is treasure.
// (row, column, type, and what: an encounter's name and kinds, or an event's id)
// (v0.56.0) The user: "make sure the stop before the boss is always a campfire": the rest moved from row 3 to row 6,
// and the stops after the shrine each came up a row.
const STORY_STOPS = [
  [0, 1.5, 'fight', { name: 'A Tusker', kinds: ['tusker'] }],
  [1, 1.5, 'fight', { name: 'Two Duskwings', kinds: ['duskwing', 'duskwing'] }],
  [2, 1.5, 'event', 'shrine'],
  [3, 1.5, 'fight', { name: 'Tusker and Duskwing', kinds: ['tusker', 'duskwing'] }],      // (the shell fight, once its enemy is drawn: plan 07)
  [4, 1, 'fight', { name: 'Two Tuskers', kinds: ['tusker', 'tusker'] }],
  [4, 2, 'shop'],
  [5, 1.5, 'elite', { name: 'Elite: the Sparring Golem', kinds: ['golem'] }],          // (v0.63.0: the Road Ogre in his place, js/foes/acts-foes.js)
  [6, 1.5, 'rest'],
];

// ---------------------------------------------------------------- events (v0.18.0, plan 02 section 5)
// An event: a title, two or three lines, and two to four choices with their effects written on them.
// act(s) does what the choice does; it may start a fight (Run.fight).
const EVENTS = {
  // the mage, met on the road (plan 07 stop 3): either way she joins
  shrine: {
    title: 'A SHRINE ON THE ROAD', pic: 'full.mage.action', cut: 'shrine',      // (cut: a cutscene before the choice, js/cutscene.js)
    lines: ['Duskwings are diving at a shrine by the road. Someone is inside.', 'A girl is holding them off with an open book. Frost comes off the pages.', 'There are too many for her.'],
    choices: [
      { label: 'Step in beside her', sub: 'Fight them together. She joins you', act: s => { Run.join('mage'); s.afterCut = 'shrineAfter'; Run.fight({ name: 'At the shrine', kinds: ['duskwing', 'duskwing'] }, 'fight'); } },
      { label: 'Draw them off her', sub: 'Fight them alone. She follows after', act: s => { s.joinAfter = 'mage'; s.afterCut = 'shrineAfter'; Run.fight({ name: 'At the shrine', kinds: ['duskwing', 'duskwing'] }, 'fight'); } },
    ],
  },
};

const Run = {
  s: null,

  // A new run from a seed. gear: the pieces he sets out in ([{ id, lv }], what is worn at the Gate);
  // they stay as they are for the whole run.
  start(seed, gear = wornNowOf('hero')) {
    const r = makeRng((seed * 2654435761) >>> 0), hp = heroWith(gear).hp;
    // party: who walks the road with him (v0.13.0: the mage, once she has come to town), each with health
    // carried from fight to fight like his
    // (v0.26.0) each sets out in what they wear, like him
    // (v0.38.0) everyone who has joined comes along: those chosen at the Gate start on the stage, the rest on the bench
    const order = partyOf().concat(ROSTER.filter(k => rosterOpen(k) && !partyOf().includes(k)));
    const party = order.map(kind => { const g = wornNowOf(kind), hp = fighterWith(kind, g).hp; return { kind, hp, hpMax: hp, gear: g }; });
    this.s = { seed, r, map: Bank.story.cleared1 ? this.makeMap(r) : this.storyMap(), story: !Bank.story.cleared1, at: null, path: [], hp, hpMax: hp, gold: 0, boons: [], fights: 0, n: 0, result: null, gear, party,
      pack: {}, embers: 0, home: null,     // pack: items found this run; embers; home: what came back when it ended
      seen: {}, elites: 0, before: null }; // seen, elites: what was learned of the monsters (items.js, Bank.seen); before: home as it was when the run ended
    // (v0.47.0) area 1 is three acts (js/acts.js): the run starts at the furthest act reached, on that act's map
    if (typeof actMap === 'function') {
      const s = this.s; s.act = actStart();
      s.party = s.party.filter(p => actJoined(p.kind, s.act));          // (v0.49.0) nobody walks an act before they join in it
      s.map = actMap(s); s.story = s.act === 1 && !Bank.story.cleared1;
      if (typeof actVisited === 'function') actVisited(s.act);          // (v0.51.0)
    }
    if (typeof Ember !== 'undefined') Ember.start(() => RunUI.open('map')); else RunUI.open('map');          // (v0.49.0) a word from the ember first, once it has spoken
  },

  // The map: four walkers climb from row 0, each step up and at most one column across; the nodes and
  // paths they leave are the map. Every node of row 6 leads to the boss.
  // (v0.56.0) The user: "13 to 25 is a bit much, maybe 13-15 per?": three walkers, and the walk is made again
  // (from the same seed, so a run's map never changes) until it leaves 13 to 15 stops.
  makeMap(r, act = 1) {
    // (v0.84.0) The user: "it could also scale, act 1 being 7, act 2 a bit longer, act 3 longest": MAP_SIZE by the act
    // in its area (8, 10 or 12 rows). Act 1's walk is as it was, so its maps come out as before.
    const Z = MAP_SIZE[act] || MAP_SIZE[1], ROWS = Z.rows, STOPS = Z.stops, last = ROWS - 2, mid = Math.round(last / 2), early = Math.floor(last / 3);
    let nodes, edges, best = null;
    const id = (row, c) => row + ',' + c;
    for (let tries = 0; tries < 80; tries++) {
      nodes = {}; edges = {};
      const node = (row, c) => nodes[id(row, c)] || (nodes[id(row, c)] = { id: id(row, c), row, c, type: null });
      const link = (a, b) => { (edges[a] = edges[a] || []); if (!edges[a].includes(b)) edges[a].push(b); };
      const cols = [0, 1, 2, 3];
      for (let i = 3; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [cols[i], cols[j]] = [cols[j], cols[i]]; }
      for (const s of cols.slice(0, 3)) {
        let c = s;
        node(0, c);
        for (let row = 0; row < ROWS - 2; row++) {
          const nc = clamp(c + Math.floor(r() * 3) - 1, 0, MAP_COLS - 1);
          node(row + 1, nc); link(id(row, c), id(row + 1, nc)); c = nc;
        }
      }
      const n = Object.keys(nodes).length, off = n < STOPS[0] ? STOPS[0] - n : n > STOPS[1] ? n - STOPS[1] : 0;
      if (!best || off < best.off) best = { nodes, edges, off };
      if (!off) break;
    }
    nodes = best.nodes; edges = best.edges;
    const link = (a, b) => { (edges[a] = edges[a] || []); if (!edges[a].includes(b)) edges[a].push(b); };
    const boss = nodes[(ROWS - 1) + ',b'] = { id: (ROWS - 1) + ',b', row: ROWS - 1, c: 1.5, type: 'boss' };
    for (const n of Object.values(nodes)) if (n.row === last) link(n.id, boss.id);
    // what each node is
    const pick = (row) => {
      const x = r();
      if (row === 0) return 'fight';
      if (row === mid) return 'treasure';
      if (row === last) return 'rest';
      // (v0.84.0) a longer map's middle is more fights and fewer campfires (its Unknowns, Wells and events add the rest)
      if (ROWS > 8) return row <= early ? (x < 0.7 ? 'fight' : x < 0.8 ? 'elite' : x < 0.92 ? 'shop' : 'rest') : (x < 0.6 ? 'fight' : x < 0.8 ? 'elite' : x < 0.92 ? 'shop' : 'rest');
      if (row <= early) return x < 0.62 ? 'fight' : x < 0.74 ? 'elite' : x < 0.87 ? 'shop' : 'rest';
      return x < 0.5 ? 'fight' : x < 0.75 ? 'elite' : x < 0.88 ? 'shop' : 'rest';
    };
    for (const n of Object.values(nodes)) if (!n.type) n.type = pick(n.row);
    // at least one elite and one shop in the middle rows
    const midRows = Object.values(nodes).filter(n => n.row > mid && n.row < last);
    if (!midRows.some(n => n.type === 'elite')) midRows[0].type = 'elite';
    if (!Object.values(nodes).some(n => n.type === 'shop')) (midRows.filter(n => n.type !== 'elite').pop() || midRows[midRows.length - 1]).type = 'shop';          // (v0.56.0: never over the only elite)
    // no elite at row 1, and the same kind not twice running on a path where it can be helped
    for (const n of Object.values(nodes)) if (n.row === 1 && n.type === 'elite') n.type = 'fight';
    // (v0.84.0) a longer map keeps its elites spread out: one within two rows after another becomes a fight
    if (ROWS > 8) for (const n of Object.values(nodes).sort((a, b) => a.row - b.row)) if (n.type === 'elite' && Object.values(nodes).some(q => q.type === 'elite' && q.row < n.row && q.row >= n.row - 2)) n.type = 'fight';
    const M = { nodes, edges, rows: ROWS };
    mapExtras(M, r, act);
    return M;
  },

  // The scripted first run's map (STORY_STOPS): each row joins every stop of the row above to every stop of
  // the row below, and the last row to the boss.
  storyMap() {
    const nodes = {}, edges = {};
    for (const [row, c, type, what] of STORY_STOPS) {
      const n = { id: row + ',' + c, row, c, type };
      if (type === 'event') { if (Bank.story.metMage && what === 'shrine') n.type = 'treasure'; else n.event = what; }
      else if (what) n.enc = what;
      nodes[n.id] = n;
    }
    const all = Object.values(nodes);
    for (const a of all) for (const b of all) if (b.row === a.row + 1) (edges[a.id] = edges[a.id] || []).push(b.id);
    nodes['7,b'] = { id: '7,b', row: 7, c: 1.5, type: 'boss' };
    for (const a of all) if (a.row === MAP_ROWS - 2) (edges[a.id] = edges[a.id] || []).push('7,b');
    return { nodes, edges, rows: MAP_ROWS };
  },
  // Someone joins the run, at full health, and for good (Bank.story).
  join(kind) {
    const s = this.s;
    if (!(s.party || []).some(p => p.kind === kind)) { if (typeof baseGearGive === 'function') { const st = Bank.story, k2 = 'met' + kind.charAt(0).toUpperCase() + kind.slice(1), was = st[k2]; st[k2] = true; baseGearGive(); if (!was) delete st[k2]; } const g = wornNowOf(kind), hp = fighterWith(kind, g).hp; (s.party = s.party || []).push({ kind, hp, hpMax: hp, gear: g }); }
    if (kind === 'mage') { Bank.story.metMage = true; Bank.save(); }
    else { Bank.story['met' + kind.charAt(0).toUpperCase() + kind.slice(1)] = true; Bank.save(); }          // (v0.47.0) met in their act, for good
  },
  // A fight of the run: enc, an encounter ({ name, kinds }); kind, the stop's kind (fight, elite, boss).
  fight(enc, kind) {
    const s = this.s;
    if (typeof hunterJoins === 'function') enc = hunterJoins(s, enc, kind);          // (v0.51.0) the hunter may drop in
    const all = (enc.solo ? [] : s.party || []).map(p => ({ kind: p.kind, hp: p.hp, hpMax: p.hpMax, stats: this.statsOf(p.kind), od: p.od || 0 }));          // (v0.62.0: od, the ultimate's gauge, carried)
    // (v0.56.0) an encounter may scale its enemies (scale: { hp, str }), for a stand-in boss tuned to the party's levels
    // (v0.77.1) an act may scale its common fights too (foeScale: area 2's later acts, whose monsters meet a stronger party)
    const sc = enc.scale || (kind === 'fight' && typeof ACTS !== 'undefined' && ACTS[s.act] && ACTS[s.act].foeScale) || null;
    const foes = placeEnemies(enc.kinds).map(e => !sc ? e : Object.assign(e, { hpMax: Math.round(KITS[e.kind].hp * (sc.hp || 1)), stats: { str: Math.round(KITS[e.kind].stats.str * (sc.str || 1)) } }));
    const def = withParty({ name: enc.name, heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y, hp: s.hp, hpMax: s.hpMax, stats: this.stats(), od: s.od || 0 }], enemies: foes },
      all.slice(0, PARTY_MAX), all.slice(PARTY_MAX));          // (v0.38.0) the first two on the stage, the rest on the bench
    if ((s.act || 1) > 1 && typeof actField === 'function') def.field = actField(s, kind);          // (v0.47.0) acts 2 and 3 have their own places
    if (enc.field && typeof FIELDS !== 'undefined' && FIELDS[enc.field]) def.field = enc.field;          // an encounter can name its own place (the Bell Wardens: the Abbey)
    def.act = typeof actNo === 'function' ? actNo(s) : s.act || 1; def.area = typeof areaOf === 'function' ? areaOf(s) : 1;          // (v0.66.0: area 2's acts count 1 to 3 again, with def.area)
    // (plan 16, monsters learn) old monsters have learned moves in later acts (js/foes/learn-moves.js)
    startRunFight(this.dress(def), (s.seed * 131 + s.n * 7919) >>> 0, this.mods(), kind);
  },

  // Where the hero can go next.
  next() {
    const s = this.s;
    if (!s.at) return Object.values(s.map.nodes).filter(n => n.row === 0);
    return (s.map.edges[s.at] || []).map(id => s.map.nodes[id]);
  },
  node(id) { return this.s.map.nodes[id]; },
  owns(e) { return this.s.boons.filter(b => b === e).length; },

  // The changes to a fight, gathered (modAdd in engine.js says how two of a kind combine). (v0.58.0) mods(): the
  // party's, which every fighter gets: the party boons (and any boon an older run took for everyone), and the
  // effects of the pieces worn that are about the whole party (PARTY_MODS). modsFor(kind): one fighter's own: the
  // rest of what their pieces do, and the boons they took. dress(def) hands each fighter theirs.
  mods() {
    const m = {}, G = gearTotals(this.s.gear.concat(...(this.s.party || []).map(p => p.gear || []))).mods;
    for (const k in G) if (PARTY_MODS.includes(k)) modAdd(m, k, G[k]);
    for (const e of this.s.boons) if (!boonWho(e)) for (const k in boonOf(e).mod || {}) modAdd(m, k, boonOf(e).mod[k]);
    return m;
  },
  modsFor(kind) {
    const P = (this.s.party || []).find(p => p.kind === kind), m = {}, G = gearTotals(kind === 'hero' ? this.s.gear : (P && P.gear) || []).mods;
    for (const k in G) if (!PARTY_MODS.includes(k)) modAdd(m, k, G[k]);
    for (const e of this.s.boons) if (boonWho(e) === kind) for (const k in boonOf(e).mod || {}) modAdd(m, k, boonOf(e).mod[k]);
    return m;
  },
  dress(def) {
    // (v0.63.0) what a road event left for the next fight only (s.nextFx: by kind, or 'all'), used up here
    const N = this.s.nextFx || {}; this.s.nextFx = null;
    for (const h of (def.heroes || []).concat(def.bench || [])) { h.mods = this.modsFor(h.kind); for (const M of [N.all, N[h.kind]]) for (const k in M || {}) modAdd(h.mods, k, M[k]); }
    return def;
  },
  runMod(k) { return this.s.boons.reduce((a, e) => a + ((boonOf(e).run || {})[k] || 0), 0); },
  // The hero's stats in this run: the kit's, plus the pieces worn, plus what the boons add.
  stats() {
    const st = heroWith(this.s.gear).st;
    for (const e of this.s.boons) for (const k in boonOf(e).stat || {}) st[k] += boonOf(e).stat[k];
    for (const e of this.s.boons) for (const k in boonOf(e).all || {}) st[k] += boonOf(e).all[k];
    return st;
  },
  // (v0.26.0) one of the party's stats in this run: their kit's, plus the boons that are for everyone
  statsOf(kind) {
    const P = (this.s.party || []).find(p => p.kind === kind), st = fighterWith(kind, (P && P.gear) || []).st;
    for (const e of this.s.boons) for (const k in boonOf(e).all || {}) st[k] = (st[k] || 0) + boonOf(e).all[k];
    return st;
  },

  // (v0.58.0) who is on the field: the hero and the two on the stage
  field() { return ['hero'].concat((this.s.party || []).slice(0, PARTY_MAX).map(p => p.kind)); },
  // One boon for who (a fighter's kind, or null: the party), not yet owned (stackable ones may come again), tier 2
  // for elites and treasure, and not one of taken. An entry: 'id@kind', or 'id' for the party.
  draw(who, tier2, taken = []) {
    const s = this.s, ent = id => (who ? id + '@' + who : id);
    const max = id => (typeof boonMax === 'function' ? boonMax(id) : BOONS[id].set || BOONS[id].tier === 2 ? 1 : 2);
    const pool = Object.keys(BOONS).filter(id => !BOONS[id].gone && !BOONS[id].sable && !BOONS[id].keep && !BOONS[id].pair && !!BOONS[id].party === !who && (!who || boonFor(id, who)))
      .filter(id => this.owns(ent(id)) < max(id) && !taken.some(t => t.split('@')[0] === id))          // (v0.86.0, plan 34) one boon never offered twice in a pick, for two fighters          // (plan 35) up to its last level
      .filter(id => !(BOONS[id].all || (who === null && /coverCall|grief/.test(id))) || (s.party || []).length);
    // (plan 35) a fighter's signature boons come up often (two times in five when one is left to take or to raise), and
    // the party's pick is a pair boon most times one is ready
    const sig = pool.filter(id => BOONS[id].sig), pairs = who ? [] : Object.keys(BOONS).filter(id => BOONS[id].pair && !this.owns(id) && !taken.includes(id) && typeof pairReady === 'function' && pairReady(s, id));
    if (pairs.length && s.r() < 0.7) return pairs[Math.floor(s.r() * pairs.length)];
    if (sig.length && s.r() < 0.4) return ent(sig[Math.floor(s.r() * sig.length)]);
    const plain = pool.filter(id => !BOONS[id].sig), want = plain.filter(id => (tier2 ? BOONS[id].tier === 2 : BOONS[id].tier === 1)), from = want.length ? want : plain.length ? plain : pool;
    return from.length ? ent(from[Math.floor(s.r() * from.length)]) : null;
  },
  // The pick after a fight: one for each fighter on the field and one for the party (alone, the hero gets two).
  pick(tier2) {
    const F = this.field(), out = [];
    for (const k of F.length === 1 ? ['hero', 'hero'] : F) { const e = this.draw(k, tier2, out); if (e) out.push(e); }
    const e = this.draw(null, tier2, out); if (e) out.push(e);
    return out;
  },
  // n boons for anyone (the shop, training): each for someone on the field, or the party
  offer(n, tier2) {
    const s = this.s, W = this.field().concat([null]), out = [];
    for (let i = 0; i < n * 3 && out.length < n; i++) { const e = this.draw(W[Math.floor(s.r() * W.length)], tier2, out); if (e) out.push(e); }
    return out;
  },
  gain(id) {
    const s = this.s;
    s.boons.push(id);
    const B = boonOf(id);
    if (B.run && B.run.maxHp) { s.hpMax += B.run.maxHp; s.hp = Math.min(s.hpMax, s.hp + B.run.maxHp); }
    if (B.run && B.run.maxHpAll) for (const p of runParty(s)) { const n = B.run.maxHpAll; p.grow(n); }
    Sfx.play('flare');
  },

  // The pieces whose blueprint or relic can't drop again: known, owned, or already in the pack.
  have() {
    const h = {}, P = this.s.pack;
    for (const id in GEAR) if (Bank.knows(id) || P['bp_' + id] || P['relic_' + id] || (GEAR[id].relic && Bank.gear.some(p => p.id === id))) h[id] = true;
    return h;
  },
  // Into the pack.
  stow(pile, embers) {
    const s = this.s;
    for (const id in pile) s.pack[id] = (s.pack[id] || 0) + pile[id];
    s.embers += embers;
  },
  // The run is over: what comes home (docs/plan/04, section 6). Won: the whole pack and the embers.
  // Fallen: the embers, and FALL_KEEPS items of the player's choice, picked on the last screen.
  endRun() {
    const s = this.s, won = s.result === 'won', home = s.result === 'home', all = won || home;
    // (home as it was, so the town can say what is new when he walks back in: town.js, Town.home)
    s.before = { open: { stall: townOpen('stall'), archive: townOpen('archive') }, prints: Object.assign({}, Bank.prints), relics: Bank.gear.filter(p => GEAR[p.id].relic).map(p => p.id), kinds: Object.keys(Bank.seen).filter(k => Bank.seen[k].met) };
    // what was learned comes home whether he won or fell
    Bank.elites += s.elites;
    for (const k in s.seen) { const o = Bank.know(k), e = s.seen[k]; o.met += e.met; o.felled += e.felled; Object.assign(o.drops, e.drops); }
    Bank.runs++; Bank.embers += s.embers;
    if (won && typeof Ember !== 'undefined') Ember.clear();          // (v0.49.0) a clear wakes it a little too
    if (won) { Bank.wins++; Bank.story['cleared' + (typeof areaOf === 'function' ? areaOf(s) : 1)] = true; }
    if (all) for (const id in s.pack) Bank.add(id, s.pack[id]);
    // (v0.60.0) a fall: every common material comes home by itself, then FALL_KEEPS picks from the rest
    const commons = all ? [] : itemList(s.pack).filter(([id]) => fallKeepsAll(id));
    for (const [id, n] of commons) { Bank.add(id, n); delete s.pack[id]; }
    s.home = { won, home, embers: s.embers, items: all ? itemList(s.pack) : commons.map(e => e.slice()), pick: all ? 0 : Math.min(FALL_KEEPS, itemCount(s.pack)) };
    Bank.save();
  },
  // (v0.60.0) Go home now: the run ends, and everything in the pack comes along (no clear)
  goHome() { const s = this.s; if (!s || s.result) return; s.result = 'home'; this.endRun(); RunUI.open('over'); },
  // One item from a fallen run's pack, carried home.
  carryHome(id) {
    const s = this.s, h = s.home;
    if (!h || h.pick <= 0 || !s.pack[id]) return;
    s.pack[id]--; h.pick--; Bank.add(id, 1);
    const got = h.items.find(e => e[0] === id);
    if (got) got[1]++; else h.items.push([id, 1]);
    Bank.save(); Sfx.play('coin');
  },

  // (v0.84.0) an Unknown stop: what it is, drawn the moment it is chosen (its own dice, so the rest of the run is as
  // it was): a road event (while the act has one left), an ambush (a late fight, half again the gold), treasure, an
  // Ember Well or a Smith
  reveal(n) {
    if (n.type !== 'unknown') return;
    const s = this.s, r = makeRng((s.seed * 4093 + s.n * 211 + n.row * 17 + Math.round(n.c * 5)) >>> 0);
    const ev = typeof roadLeft === 'function' && roadLeft(s) > 0;
    const W = [['event', ev ? 40 : 0], ['fight', 30], ['treasure', 14], ['well', 8], ['smith', actNo(s) > 1 ? 8 : 0]];
    let x = r() * W.reduce((a, w) => a + w[1], 0), type = 'fight';
    for (const [t, w] of W) { if (x < w) { type = t; break; } x -= w; }
    n.was = 'unknown'; n.type = type;
    if (type === 'event') n.road = true;
    if (type === 'fight') n.ambush = true;
  },

  // (v0.84.0) a Smith's offer: up to three worn pieces that can still be tempered, by anyone on the run
  smithOffer() {
    const s = this.s, r = makeRng((s.seed * 6151 + s.n * 97) >>> 0), all = [];
    for (const k of RunUI.fighters()) { const P = k === 'hero' ? s : s.party.find(p => p.kind === k); (P.gear || []).forEach(p => { if (GEAR[p.id] && p.lv < TEMPER_MAX) all.push({ kind: k, p }); }); }
    for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
    return all.slice(0, 3);
  },
  // a piece tempered for this run only (a run's gear is its own copy): its wearer's health grows with it
  temper(kind, p) {
    const s = this.s, P = kind === 'hero' ? null : s.party.find(q => q.kind === kind), gear = kind === 'hero' ? s.gear : P.gear;
    const hp0 = fighterWith(kind, gear).hp; p.lv++;
    const d = fighterWith(kind, gear).hp - hp0;
    if (d > 0) { if (kind === 'hero') { s.hpMax += d; s.hp += d; } else { P.hpMax += d; P.hp += d; } }
  },

  // Go to a node.
  enter(n) {
    const s = this.s;
    this.reveal(n);
    s.at = n.id; s.path.push(n.id); s.n++;
    // (v0.86.1) a stop that isn't a fight opens behind a card with its name (js/ui.js uiStopCard); a story scene has its own
    const card = (title, sub) => uiStopCard(title, sub);
    if (n.type === 'fight' || n.type === 'elite' || n.type === 'boss') {
      const P = t => (typeof actPool === 'function' ? actPool(s, t) : ENCOUNTERS[t]);          // (v0.47.0) each act its own fights
      const pool = n.type === 'fight' ? (n.row <= Math.floor((mapRows(s.map) - 2) / 3) ? P('early') : P('late')) : P(n.type);
      // (plan 25/27) an elite stop: one of the act's elites not met yet on this run (all met: any of them)
      let from = pool;
      if (n.type === 'elite') s.elitesMet = s.elitesMet || [];
      if (n.type === 'elite' && !n.enc) { const fresh = pool.filter(e => !s.elitesMet.includes(e.name)); if (fresh.length) from = fresh; }
      const E = n.enc || from[Math.floor(s.r() * from.length)];
      if (n.type === 'elite' && E && E.name && !s.elitesMet.includes(E.name)) s.elitesMet.push(E.name);
      this.fight(E, n.type);
      return;
    }
    // (v0.63.0) a road stop: which event it is, drawn now (js/roadevents.js); none left that fit, a chest instead
    if (n.type === 'event' && n.road && typeof RoadEv !== 'undefined') { if (!n.event) n.event = roadPick(s) || 'none'; if (ROAD_EVENTS[n.event]) { card(ROAD_EVENTS[n.event].title.toUpperCase(), 'Something on the road'); RoadEv.begin(n.event); return; } n.type = 'treasure'; }
    if (n.type === 'event') { const E = EVENTS[n.event], go = () => { RunUI.event = E; RunUI.open('event'); }; if (E.cut) Cutscene.play(E.cut, go); else { card(String(E.title || 'EVENT').toUpperCase(), 'Something on the road'); go(); } return; }
    if (n.type === 'well') { card('EMBER WELL', 'Embers rise from a stone well'); RunUI.open('well'); Sfx.play('flare', STOP_CARD.hold + 0.3); return; }          // (v0.84.0)
    if (n.type === 'smith') { card('THE SMITH', 'A forge by the road'); RunUI.smith = this.smithOffer(); RunUI.open('smith'); return; }
    if (n.type === 'rest') card('REST', 'A quiet fire for the night');
    else if (n.type === 'shop') card('SHOP', 'A trader on the road');
    else if (n.type === 'treasure') card('TREASURE', 'Something shines in the grass');
    if (n.type === 'rest') { RunUI.open('rest'); if (typeof CampTalk !== 'undefined') CampTalk.arrive(s); }          // (v0.45.0) a scene at the fire first, if one is due (js/camptalk.js)
    else if (n.type === 'shop') { RunUI.shop = this.offer(2, false).concat(this.offer(1, true)); RunUI.open('shop'); }
    else if (n.type === 'treasure') {
      // gold, one or two essences, and a choice of strong boons
      const g = Math.round((22 + Math.floor(s.r() * 8)) * (1 + this.runMod('goldMore'))), dr = makeRng((s.seed * 977 + s.n * 31) >>> 0), got = {};
      for (let i = 0, k = 1 + Math.floor(dr() * 2); i < k; i++) { const E = typeof areaOf === 'function' && areaOf(s) === 2 ? ESSENCES.concat(['emberShard', 'stormGlass']) : ESSENCES, id = E[Math.floor(dr() * E.length)]; got[id] = (got[id] || 0) + 1; }          // (plan 27: the steppe leans to Ember Shards and Storm Glass)
      // now and then, a relic: a finished piece, found whole
      if (dr() < (typeof RELIC_TREASURE !== 'undefined' ? RELIC_TREASURE : RELIC_CHANCE)) { const id = relicPick(dr(), this.have()); if (id) got['relic_' + id] = 1; }          // (plan 35: 1 in 7, was 1 in 40)
      s.gold += g; this.stow(got, 0);
      RunUI.reward = { gold: g, boons: this.pick(true), title: 'TREASURE', drops: itemList(got), embers: 0 };
      RunUI.open('reward'); Sfx.play('win');
    }
  },

  // What a fight taught: each kind met, how many fell, an elite beaten (for the Archive and the stall).
  note(foes, won, kind) {
    const s = this.s, know = k => s.seen[k] || (s.seen[k] = { met: 0, felled: 0, drops: {} }), met = {};
    for (const u of foes) if (u.kind && DROPS_OF[u.kind]) { if (!met[u.kind]) { met[u.kind] = true; know(u.kind).met++; } if (won) know(u.kind).felled++; }
    if (won && kind === 'elite') s.elites++;
    return know;
  },
  // A fight of the run is over.
  afterFight(F, kind) {
    if (this.s.duel && typeof duelOver === 'function') { duelOver(F); return; }          // (v0.51.0) the rival's duel ends its own way (js/act2.js)
    const s = this.s, hero = F.units.find(u => u.side === 'hero'), foes = F.units.filter(u => u.side === 'enemy');
    s.hp = hero ? hero.hp : 0;
    // the party: whoever fell in a fight that was won gets up again with a tenth of their health
    const up = u => (u.hp > 0 ? u.hp : F.over === 'won' ? Math.ceil(u.hpMax * PARTY_UP) : 0);
    if (hero) s.hp = up(hero);
    // (v0.38.0) by who they are, the bench too; and the party stays as it was swapped, those on the stage first
    const mine = F.units.filter(q => q.side === 'hero' && q.kind !== 'hero').concat(F.bench || []);
    (s.party || []).forEach(p => { const u = mine.find(q => q.kind === p.kind); if (u) { p.hp = up(u); p.od = u.od || 0; } });
    if (hero) s.od = hero.od || 0;          // (v0.62.0) the ultimate's gauge goes on to the next fight
    s.party = (s.party || []).slice().sort((a, b) => { const ia = mine.findIndex(q => q.kind === a.kind), ib = mine.findIndex(q => q.kind === b.kind); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); });
    Bank.learn(F);
    RunUI.stats = F.stats ? Object.assign({}, F.stats) : null;
    const know = this.note(foes, F.over === 'won', kind);
    if (F.over !== 'won' && typeof RoadEv !== 'undefined' && RoadEv.afterLoss(s)) return;          // (plan 21) losing to Sable ends her event, not the run
    if (F.over !== 'won') { s.result = 'lost'; this.endRun(); const over = () => RunUI.open('over'); if (typeof Ember !== 'undefined') Ember.fall(over); else over(); return; }          // (v0.49.0) the ember speaks as it carries him home
    s.fights++;
    // (someone who follows after the fight: the mage, when he drew the Duskwings off her alone)
    if (s.joinAfter) { this.join(s.joinAfter); s.joinAfter = null; }
    // what the enemies dropped (items.js): its own dice, so the rest of the run is the same however the
    // fight went
    const dr = makeRng((s.seed * 977 + s.n * 31) >>> 0);
    const D = foes.length && foes[0].kind ? dropsFor(dr, foes, kind, !(F.stats && F.stats.taken), this.have()) : { items: [], embers: 0 };
    this.stow(Object.fromEntries(D.items), D.embers);
    for (const [id] of D.items) if (ITEMS[id].from) know(ITEMS[id].from).drops[id] = true;
    const bottles = pouchDrops(makeRng((s.seed * 613 + s.n * 17) >>> 0), kind); Bank.save();          // (v0.48.0) for the Item command
    if (kind === 'boss' && (s.act || 1) % 3 === 0) { s.result = 'won'; this.endRun(); RunUI.open('over'); return; }          // (v0.47.0) only act 3's boss clears the area
    s.hp = Math.min(s.hpMax, s.hp + this.runMod('healAfter'));
    for (const p of s.party || []) p.hp = Math.min(p.hpMax, p.hp + this.runMod('healAfter'));
    const big = kind === 'elite' || kind === 'boss';
    const amb = !big && s.at && this.node(s.at) && this.node(s.at).ambush;          // (v0.84.0) an Unknown stop's ambush pays half again
    const g = Math.round((big ? 30 + Math.floor(s.r() * 9) : 10 + Math.floor(s.r() * 7)) * (1 + this.runMod('goldMore')) * (amb ? 1.5 : 1));
    s.gold += g;
    RunUI.reward = { xp: Levels.lastXp, gold: g, boons: this.pick(big), title: kind === 'boss' ? (actNo(s) === 3 ? 'AREA ' + (typeof areaOf === 'function' ? areaOf(s) : 1) + ' CLEARED' : 'ACT ' + actNo(s) + ' CLEARED') : kind === 'elite' ? 'ELITE DEFEATED' : amb ? 'AMBUSH BEATEN' : 'VICTORY', stats: RunUI.stats, drops: D.items, embers: D.embers, bottles };
    // (2026-12-10) beating the Ember Smith gives his keepsake, Tempered, once a run
    if (kind === 'elite' && BOONS.kTempered && foes.some(u => u.kind === 'smith') && !this.owns('kTempered')) { this.gain('kTempered'); RunUI.reward.title = 'KEEPSAKE: TEMPERED'; }
    if (kind === 'boss' && (s.act || 1) === 1 && typeof Stranger !== 'undefined') Stranger.after(s, RunUI.reward);
    if (kind === 'boss' && typeof act2BossDown === 'function') act2BossDown(s);          // (v0.51.0) the stranger takes the cold sword, once          // (v0.50.0) the kind stranger, once
    if (kind === 'boss') actCleared(s);          // (v0.47.0) on to the camp between acts, then the next act
    // (v0.19.0) a cutscene after the fight (the shrine: the two of them, after), then the reward
    if (typeof RoadEv !== 'undefined' && RoadEv.afterFight(s)) return;          // (v0.63.0) a road event's fight: its after-talk, then the spoils
    if (s.afterCut) { const id = s.afterCut; s.afterCut = null; Cutscene.play(id, () => RunUI.open('reward')); } else RunUI.open('reward');
    Sfx.play('coin');
  },
};

// ---------------------------------------------------------------- the screens between fights

const boonPrice = id => Math.round(PRICE[boonOf(id).tier] * (1 - Run.runMod('priceOff')));
const PRICE = { 1: 35, 2: 60 }, MEND = { hp: 130, gold: 20 }, REST_HEAL = 0.35, PARTY_UP = 0.1;
// (plan 35) a boon's levels, name and words by entry ('id@kind'), from js/sigboons.js (one level without it)
const boonMaxOf = e => (typeof boonMax === 'function' ? boonMax(boonId(e)) : 1);
const boonNameOf = (e, n) => (typeof boonNameAt === 'function' ? boonNameAt(boonId(e), n) : boonOf(e).name);
const boonTextOf = (e, n) => (typeof boonTextAt === 'function' ? boonTextAt(boonId(e), n) : boonOf(e).text);
const BOON_ROMAN_OF = n => ['', 'I', 'II', 'III', 'IV'][n] || 'x' + n;
// each fighter's own colour, for a pair boon's edge
const boonTone = k => ({ hero: '#ff9a3a', mage: '#8ad0ff', duelist: '#b88aff', archer: '#9ae07a', healer: '#ffd060' })[k] || '#ffd27a';
// a card's edge: a 1-pixel line round it in one colour (signature, gold) or two (a pair: the left half one, the right the
// other), and a brighter one when it is chosen, with a glint running round
function boonCardEdge(x, y, w, h, cols, on, t) {
  const g = UI.g, half = Math.round(w / 2), a = on ? 1 : 0.7;
  g.save(); g.globalAlpha *= a;
  for (const [x0, ww, c] of [[x, half, cols[0]], [x + half, w - half, cols[1]]]) { uiBox(x0, y - 1, ww, 1, c); uiBox(x0, y + h, ww, 1, c); }
  uiBox(x - 1, y - 1, 1, h + 2, cols[0]); uiBox(x + w, y - 1, 1, h + 2, cols[1]);
  if (on) { const L = 2 * (w + h), p = Math.floor((t * 160) % L), at = p < w ? [x + p, y - 1] : p < w + h ? [x + w, y + p - w] : p < 2 * w + h ? [x + w - (p - w - h), y + h] : [x - 1, y + h - (p - 2 * w - h)]; uiBox(at[0] - 1, at[1], 3, 1, '#ffffff'); uiBox(at[0], at[1] - 1, 1, 3, '#ffffff'); }
  g.restore();
}
// its levels as pips under its picture: the ones held full, the one it would add lit (blinking when chosen)
function boonPips(x, y, n, own, on, t) {
  for (let i = 0; i < n; i++) {
    const px = x + 3 + i * 6, held = i < own, next = i === own;
    uiBox(px, y, 4, 3, '#0a0605');
    uiBox(px + 1, y + 1, 2, 1, held ? '#c8962c' : next ? (on && Math.floor(t * 4) % 2 ? '#ffffff' : '#ffd27a') : '#3a2a20');
  }
}
// who it is for: their face, which hops and lights up while the card is chosen
function boonFace(k, x, y, on, ps, t) {
  const hop = on ? Math.round(-3 * Math.sin(Math.PI * clamp(ps / 0.22, 0, 1))) : 0, st = on ? 'ready' : 'normal';
  const name = 'face.' + k + '.' + st + '.20', alt = 'face.' + k + '.normal.20';
  uiBox(x - 1, y - 1 + hop, 22, 22, '#0a0605');
  uiPic(typeof PicArt !== 'undefined' && PicArt.has(name) ? name : alt, x, y + hop);
  if (on) uiBox(x - 1, y + 21 + hop, 22, 1, boonTone(k));
}
// (v0.84.0) the Ember Well's drink and embers (by the act in its area), and what the Smith asks for a temper
const WELL_HEAL = 0.25, WELL_EMBERS = { 1: 25, 2: 35, 3: 45 };
const smithCost = p => 30 + 15 * p.lv;
// everyone on the run with their health: the hero first, then the party ({ name, hp, hpMax, ref })
const runParty = s => [{ name: 'Hero', hp: s.hp, hpMax: s.hpMax, set: v => { s.hp = v; }, grow: n => { s.hpMax += n; s.hp = Math.min(s.hpMax, s.hp + n); } }].concat((s.party || []).map(p => ({ name: KITS[p.kind].name, hp: p.hp, hpMax: p.hpMax, set: v => { p.hp = v; }, grow: n => { p.hpMax += n; p.hp = Math.min(p.hpMax, p.hp + n); } })));

const RunUI = {
  mode: null, sel: 0, reward: null, shop: null, msg: null, t0: 0,

  open(mode) {
    // (v0.85.0) out of a fight (or its level-up) the fight settles into this screen, whose entrance waits for it to show
    // through; from anywhere else the doors close and open as before
    if (App.screen !== 'run') {
      this.visit = (this.visit || 0) + 1;
      if (App.screen === 'fight' && uiSettleStart()) { const t = UIA.now() + SETTLE.dim + 0.08; UIA.v['run.screen'] = (this.n || 0) + 1; UIA.t['run.screen'] = t; UIA.v['run.side'] = this.visit; UIA.t['run.side'] = t; }
      else uiWipeStart();
    } else if (mode !== this.mode && !UIA.setSnap && !(UIA.wipeCard && UIA.now() < uiWipeOpensAt())) uiSettleStart(FADE);          // (v0.85.0) one run screen to another: a quick fade (v0.86.1: not behind a stop's card)
    // (v0.47.0) after an act's boss, the way on goes through the camp between acts
    const rs = typeof Run !== 'undefined' && Run.s;
    if (mode === 'map' && rs && rs.campNext) { rs.campNext = false; rs.actCamp = true; mode = 'rest'; }
    this.mode = mode; this.sel = 0; this.msg = null; this.t0 = App.wall; this.n = (this.n || 0) + 1;
    if (UIA.wipeCard && UIA.now() < uiWipeOpensAt()) { UIA.v['run.screen'] = this.n; UIA.t['run.screen'] = uiWipeOpensAt() - 0.05; }          // (v0.86.1) dealt in as the doors part
    if (mode === 'rest' && rs && rs.actCamp && typeof CampTalk !== 'undefined') CampTalk.arrive(rs);
    App.screen = 'run';
    if (mode === 'map') { this.lookY = null; const nx = Run.next(); this.sel = Math.max(0, nx.findIndex(n => n.type === 'fight')); }
  },

  // the choices on the current screen: { label, sub, ok, act }
  rows() {
    const s = Run.s;
    if (this.mode === 'reward') return this.reward.boons.map(id => ({ boon: id, act: () => { Run.gain(id); this.open('map'); } }))
      .concat([{ label: 'Take nothing', act: () => this.open('map') }]);
    if (this.mode === 'shop') return this.shop.map(id => ({ boon: id, price: boonPrice(id), ok: Run.owns(id) < boonMaxOf(id),
      act: () => { const p = boonPrice(id); if (s.gold < p) return this.no('Not enough gold'); s.gold -= p; Run.gain(id); this.shop = this.shop.filter(b => b !== id); this.sel = 0; } }))
      .concat([{ label: `Heal ${MEND.hp} HP` + ((s.party || []).length ? ' each' : ''), price: MEND.gold, act: () => { const P = runParty(s); if (s.gold < MEND.gold) return this.no('Not enough gold'); if (P.every(p => p.hp >= p.hpMax)) return this.no('Already whole'); s.gold -= MEND.gold; for (const p of P) p.set(Math.min(p.hpMax, p.hp + MEND.hp)); Sfx.play('brace'); } }])
        // (plan 27) on the steppe the ash trader also sells bottles for the pouch, 15 gold each (they stay in the pouch, home too)
        .concat(typeof areaOf === 'function' && areaOf(s) === 2 ? ['potion', 'clear'].map(id => ({ label: 'Bottle: ' + POUCH[id].name, sub: POUCH[id].hint, price: (typeof shopPrice === 'function' ? shopPrice(15) : 15), act: () => { const pr = typeof shopPrice === 'function' ? shopPrice(15) : 15; if (s.gold < pr) return this.no('Not enough gold'); if ((Bank.pouch[id] || 0) >= POUCH_MAX) return this.no('The pouch holds ' + POUCH_MAX); s.gold -= pr; Bank.pouch[id] = (Bank.pouch[id] || 0) + 1; Bank.save(); Sfx.play('coin'); } })) : [])
        .concat([{ label: 'Leave', act: () => this.open('map') }]);
    // (v0.84.0) the Ember Well: one of its gifts, then on
    if (this.mode === 'well') {
      const out = [], P = runParty(s), em = WELL_EMBERS[actNo(s)] || 30, then = text => { this.open('map'); this.msg = { text, t0: App.wall }; Sfx.play('flare'); };
      for (const k of Run.field()) {
        const o = k === 'hero' ? s : s.party.find(p => p.kind === k);
        if (o && KITS[k].ult && (o.od || 0) < OD_MAX) out.push({ label: `Fill ${KITS[k].name}'s ultimate ring`, sub: `Now at ${Math.floor(o.od || 0)}%. It starts the next fight full`, act: () => { o.od = OD_MAX; then(KITS[k].name + "'s ultimate is ready"); } });
      }
      out.push({ label: `Drink: everyone heals ${Math.round(WELL_HEAL * 100)}% of max HP`, sub: P.map(p => `${p.hp} / ${p.hpMax}`).join(', ') + ' now', act: () => { for (const p of P) p.set(Math.min(p.hpMax, p.hp + Math.round(p.hpMax * WELL_HEAL))); then('Everyone heals'); } });
      out.push({ label: `Draw embers: +${em}`, sub: 'Embers for the Forge, kept even if the run is lost', act: () => { s.embers += em; then('+' + em + ' embers'); } });
      return out.concat([{ label: 'Leave', act: () => this.open('map') }]);
    }
    // (v0.84.0) the Smith: temper worn pieces for gold, for this run only; or a free edge for the next fight
    if (this.mode === 'smith') {
      const out = (this.smith || []).map(o => { const G = GEAR[o.p.id], cost = smithCost(o.p); return {
        label: `Temper ${KITS[o.kind].name}'s ${G.name} to +${o.p.lv + 1}`, price: cost,
        act: () => { if (s.gold < cost) return this.no('Not enough gold'); s.gold -= cost; Run.temper(o.kind, o.p); this.smith = this.smith.filter(q => q !== o); this.sel = 0; Sfx.play('coin'); this.msg = { text: G.name + ' is now +' + o.p.lv, t0: App.wall }; } }; });
      if (!this.smithEdge) out.push({ label: "Sharpen everyone's weapons", sub: 'Free. Skills and ultimates deal 15% more in the next fight', act: () => { this.smithEdge = true; RE.next(s, 'all', { skillMul: 1.15 }); this.sel = 0; Sfx.play('brace'); this.msg = { text: 'Sharpened for the next fight', t0: App.wall }; } });
      return out.concat([{ label: 'Leave', act: () => { this.smithEdge = false; this.open('map'); } }]);
    }
    if (this.mode === 'rest' && s.actCamp) {
      // (v0.47.0) the camp between acts: a night's sleep heals everyone in full
      const talk = typeof CampTalk !== 'undefined' && CampTalk.canTalk(s) ? [{ label: 'Talk', sub: 'Hear what the others have to say', act: () => CampTalk.talk() }] : [];
      return [{ label: 'Sleep: everyone heals in full', sub: 'Then on to Act ' + actNo(s) + ': ' + actOf(s).name, act: () => { for (const p of runParty(s)) p.set(p.hpMax); s.actCamp = false; Sfx.play('brace'); this.open('map'); } }].concat(talk);
    }
    if (this.mode === 'rest') {
      const rk = typeof restShare === 'function' ? restShare(s, REST_HEAL + (s.restMore || 0)) : REST_HEAL + (s.restMore || 0);          // (plan 37: Burning Pact, nothing)
      const heal = Math.round(s.hpMax * rk), party = (s.party || []).length;
      return [{ label: party ? `Rest: everyone heals ${Math.round(rk * 100)}% of max HP` : `Rest: heal ${heal} HP`, sub: runParty(s).map(p => `${p.hp} / ${p.hpMax}`).join(', ') + ' now', act: () => { for (const p of runParty(s)) p.set(Math.min(p.hpMax, p.hp + Math.round(p.hpMax * rk))); Sfx.play('brace'); this.open('map'); } },
        { label: 'Train: learn a boon', sub: 'One at random', act: () => { const o = Run.offer(1, false); if (o.length) { Run.gain(o[0]); this.msg = { text: 'Learned ' + boonNameOf(o[0], Run.owns(o[0])) + (boonWho(o[0]) ? ' (' + KITS[boonWho(o[0])].name + ')' : ' (party)'), t0: App.wall }; } this.open('map'); } }]
        // (v0.45.0) a word from everyone at the fire: free, and the rest goes on after it
        .concat(typeof CampTalk !== 'undefined' && CampTalk.canTalk(s) ? [{ label: 'Talk', sub: 'Hear what the others have to say', act: () => CampTalk.talk() }] : [])
        .concat([{ label: 'Go home', sub: 'End the run here and keep everything in the pack', act: () => this.askHome() }]);          // (v0.60.0)
    }
    if (this.mode === 'over') {
      // a fallen run: first choose what to carry home (the rarest nine are offered)
      if (s.home && s.home.pick > 0) return itemList(s.pack).slice(0, 8).map(([id, n]) => ({ item: id, n, small: true, keep: true, act: () => { Run.carryHome(id); this.sel = 0; this.t0 = App.wall; } }));
      return [{ label: 'Return to town', act: () => Town.home() }];
    }
    if (this.mode === 'pack') return [{ label: 'Back to the map', act: () => this.open('map') }];
    if (this.mode === 'event' && this.event.road) return RoadEv.rows();
    if (this.mode === 'event') return this.event.choices.map(c => ({ label: c.label, sub: c.sub, tall: true, act: () => c.act(s) }));
    return [];
  },
  // (v0.86.1) the user: stops should say "choose and continue on", so it's clear how many you may pick. One short line
  // over the choices on each screen with a limit
  rule() {
    const s = Run.s, m = this.mode;
    if (m === 'reward') return 'Choose one boon, or take nothing. Then on to the map';
    const talk = m === 'rest' && typeof CampTalk !== 'undefined' && s && CampTalk.canTalk(s);
    if (m === 'rest' && s && s.actCamp) return talk ? 'Sleeping moves you on. Talk first if you like' : 'Sleeping moves you on';
    if (m === 'rest') return 'Choose one: Rest or Train. Then you move on' + (talk ? '. Talking is free' : '');
    if (m === 'well') return 'Choose one gift. Then you move on';
    if (m === 'shop') return 'Buy as many as you can pay for. Leave when done';
    if (m === 'smith') return 'Temper as many as you can pay for. Sharpening is free, once';
    return null;
  },
  askHome() { Sfx.play('ui'); Confirm.ask('Go home now? The run ends, but you keep everything in the pack.', () => Run.goHome()); },
  no(text) { this.msg = { text, t0: App.wall }; this.denyT = UIA.now(); Sfx.play('deny'); },

  // (v0.83.0) whose stats the side panel shows (and whose gear the pack shows): the hero, then the party in order.
  // Q and E step through them, as do the mouse over a name
  who: 0,
  fighters() { return ['hero'].concat((Run.s.party || []).map(p => p.kind)); },
  whoKind() { const F = this.fighters(); return F[clamp(this.who, 0, F.length - 1)]; },
  stepWho(d) { const n = this.fighters().length; if (n < 2) return false; this.who = (clamp(this.who, 0, n - 1) + d + n) % n; Sfx.play('uiMove'); return true; },
  key(code) {
    if (this.mode === 'rest' && typeof CampTalk !== 'undefined' && CampTalk.on) return CampTalk.key(code);          // (v0.45.0) talk at the fire
    if (this.mode === 'event' && this.event.road && RoadEv.busy()) return RoadEv.key(code);          // (v0.63.0) a road event's talk
    if ((code === 'KeyQ' || code === 'KeyE') && !(this.mode === 'event' && this.event.road)) return this.stepWho(code === 'KeyE' ? 1 : -1);
    if (this.mode === 'map') {
      if (this.travel) { if (ACT_KEYS.has(code)) this.arrive(); return true; }          // (v0.84.0) a press hurries the walk
      if (code === 'PageUp' || code === 'PageDown') { this.scrollBy(code === 'PageUp' ? -110 : 110); return true; }
      if (code === 'Home' || code === 'End') { if (this.canLook()) this.lookY = code === 'Home' ? 0 : mapH(Run.s.map) - MAPV.h; return true; }
      this.lookY = null;
      const nx = Run.next();
      if (code === 'ArrowLeft' || code === 'KeyA' || code === 'ArrowUp' || code === 'KeyW') { this.sel = (this.sel + nx.length - 1) % nx.length; Sfx.play('uiMove'); }
      else if (code === 'ArrowRight' || code === 'KeyD' || code === 'ArrowDown' || code === 'KeyS') { this.sel = (this.sel + 1) % nx.length; Sfx.play('uiMove'); }
      else if (ACT_KEYS.has(code) && nx[this.sel]) this.go(nx[this.sel]);
      else if (code === 'KeyI' || code === 'Tab') { Sfx.play('ui'); this.open('pack'); }
      else if (code === 'KeyH') this.askHome();
      else return false;
      return true;
    }
    if (this.mode === 'pack' && (code === 'KeyI' || code === 'Tab' || code === 'Escape' || DODGE_KEYS.has(code))) { Sfx.play('uiBack'); this.open('map'); return true; }
    const rows = this.rows();
    if (!rows.length) return false;
    if (code === 'ArrowUp' || code === 'KeyW' || code === 'ArrowLeft' || code === 'KeyA') { this.sel = (this.sel + rows.length - 1) % rows.length; Sfx.play('uiMove'); }
    else if (code === 'ArrowDown' || code === 'KeyS' || code === 'ArrowRight' || code === 'KeyD') { this.sel = (this.sel + 1) % rows.length; Sfx.play('uiMove'); }
    else if (ACT_KEYS.has(code)) { if (App.wall - this.t0 < 0.3) return true; Sfx.play('ui'); rows[clamp(this.sel, 0, rows.length - 1)].act(); }
    else return false;
    return true;
  },
  // (v0.56.0) the mouse: the cursor lights a stop or a row, a click takes it at once; a right click steps back
  nodeAt(x, y) {
    const nx = Run.next();
    let best = -1, bd = 1e9;
    if (y < MAPV.y || y > MAPV.y + MAPV.h) return -1;
    nx.forEach((n, i) => { const p = this.nodeXY(n), d = Math.hypot(x - p.x, y + this.camY - p.y); if (d < bd) { bd = d; best = i; } });
    return bd < 14 ? best : -1;
  },
  hover(x, y) {
    if (this.mode === 'rest' && typeof CampTalk !== 'undefined' && CampTalk.on) { if (CampTalk.hover) CampTalk.hover(x, y); return; }          // (v0.67.0: a bond talk's choice)
    if (this.mode === 'event' && this.event.road && RoadEv.phase === 'scene') { Crossroads.hover(x, y); return; }          // (v0.65.0)
    const ic = (this.icons || []).find(q => x >= q.x && x < q.x + 22 && y >= q.y && y < q.y + 22); this.tipBoon = ic ? ic.id : null;          // (v0.58.0) a boon's note
    const wr = (this.whoRows || []).find(r => x >= 8 && x < 150 && y >= r.y0 && y < r.y1);          // (v0.83.0) a name: their stats
    if (wr && wr.i !== this.who) { this.who = wr.i; Sfx.play('uiMove'); }
    const i = this.mode === 'map' ? this.nodeAt(x, y) : this.rows().length ? this.layout().rowAt(x, y) : -1;
    if (i >= 0 && i !== this.sel) { this.sel = i; Sfx.play('uiMove'); }
  },
  click(x, y, button) {
    if (this.mode === 'rest' && typeof CampTalk !== 'undefined' && CampTalk.on) { if (CampTalk.click && CampTalk.click(x, y, button)) return; CampTalk.key(button === 2 ? 'ShiftLeft' : 'Space'); return; }
    if (this.mode === 'event' && this.event.road && RoadEv.phase === 'scene') { Crossroads.click(x, y, button); return; }          // (v0.65.0) the crossroads
    if (this.mode === 'event' && this.event.road && RoadEv.busy()) { RoadEv.key(button === 2 ? 'ShiftLeft' : 'Space'); return; }
    if (button === 2) { if (this.mode === 'pack') this.key('Escape'); return; }
    if (this.mode === 'map') {
      const i = this.nodeAt(x, y);
      if (this.travel) { this.arrive(); return; }
      if (i >= 0) { this.sel = i; this.lookY = null; this.go(Run.next()[i]); }
      return;
    }
    const L = this.layout(), i = L.rowAt(x, y);
    if (i >= 0) { this.sel = i; this.key('Space'); }
  },

  // ---- drawing
  // where a stop sits on the sheet (v0.84.0: a taller sheet for a longer act, scrolled by camY; nodeXY is on the sheet)
  nodeXY(n) { const H = mapH(Run.s.map); return { x: Math.round(n.type === 'boss' ? 446 : 446 + (n.c - 1.5) * 58 + (n.row % 2 ? 7 : -7)), y: n.type === 'boss' ? MAPV.y + 32 : MAPV.y + H - 52 - n.row * MAP_ROW_H }; },
  camY: 0, camKey: null, lookY: null,
  // (v0.84.0) The user: "add scrolling to view the whole map if the player wants": the wheel, Page Up and Page Down
  // look over it, Home shows the boss and End the start; choosing (arrows, a stop) brings the view back
  canLook() { return !!(Run.s && Run.s.map && mapH(Run.s.map) > MAPV.h && !this.travel); },
  scrollBy(d) { if (!this.canLook()) return; this.lookY = clamp((this.lookY != null ? this.lookY : this.camY) + d, 0, mapH(Run.s.map) - MAPV.h); },
  // (v0.84.0) choosing a stop: the pennant walks the road to it first (an Unknown turns over on the way), then in
  go(n) {
    if (this.travel) return;
    const flip = n.type === 'unknown';
    if (flip) Run.reveal(n);
    this.travel = { n, from: Run.s.at, t0: App.wall, walk: 0.55, flip, end: 0.55 + (flip ? 0.75 : 0.12) };
    Sfx.play(flip ? 'flare' : 'ui');
  },
  arrive() { const T = this.travel; if (!T) return; this.travel = null; Run.enter(T.n); },

  draw(t) {
    if (this.mode === 'rest' && typeof CampTalk !== 'undefined' && CampTalk.on) { if (CampTalk.kind === 'talk') CampTalk.drawTalk(); return; }
    if (this.mode === 'event' && this.event && this.event.road && RoadEv.phase === 'scene') return;          // (v0.65.0) the crossroads draws its own          // (v0.45.0) only the talk, over the fire
    if (this.mode !== 'rest') uiBox(0, 0, AW, AH, 'rgba(10,5,5,0.5)');          // (v0.24.1: the campfire is seen undimmed)
    this.drawSide(t);
    if (this.mode === 'map') this.drawMap(t);
    else this.drawChoices(t);
    // (2026-12-10) on its own dark strip above the key hints (it was drawn on top of them)
    if (this.msg && App.wall - this.msg.t0 < 1.6) { const w = uiTextW(this.msg.text) + 20; uiBox(Math.round(AW / 2 - w / 2), AH - 38, w, 15, 'rgba(14,7,6,0.9)'); uiBox(Math.round(AW / 2 - w / 2), AH - 38, w, 1, HY.hot[2]); uiText(this.msg.text, AW / 2, AH - 27, { color: '#ffe08c', align: 'center' }); }
    if (this.tipBoon && Run.s.boons.includes(this.tipBoon)) {
      const B = boonOf(this.tipBoon), w = boonWho(this.tipBoon), ic = this.icons.find(q => q.id === this.tipBoon), X = 132, Y = Math.min(ic.y, AH - 64);
      uiBox(X, Y, 190, 56, '#0c0608'); uiBox(X, Y, 1, 56, HY.hot[2]);
      uiText(boonNameOf(this.tipBoon, Run.owns(this.tipBoon)), X + 8, Y + 12, { color: B.sig || B.pair ? '#ffd27a' : B.tier === 2 ? '#ff9a4a' : HY.cream });
      uiText(w ? 'FOR ' + KITS[w].name.toUpperCase() : B.pair ? B.pair.map(k => KITS[k].name.toUpperCase()).join(' + ') : 'PARTY', X + 182, Y + 12, { color: w ? HY.gold : HY.dim, align: 'right' });
      uiWrap(boonTextOf(this.tipBoon, Run.owns(this.tipBoon)), X + 8, Y + 25, 176, { color: HY.body }, 10);          // (plan 35: what it does at the level held)
    }
  },

  // the hero's state, on the left: health, gold, boons. It slides in when the run screens come back
  // from a fight; gold counts up and health drains or fills, as in the JRPG study.
  drawSide(t) {
    const s = Run.s, g = UI.g, k = uiEase(UIA.since('run.side', this.visit), 0.13), w0 = UIA.now();
    g.save(); g.translate(-Math.round((1 - k) * 60), 0);
    uiPanel(0, 14, 176, 332, 'THE RUN', { cut: 'right', fade: 6, lean: 26, big: false });
    const hp = UIA.tween('run.hp', s.hp, 0.35, 0.25), lo = Math.min(hp, s.hp), hi = Math.max(hp, s.hp);
    // (v0.83.0) the fighter whose stats are shown below has their name lit, with an ember beside it
    const whoK = this.whoKind(), many = (s.party || []).length > 0;
    this.whoRows = many ? [{ i: 0, y0: 44, y1: 63 }] : [];
    const nameCol = kind => (many && kind === whoK ? HY.gold : HY.dim);
    if (many && whoK === 'hero') uiEmber(9, 47, HY.hot[2]);
    uiText(many ? 'HERO' : 'HP', 16, 54, { color: nameCol('hero') });
    uiText(`${Math.round(hp)} / ${s.hpMax}`, 140, 54, { color: s.hp / s.hpMax < 0.3 ? '#ff8a6e' : HY.cream, edge: 'line', align: 'right' });
    uiBar(16, 59, 128, 4, lo / s.hpMax, HY.hp, hi / s.hpMax);
    // the party under him, a line each, and the rest of the panel moved down to make room
    (s.party || []).forEach((p, i) => {
      const y = 74 + i * 14, ph = UIA.tween('run.hp.' + i, p.hp, 0.35, 0.25);
      this.whoRows.push({ i: i + 1, y0: y - 9, y1: y + 5 });
      if (p.kind === whoK) uiEmber(9, y - 7, HY.hot[2]);
      uiText(KITS[p.kind].name.toUpperCase(), 16, y, { color: nameCol(p.kind) });
      uiText(`${Math.round(ph)} / ${p.hpMax}`, 140, y, { color: p.hp / p.hpMax < 0.3 ? '#ff8a6e' : HY.cream, edge: 'line', align: 'right' });
      uiBar(16, y + 4, 128, 2, Math.min(ph, p.hp) / p.hpMax, HY.hp, Math.max(ph, p.hp) / p.hpMax);
      // (v0.70.4) their bond with the hero: five pips after the name, lit to the rank (js/bonds.js)
      if (typeof bondRank === 'function' && Bank.story.bonds) {
        const r = bondRank(bondKey('hero', p.kind)), bx = 16 + uiTextW(KITS[p.kind].name.toUpperCase()) + 6;
        for (let j = 0; j < 5; j++) { uiBox(bx + j * 5, y - 5, 3, 3, j < r ? HY.gold : '#3a2a26'); if (j < r) uiBox(bx + j * 5 + 1, y - 5, 1, 1, '#fff4c8'); }
      }
    });
    g.translate(0, (s.party || []).length * 16);
    uiText('GOLD', 16, 80, { color: HY.dim });
    const gold = Math.round(UIA.tween('run.gold', s.gold, 0.4, 0.15));
    uiText(String(gold), 70, 80, { color: gold !== s.gold ? '#fff2cc' : HY.gold, align: 'right' });
    // embers (kept between runs) and how much is in the pack
    const emb = Math.round(UIA.tween('run.embers', s.embers, 0.4, 0.15)), packN = itemCount(s.pack);
    uiText('EMBERS', 80, 80, { color: HY.dim });
    uiText(String(emb), 134, 80, { color: emb !== s.embers ? '#fff2cc' : HY.hot[2], align: 'right' });
    if (packN) uiText('PACK', 16, 94, { color: HY.dim });          // (v0.86.0, plan 34) the pack and boon lines wait until there is something in them
    if (packN) uiText(`${packN} item${packN > 1 ? 's' : ''}`, 132, 94, { color: UIA.since('run.pack', packN) < 0.3 && Math.floor(w0 * 16) % 2 ? '#ffffff' : HY.cream, align: 'right' });
    uiBox(16, 102, 110, 1, HY.hot[4]);
    // the hero's stats, two to a line; one a boon has raised is gold, and flashes as it rises
    const st = whoK === 'hero' ? Run.stats() : Run.statsOf(whoK), base = KITS[whoK].stats;          // (v0.83.0) the lit fighter's
    [['STR', 'str'], ['MAG', 'mag'], ['DEF', 'def'], ['RES', 'res'], ['SPD', 'spd'], ['CRIT', 'crit', '%'], ['CRIT DMG', 'cdmg']].forEach(([name, k, unit], i) => {
      const x = 16 + (i % 2) * 64, y = 115 + Math.floor(i / 2) * 11, up = st[k] > (base[k] || 0), fresh = UIA.since('run.stat.' + k, st[k]);
      uiText(name, x, y, { color: HY.dim });
      uiText(k === 'cdmg' ? 'x' + (CRIT_BASE + st[k] / 100).toFixed(2) : st[k] + (unit || ''), k === 'cdmg' ? 124 : x + 54, y, { color: up && fresh < 0.3 && Math.floor(fresh * 16) % 2 ? '#ffffff' : up ? HY.gold : HY.cream, align: 'right' });
    });
    uiBox(16, 154, 110, 1, HY.hot[4]);
    const seen = [];
    for (const id of s.boons) if (!seen.includes(id)) seen.push(id);
    if (seen.length) uiText('BOONS', 16, 167, { color: HY.hot[2] });
    // (v0.27.1) their pictures, five to a row, three rows (with more, the newest fourteen and a count of the rest);
    // one held twice shows x2; one just gained flashes once
    const show = seen.length > 15 ? seen.slice(-14) : seen;
    this.icons = [];
    show.forEach((id, i) => {
      const n = Run.owns(id), fresh = UIA.since('run.boon.' + id, n), x = 16 + (i % 5) * 24, y = 173 + Math.floor(i / 5) * 25;
      boonIconDraw(boonId(id), x, y, { on: (fresh < 0.25 && Math.floor(fresh * 16) % 2) || this.tipBoon === id });
      if (n > 1) uiText(boonMaxOf(id) > 1 ? BOON_ROMAN_OF(n) : 'x' + n, x + 23, y + 23, { color: HY.gold, edge: 'line', align: 'right' });          // (plan 35) its level
      if (boonWho(id)) uiText(KITS[boonWho(id)].name.charAt(0), x + 1, y + 7, { color: '#ffffff', edge: 'line' });          // (v0.58.0) whose: their first letter
      this.icons.push({ id, x, y: y + (s.party || []).length * 16 });          // (where it is on screen: the panel is moved down a row per member)
    });
    if (show.length < seen.length) uiText(`+${seen.length - show.length}`, 16 + 4 * 24 + 11, 173 + 2 * 25 + 15, { color: HY.dim, align: 'center' });
    // (v0.83.0) the chosen stop is no longer described here (with the whole party it ran off the bottom of the
    // screen): its row in the map's legend lights instead
    g.restore();
  },

  drawMap(t) {
    const s = Run.s, M = s.map, nx = Run.next(), cur = this.travel ? this.travel.n : nx[this.sel], g = UI.g, w = UIA.now();
    const k = uiEase(UIA.since('run.screen', this.n), 0.14), H = mapH(M), maxCam = H - MAPV.h, XY = n => this.nodeXY(n);
    // (v0.84.0) the camera: it keeps the chosen stop a little below the middle, so more of the road ahead shows; on a
    // new act's map it starts at the top, on the boss, and pans down the whole road to the start
    const art = MapArt.get(s, XY), key = MapArt.key, dt = Math.min(0.05, Math.max(0, App.wall - (this.camT || App.wall))); this.camT = App.wall;
    if (this.camKey !== key) { this.camKey = key; this.camY = s.at ? null : 0; this.camHold = App.wall + 0.6; }
    const focus = this.travel ? lerp(XY(this.travel.n).y, this.travel.from ? XY(M.nodes[this.travel.from]).y : XY(this.travel.n).y + 30, 1 - this.walkK()) : cur ? XY(cur).y : s.at ? XY(M.nodes[s.at]).y : MAPV.y + H - 52;
    const want = this.lookY != null ? clamp(this.lookY, 0, maxCam) : clamp(focus - MAPV.y - MAPV.h * 0.58, 0, maxCam);
    if (this.camY == null) this.camY = want;
    if (this.lookY != null) this.camHold = 0;
    if (App.mapDrag && App.mapDrag.moved && this.lookY != null) this.camY = want;          // (v0.84.0) a drag: the map stays under the hand
    else if (App.wall > (this.camHold || 0)) this.camY += (want - this.camY) * (1 - Math.exp(-dt * (this.lookY != null ? 12 : s.at || this.camY > want - 2 ? 7 : 2.2)));
    const cy = Math.round(this.camY);
    g.save(); g.translate(Math.round((1 - k) * 80), 0);
    // the slab, cut down its left to meet the side panel in one thin slash; on it, the map (runmap.js)
    uiPanel(158, 14, 482, 336, null, { fade: 6, lean: 26 });
    g.save(); g.beginPath(); g.rect(MAPV.x, MAPV.y, MAPV.w, MAPV.h); g.clip();
    g.drawImage(art, 0, cy, MAPV.w, MAPV.h, MAPV.x, MAPV.y, MAPV.w, MAPV.h);
    g.translate(0, -cy);
    // everything still reachable through the chosen stop is lit, the rest dims (planning ahead, as in
    // Slay the Spire)
    const reach = new Set();
    if (cur) { const q = [cur.id]; while (q.length) { const id = q.pop(); if (reach.has(id)) continue; reach.add(id); for (const b of M.edges[id] || []) q.push(b); } }
    // over the sepia roads: the route walked in red ink, the open roads in ember, and the road to the
    // chosen stop burning like a fuse toward it (v0.84.0: on the walk, the red ink follows the pennant down it)
    const T = this.travel, wk = T ? this.walkK() : 0;
    for (const a in M.edges) for (const b of M.edges[a]) {
      const pts = MapArt.roads[a + '>' + b], taken = s.path.includes(a) && s.path.includes(b) && s.path.indexOf(b) === s.path.indexOf(a) + 1;
      const walking = T && a === T.from && b === T.n.id, open = !T && a === s.at && cur && b === cur.id, lit = reach.has(a) && reach.has(b);
      if (!pts || !(taken || open || lit || walking)) continue;
      pts.forEach((p, i) => {
        if (taken || (walking && i <= wk * pts.length)) { uiBox(p.x, p.y, 1, 1, '#a8202a'); uiBox(p.x + 1, p.y + 1, 1, 1, '#5a1014'); }
        else if (open || walking) { const f = ((i - Math.floor(w * 24)) % 7 + 7) % 7; if (i % 5 < 3 || f === 0) uiBox(p.x, p.y, 1, 1, f === 0 ? '#fff2cc' : f < 2 ? HY.hot[1] : HY.hot[2]); }
        else if (i % 5 < 3) uiBox(p.x, p.y, 1, 1, HY.hot[3]);
      });
    }
    const row0 = s.at ? M.nodes[s.at].row : 0, kinds = new Set();
    for (const n of Object.values(M.nodes)) {
      kinds.add(n.was && !n.shown && !s.path.includes(n.id) && !(T && T.n === n) ? n.was : n.type);
      const p = XY(n);
      if (p.y < cy + MAPV.y - 20 || p.y > cy + MAPV.y + MAPV.h + 20) continue;
      const can = nx.includes(n), done = s.path.includes(n.id), on = n === cur;
      const state = done ? 'done' : can ? 'open' : n.row < row0 ? 'past' : reach.size && !reach.has(n.id) ? 'dim' : 'far';
      const flip = T && T.flip && T.n === n ? clamp((App.wall - T.t0 - T.walk * 0.6) / 0.5, 0, 1) : null;
      mapStop(flip != null || done || !n.was || n.shown ? n.type : n.was, p.x, p.y, state, t, flip);
      if (flip != null && flip > 0.5 && flip < 1) { const a = 1 - flip; for (let i = 0; i < 10; i++) { const an = i / 10 * TAU + flip * 3, rr = 8 + (flip - 0.5) * 30; g.globalAlpha = a * 2; uiBox(Math.round(p.x + Math.cos(an) * rr), Math.round(p.y + Math.sin(an) * rr * 0.8), 1, 1, i % 2 ? HY.hot[1] : '#fff2cc'); } g.globalAlpha = 1; }
      if (on) {
        // a diamond of fire round the chosen stop, snapping in with an overshoot (v0.84.0: breathing, not blinking)
        const r = Math.round((n.type === 'boss' ? 16 : 13) * uiBack(UIA.since('run.node', n.id), 0.1)), b = 0.5 + 0.5 * Math.sin(t * 5);
        for (let i = 0; i <= r + 2; i++) for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) uiBox(p.x + sx * i, p.y + sy * (r + 2 - i), 1, 1, i % 3 ? HY.hot[1] : HY.hot[0]);
        g.globalAlpha = 0.25 + 0.35 * b;
        for (let i = 0; i <= r + 4; i++) for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) uiBox(p.x + sx * i, p.y + sy * (r + 4 - i), 1, 1, HY.hot[2]);
        g.globalAlpha = 1;
      }
    }
    // where you stand: a red pennant on a pin (v0.84.0: it walks the road to the next stop, bobbing as it goes)
    const pen = this.pennant(XY, wk);
    if (pen) {
      const fx = pen.x + 8, fy = pen.y - 22 - pen.bob, wave = Math.floor(w * 4) % 2;
      uiBox(fx, fy, 1, 15, '#2a1a10');
      for (let j = 0; j < 6; j++) uiBox(fx + 1, fy + j, Math.round((6 - Math.abs(j - 2.5) * 1.6)) + (j > 2 ? wave : 0), 1, j === 0 ? '#e8503a' : '#a8202a');
      uiText('YOU', fx - 12, fy + 5, { color: HY.gold, edge: 'line', align: 'center' });
    }
    g.restore();
    // (v0.84.0) where there is more map past the window, its edge darkens like paper curling away, with a mark
    const shade = (y0, up, a) => { if (a <= 0) return; const gr = g.createLinearGradient(0, y0, 0, y0 + (up ? 18 : -18)); gr.addColorStop(0, `rgba(58,34,16,${0.55 * a})`); gr.addColorStop(1, 'rgba(58,34,16,0)'); g.fillStyle = gr; g.fillRect(MAPV.x + 3, up ? y0 : y0 - 18, MAPV.w - 6, 18); };
    const more = (x, y, d, a) => { if (a <= 0.05) return; g.globalAlpha = a; for (let i = 0; i < 4; i++) { uiBox(x - i, y + d * i, 1, 1, '#4a3020'); uiBox(x + i, y + d * i, 1, 1, '#4a3020'); } g.globalAlpha = 1; };
    const aTop = clamp(cy / 20, 0, 1), aBot = clamp((maxCam - cy) / 20, 0, 1);
    shade(MAPV.y, true, aTop); shade(MAPV.y + MAPV.h, false, aBot);
    more(MAPV.x + MAPV.w / 2 + 10, MAPV.y + 5, -1, aTop * (0.6 + 0.4 * Math.sin(t * 3))); more(MAPV.x + MAPV.w / 2 + 10, MAPV.y + MAPV.h - 5, 1, aBot * (0.6 + 0.4 * Math.sin(t * 3)));
    if (MapArt.deco) g.drawImage(MapArt.deco, MAPV.x, MAPV.y);
    uiText('AREA ' + (typeof areaOf === 'function' ? areaOf(s) : 1), MAPV.x + 66, MAPV.y + 24, { color: '#fff0d0', align: 'center', track: 3 });
    if (typeof actOf === 'function') {
      // (v0.84.0) the act's name on a strip of clean paper as wide as it (long names ran off a fixed one)
      const lab = actLabel(s).replace(/^AREA \d+ · /, '') + ' · ' + actOf(s).name.toUpperCase(), w = Math.max(104, uiTextW(lab) + 10), x0 = MAPV.x + 14, y0 = MAPV.y + 30;          // (grows to the right, off the ribbon's end)
      uiBox(x0, y0, w, 13, '#e9d7b0'); uiBox(x0, y0 + 13, w, 1, '#7a5838'); uiBox(x0, y0, 1, 14, '#7a5838'); uiBox(x0 + w - 1, y0, 1, 14, '#7a5838');
      uiText(lab, x0 + Math.round(w / 2), MAPV.y + 38, { color: '#4a3020', align: 'center', track: 0 });
    }          // (v0.47.0)
    const flipNow = T && T.flip ? clamp((App.wall - T.t0 - T.walk * 0.6) / 0.5, 0, 1) : 1;
    mapLegend(MAPV.x + 7, MAPV.y + MAPV.h - 38, cur && (T && T.n === cur ? (flipNow < 0.5 ? 'unknown' : cur.type) : cur.type), kinds,
      (lx, ly, lw, lh) => Object.values(M.nodes).some(n => { const p = XY(n), py = p.y - cy; return p.x > lx && p.x < lx + lw && py > ly && py < ly + lh; }));          // (2026-12-10) fades when a stop is under it
    g.restore();
    uiKeys([['ARROWS', 'choose'], ['SPACE', 'go'], ['I', 'pack'], ['H', 'home']].concat(this.fighters().length > 1 ? [['Q E', 'stats']] : [], maxCam > 0 ? [['WHEEL', 'look']] : []), 414, 356);          // (v0.83.0: Q E; v0.84.0: the wheel looks)
    if (T && App.wall - T.t0 >= T.end) this.arrive();
  },
  // (v0.84.0) how far along the road the walk is, eased (0 to 1)
  walkK() { const T = this.travel; if (!T) return 0; const x = clamp((App.wall - T.t0) / T.walk, 0, 1); return x * x * (3 - 2 * x); },
  // the pennant: at the stop where you stand, or partway along the road being walked
  pennant(XY, wk) {
    const s = Run.s, T = this.travel;
    if (!T) return s.at ? Object.assign({ bob: 0 }, XY(s.map.nodes[s.at])) : null;
    const to = XY(T.n), pts = T.from && MapArt.roads[T.from + '>' + T.n.id];
    let p;
    if (pts && pts.length) p = pts[Math.min(pts.length - 1, Math.floor(wk * (pts.length - 1)))];
    else p = { x: to.x, y: lerp(to.y + 34, to.y, wk) };
    return { x: p.x, y: p.y, bob: wk < 1 ? Math.round(Math.abs(Math.sin(wk * Math.PI * 4)) * 2) : 0 };
  },

  // a node's mark: a small picture for each kind, in a dark disc
  icon(type, x, y, state, t) {
    // (nodes further up keep their colours, faded, so the route can be read ahead; ones left behind go grey)
    const col = state === 'done' ? '#8e7a50' : state === 'past' ? '#4a3e3a' : null;
    const R = (dx, dy, w, h, c) => uiBox(x + dx, y + dy, w, h, col || c);
    UI.g.globalAlpha = state === 'far' ? 0.6 : state === 'dim' ? 0.32 : 1;
    uiBox(x - 7, y - 6, 15, 13, '#0a0607'); uiBox(x - 6, y - 7, 13, 15, '#0a0607');
    uiBox(x - 6, y - 6, 13, 13, state === 'open' ? (Math.floor(t * 3) % 2 ? '#3a2018' : '#2a1812') : '#161011');
    if (state === 'open') uiBox(x - 6, y - 7, 13, 1, HY.hot[2]);
    if (type === 'fight') { for (let i = -4; i <= 4; i++) { R(i, i, 1, 1, '#e6e4f0'); R(i, -i, 1, 1, '#e6e4f0'); } R(-4, 3, 2, 2, '#c9a868'); R(3, 3, 2, 2, '#c9a868'); }
    else if (type === 'elite') { R(-3, -2, 7, 6, '#d8483c'); R(-4, -4, 1, 3, '#f2deb0'); R(4, -4, 1, 3, '#f2deb0'); R(-2, 0, 2, 1, '#05040c'); R(1, 0, 2, 1, '#05040c'); R(-1, 3, 3, 1, '#7a1a1a'); }
    else if (type === 'rest') { R(-1, -4, 2, 2, '#ffe08a'); R(-2, -2, 4, 2, '#ff9a3a'); R(-3, 0, 6, 2, '#e0481c'); R(-4, 3, 9, 1, '#8a5a2a'); }
    else if (type === 'shop') { R(-2, -4, 5, 1, '#ffd27a'); R(-3, -3, 7, 7, '#e0a830'); R(-2, -2, 5, 5, '#ffd27a'); R(0, -2, 1, 5, '#a8781a'); R(-2, 4, 5, 1, '#a8781a'); }
    else if (type === 'treasure') { R(-4, -3, 9, 3, '#a8682a'); R(-4, 0, 9, 4, '#7a4a1a'); R(-4, -1, 9, 1, '#ffd27a'); R(0, -1, 1, 2, '#fff6dc'); }
    else if (type === 'boss') {
      uiBox(x - 10, y - 9, 21, 19, '#05040c'); uiBox(x - 9, y - 8, 19, 17, state === 'open' ? '#3a1220' : '#1a0c14');
      R(-6, -5, 13, 10, '#c8202a'); R(-6, -7, 2, 3, '#f2deb0'); R(5, -7, 2, 3, '#f2deb0'); R(-4, -2, 3, 2, '#05040c'); R(2, -2, 3, 2, '#05040c'); R(-3, 2, 7, 1, '#5a0a10'); R(-2, 3, 1, 1, '#f2deb0'); R(2, 3, 1, 1, '#f2deb0');
    }
    UI.g.globalAlpha = 1;
  },

  // the screens with a list of choices: reward, shop, rest, the end of a run
  layout() {
    const rows = this.rows(), X = 212, W = 404, h = rows.map(r => (r.boon ? 42 : r.info ? 36 : r.tall ? 34 : r.small ? 15 : 18));
    // (the rows start lower where a list of items is drawn above them)
    const drops = this.mode === 'reward' && this.reward.drops && this.reward.drops.length;
    const top = this.mode === 'over' ? (rows[0] && rows[0].item ? 138 : 236) : this.mode === 'pack' ? 316 : this.mode === 'event' ? (this.event.road ? RoadEv.top() : 150) : this.mode === 'rest' ? 302 - 24 * Math.max(0, rows.length - 2) : this.mode === 'smith' ? 124 : drops ? 132 : 112;
    const ys = []; let y = top + (this.rule() && this.mode !== 'rest' ? 10 : 0); for (const hh of h) { ys.push(y); y += hh + (rows[0] && rows[0].small ? 2 : 4); }
    return { X, W, ys, h, rowAt: (x, yy) => ys.findIndex((y0, i) => x >= X && x <= X + W && yy >= y0 && yy < y0 + h[i]) };
  },
  drawChoices(t) {
    const s = Run.s, rows = this.rows(), L = this.layout(), g = UI.g, w = UIA.now();
    const title = this.mode === 'event' ? this.event.title : this.mode === 'reward' ? this.reward.title : this.mode === 'shop' ? 'SHOP' : this.mode === 'well' ? 'EMBER WELL' : this.mode === 'smith' ? 'THE SMITH' : this.mode === 'rest' ? (s.actCamp ? 'CAMP' : 'REST') : this.mode === 'pack' ? 'THE PACK' : s.result === 'won' ? 'AREA CLEARED' : 'THE RUN ENDS';
    // each screen's entrance: the title slab slashes in from the right, then the choices are dealt in,
    // four frames apart; the chosen one pushes out with a small overshoot and the trail sweeps under it
    const open = UIA.since('run.screen', this.n), ps = UIA.since('run.sel', this.n + ':' + this.sel), deny = uiDeny(w - (this.denyT === undefined ? -9 : this.denyT));
    g.save(); g.translate(Math.round((1 - uiEase(open, 0.13)) * 120), 0);
    uiCut(186, 26, 454, 48, { cut: 'left', lean: 18, fade: 30, embers: 6 });
    uiText(title, 418, 62, { font: 'M', n: 2, color: '#ffd08a', align: 'center', track: 4, cut: true });
    // (v0.83.0) a soft slab behind the lines under the title, so they no longer sit straight on the busy land (not
    // at the campfire, which is seen undimmed, nor a road event, which draws its own)
    const bandTop = 80, bandBot = (rows.length ? L.ys[0] : 330) - 6;
    if (this.mode !== 'rest' && !(this.mode === 'event' && this.event.road) && bandBot - bandTop > 12) uiCut(194, bandTop, 446, bandBot - bandTop, { cut: 'left', lean: 12, fade: 40, a: 0.62, hot: false });
    g.restore();
    if (this.mode === 'reward') {
      const R = this.reward, st = R.stats;
      const xp = R.xp ? Object.keys(R.xp).filter(k => R.xp[k]).map(k => KITS[k].name + ' +' + R.xp[k]).join(', ') : '';          // (v0.59.0)
      // (v0.86.1) the user: what can't be turned down is simply added, "with a small animation". The gold, embers and XP
      // count up from nothing with a coin tick, then the line pops (white, a small lift) as it lands in the pack; the
      // drops are dealt in after it. Nothing here asks for a press: only the boons below are a choice.
      const C0 = 0.2, CL = 0.6, ck = uiEase(open - C0, CL), cnt = v => Math.round(v * ck), landed = open - C0 - CL;
      if (ck > 0 && ck < 1) { const tk = Math.floor((open - C0) / 0.09); if (tk !== R.tick) { R.tick = tk; Sfx.play('coin'); } }
      const pop = landed >= 0 && landed < 0.22, lift = pop ? Math.round(Math.sin(landed / 0.22 * Math.PI) * 3) : 0;
      const xpN = R.xp ? Object.keys(R.xp).filter(k => R.xp[k]).map(k => KITS[k].name + ' +' + cnt(R.xp[k])).join(', ') : '';
      const gotLine = (R.gold || !R.road ? `+${cnt(R.gold)} gold` : 'A thank-you from the road') + (R.embers ? `  ·  +${cnt(R.embers)} embers` : '') + (R.bottles || []).map(id => '  ·  ' + POUCH[id].name).join('') + (xpN ? '  ·  XP: ' + xpN : '');
      const lw = uiText(gotLine, 418, 88 - lift, { color: pop ? '#ffffff' : HY.gold, edge: 'line', align: 'center' });
      // a small ADDED tag after the line as it lands, then it fades
      if (landed >= 0 && landed < 0.9) { UI.g.globalAlpha = landed < 0.6 ? 1 : 1 - (landed - 0.6) / 0.3; uiText('ADDED', 418 + Math.round(lw / 2) + 8, 88, { color: HY.hot[2], edge: 'line', track: 1 }); UI.g.globalAlpha = 1; }
      if (pop && !R.popped) { R.popped = true; Sfx.play('ui'); }
      // what dropped, each with its gems, dealt in one after another (after the count)
      if (R.drops && R.drops.length) uiItems(R.drops, 418, 116, { center: true, t: open - C0 - CL });
      // how the fight went: the presses and guards the run rewards you for mastering
      if (st) {
        const parts = [`${st.clean} clean`].concat(st.crits ? [`${st.crits} crit${st.crits > 1 ? 's' : ''}`] : [], [`${st.perfect} perfect blocks`], st.counters ? [`${st.counters} counter${st.counters > 1 ? 's' : ''}`] : [], [`best hit ${st.best}`, st.taken ? `took ${st.taken}` : 'untouched']);
        uiText(parts.join('  ·  '), 418, 101, { color: st.taken ? HY.dim : '#fff2cc', edge: 'line', align: 'center' });
      } else uiText(this.reward.pact ? 'Pick a boss boon: big power, with a cost' : 'Choose a boon', 418, 101, { color: this.reward.pact ? '#ffd27a' : HY.body, edge: 'line', align: 'center' });          // (plan 37)
    } else if (this.mode === 'shop') uiText(`You have ${s.gold} gold`, 418, 96, { color: HY.gold, edge: 'line', align: 'center' });
    else if (this.mode === 'well') uiText('Embers rise from a stone well. Take one gift from it.', 418, 96, { color: HY.body, edge: 'line', align: 'center' });          // (v0.84.0)
    else if (this.mode === 'smith') { uiText('A smith at a roadside forge. Tempers last for this run.', 418, 96, { color: HY.body, edge: 'line', align: 'center' }); uiText(`You have ${s.gold} gold`, 418, 110, { color: HY.gold, edge: 'line', align: 'center' }); }
    else if (this.mode === 'rest' && !(this.hubOn && this.hubOn())) uiText(s.actCamp ? 'The act is done. Sleep, and set out at first light.' : 'A quiet fire. Rest a while, or train.', 418, 96, { color: HY.body, edge: 'line', align: 'center' });
    else if (this.mode === 'event' && this.event.road) RoadEv.draw(open);
    else if (this.mode === 'event') {
      // (v0.18.0) the scene in a few lines, and its picture to the right where there is one
      const E = this.event;
      E.lines.forEach((line, i) => { if (open > 0.15 + i * 0.25) uiText(line, 222, 92 + i * 14, { color: i === E.lines.length - 1 ? '#fff2cc' : HY.body, edge: 'line' }); });
      if (E.pic && PicArt.has(E.pic)) { const S = PicArt.size(E.pic), k = uiEase(open - 0.3, 0.3); uiPic(E.pic, Math.round(AW - 8 - S.w), Math.round(AH - 12 - S.h + (1 - k) * 6), { alpha: k }); }
    }
    else if (this.mode === 'over') {
      const won = s.result === 'won';
      const H = s.home || { items: [], embers: 0, pick: 0 };
      uiText(won ? 'Act 3 is done. Area ' + areaOf(s) + ' is cleared.' : H.home ? 'They head home with everything they found.' : 'He falls. The run is over.', 414, 90, { color: won || H.home ? '#ffe08c' : '#ff8a6e', edge: 'line', align: 'center' });
      uiText(`Fights won: ${s.fights}  ·  reached row ${s.at ? Run.node(s.at).row + 1 : 0} of ${mapRows(s.map)}  ·  boons: ${s.boons.length}`, 414, 104, { color: HY.body, edge: 'line', align: 'center' });
      if (H.pick > 0) {
        // fallen, with a pack: the embers are safe; one item may be carried home
        uiText(`${H.embers} embers` + (H.items.length ? ` and every common material (${itemCount(Object.fromEntries(H.items))})` : '') + ' come home.', 414, 120, { color: HY.gold, edge: 'line', align: 'center' });
        uiText(`Choose ${H.pick === 1 ? 'one more item' : H.pick + ' more items'} to carry back. The rest is lost.`, 414, 132, { color: HY.gold, edge: 'line', align: 'center' });
      } else {
        uiText('COMES HOME', 414, 130, { color: HY.hot[2], edge: 'line', align: 'center', track: 2 });
        uiText(`${H.embers} embers` + (won || H.home ? '  ·  the whole pack' : H.items.length ? '' : '  ·  no items'), 414, 144, { color: HY.gold, edge: 'line', align: 'center' });
        // (2026-12-10) at most four rows of it, so it never runs into the line below or the party's poses
        const rowsN = H.items.length ? uiItems(H.items, 414, 160, { center: true, w: 400, t: open - 0.2, maxRows: 4 }) : 0;
        uiText(`At home now: ${Bank.embers} embers, ${itemCount(Bank.items)} items  ·  runs ${Bank.runs}, cleared ${Bank.wins}`, 414, 162 + rowsN * 12, { color: HY.dim, edge: 'line', align: 'center' });
      }
    } else if (this.mode === 'pack') {
      // the pack (this run), and what he set out in (what is at home is in the town's Storehouse)
      const P = itemList(s.pack);
      uiText('IN THE PACK', 222, 96, { color: HY.hot[2], track: 2 });
      uiText(`${s.embers} embers`, 606, 96, { color: HY.gold, align: 'right' });
      if (P.length) uiItems(P, 222, 110, { w: 390, cols: 2 }); else uiText('Nothing yet. Enemies drop materials when they fall.', 222, 112, { color: HY.faint });
      uiBox(222, 196, 384, 1, HY.hot[4]);
      // (v0.83.0) what the lit fighter wears (Q and E: the next), not only the hero
      const wk = this.whoKind(), wp = wk === 'hero' ? null : (s.party || []).find(p => p.kind === wk), gear = wp ? wp.gear || [] : s.gear;
      uiText(KITS[wk].name.toUpperCase() + ' WEARS', 222, 209, { color: HY.hot[2], track: 2 });
      if (!gear.length) uiText('Nothing. The Forge in town makes gear from what you bring home.', 222, 224, { color: HY.faint });
      gear.forEach((p, i) => {
        const G = GEAR[p.id], y = 223 + i * 32, fx = gearText(G, p.lv);
        Town.pieceName(p.id, p.lv, 222, y, false);
        uiText(Object.entries(gearStat(G, p.lv)).map(e => statText(e[0], e[1])).join('  ·  '), 606, y, { color: HY.cream, align: 'right' });
        uiWrap(fx || 'No special effect.', 232, y + 11, 374, { color: fx ? HY.gold : HY.faint }, 10);
      });
    }
    // (v0.86.1) how many may be picked, over the choices
    const rule = this.rule();
    if (rule && rows.length && !(this.mode === 'rest' && typeof CampTalk !== 'undefined' && CampTalk.on)) {
      const rk = uiEase(open - 0.05, 0.15);
      if (rk > 0) { g.globalAlpha = rk; uiText(rule.toUpperCase(), L.X + 4, L.ys[0] - 9, { color: '#ffd27a', edge: 'line', track: 1 }); g.globalAlpha = 1; }
    }
    rows.forEach((r, i) => {
      const q = open - 0.1 - i * 0.067, k = uiEase(q, 0.12);
      if (k <= 0) return;
      const y = L.ys[i], h = L.h[i], on = i === this.sel, B = r.boon && boonOf(r.boon), who = r.boon && boonWho(r.boon), poor = r.price && s.gold < r.price;
      const dx = Math.round((1 - k) * 60) - i * 3 + (on ? -Math.round(5 * uiBack(ps, 0.09)) + deny : 0);
      g.save(); g.translate(dx + i * 3, 0);
      uiRow(L.X - i * 3, y, L.W, h, on, w, { sweep: uiEase(ps, 0.12), dim: poor });
      if (B) {
        // (v0.27.1) its picture on a slab, the name beside it, what it does under the name in up to two lines
        // (plan 35) a signature boon has a gold edge, a pair boon both fighters' colours; who it is for shows their face
        // (a short hop and their ready face when it is selected); the level it would be is in its name and its pips
        const own = Run.owns(r.boon), mx = boonMaxOf(r.boon), faces = who ? [who] : B.pair || [];
        if (B.sig || B.pair || B.pact) boonCardEdge(L.X - i * 3, y, L.W, h, B.pair ? B.pair.map(k => boonTone(k)) : B.pact ? ['#e8503a', '#ffd27a'] : ['#ffd27a', '#ffd27a'], on, w);          // (plan 37: boss boons ember and gold)
        boonIconDraw(boonId(r.boon), L.X + 7, y + 9, { on });
        if (mx > 1) boonPips(L.X + 7, y + 34, mx, own, on, w);
        uiText(boonNameOf(r.boon, own + 1), L.X + 38, y + 13, { color: B.sig || B.pair || B.pact ? (on ? '#fff2c8' : '#ffd27a') : B.tier === 2 ? '#ff9a4a' : on ? '#ffffff' : HY.cream });
        // (v0.58.0) whose it is: their name, or the party's; a rare one says so after it; (plan 35) the move it changes
        const tag = (who ? 'FOR ' + KITS[who].name.toUpperCase() : B.pair ? B.pair.map(k => KITS[k].name.toUpperCase()).join(' + ') : 'WHOLE PARTY') + (B.move ? ' · ' + B.move.toUpperCase() : B.sable ? ' · SABLE' : B.pact ? ' · WITH A COST' : B.tier === 2 ? ' · RARE' : '');
        const fx0 = faces.length ? faces.length * 22 + 4 : 0, fX = L.X + L.W - (r.price ? 70 : 8) - fx0;
        uiText(tag, L.X + L.W - 10 - (r.price ? 0 : fx0), y + 13, { color: who || B.pair ? (on ? HY.gold : HY.cream) : (B.tier === 2 ? '#ff9a4a' : HY.body), align: 'right' });
        uiWrap(boonTextOf(r.boon, own + 1), L.X + 38, y + 25, L.W - 38 - (r.price ? 70 : 14) - fx0, { color: on ? HY.body : HY.dim }, 10);
        faces.forEach((k, j) => boonFace(k, fX + j * 22, y + (r.price ? 14 : 19), on, ps, w));
        if (own && mx <= 1) uiText('owned', L.X + L.W - 10, y + 37, { color: HY.dim, align: 'right' });
        // a rare one catches the light once as it lands: a glint runs along its top edge
        const gq = q - 0.12;
        if (B.tier === 2 && gq > 0 && gq < 0.25) { const gx = L.X + Math.round(gq / 0.25 * L.W); uiBox(gx, y, 6, 1, '#fff2cc'); uiBox(gx + 2, y, 3, 1, '#ffffff'); }
      } else if (r.item) {
        // an item of the pack, to carry home
        const I = ITEMS[r.item];
        uiGems(L.X + 12 + (I.rar - 1) * 5, y + 5, I.rar);
        uiText(I.name + (r.n > 1 ? '  x' + r.n : ''), L.X + 18 + I.rar * 5, y + 11, { color: on ? '#ffffff' : RARITY[I.rar].col });
        uiText(RARITY[I.rar].name.toUpperCase(), L.X + L.W - 10, y + 11, { color: RARITY[I.rar].col, align: 'right' });
      } else if (r.tall) {
        // an event's choice: what you do, and under it what it does (plan 02: the effect on the button)
        uiText(r.label, L.X + 14, y + 13, { color: on ? '#ffffff' : HY.cream });
        uiText(r.sub, L.X + 20, y + 27, { color: on ? HY.gold : HY.dim });
      } else {
        uiText(r.label, L.X + 14, y + 13, { color: on ? '#ffffff' : HY.body });
        if (r.sub) uiText(r.sub, L.X + L.W - 10, y + 13, { color: HY.dim, align: 'right' });
      }
      // a price you can't pay is red: red only ever means "can't"
      if (r.price) uiText(`${r.price} gold`, L.X + L.W - 10, y + (B ? 27 : 13), { color: poor ? '#e8503a' : HY.gold, align: 'right' });
      g.restore();
    });
    // (2026-12-05) the party at the end of a run, from the user's pictures (js/portraits.js): fallen, each
    // in their own way, when the run ends; their victory poses when the area is cleared. They stand on the
    // stage's floor to the right, in front of the choices (whose words are on the left), and fade up.
    if (this.mode === 'over' && !(s.home && (s.home.pick > 0 || s.home.home))) {          // (v0.60.0: not over the items while one is picked)
      const pose = s.result === 'won' ? 'victory' : 'fallen', who = ['hero'].concat((s.party || []).slice(0, PARTY_MAX).map(p => p.kind)).filter(k => PicArt.has('full.' + k + '.' + pose));
      const k = uiEase(open - 0.35, 0.3), floor = AH - 18;          // (v0.60.2: clear of the key bar and the row above)
      who.forEach((id, i) => {
        const n = 'full.' + id + '.' + pose, S = PicArt.size(n), x = Math.round(592 - i * 92 - S.w / 2), y = floor - S.h - (i ? 4 : 0);
        g.save(); g.globalAlpha = k * 0.5; uiBox(x + 6, floor - 2 - (i ? 4 : 0), S.w - 12, 3, '#05030a'); g.restore();
        uiPic(n, x, y + Math.round((1 - k) * 6), { alpha: k });
      });
    }
    // (v0.60.2) the keep pick: a short list, and one box under it that says what the highlighted item is and makes
    // (each row used to carry its own two lines, and the list ran off the screen)
    if (rows[0] && rows[0].keep) {
      const r = rows[clamp(this.sel, 0, rows.length - 1)], n = rows.length - 1, y = L.ys[n] + L.h[n] + 8;
      uiSlab(L.X, y, L.W, 40, { lean: 6 });
      uiText(ITEMS[r.item].name, L.X + 14, y + 11, { color: RARITY[ITEMS[r.item].rar].col, edge: 'line' });
      uiWrap(itemInfo(r.item), L.X + 14, y + 23, L.W - 28, { color: HY.body }, 10);
    }
    uiKeys((this.mode === 'pack' ? [['SPACE', 'back']] : [['ARROWS', 'choose'], ['SPACE', this.mode === 'over' && !(rows[0] && rows[0].keep) ? 'go' : 'take']]).concat(this.fighters().length > 1 ? [['Q E', this.mode === 'pack' ? 'fighter' : 'stats']] : []), 414, 352);          // (v0.83.0: Q E)
  },
};

// A list of items, each with its rarity's gems and colour. list: [[id, count], ...].
// o.center: laid out in rows centred on x (within o.w); o.cols: in that many columns from x; o.t: seconds
// since they began to appear, one every 0.06 s (left out: all at once).
function uiItems(list, x, y, o = {}) {
  const w = o.w || 400, parts = list.map(([id, n]) => { const I = ITEMS[id], text = I.name + (n > 1 ? '  x' + n : ''); return { I, text, w: I.rar * 5 + 5 + uiTextW(text) }; });
  const draw = (p, px, py, i) => {
    if (o.t !== undefined && o.t < i * 0.06) return;
    const fresh = o.t !== undefined && o.t - i * 0.06 < 0.1;
    uiGems(px + (p.I.rar - 1) * 5, py - 6, p.I.rar);
    uiText(p.text, px + p.I.rar * 5 + 4, py, { color: fresh ? '#ffffff' : RARITY[p.I.rar].col, edge: 'line' });
  };
  if (o.cols) { const cw = Math.floor(w / o.cols); parts.forEach((p, i) => draw(p, x + (i % o.cols) * cw, y + Math.floor(i / o.cols) * 12, i)); return; }
  // centred rows
  const rows = [[]];
  for (const p of parts) { const r = rows[rows.length - 1], used = r.reduce((a, q) => a + q.w + 14, 0); if (r.length && used + p.w > w) rows.push([p]); else r.push(p); }
  let i = 0;
  // (2026-12-10) maxRows: the rest is counted on the last row ("and 12 more")
  if (o.maxRows && rows.length > o.maxRows) {
    const keep = rows.slice(0, o.maxRows), more = parts.length - keep.reduce((a, r) => a + r.length, 0) + 1, last = keep[keep.length - 1];
    last.pop(); const text = 'and ' + more + ' more'; last.push({ I: null, text, w: uiTextW(text) });
    rows.length = 0; rows.push(...keep);
  }
  const drawAny = (p, px, py, k) => { if (p.I) draw(p, px, py, k); else if (o.t === undefined || o.t >= k * 0.06) uiText(p.text, px, py, { color: HY.dim, edge: 'line' }); };
  rows.forEach((r, j) => { let px = Math.round(x - (r.reduce((a, q) => a + q.w + 14, 0) - 14) / 2); for (const p of r) { drawAny(p, px, y + j * 12, i++); px += p.w + 14; } });
  return rows.length;
}
