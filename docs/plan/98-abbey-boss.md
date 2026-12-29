# 98. The long fight at the Abbey

Investigate the Area 1 Stranger. One of the warning-route clears in plan 97 recorded 250 actions and 87 uses of Brace. The second clear took 101 actions with 10 Braces.

## Plan

1. Reach the Abbey from the title along each path. Log the party, HP, supplies, boons, individual commands and the moment an ally is trapped. Use the real decision menus and the timing bot.
2. Save each boss entrance in a disposable profile. Compare Auto choices under matched combat and timing seeds. Separate the effects of the damage forecast and reserve use. Check recovery with a living lantern, an expired one and an ordinary fallen ally.
3. Change only behavior supported by the comparison. Preserve player control, parry windows, phases and the final All Souls attack. Replay both routes after any change.

## Finding

Auto had a way to survive but kept overlooking ways to make progress. I reproduced the warning-route outlier with all 250 actions in the same order. The last ordinary attack was Simon's Tierce on action 78. Celestia eventually stood alone. On her first solo turn she had 356 HP, 8 Focus and 6 Resonance. Auto forecast 2,236 damage, scoring Brace at 1,401, Lantern Song at 584 and Mending Light at 515. Tess and Sophie each had 490 HP on the bench.

This explains how the team still won. Celestia could parry and counter while braced. Her only other remaining choices in that playthrough were two Daybreaks. The whole fight recorded 79 counters and 26 Last Hymns. The boss used A Kindness four times, healing a hero. He never healed himself or repeated a phase transition.

Three details drove the forecast. It treated the one-time finishers like ordinary moves, charged a lone fighter for a full row of hits, and used the scaled 226 STR to price magic that actually used 86 MAG. The last survivor also lost the benefit of splitting that inflated threat across three allies.

## Changes

- The Stranger and Auto share a read-only check for the next forced move. Ordinary forecasts omit the once-only moves. Rows account for the number of standing fighters, and magic uses MAG and RES. Forecasting consumes no turns, random rolls or phase flags.
- Auto leaves a living lantern's owner in place for rescue. When a lantern expires, Auto can replace that lost companion with a living reserve using the normal swap rules. Ash still holds his slot.
- The item menu and combat command reject Rising Ash targeting a trapped or permanently lost ally before spending the bottle or turn. Ordinary revivals still work. Breaking a lantern still returns its owner at 30% HP.

Keep HP, damage, phase thresholds, supply rates and parry timing unchanged. The first Stranger is meant to test timing. Manual players still choose their own commands and swaps.

## Full routes

Each entry is a separate fresh profile with a timing bot, the real menus and the campaign clock. Each route's party, starting HP, boss definition, modifiers, boons, bot skill and fight seed matched before and after. The elapsed times are simulated fight time, including decisions, and will differ for a human.

| Route | Starting lineup | Actions before → after | Braces | Simulated seconds | Result |
| --- | --- | --- | --- | --- | --- |
| Fight with Simon, fight at the mine | Ash, Tess, Sophie | 63 → 68 | 0 → 1 | 378 → 411 | Both won |
| Warn Simon, hold the path | Ash, Celestia, Simon | 250 → 86 | 87 → 0 | 1,064 → 489 | Both won |

All three starting heroes survived the updated warning-route fight. No emergency swap was needed in that clear. The routes used different builds. In particular, the warning run took Heavy Crown and faced 55,000 HP instead of 50,000. Compare each route to its own previous result.

## Repeated fights

For each of the two captured boss entrances I tested 16 combat and input seeds at each of four timing settings (0.60, 0.70, 0.84, 0.90). Both decision policies saw the same starting state and seed for each pair. These accelerated combat tests skip menu waiting and rendering. Their timing can change later move selection, so they are separate from the end-to-end reproductions above.

| Metric | Previous Auto | Updated Auto |
| --- | ---: | ---: |
| Fight route wins | 60/64 | 64/64 |
| Warning route wins | 58/64 | 64/64 |
| Braces across all 128 fights | 877 | 66 |
| Longest run of Braces between other party commands | 31 | 2 |
| Lantern rescues | 72 | 123 |
| Expired lanterns | 109 | 35 |
| Median seconds among the same 118 pairs both won | 461.5 | 464.5 |

A lengthy battle is still possible. Four updated fights exceeded 720 simulated seconds, all on the warning route at 0.60. Each used at most two Braces in total and featured swaps and rescues. These samples support removing the repetitive defense without cutting the normal fight short.

## Low timing accuracy

I repeated the comparison on 12 new seeds per route at each of two less accurate bot settings.

| Bot setting | Fight route wins, previous → updated | Warning route wins, previous → updated |
| --- | --- | --- |
| 0.35 | 1/12 → 1/12 | 0/12 → 1/12 |
| 0.50 | 4/12 → 10/12 | 1/12 → 9/12 |

The timing setting controls bot inputs. It is not a human parry rate. Auto still leaves timing to the player. The large improvement at 0.50 is worth watching alongside player results. I would leave the boss alone for now.

The longest updated loss took 1,207 simulated seconds on the warning route at 0.35. It had one Brace, five rescues, five expired lanterns, three swaps and five uses of A Kindness. The longest win took 1,156 seconds with three Braces. Better survival can add time when a party struggles to deal damage. The old defensive loop no longer explains those fights.

## Does the warning route itself need a change?

I ran 72 more fights, changing one thing at a time on the warning-route save. These use the updated Auto and the same 12 seeds per timing setting as the matching control. Replacing Celestia trades positions with the named reserve, keeping each fighter's own equipment, health and boons. Removing Heavy Crown also removes its extra Focus.

| Starting choice | Median simulated seconds at 0.84 | Wins at 0.84 | Median simulated seconds at 0.50 | Wins at 0.50 |
| --- | ---: | ---: | ---: | ---: |
| Celestia and Simon with Heavy Crown | 471 | 12/12 | 810 | 9/12 |
| Sophie replaces Celestia | 373 | 12/12 | 787 | 12/12 |
| Tess replaces Celestia | 405 | 12/12 | 804 | 8/12 |
| Same trio without Heavy Crown | 423 | 12/12 | 779 | 10/12 |

The medians here include losses. At 0.84, putting Sophie in front lets her use the Loose Magic this save already owns. Changing the lineup had a larger effect than dropping Heavy Crown. At 0.50 all four parties needed much longer. Keep the choice of lineup open. Watch the time spent recovering on lower-accuracy runs before considering a second change. A dozen seeds per case is a diagnostic sample.

## Regression checks

Compared the boss decision before and after extracting the forced-move check across 8,640 combinations of HP, party count, verses, phase flags, turn count and random input. All chosen moves, memory updates and random draw counts matched.

The automated routes use real menus, Auto's move selection, simulated player timing and accelerated story playback. The two focused jobs exercise Auto and item commands directly in the browser. Their assertions passed. The separate Ember Whelp animation still moves its bite from 0.62 to 0.90 seconds during page load. That triggers the existing timing check, so the browser harness returned a nonzero status even on successful Abbey tests.

```powershell
node tools/audit.js tools/audit/first-road.js "" 1 '{"through":true,"swap":"archer","readTeam":true,"takeFollow":true,"slowStart":true,"skill":0.89}'
node tools/audit.js tools/audit/first-road.js "" 1 '{"through":true,"alternate":true,"swap":"healer","takeFollow":true,"skill":0.84}'
node tools/audit.js tools/audit/abbey-auto.js "" 1
node tools/audit.js tools/audit/abbey-revive.js "" 1
node tools/lineup-check.js
node tools/follow-up-check.js
```
