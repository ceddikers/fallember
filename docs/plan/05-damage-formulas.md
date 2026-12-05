# 05 · Damage and armor formulas

Written 2026-12-04, after the user asked: "can we research damage formulas because we need to consider
armor or maybe add an armor formula? like look at Pokemon or other turn based games like FF's damage
formulas to apply accurate scale".

**Built in v0.8.3** (the user's answer: "id like a random spread and build it"): the area constant,
Plate on the Sparring Golem, and a spread of 6% each way, which replaces section 5.4. The questions in
section 7 are still open.

**v0.8.4:** the user approved Plate and asked for it to be introduced after the mage is made ("plate is
good, and it should be something introduced later, after the mage gets made"). No enemy has it now; the
rule stays in the engine.

The rest is as written before the build. The numbers come from
`tools/formulas.js` (`node tools/formulas.js`), which runs every formula below on the game's own
fighters.

---

## 1. The short answer

- **The game already has an armor formula.** DEF cuts physical damage and RES cuts magic, each by
  `100 / (100 + DEF)`. Gear will add to DEF and RES.
- **That shape is the right one to keep.** It is the one used by World of Warcraft, Honkai: Star Rail and
  most action RPGs, and at the game's numbers it is within a few percent of Final Fantasy X's curve.
- **It has one real fault: it does not scale.** The 100 is fixed. Once stats double from area to area,
  the same formula makes every fight longer and every enemy blow weaker. The games that use this shape
  all raise the constant with level. So should this one, with the area.
- **A second kind of armor is worth adding: Plate.** A flat amount off every physical blow, on a few
  enemies and on heavy gear. It makes heavy blows, clean presses and Break matter against armored
  enemies, which DEF alone cannot do.

---

## 2. What the game does today (v0.8.0)

```
blow = (STR × str% × 100/(100 + DEF)  +  MAG × mag% × 100/(100 + RES)) × 3
       × timing (clean 1.5, good 1, miss 0.5) × crit × element × broken (1.5)
```

- DEF 20 lets 83% of a blow through, DEF 40 lets 71%, DEF 100 lets 50%.
- Each point of DEF is worth the same: 1% more effective health. DEF 20 is ×1.2 health, DEF 60 is ×1.6.
- It never reaches zero and never needs a floor.

---

## 3. What other games do

There are four families.

| Family | Games | Formula (the core of it) | What defence does |
|---|---|---|---|
| **Subtract** | Dragon Quest, Bravely Default, Octopath Traveler, Paper Mario | `Attack − Defence/2` (Paper Mario: `Attack − Defence`, in single digits) | Takes a fixed amount off every hit |
| **Ratio** | Pokémon, Persona 5 | Pokémon: `(2×Level/5 + 2) × Power × Attack/Defence / 50 + 2` | Divides; double the defence, half the damage |
| **Curve** | World of Warcraft, Honkai: Star Rail, most action RPGs, hyuugame | Star Rail: `1 − DEF/(DEF + 200 + 10×level)` | A percentage that rises ever more slowly |
| **Own curve** | Final Fantasy VII and X | FFX: `(STR³/32 + 32)`, then a defence curve from 100% at 0 to 3% at 255 | A percentage; stats are capped at 255 |

Notes on each:

- **Dragon Quest and Octopath.** Easy to read and to do in your head. Its fault is the edges: enough
  defence takes a hit to zero, and a little too little makes it huge. Dragon Quest adds a rule for
  tiny damage because of this.
- **Paper Mario** is the closest game in kind (timed presses). Its numbers are tiny, so 1 point of
  defence is a big deal, and it is why a jump that hits twice is poor against a defended enemy and a
  hammer is good. That effect is worth having here (section 6). *(From my memory; the pages I read
  confirmed only that a Superguard takes no damage.)*
- **Pokémon.** Damage follows Attack divided by Defence, so only the proportion matters. Growth comes
  from the level term in front. Without that term it does not grow at all (section 4).
- **Final Fantasy X** reaches 9,999 from stats of 255 by cubing Strength: STR 30 gives a base of 876,
  STR 60 gives 6,782. Its defence curve is close to hyuugame's at low numbers: DEF 20 lets 87%
  through (hyuugame 83%), DEF 60 lets 63% (hyuugame 63%), DEF 100 lets 43% (hyuugame 50%).
  *(Worked out from the published formula.)*
- **Final Fantasy VII** is said to take `Defence/512` off as a share. *(From my memory; the page I read
  gave the attack side only.)*
- **Honkai: Star Rail and World of Warcraft** both add the attacker's level to the constant. That is
  the fix for scale: armor is worth less against stronger attackers.
- **Random spread:** Pokémon 85 to 100%, Final Fantasy VII about 94 to 100%, Octopath 98 to 102%.
- **Clair Obscur: Expedition 33** has no published formula. Players report that Defense is weak next
  to plain health.

---

## 4. The same fights under each formula

Each formula was set so that today's fights come out as they are today (a cut of 78 on a Tusker, a gore
of 80 on the hero). Then three tests.

### Test 1: every stat doubles from one area to the next

Clean chains to fell that area's Tusker, and the share of the hero's health its gore takes.

| Formula | Area 1 | Area 2 | Area 3 | Area 4 |
|---|---|---|---|---|
| **Today:** fixed `100/(100 + DEF)` | 2.8, 15% | 3.2, 13% | 4.0, 10% | **5.4, 7%** |
| Curve whose constant doubles with the area | 2.8, 15% | 2.8, 15% | 2.8, 15% | 2.8, 15% |
| Curve measured against the attacker's STR | 2.8, 15% | 2.8, 15% | 2.8, 15% | 2.8, 15% |
| Pokémon, with its level term | 2.8, 15% | 2.8, 15% | 2.8, 15% | 2.8, 15% |
| Pokémon's ratio alone | 2.8, 15% | 5.7, 8% | 11.4, 4% | 22.7, 2% |
| Subtract, `Attack − Defence/2` | 2.8, 15% | 2.8, 15% | 2.8, 15% | 2.8, 15% |
| Final Fantasy VII, `(512 − DEF)/512` | 2.8, 15% | 2.9, 15% | 3.1, 14% | 3.6, 11% |

**Today's formula drifts.** By area 4 fights take twice as many chains and enemy blows do half as
much. Any formula with a fixed constant in it does this.

### Test 2: what a point of defence is worth

The Tusker's gore (80 today) against a hero with less or more DEF than his 20.

| Formula | DEF 0 | DEF 10 | DEF 20 | DEF 40 | DEF 80 | DEF 160 |
|---|---|---|---|---|---|---|
| **Curve** (today, or with a growing constant) | 96 | 87 | 80 | 69 | 53 | 37 |
| Pokémon ratio | 1600 | 160 | 80 | 40 | 20 | 10 |
| Subtract | 116 | 98 | 80 | 44 | **0** | **0** |
| Final Fantasy VII | 83 | 82 | 80 | 77 | 70 | 57 |

- **Subtract** reaches zero at four times the starting DEF. In a game where a perfect block already
  takes nothing, armor that also takes nothing removes the fight.
- **The ratio** swings hardest: a piece of gear that doubles DEF halves everything.
- **The curve** is the gentlest. Doubling DEF from 20 to 40 takes 14% off. Gear stays a help, and the
  presses stay the main thing.

### Test 3: the hero and the area out of step

A hero with area 1 gear in area 2, and a hero with area 2 gear back in area 1.

| Formula | Under-geared | Over-geared |
|---|---|---|
| Curve, fixed (today) | 6.4 chains, gore 31% | 1.4 chains, gore 7% |
| Curve, constant doubles with the area | 5.7 chains, gore 34% | 1.4 chains, gore 7% |
| Pokémon, with its level term | 5.7 chains, gore 62% | 1.4 chains, gore 4% |
| Subtract | 8.5 chains, gore 38% | 1.2 chains, gore 4% |

The curve is the most forgiving in both directions. A player who goes in under-geared has a hard fight
that good presses can still win. Under the ratio, one gore takes 62%.

---

## 5. What I recommend

### 5.1 Keep the curve for DEF and RES

It is forgiving, it never reaches zero, and each point is worth a steady amount, so gear is easy to
price: **+10 DEF takes about 8% off every physical blow for the starting hero.**

### 5.2 Make the constant grow with the area

```
share that gets through = K / (K + DEF)        K = 100 in the first area, then × the area's scale
```

- If area 2's enemies are ×2, then K is 200 there, for both sides.
- In the first area nothing changes: every number in the game today stays as it is.
- What it means in play: armor from an earlier area is worth less against stronger monsters. DEF 20 is
  17% off in area 1 and 9% off in area 2.
- The stats panel can show the share for the area you are in ("DEF 20 · takes 17% less").

I looked at measuring defence against the attacker's own STR instead, which needs no constant per area.
It gives nearly the same numbers, but it makes hybrid blows weaker for a hero with little MAG, so every
skill would need retuning. The area constant is simpler.

### 5.3 Add Plate: a flat amount off every physical blow

`Plate 30` takes 30 off the physical part of each blow, after timing and crits. Magic ignores it.
At least 1 always gets through.

On the Sparring Golem, with clean presses:

| Move | No Plate | Plate 15 | Plate 30 | Plate 30, good presses |
|---|---|---|---|---|
| Three cuts | 346 | 301 (−13%) | 256 (−26%) | 141 (−39%) |
| Quick Slash | 77 | 62 (−19%) | 47 (−39%) | 21 (−59%) |
| Rising Ember | 372 | 342 (−8%) | 312 (−16%) | 187 (−24%) |
| Heartfire | 419 | 404 (−4%) | 389 (−7%) | 249 (−11%) |
| Last Ember | 727 | 652 (−10%) | 577 (−21%) | 333 (−31%) |

What it adds that DEF cannot:

- **Heavy blows beat quick ones.** Heartfire loses 7%, Quick Slash loses 39%. Against an armored
  enemy the slow, costly move is the right one.
- **Clean presses matter more.** A good press loses a larger share than a clean one.
- **Break gets a second reward.** A broken enemy loses its Plate until it recovers.
- **Magic gets a job.** A mage goes through Plate, which gives the second or third party member a
  clear role.

Rules I would set:

- Only some enemies have it (the golem, shelled and armored things). Most have none.
- It is written as a share of that area's ordinary blow, so it scales with the area like everything
  else. About a third of a plain cut is a good start: 30 in area 1.
- The enemy's slab shows it as a small plate mark with the number, and the move card's "clean N"
  already takes it into account.

**On the hero, later, from heavy gear.** A small Plate helps most against many light blows:

| Enemy move | No Plate | Plate 6 | Plate 12 |
|---|---|---|---|
| Tusker gore | 80 | 74 (−7%) | 68 (−15%) |
| Tusker rear | 112 | 106 (−5%) | 100 (−11%) |
| Duskwing flurry (3 blows) | 112 | 94 (−16%) | 76 (−32%) |
| Golem barrage (3 blows) | 185 | 167 (−10%) | 149 (−19%) |

That gives armor pieces two flavours: light (DEF, RES, SPD) and heavy (DEF and Plate, slower).

### 5.4 No random spread (overruled: the user asked for one, and v0.8.3 has 6% each way)

Every game above adds one. Here the press is the spread: clean, good or miss already moves a blow from
×0.5 to ×1.5, and crits sit on top. A fixed number also keeps the move card honest: "clean 117" is
what lands.

### 5.5 The scale to hold to

The two proportions that make fights feel as they do, to keep the same in every area:

- an ordinary enemy falls in **about 3 clean chains**;
- an ordinary enemy blow takes **15 to 20%** of the hero's health.

If the area's scale multiplies enemy HP, STR, DEF and RES, the constant K, and Plate together, both hold
(test 1). Gear and boons then decide whether the player is ahead of the area or behind it.

---

## 6. What building it would change

A small build (v0.8.3):

1. `K` becomes a number the fight carries (100 for every fight today), in place of the 100 written
   into `fightRaw`. No number in the game changes.
2. `plate` on a kit, taken off in `fightResolve`, gone while broken; a mark on the enemy's slab; the
   move card's forecast uses it.
3. The Sparring Golem gets Plate. Its health would come down so the fight stays about as long as it is
   (it takes 6.9 clean chains today).
4. `tools/check.js` prints Plate beside each enemy's numbers.

## 7. Questions for the user

1. Plate on some enemies: yes or no? And is "Plate" the name? ("Armor" would be confused with the gear
   slot.)
2. Should magic ignore Plate (my suggestion), or should there be a magic twin of it?
3. Plate on heavy hero gear later, or keep hero armor to DEF and RES only?

---

## Sources

- Pokémon: https://bulbapedia.bulbagarden.net/wiki/Damage and
  https://www.smogon.com/dp/articles/damage_formula
- Final Fantasy and Dragon Quest compared:
  https://www.gamedeveloper.com/design/number-punchers-how-i-final-fantasy-i-and-i-dragon-quest-i-handle-combat-math
- Final Fantasy X and others, formulas listed: https://lively-kernel.org/lively4/gs/damage-formula.md
- Final Fantasy VII: https://ff7-mods.github.io/ff7-flat-wiki/FF7/Battle/Damage_Calculation
- Armor curves: https://predecessor.wiki.gg/wiki/Armor and
  https://maxroll.gg/d3/resources/damage-reduction-explained
- Formula shapes discussed by developers: https://rpgmaker.net/forums/topics/19829
- Honkai: Star Rail: https://prydwen.gg/star-rail/guides/damage-formula
- Octopath Traveler:
  https://reddit.birdcat.cafe/r/octopathtraveler/comments/126xuv5/damage_calculation_guide
- Paper Mario's Superguard: https://www.mariowiki.com/Superguard
- Expedition 33: https://gamerblurb.com/articles/is-defense-worth-it-in-clair-obscur-expedition-33
