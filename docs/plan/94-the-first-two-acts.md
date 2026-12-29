# 94 · Learning on the road

## Plan

Give the player one useful thing to notice at a time. The Road teaches reading attacks, using Focus and finding openings. Mistpine Hollow teaches setting up the next character, adapting to a changing enemy and rescuing an ally. Hollowdeep is where the player gets to put these together.

1. Keep the Master's hands-on cuts and block at the Yard. Let the Tusker, the Duskwings and the first fork introduce the rest through play. Keep both ways of meeting Sophie and Simon, real route choices, ordinary retries and the Rival's forgiving first duel.
2. Put the most useful information next to the action it changes. Time the help for a new input to the relevant move. Let players see the benefit of a skill, an opening or a Mark. Give the Shell Beast's plates to Sophie as a character moment.
3. Notice demonstrated skill and repeated mistakes. Prefer the existing optional help and the Yard to forced explanations. Keep the full reference available, including for confident players who never needed the prompt.
4. Show what a boon lasts for, what comes home, the first useful camp and town choices, and when a new ability can be equipped. Avoid piling lessons on the first level at the shrine.
5. Play through the first two acts from empty, disposable profiles. Check both recruitment paths, brisk and struggling play, recovery after a loss, timing and interruptions, and how the handoff to Act 3 feels. Fix issues, replay and record the findings here.

## What changed

| Where | What the player can notice |
| --- | --- |
| Yard and Tusker | The two existing exercises tie CLEAN cuts to Focus and CLEAN blocks to avoiding damage. The first new affordable skill lights for one decision. The turn strip only previews recovery once the player aims. |
| Two Duskwings | The feathers and paired sounds give the player a rhythm to follow. A single missed volley counts as one attack. The optional timing reminder waits for two missed attacks. |
| Wayside Shrine | Sophie gets her own input cue on her first playable turn. Taking the fight alone delays that cue. Her basic attack shows the three keys, and a spell uses its own sequence. No extra stop for the level wheel. |
| First fork | Route help waits until there are two paths. Both paths offer a way to try the mixed Tusker and Duskwing fight. The player can still go around it. Targeting shows the effect of an element once the party has learned it. |
| Shell Beast | If a weapon hits the intact plates, Sophie offers to try Frost Lance on her turn. If she cannot pay for it, she points to her bolts instead. The card shows how fire changes the tide and how low tide helps her lance. Cracking the shell or breaking the boss first skips her cue. |
| Mistpine | Simon's first real turn can be at his meeting or after the Rival. The next fork offers an evasive opponent. Aim at a marked enemy to see its effective EVA, including the extra weight of golden Marks. Hold those Marks for the party or spend them on a finisher. |
| Frozen Bearer | Known affinities follow its current phase. A trapped party member is named on the target card, with the remaining weapon hits or a one-hit rescue when applicable. The player can use that lesson again in Hollowdeep. |
| Between fights | Reward, rest, skill and Forge screens explain the decision being made. A first defeat can point to the attack to practice at the Yard. Levels, learned skills and upgrades keep their existing choices. |

The Yard still requires the two basic exercises. In the opening fights a short cue disappears when the decision ends. G opens the longer reference by request. Successful actions file their reference quietly. A late join, a solo duel or a counter that ends the fight should never leave a stray hint over the next screen.

### Why keep plates and evasion?

Shellback and Sackhead use plates too. Sackhead even spends a move repairing his wheel. Removing that interaction and compensating with HP in a 240-fight experiment kept fight times close but increased incoming damage about 4–6%. The Shell Beast gets the character moment. No enemy needed its stats changed. Marks are also useful on ordinary evasive targets well beyond Simon's introduction. The displayed EVA is the stat before hit-specific modifiers. It does not promise to cancel scripted misses.

## How to replay

From the project root, these PowerShell commands run each browser job in its own temporary Chrome profile. The road test starts from the title, accepts the default name, completes the Yard and uses the Gate. It keeps the normal save and Ultimate rules in that profile. The timing bot chooses moves and presses combat inputs with the player menus enabled. It accelerates combat and samples the UI. The separate HUD test stages precise edge cases. No existing slot or production data is needed.

```powershell
node tools/audit.js tools/audit/first-road.js "" 1 '{"story":true}'
node tools/audit.js tools/audit/first-road.js "" 1 '{"alternate":true,"slowStart":true,"skill":0.67,"openHelp":true}'
node tools/audit.js tools/audit/first-road.js "" 1 '{"fall":true}'
node tools/audit.js tools/audit/first-feedback.js "" 1
node tools/early-encounter-check.js 240
node tools/opener-guard-check.js
```

## Playthrough findings

An early diagnostic counted 19 pages across seven automatic lesson openings, including five pages at the Yard and five about the shell. That pass used the audit harness's default in-memory rules. The final runs enabled real saves and normal Ultimate charging inside new disposable profiles. The counts describe what those routes encountered. They are not a controlled comparison of difficulty.

| Final fresh save | Result | Automatic lesson pauses | Optional cues |
| --- | --- | ---: | ---: |
| Fight alongside both recruits, normal story playback | 13 campaign battles won. Reached the Act 3 map with all three at level 5. | 0 | 5 |
| Draw the Duskwings away, warn Simon, start by missing guards | 12 campaign battles won. Same Act 3 handoff. Opened Simon's three-page reference once with G and closed it. | 0 | 8 |
| Miss every combat press after the Yard | Lost to the Tusker. One reminder, followed by a clean return to town. | 0 | 1 |

The five cues on the first path were Sophie's keys, the fork, her shell reaction, Simon's sweep and a healing reminder at the White Stag. Story dialogue, the two hands-on exercises, rewards and real level decisions are excluded from the pause count. The slower route got extra help for blocks, a full Ultimate and Simon's mask. A separate run lost to the Rival, continued with 208/595 HP and reached Act 3. On the slow-start win Ash instead left the duel with 25/595 HP. The next decision offered item help. The first duel can leave a winner in a dangerous spot, worth watching with new players before changing the payout or healing.

The first revision doubled up on Sophie's first fight and still required confirmation for the shell. The final version reserves the fight for the recruit and uses a small portrait above the party. The wheel files its reference when it starts, even if the player brakes immediately. The final runs showed the correct first reward and no repeated prompts within a fight.

Checked the optional routes on 240 generated maps, 150 solo and paired openings, and the level and skill curve suite. Inspected the Yard, shrine, shell, Simon, marked targets, broken turns, rescue and recovery screens. The HUD tests force some rare states, including a reverse in elemental affinities and rescuing an ally from ice. A first-time human playtest is still needed to tell whether players discover the value of holding Marks and recognize what the Duskwing rhythm is telling them.
