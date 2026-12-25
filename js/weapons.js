'use strict';
// Weapons (v0.41.0, docs/plan/done/13 section 1). The user, 2026-12-06: "how hard would it be to give each weapon their
// own design so the player can see a different weapon when they craft it? without ruining animations", then "lets get
// the whole leveling system built and swords and items for all chars, at least 10 designs".
//
//  - Every fighter now has at least ten weapons to make or find: more GEAR entries (the same rules as gear.js), each
//    with an effect the fight already knows (FIGHT_MODS).
//  - Every weapon has its own look (WEAPON_LOOKS). A weapon is never a picture: it is drawn every frame from the rig,
//    so a look is only numbers on the same line. It keeps its owner's length (within about a tenth), so the slash arcs
//    and where blows land don't move; its outline, guard, colours, glow and trim are free.
//  - Looks.of(kind) is the look of what that fighter wears now (Bank), or Looks.over[kind] while the forge or the Gate
//    shows a piece on them.
// Nothing here touches the page at load: tools/check.js loads it.

const NEW_WEAPONS = {
  // Five mid-run build choices. These blueprints use the usual elite pool.
  cinderfang: { name: 'Cinderfang', slot: 'weapon', rar: 3, stat: { str: 19, mag: 7 },
    fx: { heatPay: 2 }, text: 'Once per fight, pay 2 Heat per Focus for the first skill you can cover in full.',
    needs: [['emberShard', 3], ['hookedTusk', 1], ['runedStone', 1]], embers: 220 },
  prismCodex: { name: 'Prism Codex', slot: 'weapon', who: 'mage', rar: 3, stat: { mag: 21, res: 4 },
    fx: { prism: 0.5 }, text: 'Cast 3 different elements. The next damaging spell deals 50% more, then start over.',
    needs: [['stormGlass', 2], ['frostBloom', 2], ['emberShard', 1]], embers: 220 },
  curtainCall: { name: 'Curtain Call', slot: 'weapon', who: 'duelist', rar: 3, bench: true, stat: { str: 19, spd: 2 },
    fx: { arrivalMarks: 2 }, text: 'When he swaps in, put 2 Marks on the entry target, even while the free hit recharges.',
    needs: [['redCrest', 1], ['duskFeather', 3], ['boarIvory', 1]], embers: 220 },
  returningWind: { name: 'Returning Wind', slot: 'weapon', who: 'archer', rar: 3, bench: true, stat: { str: 20, crit: 3 },
    fx: { arrivalAim: 1 }, text: 'She gains 1 Steady on swapping in, before her entry attack.',
    needs: [['hookedTalon', 2], ['duskFeather', 3], ['stormGlass', 1]], embers: 220 },
  hearthsong: { name: 'Hearthsong', slot: 'weapon', who: 'healer', rar: 3, bench: true, stat: { mag: 20, hp: 45 },
    fx: { benchMend: 0.4 }, text: 'Her healing spells also give the most injured reserve 40% of the largest heal.',
    needs: [['brineHeart', 1], ['emberShard', 2], ['shellScale', 2]], embers: 220 },
  // ---- the hero's swords: two more (he has eight and a relic)
  rimefang:    { name: 'Rimefang', slot: 'weapon', rar: 2, stat: { str: 11, mag: 6 },
    fx: { dodgeFocus: 1 }, text: 'A dodge in time gives him 1 Focus.', fx5: { dodgeFocus: 2 }, text5: 'A dodge in time gives him 2 Focus.',
    needs: [['duskFeather', 2], ['frostBloom', 2], ['hookedTalon', 1]], embers: 85 },
  tidecleaver: { name: 'Tidecleaver', slot: 'weapon', rar: 3, stat: { str: 18, def: 6 },
    fx: { blockStag: 1.6 }, text: 'His clean blocks fill the stagger bar 60% more.', fx5: { blockStag: 2 }, text5: 'His clean blocks fill the stagger bar twice as much.',
    needs: [['shellScale', 3], ['tidePlate', 2], ['brineHeart', 1]], embers: 210 },

  // ---- the mage's grimoires
  hideAlmanac:  { name: 'Hide-bound Almanac', slot: 'weapon', who: 'mage', rar: 1, known: true, stat: { mag: 4, res: 3 },
    needs: [['bristleHide', 3]], embers: 25 },
  shellPsalter: { name: 'Shell Psalter', slot: 'weapon', who: 'mage', rar: 2, stat: { mag: 12, def: 4 },
    fx: { wardMul: 1.35 }, text: 'Her wards are 35% stronger.', fx5: { wardMul: 1.6 }, text5: 'Her wards are 60% stronger.',
    needs: [['shellScale', 3], ['tidePlate', 1]], embers: 85 },
  frostCodex:   { name: 'Frostleaf Codex', slot: 'weapon', who: 'mage', rar: 2, stat: { mag: 13, spd: 1 },
    fx: { dodgeFocus: 1 }, text: 'A dodge in time gives her 1 Focus.', fx5: { dodgeFocus: 2 }, text5: 'A dodge in time gives her 2 Focus.',
    needs: [['duskFeather', 2], ['frostBloom', 2]], embers: 85 },
  stormFolio:   { name: 'Stormglass Folio', slot: 'weapon', who: 'mage', rar: 2, stat: { mag: 11, crit: 4 },
    fx: { killFocus: 1 }, text: 'When she knocks out an enemy, she gets 1 Focus.', fx5: { killFocus: 2 }, text5: 'When she knocks out an enemy, she gets 2 Focus.',
    needs: [['stormGlass', 2], ['hookedTalon', 1]], embers: 90 },
  crestGrimoire: { name: 'Crest Grimoire', slot: 'weapon', who: 'mage', rar: 3, stat: { mag: 20, res: 6 },
    fx: { startFocus: 2 }, text: 'She starts each fight with 2 more Focus.', fx5: { startFocus: 3 }, text5: 'She starts each fight with 3 more Focus.',
    needs: [['duskFeather', 3], ['redCrest', 1], ['emberShard', 1]], embers: 200 },
  tideTome:     { name: 'Tidebound Tome', slot: 'weapon', who: 'mage', rar: 3, stat: { mag: 18, hp: 50 },
    fx: { critHeal: 0.06 }, text: 'A critical hit heals her for 6% of her max HP, once per turn.', fx5: { critHeal: 0.1 }, text5: 'A critical hit heals her for 10% of her max HP, once per turn.',
    needs: [['tidePlate', 2], ['brineHeart', 1]], embers: 210 },
  heartGrimoire: { name: 'Heartlight Grimoire', slot: 'weapon', who: 'mage', rar: 4, stat: { mag: 28, res: 8 },
    fx: { odRate: 0.3 }, text: 'Her ultimate ring fills 30% faster.', fx5: { odRate: 0.5 }, text5: 'Her ultimate ring fills 50% faster.',          // (v0.62.0: was less Focus)
    needs: [['lightMote', 2], ['bossTrophy', 1], ['heartstone', 1]], embers: 500 },
  starCanticle: { name: 'Starfall Canticle', slot: 'weapon', who: 'mage', rar: 5, stat: { mag: 36, res: 6, crit: 6 },
    fx: { skillMul: 1.15 }, text: 'Her skills and ultimate deal 15% more.',
    fx5: { skillMul: 1.2 }, text5: 'Her skills and ultimate deal 20% more.',
    needs: [['bossTrophy', 1], ['heartstone', 1], ['firstFlame', 1]], embers: 1000 },

  // ---- the duelist's rapiers
  featherEpee:  { name: 'Featherweight Epee', slot: 'weapon', who: 'duelist', rar: 1, known: true, stat: { str: 3, spd: 1, crit: 2 },
    needs: [['duskFeather', 3]], embers: 25 },
  shellRapier:  { name: 'Shellguard Rapier', slot: 'weapon', who: 'duelist', rar: 2, stat: { str: 9, def: 4 },
    fx: { thorn: 1 }, text: 'When he blocks a hit in time, the attacker takes as much damage as the hit would have done.', fx5: { thorn: 1.5 }, text5: 'When he blocks a hit in time, the attacker takes one and a half times the damage the hit would have done.',
    needs: [['shellScale', 3], ['tidePlate', 1]], embers: 85 },
  runeSmallsword: { name: 'Runed Smallsword', slot: 'weapon', who: 'duelist', rar: 2, stat: { str: 10, crit: 4 },
    fx: { firstMul: 0.4 }, text: 'His first attack in each fight deals 40% more.', fx5: { firstMul: 0.7 }, text5: 'His first attack in each fight deals 70% more.',
    needs: [['runedStone', 3], ['emberShard', 1]], embers: 90 },
  frostNeedle:  { name: 'Frost Needle', slot: 'weapon', who: 'duelist', rar: 2, stat: { str: 9, spd: 2 },
    fx: { dodgeHaste: 1 }, text: 'A dodge in time gives him Haste for 1 turn.', fx5: { dodgeHaste: 2 }, text5: 'A dodge in time gives him Haste for 2 turns.',
    needs: [['frostBloom', 2], ['hookedTalon', 1]], embers: 85 },
  crestSabre:   { name: 'Crimson Crest Sabre', slot: 'weapon', who: 'duelist', rar: 3, stat: { str: 18, crit: 6 },
    fx: { goldMark: 0.5 }, text: 'A golden Mark counts as 2.5 Marks when spent, not 2.', fx5: { goldMark: 1 }, text5: 'A golden Mark counts as 3 Marks when spent, not 2.',
    needs: [['hookedTalon', 2], ['redCrest', 1]], embers: 200 },
  ivoryColiche: { name: 'Ivory Colichemarde', slot: 'weapon', who: 'duelist', rar: 3, stat: { str: 20, cdmg: 10 },
    fx: { lowFoeMul: 0.35 }, text: 'His hits on an enemy below 25% HP deal 35% more damage.', fx5: { lowFoeMul: 0.55 }, text5: 'His hits on an enemy below 25% HP deal 55% more damage.',
    needs: [['hookedTusk', 2], ['boarIvory', 1]], embers: 210 },
  heartsting:   { name: 'Heartsting', slot: 'weapon', who: 'duelist', rar: 4, stat: { str: 26, crit: 10 },
    fx: { openCrit: 1 }, text: 'His first clean hit on each enemy is a critical hit.', fx5: { openCrit: 1, critFocus: 1 }, text5: 'His first clean hit on each enemy is a critical hit. A critical hit gives him 1 Focus, once per turn.',
    needs: [['redCrest', 1], ['bossTrophy', 1], ['heartstone', 1]], embers: 500 },
  lastLight:    { name: 'Last Light', slot: 'weapon', who: 'duelist', rar: 5, stat: { str: 34, crit: 8, spd: 3 },
    fx: { reapMore: 0.15, critBroken: 1 }, text: 'His finishers deal 15% more for each Mark. Every clean press of his on a broken enemy is a critical hit.',
    fx5: { reapMore: 0.24, critBroken: 1 }, text5: 'His finishers deal 24% more for each Mark. Every clean press of his on a broken enemy is a critical hit.',
    needs: [['bossTrophy', 1], ['heartstone', 1], ['firstFlame', 1]], embers: 1000 },

  // ---- the archer's bows
  quillBow:     { name: 'Quill Shortbow', slot: 'weapon', who: 'archer', rar: 1, known: true, stat: { str: 3, crit: 3 },
    needs: [['duskFeather', 3]], embers: 25 },
  talonLongbow: { name: 'Talon Longbow', slot: 'weapon', who: 'archer', rar: 2, stat: { str: 11, crit: 3 },
    fx: { steadyMore: 0.07 }, text: 'Each point of Steady adds 7% more to her shots.', fx5: { steadyMore: 0.12 }, text5: 'Each point of Steady adds 12% more to her shots.',
    needs: [['duskFeather', 3], ['hookedTalon', 2]], embers: 85 },
  shellbackBow: { name: 'Shellback Bow', slot: 'weapon', who: 'archer', rar: 2, stat: { str: 10, def: 4 },
    fx: { steadyKeep: 1 }, text: 'A missed release halves her Steady instead of losing it all.', fx5: { steadyKeep: 1, steadyStart: 1 }, text5: 'A missed release halves her Steady instead of losing it all. She starts each fight with 1 Steady.',
    needs: [['shellScale', 3], ['tidePlate', 1]], embers: 85 },
  galeRecurve:  { name: 'Gale Recurve', slot: 'weapon', who: 'archer', rar: 2, stat: { str: 10, spd: 2 },
    fx: { breakFocus: 2 }, text: 'When she breaks an enemy, she gets 2 Focus.', fx5: { breakFocus: 4 }, text5: 'When she breaks an enemy, she gets 4 Focus.',
    needs: [['stormGlass', 2], ['hookedTalon', 1]], embers: 90 },
  runeWarbow:   { name: 'Runed Warbow', slot: 'weapon', who: 'archer', rar: 3, stat: { str: 20, crit: 4 },
    fx: { stagMul: 1.25 }, text: 'Her shots fill the stagger bar 25% faster.', fx5: { stagMul: 1.4 }, text5: 'Her shots fill the stagger bar 40% faster.',
    needs: [['ironBand', 2], ['runeCore', 1]], embers: 210 },
  crestBow:     { name: 'Crestfeather Bow', slot: 'weapon', who: 'archer', rar: 3, stat: { str: 18, crit: 8 },
    fx: { primed: 0.35 }, text: 'After she counters, she deals 35% more on her next turn.', fx5: { primed: 0.55 }, text5: 'After she counters, she deals 55% more on her next turn.',
    needs: [['duskFeather', 4], ['redCrest', 1]], embers: 200 },
  heartstring:  { name: 'Heartstring', slot: 'weapon', who: 'archer', rar: 4, stat: { str: 26, crit: 10 },
    fx: { critFocus: 1 }, text: 'A critical hit gives her 1 Focus, once per turn.', fx5: { critFocus: 2 }, text5: 'A critical hit gives her 2 Focus, once per turn.',
    needs: [['hookedTalon', 2], ['bossTrophy', 1], ['heartstone', 1]], embers: 500 },
  dawnpiercer:  { name: 'Dawnpiercer', slot: 'weapon', who: 'archer', rar: 5, stat: { str: 34, crit: 10, spd: 2 },
    fx: { steadyMore: 0.12, steadyStart: 2 }, text: 'Each point of Steady adds 12% more to her shots. She starts each fight with 2 Steady.',
    fx5: { steadyMore: 0.18, steadyStart: 3 }, text5: 'Each point of Steady adds 18% more to her shots. She starts each fight with 3 Steady.',
    needs: [['bossTrophy', 1], ['heartstone', 1], ['firstFlame', 1]], embers: 1000 },

  // ---- the healer's lanterns
  hideLantern:  { name: 'Hide-wrapped Lantern', slot: 'weapon', who: 'healer', rar: 1, known: true, stat: { hp: 30, mag: 4 },
    needs: [['bristleHide', 3]], embers: 25 },
  shellLamp:    { name: 'Shell Lamp', slot: 'weapon', who: 'healer', rar: 2, stat: { mag: 11, def: 4 },
    fx: { braceHeal: 0.12 }, text: 'When she braces, she heals 12% of her max HP.', fx5: { braceHeal: 0.2 }, text5: 'When she braces, she heals 20% of her max HP.',
    needs: [['shellScale', 3], ['tidePlate', 1]], embers: 85 },
  frostLantern: { name: 'Frost Glass Lantern', slot: 'weapon', who: 'healer', rar: 2, stat: { mag: 12, res: 4 },
    fx: { chimeStart: 2 }, text: 'She starts each fight with 2 Resonance.', fx5: { chimeStart: 3 }, text5: 'She starts each fight with 3 Resonance.',
    needs: [['runedStone', 2], ['frostBloom', 2]], embers: 85 },
  featherCenser: { name: 'Feather Censer', slot: 'weapon', who: 'healer', rar: 2, stat: { mag: 10, spd: 2 },
    fx: { songMore: 1 }, text: 'When she sings a song with every press clean, she gets 1 more Resonance.', fx5: { songMore: 2 }, text5: 'When she sings a song with every press clean, she gets 2 more Resonance.',
    needs: [['duskFeather', 3], ['hookedTalon', 1]], embers: 85 },
  ivoryBell:    { name: 'Ivory Bell-Lantern', slot: 'weapon', who: 'healer', rar: 3, stat: { mag: 18, hp: 60 },
    fx: { songFocus: 1 }, text: 'A song of hers with every press clean gives everyone 1 Focus.', fx5: { songFocus: 2 }, text5: 'A song of hers with every press clean gives everyone 2 Focus.',
    needs: [['hookedTusk', 2], ['boarIvory', 1]], embers: 200 },
  brineLantern: { name: 'Brine Lantern', slot: 'weapon', who: 'healer', rar: 3, stat: { mag: 20, res: 6 },
    fx: { killHeal: 0.12 }, text: 'When she knocks out an enemy, she heals 12% of her max HP.', fx5: { killHeal: 0.2 }, text5: 'When she knocks out an enemy, she heals 20% of her max HP.',
    needs: [['tidePlate', 2], ['brineHeart', 1]], embers: 210 },
  heartLantern: { name: 'Heartflame Lantern', slot: 'weapon', who: 'healer', rar: 4, stat: { mag: 26, hp: 80 },
    fx: { lastStand: 1 }, text: 'Once per fight, each fighter survives a hit that would knock them out, with 1 HP.', fx5: { lastStand: 1, fallFocus: 1 }, text5: 'Once per fight, each fighter survives a hit that would knock them out, with 1 HP. When someone falls, the others get 1 Focus.',
    needs: [['lightMote', 2], ['bossTrophy', 1], ['heartstone', 1]], embers: 500 },
  daystar:      { name: 'Daystar Lantern', slot: 'weapon', who: 'healer', rar: 5, stat: { mag: 34, hp: 100, res: 8 },
    fx: { glowMore: 0.9, songFocus: 1 }, text: "Her lantern's heal each turn is 90% stronger. A song of hers with every press clean gives everyone 1 Focus.",
    fx5: { glowMore: 1.2, songFocus: 2 }, text5: "Her lantern's heal each turn is 120% stronger. A song of hers with every press clean gives everyone 2 Focus.",
    needs: [['bossTrophy', 1], ['heartstone', 1], ['firstFlame', 1]], embers: 1000 },
};
// (plan 21) Sable's blade: a relic only beating her gives (never found, never made). For the duelist, as plan 21 says.
NEW_WEAPONS.seamcutter = { name: 'Seamcutter', slot: 'weapon', who: 'duelist', rar: 4, relic: true, sable: true, stat: { str: 28, spd: 3, crit: 6 },
  fx: { dodgeFocus: 1, dodgeHaste: 1 }, text: 'A dodge in time gives him 1 Focus and 1 turn of Haste.',
  fx5: { dodgeFocus: 2, dodgeHaste: 1 }, text5: 'A dodge in time gives him 2 Focus and 1 turn of Haste.', embers: 200 };
// (plan 35) relic weapons that change how one of the party plays (the user: "some more unique selections of relics");
// found whole, like the others (their rules: js/engine.js sigAfter; their moments on screen: js/sigfx.js)
Object.assign(NEW_WEAPONS, {
  stormLens:   { name: 'Stormglass Lens', slot: 'weapon', who: 'mage', rar: 4, relic: true, stat: { mag: 26, crit: 6 },
    fx: { lensBreak: 0.33 }, text: 'When one of her spells breaks an enemy, lightning fills every other enemy\'s stagger bar by a third. If it is alone, its next bar starts a third full.',
    fx5: { lensBreak: 0.5 }, text5: 'When one of her spells breaks an enemy, lightning fills every other enemy\'s stagger bar by half. If it is alone, its next bar starts half full.', embers: 200 },
  wyrmchain:   { name: 'Wyrmchain Foil', slot: 'weapon', who: 'duelist', rar: 4, relic: true, stat: { str: 26, crit: 8 },
    fx: { chainThird: 1 }, text: 'Every third clean hit in one of his attacks strikes another enemy too, just as hard. A lone enemy gets hit twice.',
    fx5: { chainThird: 1.5 }, text5: 'Every third clean hit in one of his attacks strikes another enemy too, for 50% more. A lone enemy gets hit twice.', embers: 200 },
  thornstring: { name: 'Thornstring', slot: 'weapon', who: 'archer', rar: 4, relic: true, stat: { str: 24, def: 6 },
    fx: { thornShot: 0.6 }, text: "When an enemy's hit gets through to her, she shoots back at once, for 60% of her Loose's damage.",
    fx5: { thornShot: 0.9 }, text5: "When an enemy's hit gets through to her, she shoots back at once, for 90% of her Loose's damage.", embers: 200 },
  mothGlass:   { name: 'Moth-Glass Lantern', slot: 'weapon', who: 'healer', rar: 4, relic: true, stat: { mag: 24, res: 8 },
    fx: { mothBlind: 2 }, text: 'When she blocks a hit cleanly, the attacker gets Blind for 2 turns.',
    fx5: { mothBlind: 3 }, text5: 'When she blocks a hit cleanly, the attacker gets Blind for 3 turns.', embers: 200 },
});
Object.assign(GEAR, NEW_WEAPONS);
for (const id in NEW_WEAPONS) {
  const G = GEAR[id];
  if (G.relic) ITEMS['relic_' + id] = { name: 'Relic: ' + G.name, rar: G.rar, kind: 'relic', gear: id };
  else if (!G.known) ITEMS['bp_' + id] = { name: 'Blueprint: ' + G.name, rar: G.rar, kind: 'print', gear: id };
}

// ---------------------------------------------------------------- the looks

// Hero's swords: the blade's outline (half: [where along it 0..1, half its width, (its back edge)]), where the ember
// core runs, and the colours of the steel (dark .. highlight), guard, grip and core. (The rig, the guard's shape and
// the pommel are his; drawn by the same code as the sword he had, gc/hunter.js hunterSword.)
// Party: their own few numbers (each fighter's draw reads them).
const WEAPON_LOOKS = {
  cinderfang: {
    blade: { half: [[0,1.2],[0.08,2.1],[0.33,1.9],[0.43,3.3,1],[0.48,1.6],[0.66,3.1,1.2],[0.69,1.4],[0.84,2.8,0.8],[1,0.1]], core: [0.08,0.81] },
    steel: ['#1f1521','#592335','#ce4532','#ffd991'], guard: ['#552222','#a24c27','#f8b750'], grip: '#833631', soul: ['#aa1c0c','#ff7e16','#fff384'], x: ['tusks','spikes'] },
  prismCodex: {
    cover: ['#141337','#373381','#7460cc','#d3b1ff'], trim: ['#145071','#16afae','#6be7db','#edffff'],
    page: ['#5a608f','#9097c9','#bae5ed','#ffffff'], corners: 'studs', shape: 'shard', emblem: 'gem', w: 1.16, h: 1.08, x: ['prisms'] },
  curtainCall: {
    len: 28, w: 0.9, blade: 'tri', guard: 'swept', steel: ['#23162f','#845883','#ffc9ba','#fff4da'],
    guardC: ['#6d3310','#b67427','#f5ba51','#fffba1'], ribbon: ['#4a0522','#9d1237','#ea374b','#ffb281'] },
  returningWind: {
    wood: ['#132638','#1b6471','#4ca196','#a2ffd3'], tips: ['#344154','#7884ba','#b1d2e2','#e2fff5'],
    grip: ['#431822','#965430','#eda74b','#ffeabc'], len: 14, bend: 3.6, flex: 1.35, x: ['fletch','blades'] },
  hearthsong: {
    wood: ['#2f1628','#964438','#d47b52','#ffdd92'], brass: ['#46223b','#ab6247','#f1bc73','#fff1b3'],
    lamp: ['#d83d22','#ff9d36','#ffdd75','#ffffe2'], crook: 'crescent', cage: 'house', bells: 2 },
  // The five first weapons keep a deliberately plain workshop silhouette.
  base_hero_weapon: {
    blade: { half: [[0, 1.3], [0.09, 2.2], [0.77, 2.2], [0.83, 1.65], [0.94, 1.65], [1, 1]], core: [0.16, 0.72] },
    steel: ['#34231d','#835235','#d09859','#ffe7b9'], guard: ['#32272b','#61535c','#baaba1'], grip: '#773c27', soul: ['#563322','#9b603d','#e7be86'], x: ['wrap'] },
  base_mage_weapon: {
    cover: ['#261d27','#553036','#965449','#d18459'], trim: ['#573527','#ae6f3d','#e3b270','#ffe7ae'],
    corners: 'studs', emblem: 'none', shape: 'thick', w: 1.06, h: 0.81, x: ['strap','tabs'], page: ['#86613c','#b18959','#dfbf8b','#fff3ce'] },
  base_duelist_weapon: {
    len: 24, w: 0.76, blade: 'needle', guard: 'swept', steel: ['#302438','#866c68','#c9b1a1','#ffefd1'],
    guardC: ['#49291d','#975737','#ce8b52','#ffe1a0'] },
  base_archer_weapon: {
    wood: ['#301912','#75412b','#b57642','#ebc088'], tips: ['#292423','#695941','#aea077','#f2e0bf'],
    grip: ['#261918','#663b29','#aa6840','#edc48e'], wraps: 3, len: 11.8, bend: 3.9, flex: 0.8, x: ['bindings'] },
  base_healer_weapon: {
    wood: ['#2e211d','#634333','#a4744e','#ebb371'], brass: ['#243032','#536565','#97a5a0','#d6e6dc'],
    lamp: ['#a74d1c','#ea8f2c','#ffcf62','#fff6bd'], cage: 'tin', crook: 'ring', wrap: true, bells: 0 },
  // ---------------------------------------------------------------- swords
  // (none: his own straight blade with the ember core, GCH.pal)
  hideEdge:    { blade: { half: [[0, 1.0], [0.06, 1.7], [0.82, 1.7], [0.94, 1.2], [1, 0.3]], core: [0.14, 0.5] },
    steel: ['#0e0c0c', '#3a3430', '#8a8078', '#e8dcd0'], guard: ['#3a2416', '#7a5232', '#c8945a'], grip: '#5a3820', soul: ['#5a1c10', '#a8461e', '#f0a060'] },
  quillSabre:  { blade: { half: [[0, 0.9], [0.05, 1.3], [0.55, 1.4], [0.86, 1.8, 0.9], [1, 0.1, 0.4]], core: [0.1, 0.7] },
    steel: ['#0c0a14', '#2c2840', '#8a84a8', '#f0ecff'], guard: ['#1c1830', '#4a4070', '#a898d8'], grip: '#2a2240', soul: ['#4a1c6a', '#9a5ad8', '#e8d0ff'] },
  tuskblade:   { blade: { half: [[0, 1.0], [0.05, 1.9], [0.6, 2.0], [0.86, 2.5, 1.1], [1, 0.2, 0.6]], core: [0.12, 0.62] },
    steel: ['#2a2018', '#7a6a52', '#d8ccb0', '#fff8e8'], guard: ['#2a1a10', '#5a3c24', '#9a7048'], grip: '#3a2416', soul: ['#7a3a10', '#e08a2a', '#ffe0a0'] },
  talonRapier: { blade: { half: [[0, 0.7], [0.05, 1.2], [0.85, 0.9], [1, 0.1]], core: [0.08, 0.9] },
    steel: ['#08060c', '#24182c', '#7a5a8a', '#f4dcff'], guard: ['#2a0a18', '#6a1a34', '#d04a6a'], grip: '#2a0e1a', soul: ['#7a0a20', '#ff3a4a', '#ffc0c8'] },
  ashenBlade:  { blade: { half: [[0, 1.0], [0.05, 1.8], [0.18, 1.4], [0.3, 1.9], [0.42, 1.4], [0.54, 1.9], [0.66, 1.4], [0.78, 1.8], [0.9, 1.3], [1, 0.2]], core: [0.1, 0.86] },
    steel: ['#141212', '#3e3a3a', '#9a9290', '#f4ece6'], guard: ['#2a2a2e', '#5a5a64', '#a8a8b8'], grip: '#2e2626', soul: ['#a8381a', '#ff8a2a', '#fff0a0'] },
  runebreaker: { blade: { half: [[0, 1.2], [0.05, 2.4], [0.8, 2.6], [0.95, 2.6], [1, 1.4]], core: [0.12, 0.84] },
    steel: ['#0a0e12', '#2a3440', '#7a8a9a', '#e0f0f8'], guard: ['#1a2228', '#3e4a56', '#8a9aa8'], grip: '#1e262c', soul: ['#0e4a5a', '#3ad0d8', '#c8fff8'] },
  heartbrand:  { blade: { half: [[0, 1.0], [0.05, 1.7], [0.5, 2.3], [0.82, 1.7], [1, 0.2]], core: [0.1, 0.8] },
    steel: ['#0c0408', '#3a0c1a', '#a03050', '#ffd0dc'], guard: ['#2a0a12', '#6a1a2a', '#e0607a'], grip: '#2a0a12', soul: ['#8a0a3a', '#ff3a7a', '#ffd0e4'], glow: '#ff4a7a' },
  emberfall:   { blade: { half: [[0, 1.1], [0.05, 2.0], [0.45, 1.8], [0.78, 2.5], [0.93, 2.0], [1, 0.2]], core: [0.08, 0.92] },
    steel: ['#1a0806', '#5a1a10', '#ff8a3a', '#fff4c8'], guard: ['#3a1408', '#a0401a', '#ffc070'], grip: '#2a0e08', soul: ['#c04010', '#ffb040', '#ffffff'], glow: '#ff8a3a', aura: 'embers' },
  dawnsplitter: { blade: { half: [[0, 1.0], [0.05, 1.8], [0.84, 1.9], [0.9, 1.0, 1.9], [1, 0.9, 0.2]], core: [0.1, 0.8] },
    steel: ['#2a1e08', '#7a5a1c', '#f0d070', '#fffae0'], guard: ['#3a2a0c', '#9a7020', '#ffe080'], grip: '#3a2410', soul: ['#c08a20', '#fff0a0', '#ffffff'], glow: '#ffe8a0' },
  rimefang:    { blade: { half: [[0, 0.9], [0.05, 1.5], [0.65, 1.6], [0.9, 1.1, 1.9], [1, 0.1, 0.5]], core: [0.1, 0.8] },
    steel: ['#0a1420', '#2a4a68', '#8ac8f0', '#f4fcff'], guard: ['#1a2a3a', '#4a6a8a', '#b8dcf8'], grip: '#1a2838', soul: ['#2a6aa8', '#8ad8ff', '#ffffff'] },
  tidecleaver: { blade: { half: [[0, 1.1, 1.1], [0.05, 2.0, 1.6], [0.14, 2.5, 1.6], [0.22, 2.0, 1.6], [0.32, 2.5, 1.6], [0.42, 2.0, 1.6], [0.52, 2.5, 1.6], [0.62, 2.0, 1.6], [0.74, 2.3, 1.5], [0.9, 1.6, 1.2], [1, 0.2, 0.2]], core: [0.1, 0.78] },
    steel: ['#06141a', '#1a4a52', '#5ab8b0', '#e0fff4'], guard: ['#0e2a2e', '#2a6a6a', '#8ad8c8'], grip: '#12302e', soul: ['#0a6a7a', '#4ae8e0', '#e0fffc'], glow: '#4ae8e0' },

  // ---------------------------------------------------------------- grimoires
  // cover, trim (corners, clasp), page glow (crystal); corners: caps | studs | bands | none; emblem: gem | eye |
  // star | rune | moon | none; w, h: the cover's size (1 is hers); strap: a strap across the shut cover
  mageNone:    { cover: ['#3a1018', '#6a2028', '#943644', '#bc5c62'], trim: ['#7a5a20', '#c8962e', '#f4d27a', '#fff4c8'], corners: 'caps', emblem: 'gem' },
  mageTome:    { cover: ['#2a1a2a', '#4a3048', '#6e4a6a', '#9a6e8e'], trim: ['#4a3a2a', '#7a6248', '#a88a68', '#d8bca0'], corners: 'none', emblem: 'none', feather: ['#2a1a40', '#5a3a8a', '#9a7ad0', '#e0d0ff'] },
  hideAlmanac: { cover: ['#2a160c', '#5a3220', '#8a5a38', '#b88a5a'], trim: ['#3a2a1a', '#6a5034', '#9a7a52', '#c8a87a'], corners: 'none', emblem: 'none', strap: true, w: 1.05, h: 1.05 },
  runeGrimoire: { cover: ['#141c24', '#2a3a48', '#4a6070', '#7a94a8'], trim: ['#2a3a40', '#5a7480', '#9ab8c4', '#e0f4fc'], corners: 'bands', emblem: 'rune', crystal: ['#0e4a5a', '#3ad0d8', '#a8f4f0', '#f4ffff'] },
  shellPsalter: { cover: ['#0e2a2e', '#1e5254', '#3a8a84', '#7acab8'], trim: ['#5a4a3a', '#a89070', '#e8d8b8', '#fffaf0'], corners: 'studs', emblem: 'moon', crystal: ['#0a5a6a', '#4ad8d0', '#c0fff4', '#ffffff'], h: 1.1 },
  frostCodex:  { cover: ['#1a2a40', '#2e4a6e', '#5a80b0', '#a0c8f0'], trim: ['#5a6a7a', '#a8bccc', '#e8f4ff', '#ffffff'], corners: 'caps', emblem: 'star', crystal: ['#2a5aa0', '#8ad0ff', '#e0f8ff', '#ffffff'] },
  stormFolio:  { cover: ['#16122a', '#2a2450', '#4a3e80', '#7a6ab8'], trim: ['#6a5a20', '#c8a840', '#f8e070', '#ffffd0'], corners: 'bands', emblem: 'rune', crystal: ['#4a3a9a', '#a890ff', '#f0e8ff', '#ffffff'], w: 0.92 },
  crestGrimoire: { cover: ['#3a0a10', '#7a1a20', '#b83030', '#f06048'], trim: ['#7a5a20', '#c8962e', '#f4d27a', '#fff4c8'], corners: 'caps', emblem: 'eye', crystal: ['#8a1a1a', '#ff5a3a', '#ffd0a0', '#ffffff'], feather: ['#5a0a10', '#c02030', '#ff7060', '#ffd8c8'] },
  tideTome:    { cover: ['#0a1a2a', '#16344e', '#2a5a7e', '#5a90b8'], trim: ['#2a5a5a', '#4aa098', '#9ae8d8', '#f0fffa'], corners: 'studs', emblem: 'moon', crystal: ['#1a5a8a', '#5ac8f0', '#d0f4ff', '#ffffff'], w: 1.08, h: 1.08 },
  stormLens:   { cover: ['#0c0e1a', '#1c2236', '#323c5c', '#56648c'], trim: ['#3a4250', '#8a96aa', '#d4dcec', '#ffffff'], corners: 'bands', emblem: 'eye', crystal: ['#3a2a9a', '#8a7aff', '#d8f0ff', '#ffffff'], glow: '#a8b8ff', w: 0.96, h: 1.06 },          // (plan 35, a relic)
  heartGrimoire: { cover: ['#2a1a0a', '#5a3a14', '#9a6a24', '#d8a848'], trim: ['#8a7a5a', '#e8dcc0', '#fffaf0', '#ffffff'], corners: 'caps', emblem: 'star', crystal: ['#c08a2a', '#ffe08a', '#fffae0', '#ffffff'], glow: '#ffe8a0' },
  starCanticle: { cover: ['#0a0818', '#1a1638', '#2e2a60', '#5a52a0'], trim: ['#8a7aba', '#d8d0ff', '#ffffff', '#ffffff'], corners: 'caps', emblem: 'star', crystal: ['#5a6ae0', '#b8c8ff', '#ffffff', '#ffffff'], glow: '#c8d4ff', aura: 'stars', w: 1.1, h: 1.12 },

  // ---------------------------------------------------------------- rapiers
  // len: the blade's length (27 is his own); w: its width at the guard; steel ramp (dark .. highlight), its core line;
  // guard: cup | swept | bar | shell | ring; guardC: its colours; ribbon: a ribbon at the pommel (or none)
  duelNone:    { len: 27, w: 1.0, steel: ['#4a4662', '#a6a2c0', '#e6e4f6', '#ffffff'], core: ['#4a1e8a', '#9a70e0', '#c8b0ff', '#ffffff'], guard: 'swept', guardC: ['#4e4e68', '#9a9ab4', '#e0e0f2', '#ffffff'] },          // (plan 42: silver steel, a violet edge, a swept hilt)
  boarFoil:    { len: 26, w: 1.0, steel: ['#2a2420', '#7a6e64', '#c8bcb0', '#ffffff'], guard: 'bar', guardC: ['#3a2416', '#7a5232', '#c8945a', '#f0c890'] },
  featherEpee: { len: 27, w: 0.8, steel: ['#2a2440', '#6a62a0', '#b8b0e8', '#ffffff'], guard: 'ring', guardC: ['#2a2240', '#5a4a80', '#a898d8', '#f0e8ff'], ribbon: ['#2a1a40', '#5a3a8a', '#9a7ad0', '#e0d0ff'] },
  talonEstoc:  { len: 28, w: 1.1, steel: ['#24102c', '#8a3a6a', '#e090b8', '#ffffff'], guard: 'swept', guardC: ['#2a0a18', '#6a1a34', '#d04a6a', '#ffb0c0'] },
  shellRapier: { len: 26, w: 1.0, steel: ['#0e3a40', '#2a9a90', '#90e8d8', '#ffffff'], guard: 'shell', guardC: ['#0e2a2e', '#2a6a6a', '#8ad8c8', '#e0fff8'] },
  runeSmallsword: { len: 25, w: 1.1, steel: ['#1a2430', '#5a6e82', '#b0c4d4', '#ffffff'], guard: 'cup', guardC: ['#1a2228', '#3e4a56', '#8a9aa8', '#d8e8f0'], core: ['#0e4a5a', '#3ad0d8', '#c8fff8', '#ffffff'] },
  frostNeedle: { len: 28, w: 0.7, steel: ['#1a3a58', '#5aa0d8', '#c0e8ff', '#ffffff'], guard: 'ring', guardC: ['#1a2a3a', '#4a6a8a', '#b8dcf8', '#ffffff'], ribbon: ['#2a4a6a', '#6aa8d8', '#c8ecff', '#ffffff'] },
  crestSabre:  { len: 27, w: 1.3, steel: ['#3a0a14', '#b02a40', '#ff90a0', '#ffffff'], guard: 'swept', guardC: ['#5a3a10', '#9a6a1c', '#f0c050', '#fff0b0'], ribbon: ['#5a0a10', '#c02030', '#ff7060', '#ffd8c8'], curve: true },
  ivoryColiche: { len: 28, w: 1.5, steel: ['#5a4a38', '#b8a888', '#f0e4c8', '#ffffff'], guard: 'cup', guardC: ['#2a1a10', '#5a3c24', '#9a7048', '#d8a878'], forte: true },
  heartsting:  { len: 28, w: 1.0, steel: ['#2a0814', '#8a1a40', '#f07098', '#ffffff'], guard: 'swept', guardC: ['#2a0a12', '#6a1a2a', '#e0607a', '#ffc0d0'], core: ['#8a0a3a', '#ff3a7a', '#ffd0e4', '#ffffff'], glow: '#ff4a7a' },
  // (plan 21) Sable's blade, cut down to his length: a pale ash slab, black cracks, a dark spine and a square end
  seamcutter:  { len: 28, w: 1.8, blade: 'slab', steel: ['#3a3a48', '#8e8ea0', '#b8b8c6', '#ffffff'], guard: 'bar', guardC: ['#141218', '#3a3644', '#6a6a7c', '#b8b8c6'], ribbon: ['#05040a', '#141018', '#2a2434', '#4a4458'] },
  wyrmchain:   { len: 28, w: 1.2, steel: ['#141020', '#3e3458', '#8a7ab8', '#ece4ff'], guard: 'ring', guardC: ['#1a1424', '#463a5a', '#8e7aa8', '#d8c8f0'], core: ['#3a1a7a', '#8a5aff', '#e0d0ff', '#ffffff'], ribbon: ['#100c18', '#2a2238', '#4e4266', '#7a6a98'], glow: '#9a7aff' },          // (plan 35, a relic)
  lastLight:   { len: 28, w: 1.0, steel: ['#7a5a1c', '#e0b040', '#fff0a0', '#ffffff'], guard: 'swept', guardC: ['#3a2a0c', '#9a7020', '#ffe080', '#ffffff'], core: ['#c08a20', '#fff0a0', '#ffffff', '#ffffff'], ribbon: ['#c8c0e0', '#f4f0ff', '#ffffff', '#ffffff'], glow: '#fff0a0', aura: 'motes' },

  // ---------------------------------------------------------------- bows
  // wood, tips (the nocks), grip; bend: how far the limbs sweep back (2.4 is hers), flex: how far the tips curl
  // forward (1 is hers); len: half the bow's length (13 is hers); wraps: bands of the grip colour up the limbs;
  // charm: a feather or token hanging from the grip
  archNone:    { wood: ['#2a160c', '#6a3c1c', '#a8703a', '#dca468'], tips: ['#8a7e66', '#cfc2a2', '#f2e8cc', '#ffffff'], grip: ['#1e2a10', '#3e5422', '#66803a', '#a8c070'], wraps: 2 },          // (plan 42: the user's tan recurve, green wraps, bone tips)
  hideBow:     { wood: ['#2a160c', '#5a3220', '#8a5a38', '#b88a5a'], tips: ['#3a2a1a', '#6a5034', '#9a7a52', '#c8a87a'], grip: ['#3a2a1a', '#6a5034', '#9a7a52', '#c8a87a'], wraps: 1, len: 12.5 },
  quillBow:    { wood: ['#1e1428', '#3a2a4a', '#5e4a72', '#8a7aa0'], tips: ['#5a4a80', '#a898d8', '#e8e0ff', '#ffffff'], grip: ['#2a1a40', '#5a3a8a', '#9a7ad0', '#e0d0ff'], len: 12, bend: 2.0, charm: ['#2a1a40', '#5a3a8a', '#9a7ad0', '#e0d0ff'] },
  tuskRecurve: { wood: ['#2a160c', '#5a3018', '#8e5428', '#c48a4a'], tips: ['#7a6a52', '#d8ccb0', '#fff8e8', '#ffffff'], grip: ['#4a2a18', '#7a4a2a', '#b07a4a', '#e0b080'], bend: 3.2, flex: 1.8 },
  talonLongbow: { wood: ['#14100e', '#2e2620', '#4e4238', '#7a6a5a'], tips: ['#2a0a18', '#6a1a34', '#d04a6a', '#ffb0c0'], grip: ['#2a0e1a', '#5a1a30', '#a03a5a', '#e080a0'], len: 14, bend: 1.8, flex: 0.6, wraps: 2 },
  shellbackBow: { wood: ['#0e2a2e', '#1e5254', '#3a8a84', '#7acab8'], tips: ['#5a4a3a', '#a89070', '#e8d8b8', '#fffaf0'], grip: ['#12302e', '#2a6a6a', '#8ad8c8', '#e0fff8'], bend: 2.6, plates: true },
  galeRecurve: { wood: ['#1a2030', '#34405a', '#5a6e90', '#90a8c8'], tips: ['#5a6a7a', '#a8bccc', '#e8f4ff', '#ffffff'], grip: ['#2a3a5a', '#4a6a98', '#8ab0e0', '#e0f0ff'], bend: 3.0, flex: 1.6, charm: ['#4a5a7a', '#8aa0c8', '#d0e0ff', '#ffffff'] },
  runeWarbow:  { wood: ['#0a0e12', '#2a3440', '#5a6a7a', '#9aaab8'], tips: ['#1a2228', '#3e4a56', '#8a9aa8', '#d8e8f0'], grip: ['#0e4a5a', '#2a8a98', '#7ae0e8', '#e0ffff'], len: 13.5, bend: 2.8, wraps: 2, rune: ['#0e4a5a', '#3ad0d8', '#c8fff8', '#ffffff'] },
  crestBow:    { wood: ['#2a0a0a', '#5a1414', '#8a2a24', '#c04a3a'], tips: ['#7a5a20', '#c8962e', '#f4d27a', '#fff4c8'], grip: ['#5a0a10', '#a01a24', '#e05040', '#ffc0a8'], bend: 2.4, flex: 1.4, charm: ['#5a0a10', '#c02030', '#ff7060', '#ffd8c8'] },
  heartstring: { wood: ['#0c0408', '#3a0c1a', '#7a2040', '#c05070'], tips: ['#2a0a12', '#6a1a2a', '#e0607a', '#ffc0d0'], grip: ['#5a0a2a', '#a0204a', '#ff5a8a', '#ffd0e0'], bend: 2.6, flex: 1.2, rune: ['#8a0a3a', '#ff3a7a', '#ffd0e4', '#ffffff'], glow: '#ff4a7a' },
  thornstring: { wood: ['#10180c', '#26341a', '#44582c', '#6e8648'], tips: ['#3a0a10', '#8a1a24', '#e04a4a', '#ffb0a0'], grip: ['#2a1a10', '#5a3a20', '#8a6038', '#c09060'], len: 13, bend: 2.9, flex: 1.5, wraps: 2, charm: ['#3a0a10', '#8a1a24', '#e04a4a', '#ffb0a0'] },          // (plan 35, a relic)
  dawnpiercer: { wood: ['#2a1e08', '#7a5a1c', '#d8b050', '#fff0b0'], tips: ['#c8c0e0', '#f4f0ff', '#ffffff', '#ffffff'], grip: ['#3a2a0c', '#9a7020', '#ffe080', '#ffffff'], len: 14, bend: 3.0, flex: 1.6, rune: ['#c08a20', '#fff0a0', '#ffffff', '#ffffff'], glow: '#fff0a0', aura: 'motes' },

  // ---------------------------------------------------------------- lanterns
  // wood (the staff), brass (fittings), lamp (the glass and its light), cage: round | tall | star | bell | hex | house;
  // crook: hook | ring | spiral | fork | gnarl; bells: how many under the crook; charm: ribbons tied at the crook
  healNone:    { wood: ['#4a3422', '#86643e', '#bc9464', '#e4c898'], brass: ['#4a3410', '#8a661c', '#d8a838', '#fff0a8'], lamp: ['#c06a10', '#f0a830', '#ffe9a8', '#ffffff'], cage: 'house', crook: 'gnarl', bells: 2 },          // (plan 42: the user's gnarled crook and brass lantern)
  duskLantern: { wood: ['#2a2030', '#4a3a52', '#6e5a7a', '#9a86a8'], brass: ['#3a2e3a', '#6a5468', '#a088a0', '#d8c8d8'], lamp: ['#7a3aa0', '#b070e0', '#ecd0ff', '#ffffff'], cage: 'round', crook: 'hook', bells: 1 },
  hideLantern: { wood: ['#3a2618', '#6a4a30', '#9a7450', '#c8a47a'], brass: ['#3a2a1a', '#6a5034', '#9a7a52', '#c8a87a'], lamp: ['#c06a10', '#f0a830', '#ffe9a8', '#ffffff'], cage: 'bell', crook: 'hook', bells: 0, wrap: true },
  runeLantern: { wood: ['#1a2228', '#3e4a56', '#6a7a88', '#a8b8c8'], brass: ['#2a3a40', '#5a7480', '#9ab8c4', '#e0f4fc'], lamp: ['#0e6a7a', '#3ad0d8', '#c8fff8', '#ffffff'], cage: 'hex', crook: 'ring', bells: 2 },
  shellLamp:   { wood: ['#4a4030', '#8a7a60', '#c8b898', '#f0e8d4'], brass: ['#0e2a2e', '#2a6a6a', '#8ad8c8', '#e0fff8'], lamp: ['#2a8a8a', '#6ae0d0', '#d0fff4', '#ffffff'], cage: 'bell', crook: 'spiral', bells: 2 },
  frostLantern: { wood: ['#3a4a5a', '#6a82a0', '#a8c4e0', '#e8f4ff'], brass: ['#5a6a7a', '#a8bccc', '#e8f4ff', '#ffffff'], lamp: ['#3a7ac0', '#8ad0ff', '#e8f8ff', '#ffffff'], cage: 'star', crook: 'hook', bells: 3 },
  featherCenser: { wood: ['#2a2030', '#4a3a52', '#6e5a7a', '#9a86a8'], brass: ['#5a3a10', '#9a6a1c', '#f0c050', '#fff0b0'], lamp: ['#c08a20', '#f8c850', '#fff0b8', '#ffffff'], cage: 'tall', crook: 'fork', bells: 1, charm: ['#2a1a40', '#5a3a8a', '#9a7ad0', '#e0d0ff'] },
  ivoryBell:   { wood: ['#7a6a52', '#b8a888', '#e8dcc0', '#fffaf0'], brass: ['#7a6a52', '#d8ccb0', '#fff8e8', '#ffffff'], lamp: ['#d08a30', '#ffc860', '#fff0c8', '#ffffff'], cage: 'bell', crook: 'spiral', bells: 4 },
  brineLantern: { wood: ['#14243a', '#2a4466', '#4a6e98', '#80a8d0'], brass: ['#2a5a5a', '#4aa098', '#9ae8d8', '#f0fffa'], lamp: ['#1a6aa0', '#5ac8f0', '#d0f4ff', '#ffffff'], cage: 'tall', crook: 'ring', bells: 2, charm: ['#0e3a4a', '#2a7a8a', '#6ad0d8', '#d0ffff'] },
  heartLantern: { wood: ['#2a0a12', '#5a1a2a', '#8a3048', '#c05a70'], brass: ['#5a3a10', '#9a6a1c', '#f0c050', '#fff0b0'], lamp: ['#c02a4a', '#ff6a7a', '#ffd0d8', '#ffffff'], cage: 'star', crook: 'spiral', bells: 2, glow: '#ff6a7a' },
  mothGlass:   { wood: ['#4a4450', '#7a7486', '#b0aac0', '#e8e4f4'], brass: ['#3a3448', '#6a6080', '#a8a0c8', '#ece8ff'], lamp: ['#7a6ab0', '#c0b0f0', '#f4f0ff', '#ffffff'], cage: 'hex', crook: 'fork', bells: 1, charm: ['#4a3a2a', '#8a7a5a', '#d8c8a0', '#fff8e0'], glow: '#d0c8ff' },          // (plan 35, a relic)
  daystar:     { wood: ['#8a7a5a', '#d8c8a0', '#fff4d8', '#ffffff'], brass: ['#9a7020', '#e0b040', '#fff0a0', '#ffffff'], lamp: ['#e0a020', '#fff0a0', '#ffffff', '#ffffff'], cage: 'star', crook: 'ring', bells: 3, charm: ['#c8c0e0', '#f4f0ff', '#ffffff', '#ffffff'], glow: '#fff0a0', aura: 'motes' },
};
// what each fighter holds with nothing worn
const LOOK_NONE = { mage: 'mageNone', duelist: 'duelNone', archer: 'archNone', healer: 'healNone' };

// ---------------------------------------------------------------- (v0.42.0) shapes, not just colours
// The user: "i want weapons to be more than just a recolor!" Each weapon now has a shape of its own: its outline,
// and parts that stand out from it (a guard, prongs, wings, a lock, a crown). Length stays its owner's.
//   swords:   blade.half is the outline; x: parts drawn on top (lookSwordX); a maul blade grows a hammer head
//   rapiers:  blade: straight | needle | tri | curve | forte | wavy | light; guard: one of the guards in lookRapier;
//             x: parts along the blade (runes, frost)
//   grimoires: shape: rect | thick | slab | shell | shard | tall | wave | star; x: quill, tabs, strap, chain, wings,
//             shells, heart, crest
//   bows:     x: fletch, tusk, talon, wings, blades, plates, crest, heart, sun (lookBow)
//   lanterns: crook (the staff's head) and cage (the lamp), drawn in lookLantern
(function () {
  const S = (id, o) => { const L = WEAPON_LOOKS[id]; if (o.blade && typeof o.blade === 'object') o.blade = Object.assign({}, L.blade, o.blade); Object.assign(L, o); };
  // ---- swords
  S('hideEdge',    { blade: { half: [[0, 1.0], [0.06, 1.5], [0.45, 1.8], [0.78, 2.6], [0.9, 2.6, 0.9], [1, 0.4, 0.2]] }, x: ['wrap'] });
  S('quillSabre',  { blade: { half: [[0, 0.9, 0.9], [0.05, 1.3, 1.3], [0.4, 1.8, 0.8], [0.72, 2.0, 0], [0.9, 1.4, -0.9], [1, 0.4, -1.6]] }, x: ['knuckle', 'tassel'] });
  S('tuskblade',   { blade: { half: [[0, 1.4, 1.4], [0.06, 2.8, 2.2], [0.35, 2.8, 1.4], [0.65, 2.3, 0.2], [0.88, 1.3, -1.0], [1, 0.2, -1.8]] }, x: ['tusks'] });
  S('talonRapier', { blade: { half: [[0, 0.6], [0.04, 1.0], [0.92, 0.7], [1, 0.1]] }, x: ['basket'] });
  S('ashenBlade',  { blade: { half: [[0, 1.0], [0.05, 1.7, 1.4], [0.15, 1.7, 3.0], [0.22, 1.7, 1.2], [0.32, 1.7, 3.0], [0.39, 1.7, 1.2], [0.49, 1.7, 2.9], [0.56, 1.7, 1.2], [0.66, 1.7, 2.7], [0.73, 1.6, 1.1], [0.83, 1.5, 2.3], [0.9, 1.3, 0.9], [1, 0.2, 0.2]] }, x: ['spikes'] });
  S('runebreaker', { blade: { half: [[0, 0.9], [0.05, 1.0], [0.6, 1.0], [1, 1.0]], core: [0.1, 0.55], maul: true }, maul: ['#0a0e12', '#3a4858', '#8a9cb0', '#e8f6ff'], x: ['runes'] });
  S('heartbrand',  { blade: { half: [[0, 1.0], [0.05, 1.3], [0.42, 3.0], [0.7, 2.6], [0.92, 1.0], [1, 0.2]] }, x: ['heartGuard'] });
  S('emberfall',   { blade: { half: [[0, 1.2], [0.05, 2.0], [0.14, 2.8], [0.24, 1.8], [0.34, 2.8], [0.44, 1.8], [0.54, 2.7], [0.64, 1.7], [0.74, 2.5], [0.84, 1.5], [1, 0.2]] }, x: ['wings'] });
  S('dawnsplitter', { blade: { half: [[0, 1.0], [0.05, 1.8], [0.78, 2.3], [0.86, 2.7], [0.9, 2.2], [0.94, 0.4]] }, x: ['fork', 'sun'] });
  S('rimefang',    { blade: { half: [[0, 0.9], [0.05, 1.6], [0.6, 1.8], [0.88, 1.6, 2.4], [1, 0.1, 0.9]] }, x: ['ice', 'iceGuard'] });
  S('tidecleaver', { blade: { half: [[0, 1.2, 1.2], [0.06, 2.2, 1.6], [0.5, 3.0, 1.6], [0.94, 3.6, 1.6], [1, 3.4, 1.0]] }, x: ['fin', 'waves'] });

  // ---- rapiers
  S('boarFoil',     { blade: 'straight', guard: 'tusk' });
  S('featherEpee',  { blade: 'needle', guard: 'feather' });
  S('talonEstoc',   { blade: 'tri', guard: 'talon' });
  S('shellRapier',  { blade: 'straight', guard: 'shell' });
  S('runeSmallsword', { blade: 'straight', guard: 'rune', x: ['runes'] });
  S('frostNeedle',  { blade: 'needle', guard: 'crystal', x: ['frost'] });
  S('crestSabre',   { blade: 'curve', guard: 'knuckle' });
  S('ivoryColiche', { blade: 'forte', guard: 'bone' });
  S('heartsting',   { blade: 'wavy', guard: 'heart' });
  S('lastLight',    { blade: 'light', guard: 'sun' });

  // ---- grimoires
  S('mageTome',     { shape: 'rect', w: 0.9, h: 0.92, x: ['quill', 'tabs'] });
  S('hideAlmanac',  { shape: 'thick', x: ['strap'] });
  S('runeGrimoire', { shape: 'slab', x: ['chain'] });
  S('shellPsalter', { shape: 'shell', emblem: 'none', x: ['shells'] });
  S('frostCodex',   { shape: 'shard', corners: 'none' });
  S('stormFolio',   { shape: 'tall', w: 0.82, h: 1.2, corners: 'none', emblem: 'none', x: ['bolt'] });
  S('crestGrimoire', { shape: 'rect', emblem: 'none', x: ['crest', 'wings'] });
  S('tideTome',     { shape: 'wave', corners: 'none', x: ['shells'] });
  S('heartGrimoire', { shape: 'rect', emblem: 'none', x: ['heart', 'tabs2'] });
  S('starCanticle', { shape: 'star', corners: 'none' });

  // (v0.42.0) each grimoire's pages have their own colour too
  WEAPON_LOOKS.mageTome.page = ['#a89878', '#d8ccb0', '#f4ecd8', '#ffffff'];
  WEAPON_LOOKS.hideAlmanac.page = ['#7a5a3a', '#b8946a', '#dcc098', '#f4e0c0'];
  WEAPON_LOOKS.runeGrimoire.page = ['#4a5460', '#7a8694', '#a8b4c0', '#d8e4ec'];
  WEAPON_LOOKS.shellPsalter.page = ['#8ab8b0', '#c8e8e0', '#ecfff8', '#ffffff'];
  WEAPON_LOOKS.frostCodex.page = ['#8aa8c8', '#c8dcf0', '#ecf6ff', '#ffffff'];
  WEAPON_LOOKS.stormFolio.page = ['#5a5070', '#8a80a8', '#b8b0d0', '#e8e4f8'];
  WEAPON_LOOKS.crestGrimoire.page = ['#b08868', '#e0c0a0', '#f8e4cc', '#ffffff'];
  WEAPON_LOOKS.tideTome.page = ['#6a90a8', '#a0c4d8', '#d0ecf8', '#ffffff'];
  WEAPON_LOOKS.heartGrimoire.page = ['#c0a070', '#ecd8a8', '#fff4d8', '#ffffff'];
  WEAPON_LOOKS.starCanticle.page = ['#2a2850', '#4a4880', '#7a78b8', '#c8c8f0']; WEAPON_LOOKS.starCanticle.inkLight = true; WEAPON_LOOKS.stormFolio.inkLight = true;

  // ---- bows
  S('hideBow',      { x: [] });
  S('quillBow',     { x: ['fletch'] });
  S('tuskRecurve',  { x: ['tusk'] });
  S('talonLongbow', { x: ['talon'] });
  S('shellbackBow', { plates: false, x: ['plates'] });
  S('galeRecurve',  { x: ['wings'] });
  S('runeWarbow',   { x: ['blades'] });
  S('crestBow',     { charm: null, x: ['crest'] });
  S('heartstring',  { x: ['heart'] });
  S('dawnpiercer',  { x: ['sun'] });

  // ---- lanterns
  S('duskLantern',  { crook: 'crescent', cage: 'round', bells: 0 });
  S('hideLantern',  { crook: 'hook', cage: 'bell', bells: 0 });
  S('runeLantern',  { crook: 'box', cage: 'hex', bells: 0 });
  S('shellLamp',    { crook: 'nautilus', cage: 'bell', bells: 0 });
  S('frostLantern', { crook: 'icicles', cage: 'star', bells: 0 });
  S('featherCenser', { crook: 'plumes', cage: 'censer', bells: 0, charm: null, charm2: ['#2a1a40', '#5a3a8a', '#9a7ad0', '#e0d0ff'] });
  S('ivoryBell',    { crook: 'bellbar', cage: 'bell', bells: 0 });
  S('brineLantern', { crook: 'anchor', cage: 'tall', bells: 0, charm: null });
  S('heartLantern', { crook: 'hook', cage: 'heart', bells: 1 });
  S('daystar',      { crook: 'sunring', cage: 'star', bells: 0 });
})();

const Looks = {
  over: {},          // a piece shown on someone for a moment (the forge, the Gate): { kind: gear id }
  // the id of the look a fighter has now (null: the hero's own blade)
  id(kind) {
    if (!WEAPON_NAME[kind]) return null;          // (monsters hold nothing)
    if (this.over[kind] !== undefined) return this.over[kind] || LOOK_NONE[kind] || null;
    // During a run the Gate's loadout may have been replaced at camp or by a loan.
    const onRoad = typeof App !== 'undefined' && (App.screen === 'run' ||
      (App.screen === 'fight' && App.fight === 'run') ||
      (App.screen === 'town' && typeof G2 !== 'undefined' && G2.only === 'gear'));
    const s = onRoad && typeof Run !== 'undefined' && !Run.s?.result && Run.s;
    const member = s && (kind === 'hero' ? s : (s.party || []).find(q => q.kind === kind));
    const p = member && member.gear ? member.gear.find(q => GEAR[q.id]?.slot === 'weapon')
      : typeof Bank !== 'undefined' && Bank.piece ? Bank.piece(Bank.wornOf(kind).weapon) : null;
    return p && WEAPON_LOOKS[p.id] ? p.id : LOOK_NONE[kind] || null;
  },
  of(kind) { const id = this.id(kind); return id ? WEAPON_LOOKS[id] : null; },
  // a 4-tone ramp from [dark, middle, light, highlight]
  ramp(a) { const C = this.rc = this.rc || new Map(), k = a.join(); if (!C.has(k)) C.set(k, { d: PK(a[0]), m: PK(a[1]), l: PK(a[2]), h: PK(a[3]), sep: PK(a[0]), rgb: hexRGB(a[1]) }); return C.get(k); },
  // the hero's palette with this look's sword (one copy per look, so its worked-out colours are kept apart)
  heroPal(base) {
    const id = this.id('hero'), L = id && WEAPON_LOOKS[id];
    if (!L || !L.blade) return base;
    const C = this.pc = this.pc || {};
    if (!C[id] || C[id].base !== base) {
      const P = Object.assign({}, base, { blade: L.blade, steel: L.steel, guard: L.guard, grip: L.grip, soul: L.soul || base.soul, lookX: L.x || null, swordX: L.x ? lookSwordX : null });
      if (L.maul) P.maul = L.maul;
      delete P.chars; delete P.R; delete P.maulR; delete P.lookR;
      C[id] = { base, P };
    }
    return C[id].P;
  },
  // a key that changes when the look does (for sprites kept between frames)
  key(kind) { return this.id(kind) || ''; },
};
// the hero's palette as he is drawn now
const heroSwordPal = () => Looks.heroPal(GCH.pal);

// (v0.42.0) What stands out from a sword's outline: a guard of its own, prongs, crystals, a fin, wings. Drawn on top of
// the blade gc/hunter.js draws (it calls P.swordX: a patch in tools/gcbundle.py), in the blade's own frame.
function lookSwordX(H, T, P) {
  const X = P.lookX; if (!X || !X.length) return;
  const dx = T.x - H.x, dy = T.y - H.y, L = Math.hypot(dx, dy) || 1; if (L <= 9) return;          // (seen end on: only its width shows)
  const ux = dx / L, uy = dy / L, at = (d, w = 0) => ({ x: H.x + ux * d - uy * w, y: H.y + uy * d + ux * w }), g0 = 1.8, q = k => g0 + Math.max(1.5, L - g0) * k;
  const R4 = a => Looks.ramp(a.length > 3 ? a : [a[0], a[1], a[2], a[2]]);
  const K = P.lookR = P.lookR || { s: R4(P.steel), g: R4(P.guard), c: R4(P.soul) }, S = K.s, G = K.g, C = K.c;
  for (const f of X) {
    prPart();
    if (f === 'wrap') { for (const k of [0.05, 0.11, 0.17]) { prLine(at(q(k), -1.6), at(q(k) + 0.5, 1.6), G.d, true); prDot(at(q(k) + 0.3, 1.8), G.m); } }
    else if (f === 'knuckle') { prCap(at(g0, 3.2), at(0, 4.2), 0.6, 0.6, G); prCap(at(0, 4.2), at(-2.6, 3.2), 0.6, 0.6, G); prCap(at(-2.6, 3.2), at(-3.4, 1.0), 0.6, 0.6, G); }
    else if (f === 'tassel') { const pm = at(-3.6); prCap(pm, { x: pm.x - 0.4, y: pm.y + 2.6 }, 0.5, 0.5, C); prPart(); prCap({ x: pm.x - 0.4, y: pm.y + 2.6 }, { x: pm.x - 1.4, y: pm.y + 5.6 }, 1.1, 0.4, C); prDot({ x: pm.x - 0.6, y: pm.y + 3.4 }, C.h); }
    else if (f === 'tusks') for (const s of [-1, 1]) { prCap(at(g0, s * 2.8), at(g0 + 2.4, s * 4.4), 1.1, 0.8, S); prCap(at(g0 + 2.4, s * 4.4), at(g0 + 5.4, s * 3.6), 0.8, 0.3, S); prDot(at(g0 + 2.2, s * 4.6), S.h); }
    else if (f === 'basket') {
      for (const s of [-1, 1]) { prCap(at(g0, s * 3.2), at(-0.6, s * 4.4), 0.5, 0.5, G); prCap(at(-0.6, s * 4.4), at(-3.0, s * 2.0), 0.5, 0.5, G); }
      prCap(at(g0 + 0.6, -2), at(-1.2, -1.6), 0.4, 0.4, G); prCap(at(g0 + 0.6, 2), at(-1.2, 1.6), 0.4, 0.4, G); prDot(at(-0.6, -4.4), G.h);
    }
    else if (f === 'spikes') for (const s of [-1, 1]) { prCap(at(g0, s * 3.2), at(g0 - 2.6, s * 5.4), 0.8, 0.2, G); prDot(at(g0 - 2.4, s * 5.2), G.h); }
    else if (f === 'runes') { for (const k of [0.25, 0.45]) { prDot(at(q(k), 0), C.h); prDot(at(q(k) - 0.8, 0), C.m); } }
    else if (f === 'heartGuard') { for (const s of [-1, 1]) { prEll(at(g0 + 0.2, s * 2.2), 1.7, 1.5, G, 0.6); } prPart(); prPoly([at(g0 - 0.4, -3.2), at(g0 - 0.4, 3.2), at(g0 + 3.2, 0)], G, 0.5); prDot(at(g0 + 0.8, 0), C.h); }
    else if (f === 'wings') for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { prPart(); prCap(at(g0 + 0.4, s * (1.8 + i * 0.5)), at(g0 - 2.4 - i * 1.4, s * (4.6 + i * 0.9)), 1.0, 0.3, i % 2 ? G : C); }
    else if (f === 'fork') for (const s of [-1, 1]) { prCap(at(q(0.86), s * 1.6), at(q(1) + 2.6, s * 3.0), 1.3, 0.3, S); prLine(at(q(0.88), s * 1.6), at(q(1) + 2, s * 2.6), S.h, true); }
    else if (f === 'sun') { for (let i = 0; i < 10; i++) { const a = i * TAU / 10, r = i % 2 ? 4.0 : 5.0; prDot(at(g0 + Math.cos(a) * r * 0.5, Math.sin(a) * r), i % 2 ? G.m : G.h); } prEll(at(g0), 1.4, 1.4, C, 0.5); }
    else if (f === 'ice') for (const k of [0.28, 0.46, 0.64]) { prCap(at(q(k), -1.4), at(q(k) + 2.4, -4.4), 1.0, 0.2, S); prDot(at(q(k) + 1.8, -3.8), S.h); }
    else if (f === 'iceGuard') for (const s of [-1, 1]) { prCap(at(g0, s * 2.8), at(g0 + 1.6, s * 5.2), 0.9, 0.2, S); prCap(at(g0, s * 2.8), at(g0 - 1.4, s * 4.4), 0.7, 0.2, S); }
    else if (f === 'fin') { prPoly([at(q(0.2), -1.4), at(q(0.36), -5.0), at(q(0.42), -4.6), at(q(0.62), -1.4)], S, 0.5); prLine(at(q(0.36), -4.6), at(q(0.56), -1.8), S.h, true); }
    else if (f === 'waves') { for (const k of [0.3, 0.55, 0.8]) { prLine(at(q(k) - 1, 0.6), at(q(k), 2.0), C.l, true); prLine(at(q(k), 2.0), at(q(k) + 1, 0.8), C.l, true); } }
  }
}

// ---------------------------------------------------------------- drawing the party's weapons
// Each is called from its owner's draw (js/duelist.js, mage.js, archer.js, healer.js) in place of the part that drew
// their one weapon. Every shape hangs off the same points as before, so no pose changes.

// The duelist's rapier, from the hand along at() (castAt): blade, guard, pommel. (v0.42.0) Each has its blade's own
// form and a guard of its own, the parts that make it read as a different sword at a glance.
function lookRapier(at, L) {
  const S = Looks.ramp(L.steel), G = Looks.ramp(L.guardC), len = L.len || 27, w = L.w || 1, form = L.blade || (L.forte ? 'forte' : L.curve ? 'curve' : 'straight');
  const Co = L.core ? Looks.ramp(L.core) : null;
  prPart();
  if (form === 'needle') { prCap(at(1.5), at(len), w * 0.85, 0.3, S, 0.6); }
  else if (form === 'tri') { prCap(at(1.5), at(len * 0.72), 2.5, 0.9, S, 0.6); prCap(at(len * 0.72), at(len), 0.8, 0.3, S, 0.6); prLine(at(3), at(len * 0.7), S.d, true); }
  else if (form === 'curve') { prCap(at(1.5), at(len * 0.5, 1.4), w * 1.2, w, S, 0.6); prCap(at(len * 0.5, 1.4), at(len * 0.82, 0.6), w, w * 0.8, S, 0.6); prCap(at(len * 0.82, 0.6), at(len, -1.4), w * 0.8, 0.3, S, 0.6); }
  else if (form === 'forte') { prCap(at(1.5), at(9), 1.7, 1.2, S, 0.6); prCap(at(9), at(10.5), 1.2, 0.55, S, 0.6); prCap(at(10.5), at(len), 0.55, 0.4, S, 0.6); }
  else if (form === 'wavy') { let a = at(1.5); for (let k = 4.5, j = 0; k <= len + 0.01; k += 3, j++) { const b = at(k, k >= len - 1 ? 0 : (j % 2 ? 1.3 : -1.3)); prCap(a, b, k < len - 2 ? w : 0.7, k < len - 2 ? w : 0.35, S, 0.6); a = b; } }
  else if (form === 'light') { prCap(at(1.5), at(len), 2.0, 0.6, S, 0.6); }
  else if (form === 'slab') {
    // (Seamcutter) broad all the way to a square end with one corner chipped; a dark spine; black cracks across it
    prCap(at(1.5), at(len - 1.5), w, w * 0.95, S, 0.6); prCap(at(len - 1.5), at(len, 0.5), w * 0.95, w * 0.6, S, 0.6);
    prLine(at(2.5, -w * 0.75), at(len - 1, -w * 0.75), S.d, true);
    for (const [k, a, b] of [[7, 0.9, -0.4], [13, -0.2, 1.0], [19, 0.8, -0.6], [23.5, -0.4, 0.7]]) { prLine(at(k, a), at(k + 1.5, b), '#05040a', true); prDot(at(k + 0.7, (a + b) / 2), '#05040a'); }
  }
  else prCap(at(1.5), at(len), w, w * 0.5, S, 0.6);
  // the edge line in the steel's own light colour (white only at its glints), so each blade keeps its colour
  if (form !== 'wavy') prLine(at(2.5), at(len - 1), Co ? Co.m : S.m, true);
  if (Co) prLine(at(5), at(len - 6), Co.l, true);
  if (form === 'light') { prLine(at(3), at(len - 3), S.h, true); for (const [k, sd] of [[0.25, -2.4], [0.42, 2.2], [0.6, -2.0], [0.78, 1.8]]) prDot(at(len * k, sd), S.l); }
  prDot(at(len - 2), S.h); prDot(at(len * 0.45), S.l);
  for (const f of L.x || []) {
    prPart();
    if (f === 'runes') for (const k of [8, 13, 18]) { prDot(at(k), Co ? Co.h : S.h); prDot(at(k - 1, -0.9), S.d); prDot(at(k + 1, 0.9), S.d); }
    else if (f === 'frost') for (const [k, s] of [[11, -1], [16, 1], [21, -1]]) { prCap(at(k), at(k + 1.6, s * 2.4), 0.7, 0.2, S); prDot(at(k + 1.2, s * 2), S.h); }
  }
  prPart();
  // (guards drawn a size up from the hand, so they stand clear of his glove)
  const ag = (k, sd = 0) => at(k * 1.25, sd * 1.45);
  const g = L.guard || 'cup';
  if (g === 'cup') { prLine(ag(1.2, -2.6), ag(1.2, 2.6), G.l); prPart(); prEll(ag(1.6), 1.7, 1.7, G, 0.6); }
  else if (g === 'bar') { prLine(ag(1.2, -3.4), ag(1.2, 3.4), G.m); prDot(ag(1.2, -3.6), G.h); prDot(ag(1.2, 3.6), G.h); prPart(); prEll(ag(1.4), 1.0, 1.0, G, 0.6); }
  else if (g === 'swept') {
    prLine(ag(1.2, -2.8), ag(2.6, -3.6), G.l); prLine(ag(1.2, 2.8), ag(0.2, 3.4), G.l);
    prLine(ag(1.2, -2.8), ag(-0.6, -2.6), G.m); prLine(ag(-0.6, -2.6), ag(-2, -1), G.m);
    prPart(); prEll(ag(1.6), 1.4, 1.4, G, 0.6);
  } else if (g === 'ring') {
    prLine(ag(1.2, -2.2), ag(1.2, 2.2), G.l);
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8; prDot(ag(1.6 + Math.cos(a) * 1.8, Math.sin(a) * 1.8), i % 2 ? G.m : G.l); }
  } else if (g === 'shell') {
    // a scallop shell, ridged, its edge in bumps
    prEll(ag(1.8), 2.4, 3.4, G, 0.5);
    for (const s of [-2, -1, 0, 1, 2]) prLine(ag(0.6, s * 0.4), ag(3.4, s * 1.3), G.d, true);
    for (const s of [-3, -1.5, 0, 1.5, 3]) prDot(ag(3.9 - Math.abs(s) * 0.35, s), G.h);
  } else if (g === 'tusk') {
    // two boar's tusks curling forward over the hand
    for (const s of [-1, 1]) { prCap(ag(0.6, s * 1.0), ag(2.2, s * 3.6), 1.1, 0.8, G, 0.6); prCap(ag(2.2, s * 3.6), ag(4.8, s * 3.2), 0.8, 0.25, G, 0.6); prDot(ag(2.0, s * 3.8), G.h); }
    prPart(); prEll(ag(1.0), 1.0, 1.4, G, 0.6);
  } else if (g === 'feather') {
    // a feather plume sweeping back over the hand from a small cup
    for (let i = 0; i < 4; i++) { prPart(); prCap(ag(1.0, -1.0 - i * 0.2), ag(-2.4 - i * 0.9, -3.2 - i * 1.0), 1.0, 0.3, G, 0.6); }
    prLine(ag(1.0, -1), ag(-4.6, -5.6), G.h, true);
    prPart(); prEll(ag(1.4), 1.2, 1.2, G, 0.6);
  } else if (g === 'talon') {
    // three claws hooked round the hand
    for (const [s, r] of [[-1, 1], [1, 1], [-1, 0.6]]) { prCap(ag(1.6, s * 0.8), ag(0.2, s * 3.6 * r), 0.9, 0.6, G, 0.6); prCap(ag(0.2, s * 3.6 * r), ag(-2.2, s * 2.6 * r), 0.6, 0.15, G, 0.6); prDot(ag(-2.0, s * 2.6 * r), G.h); }
    prPart(); prEll(ag(1.6), 1.2, 1.2, G, 0.6);
  } else if (g === 'rune') {
    // a square guard plate, a rune lit at its heart
    for (const [a, b, c, d] of [[0.2, -2.4, 2.8, -2.4], [2.8, -2.4, 2.8, 2.4], [2.8, 2.4, 0.2, 2.4], [0.2, 2.4, 0.2, -2.4]]) prCap(ag(a, b), ag(c, d), 0.6, 0.6, G, 0.6);
    prDot(ag(1.5), Co ? Co.h : G.h); prDot(ag(1.5, -1), Co ? Co.m : G.l); prDot(ag(1.5, 1), Co ? Co.m : G.l);
  } else if (g === 'crystal') {
    // ice grown out of the guard
    for (const s of [-1, 1]) { prCap(ag(1.4, s * 0.8), ag(3.0, s * 4.4), 1.0, 0.2, G, 0.6); prCap(ag(1.4, s * 0.8), ag(-1.0, s * 3.2), 0.8, 0.2, G, 0.6); prDot(ag(2.4, s * 3.4), G.h); }
    prPart(); prEll(ag(1.4), 1.2, 1.2, G, 0.6);
  } else if (g === 'knuckle') {
    // a sabre's bar and its knuckle bow down to the pommel, a tassel from it
    prLine(ag(1.2, -3.2), ag(1.2, 3.0), G.m); prDot(ag(1.2, -3.4), G.h);
    prCap(ag(1.2, 3.0), ag(-0.6, 3.6), 0.6, 0.6, G, 0.6); prCap(ag(-0.6, 3.6), ag(-2.4, 2.4), 0.6, 0.6, G, 0.6); prCap(ag(-2.4, 2.4), ag(-2.2, 0.4), 0.6, 0.6, G, 0.6);
  } else if (g === 'bone') {
    // ivory spikes fanned like ribs
    for (const s of [-1, 1]) for (let j = 0; j < 2; j++) { prPart(); prCap(ag(1.2, s * 0.8), ag(2.4 + j * 1.8, s * (4.0 - j * 1.4)), 0.8, 0.2, G, 0.6); prDot(ag(2.2 + j * 1.8, s * (3.8 - j * 1.4)), G.h); }
    prPart(); prEll(ag(1.2), 1.1, 1.3, G, 0.6);
  } else if (g === 'heart') {
    // a heart, its point down the blade
    for (const s of [-1, 1]) prEll(ag(1.0, s * 1.5), 1.5, 1.4, G, 0.6);
    prPart(); prPoly([ag(0.6, -2.8), ag(0.6, 2.8), ag(4.0, 0)], G, 0.5); prDot(ag(1.0, -1.6), G.h);
  } else if (g === 'sun') {
    // a burst of rays round a disc
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.2, r = i % 2 ? 3.0 : 4.4; prLine(ag(1.6 + Math.cos(a) * 1.2, Math.sin(a) * 1.4), ag(1.6 + Math.cos(a) * r * 0.7, Math.sin(a) * r), i % 2 ? G.m : G.l); }
    prPart(); prEll(ag(1.6), 1.6, 1.6, G, 0.5); prDot(ag(1.6), G.h);
  }
  prDot(at(-1.6), G.l); prDot(at(-0.4), G.d);
  if (L.ribbon) {
    const R = Looks.ramp(L.ribbon), pm = at(-1.8);
    prPart(); prCap(pm, { x: pm.x + 0.8, y: pm.y + 3.4 }, 0.6, 0.6, R); prCap(pm, { x: pm.x - 0.8, y: pm.y + 4.6 }, 0.6, 0.5, R); prDot({ x: pm.x + 1, y: pm.y + 4 }, R.l);
  }
}

// The mage's grimoire: her ramps with this look's cover, trim, glow and ribbon (mageBook draws it, and its extras).
function lookBookR(R, L) {
  if (!L) return R;
  return Object.assign({}, R, { cover: Looks.ramp(L.cover), gold: Looks.ramp(L.trim), crystal: L.crystal ? Looks.ramp(L.crystal) : R.crystal, sash: L.feather ? Looks.ramp(L.feather) : R.sash, page: L.page ? Looks.ramp(L.page) : R.page });
}
// what's on a shut cover: its corners, a strap, the emblem (at: the book's own frame, w and h its half size)
function lookBookCover(at, R, L, w, h, lit) {
  const c = L.corners || 'caps', T = R.gold;
  if (c === 'caps') for (const [a, b] of [[-w + 0.6, -h + 0.6], [w - 0.6, -h + 0.6], [w - 0.6, h - 0.8], [-w + 0.6, h - 0.8]]) prDot(at(a, b), T.l);
  else if (c === 'studs') for (const [a, b] of [[-w + 0.6, -h + 0.6], [w - 0.6, -h + 0.6], [w - 0.6, h - 0.8], [-w + 0.6, h - 0.8], [0, -h + 0.6], [0, h - 0.8]]) prDot(at(a, b), T.h);
  else if (c === 'bands') { prLine(at(-w + 0.4, -h + 1), at(w - 0.4, -h + 1), T.m, true); prLine(at(-w + 0.4, h - 1.2), at(w - 0.4, h - 1.2), T.m, true); }
  if (L.strap) { prLine(at(-w, 0.4), at(w + 0.4, 0.4), R.cover.d, true); prDot(at(w - 0.2, 0.4), T.l); }
  const e = L.emblem || 'gem', C = R.crystal, j = lit ? C.h : T.m;
  if (e === 'gem') { prDot(at(w - 0.2, 0), T.h); prDot(at(1.4 * w / 3, -0.4), j); }
  else if (e === 'eye') { prDot(at(-0.6, -0.4), T.l); prDot(at(1.6, -0.4), T.l); prDot(at(0.5, -0.4), lit ? C.h : C.m); prDot(at(0.5, -1.2), T.m); prDot(at(0.5, 0.4), T.m); }
  else if (e === 'star') { const o = at(0.5, -0.4); prDot(o, lit ? C.h : T.h); for (const [a, b] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) prDot(at(0.5 + a, -0.4 + b), T.m); }
  else if (e === 'rune') { prLine(at(-0.4, -1.6), at(-0.4, 1), lit ? C.l : T.m, true); prLine(at(-0.4, -0.4), at(1.4, -1.4), lit ? C.l : T.m, true); prLine(at(-0.4, -0.2), at(1.4, 0.8), lit ? C.l : T.m, true); }
  else if (e === 'moon') { prDot(at(0, -1.2), T.l); prDot(at(-0.6, -0.4), T.l); prDot(at(-0.6, 0.4), T.l); prDot(at(0, 1.1), T.l); prDot(at(0.6, -0.2), lit ? C.h : T.m); }
}

// (v0.42.0) The shut grimoire's own shape, then what's on it and what hangs off it. at: the book's frame (a across,
// the spine at -w; b down, its foot at +h).
function lookBookShut(at, R, L, lit) {
  const w = 3, h = 3.6, sh = L.shape || 'rect', T = R.gold, Cv = R.cover, C = R.crystal;
  prPart();
  if (sh === 'slab') prPoly([at(-2, -h - 0.3), at(2, -h - 0.3), at(w + 0.3, -2.6), at(w + 0.3, 2.6), at(2, h + 0.3), at(-2, h + 0.3), at(-w - 0.3, 2.6), at(-w - 0.3, -2.6)], Cv, 0.4);
  else if (sh === 'shell') {
    // a scallop: lobes along the top, narrowing to its hinge at the foot
    const pts = []; for (let i = 0; i <= 8; i++) { const a = -w - 0.6 + i * (2 * w + 1.2) / 8; pts.push(at(a, -h - (i % 2 ? 0.9 : 0))); }
    prPoly(pts.concat([at(w * 0.6, h + 0.2), at(-w * 0.6, h + 0.2)]), Cv, 0.5);
    for (const a of [-2.4, -1.2, 0, 1.2, 2.4]) prLine(at(a * 0.3, h - 0.4), at(a, -h + 0.4), Cv.d, true);
  }
  else if (sh === 'thick') { prPoly([at(-w, -h), at(w, -h), at(w, h + 0.4), at(-w, h + 0.4)], Cv, 0.4); }
  else prPoly([at(-w, -h), at(w, -h), at(w, h), at(-w, h)], Cv, 0.4);
  // the page edges along its foot (a deep block on a thick one), the spine
  prPart();
  if (sh === 'thick') { prLine(at(2.6, h - 0.6), at(-2.0, h - 0.6), R.page.l); prLine(at(2.6, h + 0.4), at(-2.0, h + 0.4), R.page.m); prLine(at(-2.6, -h + 0.3), at(-2.6, h), Cv.d); prLine(at(-1.9, -h + 0.3), at(-1.9, h), Cv.d); for (let b = -h + 1; b < h - 1; b += 1.4) prDot(at(w - 0.4, b), T.l); }
  else if (sh !== 'shell') { prLine(at(2.6, h - 0.2), at(-2.4, h - 0.2), R.page.l); prLine(at(-2.6, -h + 0.3), at(-2.6, h - 0.3), Cv.d); }
  if (sh === 'slab') for (const [a, b] of [[-2, -h + 0.5], [2, -h + 0.5], [2, h - 0.5], [-2, h - 0.5]]) prDot(at(a, b), T.h);
  if (sh !== 'shell') lookBookCover(at, R, L, w, h, lit);
  else { prDot(at(0, h - 0.8), lit ? C.h : T.h); prDot(at(0, h - 1.6), T.l); }
  // what stands out of its outline
  prPart();
  if (sh === 'shard') for (const [a, b, da, db] of [[-w, -h, -1.6, -2.4], [w, -h, 2.2, -2.0], [w, h, 2.0, 1.4], [w, 0, 2.6, -0.4]]) { prPart(); prCap(at(a, b), at(a + da, b + db), 1.1, 0.2, C, 0.6); prDot(at(a + da * 0.6, b + db * 0.6), C.h); }
  if (sh === 'star') for (const [a, b, da, db] of [[-w, -h, -1.8, -1.8], [w, -h, 1.8, -1.8], [w, h, 1.8, 1.8], [-w, h, -1.8, 1.8]]) { prPart(); prPoly([at(a - da * 0.2, b + db * 0.6), at(a + da, b + db), at(a + da * 0.6, b - db * 0.2)], T, 0.5); prDot(at(a + da * 0.7, b + db * 0.7), T.h); }
  if (sh === 'wave') { prPart(); prCap(at(w - 1, -h), at(w + 1.2, -h - 1.6), 1.0, 0.8, Cv, 0.6); prCap(at(w + 1.2, -h - 1.6), at(w + 0.2, -h - 2.6), 0.8, 0.4, Cv, 0.6); prDot(at(w + 0.6, -h - 2.2), C.h); for (let a = -w; a < w; a += 1.5) prDot(at(a + 0.7, h + 0.5), T.l); }
  lookBookX(at, R, L, w, h, lit, false);
}
// The parts that hang off a grimoire, shut or open (open: W is half its spread, the spine at a = 0).
function lookBookX(at, R, L, w, h, lit, open) {
  const T = R.gold, C = R.crystal, F = R.sash, Cv = R.cover, sp = open ? 0 : -w;
  for (const f of L.x || []) {
    prPart();
    if (f === 'prisms') for (const s of [-1, 1]) {
      const x = s * (w + 1.4);
      prPoly([at(x - 1.7, 0), at(x, -3.3), at(x + 1.7, 0), at(x, 3.3)], T, 0.5);
      prDot(at(x, -1), T.h);
    }
    if (f === 'quill') { const a = open ? w - 1 : 1.6; prCap(at(a, -h + 0.4), at(a + (open ? 2.2 : 3.4), -h - 5.0), 1.2, 0.3, F, 0.6); prLine(at(a + 0.2, -h), at(a + (open ? 2.0 : 3.0), -h - 4.4), F.h, true); prDot(at(a, -h + 0.6), T.d); }
    else if (f === 'tabs' || f === 'tabs2') { const n = f === 'tabs2' ? 2 : 1; for (let i = 0; i < n; i++) { const a = (open ? -1.4 : -0.6) + i * 1.6; prCap(at(a, h), at(a + 0.6, h + 3.4 + i * 1.4), 0.6, 0.6, F, 0.6); prDot(at(a + 0.2, h + 3.8 + i * 1.4), F.l); prDot(at(a + 1.0, h + 3.8 + i * 1.4), F.m); } }
    else if (f === 'strap' && !open) { prCap(at(-w, 0.4), at(w + 0.6, 0.4), 0.7, 0.7, Cv, 0.6); prPart(); prPoly([at(w - 0.2, -0.8), at(w + 1.4, -0.8), at(w + 1.4, 1.6), at(w - 0.2, 1.6)], T, 0.3); prDot(at(w + 0.6, 0.4), T.d); }
    else if (f === 'chain') { for (let i = 0; i <= 6; i++) { const k = i / 6, a = sp + 0.4 + k * 2.6, b = h - 0.2 + Math.sin(k * Math.PI) * 3.2; prDot(at(a, b), i % 2 ? T.d : T.l); } prPart(); prEll(at(sp + 3.0, h + 0.6), 0.9, 1.0, T, 0.5); }
    else if (f === 'wings') for (let i = 0; i < 3; i++) { const e = open ? w : sp, o = open ? 1 : -1; prPart(); prCap(at(e, -h + 1 + i * 1.6), at(e + o * (3.0 + i * 0.6), -h - 1.6 + i * 2.2), 1.0, 0.3, F, 0.6); }          // (open: off its far edge, clear of her)
    else if (f === 'shells') for (const [a, n] of [[open ? -2 : -1, 2.6], [open ? 2 : 1.4, 3.6]]) { prLine(at(a, h), at(a + 0.2, h + n), T.d, true); prPart(); prEll(at(a + 0.2, h + n + 0.8), 1.0, 0.8, C, 0.5); prDot(at(a, h + n + 0.6), C.h); }
    else if (f === 'heart' && !open) { prEll(at(w + 0.6, -0.9), 1.2, 1.1, T, 0.6); prEll(at(w + 0.6, 0.9), 1.2, 1.1, T, 0.6); prPart(); prPoly([at(w - 0.2, -1.8), at(w - 0.2, 1.8), at(w + 3.0, 0)], T, 0.5); prDot(at(w + 0.8, 0), lit ? C.h : Cv.d); }
    else if (f === 'crest' && !open) { prPoly([at(-1.4, -2.0), at(1.8, -2.0), at(1.8, 0.6), at(0.2, 2.2), at(-1.4, 0.6)], T, 0.4); prDot(at(0.2, -0.4), lit ? C.h : C.m); prLine(at(0.2, -1.4), at(0.2, 1.2), T.d, true); }
    else if (f === 'bolt') { const a0 = open ? w + 1 : w; prPoly([at(a0 - 0.2, -2.2), at(a0 + 2.2, -1.4), at(a0 + 1.0, -0.4), at(a0 + 3.0, 1.4), at(a0 + 0.2, 0.4), at(a0 + 1.0, -0.6), at(a0 - 0.2, -1.0)], T, 0.4); prDot(at(a0 + 2.6, 1.2), lit ? C.h : T.h); }
  }
}

// The archer's bow: the shape this look gives it, then the drawing. (archBow asks for the shape; the arrow and its
// light stay where they were, so her aim doesn't move.)
function lookBowShape() { const L = Looks.of('archer') || {}; return { len: L.len || 13, bend: L.bend || 2.4, flex: L.flex || 1 }; }
function lookBow(G, B, R, p) {
  const L = Looks.of('archer') || WEAPON_LOOKS.archNone, W = Looks.ramp(L.wood), T = Looks.ramp(L.tips), H = Looks.ramp(L.grip);
  const nk = p.wk > 0.5 || B.pull > 0.05 ? B.nockAt : null, sc = R.bone.m, g = G.handL;
  const add = (a, ...vs) => vs.reduce((o, [v, k]) => ({ x: o.x + v.x * k, y: o.y + v.y * k }), a);
  const mid = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }), u = B.u, X = L.x || [];
  // (v0.42.0) what stands behind the limbs: wings along their backs, a sun ring round the grip
  if (X.includes('wings')) for (const [m, tip, sd] of [[B.midA, B.tipA, -1], [B.midB, B.tipB, 1]]) for (let i = 0; i < 4; i++) {
    const k = 0.2 + i * 0.25, at = i < 2 ? mid(g, m, 0.5 + k) : mid(m, tip, k - 0.3), n = { x: B.n.x * sd, y: B.n.y * sd };
    prPart(); prCap(at, add(at, [u, 2.2 + i * 0.8], [n, 1.4 + i * 0.5]), 1.0, 0.3, i % 2 ? T : H, 0.6);
  }
  if (X.includes('sun')) { prPart(); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, r = i % 2 ? 3.4 : 4.6; prDot({ x: g.x + Math.cos(a) * r, y: g.y + Math.sin(a) * r }, i % 2 ? T.m : T.h); } }
  if (nk) { prPart(); prLine(B.tipA, nk, sc); prLine(nk, B.tipB, sc); } else { prPart(); prLine(B.tipA, B.tipB, sc); }
  const heart = X.includes('heart');
  for (const [m, tip, sd] of [[B.midA, B.tipA, -1], [B.midB, B.tipB, 1]]) {
    prPart();
    if (heart) { const lobe = add(g, [u, 3.4], [B.n, sd * 3.0]); prCap(g, lobe, 1.2, 1.2, W); prCap(lobe, m, 1.2, 1.1, W); }
    else prCap(g, m, 1.3, 1.1, W);
    prCap(m, tip, 1.1, 0.8, W);
  }
  if (L.wraps) for (const [m, tip] of [[B.midA, B.tipA], [B.midB, B.tipB]]) { prDot(mid(g, m, 0.7), H.l); if (L.wraps > 1) prDot(mid(m, tip, 0.35), H.m); }
  if (L.rune) { const U = Looks.ramp(L.rune); prLine(mid(g, B.midA, 0.3), mid(B.midA, B.tipA, 0.5), U.l, true); prLine(mid(g, B.midB, 0.3), mid(B.midB, B.tipB, 0.5), U.l, true); }
  prDot(B.tipA, T.l); prDot(B.tipB, T.l); prDot(mid(B.midA, B.tipA, 0.8), T.m); prDot(mid(B.midB, B.tipB, 0.8), T.m);
  // what stands out of it
  for (const f of X) for (const [m, tip, sd] of [[B.midA, B.tipA, -1], [B.midB, B.tipB, 1]]) {
    const d = { x: B.n.x * sd, y: B.n.y * sd };          // (along the limb, toward its tip)
    prPart();
    if (f === 'bindings') for (const k of [0.18, 0.42]) {
      const point = mid(m, tip, k);
      prCap(add(point, [u, -1.4]), add(point, [u, 1.3]), 0.6, 0.6, T);
    }
    if (f === 'fletch') { for (const j of [0, 1]) prCap(add(tip, [d, -0.6 - j * 1.4]), add(tip, [d, 0.6 - j * 1.4], [u, -2.6]), 0.9, 0.3, j ? H : T, 0.6); }
    else if (f === 'tusk') { const c = add(tip, [d, 1.2], [u, 1.4]); prCap(tip, c, 1.3, 0.9, T, 0.6); prCap(c, add(c, [u, 1.0], [d, -1.4]), 0.9, 0.3, T, 0.6); prDot(add(tip, [u, 0.6]), T.h); }
    else if (f === 'talon') { const c = add(tip, [d, 1.6]); prCap(tip, c, 0.9, 0.7, T, 0.6); prCap(c, add(c, [u, -1.8], [d, -0.4]), 0.7, 0.15, T, 0.6); prDot(c, T.h); }
    else if (f === 'plates') for (const k of [0.45, 0.85]) { const at = k < 0.6 ? mid(g, m, k + 0.3) : mid(m, tip, k - 0.5); prPart(); prEll(add(at, [u, 0.8]), 1.6, 1.4, T, 0.5); prDot(add(at, [u, 1.4]), T.h); }
    else if (f === 'blades') { const b = mid(g, m, 0.55); prPoly([add(b, [d, -1.8]), add(b, [u, 6.0], [d, 0.8]), add(b, [d, 1.2])], T, 0.4); prDot(add(b, [u, 4.4], [d, 0.4]), T.h); }
    else if (f === 'sun') { for (const a of [-0.7, 0, 0.7]) prLine(tip, add(tip, [d, Math.cos(a) * 2.6], [u, Math.sin(a) * 2.6]), T.l); }
  }
  if (X.includes('crest')) { prPart(); prPoly([add(g, [u, 0.6], [B.n, -2.0]), add(g, [u, 2.6], [B.n, -1.2]), add(g, [u, 2.6], [B.n, 1.2]), add(g, [u, 0.6], [B.n, 2.0])], T, 0.4); prDot(add(g, [u, 2]), H.h); for (const s of [-1, 1]) { const a = add(g, [B.n, s * 1.6]); prPart(); prCap(a, { x: a.x - 0.4 + s * 0.4, y: a.y + 4.4 }, 0.6, 0.6, H, 0.6); prDot({ x: a.x + s * 0.4, y: a.y + 5 }, H.l); } }
  prPart(); prEll(g, 1.4, 1.4, H, 0.5);
  if (heart) prDot(add(g, [u, 0.8]), H.h);
  if (X.includes('sun')) { prPart(); prEll(g, 1.8, 1.8, T, 0.5); prDot(g, T.h); }
  if (L.charm) { const C = Looks.ramp(L.charm), h = g; prPart(); prLine({ x: h.x, y: h.y + 1 }, { x: h.x - 0.6, y: h.y + 3.6 }, C.d); prDot({ x: h.x - 1, y: h.y + 4.2 }, C.l); prDot({ x: h.x - 0.6, y: h.y + 4.8 }, C.m); }
}

// The healer's staff and lantern: the staff from butt to top, the crook to its hook, bells, the lantern's cage.
function lookLantern(G, R, p) {
  const L = Looks.of('healer') || WEAPON_LOOKS.healNone, W = Looks.ramp(L.wood), B = Looks.ramp(L.brass), lit = Looks.ramp(L.lamp);
  prPart(); prCap(G.butt, G.top, 0.9, 0.9, W);
  if (L.wrap) { prLine({ x: lerp(G.butt.x, G.top.x, 0.55), y: lerp(G.butt.y, G.top.y, 0.55) }, { x: lerp(G.butt.x, G.top.x, 0.62), y: lerp(G.butt.y, G.top.y, 0.62) }, B.m, true); }
  const top = G.top, hk = G.hook, cr = L.crook || 'hook';
  prPart();
  if (cr === 'hook') { prCap(top, { x: top.x + 1.5, y: top.y - 1.5 }, 0.9, 0.8, W); prCap({ x: top.x + 1.5, y: top.y - 1.5 }, hk, 0.8, 0.7, W); }
  else if (cr === 'ring') { prCap(top, { x: top.x + 0.5, y: top.y - 1 }, 0.9, 0.8, W); for (let i = 0; i < 10; i++) { const a = i * TAU / 10; prDot({ x: top.x + 1.6 + Math.cos(a) * 2, y: top.y - 2 + Math.sin(a) * 2 }, i % 3 ? B.m : B.l); } prCap({ x: top.x + 2.6, y: top.y - 1 }, hk, 0.6, 0.6, B); }
  else if (cr === 'spiral') { prCap(top, { x: top.x + 1, y: top.y - 2 }, 0.9, 0.8, W); prCap({ x: top.x + 1, y: top.y - 2 }, { x: top.x + 3, y: top.y - 1.6 }, 0.8, 0.7, W); prCap({ x: top.x + 3, y: top.y - 1.6 }, hk, 0.7, 0.6, W); prDot({ x: top.x + 1.6, y: top.y - 0.6 }, W.h); }
  // (v0.42.0) heads with their own outline
  else if (cr === 'crescent') { const c = { x: top.x + 1.4, y: top.y - 2.6 }; let pr = null; for (let i = 0; i <= 8; i++) { const a = Math.PI * 0.95 - i * Math.PI * 1.15 / 8, q = { x: c.x + Math.cos(a) * 3.4, y: c.y - Math.sin(a) * 3.4 }, r = 0.4 + 0.8 * Math.sin(Math.PI * i / 8); if (pr) prCap(pr.q, q, pr.r, r, B, 0.6); pr = { q, r }; } prCap(top, { x: top.x - 1.6, y: top.y - 1.4 }, 0.9, 0.7, W); prCap({ x: top.x + 2.6, y: top.y - 0.4 }, hk, 0.5, 0.5, B); prDot({ x: c.x - 1, y: c.y - 3 }, B.h); }
  else if (cr === 'box') { prCap(top, { x: top.x, y: top.y - 1 }, 0.9, 0.9, W); for (const [a, b2, c, d] of [[-1.6, -1, 3.4, -1], [3.4, -1, 3.4, -5.4], [3.4, -5.4, -1.6, -5.4], [-1.6, -5.4, -1.6, -1]]) prCap({ x: top.x + a, y: top.y + b2 }, { x: top.x + c, y: top.y + d }, 0.7, 0.7, W, 0.6); prDot({ x: top.x + 0.9, y: top.y - 3.2 }, lit.l); prCap({ x: top.x + 3.4, y: top.y - 1 }, hk, 0.5, 0.5, B); }
  else if (cr === 'nautilus') { const c = { x: top.x + 1.6, y: top.y - 2.4 }; let pr = top; for (let i = 1; i <= 14; i++) { const a = Math.PI * 1.1 - i * 0.55, r = 3.6 - i * 0.22, q = { x: c.x + Math.cos(a) * r, y: c.y - Math.sin(a) * r }; prCap(pr, q, 0.9 - i * 0.03, 0.9 - i * 0.03, i % 2 ? W : B, 0.6); pr = q; } prCap({ x: top.x + 3.4, y: top.y - 1.4 }, hk, 0.5, 0.5, B); }
  else if (cr === 'icicles') { for (const [dx, dy] of [[-1.6, -4.6], [0.2, -6.4], [2.0, -4.8], [3.4, -2.6]]) { prPart(); prCap(top, { x: top.x + dx, y: top.y + dy }, 1.0, 0.2, lit, 0.6); prDot({ x: top.x + dx * 0.6, y: top.y + dy * 0.6 }, lit.h); } prPart(); prCap(top, hk, 0.6, 0.6, B); }
  else if (cr === 'plumes') { for (const [dx, dy] of [[-2.4, -4.0], [-0.6, -5.4], [1.2, -4.6]]) { prPart(); prCap({ x: top.x, y: top.y - 0.6 }, { x: top.x + dx, y: top.y + dy }, 1.1, 0.3, L.charm2 ? Looks.ramp(L.charm2) : B, 0.6); } prPart(); prCap(top, { x: top.x + 1.6, y: top.y - 1.2 }, 0.9, 0.7, W); prCap({ x: top.x + 1.6, y: top.y - 1.2 }, hk, 0.7, 0.6, W); }
  else if (cr === 'bellbar') { prCap(top, { x: top.x, y: top.y - 2 }, 0.9, 0.8, W); prCap({ x: top.x - 3, y: top.y - 2 }, { x: top.x + 3, y: top.y - 2 }, 0.8, 0.8, W, 0.6); for (const dx of [-2.6, 2.6]) { prPart(); prLine({ x: top.x + dx, y: top.y - 2 }, { x: top.x + dx, y: top.y - 0.6 }, B.d); prPoly([{ x: top.x + dx - 0.6, y: top.y - 0.8 }, { x: top.x + dx + 0.6, y: top.y - 0.8 }, { x: top.x + dx + 1.3, y: top.y + 1.4 }, { x: top.x + dx - 1.3, y: top.y + 1.4 }], B, 0.4); prDot({ x: top.x + dx, y: top.y + 1.8 }, B.h); } prPart(); prCap({ x: top.x + 3, y: top.y - 2 }, hk, 0.5, 0.5, B); }
  else if (cr === 'anchor') { prCap(top, { x: top.x, y: top.y - 4 }, 0.9, 0.8, W); prEll({ x: top.x, y: top.y - 5 }, 1.1, 1.1, B, 0.5); prCap({ x: top.x - 2.4, y: top.y - 2.6 }, { x: top.x + 2.4, y: top.y - 2.6 }, 0.6, 0.6, B, 0.6); for (const sd of [-1, 1]) { prCap({ x: top.x, y: top.y + 0.6 }, { x: top.x + sd * 2.6, y: top.y - 0.6 }, 0.7, 0.6, B, 0.6); prCap({ x: top.x + sd * 2.6, y: top.y - 0.6 }, { x: top.x + sd * 3.0, y: top.y - 2.0 }, 0.6, 0.2, B, 0.6); } prCap({ x: top.x + 2.6, y: top.y - 0.4 }, hk, 0.5, 0.5, B); }
  else if (cr === 'sunring') { prCap(top, { x: top.x + 0.6, y: top.y - 1.2 }, 0.9, 0.8, W); const c = { x: top.x + 1.4, y: top.y - 3.2 }; for (let i = 0; i < 12; i++) { const a = i * TAU / 12, r = i % 2 ? 2.4 : 3.6; prLine({ x: c.x + Math.cos(a) * 1.6, y: c.y + Math.sin(a) * 1.6 }, { x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r }, i % 2 ? B.m : B.h); } prPart(); prEll(c, 1.5, 1.5, lit, 0.5); prDot(c, lit.h); prPart(); prCap({ x: top.x + 2.4, y: top.y - 1 }, hk, 0.5, 0.5, B); }
  else if (cr === 'fork') { prCap(top, { x: top.x - 1, y: top.y - 2.4 }, 0.8, 0.6, W); prCap(top, { x: top.x + 1.6, y: top.y - 1.6 }, 0.9, 0.7, W); prCap({ x: top.x + 1.6, y: top.y - 1.6 }, hk, 0.7, 0.6, W); }
  // (plan 42) gnarl: knots along the shaft, a curl of wood over the top ending in a knob, a twine binding a third of the
  // way down with a sprig of lavender and the bells hanging from it
  let bAt = top;
  if (cr === 'gnarl') {
    { const bt = G.butt, dx = top.x - bt.x, dy = top.y - bt.y, ln = Math.hypot(dx, dy) || 1;          // (knots along the staff as it is drawn, so none pokes past a shortened foot)
      for (const [f, sd, c] of [[0.14, 1, W.d], [0.32, -1, W.l], [0.52, 1, W.d], [0.7, -1, W.l], [0.88, 1, W.m]]) prDot({ x: bt.x + dx * f - dy / ln * sd, y: bt.y + dy * f + dx / ln * sd }, c); }
    const c1 = { x: top.x + 0.4, y: top.y - 2.8 }, c2 = { x: top.x + 2.0, y: top.y - 3.8 }, c3 = { x: top.x + 3.6, y: top.y - 3.2 }, c4 = { x: top.x + 4.0, y: top.y - 1.6 };
    prPart(); prCap(top, c1, 0.9, 0.9, W); prCap(c1, c2, 0.9, 0.9, W); prCap(c2, c3, 0.9, 0.8, W); prCap(c3, c4, 0.8, 0.9, W);
    prDot({ x: c2.x, y: c2.y - 0.6 }, W.h); prDot(c4, W.l);
    prLine({ x: c4.x - 0.6, y: c4.y + 0.8 }, hk, B.d);
    const w1 = G.at(14, -1), w2 = G.at(14, 1), w3 = G.at(15.4, -1), w4 = G.at(15.4, 1);
    prPart(); prLine(w1, w2, B.m); prLine(w3, w4, B.d);
    const s0 = G.at(14.6, 1.4), lav = ['#3a2860', '#6a4aa0', '#9a7ad0', '#c8b0f0'];
    prDot({ x: s0.x + 0.6, y: s0.y + 1 }, '#3a5a2a'); prDot({ x: s0.x + 1, y: s0.y + 2 }, lav[2]); prDot({ x: s0.x + 1.4, y: s0.y + 3 }, lav[1]); prDot({ x: s0.x + 0.2, y: s0.y + 2.6 }, lav[3]); prDot({ x: s0.x + 1.8, y: s0.y + 1.6 }, '#e6d6b8');
    bAt = { x: s0.x - 0.4, y: s0.y + 0.6 };
  }
  for (let i = 0; i < (L.bells === undefined ? 2 : L.bells); i++) { const q = { x: bAt.x - 1 + (i % 2) * (cr === 'gnarl' ? 1.6 : 0.4), y: bAt.y + 3 + i * (cr === 'gnarl' ? 1 : 2) }; if (cr === 'gnarl') prDot({ x: q.x, y: q.y - 1 }, B.d); prDot(q, i % 2 ? B.m : B.l); }
  if (L.charm) { const C = Looks.ramp(L.charm); prPart(); prLine({ x: top.x - 0.4, y: top.y + 0.4 }, { x: top.x - 1.6, y: top.y + 4 }, C.m); prDot({ x: top.x - 1.8, y: top.y + 4.6 }, C.l); }
  const g = clamp(p.glow, 0, 1), LR = g > 0.25 ? lit : R.dim, Lp = G.lamp, cg = L.cage || 'round';
  prLine(hk, { x: Lp.x, y: Lp.y - (cg === 'tall' ? 4 : cg === 'censer' ? 3.6 : cg === 'house' ? 4.4 : 3) }, B.m);
  prPart();
  if (cg === 'tin') {
    for (const s of [-1, 1]) {
      prCap({ x: Lp.x - 2.6, y: Lp.y + s * 2.6 }, { x: Lp.x + 2.6, y: Lp.y + s * 2.6 }, 0.8, 0.8, B);
      prLine({ x: Lp.x + s * 2, y: Lp.y - 2 }, { x: Lp.x + s * 2, y: Lp.y + 2 }, B.l);
    }
    prPart(); prEll(Lp, 1.3, 1.8, LR, 0.4);
  }
  else if (cg === 'round') { prEll({ x: Lp.x, y: Lp.y - 2.4 }, 1.8, 0.9, B); prEll({ x: Lp.x, y: Lp.y + 2.6 }, 1.8, 0.8, B); prPart(); prEll(Lp, 1.9, 2.2, LR, 0.4); }
  else if (cg === 'tall') { prEll({ x: Lp.x, y: Lp.y - 3.4 }, 1.6, 0.9, B); prEll({ x: Lp.x, y: Lp.y + 3.2 }, 1.8, 0.8, B); prPart(); prEll(Lp, 1.5, 2.9, LR, 0.4); prLine({ x: Lp.x - 1.6, y: Lp.y - 2.6 }, { x: Lp.x - 1.6, y: Lp.y + 2.6 }, B.d); prLine({ x: Lp.x + 1.6, y: Lp.y - 2.6 }, { x: Lp.x + 1.6, y: Lp.y + 2.6 }, B.d); }
  else if (cg === 'bell') { prPoly([{ x: Lp.x - 1, y: Lp.y - 3 }, { x: Lp.x + 1, y: Lp.y - 3 }, { x: Lp.x + 2.4, y: Lp.y + 2.4 }, { x: Lp.x - 2.4, y: Lp.y + 2.4 }], B, 0.4); prPart(); prEll({ x: Lp.x, y: Lp.y + 0.6 }, 1.4, 1.6, LR, 0.4); prLine({ x: Lp.x - 2.6, y: Lp.y + 2.8 }, { x: Lp.x + 2.6, y: Lp.y + 2.8 }, B.l); }
  else if (cg === 'star') { prEll({ x: Lp.x, y: Lp.y - 2.6 }, 1.2, 0.8, B); prPart(); prEll(Lp, 2.0, 2.0, LR, 0.4); for (const [a, b] of [[0, -3.4], [3, 0], [0, 3.2], [-3, 0], [2.1, -2.1], [-2.1, -2.1], [2.1, 2.1], [-2.1, 2.1]]) prDot({ x: Lp.x + a, y: Lp.y + b }, Math.abs(a) + Math.abs(b) > 3.5 ? B.m : B.l); }
  else if (cg === 'censer') { prEll({ x: Lp.x, y: Lp.y - 2.6 }, 1.2, 1.2, B); prPoly([{ x: Lp.x - 2.6, y: Lp.y - 1 }, { x: Lp.x + 2.6, y: Lp.y - 1 }, { x: Lp.x + 1.6, y: Lp.y + 2.4 }, { x: Lp.x - 1.6, y: Lp.y + 2.4 }], B, 0.5); prPart(); prEll({ x: Lp.x, y: Lp.y - 0.4 }, 1.6, 0.8, LR, 0.4); for (const dx of [-1.2, 0, 1.2]) prDot({ x: Lp.x + dx, y: Lp.y + 1 }, B.d); prLine({ x: Lp.x - 3, y: Lp.y - 1.2 }, { x: Lp.x + 3, y: Lp.y - 1.2 }, B.l); }
  else if (cg === 'heart') { for (const sd of [-1, 1]) prEll({ x: Lp.x + sd * 1.3, y: Lp.y - 1.0 }, 1.6, 1.5, B, 0.5); prPoly([{ x: Lp.x - 2.8, y: Lp.y - 0.6 }, { x: Lp.x + 2.8, y: Lp.y - 0.6 }, { x: Lp.x, y: Lp.y + 3.4 }], B, 0.4); prPart(); for (const sd of [-1, 1]) prEll({ x: Lp.x + sd * 1.0, y: Lp.y - 0.8 }, 1.0, 1.0, LR, 0.4); prPoly([{ x: Lp.x - 1.8, y: Lp.y - 0.4 }, { x: Lp.x + 1.8, y: Lp.y - 0.4 }, { x: Lp.x, y: Lp.y + 2.2 }], LR, 0.3); }
  // (plan 42) house: a brass lantern with a pointed roof and a ring on top, panes of light between its bars, a wide foot
  else if (cg === 'house') { prPoly([{ x: Lp.x - 2.4, y: Lp.y - 2.2 }, { x: Lp.x + 2.4, y: Lp.y - 2.2 }, { x: Lp.x + 0.6, y: Lp.y - 4.0 }, { x: Lp.x - 0.6, y: Lp.y - 4.0 }], B, 0.4); prDot({ x: Lp.x, y: Lp.y - 4.4 }, B.l); prEll({ x: Lp.x, y: Lp.y + 2.6 }, 2.2, 0.8, B); prPart(); prPoly([{ x: Lp.x - 2.2, y: Lp.y - 2 }, { x: Lp.x + 2.2, y: Lp.y - 2 }, { x: Lp.x + 2.2, y: Lp.y + 2.2 }, { x: Lp.x - 2.2, y: Lp.y + 2.2 }], B, 0.4); prPart(); prPoly([{ x: Lp.x - 1.2, y: Lp.y - 1.4 }, { x: Lp.x + 1.4, y: Lp.y - 1.4 }, { x: Lp.x + 1.4, y: Lp.y + 1.8 }, { x: Lp.x - 1.2, y: Lp.y + 1.8 }], LR, 0.5); }
  else if (cg === 'hex') { prPoly([{ x: Lp.x - 1.2, y: Lp.y - 2.8 }, { x: Lp.x + 1.2, y: Lp.y - 2.8 }, { x: Lp.x + 2.2, y: Lp.y }, { x: Lp.x + 1.2, y: Lp.y + 2.8 }, { x: Lp.x - 1.2, y: Lp.y + 2.8 }, { x: Lp.x - 2.2, y: Lp.y }], B, 0.3); prPart(); prEll(Lp, 1.4, 2.0, LR, 0.4); }
  prDot(Lp, g > 0.7 ? LR.h : g > 0.25 ? LR.l : LR.m); if (g > 0.7) prDot({ x: Lp.x - 1, y: Lp.y }, LR.l);
}

// ---------------------------------------------------------------- the light of the best weapons
// A weapon with a glow lights the stage round it a little, breathing; one with an aura gives off its own small things
// (embers, motes of light, stars). The view asks for both each frame (View.glows, View.drawFx).
const lookPoint = (v, k, t) => {
  if (typeof View !== 'undefined' && View.bladeOff && View.bladeOff(v.u, t)) return null;          // (v0.70.8) his sword in someone else's hands (a pair move)
  if (v.art.edge && v.p && !v.art.crystal) { const [a, b] = v.art.edge(v.p); return { x: v.x + lerp(a.x, b.x, k) * (v.flip ? -1 : 1), y: v.y + v.lift + lerp(a.y, b.y, k) }; }
  if (v.art.crystal && v.p) { const c = v.art.crystal(v.p); return { x: v.x + c.x, y: v.y + v.lift + c.y }; }
  return null;
};
function lookGlows(vis, t, out) {
  for (const v of vis) {
    if (v.u.side !== 'hero' || v.u.down || !v.p || (v.alpha !== undefined && v.alpha <= 0)) continue;
    const L = Looks.of(v.u.kind); if (!L || !L.glow) continue;
    const at = lookPoint(v, 0.6, t); if (!at) continue;
    out.push({ x: at.x, y: at.y, r: L.aura ? 22 : 16, col: hexRGB(L.glow), a: (L.aura ? 0.16 : 0.1) + 0.04 * Math.sin(t * 3.1 + v.u.id) });
  }
}
function lookFx(vis, q, t) {
  for (const v of vis) {
    if (v.u.side !== 'hero' || v.u.down || !v.p) continue;
    const L = Looks.of(v.u.kind); if (!L || !L.aura) continue;
    const cols = (L.soul || L.core || L.rune || L.crystal || L.lamp || [L.glow, L.glow, L.glow, '#ffffff']).slice(1);
    for (let i = 0; i < 5; i++) {
      const life = 1.1, ph = ((t + i * 0.23 + v.u.id * 0.37) % life) / life, seed = Math.floor((t + i * 0.23 + v.u.id * 0.37) / life) * 7 + i;
      const at = lookPoint(v, 0.15 + hash2(seed, 3, 9) * 0.8, t); if (!at) continue;
      let x = at.x, y = at.y;
      if (L.aura === 'embers') { x += Math.sin(ph * 6 + i) * 1.5; y -= ph * 10; }
      else if (L.aura === 'motes') { x += (hash2(seed, 5, 9) - 0.5) * 6; y += (hash2(seed, 6, 9) - 0.5) * 6 - ph * 3; }
      else { const a = ph * TAU + i * 1.3; x += Math.cos(a) * 6; y += Math.sin(a) * 3 - 2; }
      if (ph > 0.85 && Math.floor(t * 20 + i) % 2) continue;
      q.fillStyle = ph < 0.3 ? cols[2] || '#ffffff' : ph < 0.65 ? cols[1] : cols[0];
      q.fillRect(Math.round(x), Math.round(y), 1, 1);
      if (L.aura === 'stars' && ph < 0.4) { q.fillStyle = cols[1]; q.fillRect(Math.round(x) - 1, Math.round(y), 1, 1); q.fillRect(Math.round(x) + 1, Math.round(y), 1, 1); }
    }
  }
}
