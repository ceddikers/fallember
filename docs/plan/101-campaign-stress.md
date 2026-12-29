# 101 · Campaign stress tests

**Decision.** Keep current XP, stat gains, encounter numbers, drops, prices, ability power and timing windows. Fix the places where an event or the pouch could give a different result from what the player chose. The steep jump between timing settings is the largest remaining playtest question. In particular, watch whether new players recover from mistakes in the Abbey and whether low HP makes Area 4 feel punitive.

This pass covers campaign balance. The separate [Arena timing audit](99-arena-timing.md) covers late-game timing and targeting. Level 30–40 remains the campaign endgame band. Levels 40–50 are intended for the optional challenge.

## Plan

1. Compare ideal combinations to builds assembled from real offers. Check whether the fastest setup also wins most reliably.
2. Test ordinary investments, defensive choices and older equipment at the same bosses. Vary the timing bot separately.
3. Follow gold, bottles, materials, recipes, trades and embers across six areas. Try deliberately high consumption and verify transfers through a save.
4. Compare four ways through the same maps. Execute individual event choices with healthy, injured, rich and constrained parties and recheck failed transactions.
5. Fight through three acts at a time, including deaths. Compare normal attrition with full healing and skipping purchases. Repeat losses on the same road to separate low starting HP from difficulty in the fight itself.

Run the experiments in disposable profiles. Fix only reproducible errors or a demonstrated imbalance. Repeat the affected cases before drawing conclusions. All input settings below are parameters for the game's bot. They do not translate directly to human timing accuracy or player win rates.

## Build strength and weakness

The main comparison started at 85% HP with a seeded gauge, upgrades, 18 boons for finales or 10 for the Gate, and normal input windows. It used all six area finales, the Three at the Gate and a level 40 repeat of the final Stranger. The level checkpoints were 7, 12, 17, 25, 28, 30, 30 and 40. This tests individual fights. It does not price the gear or model earlier fights.

| Approach | Wins in 48 fights at 0.60 | Median time relative to primary on shared wins |
| --- | ---: | ---: |
| Primary stat | 43 | 100% |
| Mixed | 46 | 107% |
| HP, DEF and RES | 43 | 125% |
| Speed | 48 | 112% |
| Critical | 44 | 96% |
| Forced follow-up stack | 45 | 78% |
| Forced counter stack | 46 | 103% |
| Perfect spins, +5 equipment and forced follow-ups | 45 | 65% |
| Previous gear tier | 45 | 106% |

The ideal setup gave the Harbour Master and Nell only one to three enemy actions across 12 fights. It also lost three of six at the first Stranger. A second test targeted the two fast fights with 12 fresh seeds each. Picking follow-ups whenever offered increased the average number of desired cards from 1.0 to 4.5. Both groups won 24/24. Median time fell by just 3% and even the fastest kills allowed three enemy actions. Keep the payoff for collecting the pieces.

With timing at 0.40 and 12 fresh seeds per checkpoint, a primary-stat build won 0, 0, 2 and 12 times at the Abbey, the Area 3 Stranger, the Gate and the last Stranger. Speed won 2, 9, 6 and 12. Defense won 1, 1, 8 and 12. At 0.50 the primary, speed and realistic follow-up drafts went 7/12, 5/12 and 7/12 at the Abbey, then 10/12, 10/12 and 12/12 at the Area 3 Stranger. Speed was strong without being essential. Check the Abbey with new players. The abrupt change in outcomes with timing is more compelling than a case for raising or lowering a stat.

## Economy and inventory

In 40 seeded six-area campaigns per demand schedule, start with the normal pouch, carry inventory and embers forward, and fight on repeat-visit maps. This part assumes each map fight is won with damage taken, skips optional payouts and uses the real drop, purchase, banking, trading and forging code. The test buys supplies and affordable boons, makes legal material trades for a new recipe and tries to temper it. A shortage means the requested potion was unavailable at least once in that area.

| Demand | Area clears with a shortage | Shops with an affordable boon on arrival | New pieces made | Immediately tempered |
| --- | ---: | ---: | ---: | ---: |
| Potion every other fight | 8/240 | 414/489 | 239/240 | 169 |
| Potion every fight | 163/240 | 418/493 | 238/240 | 166 |

The moderate schedule averaged 437 gold earned, 205 unspent, 268 embers earned and 3.1 purchased boons per area. The heavier schedule averaged 434 gold earned, 179 unspent, 268 embers and 2.3 purchased boons. Even with money left, a party can exhaust supplies between shops. A new piece means any new affordable recipe using the accumulated bank, which may be for an earlier area. This does not guarantee the local item a player wants. Keep current shop prices and general drop rates.

**Room in the Boat.** A shop could refuse a sixth bottle, save loading cut seven to five, and a later pickup could destroy extras. A live Area 5 boon now permits seven per type. Buying from five charged for two bottles and refused an eighth without taking gold. Saving and resuming preserved seven. Returning to town kept the stock and restored the ordinary limit. The next run could spend three and replenish from four to five. Price modifiers, insufficient gold, crafting, tempering and ember totals also passed.

## Routes and events

Compare 100 generated seeds per area with the full roster on a replay. The four policies choose between visible routes, with ties determined by seed. All 2,400 three-act routes reached their 7,200 boss stops. This part assumes victory and counts guaranteed map opportunities. Optional battles, reward decisions, clean bonuses, purchases and perks can change the totals.

| Route | Fights per area | Elites | Base gold | Base Ash XP vs random |
| --- | ---: | ---: | ---: | ---: |
| Random | 10.84 | 2.77 | 320 | — |
| Seek combat | 14.83 | 5.76 | 440 | +25.9% |
| Seek recovery | 7.69 | 0.36 | 228 | −20.9% |

The recovery route averaged 5.46 rests and 3.65 shops. Following events instead averaged 9.52 road events and 3.73 optional fights, against 5.00 and 1.93 on random paths. The extra XP on a combat route comes with more exposure to elites. Keep these trade-offs.

The separate event audit tried 1,016 choices across four party and inventory states. The final run repeated the choice checks and 144 map paths. The fixes cover these observed failures.

- Thirteen choices could take payment without delivering the advertised benefit. Check space for the entire item trade and check the actual recipients before a paid heal or ultimate refill. Recheck at acceptance so a stale choice cannot take payment. Leave mixed rewards available when another benefit still applies.
- At the watchtower, the guard lost 30% through the fixed-cost scaling function and then received the party heal. The guard now pays exactly 20% of max HP, subject to the 1 HP floor. Only the others receive the heal.
- A random lightning strike could only hit Ash. All five random intervals now select the intended fighter.
- Consecutive Focus changes for the same recipient overwrote one another. A paid +2 and a later −1 now give +1. A −1 and a +1 now cancel. An explicit no-Focus penalty remains in force.

## Three-act attrition

Each area starts independently at level 1, 7, 12, 18, 23 or 28. Companions join at their map gates on the first generated road, which starts with Sophie. Later areas begin with all five. The later sets use previous boss gifts and older protection. The runner uses actual combat, automatic move selection, simulated timing, level rewards and upgrades, random boon choices, the real party order, ordinary rests, wells, smiths and the full overnight heal. HP, ultimate charge and the pouch carry through a run. Story scenes, the optional first Rival duel, surprise visitors and optional event costs and rewards are isolated from this comparison. This is a series of complete area attempts including failures. It doesn't model one uninterrupted save or the effects of repeated deaths and returns to town.

| Bot timing | Normal health | Refill before every fight | Normal losses reversed on a single full-HP retry |
| --- | ---: | ---: | ---: |
| 0.40 | 0/24 | 0/24 | 5/18 |
| 0.65 | 27/48 | 33/48 | 13/18 |
| 0.80 | 24/24 | 24/24 | No losses |

Seeds match at the start. Early healing sometimes changes swaps, later drafts and encounters. For the last column, replay the original run up to each loss below full health. Require matching earlier fight logs and check the encounter, level and boon count. Heal only for that loss and record the fight outcome. A reversal is one saved fight and leaves later encounters untested.

At 0.65, ordinary carryover produced **5, 4, 4, 4, 5 and 5 clears out of eight** in Areas 1–6. Of the 21 losses, 17 came at bosses and four at elites. Entering the Gate averaged 91% front-line health for the six attempts, with five wins. All five then won the final fight, ending at an average level of 30.8. All four losses in Area 4 all flipped with full HP. Watch that area's recovery decisions alongside the Abbey's timing demands. Small per-area samples do not justify a stat change. At 0.40, even free refills failed to produce a clear. There is a real risk for players who struggle with the timing system, and adding more healing alone would be a poor answer.

The base case uses smiths and skips merchants. Saving all gold produced 26/48 clears at 0.65. On the first four seeds per area, trying to buy healing below 80% party HP and the first affordable boon gave 8/24 clears vs 9/24 with smiths alone. Only 11 runs actually spent at a merchant. The sample is too small to assign a value to any one purchase.

Separately, both fresh profiles completed the authored first three acts using the real menus and timing assistance. The fight route at 0.89 won 20 fights and the warning route at 0.84 won 18, including the Rival duel and Abbey in both cases. Both obtained a follow-up and ended with Ash at level 7. The Abbey took 366 and 496 simulated seconds respectively. These scripts deliberately use different choices and timing settings, so the difference in duration cannot be attributed to route alone.

## Rerun checks

The table above uses the final 432-fight rerun. Of the original 432, 431 kept their win or loss and 378 repeated all recorded values. One mixed build won a previously lost Area 3 Stranger fight. Other work on combat files was in progress during the comparison, so the difference cannot be attributed to a particular fix. On the later build all 72 cases from the smaller check matched the same cases in the full rerun exactly. Six normal-carryover reruns also reproduced the original fight logs. The targeted road checks, the 480-clear economy rerun, the two fresh profiles and all six Node checks below passed, including zero mistimed press judgments in the engine check.

## Reproduce

Use the project root in PowerShell. Change the output paths to a scratch directory. The jobs use disposable browser profiles. The checks throw on invalid setups or failed transactions. The scores are observations, not fixed pass thresholds.

```powershell
$d = [System.IO.Path]::GetTempPath()
node tools/audit.js tools/audit/build-stress.js "$d/builds.json" 2 '{"n":6}'
node tools/audit.js tools/audit/build-stress.js "$d/hard.json" 2 '{"cases":[[3,7],[9,17],[17,30],[18,30]],"n":12,"skill":0.4,"seed0":6,"modes":["main","guard","speed","follow","pursue","older"]}'
node tools/audit.js tools/audit/build-stress.js "$d/mid.json" 2 '{"cases":[[12,25],[15,28]],"n":12,"skill":0.6,"seed0":6,"modes":["main","pursue"]}'
node tools/audit.js tools/audit/build-stress.js "$d/half.json" 2 '{"cases":[[3,7],[9,17]],"n":12,"skill":0.5,"seed0":6,"modes":["main","speed","pursue"]}'
node tools/audit.js tools/audit/route-stress.js "$d/routes.json" 1 '{"n":100}'
node tools/audit.js tools/audit/economy-stress.js "$d/economy.json" 1 '{"n":40}'
node tools/audit.js tools/audit/attrition.js "$d/normal.json" 2 '{"n":8,"skills":[0.65],"modes":["carry","refill","save"],"retry":true}'
node tools/audit.js tools/audit/attrition.js "$d/extremes.json" 2 '{"n":4,"skills":[0.4,0.8],"modes":["carry","refill"],"retry":true}'
node tools/audit.js tools/audit/attrition.js "$d/shop.json" 1 '{"n":4,"skills":[0.65],"modes":["carry"],"retry":true,"shop":true}'
node tools/audit.js tools/audit/first-road.js "$d/fight.json" 1 '{"through":true,"swap":"archer","readTeam":true,"takeFollow":true,"slowStart":true,"skill":0.89}'
node tools/audit.js tools/audit/first-road.js "$d/warning.json" 1 '{"through":true,"alternate":true,"swap":"healer","takeFollow":true,"skill":0.84}'
node tools/check.js 2
node tools/drop-check.js
node tools/follow-up-check.js
node tools/lineup-check.js
node tools/early-encounter-check.js 240
node tools/skill-curve-check.js
```
