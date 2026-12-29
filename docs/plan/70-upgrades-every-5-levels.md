# 70 · Upgrades every 5 levels (2026-12-22)

**All ten levels are built: 100 upgrades, 5 to 30 on 2026-12-23 and 35 to 50 on 2026-12-28, with the level cap at 50.** The user on December 28:
"I also want to increase the level cap to 50". 35 and 40 were written here before and are in as written, with the small changes noted under the tables.
45 and 50 are Claude's and the user hasn't seen them yet. What changed while building is in docs/changelog.md. The words in the game are in js/upgrades.js.

The user, on the idea of picking 1 of 2 permanent upgrades every 5 levels: "4 sounds amazing, can you develop a plan
that gives really good variations that arent already in the boons for every char at 5, 10, 15, 20, 25, 30, etc. up to level cap
which we havent decided yet".

## How it works

- At levels 5, 10, 15 and so on, after the bonus wheel and any new skill, two cards come up. You pick one. It is yours for good, in every run.
- Each fighter has two styles, one on each side. You can stick to one style or mix them.
- You can change your picks for free in town, but not during a run. That way nobody is stuck with a pick they don't like.
- Anyone already past level 5 gets all the picks they missed, the next time they are in town. So does anyone who joins late.
- Boons last one run. These last forever. So they change how a move or a gauge works, and few of them are just "more damage".

## The level cap

It is **50** since 2026-12-28, which gives everyone 10 upgrades. Before that it was 30.

- **What's built for what.** Area 6's last two acts and the Arena's last tournament are still made for level 30 (`LV_ROAD` in js/levels.js), and nothing asks for more.
  31 to 50 is for whoever keeps playing.
- **Getting there.** Levels 1 to 30 cost what they always did. From 30 on every level costs the same as 30 did, 4,469 XP (`LV_LATE` is 0; it was 271 more each time at first, which took too long). Area 6 and the
  Arena's last tournament pay in full however high you are. Everything before them pays little. Counted from the areas' own maps at level 30, a whole run of area 6 pays about 11,100
  and the last tournament 5,600. So 30 to 50 (89,380 XP) is about 8 runs of area 6, or 16 last tournaments, or 11 of both by turns. A tournament is a bit more than a level.
- **It stays a fight.** In area 6 and the Arena enemies get 2% more health and 1.2% more strength for each level past 30 (`LV_CATCH`), which is less than what the party gains.
  Measured with bots and every upgrade picked: with 50 instead of 30, area 6's last act takes about 15% less time and leaves the party with 88% of its health instead of 80%. Without the extra it was about
  a third less time. The last tournament's last round went from about 330 seconds to 280, with about the same health lost. With the Arena's old rule carried on past 30 it was harder at 50 than at 30.

## What each level is for

| Level | Kind of upgrade |
|---|---|
| 5 | How you build up your gauge or start your turns |
| 10 | A skill you already use |
| 15 | Staying alive |
| 20 | Your ultimate |
| 25 | A bigger change to your main skills |
| 30 | Helping the team |
| 35 | Breaking a rule |
| 40 | A big one |
| 45 | A new trick |
| 50 | The last and biggest one |

## The upgrades

### Ash

| Level | Fire | Blocks and counters |
|---|---|---|
| 5 | **Stacked Fire**: Burn on enemies can stack to 5 instead of 3. | **Hot Blocks**: Clean blocks give Ash a whole ember of Heat instead of half. |
| 10 | **Hot Wheel**: Cinder Wheel also Burns every enemy if no press is missed. | **Quick Start**: After Quick Slash, the next other skill Ash uses costs 1 less Focus. |
| 15 | **Warm Inside**: At full Heat, Ash heals 4% of his max HP at the start of each turn. | **Over Here!**: When Ash Braces, enemies attack him until his next turn. Attacks that hit everyone, and a few special ones, ignore this. |
| 20 | **Leave It Burning**: Ash's ultimate puts the most Burn on every enemy. | **Everything He Has**: Ash's ultimate uses up his Heat. It deals 12% more damage for each ember. |
| 25 | **Set It Off**: When Heartfire lands, it uses up all Burn on the enemy and deals double that Burn's damage at once. | **Last Block**: Ash counters when he blocks the last hit of an attack clean, even if he missed the hits before it. |
| 30 | **Keep Warm**: Ash starts each fight with 4 embers of Heat. While his Heat is full, the whole party deals 15% more damage. | **On My Way**: Once per fight, when an ally drops below 30% HP, Ash takes the next turn. |
| 35 | **Still Hot**: Ash keeps half of his Heat for the next fight. | **Break Through**: When Ash breaks an enemy, his next skill costs no Focus. |
| 40 | **White Hot**: At full Heat, Heartfire costs no Focus. It uses up all his Heat instead. | **Big Counter**: Ash's counters always crit and delay the enemy's next turn. |
| 45 | **More Fuel**: Each time Burn damages an enemy, Ash gains 1 ember of Heat. | **Behind Me**: While an ally is below 30% HP, enemies target Ash instead and deal half damage to him. Group attacks and some special moves ignore this. |
| 50 | **Can't Put It Out**: When Ash's Heat fills up, it stays full for his next 3 turns, even if he spends it or gets hit. | **On Three**: When Ash counters an enemy, everyone else on the field counters it too. |

### Sophie

| Level | Echoes | Support |
|---|---|---|
| 5 | **Bolt Echo**: When every Wisp Bolt is clean, Sophie also gets an Echo of the last element she used. | **Popping Ward**: When one of her wards breaks, the attacker takes half of what it blocked. |
| 10 | **Fifth Echo**: Sophie can hold 5 Echoes instead of 4. | **Kind Water**: Tidemend also cures 1 bad effect if no key is missed. |
| 15 | **Echo Step**: When Sophie dodges an attack in time, she gets an Echo of the last element she used. | **Safe Inside**: While Sophie has a ward, her spells deal 15% more damage. |
| 20 | **Leftovers**: After Spiral Weave, Sophie gets 2 of her Echoes back. | **Wide Weave**: Spiral Weave also hits every other enemy for half damage. |
| 25 | **Free Echo**: The first 2 Echoes Sophie uses in each fight aren't used up. | **Sore Spot**: If no key is missed, Sophie's spells also fill 10% of the enemy's stagger bar, or 20% if it is weak to that element. |
| 30 | **Pass It On**: When Sophie uses an Echo, the next ally to attack deals 25% more damage. | **Wind for All**: Tailwind gives Haste to the whole party. |
| 35 | **Four Colors**: After Sophie casts 4 different elements in a fight, her spells cost 1 less Focus until it ends. | **Same Again**: Casting the same element twice in a row deals 40% more damage the second time. |
| 40 | **Full Notebook**: While Sophie holds 4 or more Echoes, her spells cost no Focus. | **Double Cast**: Once per fight, Sophie can cast 2 spells in one turn. |
| 45 | **Any Echo Will Do**: Sophie's spells can use any Echo, not only the one they ask for. | **Stays Up**: Sophie's wards last until they break. |
| 50 | **All at Once**: When Sophie uses an Echo, each of her other Echoes also hits an enemy. She keeps those. | **While I'm Here**: Once per turn, Sophie can cast a spell on an ally without ending her turn. |

### Simon

| Level | Marks | Speed and the mask |
|---|---|---|
| 5 | **Sixth Mark**: Enemies can hold 6 Marks instead of 5. His mask still comes off at 5. | **Fast Hands**: Skills that cost 1 Focus are free for Simon. |
| 10 | **Deep Cut**: Rend's bleed lasts 2 turns longer. | **Quick Exit**: After a move that uses up Marks, Simon's next turn comes sooner. |
| 15 | **Worn Down**: Enemies deal 5% less damage for each Mark on them. | **Second Mask**: Once per fight, when an attack would knock Simon out, his mask breaks instead. He stays at 1 HP and becomes Unmasked. |
| 20 | **Curtain for All**: Last Curtain also hits every other enemy that has a Mark, for half damage. | **Back on Stage**: After Last Curtain, Simon takes another turn right away. |
| 25 | **Spread the Marks**: When Simon's attack puts Marks on an enemy, every other enemy gets 1 Mark too. | **Mask Off**: While Simon is Unmasked, moves that use up Marks cost no Focus. |
| 30 | **Shared Target**: Allies deal 3% more damage to an enemy for each Mark on it. | **Cut In**: When an ally breaks an enemy, Simon leaps in and stabs it for free. This adds 1 golden Mark. |
| 35 | **Gold First**: The first Mark Simon puts on each enemy is golden. | **Perfect Timing**: A finisher with every press in the gold zone gives back its Focus. |
| 40 | **Double Finish**: A finisher used on 5 or more Marks hits twice. | **Both Faces**: Simon can add Marks while he is Unmasked. |
| 45 | **Weak Points**: Each Mark a finisher spends also fills 5% of the enemy's stagger bar. | **Big Reveal**: When Simon takes his mask off, he acts again immediately. |
| 50 | **Gold Lasts**: Finishers don't use up golden Marks. They turn into normal Marks instead. | **Twice as Fast**: While he's Unmasked, Simon's turns come twice as often. |

### Tess

| Level | Big shots | Hunting and Lore |
|---|---|---|
| 5 | **Steady Now**: When Tess Braces, she gets 2 Steady. | **Good Eye**: Study costs no Focus and delays the enemy's next turn. |
| 10 | **Line Them Up**: Heartseeker also hits another enemy for half damage. | **Know Your Prey**: Tess deals 20% more damage to Studied enemies. |
| 15 | **Shoot Back**: When Tess dodges an attack in time, she shoots the attacker for half of Loose's damage. | **Stay Low**: While an ally is standing, enemies attack Tess half as often. |
| 20 | **Crater**: Falling Star fills half of the enemy's stagger bar. A boss's fills by a quarter. | **Star Shower**: Falling Star also hits every other enemy for half damage. |
| 25 | **Hold It**: When Tess shoots at full Steady, she only loses half of it. | **Old Tricks**: Tess's Lore skills cost 1 less Focus. |
| 30 | **Open Target**: After Tess lands a critical hit, the next ally to attack that enemy lands critical hits too. | **Cover Fire**: After an ally attacks a Studied enemy, Tess follows up with an arrow, even from the bench. While she is on the field, Studied enemies deal half damage to allies below half HP. |
| 35 | **Six Steady**: Tess can hold 6 Steady instead of 4. | **Extra Pocket**: Tess can equip 1 more skill. |
| 40 | **Nothing in the Way**: A shot at full Steady ignores all of the enemy's DEF and Plate. | **Twice Learned**: The first Lore skill Tess uses in each fight happens twice. |
| 45 | **Open Season**: Shots at a broken enemy don't use up Tess's Steady. | **Better Than Theirs**: Tess's Lore skills always land critical hits. |
| 50 | **Already Aimed**: When Tess fills her Steady, she acts again immediately. This can't happen twice in a row. | **Every Weak Spot**: Studied enemies are weak to every element. |

### Celestia

| Level | Healing | Fighting with light |
|---|---|---|
| 5 | **Save Your Breath**: Songs that cost Resonance cost 1 less. | **Bright Notes**: Each Resonance also makes Celestia's attacks deal 10% more damage. |
| 10 | **Emergency Song**: Mending Light costs no Resonance on an ally below 30% HP. | **Too Bright**: If every note is clean, Dazzle also Blinds every enemy for 1 turn. |
| 15 | **Lantern Shield**: When Celestia blocks clean, the ally with the least HP gets a ward worth 10% of their max HP. | **Not Done Yet**: Once per fight, when an attack would knock Celestia out, she uses up all her Resonance and stays at 1 HP. Needs at least 1. |
| 20 | **Long Morning**: Daybreak also gives everyone Regen and Protect for 2 turns. | **Bright Noon**: Daybreak deals massive damage instead of medium, but no longer brings back fallen allies. |
| 25 | **Shared Blessing**: Lantern's Blessing goes on 2 allies. | **Can't Look Away**: If no note is missed, Dazzle also makes every enemy Vulnerable for 1 turn. They take 30% more damage. |
| 30 | **Full Hearts**: Everyone in the party deals 10% more damage while at full HP. | **Follow the Light**: After Celestia hits an enemy, the next ally to hit it heals for 20% of the damage they deal. |
| 35 | **Eight Bells**: Celestia can hold 8 Resonance instead of 6. | **Quick Song**: Once per fight, a heal doesn't end Celestia's turn. |
| 40 | **Never Empty**: When Celestia has 6 or more Resonance, her next heal costs none. | **Sunrise**: Each Resonance Celestia spends makes her next attack deal 20% more damage. |
| 45 | **Second Verse**: Celestia's healing songs heal again at the start of her next turn, for half as much. | **Some for You**: When Celestia attacks, the most hurt party member recovers 25% of the damage as HP. |
| 50 | **I've Got You**: When an ally drops below 30% HP, Celestia spends 2 Resonance to heal them right away. | **Bright Enough to Burn**: Celestia's healing songs also damage every enemy for half the amount healed. |

### Where 35 and 40 are a little different in the game

- **Big Counter**: his counters already always crit, so the card gives them 50% more damage along with the delay.
- **Perfect Timing**: finishers are played with a row of keys and have no gold zone. Finishing the keys in half the time gives the Focus back. A white tick on the time bar shows where half is.
- **Six Steady**: she still gets her sure crit at 4, and only spends her Steady when she has all 6. Otherwise the last two could never fill.
- **Double Cast**: it's the first spell she casts in each fight, so there's no extra button for it. In the same way Quick Song is the first healing song.
  When one of these lets a turn go on, it isn't a new turn. Nobody gets in between, and nothing that counts turns moves on.

### Missed keys

One missed key and a move only deals its damage, as everywhere else in the game. So these only work when no key is missed: Weak Points, Nothing in the Way, Double Finish,
Second Verse, Some for You, All at Once and Bright Enough to Burn. Their cards in the game say so, the way Kind Water's does ("Hit every key...").

## Rules to settle while building

- **"Full" stays where it is now.** Sixth Mark, Six Steady, Fifth Echo and Eight Bells add room on top. Simon still takes his mask off at 5 Marks and
  Tess still gets her sure crit at 4 Steady, so holding more never makes those harder to reach.
- **No useless pairs.** An upgrade that needs a skill (Cinder Wheel, Heartseeker, Dazzle) says so if the fighter doesn't have it equipped.
- **Different from boons and gear.** Every one was compared with all the boons, keepsakes and gear effects in the game. The closest:
  Second Mask and Not Done Yet are near Second Wind and the Heartflame Lantern (stay at 1 HP), but each costs or changes something. Shoot Back is near the Thornstring bow, which
  shoots when she is hit, not when she dodges. Spread the Marks is near Encore, which needs a knockout. Sore Spot is near Breaker (every 5th clean hit fills a quarter of the stagger bar), but it needs a spell with no key missed and counts double on a weakness.
- **Bosses.** Curtain for All, Crater, Double Finish and Nothing in the Way get tested on every boss first. Crater may need to fill less on bosses.
- **Balance.** After each step, whole test runs with no upgrades, the left side, the right side and a mix. If one side of a pair wins much more, its number changes.
  If upgrades make an area too easy, enemies made for level 10 and up get a little stronger.

## Build order

1. **Done 2026-12-23.** The pick screen, saving, the page in town for changing picks, and levels **5 to 20** (40 upgrades). A normal playthrough ends around level 19, so this is all
   that most players reach now.
2. **Done 2026-12-23.** Levels **25 and 30** (20 upgrades).
3. **Done 2026-12-28.** Levels **35 to 50** (40 upgrades), with the cap at 50. `js/engine.js` has them under "(plan 91, 2026-12-28)".
