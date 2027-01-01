'use strict';
// (plan 35) Boons that change how you play: the cards. The user, after playing to the second boss: "I think the boons
// could be a little bit better adjusted, just more fun overall", then approved docs/plan/done/35-boons.md (2026-12-09).
//  - Signature boons (sig): three for each fighter, each changing one of their moves, with its own effect on screen
//    (rules in js/engine.js, SIG; looks in js/sigfx.js). move: the move it changes, said on the card.
//  - Levels: a boon you own can come again; taking it again raises it (I, II, III). lv: what each level says, the
//    number said plainly. Every copy adds its mods again (a signature boon's mod counts its level).
//  - Pair boons (pair): offered only when both fighters own a signature boon of the kind it names (needs), with both
//    their faces on the card. They are the party's (every fighter's mods hold them), and have one level.
//  - The trim: Tailwind, Pilgrim's Purse and Layered Wards are no longer offered (gone); a run that owns one keeps it.
// Loaded after run.js and boonicons.js: it adds to BOONS and BOON_ICONS.

const SIG_BOONS = {
  // ---- the hero
  burningGround: { for: 'hero', move: 'Three cuts', kind: 'fire', name: 'Burning Ground', mod: { sigGround: 1 }, lv: [
    'Land the last hit of Three cuts in time to ignite the ground. The enemy gains Burn each turn for 2 turns.',
    'Land the last hit of Three cuts in time to ignite the ground. The enemy gains Burn each turn for 3 turns.',
    'Land the last hit of Three cuts in time to ignite the ground. The enemy gains Burn each turn for 4 turns.'] },
  returnCut: { for: 'hero', move: 'Counter', kind: 'blade', name: 'Return Cut', mod: { sigReturn: 1 }, lv: [
    "Follow each counter with a free cut for 50% of its damage.",
    "Follow each counter with a free cut for 75% of its damage.",
    "Follow each counter with a free cut for the same damage."] },
  flare: { for: 'hero', move: 'Three cuts', kind: 'fire', name: 'Flare', mod: { sigFlare: 1 }, lv: [
    'Land every hit of Three cuts CLEAN. The final hit bursts and strikes all other enemies for half of its damage.',
    'Land every hit of Three cuts CLEAN. The final hit bursts and strikes all other enemies for three quarters of its damage.',
    'Land every hit of Three cuts CLEAN. The final hit bursts and strikes all other enemies for its full damage.'] },
  // ---- the mage
  overflow: { for: 'mage', move: 'Attack spells', kind: 'spell', name: 'Overflow', mod: { sigOverflow: 1 }, lv: [
    "Cast a spell with all CLEAN presses. A copy hits another enemy for 40% of the spell's damage. A lone enemy takes both hits.",
    "Cast a spell with all CLEAN presses. A copy hits another enemy for 60% of the spell's damage. A lone enemy takes both hits.",
    "Cast a spell with all CLEAN presses. A copy hits another enemy for 80% of the spell's damage. A lone enemy takes both hits."] },
  brittle: { for: 'mage', move: 'Frost spells', kind: 'frost', name: 'Brittle', mod: { sigBrittle: 1 }, lv: [
    'Frost spells inflict Chill. The next physical hit shatters Chill and deals 80% more.',
    'Frost spells inflict Chill. The next physical hit shatters Chill and deals 120% more.',
    'Frost spells inflict Chill. The next physical hit shatters Chill and deals 160% more.'] },
  springRain: { for: 'mage', move: 'Water spells', kind: 'water', name: 'Spring Rain', mod: { sigRain: 1 }, lv: [
    'Sophie\'s water spells also heal the fighter with the lowest HP, for 8% of their max HP.',
    'Sophie\'s water spells also heal the fighter with the lowest HP, for 12% of their max HP.',
    'Sophie\'s water spells also heal the fighter with the lowest HP, for 16% of their max HP.'] },
  // ---- the duelist
  riposteStep: { for: 'duelist', move: 'Dodge', kind: 'marks', name: 'Riposte Step', mod: { sigStep: 1 }, lv: [
    "A successful dodge leaves 1 Mark on the attacker.",
    "A successful dodge leaves 2 Marks on the attacker.",
    "A successful dodge leaves 3 Marks on the attacker."] },
  encore: { for: 'duelist', move: 'Finishers', kind: 'marks', name: 'Encore', mod: { sigEncore: 1 }, lv: [
    'If Simon\'s finisher knocks out an enemy, half the Marks it used (rounded up) jump to the next enemy.',
    'If Simon\'s finisher knocks out an enemy, all the Marks it used jump to the next enemy, golden Marks included.',
    'If Simon\'s finisher knocks out an enemy, all the Marks it used jump to the next enemy, golden Marks included, plus 1 more.'] },
  afterimage: { for: 'duelist', move: 'Passata', kind: 'marks', name: 'Afterimage', mod: { sigEcho: 1 }, lv: [
    'Simon\'s double repeats the last cut of Passata for 80% of its damage.',
    'Simon\'s double repeats the last cut of Passata for 110% of its damage.',
    'Simon\'s double repeats the last cut of Passata for 140% of its damage.'] },
  // ---- the archer
  ricochet: { for: 'archer', move: 'Shots', kind: 'arrow', name: 'Ricochet', mod: { sigRicochet: 1 }, lv: [
    "A CLEAN release ricochets to another enemy for 40% of the shot's damage. A lone enemy takes both hits.",
    "A CLEAN release ricochets to another enemy for 60% of the shot's damage. A lone enemy takes both hits.",
    "A CLEAN release ricochets to another enemy for 80% of the shot's damage. A lone enemy takes both hits."] },
  // (2026-12-31: it was Pinned, "delays the enemy by an extra 30%", which did nothing: a CLEAN Pinning Shot is at the delay limit already. The id and the mod stay, for runs that own it)
  pinned: { for: 'archer', move: 'Pinning Shot', kind: 'arrow', name: 'Spreading Roots', mod: { sigPin: 1 }, lv: [
    "A CLEAN Pinning Shot delays all other enemies by 40% of a turn (elites 30%, bosses 20%) and fills their stagger bars by 10%. A lone enemy's own bar fills by 10%.",
    "A CLEAN Pinning Shot delays all other enemies by 40% of a turn (elites 30%, bosses 20%) and fills their stagger bars by 20%. A lone enemy's own bar fills by 20%.",
    "A CLEAN Pinning Shot delays all other enemies by 40% of a turn (elites 30%, bosses 20%) and fills their stagger bars by 30%. A lone enemy's own bar fills by 30%."] },
  fireArrows: { for: 'archer', move: 'Shots', kind: 'arrow', name: 'Fire Arrows', mod: { sigFireArrow: 1 }, lv: [
    'Tess\'s shots set Burn on an enemy {hero} hit on his last turn.',
    'Tess\'s shots set 2 Burn on an enemy {hero} hit on his last turn.',
    'Tess\'s shots set 3 Burn (the maximum) on an enemy {hero} hit on his last turn.'] },
  // ---- the healer
  ringingNote: { for: 'healer', move: 'Songs', kind: 'song', name: 'Ringing Note', mod: { sigRing: 1 }, lv: [
    'Time every note CLEAN. The last note also hits the front enemy, as hard as Lantern Song.',
    'Time every note CLEAN. The last note also hits the front enemy, one and a half times as hard as Lantern Song.',
    'Time every note CLEAN. The last note also hits the front enemy, twice as hard as Lantern Song.'] },
  overflowingCup: { for: 'healer', move: 'Heals', kind: 'song', name: 'Overflowing Cup', mod: { sigCup: 1 }, lv: [
    'When Celestia heals an ally past full HP, half of the extra becomes a ward on that ally (up to 30% of max HP).',
    'When Celestia heals an ally past full HP, 75% of the extra becomes a ward on that ally (up to 30% of max HP).',
    'When Celestia heals an ally past full HP, all of the extra becomes a ward on that ally (up to 30% of max HP).'] },
  bellToll: { for: 'healer', move: 'Songs', kind: 'song', name: 'Bell Toll', mod: { sigToll: 1 }, lv: [
    'Celestia\'s third song each fight gives everyone 1 Focus.',
    'Celestia\'s third song each fight gives everyone 2 Focus.',
    'Every 3rd song gives everyone 2 Focus.'] },
};
for (const id in SIG_BOONS) Object.assign(SIG_BOONS[id], { sig: true, tier: 2, text: SIG_BOONS[id].lv[0], set: true });

// The pair boons: pair, the two it is for; needs, for each, the signature boons that count
const PAIR_BOONS = {
  steam: { party: true, pair: ['hero', 'mage'], needs: { hero: ['burningGround', 'flare'], mage: ['springRain'] }, move: 'Water spells', name: 'Steam', mod: { pairSteam: 1 },
    text: "When Sophie casts a water spell while an enemy has Burn, steam bursts out and hits every enemy." },
  huntingMark: { party: true, pair: ['duelist', 'archer'], needs: { duelist: ['riposteStep', 'encore', 'afterimage'], archer: ['ricochet', 'pinned', 'fireArrows'] }, move: 'Shots', name: 'Hunting Mark', mod: { pairHunt: 1 },
    text: "Tess's shots add 1 Mark to an enemy that already has Simon's Marks." },
  lanternFire: { party: true, pair: ['hero', 'healer'], needs: { hero: ['burningGround', 'returnCut', 'flare'], healer: ['ringingNote', 'overflowingCup', 'bellToll'] }, move: 'Heals', name: 'Lantern Fire', mod: { pairLantern: 1 },
    text: "Celestia's heals also give {hero} 1 ember of Heat." },
};
for (const id in PAIR_BOONS) Object.assign(PAIR_BOONS[id], { tier: 2, set: true });
Object.assign(BOONS, SIG_BOONS, PAIR_BOONS);

// (section 2) the old boons that could already be taken twice say what the second does
const BOON_LV2 = {
  kindling: 'Everyone starts each fight with 4 more Focus.',
  lightStep: 'A dodge in time gives 2 Focus.',
  dressing: 'Everyone heals 100 HP after each won fight.',
  deepBreath: 'Bracing heals 16% of max HP.',
  hammerWrist: 'Counters fill stagger 125% more.',
  firstLight: 'Double damage on the first turn of each fight.',
  reapersDue: 'Knocking out an enemy gives 2 Focus and heals 10% of max HP.',
  bloodPrice: 'A critical hit heals 6% of max HP, once per turn.',
  barbs: 'Blocking a hit in time hurts the attacker for 150% of its damage.',
};
for (const id in BOON_LV2) if (BOONS[id]) BOONS[id].lv = [BOONS[id].text, BOON_LV2[id]];
// (section 5) the trim
for (const id of ['tailwind', 'purse', 'layered']) if (BOONS[id]) BOONS[id].gone = true;

// ---------------------------------------------------------------- levels, in words
const BOON_ROMAN = ['', 'I', 'II', 'III', 'IV'];
// how many times it can be taken
const boonMax = id => { const B = BOONS[id]; return B.lv ? B.lv.length : (B.set || B.tier === 2 ? 1 : 2); };
// its name at a level (I is left off a boon that can't go higher)
const boonNameAt = (id, n) => BOONS[id].name + (boonMax(id) > 1 && n >= 1 ? ' ' + BOON_ROMAN[n] : '');
// what it does at a level (1 the first)
const boonTextAt = (id, n) => { const B = BOONS[id]; return B.lv ? B.lv[clamp(n, 1, B.lv.length) - 1] : B.text; };
// (section 3) a pair boon is ready when both its fighters are in the run and each owns one of the boons it needs
function pairReady(s, id) {
  const B = BOONS[id];
  if (!B.pair) return false;
  const kinds = ['hero'].concat((s.party || []).map(p => p.kind));
  return B.pair.every(k => kinds.includes(k) && B.needs[k].some(n => s.boons.includes(n + '@' + k)));
}

// ---------------------------------------------------------------- their pictures (boonicons.js draws them)
Object.assign(BOON_ICONS, {
  // fire standing on the stone under it
  burningGround: [
    '...............', '......f........', '.....fF....f...', '....fFy...fFf..', '....FyFf.fFyF..', '...fFyyFfFyyFf.', '..fFyeyFFFyeyF.',
    '..FeyEyeFeyEeFf', '.fFeEEEeFeEEeF.', '.FeEEEEEEEEEEe.', 'ooooooooooooooo', 'oOoOOoOOOoOOoOo', '.OOOOOOOOOOOOO.', '...............'],
  // the blade swung down, and the ember arc of the cut coming back up
  returnCut: [
    '.............ww', '............wsS', '...ff......wsS.', '..fF.F....wsS..', '.fF...F..wsS...', '.F.....FwsS....', 'fF.....wsSF....',
    'F.....wsS.F....', 'F....wsS..F....', 'Ff..gsS..fF....', '.FfgGS..fF.....', '..gGgFfFf......', '.gG..G.........', 'GG.............'],
  // a starburst of fire, white at its heart
  flare: [
    '.......f.......', '.......F.......', '..f....F....f..', '...F..fyf..F...', '....FfyyyfF....', '....fyywyyf....', '.fFFyywwwyyFFf.',
    '....fyywyyf....', '....FfyyyfF....', '...F..fyf..F...', '..f....F....f..', '.......F.......', '.......f.......'],
  // a spell, and a smaller copy of it flying off
  overflow: [
    '...............', '....IIIII......', '...IiiiiiI.....', '..IiiwwiiiJ....', '..IiwwiiiiJ....', '..IiiiiiiiJ....', '..IiiiiiiJJ.....',
    '...JiiiiJJ..i..', '....JJJJ...iIi.', '...........IwiJ', '..........IiiiJ', '...........JJJ.', '...............'],
  // a shard of ice with a crack run through it
  brittle: [
    '.......i.......', '......iwi......', '.....iiwiI.....', '.....iwiII.....', '....iiwkIIJ....', '....iwiIkIJ....', '...iiwiIIkJJ...',
    '...iwikIIIJJ...', '....iiIkIJJ....', '.....iIIkJ.....', '......iIJ......', '.......J.......'],
  // a small cloud, its rain falling on new grass
  springRain: [
    '.....nnnn......', '...nnnnnnnn....', '..nnnnnnnnnnn..', '.nnnnnnnnnnnnn.', '..NNNNNNNNNNN..', '...............', '...i...i...i...',
    '..i...i...i....', '...............', '....i...i...i..', '...i...i...i...', '...............', '..m..m...m..m..', '.mMm.mMm.mMm.mM'],
  // the rapier's point, and the step to one side left behind it in violet
  riposteStep: [
    '..............w', '.............ws', '............ws.', '...........ws..', '..........ws...', '..v......ws....', '.vV.....ws.....',
    'vV.....ws......', 'V..v..ws.......', '..vV.gS........', '.vV..Gg........', '.V..g..G.......', '...g...........'],
  // three Marks, the last of them leaping on to the next
  encore: [
    '...............', '.........vv....', '....V...vXXv...', '...V.....vv....', '..V.........V..', '..V..........V.', '.vv..........V.',
    'vXXv........vv.', '.vv........vXXv', '............vv.'],
  // the rapier, and a violet copy of it cutting beside it
  afterimage: [
    '.........v...w.', '........vV..ws.', '.......vV..ws..', '......vV..ws...', '.....vV..ws....', '....vV..ws.....', '...vV..ws......',
    '..vV..ws.......', '.XX..gS........', '.X..gGg........', '...g..G........', '..g............'],
  // an arrow off a spark, on to the next
  ricochet: [
    'm..............', '.mb............', '..b............', '...b...........', '....b......ws..', '.....b....ws...', '......b..bs....',
    '.......ybb.....', '......yyy......', '.......y.......'],
  // an arrow driven into the ground, its roots running out both ways and coming up
  pinned: [
    '..m.m..........', '...mm..........', '....b..........', '.....b.........', '......b........', 'g......b.....g.', '.bg.....b...gb.',
    '..b.....s...b..', 'g.bb...bs..bb.g', '.bbbbbbbbbbbbb.', '...bb.bbb.bb...', 'ooooobbobbboooo', 'OOoOOOOoOOOOoOO'],
  // an arrow with fire along it
  fireArrows: [
    '...............', '.............w.', '............ws.', '...........bS..', '.......f..b....', '......fFfb.....', '.....fFybF.....',
    '....fFyb.F.....', '...fFeb.F......', '..fFeb.f.......', '.fFmmF.........', '..mm...........', '.m.............'],
  // her lantern, and the note rung out of it
  ringingNote: [
    '.....GgG.......', '.....G.G.......', '....gGGGg......', '...gyyyyyg..y..', '...gyywyyg...y.', '...gyyyyyg.y..y', '...gyywyyg..y.y',
    '...gyyyyyg.y..y', '....ggggg....y.', '......c.....y..', '......c........', '......c........', '......B........'],
  // a cup, its light running over the rim
  overflowingCup: [
    '....y.....y....', '...y.y...y.y...', '..gyyyyyyyyyg..', '..gyyywwwyyyg..', '..GgyyyyyyygG..', 'y..Ggyyyyygy..y', '.y..GgyyygG..y.',
    '.....GgggG.....', '.......g.......', '.......g.......', '......gGg......', '....GGgggGG....'],
  // a bell, swung
  bellToll: [
    '.......G.......', '......gGg......', '.....gyyyg.....', '....gyywyyg....', '....gyyyyyg....', '...gyyyyyyyg...', '...gyywyyyyg...',
    '..gyyyyyyyyyg..', '..GgggggggggG..', '.......y.......', '......yGy......', '.......y.......'],
  // steam rising off a burn struck by water
  steam: [
    '....nn....nn...', '...n..n..n..n..', '....nn.nn..nn..', '..nnnnnnnnnn...', '.nnNnnnnnNnnn..', '..nnnnnnnnnnn..', '...NNnnnNNN....',
    '.....i...i.....', '....iIi.iIi....', '.....i...i.....', '..f...fFf...f..', '.fFf.fFyFf.fFf.', 'fFeFfFeyeFfFeFf'],
  // her arrow through his Mark
  huntingMark: [
    '...............', '......vv.......', '.....vXXv......', '....vXvvXv.....', '...vXv..vXv.ws.', '..vXv...bvXws..', '..vXv..b.vbs...',
    '...vXvb.vXv....', '....vbvvXv.....', '...mbXXXv......', '..mm..vv.......', '.m.............'],
  // the lantern, an ember flying from it
  lanternFire: [
    '.....GgG.....f.', '.....G.G....fFf', '....gGGGg....f.', '...gyyyyyg..f..', '...gyfFfyg.....', '...gyFeFyg.f...', '...gyfEfyg.....',
    '...gyyyyyg.....', '....ggggg......', '......c........', '......c........', '......c........', '......B........'],
});
