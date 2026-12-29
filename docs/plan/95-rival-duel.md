# 95 · Leaving the Rival duel

## Decision

In Mistpine, a win now leaves Ash with at least the same HP as a loss, rounded to 35% of maximum HP with a minimum of 1. The first encounter and the optional rematch use the same rule. A win at 25/595 now leaves him with 208/595. A win at 450/595 still leaves him with 450/595.

Field Dressing was bypassed by the duel's early return. Apply the ordinary winning recovery once, after the minimum and before the player picks a new boon. The reward footer shows the HP restored to Ash when there is any. HP from a level still belongs to the level screen.

Keep the opponent and his timing, the score, Ultimate charge, XP, gold and boon draws intact. The first loss still comes with a consolation potion if there is room. Later losses and declining a rematch keep their existing rules. The later story duels use separate rules.

## Test

Took two fresh profiles through the Yard and the first act. One fought with both recruits. The other fought alone at the shrine and warned Simon. Both reached the duel at level 4 with 595/595 HP and five potions. The two saves have different XP, charge, party HP and boons.

Replayed the real solo duel from those checkpoints with the game's combat bot. Each save used 48 timing seeds (500–547) at each of five timing settings (0.45, 0.60, 0.67, 0.80 and 0.90). This isolates timing and party history on the starter map. These rates describe the bot runs. Human results may differ.

| Save | Fights | Wins | Wins below 208 HP | Wins below 10% |
| --- | ---: | ---: | ---: | ---: |
| Fought together | 240 | 204 | 42 | 9 |
| Alternate invitations | 240 | 208 | 47 | 8 |
| Total | 480 | 412 | 89 | 17 |

Those 89 low wins averaged 111 HP, with a minimum of 11. A potion requires a turn in battle. The losing player can immediately start the next fight with 208 HP even with a full pouch. Neither of these maps offers a shop at the fork.

## Next fight

Replayed each of the 89 low wins and tested the next fight twice, once against the scaled Mire Stalker and once against the White Stag elite. Each comparison held the winning record, XP, charge, drawn boon, encounter and timing seed constant and varied only the recovery. Rotated the boon pick and the next fight's timing setting. Losses used actual losing replays from the same saves, reused across trials. Their charge and rewards can differ. No shopping, extra drops or intervening fights.

| Outcome at the duel | Stalker party wins | Ash down at least once | Stag party wins | Ash down at least once |
| --- | ---: | ---: | ---: | ---: |
| Loss for reference | 89/89 | 0 | 67/89 | 42 |
| Original win | 89/89 | 6 | 76/89 | 42 |
| Win with 35% minimum | 89/89 | 0 | 77/89 | 39 |
| Win with 50% minimum | 89/89 | 0 | 79/89 | 28 |

The close-win penalty was clear on the ordinary route even though the party could still finish the fight. The 35% minimum removed those six knockdowns and changed the elite win count by one. A 50% minimum would also raise 58 additional wins in the sample and reduce the pressure of taking the elite route. Keep the smaller adjustment. The bot used no potions in the original-win or 35% follow-ups, so this test supports a survival improvement and does not show a saving in potion turns.

The implemented rule reproduced all 178 projected 35% follow-ups. Checked that the winner's gold, selected boon, XP and charge were unchanged and that the loss outcomes still matched.

## Regression checks

Replayed the alternate route from an empty disposable profile with the slower start and 0.67 timing setting. The duel reproduced the original 25/595 finish. The reward footer reported 183 HP recovered, the saved reward recorded 208/595, and the group reached Act 3. Inspected a settled reward screen separately.

A victory that levels Ash up can also add HP. On the optional rematch, the reward opened before that HP had been applied. A reproduced save had 208 HP while the live run had 248. Apply the level gain after calculating the recovery and before opening the reward. The recovery message excludes the level gain.

The browser check uses the game's real solo encounter, stages ending HP at the boundary values, resolves the reward and resumes its saved state. It also checks Field Dressing, first loss and rematch bottle rules, a full pouch, declining a rematch, party HP, score and Ultimate charge. The other checks cover the two opening acts, fork generation and level progression.

```powershell
node tools/audit.js tools/audit/rival-duel.js "" 1
node tools/audit.js tools/audit/first-road.js "" 1 '{"alternate":true,"slowStart":true,"skill":0.67,"openHelp":true}'
node tools/early-encounter-check.js 240
node tools/skill-curve-check.js
```
