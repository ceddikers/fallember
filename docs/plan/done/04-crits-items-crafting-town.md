# Crits, ability formulas, spells, items, crafting and the hub town · design (2026-12-04)

This builds on `03-stats-v2.md`. Where the two differ, this file wins. The engine parts are not
built yet. The turn-order preview is built (v0.7.4, see `docs/changelog.md#v0.7.4`).

**Built in v0.8.0:** sections 1 to 3 and the speed classes (steps 1 and 2 of section 10). The numbers
that changed in the building are listed at the end of `docs/changelog.md#v0.8.0`; `node tools/check.js`
prints the current ones.

**Built in v0.8.1:** section 6 (drops, the pack, what comes home), without blueprints, relics and the
Courier. A fall keeps the embers and one item until the user says otherwise (question 1).

**Built in v0.9.0:** sections 7 and 8 as a menu (step 4 of section 10): crafting from blueprints,
tempering, breaking down, the Gate, the Forge, the Storehouse and the Yard, with blueprints and relics
dropping as in section 6. Not built: trading up, the Courier, the other buildings and their keepers
(the smith makes armor and charms until they exist), gear that changes how the hero looks. The pieces
are in `js/gear.js`; `docs/changelog.md#v0.9.0` lists what was chosen without asking.

**Built in v0.10.0:** section 8's street (`js/street.js`): the eight places drawn, four open and four
dark, the hero running between them, Space to enter. Not built: the keepers, the Hearth's lines, the
walk home after a run (the slash, the Hearth, the pack emptied), the street growing with people saved.

**Built in v0.10.1:** the street on four levels with steps, staggered fronts, a plaza and well, and
movement in depth (the user asked for a layout that is not a straight line).

**Built in v0.11.0:** the rest of step 5 without its people: the Hearth (lines after a run, placeholders),
the Charm-maker's stall (charms, trading up) and the Archive (bestiary) opening by deeds and lighting
up, and the homecoming screen. Not built: the keepers themselves, the Tannery (needs an event), the
Courier, weaknesses in the Archive, the street growing at three and six people saved.

**Built in v0.12.0:** the keepers drawn and standing at their places (smith, gatekeeper, sparring
master, scholar, charm-maker), first drafts for the user's approval. Step 5 is done but for the
armourer, who waits for events.

**Built in v0.13.0:** step 6, magic with the first mage: spells as fixed key sequences over Q W E R and
A S D F with the rolling reveal and the blind cast (section 4, options 1 and 2; fading help not built),
elements with weaknesses learned by trying, a mend, and the mage in fights, runs and practice.

## 0. What the user decided

- "abilities can have formulas based on the STR and MAG stats, some even being hybrids."
- "I'd like crits to be a part of the game. No evasion but crits, even for a base 1.25x multiplier"
  and "maybe replace technicaly with crit and crit damage."
- Magic: "Paid with focus and have sequences. More complicated spells go further, to ASDF as well. I
  want the system to be a bit different tho, showing the entire combo from the start is too easy
  maybe?"
- Gear: "Gear is only crafted, maybe based on some items you find during a run? ... enemies have
  chances to drop items that are used for crafting etc. Then the player, if they complete a run, can
  use those items in the main hub town (design that too!) to craft for their characters. Characters
  will each have their own unique item type for weapons, but armor can be universally worn, same as
  charms. Maybe there can be a small chance to get a really rare items during a run that you can bring
  back?"
- Rarity: "Common -> Rare - Epic -> Legendary -> Mythic (these are probably gonna have to be super
  rare drops from bosses)".

---

## 1. The eight stats

| Stat | What it does | Hero at the start |
|---|---|---|
| **HP** | Health | 520 |
| **STR** | Physical damage | 30 |
| **MAG** | Spell damage and healing | 14 |
| **DEF** | Cuts physical damage taken | 20 |
| **RES** | Cuts magic damage taken | 12 |
| **SPD** | How often you act | 24 |
| **CRIT** | Chance of a critical hit | 5% |
| **CDMG** | Extra critical damage, on top of the base ×1.25 | +0% |

Technique is gone; CRIT and CDMG take its place. There is no evasion and no accuracy.

## 2. Ability formulas: each move scales on STR, MAG, or both

Every blow of a move has its own scaling, shown in its tooltip:

```
blow = ( STR x a x 100/(100 + target DEF)  +  MAG x b x 100/(100 + target RES) ) x 3
       x timing x crit x element x broken
```

- **a and b are the move's scalings,** written as percentages.
- **A hybrid's two halves are each cut by their own defence.** An enemy with heavy armour and no
  resistance still takes the magic half in full. That is what makes hybrids worth having.

| Move | Blows | Scaling per blow | Element | Speed |
|---|---|---|---|---|
| Three cuts (basic) | 3 | 100% STR, 100% STR, 160% STR | none | Normal |
| Quick Slash (new) | 1 | 80% STR; a clean press gives Haste | none | Swift |
| Rising Ember | 2 | 120% STR + 30% MAG, then 170% STR + 40% MAG | Fire | Heavy |
| Heartfire | 1, held | 260% STR + 120% MAG | Fire | Crushing |
| Last Ember (ultimate) | keyed | 90% STR + 60% MAG per cut, 300% + 200% on the last | Fire | Crushing |
| A mage's Frost Lance (later) | 1, cast | 240% MAG | Frost | Normal |
| A mend spell (later) | cast | heals 180% MAG | Light | Quick |

The tooltip reads, for example: **Rising Ember** · 2 blows · 120% STR + 30% MAG · Fire · Heavy ·
2 Focus.

## 3. Critical hits

### The rules

```
crit chance  = CRIT + 10% on a clean press            (a missed press can never crit; at most 75%)
crit damage  = x (1.25 + CDMG)
a counter always crits
```

- **Crits ride on timing, they don't replace it.**
  - A clean press is still ×1.5.
  - A clean crit is ×1.5 × 1.25 = ×1.88 at the start.
  - A missed press can't crit at all, so the stat pays more the better you play.
- **A counter is always a crit.** You earned it by blocking a whole string perfectly. This makes CDMG
  the stat for a counter build.
- **Spells crit the same way.** For a hybrid blow, both halves crit together.
- **Enemies never crit.** A hit you failed to block already hurts. The dangerous enemy blows are the
  ones you can read (a long wind-up, a red mark), not dice.
- **A crit is shown apart from a clean press:** a white-hot number a size larger, a sharper sound, and
  a bright cross-cut on the target.

### Evened-out luck

Plain dice are streaky. At 15% you can go 60 blows without a crit, and at 5% over 200. So the chance
climbs a little with every blow that doesn't crit, and resets when one does. The average is exactly
your CRIT, but long dry spells can't happen and back-to-back crits are rarer. It uses the fight's own
seeded dice, so replays still repeat.

| CRIT | Longest dry spell, plain dice | Evened out | Back-to-back crits, plain → evened |
|---|---|---|---|
| 5% | 220 blows | 67 | 4.8% → 0.4% |
| 15% | 60 | 21 | 15% → 3% |
| 30% | 34 | 8 | 30% → 12% |
| 45% | 24 | 4 | 45% → 25% |

### What it does to damage

(The model is `critmodel.js` in the session scratchpad.)

| Point in a run | CRIT, crit damage | A clean crit | Average clean press | Average good press |
|---|---|---|---|---|
| Run start | 5%, ×1.25 | ×1.88 | ×1.56 | ×1.01 |
| Late in area 1 | 18%, ×1.55 | ×2.33 | ×1.73 | ×1.10 |
| Area 2 | 30%, ×2.00 | ×3.00 | ×2.10 | ×1.30 |
| A crit build | 45%, ×2.45 | ×3.68 | ×2.70 | ×1.65 |

A full crit build nearly doubles a clean press. Enemy health in later areas is tuned against the
middle rows, so a crit build feels strong without being required.

## 4. Spells: sequences you learn

- Spells cost Focus, and are cast with a key sequence a beat apart.
  - Simple spells use Q W E R, 2 to 3 keys.
  - Stronger ones are longer and reach down to A S D F, up to 6 keys over both rows.
- **Every spell has one fixed sequence.** It is that spell's "true name": Frost Lance is always
  E-W-Q. So sequences can be learned by heart, like a fighting game's inputs.
- **Not shown all at once.** Three ways to do it; I recommend the first two together:
  1. **Rolling reveal (the default).** You only ever see the next key, appearing just before its
     beat, as a rune lighting up over the caster. You sight-read it, unless you know it.
  2. **Blind cast (for mastery).** Hold Shift as you choose the spell: no keys are shown at all. Cast
     it right from memory and it is **empowered** (+25% power, and it always counts as clean). The
     better you know your spells, the stronger your mage is.
  3. **Fading help (optional).** After a spell has been cast cleanly ten times, its runes stop
     showing by themselves. It can be turned back on in the options.
- A wrong key weakens the spell and does not cancel it, the same rule as the ultimate.

## 5. Rarity: five tiers

| Rarity | Gems | Colour | Where it comes from |
|---|---|---|---|
| Common | 1 | cream | Any enemy |
| Rare | 2 | ember | Enemies (less often), elites |
| Epic | 3 | gold | Elites, bosses, treasure |
| Legendary | 4 | white-hot | Bosses; a rare find in a run |
| **Mythic** | 5 | crimson, with a burning edge | A boss's rarest drop only (about 2%, see section 6) |

Both materials and finished gear have a rarity. A piece of gear's rarity is the rarity of its rarest
material.

## 6. Items found in a run

### Kinds

- **Monster parts.** Each kind of monster has its own, in three grades:

| Monster | Common part | Rare part | Epic part |
|---|---|---|---|
| Tusker | Bristle Hide | Hooked Tusk | Boar-king's Ivory |
| Duskwing | Dusk Feather | Hooked Talon | Red Crest Plume |
| Hollowmaw | Matted Pelt | Bone Mask Shard | Hollow Heart |
| Barbtail | Shell Plate | Barb | Venom Sac |
| Golem (elite) | Runed Stone | Iron Band | Rune Core |
| Boss | (its own trophy, always) | | |

- **Essences,** for magic gear and charms: Ember Shard, Frost Bloom, Storm Glass, Light Mote. They
  come from treasure, events and elemental enemies.
- **Embers:** the currency kept between runs. Every kill gives a few.
- **Blueprints:** recipes. Without one, a piece can't be made (section 7).
- **Relics:** the "really rare items you can bring back". A finished Legendary piece, found whole,
  with an effect no recipe makes. About 1 in 40 treasure stops and elite kills.

### Drop chances, and how play changes them

Per enemy defeated:

| Drop | Normal enemy | Elite | Boss |
|---|---|---|---|
| Common part | 70% | 100%, two of them | — |
| Rare part | 15% | 60% | 100% |
| Epic part | 2% | 20% | 50% |
| Legendary material | — | 3% | 15% |
| Mythic material | — | — | 2% |
| Blueprint | 1% | 15% | 100% (the first time) |

Playing well raises the odds, so the reward follows the hands, not only the dice:

- **an enemy defeated while broken:** its rare and epic chances are doubled;
- **an untouched fight:** one more roll on every enemy;
- **each counter landed:** +5% to that enemy's rare chance.

The reward screen shows what dropped beside the gold, each with its gems.

### The pack: what you bring home

- **Beat the boss:** everything in the pack comes home.
- **Fall:** by your words ("if they complete a run"), a fallen run brings back nothing. I suggest one
  softening, or the first hours could feel like they earn nothing: **embers always come home, and so
  does one item of your choice.** A relic counts as that one item. This is question 1 in section 9.
- **The Courier** (an event, or a shop service on the map): pay gold to send up to three items home
  now, safe whatever happens. Gold then has a second use.

## 7. Crafting

- **A recipe is:** a blueprint, materials and embers. The piece that comes out is always the same.
  There are no random rolls on gear: the luck is in finding the materials, never in the forge.
- **Weapons are per character:**
  - the hero uses swords (twin swords later);
  - party members 2 and 3 each have their own kind, to be decided with them.
- **Armor and charms fit anyone.**
- **Every piece has stats and one special effect** (examples in `03-stats-v2.md`, section 6).
- **Tempering:** raise a piece from +1 to +5 with more of its own materials and embers. Each step is
  about +8% of its stats. At +5 its special effect improves once.
- **Breaking down:** an unwanted piece returns half its materials.
- **Trading up:** three materials of one rarity make one of the next, within the same monster's line.
  Never into Mythic.

Example recipes:

| Piece | Rarity | Needs | Gives |
|---|---|---|---|
| Boarhide Coat (armor) | Common | 4 Bristle Hide, 30 embers | HP +60, DEF +6 |
| Tuskblade (sword) | Rare | 2 Hooked Tusk, 3 Bristle Hide, 80 embers | STR +14, CDMG +10%; counters also stagger |
| Duskfeather Charm | Rare | 3 Dusk Feather, 1 Hooked Talon, 60 embers | SPD +3; Swift moves cost ×0.5 |
| Runebound Mail (armor) | Epic | 1 Rune Core, 3 Iron Band, 200 embers | HP +140, DEF +16, RES +10; perfect blocks restore 2% HP |
| Heart of the Hollow (charm) | Legendary | 1 Hollow Heart, 2 Bone Mask Shard, a boss trophy, 500 embers | CRIT +12%; a crit refunds 1 Focus, once a turn |
| A Mythic sword | Mythic | A Mythic boss material, its boss's trophy, 1500 embers | Rewrites a move, for example: the chain's last cut repeats on a crit |

## 8. The hub town

A small town at the foot of the cliff road. It starts nearly empty and **fills up with the people you
bring back.** That is the story's reason for every unlock.

| Place | Who | What you do there | Opens |
|---|---|---|---|
| **The Gate** | A gatekeeper | Set out on a run: choose the party and each hero's weapon, armor and charm. The ember's blessing is offered here | From the start |
| **The Forge** | A smith | Craft and temper weapons, break pieces down | From the start (weapons only) |
| **The Tannery** | An armourer | Craft armor | After you bring the armourer back from an event |
| **The Charm-maker's stall** | A jeweller | Craft charms, trade materials up | After an elite kill the first time |
| **The Storehouse** | — | Everything you own: materials by monster, gear, blueprints, relics | From the start |
| **The Yard** | The old sparring master | Practice against any monster you have met: its strings slowed down, your timing shown. This is today's practice mode, given a home | After the Sparring Master event |
| **The Hearth** (an inn) | The party, and people you saved | A line or two of story after each run; party members join here | From the start |
| **The Archive** | A scholar | The bestiary (weaknesses found, drops seen) and the spells' true names learned | After the first boss |

- **How it looks:** one side-view street at sunset, in the fight stage's style. The hero walks left
  and right between the buildings, using the fight's own sprites, and Space enters one. A list can
  stand in for the street until it is drawn.
- **After a run:**
  1. the slash;
  2. the Hearth, with one or two lines from whoever has something to say;
  3. the pack is emptied into the Storehouse, each item with its gems, and new blueprints flash;
  4. the street.
- **It grows:**
  - a building is a dark doorway until its keeper arrives, then it lights up;
  - at three and at six people saved, the street gains lamps, banners, and a new face at the Hearth.

## 9. Questions for the user

1. **A fallen run:** nothing comes home (your words), or embers plus one item of your choice (my
   suggestion)?
2. **Spells:** rolling reveal plus Blind cast, as in section 4?
3. **Crits:** +10% on a clean press, never on a miss, counters always crit, enemies never. Agreed?
4. **The town:** these eight places? And should it be a street you walk, or a menu?

## 10. Order to build

1. **The engine:**
   - the eight stats, scalings on every blow, the damage formula, crits with evened-out luck;
   - enemies get stats;
   - the bot fights are re-run against the model.
2. **Speed classes** on the hero's moves (Quick Slash added), Haste, Slow and Delay strike. The
   preview UI is already in.
3. **Items:** drops with their skill bonuses, the pack, the reward screen showing drops.
4. **The town as a menu:** the Gate with the loadout, the Forge, the Storehouse. Crafting from
   blueprints.
5. **The street,** the other buildings and their keepers, the Hearth's story lines.
6. **Magic,** with the first mage.

---

## Appendix: 02-stats-gear-party-events.md (folded in 2026-12-11)

## Stats, equipment, the party, light story and events · proposal (2026-12-04)

A proposal for the user to decide on. Nothing here is built.

**Sections 1 and 2 (stats and equipment) are replaced by `03-stats-v2.md`.** The user asked for
scaling numbers, magic, speed-costed moves and a weapon, armor and charm. Sections 3 to 5 still stand.

The user asked: "can we make it so that there are random events that appear too? eventually i want
there to be 3 party members too, as you unlock them. I want there to be a light story but nothing you
need to focus on - but maybe a reason for unlocking party members/upgrading yourself. ... Let's think
about how stats and the like work first, though. For a game like this, what kind of stats would be
good? Should we do equipment?"

Starting points:

- Pillar 1 is that every turn is played with the hands.
- Section 4 says "skill is tested, not stats", and that gear is crafted, never dropped by luck.
- Today every number is fixed:
  - the hero has 60 health and speed 12;
  - his blows deal 4 to 9 and enemy blows 8 to 22;
  - boons change them for one run.

---

### 1. Stats

#### The rule that shapes everything: no luck stats

In a game where timing is the skill, a stat that rolls dice fights the player's hands. That rules out
crit chance, evasion and accuracy. Two jobs those stats usually do are already done by play:

- **The clean press is your critical hit.** It already deals 1.5 times damage, earns Focus and builds
  stagger.
- **The perfect block is your evasion,** and it is better: no damage, and toward a counter.

So no stat adds randomness. Every stat either makes good play hit harder or makes mistakes cheaper,
never the other way round.

#### Four stats per hero, small numbers

| Stat | What it does | Range |
|---|---|---|
| **Health** | How much damage the hero can take | 40 to 90 |
| **Power** | Added to every blow the hero lands, before the timing multiplier | 0 to 4 |
| **Guard** | Taken off every enemy blow that isn't blocked perfectly (never below 1) | 0 to 4 |
| **Speed** | How often the hero acts; the turn strip shows it | 8 to 14 |

Why these four:

- **Power is added per blow, not as a percentage.**
  - +1 on a 5-damage cut is +20%, so a small number is felt.
  - Multi-blow moves and the three-cut chain gain the most, which favours playing them out cleanly.
  - On a clean press it is multiplied too, so better hands get more out of it.
- **Guard only helps when you slip.** A perfect block already takes nothing, and a good block takes
  half. Guard comes off whatever is left, so it softens mistakes and is worth nothing to a perfect
  player. This is exactly section 4's "levels make mistakes cheaper, never pointless".
- **Speed is the stat you can see.** The turn strip already exists, so a faster hero visibly gets more
  turns.
- **Health** needs no explaining.

Four numbers fit on one line of the party panel and can each be compared at a glance.

#### Shared by the party: Focus

- Focus stays one pool for the party (section 3): up to 8, starting at 2. (Changed in v0.16.0: each
  hero has their own, docs/plan/done/06.)
- Boons and gear change how much you start with and how you earn it. It is not a per-hero stat.

#### Deliberately not stats

These are game rules, so they are left alone:

- the timing windows themselves;
- stagger strength;
- the counter's damage;
- Focus costs.

Boons and gear may bend them in small, named ways (the Breaker boon already does). One exception may
be worth having: a rare charm that widens the good window a little, as an accessibility aid.

#### Each hero is a kit first, numbers second

- **The hero (striker):** fast, high Power, low Guard, presses.
- **Party member 2:** for example a heavy defender, high Guard and slow, whose kit is holds and
  counters.
- **Party member 3:** for example a ranged caster with low Health, whose kit is rhythm strings.

That matches section 3, where each hero leans on a different kind of press.

#### Enemies use the same four

Enemies get Health, Power (their blow damage), Guard and Speed, plus their stagger gauge.

- An armoured enemy has Guard 2. Your weak hits barely scratch it, so you break it with stagger
  instead.
- That gives each enemy a reason to be fought differently without adding a new rule.

#### Maybe: weak points

The party could have one element each: ember for the hero, and something for each of the others.
Some enemies take **double stagger** from one element. It makes "who attacks whom" a real choice once
there are three heroes. It only touches stagger, never damage, so it stays readable. Decide when
party member 2 is designed.

---

### 2. Equipment

#### Recommendation: yes, but only as lasting gear, and only two pieces each

- **Inside a run, boons are the gear.** Adding weapon drops too would be two systems doing one job,
  and a menu to manage between every fight.
- **Between runs, each hero has two pieces:**
  - **a weapon**, which raises Power and later Speed;
  - **a charm**, which raises Health and Guard.
- **Gear is forged at the home base,** never found by luck (section 4). The materials come from runs,
  failed runs included:
  - trophies from elites and bosses;
  - **embers**, a currency kept between runs.

  This is the reason to keep playing after a lost run.
- **Each forging step gives a small stat rise.** Every few steps also give a **technique**, which
  changes how a move plays rather than its numbers. For example:
  - the chain gets a fourth cut;
  - a counter strikes every enemy;
  - a held skill can be held one beat longer for more.

  Techniques are the "talents" of section 4, folded into gear so there is one system, not three.
- **Gear changes how the hero looks.** A new blade shape, glow and trim, as the plan already wants.

#### What this replaces

- **Levels:** none. A roguelike run doesn't level characters. Lasting growth comes from the forge.
- **Talent trees:** none. They become the forge's techniques.
- **Items in fights:** kept out for now. Health is managed between fights: rests, the shop's mending,
  Field Dressing. Items can come later as a boon or an event reward.

#### What carries between runs

| Kept | Lost when a run ends |
|---|---|
| Heroes unlocked, gear and its techniques, ultimates learned, embers, story seen | Health, gold, boons, the run's map |

---

### 3. The party of three, unlocked over time

- **Runs start with the hero alone.** Party member 2 joins after the first story milestone, and
  member 3 after the second. Once unlocked, a hero comes on every run. The party is chosen at the base
  only if more than three ever exist.
- **A fight with three heroes:**
  - the turn strip already handles any number of fighters;
  - the command menu opens by whichever hero is acting;
  - an enemy blow aims at one hero, and you guard or dodge for that hero;
  - a sweeping move is answered with one press for the party (section 3).
- **Each hero learns ultimates from the story or the forge.** Ultimates stay keyed QWER cutscenes.

---

### 4. A light story, as a reason to go on

Kept in small doses, Hades-style: a few lines at the base after a run, a recurring stranger met in
events, and one line from a boss. Nothing to read at length. Two ingredients:

1. **Why the runs happen:** a place the hero keeps setting out from, and something at the end of the
   road he keeps failing to reach.
2. **Why things unlock:** each unlock is a person or object brought back from a run.
   - Party members are met on the road first as **events**: you help, or fight beside, a stranger.
     After a certain number of meetings, or after a certain boss, they join at the base.
   - The forge is run by someone who also gives the story a voice.

A sketch only (the world and characters are the user's to decide):

> The hero's sword holds a living ember. Fiends pour up the cliff road from a wound in the world,
> and each run is a climb to close it. Each time he falls, the ember carries him back to the camp
> below, a little stronger. The people he saves on the way follow him back.

---

### 5. Random events

#### What the study of other games found

The study covered Slay the Spire, FTL, Darkest Dungeon, Hades, Inscryption, Griftlands, Cobalt Core,
Enter the Gungeon and Rogue Legacy.

- **The effect goes on the button,** never only in the story text. Monster Train players missed
  upgrades whose hint was in the prose.
- **No plain "leave".** Slay the Spire 2's events always ask for a real choice. Skipping is allowed,
  but it costs something small or gives something small.
- **Pay in more than health.** Use gold, max health, Focus, boons, a "burden", the map itself, or a
  fight. "Lose X health, get Y" over and over gets dull.
- **Options unlocked by what you own** (FTL's blue options):
  - an option appears only if you carry a certain boon or have a certain party member;
  - it is strong, but not always the best choice.
- **Luck only when chosen.** A forced gamble feels like a slot machine. Let the player choose the
  risk, or tilt the odds with what they own.
- **Skill trials pay in tiers.** Enter the Gungeon's shooting gallery pays more the more you hit, and
  acing it three times unlocks something for good. This is where our timed presses come in.
- **Recurring characters carry the story** in a few lines per meeting (Hades: Sisyphus, Eurydice).
  Each visit gives a small reward; over many runs they unlock a companion.
- **How often:** a "?" stop is usually an event (Slay the Spire about 85%), sometimes a fight, shop or
  treasure, with **a safeguard**: each time one kind doesn't come up, its chance rises. Each event
  appears once per run and has conditions (enough gold, enough health, the right area).

#### How events work here

- **A new "?" stop on the map,** two or three per run in the middle rows. Its icon is a sealed scroll,
  and the legend adds it. Odds of what it turns out to be: event 75%, fight 12%, treasure 8%, shop 5%,
  with the safeguard above.
- **An event screen in the same style as the reward screen:**
  - a small pixel picture of the scene;
  - two or three lines of text;
  - two to four choices, each with its effect written on it (gains in gold, costs in red);
  - an option that needs a boon or a party member shows the need in ember and is otherwise hidden.
- **Trials are played on the stage with the fight engine:**
  - you face an object or a stranger instead of a monster;
  - its "blows" are the presses;
  - the result tier (all clean, some misses, mostly missed) decides the reward.

  No new input is needed.
- **A new kind of boon: the burden.** A bad boon, such as "Rusted: start every fight with 1 less
  Focus". Some events give one as the price of something good. A rest can cleanse one instead of
  healing, and the shop can remove one for gold.

#### Proposed events (original, built on what this game has)

**Trials, played with the hands:**

1. **The Masked Duelist.** A swordsman bars the road and asks for an exchange.
   - **Accept:** block his five-blow string.
     - All perfect: you counter, he bows, and you get a rare boon.
     - Three or more perfect: a boon.
     - Fewer: you take the blows that land, and he leaves laughing.
   - **[Riposte]:** "Show him your counter first". He yields without a fight, and you get 40 gold.
   - **Refuse:** pay a 15-gold toll.

   He comes back on later runs, and his string gets longer each time. A good candidate for party
   member 2's story.
2. **The Bell Tower.** A cracked bell over the cliffs: ring it in time with its own echo, a
   six-press rhythm you hear before you play it.
   - All clean: +2 Focus at the start of every fight this run.
   - Most clean: heal 20.
   - Badly: the noise brings a Duskwing pack down on you (a fight).
   - **Or:** take the bell's bronze, and get 35 gold and the burden "Ringing Ears" (blocks of the next
     two fights are judged as good at best).
3. **The Cold Anvil.** Temper your blade: three hammer strokes, each timed as the hammer peaks.
   - Three clean: +1 Power for the run.
   - Two clean: +4 max health.
   - Fewer: the blade chips, and you get the burden "Notched" (−1 Power until a rest).
   - **Or:** sell the anvil's scrap for 30 gold.
4. **Rockslide.** Stones come down the cliff road: dodge four, each with its own sound and shadow.
   Each one you miss costs 6 health.
   - Get through cleanly and you find **a hidden path:** pick any stop in the next row, not only the
     linked ones.
   - **Or** go round: the next stop becomes a fight.

**Choices, with a price:**

5. **The Ember Shrine.** Feed the sword's ember.
   - Give 8 max health: a rare boon.
   - Give 40 gold: an ordinary boon.
   - **[Party member]** Let them pray: everyone heals 15.

   The ember says one line of the story each time.
6. **The Drowned Peddler** (near the sea). A waterlogged merchant sells cheap, cursed goods.
   - A rare boon for 25 gold, with a burden attached.
   - Or trade one of your boons for one of a higher tier, if you carry at least two.
7. **The Bookmaker.** A smiling man takes bets on you (it uses the tally shown after a fight).
   - "30 gold says you take no damage next fight": win 90.
   - "20 gold says you land ten clean presses": win 50.
   - **Or** buy a tip: he tells you what the next elite is, and what is under each "?" ahead.

   Skill, not luck: you bet on your own hands.
8. **The Nest.** Young fiends asleep in the rocks.
   - Smash it: a fight with a small pack, and extra gold.
   - Steal an egg: a boon that does nothing for two fights, then **hatches** into a rare one.
   - Creep past: take 5 damage from a waking one.
9. **The Old Sparring Master.** A retired fighter offers to show you one of this area's monsters'
   strings, slowed down, with the moment of each blow marked: a practice round with no damage.
   - **Study it:** blocks against that monster are judged a little more generously this run.
   - Pay 20 gold: study two.
   - Spar instead: heal to full, but start the next fight with no Focus.

   Of all the events, this one helps most with the thing the game is about: learning patterns.
10. **The Cartographer.** Pay 25 gold to turn one stop ahead into a rest, or into an elite. Or reveal
    every "?" on the map.
11. **The River Ford.** The river (drawn on the map) crosses the road.
    - Wade: lose 8 health.
    - Leap the stones: three timed presses. A miss costs 5 health.
    - **[Party member 2]** They hold the rope: cross safely, and everyone gets +2 max health.
12. **Hot Springs.** Bathe and heal 25, but the next fight starts with no Focus. Or bottle the water:
    the next rest heals double.
13. **Where You Fell.** This appears only on the row where your last run ended. Your old sword-mark
    is in the stone, and the boon you held longest last time is lying there.
    - Take it back: you get the boon, and lose 10 max health.
    - Leave it as a marker: from now on the forge pays 20 more embers for this run.

**The start of every run:** the ember offers one of three blessings:

- a small sure one;
- a big one with a burden;
- a swap of a random boon.

The offer is better if the last run reached the boss. This is also where the story speaks each run,
in one or two lines.

#### Party members met on the road

- Each of the two future party members has a short line of **recurring events:** three meetings,
  over different runs.
  - At the first, you help them in a fight: they fight beside you as a guest for that one fight.
  - At the second, they ask something of you.
  - At the third, they come back to the camp with you, unlocked for good.
- The Masked Duelist could be one of them, and the other could be found in the Nest or at the Ford.
  Who they are is the user's to decide.

#### Suggested order to build

1. The "?" stop, its odds and safeguard, the event screen, the burden.
2. Four events to prove it out:
   - one trial on the fight engine (the Masked Duelist or the Cold Anvil);
   - the Ember Shrine;
   - the Bookmaker;
   - Hot Springs.
3. The rest of the events. The party member lines wait until party member 2 is designed.

---

## Appendix: 03-stats-v2.md (folded in 2026-12-11)

## Stats v2: scaling numbers, magic, speed-costed moves, weapon/armor/charm · proposal (2026-12-04)

**Updated by `04-crits-items-crafting-town.md`:** Technique is replaced by CRIT and CDMG, moves scale
on STR and MAG (hybrids too), gear is only crafted (never found whole, apart from rare relics), and
there are five rarities. Where the two files differ, 04 wins.

This replaces sections 1 and 2 of `02-stats-gear-party-events.md`. The rest of that file (the
party, the story, the events) still stands. Nothing here is built yet.

The user: "I'd like the numbers for damage to scale a bit, so i dont wanna keep it at 0-4. can we
design a better system? eventually, id like to add magic, too! ... i do like the idea of just going
into runs with a weapon, armor, and a charm. each having its own special effect, maybe rarities? ...
i like speed affecting it like FFX dynamic turn order, where even certain moves have a speed attached
to them and if you click them, you can see how your turn order will changed. a heavy, strong move will
cost more "speed" than a, well, fast slash which could even have a side effect of speeding you up."

---

### 1. Scale: hundreds, growing to thousands

Health is in the hundreds, and hits do tens to hundreds. Numbers roughly double from one area to the
next, so growth is felt. The model in section 8 keeps fights as long as they are today: about three
clean chains for a Tusker.

### 2. Seven stats

| Stat | What it does | Hero at the start |
|---|---|---|
| **HP** | Health | 520 |
| **STR** (Strength) | Physical damage: the sword, the chain, counters | 30 |
| **MAG** (Magic) | Spell damage and healing | 14 |
| **DEF** (Defense) | Cuts physical damage taken | 20 |
| **RES** (Resistance) | Cuts magic damage taken | 12 |
| **SPD** (Speed) | How often you act (section 4) | 24 |
| **TEC** (Technique) | How much good timing pays (below) | 10 |

- **No luck stats** (no crit chance, evasion or accuracy). The clean press is the crit, and the
  perfect block is the evasion. Nothing is left to dice.
- **TEC is this game's own stat.** It raises what your hands earn:
  - the clean-press multiplier (×1.5 plus TEC ÷ 100, so ×1.6 at the start and ×1.8 later);
  - counter damage;
  - the stagger from clean presses.

  It is worth nothing to a player who never presses cleanly, and a lot to one who does.
- Each hero has their own spread. The hero is high in STR and SPD and low in MAG and RES. A future
  mage is the reverse.

### 3. Damage

```
physical blow = power x STR x 3 x 100 / (100 + target DEF) x timing x element x broken
magic blow    = power x MAG x 3 x 100 / (100 + target RES) x timing x element x broken
```

- **power:** set by the move, per blow. The chain's cuts are 1.0, 1.0 and 1.6; a big skill blow might
  be 2.5. It replaces today's fixed damage numbers.
- **DEF and RES never make you immune.** 100 DEF halves physical damage, and 300 takes it to a
  quarter. Every point helps less than the one before, so no build breaks the game.
- **timing:** clean ×(1.5 + TEC÷100), good ×1, miss ×0.5 (as today, plus TEC).
- **element:** ×1.5 against a weakness, ×0.5 against a resistance, ×1 otherwise. A weakness also
  fills stagger twice as fast.
- **broken:** ×1.5 while the enemy is broken (as today).
- **Your blocks:** a perfect block takes 0, a good block half, a miss all of it. DEF or RES applies
  first. Brace halves it again.
- No random spread: the same press against the same enemy always deals the same number, so you can
  learn the game by its numbers.

### 4. Speed and turn order (FFX style)

The engine already works this way. Each fighter's next turn comes after `100 ÷ SPD × the move's
delay`, and the turn strip already shows where your next turn would fall as you choose. What's new is
making it a visible part of every choice.

- **Every move has a speed class**, shown on its menu row as a small hourglass with 1 to 5 grains:

| Class | Delay | Example |
|---|---|---|
| **Swift** | ×0.6 | Quick Slash: a light cut that can haste you |
| **Quick** | ×0.8 | Brace |
| **Normal** | ×1.0 | The three-cut chain |
| **Heavy** | ×1.4 | Rising Ember |
| **Crushing** | ×1.8 | Heartfire, a heavy cleave |

- **When you highlight a move,** the turn strip shows it:
  - a ghost of your portrait slides to where your next turn would land;
  - enemies who would now act before you flash;
  - the hourglass on the row shows the cost.

  You read the cost of a move before you commit.
- **Turn effects:**
  - **Haste** (your delays ×0.7 for a few turns);
  - **Slow** (×1.4);
  - **Delay strike** (pushes the target's next turn back).
- **The timing decides how strong the effect is.** A clean Quick Slash gives 2 turns of Haste, a good
  one 1, a miss none. A clean Delay strike pushes further. Speed is in your hands too.
- **Enemies have speed classes,** and the strip shows them. The Duskwing is quick. The golem's smash is
  crushing, so it acts rarely, and you see its next big turn coming a long way off.

### 5. Magic

- Spells use MAG against RES, and elements (proposed: Fire, Frost, Storm, Light, plus non-elemental).
  Enemies have weaknesses and resistances, learned by trying (shown as "?" until found, as in
  Octopath).
- **Spells cost Focus,** like skills. One shared pool keeps timing at the heart: clean play pays for
  magic too. No separate MP.
- **Spells are cast with a short QWER sequence** (2 to 4 keys, a beat apart), like the keyed ultimate
  you approved ("legend of dragoon style"). Every key in time gives full power; a slip weakens the
  spell. That makes magic its own kind of input, different from the sword's presses.
- **The hero's ember moves are physical and fire.** They use STR but carry the Fire element, so they
  get double stagger against enemies weak to fire. Party member 2 or 3 would be the true mage.

### 6. Weapon, armor, charm

**You go into a run with three pieces:** a weapon, an armor and a charm, chosen at the camp from what
you own.

- **Weapon:** STR or MAG, sometimes TEC or SPD, and a special effect on attacks.
- **Armor:** HP, DEF and RES, and a special effect on defence.
- **Charm:** SPD, TEC or Focus, and a special effect on tempo, Focus or the run.

**Rarity, shown by colour and gem count** (the colours are the interface's own):

| Rarity | Gems | Stats | Special |
|---|---|---|---|
| Common | 1, cream | small | none, or a small one |
| Rare | 2, ember | medium | one effect |
| Epic | 3, gold | large | one strong effect |
| Legendary | 4, white-hot | large | a unique effect that changes how you play |

**Where gear comes from, and why you keep playing:**

- **During a run** you find gear: elites, the boss, treasure and events. You can put it on at once.
- **When the run ends, you keep what you found.** All of it if you beat the boss, one piece of your
  choice if you fell.
- **At the camp's forge,** spare pieces break down into embers. Embers temper a piece from +1 to +5
  (more stats each step), so a favourite common sword can stay useful.

**Examples of special effects:**

- **Weapons:**
  - **Ashen Blade** (rare): clean presses scorch, and the enemy takes 5% of the damage again on its
    turn.
  - **Twinfang** (epic): the chain gains a fourth cut.
  - **Heartwood Staff** (rare): spells in time restore 1 Focus.
  - **Last Light** (legendary): Last Ember can be cast twice per fight.
- **Armor:**
  - **Bastion Coat** (rare): perfect blocks restore 2% HP.
  - **Mirror Mail** (epic): a counter also reflects the blow's damage.
  - **Windrunner Leathers** (rare): dodges in time give Haste for 1 turn.
- **Charms:**
  - **Hourglass Charm** (rare): Swift moves cost ×0.5 instead of ×0.6.
  - **Ember Locket** (epic): start every fight with 4 Focus.
  - **Tuning Fork** (rare): TEC +12.
  - **Gambler's Die** (legendary): turns can't be previewed, but every clean press gives +1 Focus.

### 7. Boons in the new numbers

Boons stay as the run's own upgrades, retuned to the new scale:

- Whetstone: STR +4.
- Iron Lungs: HP +80, and heal 80.
- Steady Stance: a good block lets through a quarter, not half.

Some become speed boons, such as "Swift moves give Haste on a good press too".

### 8. The model: today against the proposal

Example stats: the hero as in section 2, and Tusker HP 1500, STR 36, DEF 15.

| Point in a run | Hero | A Tusker takes | It hits you for |
|---|---|---|---|
| **Today** | 60 HP | 2.8 clean chains | gore 15% of HP |
| **Run start** (common gear) | 580 HP, STR 36, TEC 10 | cut 94, clean 150; **2.8** clean chains | gore 86 (15%), charge 120 (21%) |
| **Late in area 1** (rare weapon, 3 boons) | 700 HP, STR 52, TEC 20 | cut 136, clean 231; **1.8** chains | gore 82 (12%) |
| **Area 2** (epic gear, 6 boons; enemies ×1.7) | 860 HP, STR 74, TEC 30 | cut 176, clean 317; **2.2** chains | gore 129 (15%) |

- The elite golem: 8.6 clean chains at the start (today about 7). It smashes for 28% of your HP.
- The Duskwing: 1.2 chains, and it hits for 10%.
- (Script: `node statmodel.js` in the session scratchpad. It goes into `tools/` when this is built.)

### 9. Questions for the user

1. **Seven stats** (HP, STR, MAG, DEF, RES, SPD, TEC): right, or too many?
2. **Magic cast by short QWER sequences** and paid with Focus: does that fit what you imagine?
3. **Gear kept after a run:** everything found on a win, one piece on a loss. Too generous, or too
   harsh?
4. **Four rarities** (common, rare, epic, legendary): yes?

### 10. Building it, once approved

1. **Stats and the formula in the engine:**
   - each kit gets the seven stats;
   - moves get `power` instead of `dmg`;
   - enemies get stats;
   - the bot fights confirm that fight lengths match the model.
2. **Speed classes** on every move, the hourglass on the menu, the turn strip's preview, Haste, Slow
   and Delay strike, and a Quick Slash skill.
3. **Gear:** data for the three slots, rarity, effects as fight rules; a loadout screen at the start
   of a run; gear found in runs. The forge comes later, with the camp.
4. **Magic:** waits for the first mage party member.
