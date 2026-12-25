'use strict';
// Gear (v0.9.0, docs/plan/done/04 sections 7 and 8, and 03 section 6). The user: "Gear is only crafted, maybe
// based on some items you find during a run? ... the player, if they complete a run, can use those items
// in the main hub town ... to craft for their characters. Characters will each have their own unique item
// type for weapons, but armor can be universally worn, same as charms. Maybe there can be a small chance
// to get a really rare items during a run that you can bring back?"
//
//  - Three slots: a weapon (the hero's are swords), an armor and a charm. Armor and charms fit anyone.
//  - A piece has stats and, from Rare up, one special effect: a change to the fight's rules (FIGHT_MODS
//    in engine.js), the same kind of thing a boon does.
//  - A recipe is a blueprint, materials and embers. What comes out is always the same: the luck is in
//    finding the materials, never in the forge. The smith knows the Common pieces from the start; every
//    other blueprint has to be found (items.js).
//  - Tempering takes a piece from +1 to +5: about 8% more of its stats a step. Rare and better
//    pieces also improve their effect at +5. Breaking a piece down returns half its materials.
//  - Relics are finished Legendary pieces found whole, each with an effect no recipe makes.
// Nothing here touches the page: tools/check.js loads it.

const SLOTS = ['weapon', 'armor', 'charm'];
const SLOT_NAME = { weapon: 'Sword', armor: 'Armor', charm: 'Charm', charm2: 'Strap' };          // (charm2, plan 72: a second charm on the Spare Strap, js/climber-gifts.js)
// (v0.26.0) "Characters will each have their own unique item type for weapons": a weapon is its owner's kind
// (GEAR who; none: the hero's swords). Armor and charms fit anyone.
const WEAPON_NAME = { hero: 'Sword', mage: 'Grimoire', duelist: 'Rapier', archer: 'Bow', healer: 'Lantern' };
const slotName = (G, who) => (G.slot === 'weapon' ? WEAPON_NAME[G.who || who || 'hero'] : SLOT_NAME[G.slot]);
const fitsWho = (G, who) => G.slot !== 'weapon' || (G.who || 'hero') === who;
const STAT_NAME = { hp: 'HP', str: 'STR', mag: 'MAG', def: 'DEF', res: 'RES', spd: 'SPD', crit: 'CRIT', cdmg: 'CRIT DMG' };
const TEMPER_MAX = 5, TEMPER_STEP = 0.08;

// stat: what it adds. fx / text: its special effect, and fx5 / text5 what that becomes at +5.
// needs: [[item, count], ...] with the most plentiful first (tempering asks for more of that one).
// known: the smith can make it from the start. relic: found whole, never made.
const GEAR = {
  // ---- swords (the hero's)
  hideEdge:    { name: 'Hidebound Sword', slot: 'weapon', rar: 1, known: true, stat: { str: 5 },
    needs: [['bristleHide', 3]], embers: 25 },
  quillSabre:  { name: 'Quill Sabre', slot: 'weapon', rar: 1, known: true, stat: { str: 3, crit: 3 },
    needs: [['duskFeather', 3]], embers: 25 },
  tuskblade:   { name: 'Tuskblade', slot: 'weapon', rar: 2, stat: { str: 14, cdmg: 10 },
    fx: { counterStag: 2 }, text: 'His counters fill the stagger bar twice as much.', fx5: { counterStag: 3 }, text5: 'His counters fill the stagger bar three times as much.',
    needs: [['bristleHide', 3], ['hookedTusk', 2]], embers: 80 },
  talonRapier: { name: 'Talon Rapier', slot: 'weapon', rar: 2, stat: { str: 9, spd: 2 },
    fx: { hasteMore: 1 }, text: 'Haste he gets lasts 1 more turn.', fx5: { hasteMore: 2 }, text5: 'Haste he gets lasts 2 more turns.',
    needs: [['duskFeather', 3], ['hookedTalon', 2]], embers: 80 },
  ashenBlade:  { name: 'Ashen Blade', slot: 'weapon', rar: 2, stat: { str: 8, mag: 10 },
    fx: { skillMul: 1.12 }, text: 'His skills and ultimate deal 12% more.', fx5: { skillMul: 1.2 }, text5: 'His skills and ultimate deal 20% more.',
    needs: [['runedStone', 2], ['emberShard', 2]], embers: 90 },
  runebreaker: { name: 'Runebreaker', slot: 'weapon', rar: 3, stat: { str: 20, def: 4 },
    fx: { stagMul: 1.25 }, text: 'His hits fill the stagger bar 25% faster.', fx5: { stagMul: 1.4 }, text5: 'His hits fill the stagger bar 40% faster.',
    needs: [['ironBand', 2], ['hookedTusk', 1], ['runeCore', 1]], embers: 220 },
  heartbrand:  { name: 'Heartbrand', slot: 'weapon', rar: 4, stat: { str: 26, crit: 8 },
    fx: { critFocus: 1 }, text: 'A critical hit gives him 1 Focus, once per turn.', fx5: { critFocus: 2 }, text5: 'A critical hit gives him 2 Focus, once per turn.',
    needs: [['boarIvory', 1], ['bossTrophy', 1], ['heartstone', 1]], embers: 500 },
  emberfall:   { name: 'Emberfall', slot: 'weapon', rar: 5, stat: { str: 34, mag: 16, crit: 6 },
    fx: { critBroken: 1 }, text: 'Every clean press of his on a broken enemy is a critical hit.',
    fx5: { critBroken: 1, stagMul: 1.2 }, text5: 'Every clean press of his on a broken enemy is a critical hit. His hits fill the stagger bar 20% faster.',
    needs: [['bossTrophy', 1], ['heartstone', 1], ['firstFlame', 1]], embers: 1000 },
  // ---- the party's weapons (v0.26.0): a plain one the smith knows and a better one to find, each
  mageTome:    { name: 'Feathered Primer', slot: 'weapon', who: 'mage', rar: 1, known: true, stat: { mag: 6 },
    needs: [['duskFeather', 3]], embers: 25 },
  runeGrimoire: { name: 'Runed Grimoire', slot: 'weapon', who: 'mage', rar: 2, stat: { mag: 14, res: 4 },
    fx: { skillMul: 1.1 }, text: 'Her skills and ultimate deal 10% more.', fx5: { skillMul: 1.18 }, text5: 'Her skills and ultimate deal 18% more.',
    needs: [['runedStone', 2], ['emberShard', 2]], embers: 90 },
  boarFoil:    { name: 'Tusk-hilt Foil', slot: 'weapon', who: 'duelist', rar: 1, known: true, stat: { str: 4, crit: 3 },
    needs: [['bristleHide', 3]], embers: 25 },
  talonEstoc:  { name: 'Talon Estoc', slot: 'weapon', who: 'duelist', rar: 2, stat: { str: 10, crit: 6 },
    fx: { reapMore: 0.08 }, text: 'His finishers deal 8% more for each Mark.', fx5: { reapMore: 0.14 }, text5: 'His finishers deal 14% more for each Mark.',
    needs: [['duskFeather', 3], ['hookedTalon', 2]], embers: 80 },
  hideBow:     { name: 'Hidebound Bow', slot: 'weapon', who: 'archer', rar: 1, known: true, stat: { str: 5 },
    needs: [['bristleHide', 3]], embers: 25 },
  tuskRecurve: { name: 'Tusk Recurve', slot: 'weapon', who: 'archer', rar: 2, stat: { str: 12, spd: 1 },
    fx: { steadyStart: 2 }, text: 'She starts each fight with 2 Steady.', fx5: { steadyStart: 3 }, text5: 'She starts each fight with 3 Steady.',
    needs: [['bristleHide', 3], ['hookedTusk', 2]], embers: 80 },
  duskLantern: { name: 'Dusk Lantern', slot: 'weapon', who: 'healer', rar: 1, known: true, stat: { mag: 5, res: 2 },
    needs: [['duskFeather', 3]], embers: 25 },
  runeLantern: { name: 'Runed Lantern', slot: 'weapon', who: 'healer', rar: 2, stat: { hp: 40, mag: 12 },
    fx: { glowMore: 0.4 }, text: "Her lantern's heal each turn is 40% stronger.", fx5: { glowMore: 0.7 }, text5: "Her lantern's heal each turn is 70% stronger.",
    needs: [['runedStone', 3], ['emberShard', 1]], embers: 90 },
  // ---- armor
  boarhideCoat: { name: 'Boarhide Coat', slot: 'armor', rar: 1, known: true, stat: { hp: 60, def: 6 },
    needs: [['bristleHide', 4]], embers: 30 },
  featherCloak: { name: 'Featherweave Cloak', slot: 'armor', rar: 1, known: true, stat: { hp: 30, res: 6, spd: 1 },
    needs: [['duskFeather', 4]], embers: 30 },
  bastionCoat:  { name: 'Bastion Coat', slot: 'armor', rar: 2, stat: { hp: 90, def: 10 },
    fx: { goodBlock: 0.3 }, text: 'When the wearer gets a good block, 30% of the damage gets through instead of 50%.', fx5: { goodBlock: 0.2 }, text5: 'When the wearer gets a good block, 20% of the damage gets through instead of 50%.',
    needs: [['runedStone', 3], ['hookedTusk', 1]], embers: 90 },
  windrunner:   { name: 'Windrunner Leathers', slot: 'armor', rar: 2, stat: { hp: 50, def: 5, spd: 2 },
    fx: { dodgeHaste: 1 }, text: 'A dodge in time gives the wearer Haste for 1 turn.', fx5: { dodgeHaste: 2 }, text5: 'A dodge in time gives the wearer Haste for 2 turns.',
    needs: [['duskFeather', 3], ['hookedTalon', 1], ['stormGlass', 1]], embers: 90 },
  runeboundMail: { name: 'Runebound Mail', slot: 'armor', rar: 3, stat: { hp: 140, def: 16, res: 10 },
    fx: { blockHeal: 0.03 }, text: 'A clean block heals the wearer for 3% of their max HP.', fx5: { blockHeal: 0.05 }, text5: 'A clean block heals the wearer for 5% of their max HP.',
    needs: [['ironBand', 3], ['runeCore', 1]], embers: 200 },
  mirrorMail:   { name: 'Mirror Mail', slot: 'armor', rar: 4, stat: { hp: 160, def: 18, res: 14 },
    fx: { reflect: 2 }, text: "The wearer's counters also deal twice the damage of the attack they just blocked.",
    fx5: { reflect: 3 }, text5: "The wearer's counters also deal three times the damage of the attack they just blocked.",
    needs: [['lightMote', 2], ['runeCore', 1], ['heartstone', 1]], embers: 500 },
  // ---- charms
  tuskToken:   { name: 'Tusk Token', slot: 'charm', rar: 1, known: true, stat: { crit: 4 },
    needs: [['bristleHide', 2], ['duskFeather', 1]], embers: 20 },
  duskCharm:   { name: 'Duskfeather Charm', slot: 'charm', rar: 2, stat: { crit: 3, spd: 3 },
    fx: { swiftDelay: 0.5 }, text: "The wearer's Swift moves bring their next turn even sooner.", fx5: { swiftDelay: 0.42 }, text5: "The wearer's Swift moves bring their next turn much sooner.",
    needs: [['duskFeather', 3], ['hookedTalon', 1]], embers: 60 },
  frostBead:   { name: 'Frostbloom Bead', slot: 'charm', rar: 2, stat: { res: 10, def: 4 },
    fx: { dodgeFocus: 1 }, text: 'A dodge in time gives the wearer 1 Focus.', fx5: { dodgeFocus: 2 }, text5: 'A dodge in time gives the wearer 2 Focus.',
    needs: [['duskFeather', 2], ['frostBloom', 2]], embers: 70 },
  emberLocket: { name: 'Ember Locket', slot: 'charm', rar: 3, stat: { mag: 10, hp: 40 },
    fx: { startFocus: 2 }, text: 'The wearer starts each fight with 2 more Focus.', fx5: { startFocus: 3 }, text5: 'The wearer starts each fight with 3 more Focus.',
    needs: [['emberShard', 2], ['redCrest', 1]], embers: 180 },
  // (plan 30) made from the Quickscale's scale: known from the start, so catching one is all it takes
  quickstep:   { name: 'Quickstep Boots', slot: 'charm', rar: 3, known: true, stat: { spd: 5, crit: 2 },
    fx: { sidestep: 0.12 }, text: "When the wearer doesn't block or dodge a hit in time, it still misses 12% of the time.", fx5: { sidestep: 0.18 }, text5: "When the wearer doesn't block or dodge a hit in time, it still misses 18% of the time.",
    needs: [['duskFeather', 3], ['quicksilverScale', 1], ['bristleHide', 2]], embers: 120 },
  // ---- relics: found whole (about 1 in 40 elite kills and treasure stops), never made
  dawnsplitter: { name: 'Dawnsplitter', slot: 'weapon', rar: 4, relic: true, stat: { str: 18, cdmg: 15 },
    fx: { openCrit: 1 }, text: 'His first clean hit on each enemy is a critical hit.',
    fx5: { openCrit: 1, critFocus: 1 }, text5: 'His first clean hit on each enemy is a critical hit. A critical hit gives him 1 Focus, once per turn.', embers: 200 },
  kingsMantle:  { name: "Old King's Mantle", slot: 'armor', rar: 4, relic: true, stat: { hp: 120, def: 12, res: 12 },
    fx: { braceHeal: 0.18 }, text: 'Bracing heals the wearer for 18% of their max HP.', fx5: { braceHeal: 0.3 }, text5: 'Bracing heals the wearer for 30% of their max HP.', embers: 200 },
  gamblersDie:  { name: "Gambler's Die", slot: 'charm', rar: 4, relic: true, stat: { crit: 6 },
    fx: { cleanFocus: 1, missFocus: 1 }, text: 'The first clean hit refunds 1 Focus on paid skills. Spells still cost at least 1. Each missed press costs 1 Focus.',
    fx5: { cleanFocus: 1 }, text5: 'The first clean hit refunds 1 Focus on paid skills. Spells still cost at least 1.', embers: 200 },
  // (plan 35) relics that change how something plays, not a number: the user, 2026-12-09, "some more unique selections of
  // relics". Their rules are in js/engine.js (sigAfter and the rest), their moments on screen in js/sigfx.js. Four more,
  // each a weapon for one of the party, are in js/weapons.js.
  oathbell:     { name: 'Oathbell', slot: 'charm', rar: 4, relic: true, stat: { def: 6, res: 6 },
    fx: { oathBlock: 1 }, text: "The wearer's first block in each fight is always a clean block, if you press at all.",
    fx5: { oathBlock: 2 }, text5: "The wearer's first two blocks in each fight are always clean blocks, if you press at all.", embers: 200 },
  hourglass:    { name: "Hunter's Hourglass", slot: 'charm', rar: 4, relic: true, stat: { spd: 4, crit: 4 },
    fx: { hourglass: 1 }, text: 'Once per fight, when the wearer knocks out an enemy, their next turn comes right away.',
    fx5: { hourglass: 2 }, text5: 'Twice per fight, when the wearer knocks out an enemy, their next turn comes right away.', embers: 200 },
  cinderReliquary: { name: 'Cinder Reliquary', slot: 'armor', rar: 4, relic: true, stat: { hp: 100, def: 10, res: 8 },
    fx: { cinderBurst: 1 }, text: 'The first time the wearer drops below half HP in a fight, they burst into flame: every enemy gets Burn.',
    fx5: { cinderBurst: 2 }, text5: 'The first time the wearer drops below half HP in a fight, they burst into flame: every enemy gets 2 Burn.', embers: 200 },
  rallyCoat:    { name: 'Rally Coat', slot: 'armor', rar: 4, relic: true, bench: true, stat: { hp: 80, def: 9, res: 7 },
    fx: { entryFocus: 1 }, text: 'When anyone lands a clean swap attack, the other fighters on the field each gain 1 Focus.',
    fx5: { entryFocus: 2 }, text5: 'When anyone lands a clean swap attack, the other fighters on the field each gain 2 Focus.', embers: 200 },
  dawnChime:    { name: 'Dawn Chime', slot: 'charm', rar: 4, relic: true, bench: true, stat: { spd: 2, hp: 50 },
    fx: { entryCharge: 15 }, text: 'A clean swap attack by anyone fills 15% of that fighter’s ultimate ring.',
    fx5: { entryCharge: 25 }, text5: 'A clean swap attack by anyone fills 25% of that fighter’s ultimate ring.', embers: 200 },
  tempoDial:    { name: 'Tempo Dial', slot: 'charm', rar: 4, relic: true, bench: true, relicWeight: 0.5, stat: { spd: 3, crit: 2 },
    fx: { entryHaste: 1 }, text: 'A clean swap attack cuts the wait for the next one from 3 party turns to 2.',
    fx5: { entryHaste: 1, entryRefund: 1 }, text5: 'A clean swap attack recharges in 2 party turns instead of 3. The attacker also gains 1 Focus.', embers: 200 },
  partingMantle: { name: 'Parting Mantle', slot: 'armor', rar: 4, relic: true, bench: true, relicWeight: 0.5, stat: { hp: 90, def: 8, res: 8 },
    fx: { partingWard: 0.06 }, text: 'The first time each fighter swaps out in battle, allies who stay gain a shield worth 6% of that fighter’s max HP. No stacking.',
    fx5: { partingWard: 0.09 }, text5: 'The first time each fighter swaps out in battle, allies who stay gain a shield worth 9% of that fighter’s max HP. No stacking.', embers: 200 },
  relayFlint:   { name: 'Relay Flint', slot: 'charm', rar: 4, relic: true, stat: { spd: 3, hp: 45 },
    fx: { relayFocus: 2 }, text: 'The first time the wearer swaps in or out each fight, the fighter coming in gains 2 Focus.',
    fx5: { relayFocus: 4 }, text5: 'The first time the wearer swaps in or out each fight, the fighter coming in gains 4 Focus.', embers: 200 },
  windHem:      { name: 'Windwoven Cloak', slot: 'armor', rar: 4, relic: true, stat: { hp: 75, def: 8, res: 9 },
    fx: { slipEdge: 0.25 }, text: 'After a clean dodge, the wearer deals 25% more damage on their next action.',
    fx5: { slipEdge: 0.4 }, text5: 'After a clean dodge, the wearer deals 40% more damage on their next action.', embers: 200 },
  kilnHeart:    { name: 'Kiln Heart', slot: 'charm', rar: 4, relic: true, stat: { hp: 60, def: 5 },
    fx: { bankedGuard: 2 }, text: 'Every third clean block in a fight gives the wearer 2 extra Focus.',
    fx5: { bankedGuard: 3 }, text5: 'Every third clean block in a fight gives the wearer 3 extra Focus.', embers: 200 },
  mirrorpane:   { name: 'Mirrorpane Mail', slot: 'armor', rar: 4, relic: true, stat: { hp: 90, def: 8, res: 16 },
    fx: { mirrorSpell: 1 }, text: 'The first magic hit aimed at the wearer in each fight is caught and thrown back at the enemy. They take none of it.',
    fx5: { mirrorSpell: 2 }, text5: 'The first two magic hits aimed at the wearer in each fight are caught and thrown back at the enemy. They take none of them.', embers: 200 },
};

// (2026-12-10) BASE GEAR: everyone starts with something on (the user: "very basic but to make it look like they
// have something on"). One plain weapon, armor and charm each, given when they first join, put on any empty slot.
// Never dropped, never made, never broken down; a Smith on the road can temper them (embers only).
const BASE_GEAR = {
  hero:    { weapon: ['Practice Sword', { str: 3 }], armor: ['Patched Coat', { hp: 15, def: 1 }], charm: ['Lucky Button', { crit: 1 }] },
  mage:    { weapon: ['Old Spellbook', { mag: 3 }], armor: ['Travel Dress', { hp: 10, res: 2 }], charm: ['Spare Ribbon', { spd: 1 }] },
  duelist: { weapon: ['Practice Foil', { str: 2, spd: 1 }], armor: ['Fencing Jacket', { hp: 10, def: 1 }], charm: ['Worn Glove', { crit: 1 }] },
  archer:  { weapon: ['Hunting Bow', { str: 3 }], armor: ['Leather Jerkin', { hp: 10, def: 1 }], charm: ['Lucky Arrowhead', { crit: 1 }] },
  healer:  { weapon: ['Tin Lantern', { mag: 3 }], armor: ['Wool Hood', { hp: 10, res: 2 }], charm: ['Small Bell', { res: 1 }] },
};
for (const who in BASE_GEAR) for (const slot of SLOTS) {
  const [name, stat] = BASE_GEAR[who][slot];
  GEAR['base_' + who + '_' + slot] = Object.assign({ name, slot, rar: 1, base: true, stat, embers: 20 }, slot === 'weapon' || who !== 'hero' ? { who } : { who: 'hero' });
}
// Give everyone who has joined their base pieces (once ever), and put each on if that slot is empty.
function baseGearGive() {
  if (typeof Bank === 'undefined') return;
  for (const who of ['hero'].concat(typeof ROSTER !== 'undefined' ? ROSTER : [])) {
    if (who !== 'hero' && !(typeof rosterOpen === 'function' && rosterOpen(who))) continue;
    for (const slot of SLOTS) {
      const id = 'base_' + who + '_' + slot;
      if (!GEAR[id]) continue;
      let p = Bank.gear.find(q => q.id === id);
      if (!p) { p = { uid: Bank.uid++, id, lv: 0 }; Bank.gear.push(p); const W = Bank.wornOf(who); if (!Bank.piece(W[slot])) W[slot] = p.uid; }
    }
  }
}

// A blueprint and a relic are items while they are in the pack (items.js sorts and draws them).
for (const id in GEAR) {
  const G = GEAR[id];
  if (G.relic) ITEMS['relic_' + id] = { name: 'Relic: ' + G.name, rar: G.rar, kind: 'relic', gear: id };
  else if (!G.known && !G.base) ITEMS['bp_' + id] = { name: 'Blueprint: ' + G.name, rar: G.rar, kind: 'print', gear: id };
}

// The blueprints an enemy of this tier can still drop: Rare ones from normal enemies, Rare and Epic from
// elites, and from a boss the rarest kinds first (Epic and up; anything left when those are all found).
function printPool(tier, have = {}) {
  const bench = typeof Run !== 'undefined' && Run.s && (Run.s.party || []).length > PARTY_MAX;
  const left = Object.keys(GEAR).filter(id => (!GEAR[id].bench || bench) && !GEAR[id].known && !GEAR[id].relic && !GEAR[id].base && !have[id] && (!GEAR[id].who || GEAR[id].who === 'hero' || typeof rosterOpen !== 'function' || rosterOpen(GEAR[id].who)));          // (2026-12-23) a bow's came before the archer had joined, and the Forge had no page for it
  if (tier === 'boss') { const top = left.filter(id => GEAR[id].rar >= 3); return top.length ? top : left; }
  return left.filter(id => GEAR[id].rar === 2 || (tier === 'elite' && GEAR[id].rar === 3));
}
// A relic not yet owned (x: a number from 0 to 1), or null when all are.
function relicPick(x, have = {}) {
  // (v0.86.1) only one someone in the party can wear: a member's own relic waits until they have joined
  const bench = typeof Run !== 'undefined' && Run.s && (Run.s.party || []).length > PARTY_MAX;
  const left = Object.keys(GEAR).filter(id => (!GEAR[id].bench || bench) && GEAR[id].relic && !GEAR[id].sable && !GEAR[id].own && !have[id] && (!GEAR[id].who || GEAR[id].who === 'hero' || typeof rosterOpen !== 'function' || rosterOpen(GEAR[id].who)));
  // (2026-12-15, the user: when Simon joined, "his relic options dont appear ... only ash and sophie relics appear": his one
  // relic was one of nine) the own relic of each fighter on this run, Ash's too, comes up three times as often as one for anyone
  const run = typeof Run !== 'undefined' && Run.s ? ['hero'].concat((Run.s.party || []).map(p => p.kind)) : null;
  return relicRoll(x, left, run);
}
// Borrowing uses the same rarity weights without the bonus for a fighter's own gear.
function relicRoll(x, left, run = null) {
  const wt = id => (GEAR[id].relicWeight || 1) * (run && GEAR[id].who !== undefined ? (run.includes(GEAR[id].who) ? 3 : 1) : run && GEAR[id].slot === 'weapon' ? 3 : 1);
  if (!left.length) return null;
  let sum = left.reduce((n, id) => n + wt(id), 0), at = x * sum;
  for (const id of left) { at -= wt(id); if (at < 0) return id; }
  return left[left.length - 1];
}

// ---------------------------------------------------------------- what a piece gives

// Its stats at a temper level. Each step adds about 8% of the stat; the piece's first stat always
// gains at least 1 a step, so no step is empty.
// Levels 0..5 are temper. Later steps are permanent ascensions, carried by the
// same piece through Bank, the run snapshot, camp transfers and the Collector.
const ASCEND = [
  { name: 'I',   embers: 125, power: 24, hp: 155, guard: 14 },
  { name: 'II',  embers: 250, power: 36, hp: 245, guard: 21 },
  { name: 'III', embers: 400, power: 48, hp: 340, guard: 29 },
  { name: 'IV',  embers: 600, power: 60, hp: 440, guard: 37 },
];
const gearLimit = G => TEMPER_MAX + (G.slot === 'weapon' || G.slot === 'armor' ? ASCEND.length : 0);
function gearSuffix(lv) {
  const rank = ASCEND[lv - TEMPER_MAX - 1];
  return !lv ? '' : rank ? ' +' + TEMPER_MAX + ' ' + rank.name : ' +' + lv;
}
function nextAscension(p) {
  const G = GEAR[p.id], rank = p.lv - TEMPER_MAX + 1;
  if (!G || rank < 1 || p.lv >= gearLimit(G)) return null;
  const step = ASCEND[rank - 1];
  return { ...step, rank, locked: !Bank.story['cleared' + rank] };
}
function gearStat(G, lv = 0) {
  const rank = Math.max(0, Math.min(lv, gearLimit(G)) - TEMPER_MAX);
  lv = Math.min(lv, TEMPER_MAX);
  const out = {};
  Object.keys(G.stat).forEach((k, i) => { out[k] = G.stat[k] + Math.max(Math.round(G.stat[k] * TEMPER_STEP * lv), i === 0 ? lv : 0); });
  if (rank) {
    // Narrow the gap without erasing differences. Only scale the main weapon
    // stat or existing armor defenses. Speed, crit and all perks stay intact.
    const t = ASCEND[rank - 1];
    const lift = (key, target, step) => {
      const v = out[key];
      if (v) out[key] = v + rank * step + Math.ceil(Math.max(0, target - v - rank * step) * 0.88);
    };
    if (G.slot === 'weapon') lift(['mage', 'healer'].includes(G.who) ? 'mag' : 'str', t.power, 1);
    else { lift('hp', t.hp, 10); lift('def', t.guard, 1); lift('res', t.guard, 1); }
  }
  return out;
}
const gearFx = (G, lv = 0) => (lv >= TEMPER_MAX && G.fx5 ? G.fx5 : G.fx) || null;
const gearText = (G, lv = 0) => (lv >= TEMPER_MAX && G.text5 ? G.text5 : G.text) || '';
const gearName = p => GEAR[p.id].name + gearSuffix(p.lv);
// "STR +14  ·  CRIT DMG +10%"
const statText = (k, v) => STAT_NAME[k] + ' +' + v + (k === 'crit' || k === 'cdmg' ? '%' : '');

// Everything a set of pieces ([{ id, lv }]) adds: stats (hp among them) and the changes to a fight.
function gearTotals(pieces) {
  const stat = {}, mods = {};
  for (const p of pieces) {
    const G = GEAR[p.id], S = gearStat(G, p.lv), fx = gearFx(G, p.lv);
    for (const k in S) stat[k] = (stat[k] || 0) + S[k];
    for (const k in fx || {}) modAdd(mods, k, fx[k]);
  }
  return { stat, mods };
}

// ---------------------------------------------------------------- the forge's rules

// What the next temper step costs: more of the piece's most plentiful material, and embers. A relic has
// no recipe, so it takes embers alone.
function temperCost(G, lv) {
  const part = G.last ? G.last[lv - (TEMPER_MAX - 2)] : null;          // (an elite's own piece, js/gear-trophies.js: embers alone up to +3, then its rarer parts)
  return { needs: G.last ? (part ? [[part, 1]] : []) : G.needs ? [[G.needs[0][0], 1 + Math.ceil(lv / 2)]] : [], embers: Math.round((G.embers * 0.15 * (lv + 1)) / 5) * 5 };
}
// What breaking a piece down returns: half of each material, and at least one of the most plentiful.
function breakYield(G) {
  return (G.needs || []).map(([id, n], i) => [id, Math.max(Math.floor(n / 2), i === 0 ? 1 : 0)]).filter(e => e[1] > 0);
}

const Forge = {
  // Can the bank pay this? Returns null, or what is missing in words.
  short(needs, embers) {
    for (const [id, n] of needs) if ((Bank.items[id] || 0) < n) return 'Not enough ' + ITEMS[id].name;
    return Bank.embers < embers ? 'Not enough embers' : null;
  },
  pay(needs, embers) {
    for (const [id, n] of needs) { Bank.items[id] -= n; if (Bank.items[id] <= 0) delete Bank.items[id]; }
    Bank.embers -= embers;
  },
  // Each returns null when done, or why not.
  craft(id) {
    const G = GEAR[id];
    if (!G || G.relic || !Bank.knows(id)) return 'No blueprint';
    const no = this.short(G.needs, G.embers);
    if (no) return no;
    this.pay(G.needs, G.embers);
    const p = { uid: Bank.uid++, id, lv: 0 };
    Bank.gear.push(p);
    { const W = Bank.wornOf(G.slot === 'weapon' ? G.who || 'hero' : 'hero'); if (!Bank.piece(W[G.slot])) W[G.slot] = p.uid; }      // an empty slot (its owner's, for a weapon): put it straight on
    Bank.save();
    return null;
  },
  temper(uid) {
    const p = Bank.piece(uid);
    if (!p) return 'Nothing there';
    if (p.lv >= TEMPER_MAX) return 'Already at +' + TEMPER_MAX;
    const C = temperCost(GEAR[p.id], p.lv), no = this.short(C.needs, C.embers);
    if (no) return no;
    this.pay(C.needs, C.embers);
    p.lv++;
    Bank.save();
    return null;
  },
  ascend(uid, rank) {
    const p = Bank.piece(uid), a = p && nextAscension(p);
    if (!a || a.rank !== rank) return 'No ascension available';
    if (a.locked) return 'Clear Area ' + a.rank + ' to ascend this piece';
    const no = this.short([], a.embers);
    if (no) return no;
    this.pay([], a.embers);
    p.lv++;
    Bank.save();
    return null;
  },
  breakDown(uid) {
    const p = Bank.piece(uid);
    if (!p) return 'Nothing there';
    if (GEAR[p.id].relic) return 'A relic cannot be broken down';
    if (GEAR[p.id].base) return 'Base gear stays with its owner';
    if (Bank.wearer(uid)) return 'Take it off first';
    for (const [id, n] of breakYield(GEAR[p.id])) Bank.add(id, n);
    Bank.gear = Bank.gear.filter(q => q !== p);
    Bank.save();
    return null;
  },
  wear(slot, uid) {
    // (a piece someone else has on comes off them)
    if (slot === 'charm2') return Strap.wear(uid);
    if (uid) { const by = Bank.wearer(uid); if (by) { const W = Bank.wornOf(by); for (const s in W) if (W[s] === uid && (by !== Bank.who || s !== slot)) W[s] = null; } }
    Bank.worn[slot] = uid;
    if (slot === 'charm' && uid && Bank.worn.charm2 && Bank.piece(Bank.worn.charm2).id === Bank.piece(uid).id) Bank.worn.charm2 = null;          // (never two of the same)
    Bank.save();
  },
  // three of a part for one of its monster's next grade (items.js)
  trade(id) {
    const to = tradeOf(id);
    if (!to) return 'Nothing to trade it into';
    if ((Bank.items[id] || 0) < TRADE_N) return 'It takes ' + TRADE_N + ' ' + ITEMS[id].name;
    this.pay([[id, TRADE_N]], 0);
    Bank.add(to, 1);
    Bank.save();
    return null;
  },
};

// The pieces worn now, as plain data a run can keep: [{ id, lv }].
const wearSlots = kind => (Bank.wornOf(kind).charm2 ? SLOTS.concat('charm2') : SLOTS);          // (the slots they have something in or could)
const wornNowOf = kind => wearSlots(kind).map(s => Bank.piece(Bank.wornOf(kind)[s])).filter(Boolean).map(p => ({ id: p.id, lv: p.lv }));
const wornNow = () => wornNowOf(Bank.who);
// The hero's health and stats with a set of pieces on (no boons): { hp, st }.
function heroWith(pieces) { return fighterWith('hero', pieces); }
// (v0.26.0) anyone's
function fighterWith(kind, pieces) {
  const K = KITS[kind], T = gearTotals(pieces), st = Object.assign({}, STATS0, K.stats);
  for (const k in T.stat) if (k !== 'hp') st[k] += T.stat[k];
  // (v0.41.0) and what their levels have added (js/levels.js)
  const hp = typeof Levels !== 'undefined' ? Levels.addTo(kind, K.hp, st) : K.hp;
  return { hp: hp + (T.stat.hp || 0), st, mods: T.mods };
}
