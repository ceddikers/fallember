// (v0.30.3) The glossary. The user: "some of those effects are so long, lets have a glossary/encyclopedia the player
// can reference to see full descriptions of each while enemies and player tooltips etc have digestable sizes that
// don't feel cryptic and AI written but straight to the point".
// (v0.30.4) In tabs. The user: "some effects can be applied by enemies or other characters, so I want things to be
// general in the glossary unless it's obvious for the character it'll only be them applying it, in that case there
// should be a separate tab for characters and their specific effects too". So:
//   Harmful, Helpful (v0.31.0: was Effects): buffs and debuffs anyone could give or take, never naming who gives them;
//   Characters: what only one party member has (their gauge, and what it does), a section each;
//   Battle: the rules every fight runs on.
// (v0.31.1) The user: "things should be written in a way that even an elementary/middle schooler can understand the
// descriptions without much trouble. be straightforward". Plain words, short sentences, no clever phrasing.
// `short` is what an icon's hover note says (a few words), `full` is what the glossary page says. unit: what the number
// beside its icon counts. icon: how it is drawn (main.js glossIcon). G opens it; G over a hover note opens that entry.
const GLOSS_TABS = ['How to play', 'Lessons', 'Harmful', 'Helpful', 'Characters', 'Battle'];          // (v0.57.9: How to play first; v0.86.0: Lessons)
const GLOSSARY = [
  // ------------------------------------------------------------ Harmful
  // (v0.31.0) the genre's common statuses join them (FX in engine.js; the user asked for "the most common effects"
  // of Final Fantasy, Dragon Quest and the like), and the effects split into Harmful and Helpful to fit the list
  { tab: 'Harmful', cat: 'Over time' },
  { id: 'bleed', name: 'Bleeding', icon: 'bleed', unit: 'turn', short: 'Takes damage each turn.',
    full: 'Takes damage at the start of each of its turns. Armor doesn\'t block it. Stronger hits cause worse bleeding. If it starts bleeding again, the timer resets.' },
  { id: 'poison', name: 'Poison', icon: 'poison', unit: 'turn', short: 'Takes damage each turn, based on max HP.',
    full: 'Takes damage at the start of each of its turns, based on its max HP. Armor doesn\'t block it. Regen removes it.' },
  { id: 'burn', name: 'Burn', icon: 'burn', unit: 'turn', short: 'Takes fire damage each turn.',
    full: 'Takes fire damage at the start of each of its turns. A stronger attacker makes it burn more. Armor doesn\'t block it. Burn can stack up to 3 times, and each stack adds more damage. Swapping a fighter to the bench puts their Burn out.' },
  { tab: 'Harmful', cat: 'Lose turns' },
  { id: 'sleep', name: 'Sleep', icon: 'sleep', unit: 'turn', short: 'Skips turns. Wakes up when hit.',
    full: 'Skips its turns and can\'t block. It wakes up when a hit lands on it. Poison, Burn and Bleeding don\'t wake it.' },
  { id: 'stun', name: 'Stun', icon: 'stun', unit: 'turn', short: 'Skips its next turn.',
    full: 'Skips its next turn and can\'t block until then.' },
  { id: 'frozen', name: 'Frozen', icon: 'frozen', unit: 'turn', short: 'Skips turns. Takes extra damage.',
    full: 'Skips its turns and can\'t block. A physical hit breaks the ice and does extra damage. Spells don\'t break it.' },
  // (v0.87.3) the push rules, once a push has been seen; the icon shows on one that has taken all it can before its turn
  { id: 'pushFull', name: 'Pushed back all the way', icon: 'pushFull', short: 'No more pushes until this fighter acts.',
    full: 'Delays add up until the enemy acts. Ordinary foes can be pushed back by up to 75% of a turn, elites 50%, bosses 30%. Some resist more. A skipped turn does not reset the limit. Aim a move to preview the turn order.' },
  { id: 'encased', name: 'Ice Coffin', icon: 'encased', short: 'Frozen in a coffin. Safe, but can\'t act.',
    full: 'Frozen solid inside an ice coffin. Can\'t act or block, and takes no damage. Any spell or any fire on the coffin melts it at once. A weapon breaks it in four hits. Under the ice, the cold starts to hurt after two of the boss\'s turns.' },
  { tab: 'Harmful', cat: 'Hindered' },
  { id: 'blind', name: 'Blind', icon: 'blind', unit: 'action', short: 'Its physical hits miss more.',
    full: 'If a party member is blind, their physical attacks only hit on a clean press. If an enemy is blind, any block in time stops its physical attacks, even a good one. Spells still work.' },
  { id: 'silence', name: 'Silence', icon: 'silence', unit: 'action', short: 'Can\'t use spells or songs.',
    full: 'Can\'t use spells or songs. Its basic attack still works.' },
  { id: 'confused', name: 'Confused', icon: 'confused', unit: 'action', short: 'Sometimes hurts itself.',
    full: 'About half of its turns, it hits itself instead and loses the turn.' },
  // (plan 27 step 6) the Storm Ridge's rule
  { id: 'static', name: 'Static', icon: 'static', short: 'Storm hits hurt more. At 3, they stun.',
    full: "Storm hits that get through leave Static, up to 3. Each one makes storm hits hurt 15% more. At 3, a storm hit that isn't blocked CLEAN stuns. Block one CLEAN and all of it jumps back at the attacker as a bolt. Swapping out clears it." },
  // (plan 25, the Brazier Bearer)
  { id: 'stoked', name: 'Stoked', icon: 'stoked', short: 'Its next fire move does 30% more damage.',
    full: 'Its next fire move does 30% more damage. Brazier Bearers feed hot coals to the whelps to Stoke them, and an Ember Whelp can Stoke itself with Wing Fan. If its fire backfires while it is Stoked, the backfire burns 30% more too.' },
  // (plan 44, the Ink Master)
  { id: 'ink', name: 'Wet ink', icon: 'ink', short: 'It goes off when she stamps her seal. Water washes it away.',
    full: "The Ink Master's painted hits leave a stroke of ink in the air next to you unless you block them CLEAN. Miss the block and she leaves two. Each fighter can have up to 3. When she stamps her seal, every stroke goes off, one after another. Block each one like a normal hit. A water spell with no misses washes it off the whole party. Block one of her hits CLEAN and you cut one of your own strokes. Fill her stagger bar and all of it drops. Ink stays on you on the bench: there it does half damage, but you can't block it." },
  { id: 'inkRed', name: 'Red ink', icon: 'inkRed', short: "It hits harder than black ink. Water can't wash it away.",
    full: "Under half health, the Ink Master paints some of her hits in red. A red stroke does 40% more damage than a black one when she stamps her seal, and water spells can't wash it off. Second Coat paints over a black stroke: it turns red and does twice the damage. Block Second Coat CLEAN to cut that stroke, or dodge it to keep it black. Block any of her hits CLEAN to cut one of your strokes, red ones too." },
  { id: 'ikSeal', name: 'Seal ready', icon: 'ikSeal', short: 'On her next turn, all the wet ink goes off.',
    full: "The Ink Master took the seal off her hip. On her next turn she stamps it, and every stroke of wet ink on your party goes off. Clean the ink off before then and she has nothing to stamp, so she wastes the turn. If you fill her stagger bar, she drops the seal." },
  // (plan 44, Six-Shot)
  { id: 'cylinder', name: 'Cylinder', icon: 'sxOpen', short: 'The rounds in his pistol. He fires them in order, starting from the top.',
    full: "Six-Shot's pistol holds six rounds, and you can see all of them. He fires them in order, starting from the top, one to three each turn. Gray: one fast shot. Brass: he shoots a coin, and the shot drops on you from above a moment later. White: smoke. It does no damage, but his sabre comes out of it next. Red: one heavy shot. Block it CLEAN or dodge it, or you get Vulnerable. Empty ring: a blank. The pistol only clicks, and then he cuts you with the sabre. When the rounds run out, he has to reload. The coins he shoots stay on the ground, up to four of them, and he can kick them up and shoot them all again. Block a coin shot CLEAN and its coin rolls away." },
  { id: 'sxOpen', name: 'Reloading', icon: 'sxOpen', short: 'He takes 50% more damage, and his stagger bar fills twice as fast.',
    full: "Six-Shot spends a whole turn reloading, and you see every round go in. Until his next turn he takes 50% more damage and his stagger bar fills twice as fast, so save your big moves for it. The gold ring around the cylinder fills as you hurt him. If it isn't full by his next turn, he gets a free sabre attack first. If you fill his stagger bar, he drops three of the rounds." },
  { id: 'paralyze', name: 'Paralyzed', icon: 'paralyze', unit: 'turn', short: "Sometimes can't move on its turn.",
    full: "About one turn in three, its body locks up and it loses the turn. It can still block. Lost turns are spread out, so it won't lose many in a row. It lasts half as long on bosses." },
  // (plan 25, the Rod Bearer)
  { id: 'rbRod', name: 'Planted rod', icon: 'rbRod', short: "Its lightning jumps from here to whoever is closest. Two hits knock it down.",
    full: "The Rod Bearer threw it in the ground. When it calls lightning down, the lightning also jumps from each rod along the ground to the fighter closest to it. Any two hits knock a rod down. One arrow is enough." },
  { id: 'rbNear', name: 'Beside a rod', icon: 'rbNear', short: "Lightning will jump to you from the rod next to you.",
    full: "A planted rod stands next to you. When the Rod Bearer calls lightning down, it jumps from the rod to you too. Knock the rod down, or swap out." },
  { id: 'rbHot', name: 'White-hot rod', icon: 'rbHot', short: "It swings the hot rod next turn. Hit it with water first.",
    full: "The Rod Bearer filled its rod with lightning. It swings the rod on its next turn, and that hit stuns. Fill its stagger bar or hit it with water before then, and the rod blows up in its hands: it takes 400 damage and is stunned." },
  // (plan 16, Frozen Bearer)
  { id: 'frost', name: 'Frost', icon: 'frost', unit: 'action', short: 'Its attack timing is harder.',
    full: 'Ice on the weapon makes attack presses harder to time: the clean and good windows get smaller. Blocking is not changed. It wears off after a couple of turns. The Frozen Bearer\'s attacks cause it.' },
  // (plan 18, stranger)
  { id: 'smother', name: 'Smothered', icon: 'smother', unit: 'action', short: 'No fire skills.',
    full: 'Skills and ultimates that use fire can\'t be used until it wears off. The basic attack still works.' },
  // (plan 21, Sable)
  { id: 'gloom', name: 'Gloom', icon: 'gloom', unit: 'action', short: "Focus doesn't come back on its own.",
    full: "Clean presses and Brace give no Focus while it lasts. Items and allies can still give Focus. Sable's heaviest void attacks cause it, unless they're blocked or dodged in time. Celestia's cleanse removes it." },
  { id: 'lampWard', name: 'Lamp Ward', icon: 'lampWard', short: 'Takes half damage while its lamps burn.',
    full: 'Lamps hang high above it. While any of them is lit, it takes half damage from everything. Swords do little damage to the lamps. Arrows and spells bring them down.' },
  // (plan 22, stranger) the Stranger rebuilt: his hymn's verses, and a kept ember
  { id: 'hymn', name: 'Hymn', icon: 'hymn', unit: 'verse', short: 'At 3 verses he sings the Last Hymn.',
    full: 'Each of his turns adds a verse to his hymn. At three verses, his next turn is the Last Hymn: one note at each of you, and anyone who does not block it falls asleep. Every song Celestia sings takes one verse away.' },
  { id: 'kept', name: 'Kept', icon: 'kept', unit: 'turn', short: 'Someone is inside. Break it to free them.',
    full: 'When one of you falls, the Stranger keeps them in a lantern over where they stood. Break the lantern and they come back with some of their HP. It hangs high, so swords do little to it. Arrows and spells do full damage. Revives don\'t work on them. If it is left for three of his turns, it goes dark and they are out for the rest of the fight.' },
  // (plan 54, the Stranger's second fight) his swords: the lit ones are in his next move; one knocked down lies cold; with four down he stands them up and is open
  { id: 'cwAsked', name: 'Asked', icon: 'cwAsked', short: 'Press clean next, or be Weakened.',
    full: 'The Stranger asked them something. If the first press of their next move is clean, nothing happens. If it isn\'t clean, or they Brace, they are Weakened for two turns.' },
  { id: 'cwKept', name: 'Kept', icon: 'cwKept', short: 'In his lantern. Break it to free them.',
    full: 'The Stranger took their ember into his lantern, so nobody can revive them. Break the lantern and they stand up with some of their HP.' },
  { id: 'cwKeeps', name: 'Someone inside', icon: 'cwKeeps', short: 'Break it to free them.',
    full: 'One of you is kept in here. Break it and they stand up with some of their HP.' },
  { id: 'cwLit', name: 'Next', icon: 'cwLit', short: 'He uses this sword in his next move.',
    full: 'The Stranger picks his next move at the end of his turn. The swords he will use glow at the edge. Knock one down before his turn and his move has one less hit.' },
  { id: 'cwOpen', name: 'Open', icon: 'cwOpen', short: 'Takes 50% more damage.',
    full: 'With four of his swords down at once, the Stranger has to spend a turn standing them back up. Until his next turn he takes 50% more damage.' },
  { id: 'weak', name: 'Weakened', icon: 'weak', unit: 'action', short: 'Deals less damage.',
    full: 'Deals less damage with every attack.' },
  { id: 'vuln', name: 'Vulnerable', icon: 'vuln', unit: 'turn', short: 'Takes more damage.',
    full: 'Takes more damage from every attack.' },
  { id: 'exposed', name: 'Exposed', icon: 'exposed', unit: 'turn', short: 'Can\'t dodge.',
    full: 'Can\'t dodge any attacks.' },
  { id: 'slow', name: 'Slow', icon: 'slow', unit: 'action', short: 'Gets turns less often.',
    full: 'Waits longer between turns.' },
  { id: 'doom', name: 'Doom', icon: 'doom', unit: 'turn', short: 'Falls when the count hits 0.',
    full: 'The number goes down by 1 at the start of each of its turns. When it hits 0, it falls, no matter how much HP it has. Revive still saves it. Bosses can\'t get Doom.' },

  // ------------------------------------------------------------ Helpful
  { tab: 'Helpful', cat: 'Helpful' },
  { id: 'haste', name: 'Haste', icon: 'haste', unit: 'action', short: 'Gets turns more often.',
    full: 'Waits less between turns.' },
  { id: 'regen', name: 'Regen', icon: 'regen', unit: 'turn', short: 'Heals each turn, based on max HP.',
    full: 'Heals at the start of each of its turns, based on its max HP. Poison removes it.' },
  { id: 'protect', name: 'Protect', icon: 'protect', unit: 'turn', short: 'Takes less physical damage.',
    full: 'Takes less damage from physical attacks. Magic still does full damage.' },
  { id: 'shell', name: 'Shell', icon: 'shell', unit: 'turn', short: 'Takes less magic damage.',
    full: 'Takes less damage from magic. Physical attacks still do full damage.' },
  { id: 'brace', name: 'Braced', icon: 'brace', short: 'Takes less damage until next turn.',
    full: 'Gave up an attack to guard. Takes half damage until its next turn. A party member who braces also gets Focus.' },
  { id: 'ward', name: 'Ward', icon: 'ward', short: 'Blocks damage until it breaks.',
    full: 'A shield that takes the damage before HP does. It lasts until it breaks or the caster\'s next turn.' },
  { id: 'wardIce', name: 'Ice ward', icon: 'wardIce', short: 'Blocks damage, then hits back.',
    full: 'An ice shield that takes damage first. When it breaks, the ice hits whoever broke it.' },
  { id: 'veiled', name: 'Hidden', icon: 'veiled', short: 'Enemies attack someone else until her next turn.',
    full: 'Tess is in the mist. While anyone else is standing, enemies attack them instead. Her next shot is a critical hit if it lands. Lasts until her next turn.' },
  { id: 'bless', name: 'Blessed', icon: 'bless', unit: 'action', short: 'Deals more damage.',
    full: 'Deals more damage with its attacks.' },
  { id: 'keen', name: 'Keen', icon: 'keen', unit: 'attack', short: 'Lands more crits.',
    full: 'Lands critical hits more often.' },
  { id: 'secondWind', name: 'Second Wind', icon: 'secondWind', short: 'Survives one knockout hit with 1 HP.',
    full: 'Once per fight, a hit that would knock this fighter out leaves them at 1 HP instead. The gold halo over their head means it is still ready. It breaks when it saves them.' },
  { id: 'revive', name: 'Revive', icon: 'revive', short: 'Gets back up once.',
    full: 'When it falls, it gets back up with 25% HP, and its curable effects are removed. Works once.' },
  { tab: 'Helpful', cat: 'Defences' },
  { id: 'eva', name: 'Evasion', icon: 'eva', short: 'Can dodge physical hits.',
    full: 'Can dodge physical attacks. Spells always hit. Clean presses make dodging harder, and a string of all-clean presses can\'t be dodged unless the enemy is very good at dodging. A broken enemy can\'t dodge.' },
  { id: 'plate', name: 'Plate', icon: 'plate', short: 'Blocks some physical damage.',
    full: 'Takes away the same amount of damage from every physical hit, so small hits are hurt the most. Magic goes right through. Breaking the enemy knocks its Plate off until it gets up.' },
  // (v0.87.4) bosses and statuses
  { id: 'bossRes', name: 'Boss', icon: 'bossRes', short: 'Some effects don\'t work on it.',
    full: 'Bosses can\'t be put to Sleep, Confused or Doomed. Stun and Freeze make a boss lose one turn, and then it can\'t be stunned or frozen again for two of its turns. Blind, Silence, Weakened and Slow last half as long. Poison hurts half as much. Each boss also can\'t be hit by one more effect of its own. Burn, Bleeding, Vulnerable and breaking it work as usual. Bosses can be pushed back too, but it takes more.' },
  { id: 'lockGuard', name: 'On guard', icon: 'lockGuard', unit: 'turn', short: 'Can\'t be stunned or frozen for now.',
    full: 'A boss that just lost a turn to Stun or Freeze can\'t be stunned or frozen again for two of its turns.' },
  // (v0.53.0, plan 16) the new monsters' tricks
  { id: 'inMist', name: 'In the mist', icon: 'inMist', short: 'Much harder to hit until it comes out.',
    full: 'It is hiding in the mist, so it dodges much more. It stays there until it attacks. Marks still make it worse at dodging, and spells always hit.' },
  { id: 'aloft', name: 'Out of reach', icon: 'aloft', short: 'Swords do less damage. Arrows and spells do full.',
    full: 'It is too high to reach. Physical hits that aren\'t arrows do only part of their damage (half or less). Arrows and magic do full damage. Break it and it falls into reach. Some are also hard to break with swords, and some stay on the ground for a while before they climb back up.' },
  { id: 'shock', name: 'Shock', icon: 'stun', short: 'Only a clean block stops its Stun.',
    full: 'Some charges hit with so much force that a good block isn\'t enough. You still take less damage, but you are Stunned anyway. Only a clean block stops the Stun. The Thunder Ram\'s Thunder Charge does this.' },
  // (plan 23, Bell Wardens)
  { id: 'inTune', name: 'In tune', icon: 'inTune', short: 'Its next attack is 25% stronger and gives a bad effect. Hit it to stop that.',
    full: 'When one Warden rings, the other is in tune. If it attacks while in tune, the attack is 25% stronger and leaves one of you with a bad effect. Any hit that lands on it knocks it out of tune. Her songs undo their bad effects.' },
  { id: 'sheltered', name: 'Sheltered', icon: 'sheltered', short: 'The next hit on her strikes the bell and hurts the attacker.',
    full: 'The Tall Warden holds his bell over her. The next hit on her strikes the bell instead. She takes no damage, and the ringing hurts the attacker. It works once.' },
  // (plan 23, White Stag)
  { id: 'frostCrown', name: 'Frost crown', icon: 'frostCrown', short: 'Hits 8% harder for each ice point. At 5 it calls the herd.',
    full: 'A new point of ice grows on its antlers every turn. Each one makes its hits 8% stronger. At five, the crown shatters and the herd charges through your whole party. A finisher or a fire attack breaks one point off.' },
  // (v0.63.0, Road Ogre)
  { id: 'nailed', name: 'Nailed club', icon: 'nailed', short: 'Hits 20% harder for each nail in his club.',
    full: 'He hammered a nail into his club. Each nail makes his hits 20% stronger for the rest of the fight. He can do it twice.' },
  { id: 'hotShell', name: 'Hot shell', icon: 'hotShell', short: 'Hit it up close and you catch Burn.',
    full: 'Its shell is burning. Anyone who hits it up close catches Burn, once per attack. Arrows and spells are safe. After it blasts out its fire, the shell is cool until it moves again.' },
  // (plan 27, the Ashwalker)
  { id: 'awLit', name: 'Lit blade', icon: 'awLit', short: 'Its cuts cause Burn. Water or frost puts it out.',
    full: 'It lit its blade by dragging it on the ground. While the blade burns, its cuts cause Burn. A water or frost hit that lands in time puts the blade out. Then it has to light it again.' },
  // (plan 16, Frozen Bearer)
  { id: 'darkBlade', name: 'Dark blade', icon: 'darkBlade', short: 'Can\'t fall while its blade is dark.',
    full: 'Its sword holds a cold, dead ember. While the blade is dark, it can\'t drop below 30% HP. When it is at half HP or less, a fire attack from {hero} lights the blade. Then it can fall, and its ice plates melt away. But the lit blade burns, and it fights harder.' },

  // ------------------------------------------------------------ Characters
  { tab: 'Characters', cat: '{hero}' },
  { id: 'heat', name: 'Heat', icon: 'heat', short: 'More damage and more Burn the hotter he gets.',
    full: 'Every clean press in his attacks and every clean block adds half an ember of Heat. He can hold 5 embers. More Heat means more damage. His hits can also Burn the enemy: a 10% chance, plus 6% for each ember (40% with all 5). Stronger moves have a bigger chance, up to 3 times as much. Getting hit takes away 2 embers. Using skills doesn\'t.' },
  { tab: 'Characters', cat: 'Sophie, mage' },
  { id: 'echoes', name: 'Echoes', icon: 'echoes', short: 'Leftover magic for her next spells.',
    full: 'When she casts a spell with every key in time, it leaves an Echo of that element. She can hold 4. Some spells consume an Echo to get stronger: Frost Lance consumes a Water Echo to make the enemy\'s next turn come later. Each spell\'s card says which Echo it leaves and which it consumes. Spiral Weave consumes all of them.' },
  { id: 'sunder', name: 'Sunder', icon: 'plate', short: 'Her spells break plates.',
    full: 'Some of her spells break plates off a shelled enemy. Clean presses break more. With fewer plates, the enemy takes more damage from the party.' },
  { tab: 'Characters', cat: 'Simon, duelist' },
  { id: 'marks', name: 'Marks', icon: 'marks', short: 'Lowers its dodging. Finishers use them.',
    full: 'His cuts put Marks on an enemy, up to 5. Pressing in the exact middle makes a golden Mark, which counts as 2. Each Mark makes the enemy worse at dodging. His finishers use up all the Marks.' },
  { id: 'pinned', name: 'Evasion pinned', icon: 'pinned', short: 'Can\'t dodge. Every hit lands.',
    full: 'His Marks took away all of its dodging. Every hit lands until the Marks are used.' },
  { id: 'finishers', name: 'Finishers', icon: 'marks', short: 'Use up every Mark at once.',
    full: 'Finishers use up every Mark. Coup does more damage for each one. Rend gives the enemy Bleeding, more for each Mark and 1 turn longer for each golden Mark. Expose makes the enemy Exposed and makes him Keen. Golden Marks make those crits hit harder.' },
  { id: 'unmasked', name: 'Unmasked', icon: 'unmasked', unit: 'turn', short: 'Bigger crits. Can\'t make Marks.',
    full: 'When an enemy has all 5 Marks, he takes off his mask. His crits hit much harder and his basic attack changes, but he can\'t make new Marks. The mask goes back on when no enemy has Marks, or after a few turns.' },
  { tab: 'Characters', cat: 'Tess, archer' },
  { id: 'steady', name: 'Steady', icon: 'steady', short: 'Her shots hit harder. Full means a sure crit.',
    full: 'Each clean release adds Steady. More Steady means more damage. A clean shot at full Steady is always a critical hit and uses it all up. A missed release loses it all, and getting hit takes 1 away.' },
  // (plan 70) what an upgrade leaves on someone
  { id: 'upOpen', name: 'Open Target', icon: 'upOpen', short: 'The next ally to attack it lands critical hits.',
    full: 'Tess landed a critical hit on it. The next ally to attack it lands critical hits too. From her Open Target upgrade.' },
  { id: 'upLit', name: 'In the Light', icon: 'upLit', short: 'The next ally to hit it heals.',
    full: 'Celestia hit it. The next ally to hit it heals for 20% of the damage they deal. From her Follow the Light upgrade.' },
  { id: 'upPassed', name: 'Passed On', icon: 'upPassed', short: 'The next ally to attack deals 25% more damage.',
    full: 'Sophie used an Echo. The next ally to attack deals 25% more damage. From her Pass It On upgrade.' },
  { id: 'studied', name: 'Studied', icon: 'studied', short: 'Tess can learn a move from it.',
    full: 'Use Study with a clean release and Tess watches that enemy for the rest of the fight. If it uses its special move while she is in the fight and standing, she learns that move when you win. You find it under Skills, in Lore.' },
  { tab: 'Characters', cat: 'Celestia, healer' },
  { id: 'resonance', name: 'Resonance', icon: 'resonance', short: 'Her heals heal more.',
    full: 'Clean notes in her attack and her songs add Resonance, up to 6. Each one makes her heals 6% bigger. Most of her heals use some of it up. With the Warm Lantern, she also heals whoever has the lowest HP at the start of her turn.' },

  // ------------------------------------------------------------ Battle
  { tab: 'Battle', cat: 'Timing' },
  { id: 'presses', name: 'Clean and good', short: 'How good your timing was.',
    full: 'Every attack and every block ends with a timed press, and each press gets one of three grades. CLEAN: right on time. The most damage, and in a basic attack it earns Focus. GOOD: a little early or late. Less damage, no Focus. MISS: too early, too late, or the wrong key. Half damage, and most sword attacks stop there. A clean block takes no damage. Block every hit of an attack clean to counter. (PERFECT only means one thing: Simon hitting the tiny gold zone in the middle of his bar.)' },
  { id: 'effects', name: 'Effects from hits', short: 'Block in time to stop them.',
    full: "Some attacks carry an effect, like Poison, Sleep, Haste or pushing a turn back. An enemy's effect only lands if you don't block or dodge in time. A party member's effects only happen if no press of the move is missed. After a miss, the move only does damage. Some moves need every press clean." },
  // (v0.87.5, the user: "maybe some debuffs can have a 'curable' tag ... and we can glossary these terms")
  { id: 'curable', name: 'Curable', short: 'A bad effect that can be cured.',
    full: "Most bad effects on the party can be cured: Poison, Burn, Sleep, Stun, Frozen, Paralyzed, Blind, Silence, Confused, Weakened, Vulnerable, Frost, Slow and Bleeding. Clearwater, Benediction and Daybreak cure all of them. Tide Hymn and Mending Light cure the newest one. Mending Light cures them all on a Blessed ally if every note is clean. A few effects can't be cured." },
  { id: 'noCure', name: "Can't be cured", short: 'A bad effect that cures don\'t remove.',
    full: "Doom, and the effects some bosses use (Ice Coffin, Gloom, Smothered), can't be cured. On the party they show a gold corner on the icon. Wait them out, or end them the way the boss allows." },
  { id: 'crit', name: 'Critical hits', short: 'Extra damage sometimes.',
    full: 'Party members can land critical hits for extra damage. Clean presses make crits more likely. You won\'t go too long without one, or get too many in a row. CRIT is the chance. CRIT DMG is how hard a crit hits: x1.25 means 25% more damage.' },
  // (v0.57.9) A tester: "dunno what some of this text means, the glossary doesn't cover it". Every kind of press, the
  // menu's commands and the run's words get a page. who: shown once that fighter has joined; when: once it is unlocked.
  { tab: 'How to play', cat: 'Presses' },
  { id: 'kPress', name: 'Press', tag: 'PRESS', short: 'Press Space as each hit lands.',
    full: 'Press Space as each hit of the move lands. Watch the weapon, not the wind-up. Each move\'s menu row says which kind of press it uses.' },
  { id: 'kHold', name: 'Hold and release', tag: 'HOLD', who: 'archer', short: 'Hold Space, let go as the shot meets its outline.',
    full: 'Hold Space while she draws the bow, and watch the shot slide along the bar. Let go when it meets its outline. Letting go too late is a miss.' },
  { id: 'kCast', name: 'Cast', tag: 'CAST', who: 'mage', short: 'Press each key as the light lands on it.',
    full: 'Keys like Q, W, E and R show up around her book. A ball of light hops along them. Press each key as it lands. The better your timing, the stronger the spell. A wrong key makes it weaker but never stops it.' },
  { id: 'kSweep', name: 'Sweep', tag: 'SWEEP', who: 'duelist', short: 'Press Q as the blade reaches its outline on the bar.',
    full: 'A needle sweeps across a bar. Press Q while it is inside the middle band: that is CLEAN, and leaves a Mark. Press while it is inside the tiny gold zone at the very center: that is PERFECT, and leaves a golden Mark, which counts as 2. Outside the band is GOOD or a MISS, and leaves no Mark.' },
  { id: 'kKeys', name: 'Key string', tag: 'KEYS', who: 'duelist', short: 'Press the keys in order before time runs out.',
    full: 'A row of keys shows up at the top. Press them in order before the bar runs out. Each right key adds to the move. A wrong key buzzes, but you can keep going.' },
  { id: 'kSong', name: 'Song', tag: 'SONG', who: 'healer', short: 'Listen, then ring the rhythm back.',
    full: 'The bell plays a short rhythm. Then press Space in the same rhythm from memory. Clean answers build Resonance.' },
  { id: 'kSquares', name: 'Key squares', short: 'Press each key as the moving shape lands on it.',
    full: 'Most ultimates show a row of keys. A small shape moves along them, like an ember or a light. Press each key as it lands there. Some ultimates first ask for a key or two to charge up. Others give you all the keys at once: press them in order before the time runs out.' },
  { tab: 'How to play', cat: 'Your turn' },
  { id: 'ultimate', name: 'Ultimate', tag: 'ULT', short: 'A fighter\'s strongest move.',
    full: 'An ultimate costs no Focus. Fill the ring around a fighter\'s face until it says READY. Equip ultimates at the Gate under Skills. Against act bosses from Area 4 on, damage bonuses above 4x keep 70% of the extra boost. Timing and weaknesses still count in full.' },
  { id: 'ultCharge', name: 'Ultimate charge', short: 'How the ultimate ring by their HP bar fills.',
    full: 'Each fighter fills their ultimate ring in their own way, like landing hits or dodging in time. Breaking or beating an enemy fills everyone\'s ring a little. A clean block fills the blocker\'s. The ring keeps its charge from fight to fight on a run. Each fighter starts with one way and learns more by fighting. Choose which one they use at the Gate, under Ultimate charge.' },
  { id: 'block', name: 'Block and dodge', short: 'Space blocks. Shift dodges.',
    full: 'When an enemy attacks, press Space as each hit lands to block. A clean block takes no damage. A good block takes half. Or press Shift to dodge: a dodge in time takes no damage, but it never earns a counter.' },
  { id: 'counter', name: 'Counter', short: 'Block every hit clean to strike back.',
    full: 'Block every hit of an enemy\'s attack clean, and your fighter strikes back right away. Counters fill the enemy\'s stagger bar. Dodging never leads to a counter.' },
  { id: 'swap', name: 'Swap', short: 'Trade a fighter with one on the bench.',
    full: 'Use Lineup at camp to pick who starts with {hero}. In battle, use More, then Swap once per turn. The newcomer takes the outgoing fighter’s turn. The first swap gives a free attack. Time it cleanly for bonuses. It recharges after three party turns. You can still swap while you wait.' },
  { id: 'items', name: 'Items', short: 'Your pouch. Anyone can use them.',
    full: 'You carry a pouch of bottles: up to 5 of each kind. It stays with you between runs. Anyone in the party can use one from the Item command. You find more after fights and on the road.' },
  { id: 'analyze', name: 'Analyze', short: 'Look at an enemy. Costs no turn.',
    full: 'Look over one enemy: its HP, stats, when it acts next, the elements you have found it weak to, and every effect on it. It doesn\'t use your turn.' },
  { id: 'autoCmd', name: 'Auto', when: () => typeof autoOpen === 'function' && autoOpen(), short: 'The party picks its own moves.',
    full: 'The party picks its own moves. You still make every press. Press Tab to take control back. Bosses still count: a loss ends the run.' },
  { id: 'kindle', name: 'Kindle', when: () => typeof Bank !== 'undefined' && Bank.story && Bank.story.kindle, short: 'A full Kindle bar powers a fighter up.',
    full: 'Each fighter\'s Kindle bar fills when they take damage, make clean blocks, or see a friend fall. When it is full, they kindle as their next turn starts. For 3 of their turns, each gets a power-up of their own. Point at a fighter\'s Kindle bar to see theirs.' },
  { tab: 'How to play', cat: 'The run' },
  { id: 'bonds', name: 'Bonds', when: () => typeof Bank !== 'undefined' && Bank.story && Bank.story.bonds, short: 'Fight together, grow closer, unlock pair moves.',
    full: 'Every pair in the party has a bond. A won fight with both on the field gives 1 point (an elite 2, a boss 3), and every event gives 1 to each pair in the party. Points raise the rank from 1 to 5. Ranks help while both are on the field. Rank 1: both start fights with 1 more Focus. Rank 2: their ultimate rings fill 10% faster. Rank 3: 2 more Focus. Rank 4: 20% faster. If a fighter has two bonds on the field, only the better one counts. Ranks 1, 3 and 5 open a bond talk at a rest, and the rank 5 talk teaches a pair move. A pair move needs the ultimate rings of both fighters full, and empties both. The pips by each name on the map show their bond with {hero}.' },
  { id: 'levels', name: 'Levels and XP', short: 'Win fights to level up.',
    full: 'Winning a fight gives experience (XP). Fighters on the field get all of it, the bench gets half, and you keep it even if the run ends. Each act has a usual level: fighters below it earn extra XP to catch up, and fighters well above it earn less. The Gate in town shows the level and XP of each fighter.' },
  { id: 'stats', name: 'Stats', short: 'What STR, MAG and the others do.',
    full: 'HP is how much damage a fighter can take. STR makes physical attacks hit harder. MAG makes spells, songs and wards stronger. DEF lowers physical damage taken, and RES lowers magic damage taken. SPD brings turns sooner. CRIT is the chance of a critical hit. A move\'s card says which stat it scales with: more of that stat makes the move stronger. Only stats a fighter uses are shown for them.' },
  { id: 'lvRolls', name: 'Level-up rolls', short: 'Each stat has its own chance to rise.',
    full: 'At each level, every stat has its own chance to go up. Each fighter grows best in their own stats (the Gate shows which). At least two stats always go up. The more points in all, the better the level: GOOD, then GREAT. PERFECT means every stat went up, and by a lot. A PERFECT level gets a second bonus spin, on another stat. Some levels also teach a new skill.' },
  { id: 'lvBonus', name: 'Level-up bonus', short: 'Pick a stat, then stop the wheel.',
    full: 'After the rolls, pick one stat. "Up to +" shows the bright number, the most that stat can get. Press Space to slow the wheel down. It passes a few more numbers before it stops, so press before yours gets to the blade. It also speeds up while you wait. The bright number is thin, with the smallest number on each side. Numbers count 10 times for HP, 3 times for DEF and RES, and 2 times for CRIT, which also makes critical hits stronger. A stat that is low for this level can land on the 4. The others can land on the 2. If you miss the bright number, you can keep what you got or spin once more on a harder wheel, where the +1s are 0. The new number replaces the old one, even if it is lower.' },
  { id: 'upgrades', name: 'Upgrades', when: () => coachTaught('lvUp') || coachTaught('upTown'), short: 'Pick 1 of 2 every 5 levels.',
    full: 'Every 5 levels, up to level 30, a fighter picks one of two upgrades. It works in every run, starting with the next fight. To change a pick, go to the Gate in town, open Party, then Upgrades. Changing is free. You can\'t change picks during a run.' },
  { id: 'boons', name: 'Boons', short: 'Pick one after a won fight. Lasts the run.',
    full: 'After you win a fight, pick one boon or take nothing. The choices are one for each fighter on the field and one for the whole party. A fighter\'s boon only helps that fighter. Boons last until the run ends. Shops sell them too, and you can learn one at a rest.' },
  { id: 'followUp', name: 'Follow-ups', when: () => glossSeen('followUp') || (typeof fuOpenIn === 'function' && fuOpenIn(Run.s)), short: 'An ally steps in and hits too.',
    full: 'After someone\'s attack, another fighter can step in and hit the same enemy. You press nothing, and it doesn\'t use their turn. A follow-up can\'t miss. It can be a critical hit, using that fighter\'s own CRIT. It doesn\'t fill the stagger bar, and it never starts another follow-up. Some boons and level upgrades give a fighter a follow-up. Once you have one, boons that make follow-ups stronger start to show up. Tess can shoot from the bench.' },
  { id: 'money', name: 'Gold and embers', short: 'Gold for shops. Embers for town.',
    full: 'Gold is for shops on the road. Embers come home with you, and you spend them in town to craft gear.' },
  { id: 'pack', name: 'The pack', short: 'What you find on a run.',
    full: 'Enemies drop materials into your pack. Clear the area, or press H on the map (or pick Go home at a rest) to end the run, and the whole pack comes home. If you fall, every common material still comes home, and you pick one more item to keep.' },
  { tab: 'Battle', cat: 'Fighting' },
  { id: 'speed', name: 'Speed', short: 'How soon you act again after a move.',
    full: 'After a quick move, your next turn comes sooner. After a slow one, it comes later. Highlight a move and the turn order at the top shows where your next turn would land.' },
  { id: 'focus', name: 'Focus', short: 'Pays for skills.',
    full: 'Skills cost Focus. Each party member gets their own Focus from clean presses in their basic attack, from clean blocks, and from Brace. Clean-hit and critical-hit refunds share the Focus spent. Spells keep a minimum cost of 1 after hit refunds. Free or fully refunded skills give no hit refund.' },
  { id: 'stagger', name: 'Stagger and Broken', short: 'Fill it to break the enemy.',
    full: 'Clean hits, clean blocks and counters fill Stagger. A Broken enemy skips its next turn, takes 50% more damage and can\'t dodge. After the skipped turn, elites wait 15% less time to recover and bosses wait 30% less.' },
  { id: 'elements', name: 'Elements', short: 'Weak: takes more. Resists: takes less.',
    full: 'Many moves have an element: fire, frost, storm, water, earth, wind or light. An enemy weak to it takes 50% more damage, and WEAK! comes up over it. One that resists it takes half. Analyze shows what you\'ve found out.' },
  // (plan 16, Bell Wardens)
  { id: 'songUndo', name: 'Bell effects', when: () => typeof Bank !== 'undefined' && Object.keys(Bank.seen || {}).some(k => /^bw/.test(k) && Bank.seen[k].met), short: 'Any song of Celestia\'s takes them off.',
    full: 'The Bell Wardens ring bad effects onto you with their bells, like Sleep, Silence and Weakened. Any song Celestia sings takes off every bad effect they rang, on the whole party. They never ring a bad effect onto her.' },
];
// (v0.86.0) The user: "there should be a place in the menu to review tutorials and their contents". Every lesson
// (coach.js COACH) once it has been seen, read again page by page in the glossary (main.js Glossary draws them).
{
  const kin = k => (typeof KITS !== 'undefined' && KITS[k] ? KITS[k].name : k.charAt(0).toUpperCase() + k.slice(1));
  const LESSONS = [
    ['First fights', [['menu', 'The commands'], ['grades', 'Timing'], ['skills', 'Skills'], ['brace', 'Brace'], ['counter', 'Counter'], ['heat', 'Heat'], ['stagger', 'Stagger'], ['items', 'Items'], ['speed', 'Speed'], ['dodge', 'Dodge'], ['evasion', 'Evasion'], ['analyze', 'Analyze'], ['ultReady', 'Ultimate ready'], ['plates', 'Plates'], ['swap', 'The bench']]],
    ['The run', [['map', 'The road'], ['boons', 'Boons'], ['embers', 'Embers'], ['arts', 'Skills']]],
    ['The party', [['mage', kin('mage') + ': how she fights'], ['elements', 'Elements'], ['duelist', kin('duelist') + ': how he fights'], ['unmask', 'Mask off'], ['archer', kin('archer') + ': how she fights'], ['study', 'Study'], ['healer', kin('healer') + ': how she fights']]],
    ['Levels', [['lvRoll', 'Levels'], ['lvBonus', 'The bonus'], ['lvWheel', 'The wheel'], ['lvRisk', 'Risk it'], ['lvSkill', 'New skills'], ['lvUp', 'Upgrades'], ['upTown', 'Upgrades in town']]],
    ['Later on', [['bonds', 'Bonds'], ['burn', 'Burn'], ['litBlade', 'The lit blade']]],
  ];
  for (const [cat, L] of LESSONS) {
    GLOSSARY.push({ tab: 'Lessons', cat });
    for (const [id, name] of L) if (typeof COACH !== 'undefined' && COACH[id]) GLOSSARY.push({ tab: 'Lessons', id: 'lesson.' + id, lesson: id, name, short: 'A lesson you have seen.', full: '', when: () => coachTaught(id) });
  }
}
const GLOSS = {};
for (const e of GLOSSARY) if (e.id) GLOSS[e.id] = e;
// the tab an entry sits in comes from the heading above it
{ let tab = GLOSS_TABS[0]; for (const e of GLOSSARY) { if (e.tab) tab = e.tab; else e.tab = tab; } }

// (v0.86.0, plan 34; the user: "maybe the glossary should only show what we know? and then it can have a NEW next to
// it/a small notification ... like BURN added to Glossary") An entry is in the glossary once it has been met. A status
// is met when it shows on someone in a fight (glossMet, from unitStatuses). The rest are met through the lesson that
// teaches them, or when they first happen. Lessons and the entries with a `when` keep their own rule.
const glossTaught = id => typeof coachTaught === 'function' && coachTaught(id);
const GLOSS_KNOW = {
  presses: () => glossTaught('grades'), kPress: () => glossTaught('grades'), block: () => glossTaught('grades') || glossTaught('dodge'),
  effects: () => GLOSSARY.some(e => e.icon && (e.tab === 'Harmful') && glossSeen(e.id) && !(Bank.story.metFx || {}).all),
  crit: () => typeof App !== 'undefined' && App.F && App.F.stats && App.F.stats.crits > 0,
  kCast: () => glossTaught('mage'), kSweep: () => glossTaught('duelist'), kKeys: () => glossTaught('duelist'),
  kHold: () => glossTaught('archer'), kSong: () => glossTaught('healer'),
  kSquares: () => glossTaught('ultReady'), ultimate: () => glossTaught('ultReady'),
  ultCharge: () => typeof OD_KITS !== 'undefined' && Object.keys(OD_KITS).some(k => OD_KITS[k].filter(id => odKnown(k, id)).length > 1),
  counter: () => glossTaught('counter'), swap: () => glossTaught('swap'), items: () => glossTaught('items'), analyze: () => glossTaught('analyze'),
  levels: () => glossTaught('lvRoll'), stats: () => glossTaught('lvRoll'), lvRolls: () => glossTaught('lvRoll'), lvBonus: () => glossTaught('lvBonus'),
  boons: () => glossTaught('boons'), money: () => glossTaught('embers') || Bank.runs > 0,
  pack: () => Bank.runs > 0 || (typeof Run !== 'undefined' && Run.s && itemCount(Run.s.pack) > 0),
  speed: () => glossTaught('speed'), focus: () => glossTaught('skills'), stagger: () => glossTaught('stagger'),
  elements: () => glossTaught('elements') || glossTaught('mage'),
  heat: () => glossTaught('heat'), echoes: () => glossTaught('mage'), sunder: () => glossTaught('mage') || glossTaught('plates'),
  marks: () => glossTaught('duelist'), finishers: () => glossTaught('duelist'), steady: () => glossTaught('archer'), resonance: () => glossTaught('healer'),
};
// The new ones, one at a time, as a small note: "Burn added to the Glossary"
// (2026-12-20, the user: "every single new debuff being added to the glossary with a popup is a bit much - maybe just
// important debuffs that arent boss specific") Only these are noted on screen: the bad effects many enemies share.
// Everything else still goes into the Glossary (with its NEW tag there), without a note
const GLOSS_LOUD = new Set(['bleed', 'poison', 'burn', 'sleep', 'stun', 'frozen', 'paralyze', 'blind', 'silence', 'confused', 'weak', 'vuln', 'slow', 'doom']);
const GlossNote = {
  q: [], cur: null, t0: 0, last: 0,
  add(id) { if (!GLOSS_LOUD.has(id)) return; if (!this.q.includes(id) && (!this.cur || this.cur !== id)) this.q.push(id); },
  // the rules are looked at twice a second; anything newly met is added and noted
  scan(now) {
    if (now - this.last < 0.5 || typeof Bank === 'undefined' || !Bank.story) return; this.last = now;
    for (const id in GLOSS_KNOW) if (!glossSeen(id) && GLOSS[id] && (!GLOSS[id].when || GLOSS[id].when())) { let ok = false; try { ok = GLOSS_KNOW[id](); } catch (e) {} if (ok) glossMet(id); }
    for (const e of GLOSSARY) if (e.id && e.when && !e.lesson && !glossSeen(e.id) && e.when()) glossMet(e.id);
  },
  // (2026-12-23) a boss's move card is where the note sits: it glides down under it, and back
  dy: 0, dyAt: 0,
  under(now) { const C = typeof FOE_CARD !== 'undefined' && FOE_CARD, dt = clamp(now - this.dyAt, 0, 0.1), up = C && plateClock() - C.t >= 0 && plateClock() - C.t < 0.1 && C.y + C.h > 92 ? C.y + C.h + 5 - 96 : 0; this.dyAt = now; if (now - this.t0 < 0.05) this.dy = up; this.dy += (up - this.dy) * Math.min(1, dt * 18); return Math.round(this.dy); },
  draw(now) {
    if (typeof Coach !== 'undefined' && (Coach.on || Coach.tipLive())) return;          // (waits until a lesson, or the note offering one, is gone)
    // (three or more met at once, as in the first lesson, make one note: "4 pages added to the Glossary")
    if (!this.cur && this.q.length) { this.cur = this.q.length > 2 ? this.q.splice(0).length : this.q.shift(); this.t0 = now; }
    if (!this.cur) return;
    // (2026-12-13) never behind the keys of a move: it waits, or starts over once they are gone
    if (App.screen === 'fight' && App.F && App.F.act && App.F.act.actor.side === 'hero' && (!App.F.act.done || App.F.t < App.F.act.lastL + 0.65)) { if (now - this.t0 > 1.1) this.cur = null; /* (2026-12-23: it had been read; it used to start over after the move) */ this.t0 = now; return; }
    const t = now - this.t0, life = 2.6;
    if (t > life) { this.cur = null; return; }
    const many = typeof this.cur === 'number', e = many ? { name: this.cur + ' pages' } : GLOSS[this.cur]; if (!e) { this.cur = null; return; }
    const k = Math.min(uiEase(t, 0.2), uiEase(life - t, 0.25)), name = many ? e.name : e.name.toUpperCase(), rest = ' added to the Glossary';
    const w = (e.icon ? 14 : 0) + uiTextW(name, { track: 1 }) + uiTextW(rest) + 16, x = Math.round(AW / 2 - w / 2), y = (App.screen === 'fight' ? (typeof Tutorial !== 'undefined' && Tutorial.on() ? 134 : Menu.mode && Menu.cardAt >= App.wall - 0.1 ? clamp(Menu.cardTop - 19, 62, 96) : 96 + this.under(now)) : 4) - Math.round((1 - k) * 8);          // (in a fight, under the turn line; elsewhere above the screen's title, 2026-12-10: it covered AREA CLEARED)
    UI.g.save(); UI.g.globalAlpha = k;
    if (typeof UI2 !== 'undefined') uiSlab(x - 4, y, w + 8, 15, { lean: 5 });          // (plan 40)
    else { uiBox(x, y, w, 15, 'rgba(14,7,6,0.88)'); uiBox(x, y, w, 1, HY.hot[2]); uiBox(x, y + 14, w, 1, HY.coal[3]); }
    let tx = x + 8; if (e.icon) { glossIcon(e.icon, tx + 4, y + 7); tx += 14; }
    uiText(name, tx, y + 11, { color: HY.gold, track: 1 }); uiText(rest, tx + uiTextW(name, { track: 1 }), y + 11, { color: HY.cream });
    UI.g.restore();
  },
};
