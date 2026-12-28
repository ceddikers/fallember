# 92 · Campaign balance, from the first road to level 50

**Decision.** Keep the main XP curve, enemy stat scaling, gear tiers and general drop rates. Fix lost levels and unavailable loot first. Reward using the whole party, soften three guaranteed opening hits and make one expensive skill easier to justify. Test the first Stranger and the Gate with people before changing their difficulty.

## Plan and comparisons

1. Measure the current game at all 18 acts. Separate ordinary encounters, elites, bosses and optional challenges. Compare a strong crafted party with gear a player can actually receive on the way.
2. Test how progression rewards playing. Track Ash, a frequent swap and a companion who never takes the field on identical routes. Check saving, reloading and the climb beyond the campaign.
3. Follow loot from the enemy roll through the inventory to an actual recipe or trade. Compare the cost of an ability with the actions, control and protection it provides. Test forced openers against each character.
4. Change reproducible failures and clear outliers. Replay the same seeds, then check for costs elsewhere. Treat small samples as signals for playtesting.

The following games informed the decisions. The numerical thresholds come from Fallember's own tests.

- **Level choices.** Unit and class shape growth in [Fire Emblem Engage](https://www.nintendo.com/jp/switch/ayfna/system/train.html). [Super Mario RPG, manual p. 14](https://www.nintendo.com/es-es/games/oms/snes-classic/manuals/super-mario-rpg/manual.pdf#page=14) combines automatic gains with a chosen bonus. Keep individual growth and the wheel. Show when another point will stop improving crit chance.
- **Party flexibility.** [Sea of Stars](https://blog.playstation.com/2022/07/07/a-closer-look-at-the-turn-based-combat-in-sea-of-stars/) lets players swap without spending a turn. [Final Fantasy XIV's 4.0 Armoury bonus](https://na.finalfantasyxiv.com/lodestone/topics/detail/8937c86379b2124393409732025dac57f23839bc) gave extra XP to eligible lower-level jobs. Here, preserve credit for fighting and help an unused ally only once the level gap is substantial.
- **Random rewards.** [Warframe's Lua’s Prey](https://www.warframe.com/en/patch-notes/pc/32-2-0) pairs random rewards with a currency exchange. Restore the missing materials and give players a way to convert duplicates at the Stall. Keep boss gifts as reliable upgrades.
- **Action value.** In [Octopath Traveler II](https://www.square-enix-games.com/en_EU/news/battle-systems), Break both interrupts the enemy and opens a damage window. Compare stagger, denial, time and area coverage before boosting a low damage number.

## Combat across the campaign

Each cell counts victories over attempts. The bot aims for clean timing on 60% of presses. These are isolated full-health fights with act-specific gear, levels, bonds and boons. The starting gauge varies. One scenario means one encounter and setup, including separate solo and party variants where applicable.

| Area | Scenarios | Ordinary | Elite | Boss | Ash at exit | Idle ally before → after | Rotated ally after |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 59 | 300/300 | 46/60 | 51/72 | 6.60 | 5.01 → 5.01 | 6.02 |
| 2 | 65 | 306/306 | 100/100 | 85/96 | 11.28 | 9.25 → 9.29 | 11.20 |
| 3 | 47 | 204/204 | 90/90 | 78/96 | 17.27 | 14.10 → 15.01 | 17.25 |
| 4 | 45 | 198/198 | 88/90 | 68/72 | 22.66 | 18.51 → 20.31 | 22.67 |
| 5 | 43 | 184/186 | 89/90 | 72/72 | 27.20 | 23.01 → 25.14 | 27.22 |
| 6 | 51 | 216/216 | 120/120 | 70/72 | 30.70 | 27.06 → 28.61 | 30.67 |

The matched campaign total was **2,365/2,440 before and after**. The main effect on enemy difficulty was in how many characters fell when starting hurt. The level columns come from a separate route test below. The counts do not predict human win rates, consumable use, attrition or the likelihood of clearing a whole run.

- **Areas 1–3.** The first Stranger is the clearest early difficulty spike. At level 6 the bot won 5/24 with 60% clean timing, then 16/16 at 80%. At 60% it won 6/16 at level 7 and 10/16 at 8 with the same gear, or 13/16 at 7 with rare +2 gear. The encounter explicitly tests parrying. Check how often first-time players understand it before weakening the boss. The later early-game boss losses also argue against globally raising enemy stats.
- **Areas 4–6.** The strong late benchmark uses complete +2 crafted gear in Areas 5 and 6. With prior boss gifts and older protection the bot won 16/16 against the Whaler, 14/16 against Brack and Nell, 12/16 against Hester and 9/16 at the Gate. Going in two levels early cut the Gate to 5/16. Watch the Gate and the heavily telegraphed Morays, Tiger and Quiet. There is little support here for harder bosses across the board.
- **Endgame.** The final Stranger took about 447 simulated seconds at level 30 and 379 at 50 in the comparison. Area 6 adds 40% enemy HP and 24% STR by level 50. Players still gain ground. Check whether the final fight feels long on repeat visits.
- **Optional fights and Arena.** Another 156 trials covered 26 optional setups. Some, including Dealer, Sable and Collector, went 0/6 at 60% timing. At 80% each tested optional setup won at least 4/8 using the gift profile for Areas 5–6. The Arena used 40 setups, four seeds each, at target level with fresh charges. At 80% the eight divisions won 12, 20, 18, 13, 18, 20, 15 and 17 of 20 in order. At 95% they won 160/160 combined. Check Stone and Salt first with human players. These are small samples and challenge fights.

## Levels, growth and saving

**Fixed a save defect.** The loader clamped 41, 49 and 50 to 40 while keeping earned growth. It now reads the game's level cap and clears leftover XP at the cap. A fresh browser profile retained levels 50, 49, 41, 40 and 44 plus all ten upgrade choices through a reload. This preserves high levels still in the save. It cannot infer an earlier level if a clamped record has already been saved over it.

**Changed reserve credit.** Anyone fielded gets the full share even when swapped out, including forced swaps. An unused reserve gets half unless three or more levels behind Ash, then gets the full share. The usual level adjustment still applies where applicable. Nobody and Quickscale's bonus use the same participation rule. The tutorial and glossary explain it.

The level table above uses 300 matched sequences of 18 generated maps with uniform branch choices. The maps use repeat visits with the roster unlocked. A tracked companion joins in act 3. Assume every map fight is won and exclude optional event fights, scripted extras and the Arena. Each mode follows the same 5,400 maps. Ash's average exit level stayed the same throughout.

Starting at 30, the next 20 levels cost 140,870 XP. Area 6 averaged about 10,960 XP per clear. Finishing the clear where Ash reached 50 took 13.26 clears on average. An unused ally ended at 41.68 before and 47.18 after, a regular swap at 50. The old case assumes no reload. Keep the XP costs for now. Whether players enjoy that many repeats is a separate question from the campaign curve.

**Kept stat gains.** Across 500 simulated Ash careers per allocation, STR focus averaged 147.8 STR at 30 against the 151 benchmark. CRIT focus averaged 71.6% raw chance and +124% crit damage at 30, 117% and +209% at 50. The wheel now explains the 75% chance cap including the clean-hit bonus of 10 percentage points, and that crit damage continues to rise.

Using STR × SPD × expected clean-hit crit multiplier as a rough physical output measure, CRIT focus relative to STR focus was 0.91× at level 7, 1.35× at 30 and 1.66× at 50. Alternating SPD and CRIT reached 1.78× at 50. These estimates omit enemy defenses, ability rotations, survival and resource costs. Compare builds in actual long fights before changing stat growth.

## Drops, crafting and item strength

**Fixed two causes of missing loot.** Twelve Area 6 materials were referenced by enemies but absent from the inventory definitions. Some fourth entries on late-area drop lists could never be drawn. Area 4–6 rolls now share a grade's chance among its eligible materials. Earlier positional tables and boss extras remain in place. The Archive reflects the rolls. Area 6 has icons, descriptions and a Stall chain from two local commons per act through rare and epic. Three matching local epics can become a Heartstone.

Matched samples used 600 seeds per area across 120 routes, combat rewards only, no performance bonuses. Figures are means per clear. Direct cores, blueprints, relics and embers were unchanged in this comparison.

| Area | Material units before → after | Embers | Blueprints |
| --- | ---: | ---: | ---: |
| 1 | 26.9 → 26.9 | 239 | 3.64 |
| 2 | 40.4 → 40.4 | 218 | 6.43 |
| 3 | 43.6 → 43.6 | 235 | 3.57 |
| 4 | 23.54 → 23.19 | 208 | 3.60 |
| 5 | 22.89 → 24.10 | 200 | 3.50 |
| 6 | 1.45 → 25.01 | 207 | 3.52 |

Lamp Oil rose from 0.98 to 1.89 per clear and Old Harpoon from 0.028 to 0.53. The chance of finding a matching local non-Mythic blueprint and enough parts on one clear, allowing 3-to-1 trades and ignoring ember cost, rose from 11.8% to 12.8% in Area 4 and 7.8% to 9.5% in Area 5. **Tradeoff.** Breaking every enemy and taking no damage reduced that Area 5 match from 90% to 81.2% under the revised rolls. Duplicate commons no longer benefit from higher-grade bonus rolls. Watch this for skilled farmers.

The Area 4 and 5 bosses each provide a set of five free relics over an initial clear. Outfitting all five characters in the respective +2 benchmark sets costs 8,730 or 10,780 embers, 205 or 204 materials and 11 blueprints. This makes full sets a poor baseline for a first visit. Ascended starters also remain useful. At +5 and ascension IV the Practice Sword gives 55 STR for 1,420 embers against Whalebone's 63 STR for 3,065 plus a blueprint and materials. The latter also has perks. Leave the costs and stats alone pending observations of actual crafting and other income.

## Player abilities and enemy moves

Compared 93 solo actions including Lore and Arena calls, plus ten pairs, with 16 seeds per test at level 30 or unlock, clean inputs, neutral targets and no equipment or upgrades.

- **Firebreak** now costs 1 Focus instead of 2. At four Heat it averaged 1,761 damage and 135 ward at 1.15 delay against Searing Brand's 2,791 with Weak and a basic chain's 2,355. Quick Slash did 1,557 at 0.6 delay with haste. Firebreak keeps its 2 Heat cost, two-clean ward condition, damage and delay. This creates room for a defensive choice without raising its burst.
- **Rime Spiral** did 10,573 versus 15,725 for the two solo ultimates combined, but supplied 88 stagger versus 31.35, Freeze and roughly 1.58× their combined output against three targets. Keep its single-target tradeoff.
- **Guaranteed openers.** Walrus Flop went from 1.45× to 1.20×, Long and Short's Salute from 1.50× to 1.15× and Flock's Spear from 1.95× to 1.05×. Later uses share the same powers. A middle-roll good block previously left Sophie relying on the lethal-hit safeguard at 1 HP. She now retains 139/1,117, 160/1,170 and 250/1,246 HP respectively. Across 150 resolver cases a good block on the high roll left over 5% HP, a clean guard took no damage and a low-roll miss still cost over 70% at the benchmark stats.
- At 90% starting health without boons, Flock wins rose from 67/80 to 72/80 and knockdowns fell from 70 to 41. Long and Short went from 28/32 to 32/32 with 34 to 22 knockdowns. Walrus remained 32/32 with 8 to 6 knockdowns.

## Replaying the main checks

Use the repository root and disposable output paths. The browser audit uses temporary profiles. These commands cover the repeatable campaign benchmark, route comparison and focused regressions. The additional sensitivity tests above were local probes.

```sh
node tools/audit.js tools/audit/fights.js out.json 3 '{"areas":[1,2,3,4,5,6],"skills":[0.6],"n":6,"ns":{"elite":10,"boss":24}}'
node tools/audit.js tools/audit/fights.js gifts.json 3 '{"areas":[5,6],"stages":["boss"],"skills":[0.6],"n":16,"gifts":true}'
node tools/audit.js tools/audit/progression.js xp.json 1 '{"n":300}'
node tools/skill-curve-check.js
node tools/drop-check.js
node tools/opener-guard-check.js
```

For the next playtest, record level, gear, attempts and missed guards at the first Stranger and the Gate. Track time to first usable local craft, the interval from level 30 to 50 and how often players rotate companions. Those observations would distinguish a timing lesson, a resource bottleneck and a stat problem.
