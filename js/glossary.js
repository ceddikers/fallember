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
const GLOSS_TABS = ['Harmful', 'Helpful', 'Characters', 'Battle'];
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
    full: 'Takes fire damage at the start of each of its turns. A stronger attacker makes it burn more. Armor doesn\'t block it. Burn can stack up to 3 times, and each stack adds more damage.' },
  { tab: 'Harmful', cat: 'Lose turns' },
  { id: 'sleep', name: 'Sleep', icon: 'sleep', unit: 'turn', short: 'Skips turns. Wakes up when hit.',
    full: 'Skips its turns and can\'t block. It wakes up when a hit lands on it. Poison, Burn and Bleeding don\'t wake it.' },
  { id: 'stun', name: 'Stun', icon: 'stun', unit: 'turn', short: 'Skips its next turn.',
    full: 'Skips its next turn and can\'t block until then.' },
  { id: 'frozen', name: 'Frozen', icon: 'frozen', unit: 'turn', short: 'Skips turns. Takes extra damage.',
    full: 'Skips its turns and can\'t block. A physical hit breaks the ice and does extra damage. Spells don\'t break it.' },
  { tab: 'Harmful', cat: 'Hindered' },
  { id: 'blind', name: 'Blind', icon: 'blind', unit: 'action', short: 'Its physical hits miss more.',
    full: 'If a party member is blind, their physical attacks only hit on a clean press. If an enemy is blind, any block in time stops its physical attacks, even a good one. Spells still work.' },
  { id: 'silence', name: 'Silence', icon: 'silence', unit: 'action', short: 'Can\'t use spells or songs.',
    full: 'Can\'t use spells or songs. Its basic attack still works.' },
  { id: 'confused', name: 'Confused', icon: 'confused', unit: 'action', short: 'Sometimes hurts itself.',
    full: 'About half of its turns, it hits itself instead and loses the turn.' },
  // (plan 16, Frozen Bearer)
  { id: 'frost', name: 'Frost', icon: 'frost', unit: 'action', short: 'Its attack timing is harder.',
    full: 'Ice on the weapon makes attack presses harder to time: the clean and good windows get smaller. Blocking is not changed. It wears off after a couple of actions. The Frozen Bearer\'s blows cause it.' },
  // (plan 18, stranger)
  { id: 'smother', name: 'Smothered', icon: 'smother', unit: 'action', short: 'No fire skills.',
    full: 'The ember is banked low. Skills and ultimates that use fire are locked until it wears off. The basic attack still works.' },
  { id: 'lampWard', name: 'Lamp Ward', icon: 'lampWard', short: 'Takes half damage while its lamps burn.',
    full: 'The lamps hanging high above it shield it: it takes half damage from everything while any lamp is lit. The lamps hang out of reach, so a sword does little to them. Arrows and spells bring them down.' },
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
    full: 'A shield that takes damage first. It lasts until it breaks or the caster\'s next turn.' },
  { id: 'wardIce', name: 'Ice ward', icon: 'wardIce', short: 'Blocks damage, then hits back.',
    full: 'An ice shield that takes damage first. When it breaks, the ice hits whoever broke it.' },
  { id: 'bless', name: 'Blessed', icon: 'bless', unit: 'action', short: 'Deals more damage.',
    full: 'Deals more damage with its attacks.' },
  { id: 'keen', name: 'Keen', icon: 'keen', unit: 'attack', short: 'Lands more crits.',
    full: 'Lands critical hits more often.' },
  { id: 'revive', name: 'Revive', icon: 'revive', short: 'Gets back up once.',
    full: 'When it falls, it gets back up with 25% HP, and its bad effects are removed. Works once.' },
  { tab: 'Helpful', cat: 'Defences' },
  { id: 'eva', name: 'Evasion', icon: 'eva', short: 'Can dodge physical hits.',
    full: 'Can dodge physical attacks. Spells always hit. Clean presses make dodging harder, and a string of all-clean presses can\'t be dodged unless the enemy is very good at dodging. A broken enemy can\'t dodge.' },
  { id: 'plate', name: 'Plate', icon: 'plate', short: 'Blocks some physical damage.',
    full: 'Takes away the same amount of damage from every physical hit, so small hits are hurt the most. Magic goes right through. Breaking the enemy knocks its Plate off until it gets up.' },
  // (v0.53.0, plan 16) the new monsters' tricks
  { id: 'inMist', name: 'In the mist', icon: 'inMist', short: 'Much harder to hit until it comes out.',
    full: 'It has stepped back into a bank of mist, so it dodges far more. It stays there until it attacks. Marks still wear its dodging down, and spells always hit.' },
  { id: 'aloft', name: 'Out of reach', icon: 'aloft', short: 'Swords do less damage. Arrows and spells do full.',
    full: 'It is too high to reach. Physical hits that aren\'t arrows do only part of their damage (half or less). Arrows and magic do full damage. Break it and it falls into reach. Some are also hard to break with swords, and some stay on the ground for a while before they climb back up.' },
  { id: 'shock', name: 'Shock', icon: 'stun', short: 'Only a clean block stops its Stun.',
    full: 'Some charges hit with so much force that a good block isn\'t enough. You still take less damage, but you are Stunned anyway. Only a clean block stops the Stun. The Thunder Ram\'s Thunder Charge does this.' },
  { id: 'hotShell', name: 'Hot shell', icon: 'hotShell', short: 'Hit it up close and you catch Burn.',
    full: 'Its shell is burning. Anyone who hits it up close catches Burn, once per attack. Arrows and spells are safe. After it blasts out its fire, the shell is cool until it moves again.' },
  // (plan 16, Frozen Bearer)
  { id: 'darkBlade', name: 'Dark blade', icon: 'darkBlade', short: 'Can\'t fall while its blade is dark.',
    full: 'Its sword holds a cold, dead ember. While the blade is dark, it can\'t drop below 30% HP. When it is at half HP or less, a fire attack from the hero lights the blade. Then it can fall, and its ice plates melt away. But the lit blade burns, and it fights harder.' },

  // ------------------------------------------------------------ Characters
  { tab: 'Characters', cat: 'Hero' },
  { id: 'heat', name: 'Heat', icon: 'heat', short: 'More damage and more Burn the hotter he gets.',
    full: 'Every clean press in his attacks and every perfect block adds Heat, up to 5 embers. More Heat means more damage. His hits can also Burn the enemy: a 10% chance, plus 3% for each point of Heat (up to 40% at full). Stronger moves have a bigger chance, up to 3 times as much. Getting hit takes away 2 embers. Heat is never used up.' },
  { tab: 'Characters', cat: 'Mage' },
  { id: 'echoes', name: 'Echoes', icon: 'echoes', short: 'Leftover magic for her next spells.',
    full: 'When she casts a spell with every key in time, it leaves an Echo of that element. She can hold 4. Some spells use an Echo to get stronger: Frost Lance pushes the enemy\'s turn back, Storm Lattice hits every enemy, Stone Ward turns to ice. Spiral Weave uses all of them.' },
  { id: 'sunder', name: 'Sunder', icon: 'plate', short: 'Her spells break plates.',
    full: 'Some of her spells break plates off a shelled enemy. Clean presses break more. With fewer plates, the enemy takes more damage from the party.' },
  { tab: 'Characters', cat: 'Duelist' },
  { id: 'marks', name: 'Marks', icon: 'marks', short: 'Lowers its dodging. Finishers use them.',
    full: 'His cuts put Marks on an enemy, up to 5. Pressing in the exact middle makes a golden Mark, which counts as 2. Each Mark makes the enemy worse at dodging. His finishers use up all the Marks.' },
  { id: 'pinned', name: 'Evasion pinned', icon: 'pinned', short: 'Can\'t dodge. Every hit lands.',
    full: 'His Marks took away all of its dodging. Every hit lands until the Marks are used.' },
  { id: 'finishers', name: 'Finishers', icon: 'marks', short: 'Use up every Mark at once.',
    full: 'Coup does more damage for each Mark. Rend makes the enemy Bleed, more for each Mark and 1 turn longer for each golden Mark. Expose makes the enemy Exposed and makes him Keen. Golden Marks make those crits hit harder.' },
  { id: 'unmasked', name: 'Unmasked', icon: 'unmasked', unit: 'turn', short: 'Bigger crits. Can\'t make Marks.',
    full: 'When an enemy has all 5 Marks, he takes off his mask. His crits hit much harder and his basic attack changes, but he can\'t make new Marks. The mask goes back on when no enemy has Marks, or after a few turns.' },
  { tab: 'Characters', cat: 'Archer' },
  { id: 'steady', name: 'Steady', icon: 'steady', short: 'Her shots hit harder. Full means a sure crit.',
    full: 'Each clean release adds Steady. More Steady means more damage. A shot at full Steady is always a critical hit and uses it all up. A missed release loses it all.' },
  { id: 'studied', name: 'Studied', icon: 'studied', short: 'The archer is watching it. She can learn its lore.',
    full: 'A clean release on her Study marks an enemy for the rest of the fight. If it then uses its lore move while she is standing in the fight, she learns that move when the fight is won. Her lore moves go in their own Lore row.' },
  { tab: 'Characters', cat: 'Healer' },
  { id: 'resonance', name: 'Resonance', icon: 'resonance', short: 'Her heals heal more.',
    full: 'Her songs add Resonance. More Resonance means bigger heals. With the Warm Lantern, she also heals whoever has the lowest HP at the start of her turn.' },

  // ------------------------------------------------------------ Battle
  { tab: 'Battle', cat: 'Timing' },
  { id: 'presses', name: 'Clean and good', short: 'How good your timing was.',
    full: 'Every attack and every block ends with a timed press. Clean is perfect, good is close, and anything else misses. Clean attacks do the most damage. A clean block takes no damage. Block every hit of an attack clean to counter.' },
  { id: 'effects', name: 'Effects from blows', short: 'Block in time to stop them.',
    full: 'Some attacks carry an effect, like Poison or Sleep. An enemy\'s effect only lands if you don\'t block or dodge in time. A party member\'s effect lands on a press in time. Some heals remove all bad effects.' },
  { id: 'crit', name: 'Critical hits', short: 'Extra damage sometimes.',
    full: 'Party members can land critical hits for extra damage. Clean presses make crits more likely. You won\'t go too long without one, or get too many in a row.' },
  { tab: 'Battle', cat: 'Fighting' },
  { id: 'speed', name: 'Speed', short: 'More bars: a longer wait for your next turn.',
    full: 'Each move has a speed: Swift, Quick, Normal, Heavy or Crushing. The bars beside a move show it. Swift moves bring your next turn sooner. Heavy and Crushing moves push it back. Highlight a move and the turn order at the top shows where your next turn would land.' },
  { id: 'focus', name: 'Focus', short: 'Pays for skills.',
    full: 'Skills and ultimates cost Focus. Each party member gets their own Focus from clean presses in their basic attack and from clean blocks.' },
  { id: 'stagger', name: 'Stagger and Broken', short: 'Fill it to break the enemy.',
    full: 'Clean presses, clean blocks and counters fill the enemy\'s stagger bar. When it\'s full, the enemy is broken: it skips its next turn, takes more damage, and can\'t dodge.' },
  { id: 'elements', name: 'Elements', short: 'Weak: takes more. Resists: takes less.',
    full: 'Spells have an element: fire, frost, storm, water, earth or wind. An enemy weak to it takes 50% more damage. One that resists it takes half. Analyze shows what you\'ve found out.' },
  // (plan 16, Bell Wardens)
  { id: 'songUndo', name: 'Bell harms', short: 'Any song of the healer\'s takes them off.',
    full: 'The Bell Wardens ring harms onto you with their bells, like Sleep, Silence and Weak. Any song the healer sings takes off every harm they rang, on the whole party. They never ring a harm onto her.' },
];
const GLOSS = {};
for (const e of GLOSSARY) if (e.id) GLOSS[e.id] = e;
// the tab an entry sits in comes from the heading above it
{ let tab = GLOSS_TABS[0]; for (const e of GLOSSARY) { if (e.tab) tab = e.tab; else e.tab = tab; } }
