# Three Fields playtest

**Historical results.** The Dealer used to apply effects while evaluating unchosen Discover options. The [corrected comparison](threepots-fields-synergies.md) supersedes these estimates.

Historical balance study. The recommended 20-card rules are now active. See [High Stakes and deck balance](threepots-fields-high-stakes.md) for the implementation and newer results.

**Try 20 cards with the revised opening and +3 attack from round 7** (20-10-double3). Keep 10 HP per pot. The first player skips the first draw. The second player gets one extra mana on each of their first two turns, giving them 2, 3, then 3 mana before the optional coin. From each player’s seventh turn, cards already on their side of the board gain 3 attack for that turn. This includes resting cards that become ready. Newly played cards wait for the next turn. Movement preserves the boost and never refreshes an attack.

Of 1,050 games, the starter won 525, the second player won 519, and 6 were draws. Only 19 went to the HP tiebreak. The average was 9.8 rounds and 59.1 actions, compared with 10.8 rounds and 55 actions under the current rules. Fewer rounds can still mean more decisions. The simulation does not measure how long people spend choosing actions. Treat the near-even split as a promising estimate. Scoring each draw as half a win, the approximate 95% margin from paired deals is ±2.3 percentage points.

The larger concern is deck balance. Lucky Draw won 278 of its 350 appearances and Wild Leaves won 87. The Dealer may also play some strategies better than others. Test these decks with people before making broad card changes.

The updated Dealer won 233, lost 154 and drew 33 against the previous one on current rules. It can claim a guaranteed tiebreak by passing, so the new 12-card settlement rate includes deliberate wins. All 21,084 games reported here finished within the simulation safety limit. The AI update is in both local games. Rule variants remain in the simulator.

## How to read the results

Each batch uses six themed decks. Each pair of players replays the same deal with the other player starting. The 21 pairings include six mirrors. Larger decks keep each 12-card list and add themed cards. The differences reflect deck composition as well as size. A common seed pairs the shuffle requests across scenarios. Decks of different sizes consume different numbers of random draws, so identical starting hands apply within a seat swap, not across deck sizes. All tests use the new Dealer on both sides except the head-to-head comparison. Its two AI assignments each play both starting positions.

First, second and draws are percentages of all matches. A missed draw means at least one player started a turn with an empty deck. A settlement means both players passed with empty decks and pot HP decided the result. Round 1 includes both players’ first turns. P90 is the round by which 90% had ended. Actions count plays, attacks, choices, coins, moves and folds. These are pacing measures for AI play, not estimates of human playtime.

- **Skip** means the starter skips the first draw. **Draw** gives the second player an extra card after the redraw.
- **Turn 1**, **Turn 2** and **Turns 1–2** give the second player one extra mana on the listed turns. **Ramp** gives that bonus until the mana cap. The one-use coin stays unless marked otherwise.
- **+1**, **+2** or **+3** gives every card already on the board that much extra attack during its owner’s turn from round 7 onward. The bonus expires before the other player acts. A new deployment waits until its next turn for the bonus. **Early** starts this effect one turn sooner for the second player.

## Standard decks and faster finalists

Seed 738107.

| Lab key | Change | Games | First % | Second % | Draw % | Missed draw % | Settlement % | Rounds | P90 | Past 15 % | Actions |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 12 | Current opening | 1050 | 53.4 | 39.8 | 6.8 | 99.2 | 64.2 | 10.8 | 14 | 2.6 | 55 |
| 16 | Current opening | 1050 | 58.3 | 38.3 | 3.4 | 73 | 38.5 | 12.1 | 15 | 9.1 | 70.9 |
| 18-10-double | Skip, Turns 1–2, +2 | 1050 | 47.6 | 51.5 | 0.9 | 23 | 5.5 | 10.2 | 14 | 3.5 | 62.2 |
| 20 | Current opening | 1050 | 55.5 | 42.8 | 1.7 | 48.7 | 20.4 | 13.3 | 17 | 28.6 | 80.5 |
| 20-10-both3 | Skip, Turn 1, +3 | 1050 | 53 | 47 | 0 | 10.2 | 1.1 | 9.9 | 13 | 3.4 | 59 |
| 20-10-double3 | Skip, Turns 1–2, +3 | 1050 | 50 | 49.4 | 0.6 | 11.3 | 1.8 | 9.8 | 13 | 4 | 59.1 |

## Deck size and opening rules

Seed 10933.

| Lab key | Change | Games | First % | Second % | Draw % | Missed draw % | Settlement % | Rounds | P90 | Past 15 % | Actions |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 12 | Current opening | 210 | 57.6 | 34.8 | 7.6 | 100 | 63.8 | 10.9 | 14 | 1 | 55.2 |
| 12-10-duel | New vs previous Dealer | 420 | 54.8 | 37.4 | 7.9 | 99 | 41.2 | 11.5 | 15 | 7.6 | 56.6 |
| 16 | Current opening | 210 | 58.6 | 36.2 | 5.2 | 79 | 47.6 | 12.3 | 16 | 11.9 | 71.2 |
| 16-7 | Current opening | 210 | 60.5 | 36.2 | 3.3 | 64.3 | 29.5 | 11.5 | 15 | 4.3 | 66.2 |
| 16-8 | Current opening | 210 | 55.2 | 38.1 | 6.7 | 68.6 | 35.7 | 11.7 | 15 | 4.8 | 67 |
| 16-8-bonus | Turn 1 | 210 | 48.6 | 48.1 | 3.3 | 68.1 | 34.8 | 11.7 | 15 | 4.3 | 69.1 |
| 20 | Current opening | 210 | 59 | 38.1 | 2.9 | 44.3 | 19 | 13 | 17 | 26.2 | 79.3 |
| 20-7 | Current opening | 210 | 61.9 | 37.6 | 0.5 | 36.7 | 14.8 | 12.1 | 17 | 20.5 | 71.2 |
| 20-8 | Current opening | 210 | 56.2 | 42.4 | 1.4 | 41 | 11.4 | 12.3 | 17 | 21 | 74.6 |
| 20-8-bonus | Turn 1 | 210 | 58.6 | 41.4 | 0 | 41 | 15.2 | 12.5 | 17 | 20.5 | 76.7 |
| 20-8-extra | Draw | 210 | 53.3 | 45.2 | 1.4 | 46.2 | 15.7 | 12.5 | 17 | 20 | 76.6 |
| 20-8-second | Turn 2 | 210 | 54.3 | 44.3 | 1.4 | 42.4 | 17.6 | 12.5 | 17 | 24.8 | 75.9 |
| 20-8-skip | Skip | 210 | 49 | 50 | 1 | 36.7 | 18.1 | 12.6 | 17 | 22.9 | 75 |

## Faster attacks

Seed 20289.

| Lab key | Change | Games | First % | Second % | Draw % | Missed draw % | Settlement % | Rounds | P90 | Past 15 % | Actions |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 16-10-tempo | Skip, +2 | 210 | 56.7 | 42.4 | 1 | 36.7 | 11.9 | 10.2 | 13 | 0.5 | 58.9 |
| 18-10-tempo | Skip, +2 | 210 | 55.7 | 43.8 | 0.5 | 31 | 9 | 10.7 | 15 | 5.2 | 62.6 |
| 20-10-boost | Turn 2, +2 | 210 | 59.5 | 40 | 0.5 | 13.8 | 4.3 | 10.3 | 14 | 5.2 | 62 |
| 20-10-both | Skip, Turn 1, +2 | 210 | 54.8 | 45.2 | 0 | 13.3 | 1.9 | 10.4 | 14 | 5.7 | 62.5 |
| 20-10-catchup | Skip, Turn 1 | 210 | 48.6 | 50 | 1.4 | 44.8 | 17.6 | 13.1 | 18 | 28.1 | 79.9 |
| 20-10-free | Draw, +2 | 210 | 60.5 | 39 | 0.5 | 20 | 5.2 | 10.3 | 14 | 3.3 | 62.1 |
| 20-10-opener | Turn 1, +2 | 210 | 60.5 | 39 | 0.5 | 17.6 | 3.3 | 10.3 | 14 | 4.3 | 62.7 |
| 20-10-pace | +2 | 210 | 63.8 | 36.2 | 0 | 16.7 | 2.9 | 10.3 | 14 | 5.7 | 61.2 |
| 20-10-skip | Skip | 210 | 54.3 | 44.8 | 1 | 42.9 | 15.7 | 13.2 | 18 | 27.6 | 79.7 |
| 20-10-tempo | Skip, +2 | 210 | 56.2 | 43.3 | 0.5 | 13.8 | 1.4 | 10.4 | 14 | 6.7 | 61.1 |
| 20-10-tempo1 | Skip, +1 | 210 | 55.7 | 43.8 | 0.5 | 24.3 | 9.5 | 11.4 | 17 | 14.3 | 68 |
| 20-10-tempo3 | Skip, +3 | 210 | 59 | 41 | 0 | 7.6 | 1 | 9.8 | 13 | 3.3 | 57.1 |

## Second player options

Seed 51232.

| Lab key | Change | Games | First % | Second % | Draw % | Missed draw % | Settlement % | Rounds | P90 | Past 15 % | Actions |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 20-10-back | Skip, Draw, Turn 1, +2 | 252 | 47.6 | 52.4 | 0 | 24.6 | 3.2 | 10.8 | 15 | 7.1 | 65.3 |
| 20-10-both | Skip, Turn 1, +2 | 252 | 52 | 48 | 0 | 15.9 | 3.6 | 10.3 | 14 | 6 | 62 |
| 20-10-charge | Skip, Early +3 | 252 | 52 | 47.6 | 0.4 | 10.3 | 2 | 9.9 | 13 | 3.2 | 57.6 |
| 20-10-double | Skip, Turns 1–2, +2 | 252 | 47.2 | 52.8 | 0 | 13.5 | 2.8 | 10.1 | 13 | 4.8 | 62.1 |
| 20-10-jump | Ramp, no coin, +2 | 252 | 44 | 55.6 | 0.4 | 17.5 | 6.7 | 10.3 | 14 | 8.3 | 62.4 |
| 20-10-race | Turn 1, Early +2 | 252 | 51.2 | 48.4 | 0.4 | 19.4 | 5.2 | 10.4 | 15 | 6.3 | 62.8 |
| 20-10-ramp | Ramp, +2 | 252 | 38.1 | 61.9 | 0 | 19.4 | 2.8 | 10.1 | 14 | 5.2 | 64 |
| 20-10-reply | Early +2 | 252 | 61.1 | 38.9 | 0 | 15.9 | 2.4 | 10.4 | 14 | 5.6 | 62.1 |
| 20-10-replySkip | Skip, Early +2 | 252 | 56 | 43.7 | 0.4 | 12.3 | 1.6 | 10.3 | 13 | 4.4 | 61.1 |
| 20-10-split | Skip, Draw, +2 | 252 | 60.7 | 39.3 | 0 | 17.9 | 2.4 | 10.2 | 13 | 4.4 | 61.3 |
| 20-10-start | Skip, Turn 2, +2 | 252 | 57.1 | 42.9 | 0 | 17.9 | 4 | 10.5 | 14 | 6.3 | 63.2 |
| 20-10-tempo | Skip, +2 | 252 | 63.5 | 36.5 | 0 | 11.9 | 3.6 | 10.3 | 14 | 5.6 | 60.8 |

## Fresh deals for the finalists

Seed 738107.

| Lab key | Change | Games | First % | Second % | Draw % | Missed draw % | Settlement % | Rounds | P90 | Past 15 % | Actions |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 20-10-both | Skip, Turn 1, +2 | 1050 | 51.6 | 47.9 | 0.5 | 15.2 | 3.6 | 10.5 | 14 | 6.9 | 63 |
| 20-10-double | Skip, Turns 1–2, +2 | 1050 | 48.2 | 51.2 | 0.6 | 14.6 | 2.8 | 10.5 | 14 | 6.3 | 63.4 |
| 20-10-pairs | Turns 1–2, no coin, +2 | 1050 | 59.8 | 40 | 0.2 | 18.5 | 2.8 | 10.5 | 14 | 5.9 | 62.5 |
| 20-10-quick | Turns 1–2, +2 | 1050 | 55 | 44.8 | 0.2 | 18 | 4 | 10.5 | 14 | 6.3 | 64.4 |
| 20-10-quick3 | Turns 1–2, +3 | 1050 | 58.1 | 41.7 | 0.2 | 12.7 | 1.8 | 9.8 | 13 | 2.7 | 59.8 |
| 20-10-race | Turn 1, Early +2 | 1050 | 52 | 47.4 | 0.6 | 18.9 | 4.7 | 10.5 | 14 | 6.2 | 62.9 |

## Reproduction

The first number in each lab key gives deck size. The second gives starting and maximum HP per pot (10 by default). The optional suffix selects the rules above. The examples run 25 cycles of 42 matches for each finalist. The duel variant separately requires FIELDS_BASELINE pointing to a saved copy of the earlier Dealer module.

    node tools/threepots-fields-lab.js 25 12,16,20,20-10-double3,20-10-both3,18-10-double 738107
    node tools/threepots-fields-lab.js 25 20-10-quick,20-10-double,20-10-both,20-10-race,20-10-quick3,20-10-pairs 738107
