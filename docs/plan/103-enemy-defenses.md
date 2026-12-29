# 103 · Enemy defenses

## What changed

The campaign uses separate defense adjustments for 48 normal enemy kinds, 22 elite opponents and eight opponents in seven boss encounters. Fair and Foul share a fight. The 141 affected encounter definitions include different formations and repeated appearances. The other 195 keep their previous values.

The source of truth is `RUN_DEFENSES` in `js/run.js`. Each entry changes only the fields it specifies. HP and Stagger multiply the encounter values after existing modifiers, including the later elite bonus. DEF reduces physical damage and RES reduces magic damage. Their adjustments are flat points. A Stagger multiplier raises the amount needed to Break an enemy. Status chances, elemental strengths, delay limits, recovery times, phases and attack strength are unchanged.

- Normal enemies have separate solo and group settings. For example, a Bell Boy in a group gets 15% more HP. The solo version stays the same. The Porter in a group gets 15% more HP and four DEF. The first act keeps its original stats.
- The Hoard Keeper gains 15% HP. The Scaled Lancer gains 8% HP and a 15% larger Stagger bar. This leaves the Keeper's shell mechanic intact and gives the Lancer more opportunities to use Sky of Lances.
- The Pilot, Harbour Master, Whaler and Brack get distinct changes. The optional fights adjusted are Fair and Foul, the Model Maker and the Lodger. Keep both halves of Fair and Foul aligned. The Model Maker's Break threshold stays the same.
- The longer Stranger encounters, Frozen Bearer, Black Sun and solo Rival duels keep their defenses. A test increase on the rooftop Rival raised party wins from 17/20 to 20/20 at 55% timing, so it was dropped. The solo Doorman, Ember Smith and Figurehead trials also failed to improve enemy activity.
- The Yard preview now uses the rematch encounter values before party scaling. Combat inspection shows the actual in-fight values. The Archive continues to list base kits. Arena rounds, training targets, scripted transitions and summoned units retain their own rules.

## Matched results

The browser bot started each isolated fight at full HP with act-specific levels, upgrades, boons, variable initial charge and earlier boss gifts in Areas 5 and 6. Earlier reports using complete crafted gear in those areas have a different baseline. The bot's timing setting is a test parameter. Human win rates, route choices and proficiency can differ.

| Encounter pool | Matched fights | Party wins | Enemy actions per fight | Fights with a party KO | Average seconds |
| --- | ---: | ---: | ---: | ---: | ---: |
| Normal | 940 | 940 → 940 | 2.26 → 2.34 | 35 → 38 | 39.1 → 40.0 |
| Elite | 432 | 430 → 430 | 3.06 → 3.16 | 62 → 67 | 78.8 → 81.0 |
| Story bosses and duels | 378 | 346 → 345 | 8.71 → 8.78 | 100 → 101 | 170.2 → 171.7 |
| Optional bosses | 468 | 342 → 342 | 9.90 → 9.95 | 192 → 191 | 160.6 → 161.5 |

Across the 746 matched fights with a stat change, enemies averaged 3.01 → 3.24 actions. Party KOs occurred in 33 → 41 fights. Fights with no party HP loss fell from 292 to 259. Mean duration increased from 62.2 to 65.8 simulated seconds. Party wins went from 739 to 738. The extra pressure was most visible in the opening of group encounters and the chance to see elite attacks. The bot won 123/126 story boss and duel fights at 80% timing and 126/126 at perfect timing on both versions.

One multi-hit move counts as one action. Counts include enemy support moves, adds, counters and phase moves. Streaks count regular turns, including phase moves. A skipped turn cannot interrupt a streak. The longest party streak against a story boss or duel was eight, and against an optional boss it was nine. The Ember Smith still allowed 13 party turns in a row. Even a 50% larger Stagger bar did not reduce that peak. Check his recovery separately before adding HP.

### Focused follow-up

Twelve seeds at each of 55% and 80% timing per encounter. The sample overlaps the main run. Keep the counts separate.

| Encounter | Measure | Before | After |
| --- | --- | ---: | ---: |
| Bell Boy and Porter | Neither acted | 10/24 | 3/24 |
| Laundress and Bell Boy | Neither acted | 12/24 | 4/24 |
| Morays and Wrong Light | Neither acted | 6/24 | 1/24 |
| Hoard Keeper | Used The Dragon's Share | 12/24 | 17/24 |
| Scaled Lancer | Used Sky of Lances | 17/24 | 21/24 |

Brack's party wins at 55% timing rose from four to six across the first six seeds. Across 20 seeds they rose from 16 to 17, while the number of fights with a party KO rose from 11 to 14. He averaged 8.9 → 9.6 actions. Watch for the effect of Break timing on the order of attacks. Treat these small samples as playtest leads.

### Routes and Arena

The bot cleared 26/48 three-act area attempts before and 30/48 after at 65% timing. Eight losses became wins and four wins became losses. Each area used the same eight seeds on each version. Clears by area were 4 → 7, 7 → 6, 5 → 4, 4 → 5, 3 → 5 and 3 → 3. These tests carry HP, upgrades and charge between encounters. They start each area independently.

A longer encounter can leave the party better prepared for the next one. On seed 4175, for example, the party reached the Frozen Bearer at 92% HP versus 54% before. Two other runs changed from wins to losses against the Black Sun despite unchanged boss stats. The isolated tests show more actions and pressure. The route sample does not establish a harder campaign overall. Keep those effects separate in playtesting.

The Arena replay covered 40 rounds, six seeds and three timing settings. All 720 outcomes and move sequences matched the earlier run, with 469 party wins. Only the rounded duration changed in 36 replays, by at most two seconds.

## Repeating the comparison

Run each version with the same flags. Match rows by act, stage, encounter, timing and seed. Ignore the duplicate first Rival duel in the elite sweep, which is covered in full by the dedicated duel run. In the returned data, the entries of `defenses` and `streaks` line up with `won`, `t` and `ko`. The `hp` array in the existing audit only covers wins.

```powershell
node tools/audit.js tools/audit/fights.js "$env:TEMP/defense-road.json" 4 '{"areas":[1,2,3,4,5,6],"stages":["early","late","elite"],"skills":[0.55,0.8],"n":2,"ns":{"elite":4},"gifts":true,"defenses":true,"streaks":true}'
node tools/audit.js tools/audit/fights.js "$env:TEMP/defense-boss.json" 3 '{"areas":[1,2,3,4,5,6],"stages":["boss","opt","duel"],"skills":[0.55,0.8,1],"n":6,"gifts":true,"defenses":true,"streaks":true}'
node tools/audit.js tools/audit/fights.js "$env:TEMP/defense-focus.json" 2 '{"areas":[1,2,3,4,5,6],"acts":[6,11,15],"stages":["early","late","elite"],"only":["The Laundress and the Bell Boy","The Bell Boy and the Porter","The Morays and the Wrong Light","The Hoard Keeper","The Scaled Lancer"],"skills":[0.55,0.8],"n":12,"gifts":true,"defenses":true,"streaks":true}'
node tools/audit.js tools/audit/attrition.js "$env:TEMP/defense-routes.json" 4 '{"n":8,"skills":[0.65],"modes":["carry"]}'
node tools/audit.js tools/audit/enemy-defenses.js "$env:TEMP/defense-check.json" 1
node tools/audit.js tools/audit/phase-priority.js "$env:TEMP/defense-phases.json" 1
node tools/balance-check.js
```
