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
  changingTides: { party: true, tier: 1, set: true, name: 'Changing Tides', text: 'When a fighter uses two different skills in a row, the second deals 15% more damage.', mod: { tideMul: 0.15 } },
  improvisation: { party: true, tier: 2, set: true, name: 'Improvisation', text: 'Use 3 different skills in a row with one fighter to regain 2 Focus. The count then restarts.', mod: { improvFocus: 2 } },
  repeatPerformance: { party: true, tier: 2, set: true, name: 'Repeat Performance', text: 'Repeat a skill on consecutive turns with one fighter for 10% more damage per repeat, up to 30%.', mod: { repeatMul: 0.1 } },
  passingTorch: { party: true, tier: 1, bench: true, set: true, name: 'Passing the Torch', text: 'The incoming fighter saves 1 Focus on their next paid skill. Swap discounts do not stack.', mod: { passTorch: 1 } },
  safeLanding: { party: true, tier: 1, bench: true, set: true, name: 'Safe Landing', text: 'A swap attack shields the incoming fighter for 10% of max HP. Shields do not stack.', mod: { entryWard: 0.1 } },
  openSeam:    { party: true, tier: 2, bench: true, set: true, name: 'Open Seam', text: 'A swap attack makes the target Vulnerable for 1 turn. It takes 30% more damage.', mod: { entryVuln: 1 } },
  kindling:    { party: true, tier: 1, name: 'Kindling',       text: 'Everyone starts each fight with 2 more Focus.', mod: { startFocus: 2 } },
  lightStep:   { tier: 1, name: 'Light Step',     text: 'A dodge in time gives 1 Focus.', mod: { dodgeFocus: 1 } },
  dressing:    { party: true, tier: 1, name: 'Field Dressing', text: 'Everyone heals 50 HP after each won fight.', run: { healAfter: 50 } },
  riposte:     { tier: 2, name: 'Riposte',        text: 'Counters deal 75% more damage.', mod: { counterMul: 1.75 }, mul: true },
  breaker:     { tier: 2, name: 'Breaker',        text: 'Hits fill the stagger bar 35% faster.', mod: { stagMul: 1.35 }, mul: true },
  crushing:    { tier: 2, name: 'Crushing Blows', text: 'Hits on broken enemies deal double damage.', mod: { breakMult: 2 }, set: true },
  emberHeart:  { tier: 2, name: 'Ember Heart',    text: 'Skills and ultimates deal 25% more damage.', mod: { skillMul: 1.25 }, mul: true },
  lastLight:   { tier: 2, name: 'Last Light',     text: 'The ultimate ring fills a quarter faster.', mod: { odRate: 0.25 } },          // (v0.62.0: was 1 less Focus)
  // (v0.26.0) more of them (the user, 2026-12-05: "start developing boons"). Some use what crafted gear already
  // does to a fight; all: added to everyone's stats, the party's too; for: offered only while that one is on
  // the run, and about their own gauge.
  deepBreath:  { tier: 1, name: 'Deep Breath',    text: 'Bracing heals 8% of max HP.', mod: { braceHeal: 0.08 } },
  hammerWrist: { tier: 1, name: 'Hammer Wrist',   text: 'Counters fill stagger 50% more.', mod: { counterStag: 1.5 }, mul: true },
  gambit:      { tier: 2, name: 'Opening Gambit', text: "Each fighter's first clean hit on each enemy is a critical hit.", mod: { openCrit: 1 }, set: true },
  hotStreak:   { tier: 2, name: 'Hot Streak',     text: 'A crit gives 1 Focus once per action. Skill refunds are limited by Focus spent.', mod: { critFocus: 1 }, set: true },
  slipstream:  { tier: 2, name: 'Slipstream',     text: 'A dodge in time gives Haste for 1 turn.', mod: { dodgeHaste: 1 }, set: true },
  stoneGuard:  { tier: 2, name: 'Stone Guard',    text: 'A clean block heals 3% of max HP.', mod: { blockHeal: 0.03 } },
  flourish:    { tier: 1, name: 'Flourish',       text: "Simon's clean cuts leave 1 more Mark.", mod: { markMore: 1 }, set: true, for: 'duelist' },
  executioner: { tier: 2, name: 'Executioner',    text: "Simon's finishers deal 18% more for each Mark.", mod: { reapMore: 0.18 }, for: 'duelist' },
  heldBreath:  { tier: 1, name: 'Held Breath',    text: 'Tess starts each fight with 3 Steady.', mod: { steadyStart: 3 }, set: true, for: 'archer' },
  trueFlight:  { tier: 2, name: 'True Flight',    text: "Each point of Steady makes Tess's shots deal 4% more.", mod: { steadyMore: 0.04 }, for: 'archer' },
  evensong:    { tier: 1, name: 'Evensong',       text: 'Celestia starts each fight with 3 Resonance.', mod: { chimeStart: 3 }, set: true, for: 'healer' },
  warmLantern: { tier: 2, name: 'Warm Lantern',   text: "With Resonance, Celestia heals the ally with the lowest HP percentage each turn. More Resonance heals more.", mod: { glowMore: 0.5 }, set: true, for: 'healer' },
  // (v0.27.0) boons about how you play, ideas taken from Expedition 33's Pictos, Dead Cells, Slay the Spire and
  // Darkest Dungeon (the user: "more universal boons are good! gameplay based ones are good, too"). Our own
  // names and numbers; each one leans on the presses.
  rhythm:      { party: true, tier: 2, name: 'Unbroken Rhythm', text: 'Each clean press in a row, by anyone, makes the party hit 2% harder (up to 20%). A miss or any damage taken resets the bonus.', mod: { streakMul: 0.02 }, set: true },
  secondWind:  { party: true, tier: 2, name: 'Second Wind',    text: 'Once per fight, each fighter survives a hit that would knock them out, with 1 HP.', mod: { lastStand: 1 }, set: true },
  shellWill:   { tier: 1, name: 'Shell of Will',  text: 'Bracing also gives a ward worth 10% of max HP until the next turn.', mod: { braceWard: 0.1 }, set: true },
  primer:      { tier: 2, name: 'Riposte Primer', text: 'After a counter, the next attack deals 30% more damage.', mod: { primed: 0.3 }, set: true },
  glassEdge:   { party: true, tier: 2, name: 'Glass Edge',     text: 'Risky: attacks and skills deal 30% more damage, but every timing window is 20% smaller.', mod: { glassMul: 1.3, glassTight: 0.8 }, set: true },
  // (2026-12-15, the user: "why does ash have shatterpoint, a boon for marks?": Simon's alone now)
  shatter:     { tier: 2, name: 'Shatterpoint',   text: 'When Simon breaks an enemy, he gets 2 Focus and the Marks on it double.', mod: { breakFocus: 2, breakMarks: 1 }, set: true, for: 'duelist' },
  firstLight:  { tier: 1, name: 'Opening Bell',   text: "The fighter's first turn in each fight deals 50% more damage.", mod: { firstMul: 0.5 } },
  reapersDue:  { tier: 1, name: "Reaper's Due",   text: 'Knocking out an enemy gives 1 Focus and heals 5% of max HP.', mod: { killFocus: 1, killHeal: 0.05 } },
  wallBack:    { tier: 2, name: 'Back to the Wall', text: "Deal 35% more damage while below a third of max HP.", mod: { lowMul: 0.35 }, set: true },
  coverCall:   { tier: 1, name: 'Covering Call',  text: 'When a fighter counters, everyone else gains 1 Focus.', mod: { coverFocus: 1 }, set: true, party: true },
  // one each for the hero and the three newest (the duelist's about his string's gamble)
  bankedFire:  { tier: 1, name: 'Banked Fire',    text: 'Starts each fight with 2 embers of Heat.', mod: { heatStart: 4 }, set: true, for: 'hero' },
  hedge:       { tier: 1, name: 'Gilded Edge',    text: "Simon's window for a golden Mark grows by 20% of the Clean window.", mod: { perfectMore: 0.2 }, set: true, for: 'duelist' },
  allIn:       { tier: 2, name: 'Golden Hour',    text: "Each golden Mark counts as 3 Marks when Simon uses a finisher.", mod: { goldMark: 1 }, set: true, for: 'duelist' },
  pitch:       { tier: 1, name: 'Perfect Pitch',  text: "When every press in one of Celestia's songs is clean, she gets 1 more Resonance.", mod: { songMore: 1 }, set: true, for: 'healer' },
  // (v0.27.1) more (the user: "add even more boons")
  bloodPrice:  { tier: 1, name: 'Blood Price',    text: 'A critical hit heals 3% of max HP, once per turn.', mod: { critHeal: 0.03 } },
  rattle:      { tier: 1, name: 'Rattling Guard', text: "Clean blocks fill the attacker's stagger bar twice as much.", mod: { blockStag: 2 }, set: true },
  grief:       { tier: 2, name: 'Grief into Fire', text: 'When a fighter falls, the others get 2 Focus and deal 20% more damage for the rest of the fight.', mod: { fallFocus: 2, fallMul: 0.2 }, set: true, party: true },
  barbs:       { tier: 1, name: 'Barbed Guard',   text: 'Blocking a hit in time hurts the attacker for 75% of its damage.', mod: { thorn: 0.75 } },
  tailwind:    { tier: 1, name: 'Tailwind',       text: 'Haste lasts 1 turn longer.', mod: { hasteMore: 1 }, set: true },
  mercy:       { tier: 2, name: 'Mercy Stroke',   text: 'Hits on an enemy below 25% HP deal 40% more damage.', mod: { lowFoeMul: 0.4 }, set: true },
  layered:     { tier: 1, name: 'Layered Wards',  text: "This fighter's wards are 33% stronger.", mod: { wardMul: 1.33 }, set: true, for: ['mage', 'healer', 'archer'] },
  loadedDice:  { party: true, tier: 2, name: 'Loaded Dice',    text: "Risky: everyone gets CRIT +30%, but non-critical hits deal 10% less.", all: { crit: 30 }, mod: { nonCritMul: 0.9 }, set: true },
  patience:    { tier: 1, name: 'Patient Blade',  text: 'After bracing, the next attack deals 40% more damage.', mod: { braceNext: 0.4 }, set: true },
  tithe:       { party: true, tier: 1, name: 'Ember Tithe',    text: '25% more gold from every fight and chest.', run: { goldMore: 0.25 }, set: true },
  purse:       { party: true, tier: 1, name: "Pilgrim's Purse", text: 'Boons in shops cost 20% less.', run: { priceOff: 0.2 }, set: true },
  wildfire:    { tier: 1, name: 'Wildfire',       text: 'Taking a hit costs only half as much Heat.', mod: { heatKeep: 2 }, set: true, for: 'hero' },
  wellspring:  { tier: 1, name: 'Wellspring',     text: 'Sophie starts each fight holding an Echo of water.', mod: { echoStart: 'water' }, set: true, for: 'mage' },
  calmBreath:  { tier: 1, name: 'Calm Breath',    text: "A missed release only halves Tess's Steady instead of emptying it.", mod: { steadyKeep: 1 }, set: true, for: 'archer' },
  oldMask:     { tier: 1, name: 'Well-worn Mask', text: 'Simon puts his mask back on a turn sooner.', mod: { bareLess: 1 }, set: true, for: 'duelist' },
  harmony:     { tier: 2, name: 'Harmony',        text: "When every press in one of Celestia's songs is clean, everyone gets 1 Focus.", mod: { songFocus: 1 }, set: true, for: 'healer' },
  // (plan 21) Sable's own: only beating her offers them (never in a shop or after another fight), one for each of
  // her powers: time, gravity and the void
  hourLock:    { party: true, tier: 2, sable: true, name: 'Hour Lock',   text: 'In every fight, enemies take their first turn later.', mod: { foeLate: 0.6 }, set: true },
  heavyFall:   { party: true, tier: 2, sable: true, name: 'Heavy Fall',  text: "Blocks and counters fill an enemy's stagger bar 60% faster.", mod: { blockStag: 1.6, counterStag: 1.6 }, set: true },
  voidMantle:  { party: true, tier: 2, sable: true, name: 'Void Mantle', text: 'Everyone starts each fight with a ward worth 20% of their max HP.', mod: { startWard: 0.2 }, set: true },
};
const SABLE_BOONS = ['hourLock', 'heavyFall', 'voidMantle'];

const boonId = e => e.split('@')[0], boonWho = e => e.split('@')[1] || null, boonOf = e => BOONS[boonId(e)];
const boonFor = (id, who) => { const B = BOONS[id]; return !B.for || [].concat(B.for).includes(who); };

// ---------------------------------------------------------------- encounters
// Where enemies stand, by how many there are (the fight layouts used so far).
function placeEnemies(kinds) {
  const at = kinds.length === 1 ? [[452, 0]] : kinds.length === 2 ? [[440, 14], [522, -14]] : kinds[2] === 'hunter' ? [[418, 14], [468, -24], [522, 2]] : [[430, 12], [490, -22], [556, 2]];          // (plan 18, hunter: she is big; she comes in nearer, so her tail stays on the screen)
  if (kinds[0] === 'drake' && kinds[1] === 'tamer') { at[0] = [424, 10]; at[1] = [544, -12]; }          // (plan 25 2.3) she stands well behind him, the chain between them
  if (kinds[0] === 'handR') { at[0] = [486, 0]; at[1] = [470, -162]; }          // (plan 54) one on the floor, one in the sky (HND_AT, js/foes/hands.js)
  { const i = kinds.indexOf('linewalker'); if (i >= 0) { at[i] = [kinds.length > 1 ? 396 : 384, -4]; if (kinds.length === 2) at[1 - i] = [502, 12]; } }          // (plan 75) up on a rope, his face was behind the party's panels: he stands in nearer, and the other one goes behind
  { const i = kinds.indexOf('kneeler'); if (i >= 0) { at[i] = kinds.length > 1 ? [524, -22] : [500, -20]; if (kinds.length === 2) at[1 - i] = [436, 14]; } }          // (area 6) further back, so there's room under her for the one in the water
  { const i = kinds.indexOf('struck'); if (i >= 0 && kinds.length === 1) at[i] = [486, 0]; }          // (area 6) further off, so there's room for its trees
  { const i = kinds.indexOf('lastarcher'); if (i >= 0) { at[i] = kinds.length > 1 ? [532, -34] : [496, -28]; if (kinds.length === 2) at[1 - i] = [440, 16]; } }          // (area 6) up on a dune of their own, behind whoever's with them
  if (kinds[0] === 'outrider') at[1] = at[0] = [452, 0];          // (plan 56) she is sitting on it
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
  rest:     { name: 'Rest',     text: 'Change gear, then heal or train for a random boon.' },
  shop:     { name: 'Shop',     text: 'Spend gold on boons and healing.' },
  treasure: { name: 'Treasure', text: 'Gold, and a choice of strong boons.' },
  event:    { name: 'Event',    text: 'Something on the road.' },
  boss:     { name: 'Boss',     text: 'The end of the area.' },
};

// ---------------------------------------------------------------- the map (made again 2026-12-15)
// The user: "id like the map to look a bit more cohesive and have more branches to the extent of like CZN or slay the spire, not like a
// ridiculous amount but enough that people have many options for their runs".
// Five lanes. A road is as long as it was (MAP_SIZE rows, the boss the last); what grew is how many roads there are. Roads never cross.
// stops: how many the map may have, the boss not counted. kinds: how many of each an average road passes, the fight it starts with, the
// treasure halfway and the last campfire not counted. They are the old maps' own numbers, so a run is about as long and as hard;
// whatever is left over is a fight.
const MAP_LANES = 5;
const MAP_SIZE = {
  1: { rows: 8,  stops: [19, 23], walks: 6, forks: 3.6, least: 3, kinds: { elite: 0.8, shop: 0.6, rest: 0.22, well: 0.45, event: 0.65, unknown: 0.5 } },
  2: { rows: 10, stops: [26, 31], walks: 6, forks: 4.8, least: 4, kinds: { elite: 0.95, shop: 0.64, rest: 0.22, well: 0.48, smith: 0.5, event: 0.85, unknown: 0.95 } },
  3: { rows: 12, stops: [32, 38], walks: 6, forks: 5.8, least: 5, kinds: { elite: 1.15, shop: 0.76, rest: 0.32, well: 0.5, smith: 0.52, event: 1.3, unknown: 1.45 } },
};
const mapRows = M => (M && M.rows) || 8;

// the roads: walkers go from the first row to the last, each a lane across at most, never over another's path. Rolled again until the map
// has the right number of stops, enough forks on an average road, no row with a single stop, and (the user, 2026-12-15: "i want paths to
// like have more forks too") at least Z.least forks on every road there is, with never more than two stops in a row without one
function mapRoads(r, Z) {
  const last = Z.rows - 2, id = (row, c) => row + ',' + c;
  let best = null;
  for (let tries = 0; tries < 600; tries++) {
    const nodes = {}, edges = {};
    const node = (row, c) => nodes[id(row, c)] || (nodes[id(row, c)] = { id: id(row, c), row, c, type: null });
    const has = (a, b) => !!edges[a] && edges[a].includes(b);
    const starts = []; while (starts.length < 3) { const c = Math.floor(r() * MAP_LANES); if (!starts.includes(c)) starts.push(c); }
    for (let w = 0; w < Z.walks; w++) {
      let c = w < 3 ? starts[w] : starts[Math.floor(r() * 3)];
      node(0, c);
      for (let row = 0; row < last; row++) {
        const can = [c - 1, c, c + 1].filter(q => q >= 0 && q < MAP_LANES && !(q !== c && has(id(row, q), id(row + 1, c))));
        const q = can[Math.floor(r() * can.length)]; node(row + 1, q);
        const a = id(row, c), b = id(row + 1, q); if (!has(a, b)) (edges[a] = edges[a] || []).push(b);
        c = q;
      }
    }
    const L = Object.values(nodes), width = []; for (const n of L) width[n.row] = (width[n.row] || 0) + 1;
    // forks met on an average road: the chance of standing on each stop, times whether it forks
    const p = {}; let forks = 1; const row0 = L.filter(n => n.row === 0); for (const n of row0) p[n.id] = 1 / row0.length;
    for (const n of L.slice().sort((a, b) => a.row - b.row)) { const E = edges[n.id] || []; if (E.length > 1) forks += p[n.id] || 0; for (const b of E) p[b] = (p[b] || 0) + (p[n.id] || 0) / E.length; }
    // the fewest forks any road meets, and the longest run of stops without one on any road (worked out from the top down)
    const least = {}, still = {}, run = {};
    for (const n of L.slice().sort((a, b) => b.row - a.row)) {
      const E = (edges[n.id] || []).filter(b => nodes[b]), f = E.length > 1 ? 1 : 0;
      least[n.id] = f + (E.length ? Math.min(...E.map(b => least[b])) : 0);
      still[n.id] = f ? 0 : 1 + (E.length ? Math.max(...E.map(b => still[b])) : 0); run[n.id] = Math.max(still[n.id], ...E.map(b => run[b] || 0));
    }
    const fewest = Math.min(...row0.map(n => least[n.id])), longest = Math.max(...row0.map(n => run[n.id]));
    const off = Math.max(0, Z.stops[0] - L.length, L.length - Z.stops[1]) + Math.max(0, Z.forks - forks) * 4 + width.filter(w => w < 2).length * 3 + width.filter(w => w > 4).length + Math.max(0, Z.least - fewest) * 3 + Math.max(0, longest - 2) * 2;
    if (!best || off < best.off) best = { nodes, edges, off, p };
    if (!off) break;
  }
  return best;
}

// what each stop is: the act's kinds are dealt out, then swapped about until the map reads well. The two sides of a fork differ, the same
// kind doesn't come twice running, elites keep their distance, and nothing hard or useless comes too early or right before the campfire
function mapKinds(M, r, act, Z) {
  const last = M.rows - 2, mid = Math.round(last / 2), N = Object.values(M.nodes), free = [];
  for (const n of N) { if (n.type) continue; if (n.row === 0) n.type = 'fight'; else if (n.row === mid) n.type = 'treasure'; else if (n.row === last) n.type = 'rest'; else free.push(n); }
  const per = free.length / (last - 2), bag = [];          // (stops on a free row, on average)
  for (const k in Z.kinds) { const w = Z.kinds[k] * per, n = Math.max(1, Math.floor(w) + (r() < w % 1 ? 1 : 0)); for (let i = 0; i < n && bag.length < free.length; i++) bag.push(k); }
  while (bag.length < free.length) bag.push('fight');
  for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
  free.forEach((n, i) => { n.type = bag[i]; });
  const kids = {}, ups = {}; for (const a in M.edges) { kids[a] = M.edges[a].map(b => M.nodes[b]); for (const b of M.edges[a]) (ups[b] = ups[b] || []).push(M.nodes[a]); }
  const FROM = { elite: act > 1 ? 3 : 2, smith: 3, well: 2, rest: 2, shop: 2, event: 1, unknown: 1, fight: 1 }, calm = t => t === 'rest' || t === 'well';
  const cost = n => {          // what is wrong at one stop
    let x = 0; const t = n.type;
    if (n.row < (FROM[t] || 0)) x += 12;
    if (calm(t) && n.row === last - 1) x += 8;
    for (const q of kids[n.id] || []) {
      if (q.type === 'boss') continue;
      if (q.type === t) x += t === 'fight' ? 0.5 : t === 'event' || t === 'unknown' ? 2.5 : 8;
      if (calm(t) && calm(q.type)) x += 5;
      if (t === 'elite') for (const z of kids[q.id] || []) if (z.type === 'elite') x += 5;
      if (t === 'fight' && q.type === 'fight') for (const z of kids[q.id] || []) if (z.type === 'fight') x += 2;
    }
    const K = kids[n.id] || []; for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) if (K[i].type === K[j].type && K[i].row !== mid && K[i].row !== last) x += K[i].type === 'fight' ? 3 : 5;
    return x;
  };
  const row = {}; for (const n of N) (row[n.row] = row[n.row] || []).push(n);
  const rows = k => { let x = 0; const L = row[k]; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (L[i].type === L[j].type && L[i].type !== 'fight') x += 1.5; return x; };
  const total = () => { let x = 0; for (const n of N) if (n.type !== 'boss') x += cost(n); for (const k in row) if (+k !== mid && +k < last) x += rows(k); return x; };
  let now = total();
  for (let i = 0; i < 900 && now > 0; i++) {
    const a = free[Math.floor(r() * free.length)], b = free[Math.floor(r() * free.length)]; if (a.type === b.type) continue;
    [a.type, b.type] = [b.type, a.type]; const x = total();
    if (x <= now + (i < 300 ? r() * 2 : 0)) now = x; else [a.type, b.type] = [b.type, a.type];
  }
  for (const n of free) if (n.type === 'event') n.road = true;
}

// One stop in place of a whole row: every road goes through it (a meeting, the rival). what: { type, event, ... }
function mapGate(M, row, what) {
  const old = Object.values(M.nodes).filter(n => n.row === row && n.type !== 'boss'), ids = old.map(n => n.id), n = Object.assign({ id: row + ',2', row, c: 2 }, what);
  const out = []; for (const a of ids) for (const b of M.edges[a] || []) if (!out.includes(b)) out.push(b);
  for (const a of ids) { delete M.nodes[a]; delete M.edges[a]; }
  for (const a in M.edges) if (M.edges[a].some(b => ids.includes(b))) M.edges[a] = [n.id];
  M.nodes[n.id] = n; M.edges[n.id] = out.sort((a, b) => M.nodes[a].c - M.nodes[b].c); n.gate = true;
  return n;
}

// A map set by hand: [row, lane, type, what]. what: an encounter (fought exactly), or an event's id. A stop with neither draws from the
// act like any other. A row with one stop is passed by every road; between two wider rows each stop leads to the lanes beside it.
function mapSet(STOPS, o = {}) {
  const M = { nodes: {}, edges: {}, set: true, secrets: [] }, rows = [];
  for (const [row, c, type, what] of STOPS) {
    const n = { id: row + ',' + c, row, c, type };
    if (typeof what === 'string') n.event = what;
    else if (what && what.kinds.every(k => KITS[k] && ART[KITS[k].art])) n.enc = what;
    if (type === 'event' && !(what && o.plain)) n.road = true;
    M.nodes[n.id] = n; (rows[row] = rows[row] || []).push(n);
  }
  const link = (a, b) => { const E = M.edges[a.id] = M.edges[a.id] || []; if (!E.includes(b.id)) E.push(b.id); };
  const boss = { id: rows.length + ',b', row: rows.length, c: 2, type: 'boss' };
  rows.forEach((A, i) => {
    const B = rows[i + 1] || [boss];
    if (A.length === 1 || B.length === 1) { for (const a of A) for (const b of B) link(a, b); return; }
    const crosses = (a, b) => A.some(x => (M.edges[x.id] || []).some(y => (x.c - a.c) * (M.nodes[y].c - b.c) < 0));
    for (const d of [0, 1]) for (const a of A) for (const b of B) if (Math.abs(a.c - b.c) === d && !crosses(a, b)) link(a, b);
  });
  M.nodes[boss.id] = boss; M.rows = rows.length + 1; for (const a in M.edges) M.edges[a].sort((p, q) => M.nodes[p].c - M.nodes[q].c);
  return M;
}

// ---------------------------------------------------------------- the first run's map (v0.18.0, plan 07)
// Until the mage has been met, area 1's first map is set by hand, each stop teaching one thing in order (plan 07 section 2).
// (2026-12-15) It forks from the shrine on, and it goes once she has joined: every act 1 after that is a new map.
const STORY_STOPS = [
  [0, 2, 'fight', { name: 'A Tusker', kinds: ['tusker'] }],
  [1, 2, 'fight', { name: 'Two Duskwings', kinds: ['duskwing', 'duskwing'] }],
  [2, 2, 'event', 'shrine'],
  [3, 1, 'fight', { name: 'Tusker and Duskwing', kinds: ['tusker', 'duskwing'] }],
  [3, 3, 'event'],
  [4, 1, 'fight', { name: 'Two Tuskers', kinds: ['tusker', 'tusker'] }],
  [4, 2, 'shop'],
  [4, 3, 'unknown'],
  [5, 1, 'elite', { name: 'Elite: the Sparring Golem', kinds: ['golem'] }],          // (v0.63.0: the Road Ogre in his place, js/foes/acts-foes.js)
  [5, 3, 'fight'],
  [6, 2, 'rest'],          // (the stop before a boss is always a campfire)
];

// ---------------------------------------------------------------- events (v0.18.0, plan 02 section 5)
// An event: a title, two or three lines, and two to four choices with their effects written on them.
// act(s) does what the choice does; it may start a fight (Run.fight).
const EVENTS = {
  // the mage, met on the road (plan 07 stop 3): either way she joins
  shrine: {
    title: 'A SHRINE ON THE ROAD', cut: 'shrine', scene: 'shrineMeet',     // (cut: a cutscene before the choice, js/cutscene.js)
    lines: ['Duskwings are diving at a shrine by the road. Someone is inside.', 'A girl is holding them off with an open book. Frost comes off the pages.', 'There are too many for her.'],
    choices: [
      { label: 'Step in beside her', sub: 'Fight them together. She joins the party', act: s => { Run.join('mage'); s.afterCut = 'shrineAfter'; Run.fight({ name: 'At the shrine', kinds: ['duskwing', 'duskwing'], field: 'shrine' }, 'fight'); } },
      { label: 'Draw them off her', sub: 'Fight them alone. She follows after', act: s => { s.joinAfter = 'mage'; s.afterCut = 'shrineAfter'; Run.fight({ name: 'At the shrine', kinds: ['duskwing', 'duskwing'], field: 'shrine' }, 'fight'); } },
    ],
  },
};

const LATE_ELITE = { from: 5, spd: 1.15, stag: 1.6 };
const lateElite = (e, enc, kind, s) => {
  if (kind !== 'elite' || (s.act || 1) < LATE_ELITE.from || !actPool(s, 'elite').some(q => q.name === enc.name)) return e;          // (an optional boss has numbers of its own)
  const K = KITS[e.kind]; e.stats = Object.assign({}, e.stats, { spd: Math.round(((K.stats || {}).spd || STATS0.spd) * LATE_ELITE.spd) }); if (K.stagger) e.stagMax = Math.round(K.stagger * LATE_ELITE.stag); return e;
};
// Campaign defenses (plan 103). HP and Stagger multiply the encounter's values,
// including lateElite. DEF and RES add points to one damage school. Keep them
// separate so e.g. the Bell Boy can survive a group opener without buffing him solo.
// Leave tutorials, event substitutions, duel scripts and Arena kits to their own rules.
const RUN_DEFENSES = {
  solo: {
    stalker: { hp: 1.06 }, swarm: { hp: 1.07 },
    ashwalker: { hp: 1.08, stag: 1.08 }, strider: { hp: 1.09 },
    ram: { hp: 1.10, def: 3 }, cairn: { hp: 1.07, def: 4 },
    whelp: { hp: 1.08, stag: 1.10 }, stiltwalker: { hp: 1.07 },
    cinderpicker: { hp: 1.07 }, glowmaw: { hp: 1.08 }, beadcounter: { hp: 1.07 }, lamptail: { res: 4 },
    roothanger: { hp: 1.06 }, chaingang: { def: 4 },
    gull: { hp: 1.06, res: 3 }, porter: { def: 3 }, ticketman: { def: 3 },
    walrus: { hp: 1.07, def: 4 }, loosecannon: { hp: 1.06, def: 3 }, boarder: { hp: 1.05 },
    wronglight: { res: 4 }, legion: { def: 3 }
  },
  group: {
    // Small packs. Keep the first area's opening lessons and the big formations intact.
    tusker: { hp: 1.07 }, crawler: { hp: 1.11 }, moth: { res: 3 },
    jackal: { hp: 1.07 }, beetle: { def: 3 }, ashwalker: { hp: 1.07, stag: 1.08 },
    strider: { hp: 1.11 }, doorman: { def: 4 },
    kite: { hp: 1.07 }, ram: { hp: 1.09, def: 3 }, rodbearer: { hp: 1.08, res: 4 },
    gleaner: { hp: 1.07 }, cairn: { def: 4 },
    whelp: { hp: 1.08, stag: 1.12 }, hollowmail: { hp: 1.06, def: 3 },
    glowmaw: { hp: 1.08 }, lamptail: { res: 4 }, chaingang: { def: 4 },
    roothanger: { hp: 1.05 }, anchorman: { def: 3 },
    snuffer: { hp: 1.10, res: 3 }, cantor: { hp: 1.09, res: 4 },
    ringwalker: { hp: 1.12 }, swordplanter: { hp: 1.08, def: 3 }, quiet: { hp: 1.06 },
    gull: { hp: 1.08, res: 3 }, barnacle: { def: 3 },
    // Harbour Town pairs tend to fall to party-wide damage before their first move.
    porter: { hp: 1.15, def: 4 }, bellboy: { hp: 1.15 }, laundress: { hp: 1.15 }, barber: { hp: 1.10 },
    oilman: { hp: 1.17, stag: 1.10 }, ticketman: { hp: 1.08, def: 3 },
    walrus: { hp: 1.08, def: 4 }, loosecannon: { def: 4 },
    spindle: { hp: 1.08, res: 3 }, albatross: { res: 4 },
    morays: { hp: 1.08, stag: 1.15 }, wronglight: { hp: 1.08, stag: 1.15 },
    unseen: { hp: 1.10, res: 3 }, lastarcher: { hp: 1.06 }
  },
  elite: {
    bwtall: { hp: 1.12, def: 4 }, ashpainter: { res: 3 },
    stormdancer: { hp: 1.06, stag: 1.08 }, cloudeel: { hp: 1.09, res: 4, stag: 1.10 },
    thknight: { hp: 1.10, def: 4 }, pilgrim: { stag: 1.08 },
    hoard: { hp: 1.15 }, lancer: { hp: 1.08, stag: 1.15 },
    ropedman: { hp: 1.12, stag: 1.10 }, glutton: { hp: 1.10 },
    onefell: { hp: 1.08, def: 3 }, twostayed: { hp: 1.12, res: 3 },
    bathhand: { hp: 1.07, stag: 1.10 },
    bandfiddle: { hp: 1.14, res: 3 }, banddrum: { hp: 1.07 },
    signalman: { hp: 1.10, res: 4, stag: 1.12 }, stevedore: { hp: 1.09, def: 4 },
    whiterider: { hp: 1.10, def: 4, stag: 1.08 }, kitefighter: { stag: 1.12 },
    iris: { res: 3 }, duneshand: { hp: 1.10, res: 4 }, thunderhead: { res: 3 }
  },
  boss: {
    // Avoid stretching the long Stranger fights. Keep the two halves of Fair
    // and Foul even, and preserve the Model Maker's Break window.
    pilot: { hp: 1.06, res: 3 }, harbourmaster: { hp: 1.08, def: 3, stag: 1.10 },
    whaler: { hp: 1.08, def: 3 }, brack: { hp: 1.08, stag: 1.15 },
    fair: { hp: 1.06 }, foul: { hp: 1.06 }, modeller: { hp: 1.08, res: 4 },
    lodger: { res: 3 }
  }
};
function encounterDefense(e, enc, kind, s) {
  if (!enc.kinds?.length || !(s.act > 1)) return;
  if (kind === 'fight') {
    const side = enc.kinds.length === 1 ? 'solo' : 'group';
    const tuning = RUN_DEFENSES[side][e.kind];
    if (!tuning || (s.act <= 3 && (enc.kinds.length >= 3 || (s.act === 2 && e.kind === 'tusker')))) return;
    // Match the encounter, not the object. Runs and some events copy the definition.
    const inPool = pool => actPool(s, pool).some(q => q.name === enc.name);
    return inPool('early') || inPool('late') ? tuning : undefined;
  }
  if (kind === 'boss' || kind === 'elite') {
    // Optional bosses enter as elites. Both use the same per-kind exceptions here.
    const boss = RUN_DEFENSES.boss[e.kind];
    if (boss) return boss;
    const elite = RUN_DEFENSES.elite[e.kind];
    if (elite && kind === 'elite' && actPool(s, 'elite').some(q => q.name === enc.name)) return elite;
  }
}
// Apply the same fixed encounter tuning in runs and Yard rematches. A stagger
// multiplier is specific to the encounter, e.g. the Spindle on its own.
function runEnemy(e, enc, kind, s, sc, road = false) {
  const kit = KITS[e.kind];
  if (sc) {
    e.hpMax = Math.round(kit.hp * (sc.hp || 1));
    e.stats = { str: Math.round(kit.stats.str * (sc.str || 1)) };
  }
  if (!road) lateElite(e, enc, kind, s);
  if (sc?.stag && kit.stagger) e.stagMax = Math.round((e.stagMax || kit.stagger) * sc.stag);
  const tune = encounterDefense(e, enc, kind, s);
  if (tune) {
    if (tune.hp) e.hpMax = Math.round((e.hpMax ?? kit.hp) * tune.hp);
    if (tune.stag && (e.stagMax ?? kit.stagger)) e.stagMax = Math.round((e.stagMax ?? kit.stagger) * tune.stag);
    if (tune.def || tune.res) {
      e.stats = { ...e.stats };
      for (const key of ['def', 'res']) if (tune[key]) e.stats[key] = (e.stats[key] ?? kit.stats[key] ?? 0) + tune[key];
    }
  }
  return e;
}
// The party page has 111px below the equipment header. Count actual lines
// so a long upgraded effect never runs into the next piece or the footer.
// top: how much of the page their follow-up line takes (fuWhen)
function runGearPages(gear, top = 0) {
  const pages = [[]];
  let height = 0;
  for (const p of gear) {
    const fx = gearText(GEAR[p.id], p.lv);
    const lines = uiWrapLines(fx || 'Stats only.', 314);
    const step = 17 + 10 * lines.length;
    if (height && (height + step > 111 - top || pages[pages.length - 1].length === 3)) {
      pages.push([]); height = 0;
    }
    pages[pages.length - 1].push({ p, lines, fx, y: 214 + top + height, step });
    height += step;
  }
  return pages;
}

// when this fighter follows up, in lines for their page of the party menu (js/followup-next.js), and how far they push the rest down
function runFollowLines(kind) { const L = typeof fuWhen === 'function' ? fuWhen(kind) : []; return L.length ? uiWrapLines('After ' + (L.length > 1 ? L.slice(0, -1).join('; ') + '; or ' + L[L.length - 1] : L[0]) + '.', 270) : []; }
const runFollowTop = L => (L.length ? L.length * 10 + 2 : 0);

const Run = {
  s: null,

  // A new run from a seed. gear: the pieces he sets out in ([{ id, lv }], what is worn at the Gate);
  // Camp gear changes affect only the current run.
  start(seed, gear = wornNowOf('hero')) {
    pouchReset();          // (plan 106) two of each again: what the last run found is gone
    const r = makeRng((seed * 2654435761) >>> 0), hp = heroWith(gear).hp;
    // party: who walks the road with him (v0.13.0: the mage, once she has come to town), each with health
    // carried from fight to fight like his
    // (v0.26.0) each sets out in what they wear, like him
    // (v0.38.0) everyone who has joined comes along: those chosen at the Gate start on the stage, the rest on the bench
    const order = partyOf().concat(ROSTER.filter(k => rosterOpen(k) && !partyOf().includes(k)));
    const party = order.map(kind => { const g = wornNowOf(kind), hp = fighterWith(kind, g).hp; return { kind, hp, hpMax: hp, gear: g }; });
    this.s = { seed, r, map: Bank.story.cleared1 || Bank.story.metMage ? this.makeMap(r) : this.storyMap(), story: false, at: null, path: [], hp, hpMax: hp, gold: 0, boons: [], fights: 0, n: 0, result: null, gear, party,
      pack: {}, embers: 0, home: null,     // pack: items found this run; embers; home: what came back when it ended
      seen: {}, elites: 0, before: null }; // seen, elites: what was learned of the monsters (items.js, Bank.seen); before: home as it was when the run ended
    // (v0.47.0) area 1 is three acts (js/acts.js): start on the first map of the selected area
    if (typeof actMap === 'function') {
      const s = this.s; s.act = actStart();
      s.party = s.party.filter(p => actJoined(p.kind, s.act));          // (v0.49.0) nobody walks an act before they join in it
      s.map = actMap(s); s.story = !!s.map.set;
      if (typeof actVisited === 'function') actVisited(s.act);          // (v0.51.0)
    }
    if (typeof Ember !== 'undefined') Ember.start(() => RunUI.open('map')); else RunUI.open('map');          // (v0.49.0) a word from the ember first, once it has spoken
  },

  // An act's map (act: which of its area's three)
  makeMap(r, act = 1) {
    const Z = MAP_SIZE[act] || MAP_SIZE[1], R = mapRoads(r, Z), M = { nodes: R.nodes, edges: R.edges, rows: Z.rows };
    const boss = { id: (Z.rows - 1) + ',b', row: Z.rows - 1, c: 2, type: 'boss' }, tops = Object.values(M.nodes).filter(n => n.row === Z.rows - 2);
    M.nodes[boss.id] = boss; for (const n of tops) M.edges[n.id] = [boss.id]; for (const a in M.edges) M.edges[a].sort((p, q) => M.nodes[p].c - M.nodes[q].c);
    mapKinds(M, r, act, Z);
    return M;
  },
  storyMap() { const M = mapSet(STORY_STOPS, { plain: true }); if (Bank.story.metMage) { const n = M.nodes['2,2']; n.type = 'treasure'; delete n.event; } return M; },
  // Someone joins the run, at full health, and for good (Bank.story).
  join(kind) {
    const s = this.s;
    // Keep the offer through a failed rescue. His next meeting is a different event.
    if (kind === 'duelist' && s.act === 2 && !Bank.story.metDuelist && typeof fuOpenIn === 'function' && !fuOpenIn(s)) Bank.story.simonOfferPending = true;
    if (typeof Levels !== 'undefined' && Levels.recruit) { Levels.recruit(kind); applyArts(); }
    if (!(s.party || []).some(p => p.kind === kind)) { if (typeof baseGearGive === 'function') { const st = Bank.story, k2 = 'met' + kind.charAt(0).toUpperCase() + kind.slice(1), was = st[k2]; st[k2] = true; baseGearGive(); if (!was) delete st[k2]; } const g = wornNowOf(kind), hp = fighterWith(kind, g).hp; (s.party = s.party || []).push({ kind, hp, hpMax: hp, gear: g }); }
    if (kind === 'mage') { Bank.story.metMage = true; Bank.save(); }
    else { Bank.story['met' + kind.charAt(0).toUpperCase() + kind.slice(1)] = true; Bank.save(); }          // (v0.47.0) met in their act, for good
  },
  // (2026-12-23) the elites of the late acts fell after two turns of their own, their best moves never seen: from area 2's second
  // act on they are quicker and take longer to break. Their health and strength are as they were
  // A fight of the run: enc, an encounter ({ name, kinds }); kind, the stop's kind (fight, elite, boss).
  fight(enc, kind) {
    const s = this.s;
    if (typeof hunterJoins === 'function') enc = hunterJoins(s, enc, kind);          // (v0.51.0) the hunter may drop in
    const all = (enc.solo ? [] : s.party || []).map(p => ({ kind: p.kind, hp: p.hp, hpMax: p.hpMax, stats: this.statsOf(p.kind), od: p.od || 0 }));          // (v0.62.0: od, the ultimate's gauge, carried)
    // (v0.56.0) an encounter may scale its enemies (scale: { hp, str }), for a stand-in boss tuned to the party's levels
    // (v0.77.1) an act may scale its common fights too (foeScale: area 2's later acts, whose monsters meet a stronger party)
    const sc = enc.scale || (kind === 'fight' && typeof ACTS !== 'undefined' && ACTS[s.act] && ACTS[s.act].foeScale) || null;
    const foes = placeEnemies(enc.kinds).map(e => runEnemy(e, enc, kind, s, sc));
    const def = withParty({ name: enc.name, heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y, hp: s.hp, hpMax: s.hpMax, stats: this.stats(), od: s.od || 0 }], enemies: foes },
      all.slice(0, PARTY_MAX), all.slice(PARTY_MAX));          // (v0.38.0) the first two on the stage, the rest on the bench
    if ((s.act || 1) > 1 && typeof actField === 'function') def.field = actField(s, kind);          // (v0.47.0) acts 2 and 3 have their own places
    if (enc.field && typeof FIELDS !== 'undefined' && FIELDS[enc.field]) def.field = enc.field;          // an encounter can name its own place (the Bell Wardens: the Abbey)
    if (enc.cqPicks) def.cqPicks = enc.cqPicks.slice();          // (plan 45) the three of his weapons they asked the Collector for
    if (typeof ACTS !== 'undefined' && ACTS[s.act] && ACTS[s.act].rule && !enc.calm) def.rule = ACTS[s.act].rule;          // (plan 27 step 6) the act's rule: Static on the Storm Ridge (plan 48: enc.calm, the one night there is no storm)
    def.act = typeof actNo === 'function' ? actNo(s) : s.act || 1; def.area = typeof areaOf === 'function' ? areaOf(s) : 1;          // (v0.66.0: area 2's acts count 1 to 3 again, with def.area)
    // (plan 16, monsters learn) old monsters have learned moves in later acts (js/foes/learn-moves.js)
    if (kind === 'fight') def.loneSoon = true;          // (2026-12-23, js/engine.js)
    startRunFight(this.dress(def), (s.seed * 131 + s.n * 7919) >>> 0, this.mods(), kind);
  },

  // Where the hero can go next.
  next() {
    const s = this.s;
    if (!s.at) return Object.values(s.map.nodes).filter(n => n.row === 0).sort((a, b) => a.c - b.c);          // (from the top down, as the arrows go)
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
    if (typeof Ups !== 'undefined') Object.assign(m, Ups.mods(kind));          // (plan 70) their level upgrades, on keys of their own
    return m;
  },
  dress(def) {
    // (v0.63.0) what a road event left for the next fight only (s.nextFx: by kind, or 'all'), used up here
    const N = this.s.nextFx || {}; this.s.nextFx = null;
    if (this.s.heat > 0) for (const h of def.heroes || []) if (h.kind === 'hero') h.heat = this.s.heat;          // (plan 91, Still Hot)
    for (const h of (def.heroes || []).concat(def.bench || [])) { h.mods = this.modsFor(h.kind); for (const M of [N.all, N[h.kind]]) for (const k in M || {}) modAdd(h.mods, k, M[k]); if (this.owns('kPainting') && (this.s.paintWho || []).includes(h.kind)) modAdd(h.mods, 'startFocus', 1); }
    return def;
  },
  // Fixed payouts outside the regular fight and chest rolls. Gold Tooth doubles
  // winnings, never a payment, a loss, or the player's starting purse.
  bonusGold(n) { return n > 0 && this.s && this.owns('goldTooth') ? n * 2 : n; },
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
    const pool = Object.keys(BOONS).filter(id => !BOONS[id].gone && !BOONS[id].sable && !BOONS[id].own && !BOONS[id].keep && !BOONS[id].pair && !BOONS[id].any && !!BOONS[id].party === !who && (!who || boonFor(id, who)))
      .filter(id => !BOONS[id].bench || (s.party || []).length > PARTY_MAX)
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
  // The run is over: what comes home (docs/plan/done/04, section 6). Won: the whole pack and the embers.
  // Fallen: the embers, and FALL_KEEPS items of the player's choice, picked on the last screen.
  endRun() {
    const s = this.s, won = s.result === 'won', home = s.result === 'home', all = won || home;
    pouchReset();          // (plan 106)
    // (home as it was, so the town can say what is new when he walks back in: town.js, Town.home)
    s.before = { open: { stall: townOpen('stall'), archive: townOpen('archive') }, prints: Object.assign({}, Bank.prints), relics: Bank.gear.filter(p => GEAR[p.id].relic).map(p => p.id), kinds: Object.keys(Bank.seen).filter(k => Bank.seen[k].met) };
    // what was learned comes home whether he won or fell
    // (2026-12-23) the first run home can always pay for a first weapon at the Forge (25): 22 was a common haul, and there was nothing to do in town with it
    if (!Bank.runs && s.fights > 0) s.embers = Math.max(s.embers, 30);
    Bank.elites += s.elites;
    for (const k in s.seen) { const o = Bank.know(k), e = s.seen[k]; o.met += e.met; o.felled += e.felled; Object.assign(o.drops, e.drops); }
    Bank.runs++; Bank.embers += s.embers; if (home) Bank.homes = (Bank.homes || 0) + 1;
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
    // First Road: taking the event past the shrine leaves the mixed fight for the
    // fork before camp. Its preview shows both foes. The Ogre is still a choice.
    if (s.act === 1 && s.map.set && n.id === '3,3') {
      const pair = s.map.nodes['3,1']?.enc, later = s.map.nodes['5,3'];
      if (pair && later?.type === 'fight' && !later.enc) later.enc = pair;
    }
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
      // (plan 42) a boss with its own painting before and after (area 2's last: the hollow, the hand), each once a save
      if (n.type === 'boss' && E && E.afterCut && !Bank.story['cut.' + E.afterCut]) s.bossAfterCut = E.afterCut;
      if (n.type === 'boss' && E && E.beforeCut && !Bank.story['cut.' + E.beforeCut] && typeof Cutscene !== 'undefined') {
        Bank.story['cut.' + E.beforeCut] = true; Bank.save();
        Cutscene.play(E.beforeCut, () => { App.screen = 'run'; this.fight(E, n.type); });
        return;
      }
      this.fight(E, n.type);
      return;
    }
    // (v0.63.0) a road stop: which event it is, drawn now (js/roadevents.js); none left that fit, a chest instead
    if (n.type === 'event' && n.road && typeof RoadEv !== 'undefined') { if (!n.event) n.event = roadPick(s) || 'none'; if (ROAD_EVENTS[n.event]) { card(ROAD_EVENTS[n.event].title.toUpperCase(), 'Road event'); RoadEv.begin(n.event); return; } n.type = 'treasure'; }
    if (n.type === 'moon' && ROAD_EVENTS.twonight) { RoadEv.begin('twonight'); return; }          // (plan 50) both of them, together
    // (plan 41) an event played as an animated scene, its choice taken inside it (js/scene-duelist.js): the choice's own act then
    if (n.type === 'event' && EVENTS[n.event] && EVENTS[n.event].scene && typeof ANIM_SCENES !== 'undefined' && ANIM_SCENES[EVENTS[n.event].scene]) {
      const E = EVENTS[n.event]; RunUI.event = E;
      Cutscene.playAnim(E.scene, E, i => { const c = E.choices[i == null ? E.choices.length - 1 : i]; App.screen = 'run'; RunUI.mode = 'event'; c.act(s); });
      return;
    }
    if (n.type === 'event') { const E = EVENTS[n.event], go = () => { RunUI.event = E; RunUI.open('event'); }; if (E.cut) Cutscene.play(E.cut, go); else { card(String(E.title || 'EVENT').toUpperCase(), 'Road event'); go(); } return; }
    if (n.type === 'well') { card('EMBER WELL', 'Embers rise from a stone well'); RunUI.open('well'); Sfx.play('flare', STOP_CARD.hold + 0.3); return; }          // (v0.84.0)
    if (n.type === 'smith') { card('THE SMITH', 'A forge by the road'); RunUI.smith = this.smithOffer(); RunUI.open('smith'); return; }
    if (n.type === 'rest') card('REST', 'A campfire by the road');
    else if (n.type === 'shop') card('SHOP', 'A trader on the road');
    else if (n.type === 'treasure') card('TREASURE', 'A chest by the road');
    if (n.type === 'rest') { RunUI.open('rest'); if (typeof CampTalk !== 'undefined') CampTalk.arrive(s); }          // (v0.45.0) a scene at the fire first, if one is due (js/camptalk.js)
    else if (n.type === 'shop') { RunUI.shop = this.offer(2, false).concat(this.offer(1, true)); RunUI.open('shop'); }
    else if (n.type === 'treasure') {
      // gold, one or two essences, and a choice of strong boons
      const g = Math.round((22 + Math.floor(s.r() * 8)) * (1 + this.runMod('goldMore'))), dr = makeRng((s.seed * 977 + s.n * 31) >>> 0), got = {};
      for (let i = 0, k = 1 + Math.floor(dr() * 2); i < k; i++) { const E = typeof areaOf === 'function' && areaOf(s) >= 2 ? ESSENCES.concat(['emberShard', 'stormGlass']) : ESSENCES, id = E[Math.floor(dr() * E.length)]; got[id] = (got[id] || 0) + 1; }          // (plan 27: the steppe leans to Ember Shards and Storm Glass)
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
    for (const u of foes) if (u.kind && foeKept(u.kind)) { if (!met[u.kind]) { met[u.kind] = true; know(u.kind).met++; } if (won) know(u.kind).felled++; }
    if (won && kind === 'elite') s.elites++;
    return know;
  },
  // Merge each finished battle once, before rewards or a defeat can open the run summary.
  recordBattle(stats) {
    const s = this.s;
    if (!stats || !s || s.practice) return;
    const r = s.battleReport ||= { battles: 0, party: {} };
    r.battles++;
    for (const k of ['clean', 'good', 'miss', 'wrong', 'perfect', 'dodges', 'counters', 'swaps', 'dealt', 'taken', 'crits'])
      r[k] = (r[k] || 0) + (stats[k] || 0);
    r.row = Math.max(r.row || 0, stats.row || 0);
    for (const key of ['best', 'hurt']) if (stats[key] > (r[key] || 0)) {
      r[key] = stats[key]; r[key + 'By'] = stats[key + 'By'];
    }
    for (const [kind, p] of Object.entries(stats.presses || {})) {
      const m = r.party[kind] ||= { clean: 0, good: 0, missed: 0 };
      for (const k of Object.keys(m)) m[k] += p[k];
    }
  },
  healAfterWin() {
    const s = this.s, heal = this.runMod('healAfter');
    s.hp = Math.min(s.hpMax, s.hp + heal);
    for (const p of s.party || []) p.hp = Math.min(p.hpMax, p.hp + heal);
  },
  // The spar takes the reward path for either result so Ash can learn the
  // last cut. Only the winner gets the point in the combat records.
  wonFight(F) { return F.over === 'won' && F.osp?.win !== 's'; },
  // A fight of the run is over.
  afterFight(F, kind) {
    this.recordBattle(F.stats); if (typeof upKeepHeat === 'function') upKeepHeat(F, this.s);          // (plan 91, Still Hot)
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
    const won = this.wonFight(F), know = this.note(foes, won, kind);
    if (F.over !== 'won' && typeof RoadEv !== 'undefined' && RoadEv.afterLoss(s)) return;          // (plan 21) losing to Sable ends her event, not the run
    if (F.over !== 'won') { s.result = 'lost'; this.endRun(); const over = () => RunUI.open('over'); if (typeof Ember !== 'undefined') Ember.fall(over); else over(); return; }          // (v0.49.0) the ember speaks as it carries him home
    if (won) s.fights++;
    // (someone who follows after the fight: the mage, when he drew the Duskwings off her alone)
    if (s.joinAfter) { this.join(s.joinAfter); s.joinAfter = null; }
    // what the enemies dropped (items.js): its own dice, so the rest of the run is the same however the
    // fight went
    const dr = makeRng((s.seed * 977 + s.n * 31) >>> 0);
    const D = foes.length && foes[0].kind ? dropsFor(dr, foes, kind, !(F.stats && F.stats.taken), this.have()) : { items: [], embers: 0 };
    if (typeof hkExtra === 'function' && hkExtra(F)) hkExtraDrop(D, dr);          // (2026-12-13) the Hoard Keeper: three pieces caught, one more item (js/foes/hoard-moves.js)
    this.stow(Object.fromEntries(D.items), D.embers);
    for (const [id] of D.items) if (ITEMS[id].from) know(ITEMS[id].from).drops[id] = true;
    // (2026-12-12) and under each foe of this fight that can drop it: many share another's material (a Lantern Moth drops
    // Dusk Feathers), and their own Archive pages said "Nothing yet" for ever
    for (const [id] of D.items) for (const u of foes) if (u.kind && dropChance(u.kind, id) > 0) know(u.kind).drops[id] = true;
    if (typeof BigFind !== 'undefined') BigFind.note(D.items, foes, kind);
    const bottles = pouchDrops(makeRng((s.seed * 613 + s.n * 17) >>> 0), kind); Bank.save();          // (v0.48.0) for the Item command
    if (kind === 'boss' && (s.act || 1) % 3 === 0) {
      s.result = 'won'; this.endRun();
      const cut = s.bossAfterCut; s.bossAfterCut = null;
      if (cut && typeof Cutscene !== 'undefined') {
        Bank.story['cut.' + cut] = true; Bank.save();
        if (typeof RunSave !== 'undefined') RunSave.playEnding(cut);
        else Cutscene.play(cut, () => RunUI.open('over'));
        return;
      }
      RunUI.open('over'); return;
    }          // (v0.47.0) only act 3's boss clears the area
    this.healAfterWin();
    const big = kind === 'elite' || kind === 'boss';
    const amb = !big && s.at && this.node(s.at) && this.node(s.at).ambush;          // (v0.84.0) an Unknown stop's ambush pays half again
    const g = Math.round((big ? 30 + Math.floor(s.r() * 9) : 10 + Math.floor(s.r() * 7)) * (1 + this.runMod('goldMore')) * (amb ? 1.5 : 1)) + this.bonusGold(typeof keepPurse === 'function' ? keepPurse(F) : typeof hkPurse === 'function' ? hkPurse(F) : 0);          // (2026-12-13) the treasure they caught from the Hoard Keeper, less what it took
    s.gold = Math.max(0, s.gold + g);
    RunUI.reward = { xp: Levels.lastXp, gold: g, boons: this.pick(big), title: kind === 'boss' ? (actNo(s) === 3 ? 'AREA ' + (typeof areaOf === 'function' ? areaOf(s) : 1) + ' CLEARED' : 'ACT ' + actNo(s) + ' CLEARED') : kind === 'elite' ? 'ELITE DEFEATED' : amb ? 'AMBUSH BEATEN' : 'VICTORY', stats: RunUI.stats, drops: D.items, embers: D.embers, bottles };
    if ((kind === 'fight' || kind === 'elite') && typeof fuSimonOffer === 'function' && mine.some(u => u.kind === 'duelist')) fuSimonOffer(s, RunUI.reward);
    // (2026-12-10) beating the Ember Smith gives his keepsake, Tempered, once a run
    // (2026-12-13) and so does every other elite of area 2, its own (js/keeps-ash.js)
    { const kp = kind === 'elite' && typeof keepOf === 'function' ? keepOf(foes) : null; if (kp && BOONS[kp] && !this.owns(kp)) { this.gain(kp); RunUI.reward.keep = kp; } }
    if (kind === 'boss' && (s.act || 1) === 1 && typeof Stranger !== 'undefined') Stranger.after(s, RunUI.reward);
    if (kind === 'boss' && typeof act2BossDown === 'function') act2BossDown(s);          // (v0.51.0) the stranger takes the cold sword, once          // (v0.50.0) the kind stranger, once
    // Carry a non-final boss's aftermath into the ordinary reward sequence.
    // Consume the pending cut here so it can't surface at a later area's boss.
    if (kind === 'boss' && s.bossAfterCut) {
      const id = s.bossAfterCut;
      s.bossAfterCut = null;
      if (!Bank.story['cut.' + id]) {
        s.afterCut = id;
        Bank.story['cut.' + id] = true;
      }
    }
    if (kind === 'boss') actCleared(s);          // (v0.47.0) on to the camp between acts, then the next act
    // (v0.19.0) a cutscene after the fight (the shrine: the two of them, after), then the reward
    if (typeof RoadEv !== 'undefined' && RoadEv.afterFight(s)) return;          // (v0.63.0) a road event's fight: its after-talk, then the spoils
    const reward = () => { RunUI.open('reward'); Sfx.play('coin'); };
    if (s.afterCut) {
      const id = s.afterCut; s.afterCut = null;
      if (kind === 'boss' && typeof RunSave !== 'undefined') RunSave.bossAfter(id, RunUI.reward);
      Cutscene.play(id, reward);
    } else reward();
  },
};

// ---------------------------------------------------------------- the screens between fights

const boonPrice = id => Math.round(PRICE[boonOf(id).tier] * (1 - Run.runMod('priceOff')));
const PRICE = { 1: 35, 2: 60 }, POUCH_PRICE = 30, MEND = { hp: 130, gold: 20 }, REST_HEAL = 0.35, PARTY_UP = 0.1;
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
// Everyone on the run with their health and identity, hero first.
const runParty = s => [s, ...(s.party || [])].map(p => {
  const kind = p === s ? 'hero' : p.kind;
  return { kind, name: KITS[kind].name, hp: p.hp, hpMax: p.hpMax, set: v => { p.hp = v; }, grow: n => { p.hpMax += n; p.hp = Math.min(p.hpMax, p.hp + n); } };
});

const RunUI = {
  mode: null, sel: 0, reward: null, shop: null, msg: null, t0: 0,

  open(mode) {
    uiClearTargets();
    // (v0.85.0) out of a fight (or its level-up) the fight settles into this screen, whose entrance waits for it to show
    // through; from anywhere else the doors close and open as before
    if (App.screen === 'cutscene' || (typeof Cutscene !== 'undefined' && Cutscene.leaving)) {
      // A scene has its own closing fade. Bring the loot or camp in with
      // that fade instead of closing the doors on an already dark frame.
      this.visit = (this.visit || 0) + 1;
      if (!UIA.wipeCard || UIA.now() >= uiWipeOpensAt()) uiSettleStart(STORY_FADE);
    } else if (App.screen !== 'run') {
      this.visit = (this.visit || 0) + 1;
      if (App.screen === 'fight' && uiSettleStart()) { const t = UIA.now() + SETTLE.dim; UIA.v['run.screen'] = (this.n || 0) + 1; UIA.t['run.screen'] = t; UIA.v['run.side'] = this.visit; UIA.t['run.side'] = t; }
      else uiWipeStart();
    } else if (mode !== this.mode && !UIA.setSnap && !(UIA.wipeCard && UIA.now() < uiWipeOpensAt())) uiSettleStart(FADE);          // (v0.85.0) one run screen to another: a quick fade (v0.86.1: not behind a stop's card)
    // (v0.47.0) after an act's boss, the way on goes through the camp between acts
    const rs = typeof Run !== 'undefined' && Run.s;
    if (mode === 'map' && rs && rs.campNext) { rs.campNext = false; rs.actCamp = true; mode = 'rest'; }
    // A trip into the menu shouldn't change which branch Space would take.
    if (mode === 'pack' && this.mode === 'map') this.mapChoice = Run.next()[this.sel];
    const returning = mode === 'map' && this.mode === 'pack' && this.mapChoice;
    this.whoHover = false; this.whoT = null; this.tipItem = this.tipBoon = null;
    this.itemHits0 = []; this.itemHits = [];
    this.mode = mode; this.sel = 0; this.msg = null; this.t0 = App.wall; this.n = (this.n || 0) + 1;
    if (UIA.wipeCard && UIA.now() < uiWipeOpensAt()) { UIA.v['run.screen'] = this.n; UIA.t['run.screen'] = uiWipeOpensAt() - 0.05; }          // (v0.86.1) dealt in as the doors part
    if (mode === 'rest' && rs && rs.actCamp && typeof CampTalk !== 'undefined') CampTalk.arrive(rs);
    App.screen = 'run';
    if (mode === 'reward' || mode === 'over') this.fullLoot = false;
    // The card can be looked up even if the player picks quickly or uses Continue.
    // The combat conversation waits for a usable trigger.
    if (mode === 'reward' && typeof glossSeen === 'function' && !glossSeen('followUp') &&
        this.reward?.boons?.some(e => boonOf(e).follow)) glossMet('followUp');
    if (mode === 'pack') { this.page = null; this.fromPortrait = false; this.mPrev = -1; this.mSelT = undefined; }
    if (mode === 'map') {
      this.lookY = null; this.offNode = false;
      const nx = Run.next(), previous = nx.indexOf(returning);
      this.sel = previous >= 0 ? previous : Math.max(0, nx.findIndex(n => n.type === 'fight'));
      this.mapChoice = null;
    }
  },

  // the choices on the current screen: { label, sub, ok, act }
  rows() {
    const s = Run.s;
    if (this.mode === 'reward') {
      // Save the extra pick as data. Rebuild this action on Continue, even if
      // the player was choosing a recipient for a general boon or Blueprint.
      const R = this.reward;
      R.taken ||= (e, offered) => {
        Run.gain(e);
        if (R.again) {
          R.again = false;
          if (R.ltSeam) s.seamUsed = true;
          // A general card changes from @any to the recipient's name on use.
          R.boons = R.boons.filter(id => offered ? id !== offered : boonWho(id) !== 'any');
          if (R.boons.length) return this.open('reward');
        }
        this.open('map');
      };
      if (R.whoFor || R.copyFor) return anyRows(this);
    }
    if (this.mode === 'reward') return this.reward.boons.map(id => ({ boon: id, act: () => { if (boonWho(id) === 'any') { this.reward.whoFor = boonId(id); this.sel = Math.max(0, anyRows(this).findIndex(r => r.ok)); Sfx.play('ui'); return; } this.reward.taken(id, id); } }))
      // (polish, 2026-12-23) asked first: one press on the wrong row used to lose the boon
      .concat([{ label: 'Take nothing', act: () => {
        const go = () => this.open('map');
        if (this.reward.boons.length && !this.reward.sure && App.live && !App.auto) {
          Confirm.ask(this.reward.boons.length > 1 ? 'Skip these boons? This cannot be undone.' : 'Skip this boon? This cannot be undone.', go);
        } else go();
      } }]);
    if (this.mode === 'shop') return this.shop.map(id => ({ boon: id, price: boonPrice(id), ok: Run.owns(id) < boonMaxOf(id),
      act: () => { const p = boonPrice(id); if (s.gold < p) return this.no('Not enough gold'); s.gold -= p; Run.gain(id); Sfx.play('buy'); this.shop = this.shop.filter(b => b !== id); this.sel = clamp(this.sel, 0, Math.max(0, this.shop.length - 1)); this.msg = { text: 'Bought ' + boonNameOf(id, Run.owns(id)), t0: App.wall }; } }))
      .concat([{ label: `Heal ${MEND.hp} HP` + ((s.party || []).length ? ' each' : ''), price: MEND.gold, act: () => { const P = runParty(s); if (s.gold < MEND.gold) return this.no('Not enough gold'); if (P.every(p => p.hp >= p.hpMax)) return this.no('Already at full HP'); s.gold -= MEND.gold; for (const p of P) p.set(Math.min(p.hpMax, p.hp + MEND.hp)); Sfx.play('buy'); } }])
        // (plan 27) from the steppe on the ash trader also sells items: (plan 106) one more of it in every fight of this run
        .concat(typeof areaOf === 'function' && areaOf(s) >= 2 ? ['potion', 'clear', actNo(s) === 2 ? 'pin' : 'rain'].map(id => ({ label: '+1 ' + POUCH[id].name + ' each fight', sub: POUCH[id].hint, price: (typeof shopPrice === 'function' ? shopPrice(POUCH_PRICE) : POUCH_PRICE), act: () => { const pr = typeof shopPrice === 'function' ? shopPrice(POUCH_PRICE) : POUCH_PRICE; if (s.gold < pr) return this.no('Not enough gold'); if ((Bank.pouch[id] || 0) >= pouchMax()) return this.no('Limit reached: ' + pouchMax() + ' of each item'); s.gold -= pr; Bank.pouch[id] = (Bank.pouch[id] || 0) + 1; Bank.save(); Sfx.play('buy'); } })) : [])
        .concat([{ label: 'Leave', act: () => this.open('map') }]);
    // (v0.84.0) the Ember Well: one of its gifts, then on
    if (this.mode === 'well') {
      const out = [], P = runParty(s), em = WELL_EMBERS[actNo(s)] || 30, then = (text, fx) => { const go = () => { this.open('map'); this.msg = { text, t0: App.wall }; }; if (typeof StopFX === 'undefined' || !StopFX.start(fx, go)) { go(); Sfx.play('flare'); } };          // (2026-12-23: seen before the map comes back, js/stopfx.js)
      for (const k of Run.field()) {
        const o = k === 'hero' ? s : s.party.find(p => p.kind === k);
        if (o && KITS[k].ult && (o.od || 0) < OD_MAX) out.push({ label: `Fill ${KITS[k].name}'s ultimate ring`, sub: `Now at ${Math.floor(o.od || 0)}%. It starts the next fight full`, act: () => { const from = (o.od || 0) / OD_MAX; o.od = OD_MAX; then(KITS[k].name + "'s ultimate is ready", { kind: 'ring', who: k, from }); } });
      }
      out.push({ label: `Drink: everyone heals ${Math.round(WELL_HEAL * 100)}% of max HP`, heal: WELL_HEAL, act: () => { for (const p of P) p.set(Math.min(p.hpMax, p.hp + Math.round(p.hpMax * WELL_HEAL))); then('Everyone heals', { kind: 'heal', text: 'EVERYONE HEALS' }); } });
      out.push({ label: `Draw embers: +${em}`, sub: 'Embers for the Forge, kept even if the run is lost', act: () => { s.embers += em; then('+' + em + ' embers', { kind: 'embers', text: '+' + em + ' EMBERS' }); } });
      return out.concat([{ label: 'Leave', act: () => this.open('map') }]);
    }
    // (v0.84.0) the Smith: temper worn pieces for gold, for this run only; or a free edge for the next fight
    if (this.mode === 'smith') {
      const out = (this.smith || []).map(o => { const G = GEAR[o.p.id], cost = smithCost(o.p); return {
        label: `Temper ${KITS[o.kind].name}'s ${G.name} to +${o.p.lv + 1}`, price: cost,
        act: () => { if (s.gold < cost) return this.no('Not enough gold'); s.gold -= cost; Run.temper(o.kind, o.p); this.smith = this.smith.filter(q => q !== o); this.sel = 0; if (typeof ForgeShow === 'undefined' || !ForgeShow.start({ id: o.p.id, lv: o.p.lv, temper: true })) Sfx.play('temper'); this.msg = { text: G.name + ' is now +' + o.p.lv, t0: App.wall }; } }; });
      if (!this.smithEdge) out.push({ label: "Sharpen everyone's weapons", sub: 'Free. Skills and ultimates deal 15% more in the next fight', act: () => { this.smithEdge = true; RE.next(s, 'all', { skillMul: 1.15 }); this.sel = 0; if (typeof StopFX === 'undefined' || !StopFX.start({ kind: 'whet', L: Run.field().map(k => ((k === 'hero' ? s.gear : (s.party.find(p => p.kind === k) || {}).gear) || []).map(p => p.id).find(id => GEAR[id] && GEAR[id].slot === 'weapon')).filter(Boolean) })) Sfx.play('brace'); this.msg = { text: 'Weapons sharpened for the next fight', t0: App.wall }; } });
      return out.concat([{ label: 'Leave', act: () => { this.smithEdge = false; this.open('map'); } }]);
    }
    const prep = [{ label: 'Gear', act: () => CampSkills.open(true) }];
    if (this.mode === 'rest' && (s.party || []).length > PARTY_MAX) prep.unshift({ label: 'Lineup', act: () => CampLineup.open() });
    if (this.mode === 'rest' && s.actCamp) {
      // (v0.47.0) the camp between acts: a night's sleep heals everyone in full
      const talk = typeof CampTalk !== 'undefined' && CampTalk.canTalk(s) ? [{ label: 'Talk', sub: 'Talk to the party', act: () => CampTalk.talk() }] : [], arts = runArtsChoice(s) ? [{ label: 'Skills', act: () => CampSkills.open() }] : [];
      return [{ label: 'Sleep: everyone heals in full', heal: 1, sub: 'Next: Act ' + actNo(s) + ', ' + actOf(s).name, act: () => RestScene.start('sleep', 1, () => { s.actCamp = false; }) }].concat(prep, arts, talk);          // (2026-12-15: Sleep and Rest are played at the fire, js/restscene.js)
    }
    if (this.mode === 'rest') {
      const rk = typeof restShare === 'function' ? restShare(s, REST_HEAL + (s.restMore || 0)) : REST_HEAL + (s.restMore || 0);          // (plan 37: Burning Pact, nothing)
      const heal = Math.round(s.hpMax * rk), party = (s.party || []).length;
      // The last conversation of the night follows Talk and any preparation.
      // Rest still plays its own settle animation. Training resolves before the story.
      const nightfall = next => Run.lastCamp ? Run.lastCamp(next) : next();
      return [{ label: party ? `Rest: everyone heals ${Math.round(rk * 100)}% of max HP` : `Rest: heal ${heal} HP`, heal: rk, act: () => nightfall(() => RestScene.start('rest', rk)) },          // (2026-12-15: played at the fire, js/restscene.js)
        { label: 'Train: learn a boon', sub: 'One random boon', act: () => { const o = Run.offer(1, false), learn = () => { let got = null; if (o.length) { Run.gain(o[0]); got = { text: 'Learned ' + boonNameOf(o[0], Run.owns(o[0])) + (boonWho(o[0]) ? ' (' + KITS[boonWho(o[0])].name + ')' : ' (party)'), t0: App.wall }; } nightfall(() => { this.open('map'); this.msg = got && { ...got, t0: App.wall }; }); };
          if (!(o.length && typeof TrainReel !== 'undefined' && TrainReel.start(o[0], () => { BoonFly.at = { x: 195, y: 222, w: 400, h: 44 }; learn(); BoonFly.at = null; }))) learn(); } }]
        // (2026-12-13) the skills each fighter carries, free as well
        .concat(prep)
        .concat(runArtsChoice(s) ? [{ label: 'Skills', act: () => CampSkills.open() }] : [])
        // (v0.45.0) a word from everyone at the fire: free, and the rest goes on after it
        .concat(typeof CampTalk !== 'undefined' && CampTalk.canTalk(s) ? [{ label: 'Talk', sub: 'Talk to the party', act: () => CampTalk.talk() }] : [])
        .concat([{ label: 'Go home', sub: 'End the run here and keep everything in the pack', act: () => this.askHome() }]);          // (v0.60.0)
    }
    if (this.mode === 'over') {
      // The whole list is eligible. Page the view, never the choices.
      if (s.home?.pick > 0) return itemList(s.pack).map(([item, n]) => ({ item, n, small: true, keep: true, act: () => {
        Run.carryHome(item); this.sel = 0; this.t0 = App.wall;
        if (!s.home.pick) this.n = (this.n || 0) + 1;
      } }));
      if (this.fullLoot) return RunEnd.items().map(([item, n]) => ({ item, n, act: () => this.key('Tab') }));
      return [{ label: 'Return to town', act: () => Town.home() }];
    }
    if (this.mode === 'pack') return [{ label: 'Back to the map', act: () => this.open('map') }];
    if (this.mode === 'event' && this.event.road) return RoadEv.rows();
    if (this.mode === 'event') return this.event.choices.map(c => ({ label: c.label, sub: c.sub, art: c.art, cost: c.cost, tall: true, act: () => c.act(s) }));
    return [];
  },
  // (v0.86.1) the user: stops should say "choose and continue on", so it's clear how many you may pick. One short line
  // over the choices on each screen with a limit
  rule() {
    const s = Run.s, m = this.mode;
    if (m === 'reward' && this.reward.copyFor) return 'Choose a boon to copy for ' + KITS[this.reward.copyFor].name;
    if (m === 'reward' && this.reward.whoFor) return 'Pick who gets ' + BOONS[this.reward.whoFor].name + '. Each fighter can hold it once';
    if (m === 'reward') {
      if (!this.reward.boons.length) return 'Continue to the map';
      if (this.reward.again) return 'Choose the first of 2 boons';
      if (this.reward.backTo === 'shop') return 'Choose a boon to return to the shop';
      if (this.reward.duelHeal > 0) return 'Recovered ' + this.reward.duelHeal + ' HP. Pick one boon or skip';
      if (!this.reward.plain && s.story && s.act === 1 && s.fights === 1 && !Bank.seen.tusker?.felled) return 'Pick one boon or skip. Boons and gold last for this run';
      return this.reward.plain ? 'Pick one boon or skip' : 'Loot collected. Pick one boon or skip';
    }
    if (m === 'rest') return s.actCamp ? 'Gear and skill changes are free. Sleep to start the next act' : 'Gear and skill changes are free. Rest or train to leave camp';
    if (m === 'well') return 'Choose one gift, then return to the map';
    if (m === 'shop') return 'No purchase limit. Leaving closes this shop';
    if (m === 'smith') return this.smithEdge ? 'Weapons sharpened for the next fight' : 'Temper for gold or sharpen once for free';
    return null;
  },
  // Name what Space will actually do, including choices that spend gold or end a stop.
  // Mirror the checks on the actions. Never run an action just to preview it.
  choiceIssue(row) {
    if (!row) return '';
    if (row.lockedReason) return row.lockedReason;
    if (row.ok === false && row.sub) return row.sub;
    const price = row.cost || row.price || (row.held && this.reward?.svc?.price);
    return price > Run.s.gold ? 'Need ' + (price - Run.s.gold) + ' more gold' : '';
  },
  choiceVerb(row) {
    if (!row) return 'open';
    if (row.back || /^Back\b/.test(row.label || '')) return 'back';
    if (row.label === 'Leave') return 'leave';
    if (this.mode === 'reward' && row.label === 'Take nothing') return this.reward.boons.length ? 'skip' : 'continue';
    if (row.service) return 'choose';
    if (row.price) return this.mode === 'smith' ? 'temper' : 'buy';
    if (this.mode === 'smith') return 'sharpen';
    if (this.mode === 'reward') {
      const R = this.reward;
      if (R.svc) return R.svc.who === undefined ? 'choose' : R.svc.kind;
      if (R.whoFor) return 'give';
      if (R.copyFor) return 'copy';
      if (row.boon && boonWho(row.boon) === 'any') return 'choose fighter';
    }
    return row.keep ? 'keep' : this.mode === 'event' ? 'choose' : 'take';
  },
  askHome() { Sfx.play('ui'); Confirm.ask('Go home? The run ends, and everything in the pack is kept.', () => Run.goHome()); },
  no(text) { this.msg = { text, t0: App.wall }; this.denyT = UIA.now(); Sfx.play('deny'); },

  // (v0.83.0) whose stats the side panel shows (and whose gear the pack shows): the hero, then the party in order.
  // Q and E step through them, as do the mouse over a name
  who: 0,
  fighters() { return ['hero'].concat((Run.s.party || []).map(p => p.kind)); },
  whoKind() { const F = this.fighters(); return F[clamp(this.who, 0, F.length - 1)]; },
  stepWho(d) { const n = this.fighters().length; if (n < 2) return false; this.equipPage = 0; this.who = (clamp(this.who, 0, n - 1) + d + n) % n; Sfx.play('uiMove'); return true; },
  key(code) {
    if (this.mode === 'rest' && typeof CampTalk !== 'undefined' && CampTalk.on) return CampTalk.key(code);          // (v0.45.0) talk at the fire
    if (this.mode === 'event' && this.event.road && RoadEv.busy()) return RoadEv.key(code);          // (v0.63.0) a road event's talk
    if (this.mode === 'pack' && (this.page === 'pack' || this.page === 'boons')) return this.menuKey(code);
    if (this.mode === 'reward' && RewardLoot.available(this) && RewardLoot.key(this, code)) return true;
    if (code === 'KeyQ' || code === 'KeyE') { this.whoT = UIA.now(); return this.stepWho(code === 'KeyE' ? 1 : -1); }
    if (this.mode === 'reward' && (DODGE_KEYS.has(code) || code === 'Backspace')) { const b = this.rows().find(r => /^Back\b/.test(r.label || '')); if (b) { b.act(); return true; } }          // (polish) who gets it, which to remove: Shift steps back, as everywhere
    if (this.mode === 'pack') return this.menuKey(code);          // (plan 40) the run's menu
    if (this.mode === 'map') {
      this.offNode = false; this.whoT = null; this.whoHover = false; // Route input restores the stop card.
      if (this.travel) { if (ACT_KEYS.has(code)) this.arrive(); return true; }          // (v0.84.0) a press hurries the walk
      if (code === 'PageUp' || code === 'PageDown') { this.scrollBy(code === 'PageUp' ? -110 : 110); return true; }
      if (code === 'Home' || code === 'End') { if (this.canLook()) this.lookY = code === 'Home' ? 0 : mapScroll(Run.s.map); return true; }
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
    const rows = this.rows();
    if (!rows.length) return false;
    if (code === 'ArrowUp' || code === 'KeyW' || code === 'ArrowLeft' || code === 'KeyA') { this.sel = (this.sel + rows.length - 1) % rows.length; Sfx.play('uiMove'); }
    else if (code === 'ArrowDown' || code === 'KeyS' || code === 'ArrowRight' || code === 'KeyD') { this.sel = (this.sel + 1) % rows.length; Sfx.play('uiMove'); }
    else if (ACT_KEYS.has(code)) {
      if (App.wall - this.t0 < 0.3) return true;
      const row = rows[clamp(this.sel, 0, rows.length - 1)];
      if (!this.choiceIssue(row)) Sfx.play('ui');
      row.act();
    }
    else return false;
    return true;
  },
  // (v0.56.0) the mouse: the cursor lights a stop or a row, a click takes it at once; a right click steps back
  // (plan 40) the stops are found where they are drawn: the road runs left to right and scrolls sideways
  stopScreen(n) { const p = this.nodeXY(n); return { x: MAPV.x + p.x - Math.round(this.camY || 0), y: p.y }; },
  nodeAt(x, y) {
    if (x < MAPV.x || x > MAPV.x + MAPV.w || y < MAPV.y || y > MAPV.y + MAPV.h) return -1;
    const nx = Run.next();
    // Match the slanted tiles in runStopTile, including the larger boss icon.
    // Where the padding meets, prefer the nearer stop.
    let best = -1, bd = Infinity;
    nx.forEach((n, i) => {
      const p = this.stopScreen(n), boss = n.type === 'boss', dy = y - p.y;
      const half = (boss ? 26 : 14) + (i === this.sel ? 4 : 1);
      const dx = x - p.x + dy * (boss ? 8 : 5) / (2 * half);
      if (Math.abs(dx) > half + 3 || Math.abs(dy) > half + 3) return;
      const d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = i; }
    });
    return best;
  },
  hover(x, y) {
    if (this.mode === 'pack' && this.page === 'boons') return this.pointBoon(x, y);
    if (this.mode === 'rest' && typeof CampTalk !== 'undefined' && CampTalk.on) { if (CampTalk.hover) CampTalk.hover(x, y); return; }          // (v0.67.0: a bond talk's choice)
    if (this.mode === 'event' && this.event.road && RoadEv.phase === 'scene') { RoadEv.scene().hover(x, y); return; }          // (v0.65.0)
    const ic = (this.icons || []).find(q => x >= q.x && x < q.x + 22 && y >= q.y && y < q.y + 22); this.tipBoon = ic ? ic.id : null;          // (v0.58.0) a boon's note
    // (2026-12-15, the user: "hovering over items should show their description in a tooltip")
    const it = (this.itemHits0 || []).find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h); this.tipItem = it ? { id: it.id, x: it.x, y: it.y + it.h } : null;
    if (this.mode === 'reward' && this.fullLoot && RewardLoot.available(this)) {
      const i = it ? this.reward.drops.findIndex(([id]) => id === it.id) : -1;
      if (i >= 0) RewardLoot.pick(i);
      return;
    }
    const wr = (this.whoRows || []).find(r => x >= r.x0 && x < r.x1 && y >= r.y0 && y < r.y1);          // (v0.83.0) a name: their stats
    if (wr && wr.i !== this.who) { this.who = wr.i; Sfx.play('uiMove'); }
    this.whoHover = !!wr;
    if (this.mode === 'pack') return;          // (plan 40: the menu marks its own rows)
    const i = this.mode === 'map' ? this.nodeAt(x, y) : this.rows().length ? this.layout().rowAt(x, y) : -1;
    if (i >= 0 && i !== this.sel) { this.sel = i; Sfx.play('uiMove'); }
    // (2026-12-15, the user: "if you move your cursor off a node it should make the node info on the right not show")
    if (this.mode === 'map') { this.offNode = i < 0; if (i >= 0) this.whoT = null; }
  },
  click(x, y, button) {
    if (this.mode === 'rest' && typeof CampTalk !== 'undefined' && CampTalk.on) { if (CampTalk.click && CampTalk.click(x, y, button)) return; CampTalk.key(button === 2 ? 'ShiftLeft' : 'Space'); return; }
    if (this.mode === 'event' && this.event.road && RoadEv.phase === 'scene') { RoadEv.scene().click(x, y, button); return; }          // (v0.65.0) the crossroads
    if (this.mode === 'event' && this.event.road && RoadEv.busy()) { RoadEv.key(button === 2 ? 'ShiftLeft' : 'Space'); return; }
    if (button === 2) { if (this.mode === 'pack' || this.mode === 'reward') this.key('ShiftLeft'); return; }          // (a right click goes back)
    if (this.mode === 'pack' && this.page === 'boons') return this.pointBoon(x, y);
    if (this.mode === 'reward' && RewardLoot.available(this)) {
      const item = (this.itemHits0 || []).find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h);
      if (item && !this.fullLoot) { RewardLoot.toggle(this, item.id); return; }
      if (this.fullLoot) { if (item) this.hover(x, y); else if (x > 172) RewardLoot.toggle(this); return; }
    }
    if (this.mode === 'pack') return;
    if (this.mode === 'map') {
      if (this.travel) { this.arrive(); return; }
      const i = this.nodeAt(x, y);
      if (i >= 0) { this.sel = i; this.lookY = null; this.go(Run.next()[i]); }
      return;
    }
    const L = this.layout(), i = L.rowAt(x, y);
    if (i >= 0) { this.sel = i; this.key('Space'); }
  },

  // ---- drawing (plan 40: the new interface, docs/ui-kit.md; the shared pieces are in js/ui2-run.js)
  // where a stop sits on the road's sheet: by its row from the left, by its column up and down (v0.84.0: a longer act's
  // sheet is wider than the window, and scrolls by camY, which now runs sideways)
  // (2026-12-15) and a pixel or two off the grid, each its own way: places along a road, but neat (the user: "maintain neatness too")
  nodeXY(n) {
    if (!n) return { x: MAP_X0, y: MAP_CY };
    if (n.type === 'boss') return { x: MAP_X0 + mapRows(Run.s.map) * mapCol(Run.s.map) + MAP_BOSS_W, y: MAP_CY };
    const q = n.gate || n.type === 'moon' ? 0 : 1, sd = Run.s.seed + (Run.s.act || 1) * 17, jx = Math.round((hash2(n.row * 7 + 1, n.c * 13, sd) - 0.5) * 4) * q, jy = Math.round((hash2(n.row * 11, n.c * 5 + 3, sd) - 0.5) * 5) * q;
    return { x: MAP_X0 + (n.row + 1) * mapCol(Run.s.map) + jx, y: Math.round(MAP_CY + (n.c - this.mapMid()) * this.mapGap()) + jy };
  },
  // the columns' spread up and down, fitted to the window (a wide act's roads have more of them)
  mapSpan() { const M = Run.s.map; if (this.spanM === M) return this.span; let lo = 1e9, hi = -1e9; for (const n of Object.values(M.nodes)) if (n.type !== 'boss' && n.c != null) { lo = Math.min(lo, n.c); hi = Math.max(hi, n.c); } this.spanM = M; return (this.span = lo > hi ? [1.5, 1.5] : [lo, hi]); },
  mapMid() { const S = this.mapSpan(); return (S[0] + S[1]) / 2; },
  mapGap() { const S = this.mapSpan(); return Math.min(MAP_GAP, 166 / Math.max(1, S[1] - S[0])); },
  camY: 0, camKey: null, lookY: null,
  // (v0.84.0) The user: "add scrolling to view the whole map if the player wants": the wheel, Page Up and Page Down
  // look over it, Home shows the start and End the boss; choosing (arrows, a stop) brings the view back
  canLook() { return !!(Run.s && Run.s.map && mapScroll(Run.s.map) > 0 && !this.travel && !(typeof ActArrive !== 'undefined' && ActArrive.on)); },
  scrollBy(d) { if (!this.canLook()) return; this.lookY = clamp((this.lookY != null ? this.lookY : this.camY) + d, 0, mapScroll(Run.s.map)); },
  // (v0.84.0) choosing a stop: the hero walks the road to it first (an Unknown turns over on the way), then in
  go(n) {
    // A double-tap on the last reward must not also commit to a route.
    if (this.travel || (App.live && App.wall - this.t0 < 0.16)) return;
    this.lookY = null; this.camHold = 0;
    const flip = n.type === 'unknown', walk = uiMotion() ? 0.45 : 0;
    if (flip) Run.reveal(n);
    this.travel = { n, from: Run.s.at, t0: App.wall, walk, flip: flip && !!walk,
      end: walk ? walk + (flip ? 0.65 : 0.06) : flip ? 0.3 : 0 };
    Sfx.play(flip ? 'flare' : 'ui');
  },
  arrive() { const T = this.travel; if (!T) return; this.travel = null; Run.enter(T.n); },
  // (v0.84.0) how far along the road the walk is, eased (0 to 1)
  walkK() { const T = this.travel; if (!T) return 0; if (!T.walk) return 1; const x = clamp((App.wall - T.t0) / T.walk, 0, 1); return x * x * (3 - 2 * x); },
  // what a stop shows itself as: an Unknown keeps its mark until it is turned over on the way to it
  shownType(n) { const s = Run.s, T = this.travel; return n.was && !n.shown && !s.path.includes(n.id) && !(T && T.n === n) ? n.was : (typeof secLook === 'function' ? secLook(n, n.type) : n.type); },          // (2026-12-15: an optional boss fought before has its own icon, js/secretbosses.js)
  // who may be met at a stop (the act's foes for its kind; an elite not met yet on this run; a set fight exactly)
  mayMeet(n) {
    const s = Run.s, P = t => (typeof actPool === 'function' ? actPool(s, t) : ENCOUNTERS[t]);
    let pool = n.enc ? [n.enc] : n.type === 'fight' ? (n.row <= Math.floor((mapRows(s.map) - 2) / 3) ? P('early') : P('late')) : P(n.type);
    if (!n.enc && n.type === 'elite') { const fresh = (pool || []).filter(e => !(s.elitesMet || []).includes(e.name)); if (fresh.length) pool = fresh; }
    const out = [];
    for (const e of pool || []) for (const k of e.kinds || []) if (!out.includes(k) && KITS[k]) out.push(k);
    return out;
  },

  draw(t) {
    if (this.mode === 'rest' && typeof CampTalk !== 'undefined' && CampTalk.on) { if (CampTalk.kind === 'talk') CampTalk.drawTalk(); return; }
    if (this.mode === 'event' && this.event && this.event.road && RoadEv.phase === 'scene') return;          // (v0.65.0) the crossroads draws its own          // (v0.45.0) only the talk, over the fire
    this.icons = []; this.whoRows = [];
    if (this.mode === 'event' && this.event?.road) RoadEv.reactionTick();
    if (this.mode === 'event' && this.event?.road && RoadEv.inSkit()) {
      this.itemHits = [];
      RoadEv.draw(1);
      return;
    }
    if (this.mode === 'map') this.drawMap(t);
    else if (this.mode === 'pack') this.drawMenu(t);
    else this.drawChoices(t);
    if (this.tipBoon && Run.s.boons.includes(this.tipBoon)) { const m = App.mouse || [-9, -9], ic = this.icons.find(q => q.id === this.tipBoon && m[0] >= q.x && m[0] < q.x + 23 && m[1] >= q.y && m[1] < q.y + 23) || this.icons.find(q => q.id === this.tipBoon); if (ic) r2BoonTip(this.tipBoon, ic.x + 26, ic.y); }
    if (this.tipItem && this.mode !== 'reward' && (this.itemHits || []).some(q => q.id === this.tipItem.id)) r2ItemTip(this.tipItem.id, this.tipItem.x, this.tipItem.y + 2);
    r2NotesDraw();
    this.itemHits0 = this.itemHits || []; this.itemHits = [];          // (drawn again next frame; the cursor reads the last frame's)
  },
  // (polish) an elite's keepsake: its picture drops in on its name, and what it does beside it
  keepLine(id, cx, q, lines, width) {
    if (q < 0) return; const B = boonOf(id), nm = 'KEEPSAKE: ' + B.name.toUpperCase(), g = UI.g, k = uiEase(q, 0.18), w = uiTextW(nm) + uiTextW(B.text) + 36, x = Math.round(cx - (lines.length ? width - 12 : w) / 2), y = 86 - Math.round((1 - k) * 14);
    if (q < 0.4) { g.save(); g.globalAlpha *= 0.6 * (1 - q / 0.4); g.fillStyle = '#ffd27a'; g.fillRect(x - 3, y - 3, 28, 28); g.restore(); }
    boonIconDraw(id, x, y, { on: q < 0.25 }); uiText(nm, x + 28, 96, { color: HOT[2], edge: 'line' });
    if (lines.length) lines.forEach((line, i) => uiText(line, x + 28, 107 + i * 10, { color: '#ffd27a', edge: 'line' }));
    else uiText(B.text, x + 28 + uiTextW(nm) + 8, 96, { color: '#ffd27a', edge: 'line' });
  },
  // the words along the foot: a message just given (red when it refuses), or what the screen asks
  footSay(say) {
    const m = this.msg && App.wall - this.msg.t0 < 1.6 ? this.msg : null;
    if (!m) return { say };
    const no = this.denyT !== undefined && UIA.now() - this.denyT < 1.7;
    return { say: m.text, col: no ? '#ff8a7a' : '#ffe08c', deny: no ? this.denyT : undefined };
  },

  // (2026-12-13) the user: show what a rest heals on the HP bars, not as numbers. The share of max HP the lit choice gives
  // back (a row's `heal`), 0 when it gives none: drawSide lights that much more of each bar
  healShown() {
    const hub = this.hubOn && this.hubOn() && !this.sub, L = hub ? this.tiles() : this.rows(), q = L[clamp(this.sel, 0, Math.max(0, L.length - 1))], r = hub ? q && q.one : q;
    return (r && r.heal) || 0;
  },

  // the party's panel on the left of the choice screens: everyone's health, gold, the lit fighter's stats, the boons
  drawSide(t) {
    const s = Run.s, g = UI.g, F = this.fighters(), P = runParty(s), whoK = this.whoKind(), many = F.length > 1, k = r2In(UIA.since('run.side', this.visit), 0.3);
    g.save(); g.translate(-Math.round((1 - k) * 190), 0);
    r2Panel(g, 2, 72, 170, 250, { lean: 10 });
    const heal = this.healShown(), hq = uiEase(UIA.since('run.heal', heal), 0.35), glow = uiMotion() ? 0.5 + 0.5 * Math.sin(UIA.now() * 5) : 1;
    F.forEach((kind, i) => {
      const y = 79 + i * 24, p = P[i], hp = UIA.tween('run.hp.' + kind, p.hp, 0.35, 0.25), lit = many && kind === whoK;
      this.whoRows.push({ i, x0: 2, x1: 172, y0: y - 2, y1: y + 22 });
      if (lit) withTheme(kind, () => r2Blade(g, 8, y - 1, 160, 22, UIA.since('run.who', kind), { lean: 6, tip: 6, mark: false }));
      slab(g, 12, y, 22, 20, 0, '#0a0607'); uiPic(r2Face(kind), 13, y);
      const nm = KITS[kind].name.toUpperCase();
      uiText(nm, 39, y + 8, { color: lit ? (THEMES[kind]?.hot || HOT)[1] : CREAM });
      // (v0.70.4) their bond with the hero: five pips after the name, lit to the rank (js/bonds.js)
      if (kind !== 'hero' && typeof bondRank === 'function' && Bank.story.bonds) {
        const r = bondRank(bondKey('hero', kind)), bx = 39 + uiTextW(nm) + 5;
        if (bx + 26 < 164 - uiTextW(`${Math.round(hp)} / ${p.hpMax}`)) for (let j = 0; j < 5; j++) { uiBox(bx + j * 5, y + 3, 3, 3, j < r ? HY.gold : '#3a2a26'); if (j < r) uiBox(bx + j * 5 + 1, y + 3, 1, 1, '#fff4c8'); }
      }
      uiText(`${Math.round(hp)} / ${p.hpMax}`, 164, y + 8, { color: p.hp / p.hpMax < 0.3 ? '#ff8a7a' : lit ? HOT[0] : CREAM, align: 'right' });
      bar(g, 39, y + 13, 125, 3, Math.min(hp, p.hp) / p.hpMax, HY.hp, Math.max(hp, p.hp) / p.hpMax);
      // the health the lit choice would give back: it grows out of the end of the bar, then glows softly (120: uiBar's length before its tip)
      const x0 = 39 + Math.round(120 * p.hp / p.hpMax), x1 = 39 + Math.round(120 * Math.min(p.hpMax, p.hp + Math.round(p.hpMax * heal)) / p.hpMax), w = Math.round((x1 - x0) * hq);
      if (w > 0) {
        uiBox(x0, y + 12, w, 5, '#0a0607'); uiBox(x0, y + 13, w, 3, '#3f9a4a');
        g.save(); g.globalAlpha *= 0.35 + 0.65 * glow; uiBox(x0, y + 13, w, 3, '#9af08a'); uiBox(x0, y + 13, w, 1, '#e4ffd0'); g.restore();
        uiBox(x0 + w - 1, y + 11, 1, 7, '#f4ffe8');
      }
    });
    let y = 79 + F.length * 24 + 8;
    g.fillStyle = HOT[4]; g.fillRect(12, y - 6, 150, 1);
    const gold = Math.round(UIA.tween('run.gold', s.gold, 0.4, 0.15)), emb = Math.round(UIA.tween('run.embers', s.embers, 0.4, 0.15)), packN = itemCount(s.pack);
    uiText('GOLD', 12, y + 4, { color: HY.dim }); uiText(String(gold), 76, y + 4, { color: gold !== s.gold ? '#fff2cc' : HY.gold, align: 'right' });
    r2Note(10, y - 5, 70, 12, 'GOLD', R2_GOLD); r2Note(86, y - 5, 80, 12, 'EMBERS', R2_EMBERS);
    uiText('EMBERS', 88, y + 4, { color: HY.dim }); uiText(String(emb), 162, y + 4, { color: emb !== s.embers ? '#fff2cc' : HOT[2], align: 'right' });
    if (packN) { y += 12; uiText('PACK TOTAL', 12, y + 4, { color: HY.dim }); uiText(`${packN} item${packN > 1 ? 's' : ''}`, 162, y + 4, { color: UIA.since('run.pack', packN) < 0.3 && Math.floor(UIA.now() * 16) % 2 ? '#ffffff' : CREAM, align: 'right' }); }
    y += 14;
    g.fillStyle = HOT[4]; g.fillRect(12, y - 4, 150, 1);
    const colors = THEMES[whoK]?.hot || HOT;
    turnMark(whoK, 12, y - 3, colors);
    uiText((many ? KITS[whoK].name.toUpperCase() + '  ' : '') + 'STATS', 29, y + 6, { color: colors[1], track: 1 });
    r2Stats(whoK, 12, y + 18, 76);
    y += 18 + 44;
    const rowsLeft = Math.floor((322 - y) / 25);
    if (rowsLeft > 0 && s.boons.length) r2Boons(12, y, 6, rowsLeft);
    g.restore();
  },

  drawMap(t) { this.drawMapNew(t); },          // (the burn into a fight: introBurnDraw, main.js)
  drawMapNew(t) {
    const s = Run.s, M = s.map, nx = Run.next(), T = this.travel, cur = T ? T.n : nx[this.sel], g = UI.g, w = UIA.now();
    const open = UIA.since('run.screen', this.n), XY = n => this.nodeXY(n), maxCam = mapScroll(M);
    // (v0.84.0) the camera: it keeps the chosen stop a little left of the middle, so more of the road ahead shows; on a
    // new act's map it starts at the boss's end and pans back along the whole road to the start
    const key = s.seed + ':' + (s.act || 1) + ':' + Object.keys(M.nodes).length, dt = Math.min(0.05, Math.max(0, App.wall - (this.camT || App.wall))); this.camT = App.wall;
    if (this.camKey !== key) { this.camKey = key; this.camY = s.at ? null : maxCam; this.camHold = App.wall + 0.6; }
    const wk = T ? this.walkK() : 0, fromX = T ? XY(T.from && M.nodes[T.from]).x : 0;
    const focus = T ? lerp(fromX, XY(T.n).x, wk) : cur ? XY(cur).x : s.at ? XY(M.nodes[s.at]).x : MAP_X0;
    const want = this.lookY != null ? clamp(this.lookY, 0, maxCam) : clamp(focus - MAPV.w * 0.45, 0, maxCam);
    if (this.camY == null || !uiMotion()) this.camY = want;
    if (this.lookY != null) this.camHold = 0;
    // Keep the pressed stop under the pointer until release. Drags pan in main.js.
    if (!App.mapDrag && App.wall > (this.camHold || 0)) this.camY += (want - this.camY) * (1 - Math.exp(-dt * (this.lookY != null ? 12 : s.at || this.camY < want + 2 ? 7 : 2.2)));
    const cx = Math.round(this.camY), SX = p => MAPV.x + p.x - cx;
    r2Ground('', open, { band: false, veil: 'rgba(11,8,9,0.34)' });
    // the sheet the map is on: the field shows through it, darker, with a hairline along the top
    g.fillStyle = 'rgba(12,8,12,0.58)'; g.fillRect(0, MAPV.y, UW, UH - MAPV.y); for (let i = 0; i < 10; i++) { g.fillStyle = `rgba(12,8,12,${(0.055 * (10 - i)).toFixed(3)})`; g.fillRect(0, MAPV.y - 1 - i, UW, 1); }
    // everything still reachable through the chosen stop stays lit, the rest dims (planning ahead, as in Slay the Spire)
    const reach = new Set();
    if (cur) { const q = [cur.id]; while (q.length) { const id = q.pop(); if (reach.has(id)) continue; reach.add(id); for (const b of M.edges[id] || []) q.push(b); } }
    g.save(); g.beginPath(); g.rect(MAPV.x, MAPV.y - 14, MAPV.w, MAPV.h + 14); g.clip();
    if (typeof runChart === 'function') runChart(g, { M, s, cx, XY, T, wk });          // (2026-12-24) area 5's map is a sea chart (js/chartmap.js)
    const row0 = s.at && M.nodes[s.at] ? M.nodes[s.at].row : -1, kinds = new Set(), labels = [];
    // the roads (mapRoadDraw, js/runmap.js): the route walked in ember, the road to the chosen stop burning toward it, the other open roads
    // warm, the ones ahead dashed; the ones the chosen stop can't reach go dark, and are drawn first (on the walk, the ember follows him)
    const ROADS = [], seed = s.seed, road = (a, b, look, k) => ROADS.push({ a, b, look, k });
    for (const a in M.edges) for (const b of M.edges[a]) {
      const taken = s.path.includes(a) && s.path.includes(b) && s.path.indexOf(b) === s.path.indexOf(a) + 1, walking = T && a === T.from && b === T.n.id;
      road(XY(M.nodes[a]), XY(M.nodes[b]), taken ? 'taken' : walking || (!T && a === s.at && cur && b === cur.id) ? 'lit' : !T && a === s.at ? 'next' : reach.has(a) && reach.has(b) ? 'far' : M.nodes[a].row <= row0 ? 'past' : 'dim', walking ? wk : 0);
    }
    for (const n of Object.values(M.nodes)) if (n.row === 0 && n.type !== 'boss') { const walking = T && !T.from && T.n === n; road(XY(null), XY(n), s.path[0] === n.id ? 'taken' : walking || (!T && !s.at && cur === n) ? 'lit' : !s.at && !T ? 'next' : 'past', walking ? wk : 0); }
    const ORD = { past: 0, dim: 0, far: 1, next: 2, taken: 3, lit: 4 };
    for (const R of ROADS.sort((p, q) => ORD[p.look] - ORD[q.look])) if (R.b.x - cx > -20 && R.a.x - cx < MAPV.w + 20) mapRoadDraw(g, mapRoadOf(R.a, R.b, seed), cx - MAPV.x, R.look, R.k);
    // the start: where the hero stands before the first stop
    { const S0 = XY(null), x0 = SX(S0);
      if (!s.at && !T) runStopTile(g, 'fight', x0, S0.y, 'here', { label: 'YOU', labelCol: HOT[1] });
      else { slab(g, x0 - 6, S0.y - 5, 10, 10, 2, s.at || T ? HOT[3] : '#4a3c3a'); slab(g, x0 - 4, S0.y - 3, 6, 6, 1, '#120d0e'); mapLabel(g, 'START', x0, S0.y + 8, HY.dim); }
    }
    // One selection clock for the whole road. Advancing it for every tile
    // reset the chosen stop's animation on every frame.
    const age = UIA.since('run.node', cur?.id);
    const turning = T && T.flip && App.wall - T.t0 < T.walk * 0.6 + 0.25;
    const selectedType = cur && (turning ? 'unknown' : this.shownType(cur));
    // the stops: tiles with their icon; passed ones dark with a tick; the ones you can go to next edged in their colour; the chosen one a heated blade; where you stand, the hero's face
    for (const n of Object.values(M.nodes)) {
      const p = XY(n), x = SX(p), y = p.y, flip = T && T.flip && T.n === n ? clamp((App.wall - T.t0 - T.walk * 0.6) / 0.5, 0, 1) : null;
      const type0 = flip != null || s.path.includes(n.id) || !n.was || n.shown ? (typeof secLook === 'function' ? secLook(n, n.type) : n.type) : n.was;
      const type = type0 === 'elite' && n.burn ? 'burn' : type0;          // (2026-12-15) a burning elite, js/newstops.js
      kinds.add(n === cur ? selectedType : this.shownType(n));
      if (x < -40 || x > MAPV.x + MAPV.w + 40) continue;
      const can = nx.includes(n), done = s.path.includes(n.id), here = !T && n.id === s.at, chosen = n === cur && (T ? T.n === n : can);
      const state = here ? 'here' : done ? 'done' : chosen ? 'chosen' : can && !T ? 'next' : n.row <= row0 ? 'past' : reach.size && !reach.has(n.id) ? 'dim' : 'far';
      const S = RUN_STOP[type] || RUN_STOP.fight;
      const label = here ? 'YOU' : type === 'boss' ? 'BOSS' : S.pic && state !== 'past' && state !== 'dim' ? S.tag || S.k : null;          // (a boss's name only where the chosen road still goes)
      const labelCol = here ? HOT[1] : state === 'chosen' ? HOT[0] : state === 'next' ? (S.col === CREAM ? HY.body : S.col) : S.pic ? S.col : '#ff8a6a';
      runStopTile(g, type, x, y, state, { flip, age: Math.max(0.001, age), label, labelCol, labels });
      // Each available road ends in a point. Only the selected one is filled.
      if (!T && can && !this.twOn) {
        const ax = x - (type === 'boss' ? 26 : 14) - (chosen ? 4 : 1);
        for (let j = -4; j <= 4; j++) {
          const len = 5 - Math.abs(j);
          uiBox(ax - 2, y + j, len + 2, 1, INK);
          uiBox(ax - 1, y + j, len, 1, chosen ? HOT[0] : HY.body);
          if (!chosen && len > 2) uiBox(ax - 1, y + j, len - 2, 1, INK);
        }
      }
      if (flip != null && flip > 0.5 && flip < 1) { const a = 1 - flip; for (let i = 0; i < 10; i++) { const an = i / 10 * TAU + flip * 3, rr = 8 + (flip - 0.5) * 30; g.globalAlpha = a * 2; uiBox(Math.round(x + Math.cos(an) * rr), Math.round(y + Math.sin(an) * rr * 0.8), 1, 1, i % 2 ? HOT[1] : '#fff2cc'); } g.globalAlpha = 1; }
    }
    for (const L of labels) mapLabel(g, ...L);          // (the chosen stop's word is on its card)
    // the hero walking the road to the next stop, hopping as he goes
    if (T) {
      const to = XY(T.n), from = XY(T.from && M.nodes[T.from]);
      const x = SX({ x: lerp(from.x, to.x, wk) }), y = lerp(from.y, to.y, wk) - Math.abs(Math.sin(wk * Math.PI * 3)) * 6;
      slab(g, x - 15, y - 13, 26, 26, 4, HOT[2]); slab(g, x - 14, y - 12, 24, 24, 4, '#120d0e'); uiPic(r2Face('hero'), Math.round(x - 10), Math.round(y - 10));
    }
    // (v0.84.0) where there is more road past the window, its edge darkens, with a mark that says it goes on
    const aL = clamp(cx / 20, 0, 1), aR = clamp((maxCam - cx) / 20, 0, 1), pulse = 0.6 + 0.4 * Math.sin(t * 3);
    for (const [a, left] of [[aL, true], [aR, false]]) {
      if (a <= 0.02) continue;
      for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(11,8,9,' + (a * 0.7 * (1 - i / 26)).toFixed(3) + ')'; g.fillRect(left ? MAPV.x + i : MAPV.x + MAPV.w - 1 - i, MAPV.y, 1, MAPV.h); }
      g.globalAlpha = a * pulse; const ax = left ? MAPV.x + 6 : MAPV.x + MAPV.w - 7, ay = MAP_CY;
      for (let i = 0; i < 5; i++) { g.fillStyle = HOT[1]; g.fillRect(ax + (left ? i : -i), ay - 4 + i, 1, 9 - i * 2); }
      g.globalAlpha = 1;
    }
    g.restore();
    if (aR > 0.02) { g.fillStyle = `rgba(11,8,9,${(aR * 0.7).toFixed(3)})`; g.fillRect(MAPV.x + MAPV.w, MAPV.y, UW - MAPV.x - MAPV.w, MAPV.h); }          // (behind the card, as dark as the sheet's edge)
    this.drawMapHud(t, cur, kinds, open, selectedType);
    // (2026-12-13) the walk ends in main.js's frame, once this picture is finished: ending it here, halfway through drawing,
    // left the fight's opening a picture of the bare field
  },
  // the map's words and numbers: the act, the party, gold, boons; the chosen stop's card; the legend; the foot
  drawMapHud(t, cur, kinds, open, selectedType) {
    const s = Run.s, M = s.map, g = UI.g, T = this.travel, k0 = r2In(open, 0.3), F = this.fighters(), P = runParty(s), whoK = this.whoKind();
    const stats = !T && F.length && (this.whoHover || (this.whoT != null && UIA.now() - this.whoT < 2.5));
    // the act, top left, on a steel blade
    { const x = -10 - (1 - k0) * 270;
      slab(g, x + 5, 12, 262, 30, 12, '#05040a', 10); blade(g, x, 8, 262, 30, 12, 10, steel);
      const tw = txt(g, 'ACT ' + actNo(s), x + 24, 12, 2, CREAM, { outline: INK });
      uiText(actOf(s).name.toUpperCase(), x + 34 + tw, 21, { color: CREAM }); uiText('AREA ' + areaOf(s), x + 34 + tw, 32, { color: HY.dim }); }
    // the party: a tile each, their face, their health
    F.forEach((kind, i) => {
      const x = 8 + i * 47, y = 44, p = P[i], hp = UIA.tween('run.hp.' + kind, p.hp, 0.35, 0.25), lit = stats && kind === whoK, ki = r2In(open - 0.05 - i * 0.04, 0.3), yy = y + (1 - ki) * -60;
      this.whoRows.push({ i, x0: x, x1: x + 46, y0: y, y1: y + 42 });
      if (!T && ki >= 1) hit(x, y, 46, 42, () => this.hover(x + 22, y + 20), {
        id: 'mapParty' + i, click: () => {
          if (this.mode !== 'map' || this.travel) return;
          this.who = i; this.whoHover = false;
          this.open('pack');
          this.fromPortrait = true;
          this.mBox = null; // No menu blade to animate from on this shortcut.
          this.openPage('party');
        }
      });
      slab(g, x + 3, yy + 3, 44, 40, 6, '#05040a');
      if (lit) blade(g, x, yy, 44, 40, 6, 0, steel); else slab(g, x, yy, 44, 40, 6, '#141011');
      uiPic(r2Face(kind), x + 13, yy + 2);
      bar(g, x + 7, yy + 24, 33, 3, Math.min(hp, p.hp) / p.hpMax, HY.hp, Math.max(hp, p.hp) / p.hpMax);
      uiText(`${Math.round(hp)}/${p.hpMax}`, x + 24, yy + 36, { color: p.hp / p.hpMax < 0.3 ? '#ff8a7a' : lit ? HOT[0] : HY.body, align: 'center' });
    });
    if (F.length > PARTY_MAX + 1 && k0 >= 1) {
      const split = 8 + (PARTY_MAX + 1) * 47;
      for (const [x, w, name] of [[8, split - 11, 'FRONT LINE'], [split, F.length * 47 + 5 - split, 'BENCH']]) {
        slab(g, x, 85, w, 11, 3, 'rgba(12,8,10,0.92)');
        uiText(name, x + w / 2, 93, { color: x === 8 ? HY.gold : HY.body, align: 'center' });
      }
    }
    // gold, embers and the pack, beside them
    { const gold = Math.round(UIA.tween('run.gold', s.gold, 0.4, 0.15)), emb = Math.round(UIA.tween('run.embers', s.embers, 0.4, 0.15)), packN = itemCount(s.pack), x0 = 16 + F.length * 47; let x = x0;          // (each column after the number before it: 1300 gold ran into the embers)
      const amounts = [[gold, 'GOLD', gold !== s.gold ? '#fff2cc' : HY.gold], [emb, 'EMBERS', emb !== s.embers ? '#fff2cc' : HOT[2]], packN ? [packN, packN > 1 ? 'ITEMS' : 'ITEM', CREAM] : null].filter(Boolean);
      const widths = amounts.map(([n]) => Math.max(50, bigText(String(n), 2, CREAM, {}).tw + 12));
      const small = x0 + widths.reduce((a, b) => a + b, 0) > 412;
      amounts.forEach(([n, w, col], i) => {
        const width = small ? Math.floor((408 - x0) / amounts.length) : widths[i];
        r2Note(x - 3, 46, width, 34, i === 2 ? 'PACK' : w, i === 0 ? R2_GOLD : i === 1 ? R2_EMBERS : 'Materials found on this run. They are listed under Pack in the menu (Tab).');
        uiText(w, x, 54, { color: HY.dim }); txt(g, String(n), x, small ? 64 : 60, small ? 1 : 2, col, { outline: INK }); x += width;
      });
    }
    // the boons held, top right (pointing at one says what it does)
    if (s.boons.length) {
      // Only shorten the shelf while the coach or glossary needs the space beside the act.
      const notice = (typeof Coach !== 'undefined' && Coach.tipLive?.()) || (typeof GlossNote !== 'undefined' && (GlossNote.cur || GlossNote.q.length));
      const x = notice ? 408 : 312;
      uiText('BOONS', x - 38, 26, { color: HOT[2], track: 1 }); r2Boons(x, 10, notice ? 9 : 13, 1);
    }
    // the chosen stop's card: what it is, what it gives, who may be there, and where it leads (not once the cursor has
    // moved off the stops; while walking it stays)
    if (cur && !stats && (!this.offNode || T)) {
      const type = selectedType, S = RUN_STOP[type] || RUN_STOP.fight;
      const age = uiMotion() ? UIA.since('run.card', cur.id + type) : 99, kc = r2In(age, 0.26), x = 410 + (1 - kc) * 80, y = 46, cw = 218, ch = 160;
      slab(g, x + 6, y + 6, cw, ch, 14, HOT[4]); slab(g, x, y, cw, ch, 14, '#120d0e');
      g.fillStyle = HOT[3]; g.fillRect(Math.round(x + 14), y, cw - 14, 1);
      const nN = clamp(Math.floor((cw - 34) / lettersOf(S.k, FONT_E, 1).w), 1, 3);
      popWord(g, S.k, x + 22, y + 12, nN, age, CREAM, S.col === CREAM ? null : S.col, { outline: INK });
      const count = Run.next().length;
      uiText(T ? 'ON THE WAY' : count > 1 ? 'ROUTE ' + (this.sel + 1) + ' / ' + count : 'NEXT STOP', x + 18, y - 4, { color: HOT[1], track: 1, edge: 'line' });
      uiText(type === 'boss' ? 'LAST STOP' : `STOP ${cur.row + 1} OF ${mapRows(M) - 1}`, x + cw - 6, y - 4, { color: HY.body, align: 'right', edge: 'line' });
      const detail = type === 'rest' && F.length <= PARTY_MAX + 1 ? 'Change gear. Then heal or train for a random boon.' : S.say;
      uiWrap(detail, x + 24, y + 55, cw - 40, { color: HY.body }, 10);
      if (S.pic) {          // (2026-12-15) an optional boss fought before: who, and how it has gone
        const Q = SECRET[S.pic], bust = typeof destBust === 'function' ? destBust(Q.kind, 70, 60) : null, rec = secRecord(S.pic), him = Q.them ? 'them' : Q.her ? 'her' : 'him';
        slab(g, x + 22, y + 46, 76, 66, 6, '#1e1516'); if (bust) g.drawImage(bust, x + 25, y + 49);
        const below = uiWrap(rec || 'Fought before.', x + 108, y + 55, cw - 120, { color: HOT[1] }, 10);
        uiWrap('This fight is optional.', x + 108, Math.max(y + 81, below + 4), cw - 120, { color: HY.body }, 10);
        uiText('LOSING DOES NOT END THE RUN', x + 24, y + 128, { color: HY.faint, track: 1 });
      } else
      if (type === 'fight' || type === 'elite' || type === 'burn' || type === 'boss') {          // (2026-12-15: burn, a burning elite, js/newstops.js)
        const kinds2 = this.mayMeet(cur).slice(0, 3);
        uiText(cur.enc ? 'ENEMIES' : 'POSSIBLE ENEMIES', x + 24, y + 78, { color: HY.faint, track: 1 });
        kinds2.forEach((kd, i) => {
          const bust = typeof destBust === 'function' ? destBust(kd, 56, 46) : null, bx = x + 22 + i * 62, by = y + 84, kk2 = r2In(age - 0.08 - i * 0.05, 0.24), oy = (1 - kk2) * 24;
          slab(g, bx, by + oy, 58, 50, 6, '#1e1516'); if (bust) g.drawImage(bust, bx + 3, by + 2 + oy);
          slab(g, bx - 2, by + 40 + oy, 58, 11, 3, CREAM);
          const nm = ((KITS[kd] && KITS[kd].name) || kd).toUpperCase().replace(/^THE /, '');
          const sh = ((KITS[kd] && KITS[kd].plaque) || '').toUpperCase().replace(/^THE /, '');          // (2026-12-27) a long name with a short one of its own: that, not its last word (THE COLOSSUS NOBODY'S SEEN was SEEN)
          const name = uiTextW(nm) > 50 ? (sh && uiTextW(sh) <= 50 ? sh : nm.split(' ').pop()) : nm;
          uiText(r2Fit(name, 50), bx + 4, by + 49 + oy, { color: INK });
        });
      } else uiText(type === 'unknown' ? 'MAY LEAD TO A FIGHT' : type === 'moon' ? 'OPTIONAL HARD FIGHT' : type === 'trader' ? 'RELICS, MATERIALS AND BOONS' : type === 'event' ? 'MAY LEAD TO A FIGHT' : 'NO FIGHT HERE', x + 24, y + 96, { color: HY.faint, track: 1 });
      const after = [...new Set((M.edges[cur.id] || []).map(id => (RUN_STOP[this.shownType(M.nodes[id])] || RUN_STOP.fight).k))];
      { // (2026-12-23) three or four kinds ahead ran off the card's edge: closer together, and the last ones on a line of their own when they still don't fit
        const J = q => q.join(' / '), room = cw - 42; let L = after.length ? ['THEN  ' + J(after)] : ['THE END OF THE ACT'];
        if (uiTextW(L[0]) > room && after.length > 1) { let n = after.length - 1; while (n > 1 && uiTextW('THEN  ' + J(after.slice(0, n)) + ' /') > room) n--; L = ['THEN  ' + J(after.slice(0, n)) + ' /', J(after.slice(n))]; }
        if (L.length > 1 && uiTextW('THEN  ' + L[1]) > room) L = ['THEN  ' + after.length + ' TYPES OF STOP'];
        L.forEach((l, i) => uiText(l, x + 24 + (i ? uiTextW('THEN  ') : 0), y + (L.length > 1 ? 145 : 150) + i * 10, { color: HY.dim }));
      }
      hit(x, y, cw, ch, () => {}, { id: 'mapcard', click: () => {
        if (this.mode !== 'map') return;
        if (this.travel?.n === cur) this.arrive();
        else if (!this.travel && Run.next().includes(cur)) this.go(cur);
      } });
    }
    // the legend: every kind of stop on this map, the chosen one's lit
    runLegend(g, 412, 226, kinds, selectedType);
    // a fighter's stats, while their tile is pointed at (or Q / E has just lit them)
    if (stats) {
      const i = clamp(this.who, 0, F.length - 1), kind = F[i], p = P[i], x = 430, y = 84;
      r2Panel(g, x, y, 176, 66, { lean: 6, col: '#120d0e' });
      uiText(KITS[kind].name.toUpperCase(), x + 12, y + 12, { color: HOT[1], track: 1 });
      uiText(`HP ${p.hp} / ${p.hpMax}`, x + 168, y + 12, { color: CREAM, align: 'right' });
      r2Stats(kind, x + 12, y + 25, 80);
      if (this.whoHover) uiText('Click portrait for gear', x + 88, y + 80, { color: HY.gold, edge: 'line', align: 'center' });
    }
    const nx = Run.next(), fork = nx.length > 1 && s.story && M.nodes[s.at]?.event === 'shrine';
    const say = this.footSay(T ? 'On the way to the next stop.' : fork ? 'Compare both routes to camp.' : nx.length ? 'Choose the next stop.' : '');
    if (fork && !T && !say.col) say.col = HY.gold;
    r2Foot(say.say, [['ARROWS', 'choose'], ['SPACE', 'go'], ['TAB', 'menu'], ['H', 'go home']].concat(mapScroll(M) > 0 ? [['WHEEL', 'look']] : [], [['ESC', 'options']]), say);
  },

  // ---- the run's menu (Tab, or I): the party, the boons, the pack, options, going home (plan 40: the concept's MENU)
  menuItems() {
    const F = this.fighters(), who = i => F[i % F.length];
    return [
      { k: 'PARTY', who: this.whoKind(), pose: 2, say: F.length > 1 ? 'HP, level and gear of each fighter.' : 'HP, level and gear.', page: 'party' },
      { k: 'BOONS', who: who(1), pose: 0, say: 'Boons from this run and their effects.', page: 'boons' },
      { k: 'PACK', who: who(2), pose: 0, say: 'Loot from this run and items for battle.', page: 'pack' },
      { k: 'OPTIONS', who: who(3), pose: 1, say: 'Sound, timing and display settings.', act: () => { Options.open = true; Sfx.play('ui'); } },
      { k: 'GO HOME', who: who(4), pose: 1, say: 'End the run here and keep everything in the pack.', act: () => this.askHome() },
      { k: 'MAP', who: who(5), pose: 3, say: 'Back to the map.', act: () => { Sfx.play('uiBack'); this.open('map'); } },
    ];
  },
  // (2026-12-12) a page's own title, and the way into it: the word chosen in the list slides up and becomes the title
  pageWord() { return { word: this.page === 'pack' ? 'PACK' : this.page === 'boons' ? 'BOONS' : 'PARTY', n: this.page === 'party' ? 3 : 4 }; },
  openPage(page) {
    uiClearTargets();
    this.equipPage = 0; this.page = page; this.pageT = UIA.now(); this.bSel = this.bTop = 0; this.boonRows = null; Sfx.play('ui');
    if (page === 'pack') RunPack.open();
    this.flow = this.mBox ? Object.assign({ t: UIA.now(), dir: 1, box: this.mBox }, this.pageWord()) : null;
  },
  menuKey(code) {
    const up = code === 'ArrowUp' || code === 'KeyW', dn = code === 'ArrowDown' || code === 'KeyS', back = DODGE_KEYS.has(code) || code === 'Backspace' || code === 'Tab' || code === 'KeyI';
    if (this.page) {
      if (back) {
        if (this.fromPortrait) { Sfx.play('uiBack'); this.open('map'); return true; }
        uiClearTargets();
        const W = this.pageWord(), box = this.flow && this.flow.box;
        this.page = null; this.pageT = UIA.now(); Sfx.play('uiBack'); this.flow = box ? Object.assign({ t: UIA.now(), dir: -1, box }, W) : null;
        return true;
      }
      if (this.page === 'party' && (up || dn)) {
        const gear = (Run.s.party?.[this.who - 1] || Run.s).gear || [];
        const n = runGearPages(gear, runFollowTop(runFollowLines(this.whoKind()))).length;
        if (n > 1) { this.equipPage = ((this.equipPage || 0) + (up ? n - 1 : 1)) % n; Sfx.play('uiMove'); }
        return true;
      }
      if (this.page === 'party' && (code === 'ArrowLeft' || code === 'KeyA' || code === 'ArrowRight' || code === 'KeyD')) return this.stepWho(code === 'ArrowRight' || code === 'KeyD' ? 1 : -1);
      if (this.page === 'pack') return RunPack.key(code);
      if (this.page === 'boons' && (up || dn)) {
        const n = this.boonList().length;
        if (n > 1) { this.bSel = (this.bSel + (dn ? 1 : n - 1)) % n; Sfx.play('uiMove'); }
      }
      return true;
    }
    const M = this.menuItems(), n = M.length;
    // (2026-12-12) with PARTY chosen, Left and Right point at the next fighter (as Q and E do)
    const lf = code === 'ArrowLeft' || code === 'KeyA', rt = code === 'ArrowRight' || code === 'KeyD';
    if ((lf || rt) && M[clamp(this.sel, 0, n - 1)].page === 'party') { this.whoT = UIA.now(); this.stepWho(rt ? 1 : -1); return true; }
    if (up || dn) { this.mPrev = this.sel; this.sel = (this.sel + (dn ? 1 : n - 1)) % n; this.mSelT = UIA.now(); Sfx.play('uiMove'); return true; }
    if (back) { Sfx.play('uiBack'); this.open('map'); return true; }
    if (ACT_KEYS.has(code)) {
      if (App.wall - this.t0 < 0.3) return true;
      const it = M[clamp(this.sel, 0, n - 1)];
      if (it.page) this.openPage(it.page); else it.act();
      return true;
    }
    return false;
  },
  boonList() { const out = []; for (const id of Run.s.boons) if (!out.includes(id)) out.push(id); const fu = id => !!boonOf(id).follow; return out.filter(id => !fu(id)).concat(out.filter(fu)); },          // (plan 73: the follow-up boons last, under a heading of their own)
  pointBoon(x, y) {
    const L = this.boonRows;
    if (!L) return;
    const i = r2RowAt(L, x, y, UIA.since('run.page', this.page + this.n));
    if (i >= 0 && this.bSel !== L.top + i) { this.bSel = L.top + i; Sfx.play('uiMove'); }
  },
  drawMenu(t) {
    const s = Run.s, g = UI.g, open = UIA.since('run.screen', this.n);
    if (this.page) return this.drawPage(t);
    const M = this.menuItems(), sel = clamp(this.sel, 0, M.length - 1), it = M[sel], selT = this.mSelT === undefined || this.mSelAt !== this.n ? (this.mSelAt = this.n, this.mSelT = UIA.now() - Math.min(open, 9)) : this.mSelT, age = UIA.now() - selT;
    backdrop(1, it.k, age, 250);
    // the chosen command's fighter, posing beside the list, cut in on every change
    const pose = (m, k, out) => {
      const name = `half.${m.who}.${m.pose}`, im = pic(name, 2);
      if (!im) return;
      const bob = Math.round(Math.sin(UIK.t * 2.1) * 1.4), top = it.page === 'party' ? 56 + this.fighters().length * 27 : 60;
      const fit = Math.min(1, (322 - top) / im.height, 275 / im.width);
      const cx = 478 + (out ? -80 * k : (1 - k) * 90);
      g.save(); g.translate(Math.round(cx - im.width * fit / 2), Math.round(322 - im.height * fit) + bob);
      g.scale(fit, fit);
      posed(g, name, 2, 0, 0, { side: 1, sway: Math.sin(UIK.t * 1.4) * 2, alpha: out ? 1 - k : clamp(k, 0, 1) });
      g.restore();
    };
    if (this.mPrev >= 0 && M[this.mPrev] && age < 0.18) pose(M[this.mPrev], ease(age, 0.18), true);
    const fa = it.page === 'party' ? UIA.since('run.glance', it.who) : 9;          // (the fighter pointed at cuts in too)
    pose(it, Math.min(uiMotion() ? ease(Math.min(age, fa), 0.26) : 1, uiMotion() ? ease(open - 0.12, 0.3) : 1), false);
    if (it.page === 'party') this.partyGlance(age, open);
    const down = r2FlowOn() && this.flow.dir < 0, tip = cmdList(M.map(m => ({ k: m.k })), { x: 30, y: 62, step: 37, stag: 10, slope: -0.07, side: 1, get: () => this.sel, key: 'ArrowDown', hideSel: down }, sel, selT, uiMotion() ? open : 9);
    if (tip) this.mBox = tip.box;
    if (down) r2Flow(false);
    const TL = bigText(actOf(s).name.toUpperCase(), 2, CREAM, { outline: RED, shear: -0.05 });
    drawT(g, TL, 18, 10);
    uiText(actLabel(s) + `  ·  ${s.at && Run.node(s.at) ? 'STOP ' + (Run.node(s.at).row + 1) + ' OF ' + (mapRows(s.map) - 1) : 'AT THE START'}`, 20, 51, { color: HY.body, edge: 'line' });
    const say = this.footSay(it.say);
    r2Foot(say.say, (it.page === 'party' && this.fighters().length > 1 ? [['Q E', 'fighter']] : []).concat([['ARROWS', 'choose'], ['SPACE', 'open'], ['SHIFT', 'map'], ['ESC', 'options']]), say);
    if (uiMotion()) coverOpen(open, 1);
  },
  // (2026-12-12) with PARTY chosen: everyone at a glance, above the portrait. A click on a row opens that fighter's page.
  partyGlance(age, open) {
    const s = Run.s, g = UI.g, F = this.fighters(), P = runParty(s);          // (only those who have joined: no gaps, no hints of who comes later)
    F.forEach((kind, i) => withTheme(kind, () => {
      const on = this.whoKind() === kind;
      const k = uiMotion() ? ease(Math.min(age, open - 0.12) - i * 0.03, 0.2) : 1; if (k <= 0) return;
      const x = 276 - i * 3 + Math.round((1 - k) * 60), y = 46 + i * 27, w = 354, p = P[i], low = p.hp / p.hpMax < 0.3;
      const wp = kind === 'hero' ? null : (s.party || []).find(q => q.kind === kind), gear = (wp ? wp.gear : s.gear) || [], W = gear.find(q => GEAR[q.id] && GEAR[q.id].slot === 'weapon');
      g.save(); g.globalAlpha *= clamp(k, 0, 1);
      slab(g, x, y, w, 24, 6, on ? 'rgba(44,32,34,0.96)' : 'rgba(18,13,14,0.92)'); g.fillStyle = on ? HOT[2] : HOT[3]; g.fillRect(x + 6, y, w - 6, 1);
      if (on) { g.fillStyle = HOT[1]; g.fillRect(x, y + 23, w - 6, 1); g.fillRect(x + 4, y + 6, 2, 12); }
      uiPic(r2Face(kind), x + 10, y + 2);
      uiText(r2Fit(KITS[kind].name.toUpperCase(), 48), x + 40, y + 15, { color: on ? HOT[1] : CREAM });
      uiText('LV ' + Levels.level(kind), x + 92, y + 15, { color: HY.gold });
      uiText(`${p.hp} / ${p.hpMax}`, x + 212, y + 11, { color: low ? '#ff8a7a' : CREAM, align: 'right' });
      bar(g, x + 132, y + 15, 80, 3, p.hp / p.hpMax, HY.hp);
      if (W) Town.pieceName(W.id, W.lv, x + 226, y + 15, false); else uiText('No weapon', x + 226, y + 15, { color: HY.faint });
      g.restore();
      hit(x, y, w, 25, () => { if (this.who !== i) { this.who = i; this.whoT = UIA.now(); Sfx.play('uiMove'); } }, { id: 'pglance' + i, click: () => { this.who = i; this.whoT = UIA.now(); this.openPage('party'); } });
    }));
  },
  // a page of the menu: one fighter (Q / E the next), the boons, or the pack
  drawPage(t) {
    const s = Run.s, g = UI.g, age = UIA.since('run.page', this.page + this.n), F = this.fighters(), wk = this.whoKind();
    if (this.page === 'party') {
      const P = runParty(s)[clamp(this.who, 0, F.length - 1)], fa = UIA.since('run.who', wk), K = KITS[wk];
      backdrop(-1, K.name.toUpperCase(), fa, -40, { bandX: 120 });
      const nm = `half.${wk}.1`, im = pic(nm, 2);
      if (im) posed(g, nm, 2, 150 - im.width / 2 - (1 - (uiMotion() ? ease(fa, 0.25) : 1)) * 70, 322 - im.height + Math.round(Math.sin(UIK.t * 2) * 1.2), { side: -1, sway: Math.sin(UIK.t * 1.4) * 2 });
      // the faces along the top right: pointing at one shows them
      r2Title('PARTY', age, { flow: true, n: 3 });
      if (F.length > 1) F.forEach((k, i) => {
        const on = k === wk, x = 380 + i * 44 - (F.length - 1) * 22 + 88, y = 10 - (on ? 4 * r2In(fa, 0.22) : 0);
        const colors = THEMES[k]?.hot || HOT;
        slab(g, x - 2, y - 2, 42, 32, 8, on ? colors[2] : '#2a1e20');
        if (on) withTheme(k, () => blade(g, x, y, 38, 28, 8, 0, steel)); else slab(g, x, y, 38, 28, 8, '#151011');
        g.save(); if (!on) g.globalAlpha = 0.5; uiPic(r2Face(k), x + 10, y + 4); g.restore();
        hit(x - 2, y - 2, 42, 32, () => { if (this.who !== i) { this.who = i; this.equipPage = 0; this.whoT = UIA.now(); Sfx.play('uiMove'); } }, { id: 'ptab' + i });
      });
      const k1 = uiMotion() ? ease(fa, 0.2) : 1;
      const colors = THEMES[wk]?.hot || HOT;
      const name = K.name.toUpperCase(), nameScale = bigText(name, 3, CREAM).tw <= 192 ? 3 : 2;
      const nameX = Math.round(286 + (1 - k1) * 12);
      const nameW = txt(g, name, nameX, nameScale === 3 ? 58 : 64, nameScale, CREAM, { outline: colors[3], ow: 2, shear: -0.06 });
      turnMark(wk, nameX + nameW + 8, 74, colors);
      const rec = Levels.rec(wk), max = rec.lv >= LV_MAX, need = lvNeed(rec.lv);
      txt(g, 'LV', 290, 112, 1, colors[1]); txt(g, String(rec.lv), 308, 104, 2, CREAM, { outline: INK });
      uiText(max ? 'MAX LEVEL' : (need - rec.xp) + ' XP TO LV ' + (rec.lv + 1), 618, 76, { align: 'right', color: colors[1] });
      bar(g, 511, 82, 107, 4, max ? 1 : rec.xp / need, colors[2]);
      uiText(`HP ${P.hp} / ${P.hpMax}`, 350, 112, { color: P.hp / P.hpMax < 0.3 ? '#ff8a7a' : CREAM }); bar(g, 350, 116, 130, 4, P.hp / P.hpMax, HY.hp);
      if (wk !== 'hero' && typeof bondRank === 'function' && Bank.story.bonds) { const r = bondRank(bondKey('hero', wk)); uiText('BOND', 500, 112, { color: HY.dim }); for (let j = 0; j < 5; j++) uiBox(530 + j * 7, 106, 5, 5, j < r ? HY.gold : '#3a2a26'); }
      r2Panel(g, 284, 126, 344, 58, { lean: 8 });
      if (r2Stats(wk, 300, 142, 82, { lh: 12 })) uiText('GOLD: RAISED BY BOONS', 620, 178, { color: HY.faint, align: 'right' });
      // what they have equipped
      const wp = wk === 'hero' ? null : (s.party || []).find(p => p.kind === wk), gear = wp ? wp.gear || [] : s.gear;
      // (js/followup-next.js) when they follow up, if they do: a quiet line or two above it
      const when = runFollowLines(wk), low = runFollowTop(when);
      if (when.length) { uiText('FOLLOW-UP', 290, 198, { color: FU_COL }); when.forEach((q, i) => uiText(q, 346, 198 + i * 10, { color: HY.body })); }
      uiText('EQUIPPED', 290, 202 + low, { color: HOT[2], track: 2 });
      const pages = runGearPages(gear, low), page = clamp(this.equipPage || 0, 0, pages.length - 1);
      if (pages.length > 1) {
        uiText('Gear ' + (page + 1) + '/' + pages.length + ' >', 496, 202 + low, { align: 'right', color: HY.gold });
        hit(435, 188 + low, 66, 18, () => {}, { id: 'equipPage', click: () => this.menuKey('ArrowDown') });
      }
      uiText(this.who > PARTY_MAX ? 'BENCH' : 'FRONT LINE', 618, 202 + low, { align: 'right', color: HY.body, track: 1 });
      if (!gear.length) uiWrap('Nothing equipped. The Forge in town crafts gear from materials.', 290, 216 + low, 330, { color: HY.faint });
      for (const { p, lines, fx, y, step } of pages[page]) {
        const G = GEAR[p.id];
        r2Slab(g, 284, y - 4, 344, step - 3, { lean: 6 });
        Town.pieceName(p.id, p.lv, 296, y + 6, false);
        uiText(Object.entries(gearStat(G, p.lv)).filter(e => lvUses(wk, e[0])).map(e => statText(e[0], e[1])).join('  ·  '), 616, y + 6, { color: CREAM, align: 'right' });
        lines.forEach((line, j) => uiText(line, 302, y + 18 + j * 10, { color: fx ? HY.gold : HY.faint }));
      }
      if (typeof upMini === 'function') upMini(g, wk, 470, 142);          // (plan 70) their level upgrades
      r2Foot(F.length > PARTY_MAX + 1 ? 'Change gear and lineup at campfires.' : 'Change equipped gear at campfires.', (F.length > 1 ? [['Q E', 'fighter']] : []).concat(pages.length > 1 ? [['UP/DOWN', 'gear']] : [], [['SHIFT', 'back'], ['ESC', 'options']]));
    } else if (this.page === 'boons') {
      const B = this.boonList(), sel = this.bSel = clamp(this.bSel || 0, 0, Math.max(0, B.length - 1));
      backdrop(1, 'BOONS', age, 250);
      r2Title('BOONS', age, { flow: true });
      uiText(B.length ? `${B.length} ON THIS RUN` : '', 620, 30, { color: HY.dim, align: 'right' });
      if (!B.length) uiWrap('No boons yet. Each won fight gives a choice of boons.', 40, 100, 400, { color: HY.body });
      const fu = B.findIndex(id => boonOf(id).follow), HEAD = 17, per = fu < 0 ? 6 : 5;
      // Only scroll when the selection leaves the visible rows. Hovering never moves the list.
      const top = this.bTop = clamp(this.bTop || 0, Math.max(0, sel - per + 1), Math.min(sel, Math.max(0, B.length - per)));
      const rows = B.slice(top, top + per), cut = fu < 0 ? -1 : Math.max(0, fu - top);
      const L = this.boonRows = { top, X: 40, W: 560, ys: rows.map((_, i) => 82 + i * 40 + (cut >= 0 && i >= cut ? HEAD : 0)), h: rows.map(() => 37), slope: R2_LEVEL_TILT, level: true };
      r2List(L, rows, sel - top, age, UIA.since('run.bsel', sel), (id, i, x, y, w, h, on, p, at) => {
        const Bn = boonOf(id), who = boonWho(id), n = Run.owns(id), bt = boonTextOf(id, n), ty = y + at(x + 44 + boonWordsW(bt, w - 60) / 2);
        boonIconDraw(boonId(id), x + 14, y + at(x + 26) + 7, { on });
        uiText(boonNameOf(id, n), x + 44, ty + 12, { color: on ? HOT[0] : Bn.follow ? FU_COL : Bn.sig || Bn.pair ? '#ffd27a' : Bn.tier === 2 ? '#ff9a4a' : CREAM });
        uiText((who ? 'FOR ' + KITS[who].name.toUpperCase() : Bn.pair ? Bn.pair.map(k => KITS[k].name.toUpperCase()).join(' + ') : 'WHOLE PARTY') + (boonMaxOf(id) > 1 ? '  ·  LEVEL ' + n + ' OF ' + boonMaxOf(id) : n > 1 ? '  ·  x' + n : ''), x + w - 12, y + at(x + w - 60) + 12, { color: who ? HY.gold : HY.dim, align: 'right' });
        boonWords(bt, x + 44, ty + 23, w - 60, on);
      });
      if (cut >= 0 && cut < rows.length) { const hy = L.ys[cut] - 5; uiText('FOLLOW-UPS', 44, hy, { color: FU_COL, track: 1 }); uiText('FREE EXTRA HIT FROM AN ALLY. ' + (Run.owns('pileOn') ? 'UP TO TWO' : 'ONE') + ' PER ATTACK', 118, hy, { color: HY.dim }); uiBox(44, hy + 3, 552, 1, 'rgba(127,216,255,0.35)'); }
      if (B.length > per) uiText(`${top + 1}-${top + rows.length} OF ${B.length}`, 600, 330 - 8, { color: HY.faint, align: 'right' });
      r2Foot('Effects of each boon at its current level.', [['ARROWS', 'look'], ['SHIFT', 'back'], ['ESC', 'options']]);
    } else {
      backdrop(1, 'PACK', age, 250);
      r2Title('PACK', age, { flow: true });
      RunPack.draw();
    }
    if (r2FlowOn()) r2Flow(true); else if (uiMotion() && !(this.flow && this.flow.dir > 0)) coverOpen(age, 1);
  },

  // Use the same space for faces and prices when measuring a boon as when drawing it.
  boonRow(r, w) {
    const B = boonOf(r.boon), who = boonWho(r.boon), own = Run.owns(r.boon) - (r.held ? 1 : 0);
    // Explain the cost alongside the first trigger, before the player has to take it.
    const intro = B.follow && !B.boost && !r.held && !fuOpenIn(Run.s);
    const text = boonTextOf(r.boon, own + 1) + (intro ? ' Automatic. No turn or Focus needed.' : '');
    let faces = who && who !== 'any' ? [who] : B.pair || [];
    const room = w - 46 - (r.price ? 76 : 16);
    if (faces.length && uiWrapLines(text, room - faces.length * 22 - 4).length > 2) faces = [];
    const fx = faces.length ? faces.length * 22 + 4 : 0, bw = room - fx;
    return { own, text, faces, fx, bw, lines: uiWrapLines(text, bw).length };
  },
  // The screens with a list of choices. Keep each row whole. Long lists (notably
  // swaps and Blueprint) put the selected row on a page with its own pointer targets.
  layout() {
    const rows = this.rows(), m = this.mode, X = 192, R = m === 'reward' && this.reward;
    const choosing = R && (R.whoFor || R.copyFor), keep = R && !choosing && BOONS[R.keep];
    const W = m === 'event' && this.event?.boat ? 206 : 418;
    const bH = r => Math.max(38, 18 + this.boonRow(r, W).lines * 10);
    const h = rows.map(r => (r.boon ? bH(r) : r.face ? 24 : r.item ? 15 : r.tall ? Math.max(r.art ? 36 : 0, 22 + 10 * Math.max(1, uiWrapLines(r.sub || '', W - 42 - (r.art ? 32 : 0)).length)) : r.sub && uiTextW(r.label) + uiTextW(r.sub) + (r.price ? 104 : 48) > W ? 30 : 22));
    const gap = rows[0] && rows[0].small ? 2 : 4, total = h.reduce((a, b) => a + b + gap, 0) - gap;
    if (m === 'event' && this.event.road) RoadEv.rowsH = total;          // (so what was said leaves room for the choices)
    const keepLines = keep && uiTextW('KEEPSAKE: ' + keep.name.toUpperCase()) + uiTextW(keep.text) + 36 > W ? uiWrapLines(keep.text, W - 42) : [];
    const whoLines = R && R.whoFor && !R.copyFor ? uiWrapLines(boonTextOf(R.whoFor, 1), W - 12) : [];
    // Only fold common materials. Keep better finds named and keep the
    // complete haul intact for crafting, item tips and the end-of-run tally.
    const all = R && !choosing && R.drops?.length ? R.drops : [];
    const common = all.filter(([id]) => fallKeepsAll(id));
    const canExpand = common.length > 1;
    const grouped = canExpand && !this.fullLoot;
    const drops = grouped ? all.filter(([id]) => !fallKeepsAll(id)) : all;
    const groupLabel = grouped ? common.reduce((sum, [, n]) => sum + n, 0) + ' common materials' : '';
    const groupW = grouped ? uiTextW(groupLabel) + 26 : 0;
    const dropW = grouped && drops.length ? W - groupW - 12 : W;
    const dropY = (keep || R?.plain || R?.pact || R?.note || drops.some(([id]) => ITEMS[id]?.kind === 'relic') ? 114 : 102) + keepLines.length * 10;
    const dropRows = drops.length ? uiItems(drops, 0, 0, { w: dropW, measure: true }) : grouped ? 1 : 0;
    const tileCols = Math.floor(dropW / 23), tileRows = Math.ceil(drops.length / tileCols);
    const compact = dropRows > tileRows && tileRows > 0 && dropY + dropRows * 15 + total > 319;
    const eventLines = m === 'event' && !this.event.road ? this.event.lines.flatMap((ln, i) => uiWrapLines(ln, this.event.boat ? UW - X - 22 : W - 8).map(text => ({ text, i }))) : [];
    let top = 110;
    if (m === 'over') top = rows[0]?.item ? 132 : 228;
    else if (m === 'event') top = this.event.road ? Math.max(108, RoadEv.top()) : Math.max(150, 90 + eventLines.length * 13);
    else if (m === 'rest') top = 318 - total;
    else if (m === 'smith') top = 116;
    else if (m === 'shop') top = 106;
    else if (m === 'well') top = 104;
    else if (R && R.copyFor) top = 112;
    else if (whoLines.length) top = 127 + whoLines.length * 10;
    else if (dropRows) top = dropY + (compact ? tileRows * 20 : dropRows * 15);
    else if (keep) top = 118 + keepLines.length * 10;
    const pages = [0], ys = [], sel = clamp(this.sel, 0, Math.max(0, h.length - 1));
    const gp = m === 'reward' && top + total > 318 ? 2 : gap;
    // On a full four-boon reward, keep Skip on the same page even with a
    // keepsake and multiple drops. Leave every line and portrait intact.
    if (R && rows.length <= 5 && top + total > 319 && rows.at(-1)?.label === 'Take nothing') {
      for (let i = 0; i < h.length; i++) h[i] = rows[i].boon ? Math.max(35, h[i] - 3) : 17;
    }
    let y = top, page = 0;
    for (let i = 0; i < h.length; i++) {
      if (i && y + h[i] > (rows[0]?.keep ? 267 : 319)) { pages.push(i); y = top; }
      if (i === sel) page = pages.length - 1;
      ys.push(y); y += h[i] + gp;
    }
    const first = pages[page], end = pages[page + 1] ?? h.length;
    for (let i = 0; i < h.length; i++) if (i < first || i >= end) ys[i] = null;
    const slope = R2_LEVEL_TILT;          // (the slabs lean a little; their words are drawn level)
    const L = { X, W, ys, h, slope, drops, dropW, dropY, canExpand, grouped, groupLabel, groupW, common, compact, tileCols, whoLines, keepLines, eventLines, top, pages, page, first, level: true,
      edge: (r, i, x, y, w, hh, on) => this.drawRowEdge(r, x, y, w, hh, UIA.since('run.screen', this.n) - 0.1 - (i - first) * 0.067),
      rowAt: (x, y) => r2RowAt(L, x, y, UIA.since('run.screen', this.n)) };
    return L;
  },
  choicePages(L) {
    if (L.pages.length < 2) return;
    const x = UW - 74, y = 28;
    r2Panel(UI.g, x - 58, y - 13, 118, 20, { lean: 5 });
    uiText('PAGE ' + (L.page + 1) + '/' + L.pages.length, x + 1, y, { color: HY.gold, align: 'center' });
    for (const d of [-1, 1]) {
      const bx = x + d * 44, over = mouseIn(bx - 10, y - 12, 20, 18);
      uiText(d < 0 ? '<' : '>', bx, y, { color: over ? HOT[0] : CREAM, align: 'center' });
      hit(bx - 10, y - 12, 20, 18, () => {}, { id: 'choicePage' + d, click: () => {
        this.sel = L.pages[(L.page + d + L.pages.length) % L.pages.length]; Sfx.play('uiMove');
      } });
    }
  },
  drawChoices(t) {
    const s = Run.s, rows = this.rows(), L = this.layout(), g = UI.g, w = UIA.now(), m = this.mode, CX = L.X + L.W / 2;
    const title = m === 'event' ? this.event.title : m === 'reward' ? (this.reward.copyFor ? 'COPY A BOON' : this.reward.whoFor ? 'CHOOSE A FIGHTER' : this.reward.title === 'VICTORY' && this.reward.boons.length ? 'CHOOSE A BOON' : this.reward.title) : m === 'shop' ? 'SHOP' : m === 'well' ? 'EMBER WELL' : m === 'smith' ? 'THE SMITH' : m === 'rest' ? (s.actCamp ? 'CAMP' : 'REST') : s.result === 'won' ? 'AREA CLEARED' : s.result === 'home' ? 'HOME AGAIN' : 'THE RUN ENDS';
    const open = UIA.since('run.screen', this.n), ps = UIA.since('run.sel', this.n + ':' + this.sel), deny = uiDeny(w - (this.denyT === undefined ? -9 : this.denyT));
    // the campfire is seen as it is; everywhere else the road darkens under the kit's ground
    if (m !== 'rest') r2Ground(String(title).toUpperCase().replace(/^THE /, ''), open, { wordX: 230, wordY: 70 });
    else { g.fillStyle = 'rgba(11,8,9,0.35)'; g.fillRect(0, 0, 180, UH); }
    r2Title(String(title).toUpperCase(), open);
    // Follow the recipient as the choice moves. Q/E or hovering a portrait
    // can still inspect a different fighter without changing who gets the boon.
    const selected = rows[this.sel], issue = this.choiceIssue(selected);
    const owner = selected?.face || (selected?.boon && boonWho(selected.boon));
    const focus = [this.n, this.sel, owner].join('.');
    if (this.choiceFocus !== focus) {
      this.choiceFocus = focus;
      const i = owner ? this.fighters().indexOf(owner) : -1;
      if (i >= 0) this.who = i;
    }
    const loot = m === 'reward' && RewardLoot.available(this);
    if (!loot || !RewardLoot.preview(this, L, open)) this.drawSide(t);
    const line = (text, y, col, o = {}) => { const k = uiEase(open - (o.d || 0.1), 0.2); if (k <= 0) return 0; g.globalAlpha = k; const r = uiText(text, CX + (o.x || 0), y, Object.assign({ color: col || HY.body, edge: 'line', align: 'center' }, o.t || {})); g.globalAlpha = 1; return r; };
    if (m === 'reward') {
      const R = this.reward;
      // Measure the final payout first so counting up never moves the rows.
      if (!R.plain && !R.whoFor && !R.copyFor) {
        const payout = k => {
          const parts = [R.gold || !R.road ? '+' + Math.round((R.gold || 0) * k) + ' gold' : 'Road event reward'];
          if (R.embers) parts.push('+' + Math.round(R.embers * k) + ' embers');
          for (const id of R.bottles || []) parts.push('+1 ' + POUCH[id].name + ' each fight');
          return parts.join('  ·  ');
        };
        const parts = payout(uiMotion() ? uiEase(open - 0.1, 0.32) : 1);
        const xp = Object.entries(R.xp || {}).filter(([, n]) => n);
        const same = xp.length === this.fighters().length && xp.every(([, n]) => n === xp[0][1]);
        const xpText = !xp.length ? '' : same ? '+' + xp[0][1] + ' XP' + (xp.length > 1 ? ' each' : '')
          : 'XP   ' + xp.map(([k, n]) => KITS[k].name + ' +' + n).join('   ');
        if (xpText && uiTextW(payout(1) + '  ·  ' + xpText) > L.W) {
          line(parts, 71, HY.gold);
          line(xpText, 83, HY.body);
        } else line(parts + (xpText ? '  ·  ' + xpText : ''), 79, HY.gold);
      }
      if (R.copyFor) {
        line('Choose a boon to copy for ' + KITS[R.copyFor].name, 96);
      } else if (R.whoFor) {
        const B = BOONS[R.whoFor], tw = uiTextW(B.name) + 28, bx = Math.round(CX - tw / 2); boonIconDraw(R.whoFor, bx, 82); uiText(B.name, bx + 28, 97, { color: HY.gold, edge: 'line' });
        L.whoLines.forEach((text, i) => line(text, 116 + i * 10));
      } else if (R.keep && BOONS[R.keep]) {
        this.keepLine(R.keep, CX, open - 0.2, L.keepLines, L.W);
      } else if (R.plain || R.pact) {
        line(R.plain || 'Pick a boss boon with a cost', 96, R.pact ? '#ffd27a' : HY.body);
      } else if (R.note) {          // (2026-12-29) one more thing to say under the payout, which stays (js/boons-everywhere.js)
        line(R.note, 96, HY.body);
      } else if (R.drops?.some(([id]) => ITEMS[id]?.kind === 'relic')) {
        line('Equip relics at a campfire.', 96, HY.body);
      }
      if (L.drops.length || L.grouped) {
        const cx = L.X + L.dropW / 2;
        if (L.grouped) {
          const w = L.groupW, x = Math.round(L.drops.length ? L.X + L.W - w : CX - w / 2), y = L.dropY;
          r2Slab(g, x, y - 10, w, 15, { lean: 4 });
          uiText(L.groupLabel, x + w / 2, y + 1, { color: mouseIn(x, y - 10, w, 15) ? HY.gold : HY.body, align: 'center' });
          r2Note(x, y - 10, w, 15, 'COMMON MATERIALS', L.common.map(([id, count]) => ITEMS[id].name + ' x' + count).join('  /  '));
          hit(x, y - 10, w, 15, () => {}, { id: 'rewardLoot', click: () => RewardLoot.toggle(this, L.common[0][0]) });
        }
        if (L.compact) {
          // A crowded haul uses the same hoverable item tiles as the final tally.
          L.drops.forEach(([id, n], i) => {
            const row = Math.floor(i / L.tileCols), inRow = Math.min(L.tileCols, L.drops.length - row * L.tileCols);
            const x = Math.round(cx + (i % L.tileCols - inRow / 2) * 23 + 3), y = L.dropY - 9 + row * 20;
            g.drawImage(itemArt(id, true), x, y);
            if (n > 1) uiText(String(n), x + 19, y + 16, { color: HY.cream, align: 'right', edge: INK });
            (this.itemHits ||= []).push({ id, x, y, w: 22, h: 17 });
          });
        } else if (L.drops.length) uiItems(L.drops, cx, L.dropY, { center: true, w: L.dropW, step: 15 });
        if (this.fullLoot) {
          const item = this.itemHits?.find(q => q.id === RewardLoot.rows[RewardLoot.index].id);
          if (item) uiBox(item.x, item.y + item.h - 1, item.w, 1, HY.gold);
        }
      }
    } else if (m === 'shop') { if (!(this.hubOn && this.hubOn() && this.sub)) line(`Gold: ${s.gold}`, 88, HY.gold); }
    else if (m === 'well') { if (typeof WellView !== 'undefined') WellView.draw(g, open, L.ys[L.ys.length - 1] + 20); line('Choose one gift from the well.', 88); }          // (v0.84.0)
    else if (m === 'smith') { line('Tempering lasts for this run only.', 88); line(`Gold: ${s.gold}`, 100, HY.gold); }
    else if (m === 'rest' && !(this.hubOn && this.hubOn())) line(s.actCamp ? 'The act is complete. Sleep to start the next act.' : 'Rest to heal, or train for a random boon.', 88, CREAM);
    else if (m === 'event' && this.event.road) RoadEv.draw(open);
    else if (m === 'event') {
      const E = this.event;
      L.eventLines.forEach(({ text, i }, j) => { if (open > 0.15 + i * 0.25 || !App.live) uiText(text, L.X + 6, 88 + j * 13, { color: i === E.lines.length - 1 ? '#fff2cc' : HY.body, edge: 'line' }); });
      if (E.draw) E.draw(g, open); if (E.altar && typeof ShrineView !== 'undefined') ShrineView.draw(g, open);          // (js/shrineview.js)
    } else if (m === 'over') {
      const won = s.result === 'won', H = s.home || { items: [], embers: 0, pick: 0 }, up = H.pick > 0 ? 6 : 0;          // (a little higher over the list to pick from)
      uiText(won ? 'Act 3 is done. Area ' + areaOf(s) + ' is cleared.' : H.home ? 'They head home with everything they found.' : (s.party || []).length ? 'The party falls. The run is over.' : 'He falls. The run is over.', CX, 86 - up, { color: won || H.home ? '#ffe08c' : '#ff8a7a', edge: 'line', align: 'center' });
      uiText(`Fights won: ${s.fights}  ·  ${s.at && Run.node(s.at).type === 'boss' ? 'reached the boss' : `reached stop ${s.at ? Run.node(s.at).row + 1 : 0} of ${mapRows(s.map) - 1}`}  ·  boons: ${s.boons.length}`, CX, 100 - up, { color: HY.body, edge: 'line', align: 'center' });
      if (H.pick > 0) {
        // fallen, with a pack: the embers are safe; one item may be carried home
        uiText(`${H.embers} embers` + (H.items.length ? ` and every common material (${itemCount(Object.fromEntries(H.items))})` : '') + ' come home.', CX, 112 - up, { color: HY.gold, edge: 'line', align: 'center' });
        uiText(`Choose ${H.pick === 1 ? 'one more item' : H.pick + ' more items'} to carry back. The rest is lost.`, CX, 124 - up, { color: HY.gold, edge: 'line', align: 'center' });
      } else {
        txt(g, 'COMES HOME', CX, 116, 2, HOT[1], { outline: INK, align: 'center' });
        uiText(`${H.embers} embers` + (won || H.home ? '  ·  the whole pack' : H.items.length ? '' : '  ·  no items'), CX, 148, { color: HY.gold, edge: 'line', align: 'center' });
        // (2026-12-10) at most four rows of it, so it never runs into the line below
        const rowsN = H.items.length ? uiItems(H.items, CX, 162, { center: true, w: L.W - 20, t: open - 0.2, maxRows: 4 }) : 0;
        uiText(`At home now: ${Bank.embers} embers, ${itemCount(Bank.items)} items  ·  runs ${Bank.runs}, cleared ${Bank.wins}`, CX, 164 + rowsN * 12, { color: HY.dim, edge: 'line', align: 'center' });
      }
      // (2026-12-05) the party at the end of a run, from the user's pictures: fallen, each in their own way, when the run
      // ends; their victory poses when the area is cleared. To the right, clear of the words (not while items are picked)
      if (!(H.pick > 0 || H.home)) {
        const pose = won ? 'victory' : 'fallen', who = ['hero'].concat((s.party || []).slice(0, PARTY_MAX).map(p => p.kind)).filter(k => pic('full.' + k + '.' + pose, 1));
        const k = uiEase(open - 0.35, 0.3);
        who.forEach((id, i) => { const n = 'full.' + id + '.' + pose, im = pic(n, 1); posed(g, n, 1, Math.round(600 - i * 84 - im.width / 2), Math.round(322 - im.height + (1 - k) * 8), { alpha: k, side: 1 }); });
      }
    }
    if (rows.length) r2List(L, rows, clamp(this.sel, 0, rows.length - 1), open, ps, (r, i, x, y, ww, h, on, p, at) => this.drawRow(r, x, y, ww, h, on, ps, at), deny);
    this.choicePages(L);
    // (v0.60.2) the keep pick: a short list, and one box under it that says what the lit item is
    if (rows[0] && rows[0].keep) {
      const r = rows[clamp(this.sel, 0, rows.length - 1)], n = (L.pages[L.page + 1] ?? rows.length) - 1, y = L.ys[n] + L.h[n] + 10;
      r2Panel(g, L.X, y, L.W, 40, { lean: 8 });
      uiText(ITEMS[r.item].name, L.X + 16, y + 12, { color: RARITY[ITEMS[r.item].rar].col, edge: 'line' });
      uiWrap(itemInfo(r.item), L.X + 16, y + 24, L.W - 30, { color: HY.body }, 10);
    }
    const road = m === 'event' && this.event.road && RoadEv.busy();
    const rule = this.rule(), say = this.footSay(rule ? rule + '.' : m === 'event' ? (rows.length > 1 ? 'Choose what to do.' : '') : m === 'over' && rows[0] && rows[0].keep ? 'Choose what to carry home.' : '');
    if (issue && !road) {
      // Leave room for the reason on a narrow card without saying it twice.
      const beside = selected.lockedReason && uiTextW(selected.label) + uiTextW(issue) + 46 <= L.W;
      say.say = beside || (selected.face && issue === selected.sub) ? '' : issue;
      say.col = '#ffac92';
    }
    const game = road && RoadEv.phase === 'game';
    const beat = game && RoadEv.game && RoadEv.game.beat;          // (2026-12-24) the one-button games, js/area5-events.js
    const hub = this.hubOn && this.hubOn(), tile = hub && !this.sub && this.tiles()[this.sel];
    const verb = tile ? ({ rest: 'rest', train: 'train', sleep: 'sleep', leave: 'leave', talk: 'talk', home: 'review', cards: 'play', redball: 'play' }[tile.id] || 'open') : this.choiceVerb(rows[this.sel]);
    const canBack = (hub && this.sub) || (m === 'reward' && rows.some(r => /^Back\b/.test(r.label || '')));
    const keys = beat ? [['SPACE', beat === 'book' ? 'shoot' : 'jump']] : game ? [[RoadEv.KEYS.join(' ').toUpperCase(), 'light a candle']] : road ? [['SPACE', 'next'], ['SHIFT', 'skip']] : (tile || rows.length > 1 ? [['ARROWS', 'choose']] : []).concat(issue ? [] : [['SPACE', verb]]).concat(canBack ? [['SHIFT', 'back']] : [], this.fighters().length > 1 ? [['Q E', 'stats']] : [], [['ESC', 'options']]);
    if (loot && this.fullLoot) {
      const controls = [];
      if (RewardLoot.rows.length > 1) controls.push(['ARROWS', 'item']);
      if (RewardLoot.rows[RewardLoot.index].uses.length > 1) controls.push(['Q E', 'recipe']);
      controls.push(['TAB', 'back']);
      r2Foot('Totals count materials at home and in the pack.', controls);
      return;
    }
    if (loot) keys.splice(keys.length - 1, 0, ['TAB', 'loot']);
    r2Foot(beat ? '' : game ? 'Light the candles in the order they lit.' : road ? '' : say.say, keys, say);
  },
  // one choice's words, over its slab (or blade, when chosen). q: how long it has been showing (a rare one's glint)
  // a boon row's bright edges, which lean with its slab: a signature's gold, a pair's two colours, a rare one's glint
  drawRowEdge(r, x, y, w, h, q) {
    const B = r.boon && boonOf(r.boon); if (!B) return;
    if (B.sig || B.pair || B.pact) { const cols = B.pair ? B.pair.map(k => boonTone(k)) : B.pact ? ['#e8503a', '#ffd27a'] : ['#ffd27a', '#ffd27a'], hw = Math.round((w - 20) / 2); uiBox(x + 12, y + h, hw, 1, cols[0]); uiBox(x + 12 + hw, y + h, w - 20 - hw, 1, cols[1]); uiBox(x + 12, y - 1, hw, 1, cols[0]); uiBox(x + 12 + hw, y - 1, w - 20 - hw, 1, cols[1]); }
    // a rare one catches the light once as it lands: a glint runs along its top edge
    const gq = q - 0.12;
    if (B.tier === 2 && gq > 0 && gq < 0.25) { const gx = x + Math.round(gq / 0.25 * w); uiBox(gx, y, 6, 1, '#fff2cc'); uiBox(gx + 2, y, 3, 1, '#ffffff'); }
  },
  // at(x): how far the slab has leaned up or down at x, for a list whose words are drawn level (0 in a list that leans whole)
  drawRow(r, x, y, w, h, on, ps, at = () => 0) {
    // Reward modifiers still use the original label to locate this action.
    if (this.mode === 'reward' && r.label === 'Take nothing') r = { ...r, label: this.reward.boons.length ? 'Skip boon' : 'Continue' };
    const s = Run.s, B = r.boon && boonOf(r.boon), who = r.boon && boonWho(r.boon), poor = r.price && s.gold < r.price;
    const blocked = r.dim || r.ok === false || poor || (r.cost && s.gold < r.cost);
    const fg = blocked ? (on ? '#ffac92' : HY.dim) : on ? HOT[0] : CREAM;
    if (B) {
      // (v0.27.1) its picture, the name beside it, what it does under the name in up to two lines
      // (plan 35) a signature boon has a gold edge, a pair boon both fighters' colours; who it is for shows their face
      // (a short hop and their ready face when it is selected); the level it would be is in its name and its pips
      const { own, text: bt, faces, fx: fx0, bw } = this.boonRow(r, w), mx = boonMaxOf(r.boon);
      const iy = y + at(x + 28), ry = y + at(x + w - 60);
      boonIconDraw(boonId(r.boon), x + 16, iy + 5, { on });
      if (mx > 1) boonPips(x + 16, iy + 30, mx, own, on, UIA.now());
      const name = boonNameOf(r.boon, own + 1) + (own && mx <= 1 ? '  ·  owned' : '');
      // (v0.58.0) whose it is: their name, or the party's; a rare one says so after it; (plan 35) the move it changes
      const tag = (who === 'any' ? 'CHOOSE A FIGHTER' : who ? 'FOR ' + KITS[who].name.toUpperCase() : B.pair ? B.pair.map(k => KITS[k].name.toUpperCase()).join(' + ') : 'WHOLE PARTY') + (B.follow ? ' · FOLLOW-UP' + (B.tier === 2 ? ' · RARE' : '') : B.move ? ' · ' + B.move.toUpperCase() : B.sable ? ' · SABLE' : B.own ? ' · ' + B.own : B.pact ? ' · WITH A COST' : B.tier === 2 ? ' · RARE' : '');
      // (2026-12-11, polish) a long text that would run past two lines beside the faces takes their room instead (the
      // tag already says whose it is), so it never spills out of its row
      const fX = x + w - (r.price ? 74 : 12) - fx0;
      uiText(tag, x + w - 14 - (r.price ? 0 : fx0), ry + 11, { color: who || B.pair ? (on ? HY.gold : CREAM) : B.tier === 2 ? '#ff9a4a' : HY.body, align: 'right' });
      const ty = y + at(x + 46 + boonWordsW(bt, bw) / 2);
      uiText(name, x + 46, ty + 11, { color: on ? HOT[0] : B.follow ? FU_COL : B.sig || B.pair || B.pact ? '#ffd27a' : B.tier === 2 ? '#ff9a4a' : CREAM });
      if (!r.held && typeof BoonFit !== 'undefined') { const nw = uiTextW(name), tx1 = x + w - 14 - (r.price ? 0 : fx0) - uiTextW(tag); BoonFit.draw(r, x + 46 + nw + 10, ty + 11, tx1 - (x + 46 + nw + 10) - 8, on); }          // (2026-12-23) what it goes with, of those held
      boonWords(bt, x + 46, ty + (h < 38 ? 20 : 22), bw, on);
      faces.forEach((k, j) => boonFace(k, fX + j * 22, ry + (h < 38 ? 12 : r.price ? 14 : 15), on, ps, UIA.now()));
    } else if (r.item) {
      // an item of the pack, to carry home
      const I = ITEMS[r.item], iy = y + at(x + 60);
      const FR = itemFor(r.item);          // (2026-12-13) its picture, and what it is and who for
      itemLabel(r.item, x + 14, iy + 11, { text: I.name.replace(/^(Blueprint|Relic): /, '') + (r.n > 1 ? '  x' + r.n : ''), tile: true, col: on ? HOT[0] : undefined });
      uiText(FR.text, x + w - 14, y + at(x + w - 40) + 11, { color: on && !FR.who ? CREAM : FR.col, align: 'right' });
    } else if (r.tall || h > 24) {
      // an event's choice: what you do, and under it what it does (plan 02: the effect on the button)
      const ax = r.art ? 32 : 0, sub = uiWrapLines(r.sub || '', w - 42 - ax), ty = y + at(x + 20 + ax + Math.max(uiTextW(r.label), ...sub.map(q => uiTextW(q))) / 2), broke = r.cost && s.gold < r.cost;
      // (2026-12-23) something for sale: the icon carries rarity, leaving the name and price clear
      if (r.art) { UI.g.drawImage(itemArt(r.art, true, 2), x + 14, ty + 4); if (broke) { UI.g.fillStyle = 'rgba(12,8,9,0.6)'; UI.g.fillRect(x + 13, ty + 3, 30, 30); }
        uiText(r.label, x + 20 + ax, ty + 12, { color: fg }); } else uiText(r.label, x + 20, ty + 12, { color: fg });
      if (r.cost) uiText(r.cost + ' gold', x + w - 14, y + at(x + w - 30) + 12, { color: broke ? '#ff6a4a' : HY.gold, align: 'right' });
      if (r.lockedReason) {
        const room = w - uiTextW(r.label) - 46 - ax;
        const reason = uiTextW(r.lockedReason) <= room ? r.lockedReason : 'Unavailable';
        if (uiTextW(reason) <= room) uiText(reason, x + w - 16, ty + 12, { align: 'right', color: '#ffac92' });
      }
      sub.forEach((q, j) => {
        const tx = x + 26 + (ax ? ax - 6 : 0), sy = ty + 25 + j * 10;
        if (this.mode === 'event' && on && !blocked) uiTextTint(q, tx, sy, { color: HY.cream }, R2_EVENT_MARKS);
        else uiText(q, tx, sy, { color: blocked ? HY.dim : on ? HY.gold : HY.body });
      });
    } else if (r.face) {          // (2026-12-15) someone to give a general boon to: their face, their name
      const ty = y + at(x + 40); slab(UI.g, x + 14, ty + 1, 22, 20, 0, '#0a0607'); uiPic(r2Face(r.face, on ? 'ready' : null), x + 15, ty + 1);
      uiText(r.label, x + 44, ty + 14, { color: blocked ? fg : on ? (THEMES[r.face]?.hot || HOT)[1] : CREAM }); if (r.sub) uiText(r.sub, x + w - 14, ty + 14, { color: blocked && on ? '#ffac92' : on ? CREAM : HY.dim, align: 'right' });
      // (2026-12-23) the boons they hold already, so a new one can go where it fits
      const count = Math.max(0, Math.min(9, Math.floor((w - 124 - uiTextW(r.sub || '')) / 24)));
      (r.holds || []).slice(0, count).forEach((id, j) => { const hx = x + 104 + j * 24, hy = y + at(x + 114 + j * 24) + 1; boonIconDraw(boonId(id), hx, hy, { on: this.tipBoon === id }); (this.icons = this.icons || []).push({ id, x: hx, y: hy }); });
    } else {
      uiText(r.label, x + 20, y + at(x + w / 2) + (h < 20 ? 12 : 14), { color: fg });
      if (r.sub) uiText(r.sub, x + w - (r.price ? 70 : 14), y + at(x + w / 2) + (h < 20 ? 12 : 14), { color: on ? CREAM : r.dim || poor ? HY.dim : HY.body, align: 'right' });
    }
    // a price you can't pay is red: red only ever means "can't"
    if (r.price) uiText(`${r.price} gold`, x + w - 14, y + at(B ? x + w - 60 : x + w / 2) + (B ? 27 : h > 24 || h < 20 ? 12 : 14), { color: poor ? '#ff6a4a' : HY.gold, align: 'right' });
  },
};

// A list of items, each with its rarity on the icon. list: [[id, count], ...].
// o.center: laid out in rows centred on x (within o.w); o.cols: in that many columns from x; o.t: seconds
// since they began to appear, one every 0.06 s (left out: all at once).
function uiItems(list, x, y, o = {}) {
  const w = o.w || 400, parts = list.map(([id, n]) => { const I = ITEMS[id], text = I.name + (n > 1 ? '  x' + n : ''); return { I, id, text, w: IT_W + uiTextW(text) }; });
  const draw = (p, px, py, i) => {
    if (o.t !== undefined && o.t < i * 0.06) return;
    const fresh = o.t !== undefined && o.t - i * 0.06 < 0.1;
    itemLabel(p.id, px, py, { text: p.text, col: fresh ? '#ffffff' : undefined, edge: 'line', tile: !!p.I.gear });          // (2026-12-13: with its picture)
    if (typeof RunUI !== 'undefined') (RunUI.itemHits = RunUI.itemHits || []).push({ id: p.id, x: px - 2, y: py - 12, w: p.w, h: 16 });          // (pointing at it says what it is)
  };
  if (o.cols) { const cw = Math.floor(w / o.cols); parts.forEach((p, i) => draw(p, x + (i % o.cols) * cw, y + Math.floor(i / o.cols) * 14, i)); return; }
  // centred rows
  const rows = [[]];
  for (const p of parts) { const r = rows[rows.length - 1], used = r.reduce((a, q) => a + q.w + 14, 0); if (r.length && used + p.w > w) rows.push([p]); else r.push(p); }
  if (o.measure) return rows.length;
  let i = 0;
  // (2026-12-10) maxRows: the rest is counted on the last row ("and 12 more")
  if (o.maxRows && rows.length > o.maxRows) {
    const keep = rows.slice(0, o.maxRows), more = parts.length - keep.reduce((a, r) => a + r.length, 0) + 1, last = keep[keep.length - 1];
    last.pop(); const text = 'and ' + more + ' more'; last.push({ I: null, text, w: uiTextW(text) });
    rows.length = 0; rows.push(...keep);
  }
  const drawAny = (p, px, py, k) => { if (p.I) draw(p, px, py, k); else if (o.t === undefined || o.t >= k * 0.06) uiText(p.text, px, py, { color: HY.dim, edge: 'line' }); };
  rows.forEach((r, j) => { let px = Math.round(x - (r.reduce((a, q) => a + q.w + 14, 0) - 14) / 2); for (const p of r) { drawAny(p, px, y + j * (o.step || 14), i++); px += p.w + 14; } });
  return rows.length;
}
