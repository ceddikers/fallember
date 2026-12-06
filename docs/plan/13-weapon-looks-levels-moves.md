# 13 · Weapon looks, levels, and moves you earn (2026-12-06)

You said: "how hard would it be to give each weapon their own design so the player can see a different weapon when
they craft it? without ruining animations. I want moves to be earned, maybe after leveling up? And you can choose
where stats go? or maybe fire emblem style leveling where you get a random assortment of stats leveled? so you can
have great levels and mediocre levels? they'd obviously have some sort of special level up animation and zoom in and
special text depending on how well their level rolled - or even do it superstar saga style?"

This replaces plan 02's "Levels: none". Lasting growth now comes from levels **and** the forge.

---

## 1. Every weapon looks like itself

### Why it won't break the animations
No weapon is a picture pasted onto the hand. Each one is drawn fresh every frame from the rig: the poses only move
the hand and point the weapon. The look is a separate set of numbers:
- **Hero's sword:** a width profile from guard to tip (and the back edge can differ), where the ember core runs, and
  the colours of the steel, guard and grip (`hero-gc.js`, the `blade` entry, drawn the way `gc/hunter.js` draws it).
- **Duelist's rapier:** the same kind of blade, thinner, with a guard.
- **Mage's grimoire, the archer's bow, the healer's lantern staff:** drawn from the rig's book, bow or staff points.

So a new weapon is a new set of numbers on the same line. The poses don't change.

### The one rule
**A weapon keeps its owner's length, within about a tenth.** The slash arcs, the reach and where blows land are timed
to that length. Shape, width, guard, colour, glow, trim and little hanging parts are all free.

### What each kind can change
| Kind | Changes per weapon |
|---|---|
| Sword | blade outline (straight, leaf, hooked, broad, serrated), core colour and glow, guard shape, grip wrap, pommel, a charm or tassel |
| Rapier | blade width and taper, cup or swept guard, guard colour, a ribbon |
| Grimoire | cover colour and material, corner caps, clasp, the emblem, page glow colour, ribbons or bookmarks |
| Bow | limb curve, wood or bone or metal, wraps at the grip, string colour, a feather or charm |
| Lantern staff | staff wood, the crook's shape, the lantern's cage, glass colour (its light colour too) |

- **Rarity shows on the weapon itself:** Common is plain. Rare adds a trim. Epic adds a glow. Legendary has a glow that
  moves. Mythic carries a small effect of its own (embers coming off, frost, sparks of light).
- **The forge and the Gate show the weapon on the fighter**, turning slowly, with an icon to match (icons follow the
  icon rules: one light, coloured outline, centred).

### How hard
- The sword is the easiest, because its look is already numbers. One build gives all eight swords their own look.
- The other four kinds need their drawing split into "where" and "what it looks like" first. About one build each,
  or two builds for all four if I keep their designs simpler.

---

## 2. Levels

### How you get them
- **Experience from every fight won**, more from elites and bosses. Everyone in the party gets it, bench included
  (bench members get half, so a swap never feels like a loss).
- **Levels stay between runs.** A fallen run keeps its experience too, so every run grows the party.
- **About 30 levels over the whole game.** Each area is worth about six. Enemies in later areas expect it.

### What a level gives: Fire Emblem rolls plus a Superstar Saga bonus
I recommend all three of your ideas together. Each does a different job:

1. **The rolls (Fire Emblem).**
   - Each fighter has a chance for each stat to go up, set by who they are. This is their **growth**.
   - Every level rolls each stat on its own, so some levels are great and some are mediocre.
   - **At least two stats always go up**, so no level is a waste.

   | Stat | Hero | Mage | Duelist | Archer | Healer | One rise |
   |---|---|---|---|---|---|---|
   | HP | 70% | 50% | 55% | 55% | 60% | +30 |
   | STR | 60% | 15% | 55% | 50% | 20% | +3 |
   | MAG | 25% | 70% | 15% | 25% | 60% | +3 |
   | DEF | 50% | 25% | 30% | 30% | 40% | +2 |
   | RES | 25% | 55% | 30% | 35% | 60% | +2 |
   | SPD | 40% | 35% | 65% | 50% | 30% | +1 |
   | CRIT | 20% | 15% | 40% | 45% | 10% | +1% |

2. **The bonus (Superstar Saga).**
   - After the rolls, you choose one stat for a bonus.
   - A wheel of numbers spins and you stop it with a press. A press in time lands on the bright high number.
   - Your hands still count, and you steer each fighter where you want them.

3. **Choosing where stats go** happens through the bonus pick. You can push the hero toward more SPD, or the healer
  toward toughness.

### How a level-up looks
- It plays on the victory screen, after the victory poses. The camera zooms onto the fighter, the screen dims around
  them, and their stats rise one at a time, each with a chime and its number in that fighter's own style.
- **How well it rolled sets the show:**

  | Stats up | Word | The show |
  |---|---|---|
  | 2–3 | **Level up** | A short chime, a small pose |
  | 4–5 | **Good!** | A brighter chime, a bigger pose, a short line from them |
  | 6 | **Great!** | Gold light, slow motion on their pose, their own line |
  | all 7 | **Perfect!** | A fanfare, the screen flashes white, a special pose, a line you only hear on a perfect |

- Each fighter has their own lines for each tier, in their own voice. For example, the duelist is smug about a great
  level and pretends a mediocre one didn't happen.
- After the rolls, the bonus wheel spins, you press, and the new number lands.

---

## 3. Moves you earn

**Nobody starts with everything.** Each fighter starts with a small kit and learns the rest.

| How | What it gives |
|---|---|
| **Levels** | Most skills. Each fighter learns a new skill at set levels, shown with their level-up ("New skill: Searing Brand!") |
| **Bosses** | Each area's boss teaches the member that area is about something they need for the next one |
| **Story and the forge** | Second ultimates: from a story moment, or a Legendary blueprint. First ultimates stay modest |
| **Pairs** | The last camp talk between two members unlocks a move they do together |
| **Mythic weapons** | Rewrite one move while held (for example, the chain's last cut repeats on a crit) |

A start for the hero:
| Level | Learns |
|---|---|
| 1 | the chain, Quick Slash, Last Ember |
| 3 | Rising Ember |
| 6 | Cinder Wheel |
| 9 | Searing Brand |
| 12 | Heartfire |
| Story | Twin Embers |

The other members get a table like this when they're built into their areas. Learned skills still go through the
Gate pick, so choosing a loadout stays a decision.

---

## 3b. Your answers (2026-12-06)
You said: "I want the archer to be like Kimahri from FFX/blue mage maybe and she studies the creatures to learn moves
from them? yeah bosses or blueprints for ultis. mythic rewriting is nice. pair moves yes! love it. maybe add bond
events at campfires to get those pair moves?"

- **Second ultimates:** from bosses or Legendary blueprints only.
- **Mythic weapons rewrite a move.** Agreed.
- **Pair moves come from bond events at the camp** (section 3d).
- **The archer learns from monsters** (section 3c). She still levels up like everyone else, but her best moves come
  from what she studies, not from her level.

## 3c. The archer studies monsters (like Kimahri, or a blue mage)
It fits who she is: patient, she watches, she hates waste. She uses what the monster showed her.

- **Study** (her skill, 1 Focus): she watches one enemy down the shaft of an arrow, then lets it fly. Her hold and
  release press decides how well she read it.
  - A clean release studies it for the rest of the fight.
  - A miss does a little damage and studies nothing.
- **Learning a move:**
  - Every monster has one move she can learn. It's that monster's **lore**.
  - She learns it if the studied enemy **uses that move while she's in the fight**. She has to see it, so studying
    early and surviving the hit is the trade.
  - She learns it when the fight ends: her own short moment on the victory screen ("Lore: Wingbeat"), in her flat
    voice ("Huh. That's how it does that.").
  - Elites and bosses have lore too, and those are the best moves. A boss's lore can only be learned in its fight,
    so you have to plan for it.
- **Her version, not a copy.** She does each move her way, with her bow, her body and her pose. The idea and the
  effect come from the monster:

  | Monster | What it does | Her lore (ideas) |
  |---|---|---|
  | Tusker | the charge | **Gore Shot**: one heavy arrow that goes through every enemy in a line |
  | Duskwing | the wingbeat | **Wingbeat**: a gust shot at all of them, pushing their turns back |
  | Hollowmaw | the howl | **Hollow Cry**: lowers every enemy's DEF |
  | Barbtail | the sting | **Barb Shot**: Poison |
  | Golem (elite) | the stone body | **Stoneskin**: an ally's DEF up |
  | Shell Beast (boss) | the plates | **Shell Ward**: plates an ally, blocking the next physical blow |

- **Her Lore row:** learned moves go in their own row of her menu (like Kimahri's), apart from her bow skills. She
  carries four and picks them at the Gate.
- **The Archive:** each monster's page shows its lore: learned, or a "?" until she sees it.
- **The other members** learn from levels, bosses and blueprints. She also levels, but mostly for stats and Study.

## 3d. Bond events at the camp
- **When they start (the user, 2026-12-06):** "introducing camp talk for bonds (and dual skills) should only be
  introduced after the entire party is together and from area 2 at the first campfire". So bonds, bond events and
  pair moves all begin at the first campfire of area 2 (plan 12, section 3). Area 1 has none of them.
- **Bond:** every pair has a bond from 0 to 3. Fighting in the same party fills it a little. Bond events fill it
  for real.
- **A bond event:**
  - It happens at the campfire between acts, when the pair has fought together enough and both are in the party.
  - The two of them have a short scene of their own, about their running thing (plan 12, section 9).
  - Some have a small choice, or something to do together with a timed press: the archer and the hero see who can
    keep quiet longer, the duelist teaches the mage a step, the healer makes everyone sit.
- **Three events per pair.** The third ends with them working out a move together, and the **pair move** is
  learned.
- **Pair moves:**
  - Both must be in the front three.
  - It takes both their turns, or both pay Focus.
  - It's the biggest thing either of them can do outside an ultimate.
  - Each one has its own short cut-in with both of them in it.
- Ten pairs, so ten pair moves. These are ideas:
  - **Hero and mage:** his fire through her storm.
  - **Archer and healer:** a lantern-lit volley.
  - **Duelist and archer:** he marks it, she finishes it from afar.

---

## 4. Questions for you
1. Fire Emblem rolls plus a Superstar Saga bonus wheel, as in section 2?
2. Experience kept on a fallen run?
3. Is the hero's learning table right? Should Heartfire come earlier?
4. The archer learns a move only if the studied enemy uses it in front of her. Or is studying it enough?

## 5. Order to build
1. Sword looks: every sword gets its own design, the forge shows it on him.
2. Levels: experience, rolls, the bonus wheel, the level-up show with tiers.
3. Earned moves: learning tables, the "New skill" moment, the Gate showing what's locked and when it unlocks.
4. The archer's Study and lore, with a lore move for each monster so far. **Built v0.44.0** (triggers: Gore, Rake, Haymaker, Plate up; Hollowmaw and Barbtail wait until they're in the game).
5. Bonds and bond events at the camp, and the first pair move (hero and mage).
6. Looks for the other four weapon kinds.
