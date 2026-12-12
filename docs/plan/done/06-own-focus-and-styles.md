# 06 · Each character their own Focus and their own way to play (draft, 2026-12-05)

You said: "i dont want the characters to share focus but each have their own individual playstyle? like
look into how clair expedition 33 chars are handled individually like gustavo lune mococo verso etc".

## 1. How Expedition 33 does it

Every character there has two things of their own:

1. **Their own action points (AP).** Skills cost the user's AP only. A character earns AP from their own
   play: basic attacks and parries.
2. **One signature mechanic,** a gauge or state only they have, which decides how you play them:

| Character | Their mechanic | What it makes you do |
|---|---|---|
| Gustave | **Overcharge**: a charge built hit by hit, spent all at once by one big skill | build up, then cash out |
| Lune | **Stains**: her elemental spells leave stains of their element; other spells consume them for extra effects | plan the order of spells, like a combo |
| Maelle | **Stances**: her skills switch her between offensive, defensive and virtuoso stances; virtuoso doubles her damage | chain skills to reach and keep the best stance |
| Sciel | **Foretell** marks on enemies, Sun and Moon charges, and a Twilight state | mark enemies, then reap the marks |
| Monoco | **Bestial Wheel**: a wheel of five masks that turns as he uses skills; a skill matching the current mask is stronger | plan ahead so the right mask is up |
| Verso | **Perfection** rank D to S: perfect play raises it, being hit lowers it, higher ranks hit harder | play clean and never get hit |

The lesson for us: **one personal resource each, which their own good play fills, and one rule that
makes their best turn different from anyone else's.** Each mechanic is shown right on the character, so
you read it at a glance.

## 2. What changes for us

### Own Focus (like their AP)

- Each fighter has their own Focus, 0 to 8, starting at 2. Their moves spend only their own.
- It is earned exactly as now, but by whoever earns it. A clean press in your own basic attack earns
  you 1, a perfect block earns the blocker 1, and Brace earns the hero 2. Gear that gives Focus gives it
  to its wearer.
- The Focus pips move from the party panel to each name, one row of pips per character.
- Plan 02 called Focus a party pool on purpose: one pool so that "clean play pays for everything". That
  still holds, now per character: the mage's spells are paid for by her own clean Wisp Bolts and blocks.

### The hero: **Heat** (a reward for strong play, as built in v0.16.4)

- **Up to 5 embers of Heat,** each filling in two halves (10 points in all), shown on the gauge and as
  fire along his blade. His cuts' fire grows with it.
- **Earned:** +1 point for every clean press of his attacks and every perfect block. So a full 5 embers
  takes 10 clean presses or blocks.
- **Lost:** a blow that gets through knocks off 4 points (two embers).
- **Never spent.** Each point adds 2% to his damage (+20% at full).
- **How he plays:** play clean and don't get hit, and he hits harder and his sword blazes.
- History: v0.16.1 to v0.16.3 tried Heat as a gauge Heartfire and Last Ember spent; the user chose a
  plain reward instead ("it should be a reward for strong gameplay").

### The mage: **Echoes** (an elemental combo, like Lune's stains; built in v0.17.0 as below)

- **Up to 4 Echoes** circle her book, one small light of each element in it.
- **Earned:** a spell cast with every key in time leaves an Echo of its own element:
  - Frost Lance leaves frost.
  - Storm Lattice leaves storm.
  - Tidemend leaves water.
  - Stone Ward leaves earth.
  - Tailwind leaves wind.
  - Wisp Bolts, all three motes in time, leave water (v0.17.1: without it a twist came up under once a fight).
  - A fifth Echo pushes out the oldest.
- **Spent:** a spell uses up one Echo of its partner element, if she has it, for a twist:

| Spell | Uses up | Twist |
|---|---|---|
| Frost Lance | water | the target freezes: its next turn comes later |
| Storm Lattice | water | the net arcs to every enemy (half damage on the others) |
| Tidemend | earth | the healed hero also gets a small stone ward |
| Stone Ward | frost | the stones are ice, and hit back whoever breaks them |
| Tailwind | storm | the hasted hero also gets 1 Focus |
| Spiral Weave | all of them | each Echo doubles its own element's strand |

- **How she plays:** plan two or three turns ahead. Tidemend now sets up a frozen Lance or a Lattice on
  every enemy. A blind cast still adds its own +25%.

### Ultimates

- Each ultimate costs its owner's own 6 Focus, as now.
- With Heat and Echoes, each ultimate also has its best moment:
  - **Spiral Weave** takes her Echoes, as in the table.

### For later party members (not built now)

The other mechanics are kept as ideas for new characters:
- a stance fighter (Maelle);
- a marker who sets up and then reaps marks on enemies (Sciel);
- a wheel or rotation character (Monoco);
- a rank-up perfectionist (Verso).

None of them is copied as it stands; each would get its own theme.

## 3. Build order

Each step is its own version with films and playtest notes:

1. **Own Focus.**
   - The engine: Focus moves from the fight onto each unit.
   - Every place Focus is earned or spent.
   - The bots.
   - The Focus pips by each name.
   - The menus' "not enough Focus".
2. **Heat**: the gauge, the flames on the blade, Heartfire spending it, and the sword fire growing with it.
3. **Echoes**: the lights round her book, the twists, and Spiral Weave using them.
4. **Balance pass**: bot fights at each skill level, so neither character is clearly the better one.

## 4. Questions

1. Do Heat and Echoes sound like the right feel for these two, or do you want one of the other mechanics
   (stances, rank, wheel, marks) on one of them instead?
2. Should Focus still be earned only by clean basic presses and blocks, or also +1 at the start of each
   character's own turn (as in Expedition 33), so nobody is ever stuck at 0?

Sources: [Kotaku: stains and stances](https://kotaku.com/clair-obscur-expedition-33-tips-pictos-stains-stances-1851777496),
[PC Gamer: stains, stances](https://www.pcgamer.com/games/rpg/clair-obscur-expedition-33-best-attributes-stats),
[Gamepressure: character development, Overcharge](https://www.gamepressure.com/clair-obscur-expedition-33/character-development/z511955),
[Kotaku: Verso's Perfection](https://kotaku.com/clair-obscur-expedition-33-verso-perfection-letters-1851781828),
[playnews.gg: Verso ranks](https://www.playnews.gg/en/guides/clair-obscur-expedition-33-mastering-the-parry-in-2026-timing-turn-0-kill-builds-and-maelle-verso-monoco-rotations),
[Maxroll: Monoco's Bestial Wheel](https://maxroll.gg/clair-obscur-expedition-33/guides/monoco-skills-guide),
[Game8: Sciel's Foretell and Twilight](https://game8.co/games/Clair-Obscur-Expedition-33/archives/514682).
