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
    full: 'Takes damage at the start of each of its turns. Armor does not block it. The more Marks Rend spends, the worse the bleeding. Bleeding again resets the timer.' },
  { id: 'poison', name: 'Poison', icon: 'poison', unit: 'turn', short: 'Takes damage each turn, based on max HP.',
    full: 'Takes damage at the start of each of its turns, based on its max HP. Armor does not block it. Regen removes it.' },
  { id: 'burn', name: 'Burn', icon: 'burn', unit: 'turn', short: 'Takes fire damage each turn.',
    full: 'Takes fire damage at the start of each of its turns. A stronger attacker makes it burn more. Armor does not block it. Burn stacks up to 3 times, and each stack adds more damage. Swapping a fighter to the bench puts out their Burn.' },
  { tab: 'Harmful', cat: 'Lose turns' },
  { id: 'sleep', name: 'Sleep', icon: 'sleep', unit: 'turn', short: 'Skips turns. Wakes up when hit.',
    full: 'Skips its turns and cannot block. A hit that lands wakes it up. Poison, Burn and Bleeding do not wake it.' },
  { id: 'stun', name: 'Stun', icon: 'stun', unit: 'turn', short: 'Skips its next turn.',
    full: "Skips its next turn and cannot block until then. A stunned fighter cannot be stunned again until they take a turn." },
  { id: 'stunGuard', name: 'Stun Guard', icon: 'lockGuard', short: "Cannot be stunned again until they take a turn.",
    full: 'After Stun, a fighter resists further Stuns until they spend a turn. Skipped turns, swaps and free moves keep this protection. Other effects can still land.' },
  { id: 'frozen', name: 'Frozen', icon: 'frozen', unit: 'turn', short: 'Skips turns. Takes extra damage.',
    full: 'Skips its turns and cannot block. A physical hit breaks the ice and does extra damage. Spells do not break it.' },
  // (v0.87.3) the push rules, once a push has been seen; the icon shows on one that has taken all it can before its turn
  { id: 'pushFull', name: 'Pushed back all the way', icon: 'pushFull', short: 'No more pushes until this enemy acts.',
    full: 'Delays add up until the enemy acts. Normal enemies can be pushed back by up to 75% of a turn, elites 50%, bosses 30%. Elites also resist a quarter of each delay, and bosses half. Some resist more. A skipped turn does not reset the limit. Aiming a move previews the turn order.' },
  { id: 'encased', name: 'Ice Coffin', icon: 'encased', short: 'Frozen in a coffin. Takes no damage and cannot act.',
    full: 'Frozen inside an ice coffin. Cannot act or block, and takes no damage. Any spell or fire attack melts the coffin at once. A weapon breaks it in four hits. From the second phase of the fight on, the cold also takes 10% of max HP at the start of each of the boss\'s turns, beginning with the second turn after the freeze. It cannot knock the fighter out.' },
  { tab: 'Harmful', cat: 'Hindered' },
  { id: 'blind', name: 'Blind', icon: 'blind', unit: 'action', short: 'Its physical hits miss more.',
    full: 'If a party member is blind, their physical attacks only hit on a clean press. If an enemy is blind, a good or clean block stops its physical attacks. Spells still work.' },
  { id: 'silence', name: 'Silence', icon: 'silence', unit: 'action', short: 'Cannot use spells or songs.',
    full: 'Cannot use spells or songs. The basic attack still works.' },
  { id: 'confused', name: 'Confused', icon: 'confused', unit: 'action', short: 'Sometimes hurts itself.',
    full: 'On about half of its turns, it hits itself and loses the turn.' },
  // (plan 27 step 6) the Storm Ridge's rule
  { id: 'static', name: 'Static', icon: 'static', short: 'Storm hits do more damage. At 3, they can stun.',
    full: "Storm hits that get through leave Static, up to 3. Each Static makes storm hits deal 15% more damage. At 3, a storm hit that is not blocked CLEAN or dodged stuns unless Stun Guard is active. Blocking a storm hit CLEAN sends all Static back at the attacker as a bolt. Swapping out clears it." },
  // (plan 25, the Brazier Bearer)
  { id: 'stoked', name: 'Stoked', icon: 'stoked', short: 'Its next fire move does 30% more damage.',
    full: 'Its next fire move does 30% more damage. Brazier Bearers feed hot coals to the whelps to Stoke them, and an Ember Whelp can Stoke itself with Wing Fan. If its fire backfires while it is Stoked, the backfire burns 30% more too.' },
  // (plan 44, the Ink Master)
  { id: 'ink', name: 'Wet ink', icon: 'ink', short: 'Goes off when the Ink Master stamps her seal. Water washes it away.',
    full: "The Ink Master's painted hits leave a stroke of ink next to the fighter unless blocked CLEAN or dodged. A missed block leaves two. Each fighter can have up to 3. When she stamps her seal, every stroke goes off, one after another. Each stroke is blocked like a normal hit. A water spell with no misses washes ink off the whole party. Blocking one of her hits CLEAN cuts one of that fighter's strokes. Filling her stagger bar removes all ink. Ink stays on benched fighters, where it does half damage but cannot be blocked." },
  { id: 'inkRed', name: 'Red ink', icon: 'inkRed', short: "Deals more damage than black ink. Water cannot wash it away.",
    full: "Under half HP, the Ink Master paints some of her hits in red. A red stroke does 40% more damage than a black stroke when she stamps her seal, and water spells cannot wash it off. Second Coat paints over a black stroke: it turns red and does twice the damage. Blocking Second Coat CLEAN cuts that stroke. Dodging it keeps the stroke black. Blocking any of her hits CLEAN cuts one stroke, including red strokes." },
  { id: 'ikSeal', name: 'Seal ready', icon: 'ikSeal', short: 'On her next turn, all wet ink goes off.',
    full: "The Ink Master has taken out her seal. On her next turn she stamps it, and every stroke of wet ink on the party goes off. If no ink is left by then, she loses the turn. Filling her stagger bar makes her drop the seal." },
  // (plan 44, Six-Shot)
  { id: 'cylinder', name: 'Cylinder', icon: 'sxOpen', short: 'The rounds in Six-Shot\'s pistol, fired in order from the top.',
    full: "Six-Shot's pistol holds six rounds, all visible. He fires them in order from the top, one to three each turn. At a quarter of his HP or less he spins the cylinder first, so the first round is hidden. Gray: one fast shot. Brass: he shoots a coin, and the shot drops from above a moment later. White: smoke. It does no damage, but his sabre comes out of it next. Red: one heavy shot. It causes Vulnerable unless blocked CLEAN or dodged. Empty ring: a blank. The pistol clicks, and then he attacks with the sabre. When the rounds run out, he has to reload. Up to four coins stay on the ground, and he can kick them up and shoot them again. Blocking a coin shot CLEAN removes its coin." },
  { id: 'sxOpen', name: 'Reloading', icon: 'sxOpen', short: 'Takes 50% more damage. The stagger bar fills twice as fast.',
    full: "Six-Shot spends a whole turn reloading, and each round is shown as it goes in. Until his next turn he takes 50% more damage and his stagger bar fills twice as fast. The gold ring around the cylinder fills as he takes damage. If it is not full by his next turn, he gets a free sabre attack first. Filling his stagger bar makes him drop three of the rounds." },
  { id: 'paralyze', name: 'Paralyzed', icon: 'paralyze', unit: 'turn', short: "Sometimes loses its turn.",
    full: "About one turn in three, it cannot move and loses the turn. It can still block. Lost turns are spread out, so there are never many in a row. It lasts half as long on bosses." },
  // (plan 25, the Rod Bearer)
  { id: 'rbRod', name: 'Planted rod', icon: 'rbRod', short: "Lightning jumps from the rod to the closest fighter. Two hits knock the rod down.",
    full: "A rod thrown into the ground by the Rod Bearer. When the Rod Bearer calls lightning down, lightning also jumps from each rod to the closest fighter, unless the main bolt is already aimed at that fighter. Any two hits knock a rod down. One arrow is enough." },
  { id: 'rbNear', name: 'Beside a rod', icon: 'rbNear', short: "Lightning will jump to this fighter from the rod beside them.",
    full: "A planted rod stands next to this fighter. When the Rod Bearer calls lightning down on someone else, it also jumps from the rod to them. Knocking the rod down or swapping out prevents this." },
  { id: 'rbHot', name: 'White-hot rod', icon: 'rbHot', short: "Swings the hot rod next turn. A water hit stops this.",
    full: "The Rod Bearer filled its rod with lightning. It swings the rod on its next turn, and that hit stuns. Filling its stagger bar or hitting it with water before then blows up the rod: the Rod Bearer takes 400 damage and is stunned." },
  // (plan 16, Frozen Bearer)
  { id: 'frost', name: 'Frost', icon: 'frost', unit: 'action', short: 'Its attack timing is harder.',
    full: 'Ice on the weapon makes attack presses harder to time: the clean and good windows get smaller. Blocking is not changed. It wears off after two or three turns. The Frozen Bearer\'s attacks cause it.' },
  // (plan 18, stranger)
  { id: 'smother', name: 'Smothered', icon: 'smother', unit: 'action', short: 'Cannot use fire skills or fire ultimates.',
    full: 'Skills and ultimates that use fire cannot be used until it wears off. The basic attack still works.' },
  // (plan 21, Sable)
  { id: 'gloom', name: 'Gloom', icon: 'gloom', unit: 'action', short: "Clean presses and Brace give no Focus.",
    full: "Clean presses and Brace give no Focus while it lasts. Items and allies can still give Focus. Sable's heaviest void attacks cause it, unless blocked or dodged in time. It cannot be cured." },
  { id: 'lampWard', name: 'Lamp Ward', icon: 'lampWard', short: 'Takes half damage while its lamps burn.',
    full: 'Lamps hang high above it. While any of them is lit, it takes half damage from everything. Swords do little damage to the lamps. Arrows and spells bring them down.' },
  // (plan 22, stranger) the Stranger rebuilt: his hymn's verses, and a kept ember
  { id: 'hymn', name: 'Hymn', icon: 'hymn', unit: 'verse', short: 'Songs delay the Last Hymn.',
    full: 'The number shows how many verses the Stranger still needs for the Last Hymn. Each song Celestia sings takes a verse away. When he sings the Last Hymn, a fighter who blocks or dodges their note stays awake.' },
  { id: 'kept', name: 'Kept', icon: 'kept', unit: 'turn', short: 'Held in a lantern. Spells or arrows free them.',
    full: 'The Stranger takes fallen allies into lanterns. Keeping can take a standing ally unless it is blocked or dodged CLEAN. Revives do not work on a kept ally. Breaking the lantern with spells or arrows brings them back at 30% HP. Swords do little damage to it. The number drops at the end of each of his turns. At zero, they are out for the rest of the fight.' },
  // (plan 54, the Stranger's second fight) his swords: the lit ones are in his next move; one knocked down lies cold; with four down he stands them up and is open
  { id: 'cwAsked', name: 'Asked', icon: 'cwAsked', short: 'Weakened unless the next move starts with a clean press.',
    full: 'The Stranger asked them something. If the first press of their next move is clean, nothing happens. If it is not clean, or they Brace, they are Weakened for two turns.' },
  { id: 'cwKept', name: 'Kept', icon: 'cwKept', short: 'Held in the Stranger\'s lantern. Break it to free them.',
    full: 'The Stranger took their ember into his lantern, so they cannot be revived. Breaking the lantern brings them back with some of their HP.' },
  { id: 'cwKeeps', name: 'Someone inside', icon: 'cwKeeps', short: 'Break the lantern to free the fighter inside.',
    full: 'A party member is kept inside. Breaking the lantern brings them back with some of their HP.' },
  { id: 'cwLit', name: 'Next', icon: 'cwLit', short: 'The Stranger uses this sword in his next move.',
    full: 'The Stranger picks his next move at the end of his turn. The swords he will use glow at the edge. Knocking one down before his turn removes one hit from his move.' },
  { id: 'cwOpen', name: 'Open', icon: 'cwOpen', short: 'Takes 50% more damage.',
    full: 'With four of his swords down at once, the Stranger has to spend a turn standing them back up. Until his next turn he takes 50% more damage.' },
  { id: 'weak', name: 'Weakened', icon: 'weak', unit: 'action', short: 'Deals less damage.',
    full: 'Deals less damage with every attack.' },
  { id: 'vuln', name: 'Vulnerable', icon: 'vuln', unit: 'turn', short: 'Takes more damage.',
    full: 'Takes more damage from every attack.' },
  { id: 'exposed', name: 'Exposed', icon: 'exposed', unit: 'turn', short: 'Cannot dodge.',
    full: 'Cannot dodge any attacks.' },
  { id: 'slow', name: 'Slow', icon: 'slow', unit: 'action', short: 'Gets turns less often.',
    full: 'Waits longer between turns.' },
  { id: 'doom', name: 'Doom', icon: 'doom', unit: 'turn', short: 'Falls when the count hits 0.',
    full: 'The number goes down by 1 at the start of each of its turns. At 0, it falls, no matter how much HP is left. Revive still saves it. Bosses are immune to Doom.' },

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
    full: 'Used its turn to guard. Takes half damage until its next turn. A party member who braces also gains Focus.' },
  { id: 'ward', name: 'Ward', icon: 'ward', short: 'Blocks damage until it breaks.',
    full: 'A shield that takes the damage before HP does. It lasts until it breaks or the caster\'s next turn. Some wards from boons and equipment last until they break.' },
  { id: 'wardIce', name: 'Ice ward', icon: 'wardIce', short: 'Blocks damage, then hits back.',
    full: 'An ice shield that takes damage first. When it breaks, the ice hits whoever broke it.' },
  { id: 'veiled', name: 'Hidden', icon: 'veiled', short: 'Enemies attack other fighters until her next turn.',
    full: 'Tess is hidden in the mist. While another fighter is standing, enemies attack them instead. If she attacks on her next turn, every good or clean hit is a critical hit. Attacks on the whole party still hit her. Lasts until her next turn.' },
  { id: 'bless', name: 'Blessed', icon: 'bless', unit: 'attack', short: 'Deals more damage.',
    full: 'Deals more damage with its attacks.' },
  { id: 'keen', name: 'Keen', icon: 'keen', unit: 'attack', short: 'Lands more crits.',
    full: 'Lands critical hits more often.' },
  { id: 'secondWind', name: 'Second Wind', icon: 'secondWind', short: 'Survives one knockout hit with 1 HP.',
    full: 'Once per fight, a hit that would knock this fighter out leaves them at 1 HP instead. The gold halo over their head means it is still ready. It breaks when it saves them.' },
  { id: 'revive', name: 'Revive', icon: 'revive', short: 'Gets back up once.',
    full: 'When it falls, it gets back up with 25% HP, and its curable effects are removed. Works once.' },
  { tab: 'Helpful', cat: 'Defences' },
  { id: 'eva', name: 'Evasion', icon: 'eva', short: 'Can dodge physical hits.',
    full: 'Can dodge physical attacks. Spells always hit. Clean presses make dodging harder, and a string of all-clean presses cannot be dodged unless the enemy has very high Evasion. A broken enemy cannot dodge.' },
  { id: 'plate', name: 'Plate', icon: 'plate', short: 'Blocks some physical damage.',
    full: 'Reduces the damage of every physical hit by the same amount, so small hits lose the most. Magic ignores Plate. Breaking the enemy knocks its Plate off until it recovers.' },
  // (v0.87.4) bosses and statuses
  { id: 'bossRes', name: 'Boss', icon: 'bossRes', short: 'Immune to Doom, Sleep and Confusion.',
    full: 'All bosses are immune to Doom, Sleep and Confusion. Check the crowned shield for the full list on each boss. When they work, Blind, Silence, Weakened, Slow and Paralysis last half as long, rounded up. Poison deals half damage. After losing a turn to Stun or Freeze, the boss is immune to both for two turns. Most bosses can be delayed up to 30% of a turn. The Frozen Bearer caps at 20%. At a major phase change, some bosses clear all harmful effects and recover from Break. After the phase move, they act again immediately. Marks and Study stay.' },
  { id: 'lockGuard', name: 'On guard', icon: 'lockGuard', unit: 'turn', short: 'Cannot be stunned or frozen for now.',
    full: 'A boss that just lost a turn to Stun or Freeze cannot be stunned or frozen again for two of its turns.' },
  // (v0.53.0, plan 16) the new monsters' tricks
  { id: 'inMist', name: 'In the mist', icon: 'inMist', short: 'Much harder to hit until it comes out.',
    full: 'It is hiding in the mist, so it dodges much more. It stays there until it attacks. Marks still make it worse at dodging, and spells always hit.' },
  { id: 'aloft', name: 'Out of reach', icon: 'aloft', short: 'Swords do less damage. Arrows and spells do full damage.',
    full: 'It is too high to reach. Physical hits other than arrows do less damage, often half or less. Arrows and magic do full damage. Breaking it makes it fall into reach. Some are also hard to break with swords, and some stay on the ground for a while before climbing back up.' },
  { id: 'shock', name: 'Shock', icon: 'stun', short: 'A good block can still let Stun through.',
    full: "Against attacks like the Thunder Ram's Thunder Charge, a good block reduces damage but still lets Stun through. A clean block or Stun Guard stops the Stun." },
  // (plan 23, Bell Wardens)
  { id: 'inTune', name: 'In tune', icon: 'inTune', short: 'Its next attack is 25% stronger and causes a bad effect. Any hit stops this.',
    full: 'When one Warden rings, the other is in tune. If it attacks while in tune, the attack is 25% stronger and gives one fighter a bad effect. Any hit that lands on it knocks it out of tune. Celestia\'s songs remove their bad effects.' },
  { id: 'sheltered', name: 'Sheltered', icon: 'sheltered', short: 'The next hit on her strikes the bell and hurts the attacker.',
    full: 'The Tall Warden holds his bell over her. The next hit on her strikes the bell instead. She takes no damage, and the ringing hurts the attacker. It works once.' },
  // (plan 23, White Stag)
  { id: 'frostCrown', name: 'Frost crown', icon: 'frostCrown', short: 'Hits 8% harder for each ice point. At 5 it calls the herd.',
    full: 'Its antlers grow a point of ice every turn, or two with Frost Breath. Each point makes its hits 8% stronger. At five, the crown shatters and the herd charges through the whole party. A finisher or a fire attack breaks one point off.' },
  // (v0.63.0, Road Ogre)
  { id: 'nailed', name: 'Nailed club', icon: 'nailed', short: 'Hits 20% harder for each nail in his club.',
    full: 'He hammered a nail into his club. Each nail makes his hits 20% stronger for the rest of the fight. He can do it twice.' },
  { id: 'hotShell', name: 'Hot shell', icon: 'hotShell', short: 'Attackers who hit it up close catch Burn.',
    full: 'Its shell is burning. Anyone who hits it up close catches Burn, once per attack. Arrows and spells are safe. After it blasts out its fire, the shell is cool until it moves again.' },
  // (plan 27, the Ashwalker)
  { id: 'awLit', name: 'Lit blade', icon: 'awLit', short: 'Its cuts cause Burn. Water or frost puts it out.',
    full: 'It lit its blade by dragging it on the ground. While the blade burns, its cuts cause Burn. A water or frost hit that lands in time puts the blade out. Then it has to light it again.' },
  // (plan 16, Frozen Bearer)
  { id: 'darkBlade', name: 'Dark blade', icon: 'darkBlade', short: 'Cannot fall while its blade is dark.',
    full: 'Its sword holds a cold, dead ember. While the blade is dark, it cannot drop below 30% HP. At half HP or less, a fire attack from {hero} lights the blade. Then it can fall, and its ice plates melt away. The lit blade burns, and the Bearer fights harder.' },

  // ------------------------------------------------------------ Characters
  { tab: 'Characters', cat: '{hero}' },
  { id: 'heat', name: 'Heat', icon: 'heat', short: "Boosts damage and Burn chance.",
    full: "Each CLEAN attack press or block adds half an ember, up to 5. Taking a hit costs 2 embers. Heat increases damage and raises the basic Burn chance from 10% to 40%, adding 6% per ember. Some moves triple that chance. Only Firebreak, Split Second and some equipment spend Heat." },
  { tab: 'Characters', cat: 'Sophie, mage' },
  { id: 'echoes', name: 'Echoes', icon: 'echoes', short: "Store an element for another spell.",
    full: "Hitting every key GOOD or CLEAN stores an Echo of the spell's element. Sophie can hold 4. The spell card shows which Echo it creates and which it uses. Frost Lance spends a Water Echo to delay the target. Spiral Weave spends all stored Echoes." },
  { id: 'sunder', name: 'Sunder', icon: 'plate', short: 'Her spells break plates.',
    full: 'Some of her spells break plates off a shelled enemy. Clean presses break more. With fewer plates, the enemy takes more damage from the party.' },
  { tab: 'Characters', cat: 'Simon, duelist' },
  { id: 'marks', name: 'Marks', icon: 'marks', short: "Reduce evasion and power up finishers.",
    full: "Simon's cuts leave up to 5 Marks on an enemy. Each Mark makes it harder for that enemy to dodge. Hitting the narrow gold zone leaves a golden Mark. It counts as 2 when Simon spends his Marks on a finisher." },
  { id: 'pinned', name: 'Evasion pinned', icon: 'pinned', short: "The target cannot dodge.",
    full: "Simon's Marks have reduced the target's evasion to zero. Once the Marks are spent, it can dodge again." },
  { id: 'finishers', name: 'Finishers', icon: 'marks', short: "Moves that spend Marks for a stronger effect.",
    full: "Coup deals extra damage per Mark. Rend inflicts stronger Bleeding per Mark and adds 1 turn per golden Mark. Expose makes the target Exposed and Simon Keen, and golden Marks raise his critical damage." },
  { id: 'unmasked', name: 'Unmasked', icon: 'unmasked', unit: 'turn', short: 'Bigger crits. Cannot use skills that add Marks.',
    full: 'When an enemy has all 5 Marks, Simon takes off his mask. His crits hit much harder. His basic attack adds no Marks, and he cannot use skills that add Marks. His ultimates can still add them. The mask goes back on when no enemy has Marks, or after a few turns.' },
  { tab: 'Characters', cat: 'Tess, archer' },
  { id: 'steady', name: 'Steady', icon: 'steady', short: "At full Steady, a CLEAN shot always crits.",
    full: "A CLEAN release that hits at once adds 1 Steady for +8% shot damage. A release that powers a later hit adds none. A CLEAN shot at full Steady spends it all for a guaranteed critical hit. Taking a hit costs 1 Steady. A missed release normally costs all of it." },
  // (plan 70) what an upgrade leaves on someone
  { id: 'upOpen', name: 'Open Target', icon: 'upOpen', short: "The next ally to attack this enemy lands critical hits.",
    full: "Tess landed a critical hit with Open Target equipped. The next ally to attack this enemy also lands critical hits." },
  { id: 'upLit', name: 'In the Light', icon: 'upLit', short: "The next ally to hit this enemy recovers HP.",
    full: "Celestia hit this enemy with Follow the Light equipped. The next ally to hit it recovers HP equal to 20% of the damage they deal." },
  { id: 'upPassed', name: 'Passed On', icon: 'upPassed', short: 'The next ally to attack deals 25% more damage.',
    full: 'Sophie used an Echo. The next ally to attack deals 25% more damage. From her Pass It On upgrade.' },
  { id: 'upLock', name: "Can't Put It Out", icon: 'upLock', short: "Heat cannot go down.",
    full: "Heat stays full for the number of turns shown on the icon. Taking hits and spending Heat do not lower it. From the Can't Put It Out upgrade." },
  { id: 'upSun', name: 'Sunrise', icon: 'upSun', short: 'Her next attack deals more damage.',
    full: 'Each Resonance Celestia spends makes her next attack deal 20% more damage. From her Sunrise upgrade.' },
  { id: 'studied', name: 'Studied', icon: 'studied', short: "Win the fight to learn its special move, once Tess has seen it.",
    full: "Get a CLEAN release on Study. Tess must be standing and on the field when that enemy uses its special move. Winning the fight adds the move to Lore under Skills." },
  { tab: 'Characters', cat: 'Celestia, healer' },
  { id: 'resonance', name: 'Resonance', icon: 'resonance', short: "Each point adds 6% to healing.",
    full: "CLEAN notes give Celestia Resonance, up to 6, except in songs that spend it. Most heals spend some of it. With Warm Lantern and at least 1 Resonance, she also heals the ally with the lowest HP percentage at the start of her turn." },

  // ------------------------------------------------------------ Battle
  { tab: 'Battle', cat: 'Timing' },
  { id: 'presses', name: 'Clean and good', short: "What CLEAN, GOOD and MISS mean.",
    full: "CLEAN gives the most damage and earns Focus on basic attacks. GOOD deals less damage and earns no Focus. A MISS or wrong key usually deals half damage and can end a sword attack early. A CLEAN block stops all damage. Blocking every hit CLEAN triggers a counter. Simon gets PERFECT when he hits the narrow gold zone." },
  { id: 'effects', name: 'Effects from hits', short: 'Block in time to stop them.',
    full: "Some attacks carry an effect, like Poison, Sleep, Haste or pushing a turn back. An enemy's effect only lands if the attack is not blocked or dodged in time. A party member's effects only happen if no press of the move is missed. After a miss, the move only does damage. Some moves need every press clean." },
  // (v0.87.5, the user: "maybe some debuffs can have a 'curable' tag ... and we can glossary these terms")
  { id: 'curable', name: 'Curable', short: 'A bad effect that can be cured.',
    full: "Most bad effects on the party can be cured: Poison, Burn, Sleep, Stun, Frozen, Paralyzed, Blind, Silence, Confused, Weakened, Vulnerable, Frost, Slow and Bleeding. Clearwater, Benediction and Daybreak cure all of them. Tide Hymn and Mending Light cure the newest one. Mending Light cures them all on a Blessed ally if every note is clean. A few effects cannot be cured." },
  { id: 'noCure', name: "Cannot be cured", short: 'A bad effect that cures do not remove.',
    full: "Doom and some boss effects (Ice Coffin, Gloom, Smothered) cannot be cured. On the party, their icons have a gold corner. They end on their own or in the way each boss allows." },
  { id: 'crit', name: 'Critical hits', short: 'A chance for extra damage.',
    full: 'Party members can land critical hits for extra damage. Clean presses make critical hits more likely. Long gaps without one, or many in a row, do not happen. CRIT is the chance of a critical hit. CRIT DMG is its strength: x1.25 means 25% more damage.' },
  // (v0.57.9) A tester: "dunno what some of this text means, the glossary doesn't cover it". Every kind of press, the
  // menu's commands and the run's words get a page. who: shown once that fighter has joined; when: once it is unlocked.
  { tab: 'How to play', cat: 'Presses' },
  { id: 'kPress', name: 'Press', tag: 'PRESS', short: 'Press Space as each hit lands.',
    full: 'Press Space as each hit of the move lands. Watch the weapon, not the wind-up. Each move\'s menu row says which kind of press it uses.' },
  { id: 'kHold', name: 'Hold and release', tag: 'HOLD', who: 'archer', short: 'Hold Space, let go as the shot meets its outline.',
    full: 'Hold Space while Tess draws the bow, and watch the shot slide along the bar. Let go when it meets its outline. Letting go too late is a miss.' },
  { id: 'kCast', name: 'Cast', tag: 'CAST', who: 'mage', short: 'Press each key as the light lands on it.',
    full: 'Keys like Q, W, E and R appear around Sophie\'s book. A ball of light hops along them. Press each key as the light lands on it. Better timing makes a stronger spell. A wrong key makes it weaker but never stops it.' },
  { id: 'kSweep', name: 'Sweep', tag: 'SWEEP', who: 'duelist', short: 'Press Q as the blade reaches its outline on the bar.',
    full: 'A needle sweeps across a bar. Press Q while it is inside the middle band: that is CLEAN, and leaves a Mark. Press while it is inside the tiny gold zone at the very center: that is PERFECT, and leaves a golden Mark, which counts as 2. Outside the band is GOOD or a MISS, and leaves no Mark.' },
  { id: 'kKeys', name: 'Key string', tag: 'KEYS', who: 'duelist', short: 'Press the keys in order before time runs out.',
    full: 'A row of keys appears at the top. Press them in order before the bar runs out. Each right key adds to the move. A wrong key does not end the string.' },
  { id: 'kSong', name: 'Song', tag: 'SONG', who: 'healer', short: 'Listen, then repeat the rhythm.',
    full: 'The bell plays a short rhythm. Press Space in the same rhythm from memory. Clean answers build Resonance, except in songs that spend it.' },
  { id: 'kSquares', name: 'Key squares', short: 'Press each key as the moving shape lands on it.',
    full: 'Most ultimates show a row of keys. A small shape moves along them, like an ember or a light. Press each key as the shape lands there. Some ultimates first ask for a key or two to charge up. Others show all the keys at once: press them in order before time runs out.' },
  { tab: 'How to play', cat: 'Your turn' },
  { id: 'ultimate', name: 'Ultimate', tag: 'ULT', short: 'A fighter\'s strongest move.',
    full: 'An ultimate costs no Focus. Fill the ring around a fighter\'s face until it says READY. Equip ultimates at the Gate under Skills. Against act bosses from Area 4 on, damage bonuses above 4x keep 70% of the extra boost. Timing and weaknesses still count in full.' },
  { id: 'ultCharge', name: 'Ultimate charge', short: 'How the ultimate ring by their HP bar fills.',
    full: 'Each fighter fills their ultimate ring in their own way, like landing hits or dodging in time. Breaking or defeating an enemy fills the ring of everyone on the field a little. A clean block adds a little to the blocker\'s ring. The ring keeps its charge from fight to fight on a run. Each fighter starts with one way and learns more by fighting. The way is set at the Gate, under Ultimate charge.' },
  { id: 'block', name: 'Block and dodge', short: 'Space blocks. Shift dodges.',
    full: 'When an enemy attacks, press Space as each hit lands to block. A clean block takes no damage. A good block takes half. Or press Shift to dodge: a dodge in time takes no damage, but it does not earn a counter.' },
  { id: 'counter', name: 'Counter', short: 'Block every hit clean to strike back.',
    full: 'Blocking every hit of an enemy\'s attack clean makes the fighter strike back right away. Counters fill the enemy\'s stagger bar. Dodging does not lead to a counter unless the party has the boon Mirror Step.' },
  { id: 'swap', name: 'Swap', short: 'Trade a fighter with one on the bench.',
    full: 'Use Lineup at camp to pick who starts with {hero}. In battle, use More, then Swap once per turn. The newcomer takes the outgoing fighter’s turn. The first swap gives a free attack that needs no timing. It recharges after three party turns. Swapping is still possible during the recharge.' },
  { id: 'items', name: 'Items', short: 'Every fight starts with 2 of each item.',
    full: 'Every fight starts with 2 Potions, 2 Focus Draughts, 2 Clearwaters and 2 Rising Ash. Anyone in the party can use one with the Items command, and using one takes a turn. Items left over do not carry to the next fight. An item found or bought on the road adds 1 of it to every fight until the run ends, up to 5. Some boons and equipment add more items or make them stronger.' },
  { id: 'analyze', name: 'Analyze', short: 'Shows an enemy\'s details. Costs no turn.',
    full: 'Shows one enemy in detail: HP, stats, when it acts next, weaknesses found so far, and every effect on it. It does not use a turn.' },
  { id: 'autoCmd', name: 'Auto', when: () => typeof autoOpen === 'function' && autoOpen(), short: 'The party picks its own moves.',
    full: 'The party picks its own moves. Presses are still manual. Press Tab to turn Auto off. A loss still ends the run.' },
  { id: 'kindle', name: 'Kindle', when: () => typeof Bank !== 'undefined' && Bank.story && Bank.story.kindle, short: 'A full Kindle bar powers a fighter up.',
    full: 'Each fighter\'s Kindle bar fills on damage taken, clean blocks and fallen allies. When it is full, they are Kindled at the start of their next turn. For 3 of their turns, each gets their own power-up. Hovering over a fighter\'s Kindle bar shows it.' },
  { tab: 'How to play', cat: 'The run' },
  { id: 'bonds', name: 'Bonds', when: () => typeof Bank !== 'undefined' && Bank.story && Bank.story.bonds, short: 'Fighting together raises bonds and unlocks pair moves.',
    full: 'Every pair in the party has a bond. From Area 2 on, a won fight with both on the field gives 1 point (an elite 2, a boss 3), and every event gives 1 to each pair in the party. Points raise the rank from 1 to 5. Ranks help when both start the fight on the field. Rank 1: both start fights with 1 more Focus. Rank 2: their ultimate rings fill 10% faster. Rank 3: 2 more Focus. Rank 4: 20% faster. If a fighter has two bonds on the field, only the better one counts. Ranks 1, 3 and 5 open a bond talk at a rest, and the rank 5 talk teaches a pair move. A pair move needs the ultimate rings of both fighters full, and empties both. The pips by each name on the map show their bond with {hero}.' },
  { id: 'levels', name: 'Levels and XP', short: 'Win fights to level up.',
    full: 'Everyone who took the field gets full XP, even after swapping out. Reserves get half, or full XP if they are 3 or more levels behind {hero}. Fighters below the usual level for the act earn extra XP. Those well above it earn less on earlier roads. XP is kept when a run ends. Each fighter\'s level and stats are at the Gate.' },
  { id: 'stats', name: 'Stats', short: 'What STR, MAG and the others do.',
    full: 'HP is how much damage a fighter can take. STR makes physical attacks hit harder. MAG makes spells, songs and wards stronger. DEF lowers physical damage taken, and RES lowers magic damage taken. SPD brings turns sooner. CRIT is the chance of a critical hit. A move\'s card says which stat it scales with: more of that stat makes the move stronger. Only stats a fighter uses are shown for them.' },
  { id: 'lvRolls', name: 'Level-up rolls', short: 'Each stat has its own chance to rise.',
    full: 'At each level, every stat has its own chance to go up. Each fighter grows best in their own stats (the Gate shows which). At least two stats always go up. The more points in all, the better the level: GOOD, then GREAT. PERFECT means every stat went up by a large amount. A PERFECT level gets a second bonus spin, on another stat. Some levels also teach a new skill.' },
  { id: 'lvBonus', name: 'Level-up bonus', short: 'Pick a stat, then stop the wheel.',
    full: 'After the rolls, pick one stat. "Up to +" shows the bright number, the most that stat can get. Press Space to slow the wheel down. It passes a few more numbers before it stops, so press before the wanted number reaches the blade. It also speeds up over time. The bright number is thin, with the smallest number on each side. Numbers count 10 times for HP, 3 times for DEF and RES, and 2 times for CRIT, which also makes critical hits stronger. A stat that is low for this level can land on the 4. The others can land on the 2. After missing the bright number, either keep the result or spin once more on a harder wheel, where the +1s are 0. The new number replaces the old number, even if it is lower.' },
  { id: 'upgrades', name: 'Upgrades', when: () => coachTaught('lvUp') || coachTaught('upTown'), short: 'Pick 1 of 2 every 5 levels.',
    full: 'Every 5 levels, up to level 50, a fighter picks one of two upgrades. It works in every run, starting with the next fight. To change a pick, go to the Gate in town, open Party, then Upgrades. Changing is free. Picks cannot be changed during a run.' },
  { id: 'boons', name: 'Boons', short: 'Choose one after a won fight. Lasts until the run ends.',
    full: 'After a won fight, choose one boon or skip. The choices are one for each fighter on the field and one for the whole party. A fighter\'s boon only helps that fighter. Boons last until the run ends. Shops also sell boons, and training at a campfire gives a random boon.' },
  { id: 'followUp', name: 'Follow-ups', when: () => glossSeen('followUp') || glossTaught('followUp') || (typeof fuOpenIn === 'function' && fuOpenIn(Run.s)), short: 'An ally steps in for a free extra hit. One per attack.',
    full: 'After a fighter\'s attack, another fighter can step in and hit the same enemy. No press is needed, and it does not use their turn. Only one fighter follows up on each attack. If more are ready, the fighter who has waited longest goes. When an attack breaks an enemy, everyone who is ready follows up. A follow-up cannot miss. It can be a critical hit, using that fighter\'s own CRIT. It does not fill the stagger bar or count as an attack, so it cannot set off another fighter\'s follow-up. Some boons, level upgrades and equipment give a fighter a follow-up. Once a fighter has a follow-up, boons that make follow-ups stronger can appear. Tess can shoot from the bench. A fighter with the Warm-Up Jacket can also follow up from the bench.' },
  { id: 'money', name: 'Gold and embers', short: 'Gold for shops. Embers for town.',
    full: 'Gold is for shops during a run. Embers are kept after the run and spent in town to craft gear.' },
  { id: 'pack', name: 'The pack', short: 'Materials found on a run.',
    full: 'Enemies drop materials into the pack. To end the run and bring the whole pack home, clear the area, press H on the map, or pick Go home at a rest. After a loss, every common material still comes home, and one more item can be kept.' },
  { tab: 'Battle', cat: 'Fighting' },
  { id: 'speed', name: 'Speed', short: 'How soon the next turn comes after a move.',
    full: 'After a quick move, the next turn comes sooner. After a slow move, it comes later. Highlighting a move shows the place of the next turn in the turn order at the top.' },
  { id: 'focus', name: 'Focus', short: 'Skills cost Focus.',
    full: 'Skills cost Focus. Each party member gets their own Focus from clean presses in their basic attack, from clean blocks, and from Brace. Clean-hit and critical-hit refunds share the Focus spent. Spells keep a minimum cost of 1 after hit refunds. Free or fully refunded skills give no hit refund.' },
  { id: 'stagger', name: 'Stagger and Broken', short: 'A full bar breaks the enemy.',
    full: 'Clean hits, clean blocks and counters fill Stagger. Good hits fill 40% as much, and spells with only GOOD presses 67%. A Broken enemy skips its next turn, takes 50% more damage and cannot dodge. After the skipped turn, elites recover 15% sooner and most bosses recover 30% sooner. The Frozen Bearer and Brack recover 50% sooner.' },
  { id: 'elements', name: 'Elements', short: 'Weak: takes more. Resists: takes less.',
    full: 'Many moves have an element: fire, frost, storm, water, earth, wind or light. An enemy weak to it takes 50% more damage, and WEAK! appears above it. An enemy that resists it takes half. Analyze shows the weaknesses and resistances found so far.' },
  // (plan 16, Bell Wardens)
  { id: 'songUndo', name: 'Bell effects', when: () => typeof Bank !== 'undefined' && Object.keys(Bank.seen || {}).some(k => /^bw/.test(k) && Bank.seen[k].met), short: 'Any of Celestia\'s songs removes them.',
    full: 'The Bell Wardens\' bells cause bad effects, like Sleep, Silence and Weakened. Any song Celestia sings removes every bad effect they caused, on the whole party. The bells never give her a bad effect.' },
];
// (v0.86.0) The user: "there should be a place in the menu to review tutorials and their contents". Every lesson
// (coach.js COACH) once it has been seen, read again page by page in the glossary (main.js Glossary draws them).
{
  const kin = k => (typeof KITS !== 'undefined' && KITS[k] ? KITS[k].name : k.charAt(0).toUpperCase() + k.slice(1));
  const LESSONS = [
    ['First fights', [['menu', 'The commands'], ['grades', 'Timing'], ['skills', 'Skills'], ['brace', 'Brace'], ['counter', 'Counter'], ['heat', 'Heat'], ['stagger', 'Stagger'], ['items', 'Items'], ['speed', 'Speed'], ['dodge', 'Dodge'], ['evasion', 'Evasion'], ['analyze', 'Analyze'], ['ultReady', 'Ultimate ready'], ['plates', 'Plates'], ['followUp', 'Follow-ups'], ['swap', 'The bench']]],
    ['The run', [['map', 'The road'], ['boons', 'Boons'], ['embers', 'Embers'], ['arts', 'Skills']]],
    ['The party', [['mage', kin('mage') + ': how she fights'], ['elements', 'Elements'], ['duelist', kin('duelist') + ': how he fights'], ['unmask', 'Mask off'], ['archer', kin('archer') + ': how she fights'], ['study', 'Study'], ['healer', kin('healer') + ': how she fights']]],
    ['Levels', [['lvRoll', 'Levels'], ['lvBonus', 'The bonus'], ['lvWheel', 'The wheel'], ['lvRisk', 'Risk it'], ['lvSkill', 'New skills'], ['lvUp', 'Upgrades'], ['upTown', 'Upgrades in town']]],
    ['Later on', [['bonds', 'Bonds'], ['burn', 'Burn'], ['litBlade', 'The lit blade']]],
  ];
  for (const [cat, L] of LESSONS) {
    GLOSSARY.push({ tab: 'Lessons', cat });
    for (const [id, name] of L) if (typeof COACH !== 'undefined' && COACH[id]) GLOSSARY.push({ tab: 'Lessons', id: 'lesson.' + id, lesson: id, name, short: 'A lesson seen before.', full: '', when: () => coachTaught(id) });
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
  draw(now) {
    if (typeof Coach !== 'undefined' && (Coach.on || Coach.tipLive())) return;
    if (!this.cur && !this.q.length) return;
    const slot = uiNoticeSlot();
    if (!slot) { if (this.cur) this.t0 = now; return; }
    // (three or more met at once, as in the first lesson, make one note: "4 pages added to the Glossary")
    if (!this.cur && this.q.length) { this.cur = this.q.length > 2 ? this.q.splice(0).length : this.q.shift(); this.t0 = now; }
    if (!this.cur) return;
    const t = now - this.t0, life = 2.6;
    if (t > life) { this.cur = null; return; }
    const many = typeof this.cur === 'number', e = many ? { name: this.cur + ' pages' } : GLOSS[this.cur]; if (!e) { this.cur = null; return; }
    const [x, y, w] = slot, name = many ? e.name : e.name.toUpperCase();
    const full = name + ' added to the Glossary';
    const label = uiTextW(full) + 20 <= w ? full : '+ ' + name;
    UI.g.save(); UI.g.globalAlpha = Math.min(uiEase(t, 0.2), uiEase(life - t, 0.25));
    uiSlab(x, y, w, 20, { lean: 5 });
    uiText(label, x + w / 2, y + 13, { color: HY.gold, align: 'center' });
    UI.g.restore();
  },
};
