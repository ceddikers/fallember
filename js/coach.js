'use strict';
// (v0.59.0) Short lessons the first time something new comes up. The user: "when a new party member is introduced
// the tutorial should explain how they play so you dont need to explain it in the skill description", and "make the
// leveling system have a tutorial too to explain each part".
// (v0.61.0) The user: "Attack / Skills / Items (whatever else) / Ultimate (all of these explained in the tutorial,
// gravecaller style (for all tutorials) where they can do a grey out and highlight what the player needs to look at so
// it can be explained)", "'clean' vs 'perfect' needs to be defined and his tutorial when hes introduced needs to really
// hammer home how his kit works", and "the level up screen as a whole can be reworked and build the tutorial around the
// rework". So a page can point at something (at): the screen goes dark round it, a gold frame marks it, and the slab
// sits beside it. A page can carry a small picture (pic) of the timing bars.
// The first two acts teach during play. The Yard, gauges and level screen file the matching reference pages.
// An offer is optional. Later recruits and special encounters can still open the spotlight between actions.
// Bank.story['taught.' + id] makes the full lesson available under How to play.
// Plain words (docs/plan/14-writing-style.md): short, direct, one idea a page.
//
// A page: a string, or { say, at, pic, need }. at: 'menuBox', 'menu:<command id>', 'party:<kind>' (their row of the
// party panel), 'gauge:<kind>' (the diamonds under their health), 'lv:<part>'. pic: 'grades' or 'sweep'. need(): the
// page is left out when it says false (a command that isn't there).

const COACH = {
  // (v0.86.0, plan 34) The first fight teaches only the menu, Attack, pressing and blocking. Everything else waits for
  // the fight where it first matters (the triggers in Coach.update), one lesson a fight, three pages at most.
  // the command menu, at the first menu of all
  menu: { who: 'master', face: 'lesson', title: 'THE COMMANDS', pages: [
    { say: 'On your turn, this menu opens. Press a number to pick, or use the arrows and Space. Shift goes back. You can click it too.', at: 'menuBox' },
    { say: 'ATTACK costs nothing. You can always use it.', at: 'menu:attack' },
  ] },
  // the timing grades, right after (the one fight allowed two lessons)
  grades: { who: 'master', face: 'lesson', title: 'TIMING', after: 'menu', pages: [
    { say: 'Every hit asks for a press. Press Space as the blade lands, not as it winds up.', pic: 'grades' },
    { say: 'CLEAN: right on time. The most damage, and in ATTACK it earns Focus. GOOD: a little off. MISS: far off. Half damage, and most sword attacks stop there.', pic: 'grades' },
    { say: 'When an enemy swings, press Space as each of its hits lands. That blocks. A CLEAN block takes no damage.', pic: 'grades' },
  ] },
  // (v0.86.0, plan 34) each of these at the first fight where it matters
  skills: { who: 'master', face: 'lesson', title: 'SKILLS', pages: [
    { say: 'SKILLS are special moves. Most cost Focus: the small pips under the HP bar.', at: 'menu:skills' },
    { say: 'CLEAN presses in Attack and CLEAN blocks earn Focus. It is there to be spent.', at: 'party:turn' },
  ] },
  brace: { who: 'master', face: 'lesson', title: 'BRACE', pages: [
    { say: 'BRACE is a turn spent on guard. Half damage until your next turn, and 2 Focus.', at: 'menu:more' },
    'Use it when a big hit is coming, or when you\'re one Focus short. Some boons add to it.',
  ] },
  counter: { who: 'master', face: 'impressed', title: 'COUNTER', pages: [
    'Every hit of that attack blocked CLEAN, so you hit back. That is a counter.',
    'A counter is always a critical hit.',
  ] },
  heat: { who: 'master', face: 'eyeopen', title: 'HEAT', pages: [
    { say: 'His CLEAN cuts and CLEAN blocks build Heat: the embers beside his Focus. Up to 5.', at: 'party:hero' },
    'More Heat, more damage. His hits can also set the enemy on fire. That is Burn.',
  ] },
  stagger: { who: 'master', face: 'eyeopen', title: 'STAGGER', pages: [
    'The bar under an enemy\'s HP is its stagger bar. CLEAN presses, CLEAN blocks and counters fill it.',
    'Fill it and the enemy is BROKEN. It loses its next turn, takes more damage and can\'t dodge.',
  ] },
  items: { who: 'master', face: 'lesson', title: 'ITEMS', pages: [
    { say: 'Hurt? Pick ITEMS. Every fight starts with 2 of each, and anyone can use one on anyone in the party.', at: 'menu:items' },
  ] },
  dodge: { who: 'master', face: 'lesson', title: 'DODGE', pages: [
    'Shift dodges. A dodge in time takes no damage, like a CLEAN block.',
    'But a dodge never earns a counter.',
  ] },
  analyze: { who: 'master', face: 'eyeopen', title: 'ANALYZE', pages: [
    { say: 'A strong one. MORE, then ANALYZE, shows its HP, its stats and every effect on it. It does not use your turn.', at: 'menu:more' },
  ] },
  speed: { who: 'master', face: 'lesson', title: 'SPEED', pages: [
    'After a quick move, your next turn comes sooner. After a slow one, it comes later.',
    'Choose a move and look at the turn order while you aim. It shows where your next turn will land.',
  ] },
  evasion: { who: 'master', face: 'eyeopen', title: 'EVASION', pages: [
    'That one is quick. Evasion is a chance that a hit misses it.',
    'Each Mark cuts ordinary Evasion by a fifth. A golden Mark counts twice. A BROKEN enemy can\'t dodge at all.',
  ] },
  followUp: { who: 'duelist', face: 'smirk', title: 'FOLLOW-UPS', pages: [
    "Sophie, want to see that turn again? With the Second Blade boon, hit a foe with three Marks and I'll follow your spell in with a cut.",
    { who: 'mage', face: 'happy', say: "Oh, I can do that too! With Loose Magic, my Echo follows your skill. We both keep our turns, and the extra hit costs no Focus." },
  ] },
  swap: { who: 'archer', face: 'determined', title: 'THE BENCH', pages: [
    { say: 'You with the sword, stay put. Pick More, then Swap. If one of your friends steps back, I can shoot on my way in.', at: 'menu:more' },
    { who: 'healer', face: 'smile', say: "Or call me in. If it's their turn, I take it. Otherwise you keep yours. We can swap once a turn, even while we wait three party turns for another free hit." },
  ] },
  arts: { who: 'master', face: 'impressed', title: 'SKILLS', pages: [
    'There are more moves now than can be carried. Choose which ones to bring under Skills at camp or at the Gate.',
  ] },
  elements: { who: 'mage', face: 'happy', title: 'ELEMENTS', pages: [
    'My spells each have an element. Frost, storm, water, earth, wind, and one fire!',
    'Some enemies are weak to one and take more. Some resist and take less. Analyze shows what we\'ve found out.',
  ] },
  unmask: { who: 'duelist', face: 'smirk', title: 'MASK OFF', pages: [
    'Five Marks. The mask comes off.',
    'For a few turns my crits hit much harder. My skills can\'t add Marks until it goes back on, so spend them.',
  ] },
  study: { who: 'archer', face: 'grin', title: 'STUDY', pages: [
    { say: 'STUDY: a CLEAN shot marks an enemy.', at: 'menu:skills' },
    'If it uses its special move while I\'m standing, I learn that move when we win. It goes in my Lore, under Skills.',
  ] },
  // the run's own screens (Coach.runUpdate)
  map: { who: 'master', face: 'lesson', title: 'THE ROAD', run: true, pages: [
    'The road ahead. Pick a stop with the arrow keys. The lines show where you can go next.',
    'The legend says what each stop gives. The boss is at the far end.',
  ] },
  boons: { who: 'master', face: 'lesson', title: 'BOONS', run: true, pages: [
    'Pick one boon. It lasts until this run ends.',
    'The right side says who it is for. Some let you pick who.',
  ] },
  embers: { who: 'master', face: 'lesson', title: 'EMBERS', run: true, pages: [
    'Gold stays on the road. Embers come home with you.',
    'Spend embers at the Forge to make gear. Equip it at the Gate.',
  ] },
  // (v0.62.0) the first time an ultimate is ready
  ultReady: { who: 'master', face: 'eyeopen', title: 'ULTIMATE', pages: [
    { say: 'The ULTIMATE is READY. It costs no Focus. It has its own ring instead.', at: 'menu:ult' },
    { say: 'This is the ultimate ring. Full means ready. Using it empties the ring, and the charge carries from fight to fight.', at: 'ring:turn' },
  ] },
  mage: { who: 'mage', face: 'happy', title: 'HOW SHE FIGHTS', pages: [
    { say: 'My spells say CAST. Keys like Q, W, E and R pop up around my book. A little light hops along them. Press each key right as it lands!', at: 'menu:skills' },
    { say: 'Each key gets a grade, like a cut. A wrong key makes the spell weaker, but it still goes off. So keep pressing!', pic: 'grades' },
    { say: 'Every key in time, and I keep an Echo of that element. Some spells consume an Echo to get stronger. Their cards say which.', at: 'gauge:mage' },
  ] },
  duelist: { who: 'duelist', face: 'smirk', title: 'HOW HE FIGHTS', pages: [
    "I leave Marks when I cut. Your hits land more often while they're there. Five and they can't dodge.",
    { say: 'When it says SWEEP, press Q as the blade meets each outline. Aim for CLEAN. Hit the gold on a Mark and it counts twice.', pic: 'sweep' },
    { say: 'Or I can spend the lot on a finisher. The more Marks I spend, the harder I hit. When it says KEYS, press them in order before time runs out.', at: 'menu:skills' },
  ] },
  archer: { who: 'archer', face: 'grin', title: 'HOW SHE FIGHTS', pages: [
    { say: 'My shots say HOLD. Hold Space while I draw. The shot slides along a bar. Let go when it meets its outline.', at: 'menu:skills' },
    { say: 'CLEAN shots build Steady: the diamonds under my HP bar. More Steady, more damage.', at: 'gauge:archer' },
    { say: 'At full Steady, a CLEAN shot always crits. Then it starts over. A MISS loses all of it, and getting hit costs me one.', at: 'gauge:archer' },
  ] },
  healer: { who: 'healer', face: 'smile', title: 'HOW SHE FIGHTS', pages: [
    { say: 'Her skills say SONG. Her bell plays a short rhythm first. Then press Space in the same rhythm, from memory.', at: 'menu:skills' },
    { say: 'CLEAN answers build Resonance: the diamonds under her HP bar. More of it means bigger heals, but most of them use some up.', at: 'gauge:healer' },
    { say: 'Keep her on the field when the party is hurt. You can bring her in from the bench with Swap, under More.', at: 'menu:more' },
  ] },
  // (v0.86.0) the user: a tutorial at the area 1 act 1 boss, explaining plating, with the mage going "oh!! let me hit
  // that" after the hero hits it and the damage is very low. It starts at the next menu after a party member's sword or
  // fist hit lands on plates (View.plateHit). A page can have its own face.
  plates: { who: 'mage', face: 'surprised', title: 'PLATES', urgent: true, pages: [
    { say: 'That barely scratched it! Hang on, look at its back.', face: 'surprised' },
    { say: 'See the gray squares by its HP bar? Those are its plates. The number says how much they stop.', at: 'boss', face: 'neutral' },
    { say: 'Plates take the same amount off every weapon hit. Magic goes right through them, though.', at: 'boss', face: 'determined' },
    { say: 'Frost Lance cracks them! Fire brings the tide down. At low tide I can knock off an extra plate.', face: 'casting' },
    { say: 'Fewer plates, bigger hits for you. Filling its stagger bar knocks them off for a while too.', at: 'boss', face: 'happy' },
  ] },
  // (v0.70.4) bonds, at the first fight after they begin (area 2's first campfire)
  // (v0.77.0, plan 27) the first time one of the party has Burn 2 in area 2
  burn: { who: 'mage', face: 'worried', title: 'BURN', pages: [
    'Burn stacks up to 3. Each one hurts more at the start of their turn.',
    'Swap them out to the bench and it goes out. {hero} always stays in, so give him Clearwater.',
  ] },
  // (plan 27 step 6) the Storm Ridge's Static: the first time one of the party has it; the first throw-back after
  static: { who: 'archer', face: 'worried', title: 'STATIC', pages: [
    "That's Static. Storm hits hurt more for each one. At 3, they stun you.",
    'Block one CLEAN and it all goes back at them. Or swap out, and it goes away.',
  ] },
  staticBack: { who: 'duelist', face: 'grin', title: 'THROWN BACK', pages: [
    "See? Now it's their problem.",
  ] },
  // (plan 44, the Ink Master) the first stroke of wet ink she leaves on one of the party, with the mage along
  wetInk: { who: 'mage', face: 'worried', title: 'WET INK', urgent: true, pages: [
    { say: "Um, that ink is still wet. When she stamps her seal, all of it goes off!", face: 'worried' },
    { say: 'My water spells wash it off everyone. No misses, though!', face: 'determined' },
    { say: 'Or block one of her hits CLEAN, and you cut one of yours. Watch for the red seal in her hand. She stamps it on her next turn!', at: 'foe:inkmaster', face: 'neutral' },
  ] },
  // (plan 66, the Storm Drummer) the first drum he lights
  thdDrums: { who: 'archer', face: 'neutral', title: 'FIVE DRUMS', urgent: true, pages: [
    { say: "He lit a drum. Block an attack CLEAN and he can't light one. He hits harder for each.", at: 'foe:drummer' },
    "When all five are lit he plays Five Thunders on everybody.",
    "A CLEAN block puts a drum out. Break him and they all go out.",
  ] },
  // (plan 54, the rival's third duel) the bridge, at the first menu; his trap, the first time he sets one
  bridgeGround: { who: 'archer', face: 'neutral', title: 'THE BRIDGE', urgent: true, pages: [
    "He's going to push you back down the bridge. Every hit you don't block costs you some.",
    "The lanterns at the top show how much is left behind you. Run out and you're off the end.",
    'All CLEAN on a string pushes him back. So does filling his stagger bar.',
  ] },
  rivalTrap: { who: 'duelist', face: 'neutral', title: 'THE TRAP', urgent: true, pages: [
    { say: 'See his free hand? It\'s on the scabbard. That pose is a trap.', at: 'foe:rival' },
    'Your first press has to be CLEAN, or he catches your sword and hits back twice. Get it CLEAN and you go right through him.',
    'Only the first press matters. Spells don\'t set it off.',
  ] },
  // (plan 67, the Moon Reaper) the first wheat she plants
  mrpWheat: { who: 'archer', face: 'neutral', title: 'WHEAT', urgent: true, pages: [
    { say: "She planted wheat on you! It grows every time her turn comes. Seed, sprout, ripe.", at: 'foe:reaper' },
    "When it's grown she cuts it, and whoever is standing in it. No wheat, and the cut misses you.",
    "Land a CLEAN hit on her and your own wheat gets shorter. Block her CLEAN and she can't plant any.",
  ] },
  // (plan 72, the Juggler) the first thing thrown
  jgCatch: { who: 'archer', face: 'neutral', title: 'CATCH IT', urgent: true, pages: [
    { say: "See what's going round up there? That's all coming at us, in that order.", at: 'foe:juggler' },
    'Block one CLEAN and you catch it. She can\'t throw it again, and on your next turn it goes back at her.',
    'Catch everything and she stops, dazed. Miss one and it goes right back up.',
  ] },
  // (plan 72, the Climber) the first attack that went into the pack
  clPack: { who: 'archer', face: 'neutral', title: 'THE PACK', urgent: true, pages: [
    { say: 'That went right into the pack. I think I hit a frying pan.', at: 'foe:climber' },
    'Get every press CLEAN and your attack goes round it, for full damage.',
    'They can only turn it round twice before their next turn. The two little packs by their name show what\'s left.',
  ] },
  // (plan 56, the Outrider) the first time the horse speeds up
  ouHorse: { who: 'archer', face: 'neutral', title: 'THE HORSE', urgent: true, pages: [
    { say: 'Her horse just sped up. It does that every turn, and she hits harder each time.', at: 'foe:outrider' },
    { say: "You can hit the horse. It won't hurt her, but the horse gets tired and slows down. Wear it right out and she has to stop.", at: 'foe:outhorse' },
    'Or wait until it gallops and block the lance CLEAN. That knocks her off!',
  ] },
  // (plan 56, the Dealer) the first chips in his pot. Sophie wanted to learn his game at the table, and Ash sat down instead
  dlPot: { who: 'mage', face: 'happy', title: 'THE POT', urgent: true, pages: [
    { say: "See? We should've learned the rules. Half of every hit goes into his pot. Ours too!", at: 'foe:dealer' },
    { say: "When everyone's had a turn, he throws the card on the table at whoever put in the most. Block it CLEAN and the whole pot hits him.", face: 'neutral' },
    { say: "Miss it and it all hits you. Block it late and nobody gets it, so it keeps growing. Brace to fold, and your chips come out.", face: 'worried' },
  ] },
  // (plan 56, the Magistrate) the first law over the stage
  mjLaws: { who: 'duelist', face: 'neutral', title: 'THE LAW', urgent: true, pages: [
    { say: "That's a law, up there. It's only for this round, and he has to keep it too.", at: 'mjlaw' },
    "You can still break it. The move works, but then he comes straight for whoever did it.",
    "Block that CLEAN and the law cracks, and he can't use it again in this fight. Miss it and they lose their next turn.",
  ] },
  // (plan 44, Six-Shot) the first time he has to load, with the archer along
  cylinder: { who: 'archer', face: 'grin', title: 'SIX ROUNDS', urgent: true, pages: [
    { say: "He's out, so he has to load. He takes a lot more damage until his next turn. Hit him with everything!", at: 'foe:sixshot' },
    { say: "The circle by his name shows his six rounds. He fires them in order from the top, so you can see what's next.", at: 'cyl:sixshot' },
    'If you fill his stagger bar while he loads, he drops half of them.',
  ] },
  // (plan 45, the Collector) the first time he stands with his free hand open, with the duelist along
  openHand: { who: 'duelist', face: 'smirk', title: 'THE OPEN HAND', urgent: true, pages: [
    { say: "His free hand is open. He wants one of our skills.", at: 'foe:collector' },
    "If you miss a press on a weapon skill now, he takes it, and you can't use it. Attacks and spells are safe.",
    'If he takes one, block it CLEAN when he uses it and you get it back. Or fill his stagger bar, and he drops everything he took.',
  ] },
  // (plan 49, the Saint) the first time one of them is wearing her halo
  saiHalo: { who: 'archer', face: 'grin', title: 'THE HALO', urgent: true, pages: [
    { say: "She gave one of us her halo. Whoever wears it hits 50% harder and heals a little every turn.", at: 'foe:saint' },
    'It fills up as they take turns. Four turns and it\'s full. Then she takes it back, and that\'s the hardest hit she has.',
    'Brace hands it to whoever goes next. Swapping out works too. Until she gets it back, she takes 25% more damage.',
  ] },
  // (plan 50, the two as one) two health bars, and only the side that's turned to them can be hurt
  twoSides: { who: 'mage', face: 'worried', title: 'TWO HEALTH BARS', urgent: true, pages: [
    { say: "Okay, so, they're one body, but they've each got their own health bar. We can only hurt the one facing us.", at: 'foe:asone' },
    'The one facing us attacks next, and then they turn round. Pair moves hurt both of them.',
    'If one goes down, we get 3 of its turns to finish the other one. Then the first one gets back up! So get them both low first.',
  ] },
  // (plan 48, the Shrouded Man) his sword stands open in five pieces, and everything they do shuts some of it
  openSword: { who: 'healer', face: 'stern', title: 'FIVE PIECES', urgent: true, pages: [
    { say: 'His sword is in five pieces, and everything we do shuts some of them. When the last one shuts, he attacks whoever shut it.', at: 'foe:shroud' },
    'Attacks, items and Brace shut 1. Skills shut 2. Ultimates and pair moves shut 3.',
    'So choose who shuts the last one. Somebody with plenty of HP, please.',
  ] },
  // (plan 27 step 1) the first Ashwalker to light its blade. It is the foe's own rule, so it can come in a fight
  // that has had its lesson already.
  litBlade: { who: 'archer', face: 'grin', title: 'THE LIT BLADE', urgent: true, pages: [
    { say: 'It dragged that blade on the ground and lit it. Every cut from it burns now.', at: 'foe:ashwalker' },
    'Water or frost puts it out. Its cuts stop burning until it lights the blade again.',
  ] },
  // (plan 27 step 2) the Ember Smith's hot iron: the first time his hammer glows. His own rule, like the lit blade.
  esHeat: { who: 'mage', face: 'worried', title: 'HOT IRON', urgent: true, pages: [
    { say: 'Look at his hammer. Every attack makes it hotter: gray, then red, then white.', at: 'foe:smith' },
    'White iron hits harder and burns, even through a good block. Then he pulls a huge sword out of that forge.',
    'So I wait for white, then hit it with frost or water. It cracks, and he loses a turn. On red it only cools.',
  ] },
  bonds: { who: 'mage', face: 'happy', title: 'BONDS', pages: [
    'Every pair in the party has a bond. It grows when those two fight together and go through events together.',
    'A bond has ranks, 1 to 5. Each rank gives the pair a boost while both are on the field. The pips by each name show it.',
    'Ranks 1, 3 and 5 open a talk at a rest. At rank 5 the two of them learn a PAIR MOVE.',
  ] },
  // the first level-up, in three parts, each pointing at its piece of the slab
  lvRoll: { who: 'master', face: 'lesson', title: 'LEVELS', pages: [
    { say: 'Everyone who fought gets full XP, even after swapping out. You keep it when the run ends.', at: 'lv:xp' },
    { say: 'Each level, every stat rolls. The ones that win go up by 1 to 3. Each fighter grows best in their own stats.', at: 'lv:stats' },
    { say: 'The more points you get, the better the word: GOOD, then GREAT. PERFECT means every stat went up, and by a lot. It gets a second bonus spin.', at: 'lv:tier' },
  ] },
  lvBonus: { who: 'master', face: 'lesson', title: 'THE BONUS', pages: [
    { say: 'Now pick one stat for a bonus. The line at the bottom says what each stat does. "Up to +" says the most it can get.', at: 'lv:bonus' },
    { say: 'A stat that is behind for this level can get more.', at: 'lv:bonus' },
  ] },
  lvWheel: { who: 'master', face: 'lesson', title: 'THE WHEEL', pages: [
    { say: 'Press Space to slow the wheel down. It passes a few more numbers before it stops, so press before yours gets to the blade.', at: 'lv:wheel' },
    { say: 'The bright number is the biggest, but it is thin, with the smallest number on each side. The others are easier to hit.', at: 'lv:wheel' },
  ] },
  lvRisk: { who: 'master', face: 'lesson', title: 'RISK IT', pages: [
    { say: 'Keep your number, or spin once more on a harder wheel. The new number replaces the old one, even if it is lower. It can be 0.', at: 'lv:risk' },
  ] },
  lvSkill: { who: 'master', face: 'impressed', title: 'NEW SKILL', pages: [
    { say: 'Some levels teach a new skill. It is in their Skills menu from the next fight. If their skills are full, pick one to swap out, or do it later at a campfire or the Gate.', at: 'lv:skill' },
  ] },
  // (plan 70) one of two, every 5 levels up to 50
  lvUp: { who: 'master', face: 'impressed', title: 'UPGRADES', pages: [
    { say: 'Every 5 levels, up to level 50, you pick one of two upgrades. It works in every run from the next fight on.', at: 'lv:up', w: 256 },          // (w: narrow, so it never covers the cards)
    { say: 'Pick the one that sounds fun. In town you can change it for free: go to the Gate, open Party, then Upgrades.', at: 'lv:up', w: 256 },
  ] },
  upTown: { who: 'master', face: 'lesson', title: 'UPGRADES', pages: [
    { say: 'Fighters now pick an upgrade every 5 levels, up to level 50. It works in every run.' },
    { say: 'Some of yours are high enough already. Go to the Gate and open Party to pick them. You can change them there for free.' },
  ] },
};
const COACH_FACE = { mage: 'mage', duelist: 'duelist', archer: 'archer', healer: 'healer', master: 'master' };
const coachTaught = id => !!(typeof Bank !== 'undefined' && Bank.story && Bank.story['taught.' + id]);
// the grade words, in their colours, as the lessons say them
const COACH_TINT = ELEM_TINT.concat([[/\b(?:CLEAN|GOOD|MISS|PERFECT)\b/g, w => ({ CLEAN: '#ffe08c', GOOD: '#ffb060', MISS: '#ff7a6a', PERFECT: '#fff4c8' })[w]]]);

// Where a page points: [x, y, w, h] in UI pixels, or null when that thing isn't on the screen.
function coachRect(at) {
  if (!at) return null;
  const [k, p] = at.split(':');
  if (k === 'menuBox') { if (Menu.mode !== 'main') return null; const b = Menu.box(); return [b.x, b.y, b.w, b.h]; }
  if (k === 'menu') return App.F && App.F.turn && Menu.mode ? Menu.cellOf(p) : null;          // (with auto on, a tip can open between turns, when there is no menu)
  if (k === 'lv') return typeof LevelShow !== 'undefined' && LevelShow.on ? LevelShow.rect(p) : null;
  if (k === 'boss') {
    const boss = App.F && App.F.units.find(u => u.side === 'enemy' && !u.down && KITS[u.kind].boss);
    if (!boss) return null;
    const { bx, by, BW } = bossBarAt(boss);
    return [bx - 6, by - 14, BW + 12, 36];
  }
  if (k === 'cyl') { const u = App.F && App.F.units.find(q => q.kind === p && !q.down && q.cyl), v = u && View.of(u); return (v && v.sxCyl && v.sxCyl.box) || null; }          // (plan 44) Six-Shot's six rounds
  if (k === 'mjlaw') return App.F && App.F.mjLaws && App.F.mjLaws.length && typeof mjLawBox === 'function' ? mjLawBox(App.F) : null;          // (plan 56) the law hung over the stage
  // (plan 27) foe:KIND, the first one of that kind standing: a box round its body
  if (k === 'foe') { const F = App.F, u = F && F.units.find(q => q.side === 'enemy' && !q.down && (KITS[q.kind].art === p || q.kind === p)); if (!u) return null; const a = View.toUI(u.x, u.y - 52), b = View.toUI(u.x, u.y + 2); const h = Math.max(30, b.y - a.y), w = Math.round(h * 0.8); return [Math.round(a.x - w / 2), Math.round(a.y), w, Math.round(h)]; }
  if (k === 'party' || k === 'gauge' || k === 'ring') {
    const F = App.F; if (!F) return null;
    const want = p === 'turn' && F.turn ? F.turn.kind : p;
    const hs = F.units.filter(q => q.side === 'hero'), i = hs.findIndex(u => u.kind === want); if (i < 0) return null;
    const y = AH - 36 - PARTY_ROW * (hs.length - 1 - i);
    const u = hs[i], n = u.echoMax || u.steadyMax || u.chimeMax || 4;
    if (typeof plateAt === 'function') {
      const P = plateAt(i);
      if (F.turn === u && F.phase === 'menu') P.x -= 10;
      const gx = plateGaugeX(P);
      return k === 'ring' ? [P.x + 6, P.y - 2, 28, 28] : k === 'party' ? [P.x - 2, P.y - 2, P.w + 4, P.h + 4] : [gx - 4, P.y + 15, (n - 1) * 9 + 9, 10];
    }
    if (k === 'ring') return [153, y - 5, 15, 15];          // (v0.62.0) the ultimate's gauge (main.js odRing)
    return k === 'party' ? [4, y - 9, 150, 24] : [96, y + 8, (n - 1) * 9 + 9, 9];
  }
  return null;
}

// The user: "instead of straight up showing tutorials all the time, we can have it be like '_____ tutorial available in
// glossary. Press ___ to view it now' so players can choose what they want to see, and also space them out. the tutorial
// popup should disappear after a few seconds too". Every other lesson (new members and boss tricks too) is filed in the
// glossary's Lessons tab with a short note that offers it (Coach.tip): G opens it there and then (in a fight, at the
// next menu). The note goes after TIP_LIFE seconds. Notes come TIP_GAP seconds apart at least; one that has to wait is
// offered later (it is not taught until offered). A new member's note never waits: it comes at their first turn.
// In the opening, save the spotlight for an actual request. Later mechanics keep their own introductions.
const COACH_SHOWN = new Set(['menu', 'grades', 'litBlade', 'esHeat', 'ultReady', 'wetInk', 'cylinder', 'thdDrums', 'mrpWheat', 'ouHorse', 'mjLaws', 'dlPot', 'openHand', 'bridgeGround', 'rivalTrap', 'openSword', 'saiHalo', 'twoSides', 'upTown']);
const ROAD_HINTS = {
  map: 'Routes', mage: 'Follow the light', duelist: 'Golden Marks count as 2', plates: 'Let me hit it!',
  skills: 'Spend Focus in Skills', grades: 'Block as each hit lands', items: 'Items can heal allies',
  stagger: 'A broken enemy loses a turn', brace: 'Brace for 2 Focus',
  dodge: 'Dodge avoids damage', evasion: 'Marks lower evasion', ultReady: 'Ultimate costs no Focus',
  swap: 'More > Swap for a free hit',
  archer: 'Hold, then release', healer: 'Listen, then repeat the rhythm',
  unmask: 'Spend the Marks now',
};
// (2026-12-23) what every fight runs on. A first player had lost two runs before hearing what Focus is for, how to dodge or what the stagger bar
// does: these were in one line with Analyze and turn speed, one a fight, 45 seconds apart. They come first now, 12 seconds apart, two a fight.
const COACH_CORE = new Set(['skills', 'boons', 'heat', 'stagger', 'dodge', 'brace', 'counter', 'elements', 'items']);
const TIP_LIFE = 6, TIP_GAP = 45, CORE_GAP = 12;
// A lesson can be replayed after changing controls. Resolve the keys when
// reading the page so text, typewriter length and glossary all agree.
function coachPage(p) {
  const page = typeof p === 'string' ? { say: p } : p;
  const say = App.padUsed ? padWords(page.say) : keyWords(page.say.replace(/\b[QWER]\b/g, shownKey));
  return say === page.say ? page : { ...page, say };
}
// does anyone here hold a boon that works off Brace
function braceBoon(k) { return typeof Run !== 'undefined' && !!Run.s && (Run.s.boons || []).some(e => { const B = boonOf(e), w = typeof boonWho === 'function' ? boonWho(e) : null; return B && /\bbrac/i.test(boonTextOf(e, 1) || '') && (!w || w === 'any' || w === k); }); }
const Coach = {
  on: null,          // { id, i, t0, f0, pages }
  tip: null,         // { id, t0 }: the note offering a lesson just filed
  want: null,        // a lesson asked for with G in a fight, opened at the next menu
  tipAt: -1e9,
  // Changes to Bank.story go out with the next ordinary save, including the end of a fight.
  file(id) {
    if (!coachTaught(id)) Bank.story['taught.' + id] = true;
  },
  start(id) {
    if (this.on || !COACH[id] || coachTaught(id)) return false;
    if (!COACH_SHOWN.has(id) && !(typeof ROSTER !== 'undefined' && ROSTER.includes(id))) return this.offer(id);
    return this.play(id);
  },
  // file it in the glossary and offer it with the note
  offer(id, hint) {
    const member = typeof ROSTER !== 'undefined' && ROSTER.includes(id);
    if (!member && (this.tip || (!hint && App.wall - this.tipAt < (COACH_CORE.has(id) ? CORE_GAP : TIP_GAP)))) return false;
    this.file(id);
    Bank.save();
    this.tip = { id, t0: App.wall, hint };
    if (hint && App.screen === 'fight') this.tip.turn = App.F.turn;
    this.tipAt = App.wall;
    if (!hint) Sfx.play('uiMove');
    return true;
  },
  tipLive() { return !!this.tip && !this.tip.waiting && !(typeof LevelShow !== 'undefined' && LevelShow.on) && App.wall - this.tip.t0 < TIP_LIFE; },
  // G while the note is up: the lesson now (in a fight, at the next menu, where it can point at things)
  takeTip() {
    if (!this.tipLive() || this.on) return false;
    const id = this.tip.id; this.tip = null;
    if (App.screen === 'fight' && App.F && !App.F.over && App.F.phase !== 'menu') { this.want = id; Sfx.play('ui'); return true; }
    this.play(id); return true;
  },
  play(id) {
    uiClearTargets();
    const pages = COACH[id].pages.map(p => (typeof p === 'string' ? { say: p } : p)).filter(p => !p.need || p.need());
    this.on = { id, i: 0, t0: App.wall, f0: App.wall, pages }; Sfx.play('uiMove'); return true;
  },
  // the fight waits while a lesson is up (and, with Auto on, for a member's lesson that is due)
  holds(F) { return typeof App !== 'undefined' && F === App.F && (!!this.on || (!!App.auto && !!this.owed(F))); },
  // Hollowdeep uses the same quiet coaching as the first two acts, without changing its combat HUD.
  onRoad(F) {
    return (typeof FirstFeedback !== 'undefined' && FirstFeedback.active(F)) ||
      !!(F && !F.over && !F.drill && App.runKind && App.runKind !== 'lesson' && typeof Run !== 'undefined' && Run.s?.act === 3);
  },
  // a member standing in this fight who has not been taught
  due(F) {
    if (!F || F.over || App.runKind === 'lesson') return null;
    const early = this.onRoad(F);
    const u = F.units.find(q => q.side === 'hero' && !q.down && COACH[q.kind] && !coachTaught(q.kind) &&
      !(early && ROSTER.includes(q.kind)));
    return u ? u.kind : null;
  },
  // (v0.86.0, plan 34) due, and allowed in this fight: a second new member waits for the next fight
  owed(F) { const k = this.due(F); return k && !(F.coached && ROSTER.includes(F.coached) && F.coached !== k) ? k : null; },
  // each frame of a fight: the menu and timing first, then each member at their first turn
  // (v0.86.0, plan 34) one lesson a fight: a second waits for a later fight, unless it is the one named as coming
  // straight after (the first fight's TIMING after THE COMMANDS) or it is urgent
  tryF(F, id) {
    const C = COACH[id]; if (!C) return false;
    // a member's own lesson comes even after another lesson, unless another member was taught in this fight
    const member = ROSTER.includes(id), urgent = C.urgent || (member && !ROSTER.includes(F.coached));
    const second = COACH_CORE.has(id) && COACH_CORE.has(F.coached) && !F.coached2;
    if (F.coached && C.after !== F.coached && !urgent && !second) return false;
    const had = F.coached; if (!this.start(id)) return false;
    if (had && second) F.coached2 = id;
    F.coached = id; return true;
  },
  // Read the same events as the view, before it drains them. Count whole attacks, so a flurry
  // never counts as several missed turns. Only the glossary flags survive the fight.
  watch(F) {
    const r = F.roadHelp || (F.roadHelp = { missed: 0, basics: 0, dodged: 0 });
    if (Menu.mode === 'analyze') this.file('analyze');
    for (const e of F.events) {
      const a = e.act;
      if (!a) continue;
      if (e.type === 'act' && a.actor.side === 'hero') {
        if (a.move.cost) this.file('skills');
        if (a.move.delay && a.move.delay !== 1) this.file('speed');
        if (a.move.ult) this.file('ultReady');
        else if (F.odOn && a.actor.od >= OD_MAX) r.savedUltimate = a.actor;
        if (a.id === 'brace') this.file('brace');
        if (a.actor.kind === 'hero' && a.id === kitBasic(a.actor)) r.basics++;
      }
      if (e.type === 'actEnd' && a.actor.side === 'enemy') {
        const hits = a.blows.filter(b => b.input === 'guard');
        if (hits.length) r.missed = hits.some(b => b.grade === 'miss' || b.grade === 'wrong') ? r.missed + 1 : 0;
      }
      if (e.type !== 'land') continue;
      if (e.counter) this.file('counter');
      if (e.broke) this.file('stagger');
      if (e.item) this.file('items');
      if (e.blow.key === 'dodge' && (e.grade === 'clean' || e.grade === 'good')) this.file('dodge');
      if (e.broke?.kind === 'shellbeast' || (e.sunder && a.target?.kind === 'shellbeast')) this.file('plates');
      if (a.actor.side === 'hero' && a.target?.side === 'enemy') {
        if (e.evaded && fightEva(F, a.target) > 0 && r.lastEvade !== a) { r.lastEvade = a; r.dodged++; }
        if (e.marked && (a.target.st.eva || fightStanceEva(a.target))) this.file('evasion');
        if (fightElement(a.target, e.blow.def, a.move) !== 1) this.file('elements');
      }
    }
  },
  // Wait for a setup the player can use. A card they passed and a damage boost
  // alone can't start an attack. Only Tess can fire from the bench.
  followTurn(F) {
    if (F.coached || this.tip || F.drill || coachTaught('followUp') || App.fight !== 'run' ||
        !Run.s || Run.s.arena || Run.s.duel || (Run.s.act <= 2 && !Bank.story.rival1)) return false;
    const team = F.living('hero').filter(fuAble);
    if (team.length < 2) return false;
    const speakers = team.concat((F.bench || []).filter(fuAble));
    if (!speakers.some(u => u.kind === 'duelist') || !speakers.some(u => u.kind === 'mage')) return false;
    const has = key => team.some(u => u.mods?.[key]), tess = fuTess(F);
    const text = has('fuBlade') ? '3 Marks + hit > follow-up'
      : has('fuEcho') ? 'Echo + skill > follow-up'
      : has('fuFan') ? 'Burn + hit > follow-up'
      : F.mods.fuAll || has('upCut') ? 'Break > follow-up'
      : has('fuLight') ? 'Song + hit > follow-up'
      : has('fuTopple') ? 'Hit to low HP > follow-up'
      : has('fuCopy') ? 'Skill, then ally hit > follow-up'
      : has('fuCall') ? 'Song, then hit > follow-up'
      : has('fuGuard') ? 'Brace > follow-ups'
      : fuAble(tess) ? (tess.mods.fuOpen ? 'Crit > Tess shoots' : 'Hit Studied enemy > Tess') : null;
    if (!text || !this.offer('followUp', text)) return false;
    F.coached = 'followUp';
    return true;
  },
  roadTurn(F, T, foes) {
    const r = F.roadHelp;
    if (T.heat) this.file('heat');
    if (App.runKind === 'elite') this.file('analyze');
    const hint = (id, text = ROAD_HINTS[id]) => {
      if (coachTaught(id) || !this.offer(id, text)) return false;
      F.coached = id; return true;
    };
    // The mine's second choice skips combat. Wait for a real swap, with a living reserve.
    const active = F.living('hero').filter(u => !u.off);
    if (F.coached || this.tip) return;
    if (F.comeIn && F.canSwap() && ciReady(F) && ciOff(F).length && active.some(u => u.kind !== 'hero') && hint('swap')) return;
    // Let a new input have the encounter. In particular Simon might first act after the duel.
    if (ROSTER.includes(T.kind) && hint(T.kind)) return;
    if (active.some(u => ROSTER.includes(u.kind) && !coachTaught(u.kind))) return;
    if (this.followTurn(F)) return;
    const shell = foes.find(u => u.kind === 'shellbeast');
    if (T.kind === 'mage' && shell && View.plateHit === shell.kind && fightPlate(shell) > 0 &&
        shell.plates === shell.platesMax && Menu.skills().includes('frostLance') && hint('plates')) return;
    if (App.runKind === 'boss') return;
    if (r.missed >= 2 && this.guardRun !== Run.s && !coachTaught('counter') && this.offer('grades', ROAD_HINTS.grades)) {
      this.guardRun = Run.s; F.coached = 'grades'; return;
    }
    if (T.hp < T.hpMax / 3 && POUCH_ORDER.some(id => POUCH[id].heal && Menu.itemOk(id)) && hint('items')) return;
    if (r.savedUltimate === T && fightUltReady(F, T) && hint('ultReady')) return;
    if (T.kind === 'duelist' && T.bare && hint('unmask')) return;
    if (r.dodged >= 2 && F.living('hero').some(u => u.kind === 'duelist') &&
        foes.some(u => fightEva(F, u) > 0) && hint('evasion')) return;
    if (T.kind === 'hero' && r.basics >= 2 && T.focus >= 1 && hint('skills')) return;
    if (r.missed >= 2 && T.focus < 2 && hint('brace')) return;
    if (r.missed >= 2 && hint('dodge')) return;
    if (r.basics >= 2 && foes.some(u => u.stagMax && u.stag >= u.stagMax * 0.75 && !u.broken)) hint('stagger');
  },
  update(F) {
    if (this.on || !F) return;
    if (App.runKind === 'lesson' && Tutorial.first) { this.file('menu'); this.file('grades'); return; }
    const early = this.onRoad(F);
    if (!App.auto && (early || (F.over && F.roadHelp && F.events.length))) this.watch(F);
    if (F.over || (F.intro && F.t < F.intro.end + 0.6)) return;
    const T = F.turn;
    if (this.quiet) { if (F.phase === 'menu') return; this.quiet = false; }          // (v0.83.0) after Esc, no next lesson until this menu closes
    if (this.want && F.phase === 'menu' && Menu.mode === 'main') { const id = this.want; this.want = null; this.play(id); return; }
    if (!App.auto && F.phase === 'menu' && Menu.mode === 'main' && T && T.side === 'hero') {
      const go = id => this.tryF(F, id), run = !!App.runKind && App.runKind !== 'lesson', S = typeof Run !== 'undefined' ? Run.s : null, won = S ? S.fights || 0 : 0;
      const foes = F.units.filter(q => q.side === 'enemy' && !q.down);
      if (early) { this.file('menu'); this.file('grades'); }
      else if (go('menu') || go('grades')) return;
      // a member not yet taught: their lesson at their turn, and nothing else in this fight before it
      const owed = App.runKind !== 'lesson' && this.due(F);
      if (owed) { if (T.kind === owed && this.owed(F)) go(owed); return; }
      if (early) return this.roadTurn(F, T, foes);
      if (!run) return;
      if (F.units.some(q => q.side === 'enemy' && !q.down && q.lit === true && KITS[q.kind] && KITS[q.kind].art === 'ashwalker') && F.units.concat(F.bench || []).some(q => q.kind === 'archer') && go('litBlade')) return;          // (plan 27)
      if (F.units.some(q => q.side === 'enemy' && !q.down && (q.heat || 0) >= 1 && KITS[q.kind] && KITS[q.kind].art === 'smith') && F.units.concat(F.bench || []).some(q => q.kind === 'mage') && go('esHeat')) return;          // (plan 27 step 2)
      if (F.odOn && KITS[T.kind].ult && T.od >= OD_MAX && go('ultReady')) return;          // (v0.62.0)
      { const has = k => F.units.concat(F.bench || []).some(q => q.kind === k);          // (plan 27 step 6) Static, then its throw-back
        if (F.def && F.def.rule === 'static' && F.units.some(q => q.side === 'hero' && q.static > 0) && has('archer') && go('static')) return;
        { const r3 = typeof rv3In === 'function' && rv3In(F); if (r3 && !r3.down && ((r3.mem.rv3.trap && r3.stance && go('rivalTrap')) || go('bridgeGround'))) return; }          // (plan 54; he may fight alone, so whoever talks is at the rail)
        if (F.units.some(q => q.kind === 'drummer' && !q.down && q.thdLit) && has('archer') && go('thdDrums')) return;          // (plan 66)
        if (F.units.some(q => q.side === 'hero' && q.mrpW) && has('archer') && go('mrpWheat')) return;          // (plan 67)
        if (F.jgOn && F.units.some(q => q.kind === 'juggler' && !q.down) && has('archer') && go('jgCatch')) return;          // (plan 72)
        if (F.clOn && F.clHid && F.units.some(q => q.kind === 'climber' && !q.down) && has('archer') && go('clPack')) return;          // (plan 72)
        if (F.units.some(q => q.kind === 'outrider' && !q.down && !q.foot && !q.winded && q.gait > 0) && has('archer') && go('ouHorse')) return;          // (plan 56)
        if (F.mjLaws && F.mjLaws.length && F.units.some(q => q.kind === 'magistrate' && !q.down) && has('duelist') && go('mjLaws')) return;          // (plan 56)
        if (F.dlPot > 0 && F.units.some(q => q.kind === 'dealer' && !q.down) && has('mage') && go('dlPot')) return;          // (plan 56)
        if (F.units.some(q => q.side === 'hero' && q.ink && q.ink.length) && F.units.some(q => q.side === 'enemy' && !q.down && KITS[q.kind].ink) && has('mage') && go('wetInk')) return;          // (plan 44)
        if (F.units.some(q => q.side === 'enemy' && !q.down && q.cyl && q.cyl.open) && has('archer') && go('cylinder')) return;          // (plan 44)
        if (F.units.some(q => q.side === 'enemy' && !q.down && q.mem && q.mem.cqOpenHand) && has('duelist') && go('openHand')) return;          // (plan 45)
        if (F.units.some(q => q.side === 'enemy' && !q.down && q.kind === 'shroud' && q.shrOpen) && has('healer') && go('openSword')) return;          // (plan 48)
        if (F.saiHalo && has('archer') && go('saiHalo')) return;          // (plan 49)
        if (F.units.some(q => q.side === 'enemy' && !q.down && q.kind === 'asone') && has('mage') && go('twoSides')) return;          // (plan 50)
        if (F.staticBacked && has('duelist') && go('staticBack')) return; }
      if (App.runKind === 'boss') return;          // (v0.86.0, plan 34) a boss fight keeps its one lesson for the boss's own trick
      if (S && S.act > 3 && this.followTurn(F)) return;
      if (Bank.story.bonds && S && (S.act || 1) > 3 && go('bonds')) return;          // (v0.70.4)
      if (S && (S.act || 1) > 3 && (F.bench || []).length && F.units.some(q => q.side === 'hero' && q.fx && q.fx.burn && q.fx.burn.k >= 2) && go('burn')) return;          // (v0.77.0)
      if (T.kind === 'hero' && go('skills')) return;
      if (T.kind === 'hero' && (T.heat || 0) >= 1 && go('heat')) return;          // (2026-12-10) early: the HEAT row shows from the first fight, and a new run never got to this lesson
      if ((F.bench || []).length && go('swap')) return;
      if (App.runKind === 'elite' && go('analyze')) return;
      if (F.stats && F.stats.counters > 0 && go('counter')) return;
      if (T.hp < T.hpMax / 2 && Menu.pouchLeft() > 0 && go('items')) return;
      if (foes.some(q => q.stagMax && q.stag >= q.stagMax / 2) && go('stagger')) return;
      if (won >= 1 && go('dodge')) return;
      { const B = ['hero'].concat(partyOf()).some(k => braceBoon(k)); if ((B || T.hp < T.hpMax * 0.6) && T.kind === 'hero' && go('brace')) return; }
      if (foes.some(q => fightEva(F, q) > 0) && go('evasion')) return;
      if (T.kind === 'mage' && coachTaught('mage') && go('elements')) return;
      if (T.kind === 'duelist' && T.bare && go('unmask')) return;
      if (T.kind === 'archer' && coachTaught('archer') && go('study')) return;
      if (['hero'].concat(partyOf()).some(k => typeof artsChoice === 'function' && artsChoice(k)) && go('arts')) return;
      if (won >= 1 && go('speed')) return;
      return;
    }
    if (App.auto && F.phase === 'gap') { const k = this.owed(F); if (k) this.tryF(F, k); }
  },
  // (v0.86.0, plan 34) the run's own screens and the town: a lesson the first time each is opened
  runUpdate() {
    if (this.on || typeof Options !== 'undefined' && Options.open || typeof Glossary !== 'undefined' && Glossary.open) return;
    if (typeof UIA !== 'undefined' && UIA.wipeT != null && UIA.now() - UIA.wipeT < 1.0) return;          // (not under the wipe)
    if (App.screen === 'run' && typeof RunUI !== 'undefined') {
      if (RunUI.mode === 'map' && !RunUI.travel && !coachTaught('map') && Run.s && Run.next().length > 1) this.offer('map', ROAD_HINTS.map);
      else if (RunUI.mode === 'reward' && RunUI.reward?.boons?.length) this.file('boons');
    } else if (App.screen === 'town' && typeof Town !== 'undefined') {
      // (the Forge and the Stall explain themselves in their keepers' panels)
      if (Town.mode === 'street' && Bank.runs > 0 && !coachTaught('lvUp') && typeof Ups !== 'undefined' && Ups.waiting().length && this.start('upTown')) return;          // (plan 70)
      if (Town.mode === 'street' && Bank.runs > 0 && Bank.embers > 0) this.file('embers');
    }
  },
  page() { return coachPage(this.on.pages[this.on.i]); },
  typed() { return Math.min(this.page().say.length, Math.floor((App.wall - this.on.t0) * 60 * textK())); },
  // Space (or a click) reads on; Shift skips the rest. Every other key waits.
  key(code) {
    if (!this.on) return false;
    const go = ACT_KEYS.has(code) || code === 'Enter';
    // (2026-12-10) the user: "add a skip button ... press esc to skip/shift to skip". Either skips the rest of the lesson.
    if (code === 'Escape' || DODGE_KEYS.has(code)) { this.finish(); this.quiet = true; Sfx.play('uiBack'); return true; }
    if (!go) return true;
    if (this.typed() < this.page().say.length) { this.on.t0 = App.wall - 99; return true; }
    if (this.on.i < this.on.pages.length - 1) { this.on.i++; this.on.t0 = App.wall; Sfx.play('ui'); }
    else { this.finish(); Sfx.play('ui'); }
    return true;
  },
  finish() { Bank.story['taught.' + this.on.id] = true; Bank.save(); this.on = null; uiClearTargets(); },
  // the dark round the spotlight: four boxes, leaving the window clear
  sheet(x, y, w, h, a) {
    const g = UI.g, c = '#05040a';
    g.save(); g.globalAlpha *= a;
    uiBox(0, 0, AW, Math.max(0, y), c); uiBox(0, y + h, AW, Math.max(0, AH - y - h), c);
    uiBox(0, y, Math.max(0, x), h, c); uiBox(x + w, y, Math.max(0, AW - x - w), h, c);
    g.restore();
  },
  // the window's gold frame: a thin line, and corners that breathe
  frame(x, y, w, h, t) {
    const g = UI.g, c = HY.gold, hot = '#fff4c8', s = 5 + Math.round((Math.sin(t * 4) + 1) * 1.5);
    g.save(); g.globalAlpha *= 0.55;
    uiBox(x, y - 1, w, 1, c); uiBox(x, y + h, w, 1, c); uiBox(x - 1, y, 1, h, c); uiBox(x + w, y, 1, h, c);
    g.restore();
    // the corners: an L at each, pointing in
    uiBox(x - 2, y - 2, s, 2, hot); uiBox(x - 2, y - 2, 2, s, hot);
    uiBox(x + w - s + 2, y - 2, s, 2, hot); uiBox(x + w, y - 2, 2, s, hot);
    uiBox(x - 2, y + h, s, 2, hot); uiBox(x - 2, y + h - s + 2, 2, s, hot);
    uiBox(x + w - s + 2, y + h, s, 2, hot); uiBox(x + w, y + h - s + 2, 2, s, hot);
  },
  // A passive lesson shares the header with glossary notices. Only a paused lesson
  // can use the play area. Keep the G button clickable for its whole visible life.
  drawTip() {
    if (!this.tip) return;
    const { turn, id: topic } = this.tip;
    if (turn && (App.screen !== 'fight' || App.F.over || App.F.phase !== 'menu' || App.F.turn !== turn) ||
        topic === 'map' && (App.screen !== 'run' || RunUI.mode !== 'map' || RunUI.travel)) {
      this.tip = null; return;
    }
    const slot = uiNoticeSlot();
    this.tip.waiting = !slot;
    if (!slot) { this.tip.t0 = App.wall; return; }
    const age = App.wall - this.tip.t0;
    if (age >= TIP_LIFE) { this.tip = null; return; }
    const [x, y, w] = slot, id = this.tip.id, entry = GLOSS['lesson.' + id];
    const name = (entry ? entry.name : COACH[id].title).toUpperCase();
    if (this.tip.turn) {
      const move = Menu.previewMove();
      let hint = this.tip.hint;
      if (id === 'mage' && move?.seq) hint = move.seq.split('').map(shownKey).join(' ') + '   Follow the light';
      if (id === 'duelist' && move?.sweep) hint = shownKey('Q') + ' as the blade reaches its outline';
      if (id === 'duelist' && move?.string) hint = 'Press the keys in order';
      if (id === 'grades') hint = shownKey('SPACE') + ' as each hit lands';
      if (id === 'dodge') hint = shownKey('SHIFT') + ' dodges, no counter';
      if (id === 'archer') hint = 'Hold ' + shownKey('SPACE') + ', release at the outline';
      if (id === 'healer' && move?.song) hint = 'Repeat the rhythm: ' + shownKey('SPACE');
      const pair = id === 'followUp' || id === 'swap';
      const inset = pair ? 42 : id === 'plates' ? 26 : 8;
      const right = x + w - 5, room = w - uiTextW(shownKey('G')) - inset - 18;
      uiSlab(x, y, w, 20, { lean: 5 });
      if (pair) {
        UI.g.save(); UI.g.translate(x + 5, y + 2); UI.g.scale(0.5, 0.5);
        COACH[id].pages.forEach((p, i) => uiPortrait(p.who || COACH[id].who, p.face || COACH[id].face, 32 * i, 0, 32));
        UI.g.restore();
        if (uiTextW(hint) > room) hint = id === 'swap' ? 'More > Swap' : 'Free follow-ups';
      }
      if (id === 'plates') {
        // Portraits come in two sizes. Halve the small one to fit above the party.
        UI.g.save(); UI.g.translate(x + 5, y + 2); UI.g.scale(0.5, 0.5);
        uiPortrait('mage', 'determined', 0, 0, 32); UI.g.restore();
        hint = Menu.can({ id: 'frostLance', move: MOVES.frostLance }) ? 'Let me try Frost Lance!' : 'My bolts go right through!';
      }
      uiText(uiTextW(hint) <= room ? hint : this.tip.hint, x + inset, y + 13, { color: HY.cream });
      uiKeys([['G', '']], right, y + 13, 'right');
      return;
    }
    const label = this.tip.hint || 'Lesson  ' + name;
    uiSlab(x, y, w, 20, { lean: 5 });
    uiBox(x + 3, y + 19, Math.round((w - 6) * (1 - age / TIP_LIFE)), 1, HY.gold);
    uiKeys([['G', uiTextW(label) + uiTextW(shownKey('G')) + 30 <= w ? label : 'New lesson']], x + w / 2, y + 13);
  },
  // the slab: their face, the title, the page typing out, a picture, the page count and the keys
  draw(t) {
    if (!this.on) return this.drawTip();
    uiClearTargets(); // Only the lesson's own shortcuts are clickable.
    const g = UI.g, C = COACH[this.on.id], P = this.page(), lv = typeof LevelShow !== 'undefined' && LevelShow.on;
    const R = coachRect(P.at), w = P.w || 320, fade = clamp((App.wall - this.on.f0) / 0.2, 0, 1);
    const rows = uiWrapLines(P.say, w - 96, { color: HY.cream });
    const extra = Math.max(0, rows.length - 5) * 11, h = (P.pic ? 136 : 92) + extra;
    g.save(); g.globalAlpha *= fade;
    if (R) { const pad = 3, rx = R[0] - pad, ry = R[1] - pad, rw = R[2] + pad * 2, rh = R[3] + pad * 2; this.sheet(rx, ry, rw, rh, 0.78); this.frame(rx, ry, rw, rh, t); }
    else { g.globalAlpha *= lv ? 0.45 : 0.6; uiBox(0, 0, AW, AH, '#05040a'); }
    g.restore();
    // Treat the navigation row as part of the panel. Check each side after clamping
    // to the screen, so a low spotlight cannot push the panel back onto itself.
    let x = lv ? 8 : (AW - w) / 2, y = lv ? 60 : (AH - h - 18) / 2;
    if (R) {
      const [l, top, rw, rh] = R, cx = l + (rw - w) / 2, cy = top + (rh - h) / 2;
      const places = [[l + rw + 16, cy], [l - w - 16, cy], [cx, top + rh + 14], [cx, top - h - 30]];
      let best = Infinity;
      for (const [a, b] of places) {
        const px = Math.round(clamp(a, 8, AW - w - 8)), py = Math.round(clamp(b, 8, AH - h - 22));
        const dx = Math.max(0, Math.min(px + w, l + rw + 8) - Math.max(px, l - 8));
        const dy = Math.max(0, Math.min(py + h + 17, top + rh + 8) - Math.max(py, top - 8));
        const score = dx * dy * AW + Math.abs(a - px) + Math.abs(b - py);
        if (score < best) { best = score; x = px; y = py; }
      }
    }
    const tx = x + 80;
    uiSlab(x, y, w, h, { lean: 10 });
    const who = P.who || C.who;
    uiPortrait(COACH_FACE[who] || who, P.face || C.face, x + 8, y + 8, 64);
    const name = who === 'master' ? 'THE MASTER' : KITS[who].name.toUpperCase();
    uiNameTag(C.title, tx, y + 14);
    uiText(name + '  ' + (this.on.i + 1) + '/' + this.on.pages.length, x + w - 16, y + 14, { color: HY.dim, align: 'right' });
    let left = this.typed();
    rows.forEach((r, i) => { if (left <= 0) return; uiTextTint(r.slice(0, left), tx, y + 28 + i * 11, { color: HY.cream, edge: 'line' }, COACH_TINT); left -= r.length + 1; });
    if (P.pic) this.pic(P.pic, x + 24, y + 86 + extra, w - 48, t);
    if (this.typed() >= P.say.length) uiKeys([['SPACE', this.on.i < this.on.pages.length - 1 ? 'next' : 'close'], ['ESC', 'or'], ['SHIFT', 'skip']], x + w / 2 + 10, y + h + 12);
  },
  // (v0.61.0) the timing bars, drawn small: a needle sweeps across and the zone it is in lights up
  pic(kind, x, y, w, t) {
    const sweep = kind === 'sweep';
    // zones, left to right: [share of the bar, grade]
    const Z = sweep ? [[0.24, 'MISS'], [0.17, 'GOOD'], [0.18, 'CLEAN'], [0.17, 'GOOD'], [0.24, 'MISS']] : [[0.22, 'MISS'], [0.18, 'GOOD'], [0.2, 'CLEAN'], [0.18, 'GOOD'], [0.22, 'MISS']];
    const COL = { MISS: ['#3a1a22', '#ff7a6a'], GOOD: ['#5a3414', '#ffb060'], CLEAN: ['#7a6020', '#ffe08c'] };
    const by = y + 12, bh = 7, nx = x + Math.round(w * (0.5 + 0.48 * Math.sin(t * 1.7))), gold = sweep ? [x + Math.round(w / 2) - 2, 5] : null;
    const inGold = !!gold && nx >= gold[0] && nx < gold[0] + gold[1];
    uiBox(x - 1, by - 1, w + 2, bh + 2, '#0a0607');
    let at = x;
    Z.forEach(([s, grade], i) => {
      const zw = i === Z.length - 1 ? x + w - at : Math.round(w * s), here = !inGold && nx >= at && nx < at + zw;
      uiBox(at, by, zw, bh, here ? COL[grade][1] : COL[grade][0]);
      uiText(grade, at + zw / 2, by + bh + 11, { color: here ? COL[grade][1] : HY.dim, align: 'center' });
      at += zw;
    });
    if (gold) {
      uiBox(gold[0], by, gold[1], bh, inGold ? '#ffffff' : '#ffd27a');
      uiBox(gold[0] + 2, by - 4, 1, 3, '#ffd27a');
      uiText('PERFECT', gold[0] + 2, by - 6, { color: inGold ? '#ffffff' : '#ffd27a', align: 'center', edge: 'line' });
      // what each leaves: a Mark for clean, a golden one (worth 2) for perfect
      uiText('CLEAN = 1 Mark     PERFECT = golden Mark (counts as 2)', x + w / 2, by + bh + 23, { color: HY.body, align: 'center' });
    } else uiText('MISS: half damage    GOOD: normal    CLEAN: x1.5 damage + Focus', x + w / 2, by + bh + 23, { color: HY.body, align: 'center' });
    // the needle
    uiBox(nx, by - 3, 1, bh + 6, '#ffffff'); uiBox(nx - 1, by - 3, 3, 1, '#ffffff');
  },
};
