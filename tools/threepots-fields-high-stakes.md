# Three Fields · High Stakes and deck balance

**Historical results.** This study predates the fix for Discover previews affecting the board. See the [corrected comparison](threepots-fields-synergies.md) for the updated rules and results.

## What changed in the game

Each Fields deck now has 20 unique cards. Start with five and redraw up to two. The first player skips the first draw. The second gets 2, 3, then 3 mana before the optional one-use coin. From turn 7, each player’s existing cards get +3 attack during that player’s turn. Moving keeps the bonus. Folding and ending the turn remove it. A newly played card waits until the next turn for the bonus.

The live engine matched the earlier 1,050-game test exactly. There were 525 first-player wins, 519 second-player wins and six draws. Games averaged 9.8 rounds. 19 games reached HP settlement, 4% went past round 15 and none stalled. This replay includes mirrors so it can be compared directly with the earlier test.

## What the simulations suggest

**Lucky Draw repeatedly gets a useful play and a body for the same mana.** Nine of its 20 cards offer Discover. In 400 games it averaged 6.44 choices, most often Scout (775 picks) and Barrier (511). Removing Scout alone still yielded 95.5% wins, while removing Barrier brought wins to 79.3%. Disabling Discover dropped wins from 94% to 22.3%. Disabling only the random stat gains left 90.8% wins. Discover seems to matter more than blind luck or any single reward.

**Wild Leaves spends mana repositioning fragile cards and often runs out of options.** It has 47 printed HP across 20 cards. Lucky Draw has 59. When round 7 began in separate baseline tests, Wild Leaves averaged 2.38 cards on open fields, 5.56 HP on those cards and 1.96 cards in hand. Lucky Draw averaged 4.00, 12.53 HP and 4.77 cards in hand. High Stakes rewards cards that survived. Taking movement away made Wild Leaves even weaker.

**The best movement experiment kept all 20 cards mobile.** Give each side one free move per turn, saving the discount for moves that would cost mana. Replace Eel-Netter, Tusker, Coal Toad and Quickscale with Surveyor, All In, Gull and One Who Fell. Three offer more draws or choices and the fourth adds a stronger body. Alone the swaps won 28.5%, and alone the free move won 28.5%. Combined they won 50.5%, with 6.09 moves per game. The control averaged 2.93 moves. Giving every move away led to 9.53 moves per game.

## Whole-table validation

All experiments below are simulation-only. Every deck played the other five with seats reversed on identical deals. No mirror matches are included in these balance tables. That makes the strongest and weakest lists stand out more than in the earlier replay. Each validation row covers 1,800 games and 600 appearances per deck. Small differences can be sampling noise. AI matches measure outcomes and movement frequency. Human playtesting is still needed to judge enjoyment.

| Rules | Crossroads | Wild Leaves | Steel Rush | Stone Circle | Second Wind | Lucky Draw | Leaf moves¹ | Rounds | Past 15 | First wins |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| tableLive | 38.2% | 11.7% | 67.7% | 45.7% | 43.5% | 93.2% | 3.21 | 9.63 | 2.6% | 48.3% |
| tableMoves | 38.5% | 54.2% | 56.7% | 29.7% | 32.8% | 88.2% | 5.90 | 9.52 | 2.4% | 46.8% |
| tableCost | 48.0% | 48.8% | 71.2% | 35.7% | 34.5% | 61.8% | 6.24 | 9.84 | 3.4% | 44.7% |
| tableCostSmall | 50.5% | 50.0% | 73.2% | 37.2% | 35.2% | 54.0% | 6.33 | 9.8 | 3.4% | 45.3% |
| tableCostHP | 50.3% | 52.3% | 74.2% | 39.3% | 38.2% | 45.7% | 6.27 | 9.73 | 3.2% | 44.4% |

¹ Mean moves per match by Wild Leaves. First wins is the first seat’s share of all wins and draws combined, counting only wins in the numerator.

- **tableLive** uses the current game.
- **tableMoves** adds the first free move and four Wild Leaves swaps described above.
- **tableCost** also increases Discover prices by 1 mana up to the 7-mana cap.
- **tableCostSmall** adds the price increase and removes 1 HP from Discover cards originally costing 3 or less, with a floor of 1 HP.
- **tableCostHP** applies the same price increase and removes 1 HP from all Discover cards, with the same floor.

With tableCostSmall, Wild Leaves won 67 of 120 games against Lucky Draw and 38 of 120 against Steel Rush. Its overall record was 300 wins in 600. Lucky Draw won 324 of 600. Steel Rush took 439 of 600, and the first seat won 815 of 1,800. This is a promising movement test with remaining issues for the rest of the table. Keep the experimental edits out of the default rules for now.

## Controlled changes

Each row has 400 matches, 80 against each of five different opponents. Card edits apply to the named test deck. Offer pool changes and the first paid move discount apply to both players. Extra draws include cards taken via effects, including chosen cards. Results use the same opening seeds across variants, though later random events can diverge.

| Key | Experiment | Wins | Moves | Paid moves | Extra draws | Open-field units entering round 7 | Rounds |
|---|---|---:|---:|---:|---:|---:|---:|
| lucky | Lucky Draw as played | 94% | 0.95 | 0.95 | 4.05 | 4 | 9.29 |
| noDiscover | Remove Discover | 22.3% | 0.53 | 0.53 | 2.75 | 2.85 | 9.61 |
| noSelection | Remove pick-one-of-three deck draws | 90% | 1.14 | 1.14 | 2.33 | 4.1 | 9.35 |
| noLuck | Remove random stat gains | 90.8% | 0.96 | 0.96 | 4.14 | 3.98 | 9.48 |
| randomBuff | Replace Discover with random +1 ATK or HP | 40% | 0.68 | 0.68 | 2.75 | 3.09 | 10.01 |
| noDrawTools | Remove Discover, selected draws and death draws | 7.3% | 0.45 | 0.45 | 0 | 2.58 | 8.99 |
| noScout | Remove Scout from the tactic pool | 95.5% | 1.11 | 1.11 | 2.15 | 4.28 | 8.75 |
| noBarrier | Remove Barrier from the pool | 79.3% | 0.79 | 0.79 | 4.74 | 3.65 | 9.49 |
| noBoth | Remove Scout and Barrier | 89% | 1.02 | 1.02 | 2.42 | 3.9 | 9.27 |
| tax | Discover costs +1 at 2 mana | 87.8% | 0.97 | 0.97 | 4.13 | 3.45 | 9.67 |
| taxAll | Discover costs +1 at all prices | 69.8% | 0.74 | 0.74 | 4.06 | 3.17 | 10.14 |
| cheapLuck | Convert 2-mana Discover to random stat | 81.3% | 0.91 | 0.91 | 3.75 | 3.64 | 9.84 |
| midLuck | Convert Discover at 2–3 mana to random stat | 65.8% | 0.76 | 0.76 | 3.53 | 3.32 | 10.23 |
| swapThree | Replace three low-cost Discover cards | 85% | 1.01 | 0.8 | 3.67 | 3.78 | 9.72 |
| swapFive | Replace five low-cost Discover cards | 80.3% | 0.85 | 0.64 | 3.51 | 3.66 | 10.02 |
| leaves | Wild Leaves as played | 9% | 2.93 | 2.47 | 0.78 | 2.38 | 8.93 |
| rooted | Disable Leaf mobility | 1.8% | 0 | 0 | 0.81 | 2.34 | 8.78 |
| free | All moves cost zero | 44.3% | 9.53 | 0.23 | 0.74 | 2.91 | 8.8 |
| sturdy | Cards with 1–2 HP gain 1 HP | 44.3% | 4.96 | 3.86 | 0.77 | 3.36 | 9.29 |
| strike | Every move pings strongest foe for 1 | 42% | 6.68 | 4.29 | 0.73 | 2.6 | 9.14 |
| veil | Shield on each card’s first move | 55.5% | 9.11 | 6.17 | 0.68 | 2.91 | 9.46 |
| routes | Heal 2 on every move | 10.5% | 3.41 | 2.83 | 0.78 | 2.44 | 9.08 |
| reinforce | Four sturdier replacements | 19.5% | 2.51 | 2.02 | 1.29 | 2.46 | 9.24 |
| refill | Four replacements for hand support | 28.5% | 2.54 | 2.42 | 2.36 | 2.55 | 9.48 |
| scouts | Six replacements including two Cups | 41.8% | 2.66 | 2.54 | 2.77 | 2.71 | 9.96 |
| firstFree | First paid move free each turn | 28.5% | 6.55 | 1.36 | 0.76 | 2.73 | 9.05 |
| firstFreeHP | First free plus +1 HP for 1–2 HP cards | 66.5% | 7.61 | 1.69 | 0.69 | 3.77 | 8.42 |
| firstFreeSmall | First free plus +1 HP for 1 HP cards | 35.5% | 6.84 | 1.47 | 0.77 | 2.86 | 9.07 |
| fragileShield | First move Shield on 1–2 HP cards | 41.3% | 8.42 | 5.31 | 0.74 | 2.89 | 9.66 |
| firstFreeRefill | First free plus four hand support swaps | 50.5% | 6.09 | 1.15 | 2.27 | 2.83 | 9.42 |

## Earlier screening round

Each row has 750 games. The extra tests on top of tableMoves remove 1 HP (tableHP), 1 attack (tableAtk), both (tableBoth) or 1 HP only at original cost 3 or below (tableCheap) from Discover cards, each with a minimum stat of 1.

| Rules | Crossroads | Wild Leaves | Steel Rush | Stone Circle | Second Wind | Lucky Draw | Leaf moves¹ | Rounds | Past 15 | First wins |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| tableHP | 41.6% | 46.4% | 61.2% | 34.0% | 37.2% | 79.2% | 5.92 | 9.83 | 3.2% | 43.7% |
| tableAtk | 43.2% | 43.2% | 60.8% | 35.6% | 40.4% | 76.4% | 5.92 | 9.82 | 2.8% | 45.1% |
| tableBoth | 46.0% | 43.2% | 67.2% | 37.6% | 42.4% | 63.2% | 6.15 | 9.9 | 3.5% | 43.7% |
| tableCheap | 40.8% | 46.0% | 60.0% | 33.6% | 38.4% | 80.4% | 5.92 | 9.84 | 3.3% | 44.7% |
| tableLive | 37.2% | 14.4% | 65.2% | 42.8% | 43.2% | 96.8% | 3.34 | 9.69 | 2.8% | 45.3% |
| tableMoves | 38.0% | 49.2% | 54.0% | 31.6% | 36.8% | 90.0% | 6.06 | 9.78 | 3.2% | 44.5% |
| tableCost | 48.8% | 47.6% | 65.6% | 39.2% | 37.6% | 60.8% | 6.29 | 9.94 | 2.8% | 43.7% |
| tableCostHP | 48.8% | 49.2% | 68.8% | 43.6% | 42.0% | 47.2% | 6.26 | 9.94 | 3.3% | 42.3% |

## Reproduce in Node

```sh
node tools/threepots-fields-lab.js 25 20-10-live 738107
node tools/threepots-fields-deck-lab.js 40
node tools/threepots-fields-deck-lab.js 25 tableLive,tableMoves,tableHP,tableAtk,tableBoth,tableCost,tableCostHP,tableCheap 726480
node tools/threepots-fields-deck-lab.js 60 tableLive,tableMoves,tableCost,tableCostSmall,tableCostHP 1276493
```
