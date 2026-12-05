# Crits, ability formulas, spells, items, crafting and the hub town · design (2026-12-04)

This builds on `03-stats-v2.md`. Where the two differ, this file wins. The engine parts are not
built yet. The turn-order preview is built (v0.7.4, see `docs/playtest/v0.7.4.md`).

**Built in v0.8.0:** sections 1 to 3 and the speed classes (steps 1 and 2 of section 10). The numbers
that changed in the building are listed at the end of `docs/playtest/v0.8.0.md`; `node tools/check.js`
prints the current ones.

**Built in v0.8.1:** section 6 (drops, the pack, what comes home), without blueprints, relics and the
Courier. A fall keeps the embers and one item until the user says otherwise (question 1).

**Built in v0.9.0:** sections 7 and 8 as a menu (step 4 of section 10): crafting from blueprints,
tempering, breaking down, the Gate, the Forge, the Storehouse and the Yard, with blueprints and relics
dropping as in section 6. Not built: trading up, the Courier, the other buildings and their keepers
(the smith makes armor and charms until they exist), gear that changes how the hero looks. The pieces
are in `js/gear.js`; `docs/playtest/v0.9.0.md` lists what was chosen without asking.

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
