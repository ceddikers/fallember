# Three Fields · Why Open Hand wins

[Option A](threepots-fields-suit-study.md) · [Test deck](threepots-fields-suit-lab.js) · [Match runner](threepots-fields-open-hand.js) · [Checks](threepots-fields-open-hand-check.js)

**Open Hand was favored against every opponent in the fresh sample, winning 953 of 1,120 games (85.09%).** It won 79.46% starting and 90.71% going second. This is a legal custom test list. It has no special AI, hidden card access or deck-specific bonuses. The investigation leaves every card, the Coin and both live games alone.

## What keeps the deck ahead

1. **A cheap play can buy several decisions.** Fourteen cards cost one or two mana. All In is a two-mana 2/1 and Fair and Foul a three-mana 3/2. Each can Discover on deployment, then again when entering each new pot. A move normally costs one mana. A trip across the board can yield three tactics from a single card while helping contest another pot.
2. **The pilot can choose between keeping a unit and refilling its hand.** Barrier gives Shield to the lowest-HP unshielded ally in the pot, which can be the fragile traveler itself. Scout draws another card. Open Hand often has enough mana left to play that draw. Barrier was chosen more often, but giving up Scout hurt more. The two options can cover for one another. When the pilot declined Barrier, Scout picks rose from 1,729 to 2,911.
3. **The printed damage matters.** Barber and Ash Painter can still finish an enemy on 1 HP. Bath Attendant can exploit the wound from a nonlethal Blade. Turning off Volley, Hunt and Chase cost 16.16 percentage points on fresh deals, even with all the card selection intact. A deck that spent every slot generating more choices would give up real board control.

The first sample had 5,162 Discover picks in 896 games. All In generated 1,560 and Fair and Foul generated 1,402, or 57.4% together. Fresh deals produced 6,387 picks in 1,120 games (5.70 per game). The same pair accounted for 3,582 (56.1%). Moving generated 2,031 of those choices. The pilot selected Barrier on 2,679 of 3,533 offers and Scout on 1,729 of 3,584. Together they took 69.0% of all picks.

## Fresh comparisons

Each row plays the same 1,120 games. Differences are relative to the unchanged deck. The first three rows show the large loss from replacing the two mobile Discover cards or removing only their Discover effect. Each individual card costs the deck about 9.6 points when its Discover is turned off. There is little evidence to single one out.

| Fresh comparison | Wins | Draws | Win rate | Change ± margin (pp) |
| --- | ---: | ---: | ---: | ---: |
| Open Hand | 953 | 0 | 85.09% | — |
| Replace both Discover Leaves | 722 | 2 | 64.46% | −20.63 ± 2.98 |
| Disable Discover on both Leaves | 703 | 1 | 62.77% | −22.32 ± 3.07 |
| Disable Discover on All In | 846 | 2 | 75.54% | −9.55 ± 2.43 |
| Disable Discover on Fair and Foul | 846 | 0 | 75.54% | −9.55 ± 2.34 |
| Disable movement on both Discover Leaves | 819 | 1 | 73.13% | −11.96 ± 2.74 |
| Allow each Discover Leaf just one trigger | 817 | 0 | 72.95% | −12.14 ± 2.57 |
| Limit All In to one trigger | 904 | 0 | 80.71% | −4.38 ± 1.98 |
| Limit Fair and Foul to one trigger | 917 | 1 | 81.88% | −3.21 ± 1.80 |
| Decline Barrier | 875 | 3 | 78.13% | −6.96 ± 2.51 |
| Decline Scout | 802 | 1 | 71.61% | −13.48 ± 2.49 |
| Decline both | 627 | 0 | 55.98% | −29.11 ± 3.06 |
| Disable Volley, Hunt and Chase | 772 | 1 | 68.93% | −16.16 ± 2.96 |

Limiting repeats reduces total Discover choices from 6,387 to 4,517. Movement remains legal. There were still 5,247 moves, down from 5,889. Removing movement from just these two units produced a similar win rate, although it also changes their positioning. Losing the initial Discover as well costs another ten points.

## When do Scout and Barrier matter?

| Choice restriction | Wins | Draws | Win rate | Change ± margin (pp) |
| --- | ---: | ---: | ---: | ---: |
| Open Hand | 953 | 0 | 85.09% | — |
| Decline Barrier on moves | 945 | 0 | 84.38% | −0.71 ± 1.57 |
| Decline Scout on moves | 911 | 0 | 81.34% | −3.75 ± 1.79 |
| Decline both on moves | 868 | 1 | 77.50% | −7.59 ± 2.27 |
| Decline both on plays and replays | 746 | 2 | 66.61% | −18.48 ± 2.85 |

On a move, Scout was picked 679 times and Barrier 670 times. On a play from hand the counts were 1,050 and 2,009, respectively. Giving up Barrier only on moves had a small, uncertain effect. Declining both on moves still left Open Hand winning 77.50%. Giving them up only on plays from hand, including replays, had a much larger total effect. Plays provided 4,356 opportunities against 2,031 on moves, so these totals do not measure strength per offer.

## Design recommendation

**Test a version of Scout that improves the next draw while keeping hand size fixed.** Look at the top two cards, choose one to leave on top and put the other on the bottom. Offer Scout only when at least two cards remain. This keeps the decision about what is needed next and gives Signalman a distinct reason to be in the deck. First compare it with unchanged Scout and the once-per-card limit, keeping Barrier, movement, mana and the Coin fixed. The proposed Scout text has yet to be simulated.

I would keep the two travelers mobile and preserve the reward for reaching a new pot during that test. The one-use cap alone still left a 72.95% deck and cost it a reason to move. I would also include the other Discover lists and test a rebuilt Open Hand. A change to Scout affects several decks, and a weaker list may rely on it more. Before adopting a wider change, check whether the extra card selection slows turns in human games and whether the deck still runs away with slow matchups.

## Why compare card swaps with ability changes?

The first sample uses 896 games per row. Each replacement has the exact mana cost and suits of the card it replaces. All decks are legal, and the original and replacement cards occupy the same shuffle slots.

| Swap out | Wins | Draws | Win rate | Change ± margin (pp) |
| --- | ---: | ---: | ---: | ---: |
| Open Hand | 766 | 1 | 85.49% | — |
| Both mobile Discover cards | 593 | 1 | 66.18% | −19.31 ± 3.23 |
| All four stationary Discover cards | 765 | 0 | 85.38% | −0.11 ± 2.68 |
| All six Discover cards | 617 | 0 | 68.86% | −16.63 ± 3.38 |
| Signalman | 703 | 1 | 78.46% | −7.03 ± 2.50 |
| All six Discover cards and Signalman | 553 | 0 | 61.72% | −23.77 ± 3.57 |
| Barber, Bath Attendant and Ash Painter | 648 | 1 | 72.32% | −13.17 ± 3.12 |
| Cold Blades, Brood Tamer and Glassblower | 769 | 1 | 85.83% | +0.33 ± 2.71 |

- **Mobile** replaces All In with Storm Dancer and Fair and Foul with Stilt Walker.
- **Stationary** replaces Ink Master with Sword Planter, Cook with Wake Scribe, The Old Hand with White Stag and Ticket Man with Scaled Lancer.
- **Signalman** becomes Gleaner. The six-card and seven-card tests combine the swaps above.
- **Damage** replaces Barber with Duskwing, Bath Attendant with Sword Planter and Ash Painter with Ash Jackal.
- **Shield** replaces Cold Blades with Ring Walker, Brood Tamer with Wake Scribe and Glassblower with Millstone Man.

The stationary swap barely moves the result. Those replacements gain stats and can still draw with Wake Scribe. The Shield replacements still have access to Barrier. To measure the value of each original ability, the second pass holds attack, HP, mana and the rest of the deck fixed. It uses identical starting deals.

| Diagnostic change | Wins | Draws | Win rate | Change ± margin (pp) |
| --- | ---: | ---: | ---: | ---: |
| Open Hand | 766 | 1 | 85.49% | — |
| Disable all six Discover effects | 407 | 1 | 45.42% | −40.07 ± 3.60 |
| Disable Discover on both Leaves | 563 | 1 | 62.83% | −22.66 ± 3.27 |
| Disable the four stationary Discovers | 640 | 0 | 71.43% | −14.06 ± 3.10 |
| Disable Signalman’s top-three draw | 713 | 0 | 79.58% | −5.92 ± 2.47 |
| Disable Discover and Signalman’s draw | 334 | 0 | 37.28% | −48.21 ± 3.56 |
| Disable printed Shield, Fortify and Shatter | 678 | 0 | 75.67% | −9.82 ± 2.96 |
| Disable Volley, Hunt and Chase | 628 | 0 | 70.09% | −15.40 ± 3.29 |
| Disable Crossing strikes | 692 | 1 | 77.23% | −8.26 ± 2.61 |
| Disable all seven Leaves’ movement | 462 | 0 | 51.56% | −33.93 ± 3.66 |
| Disable Blade and Cup on Open Hand alone | 540 | 1 | 60.27% | −25.22 ± 3.75 |
| Disable all choice, Shield and damage traits tested together | 51 | 0 | 5.69% | −79.80 ± 2.73 |

The stationary Discover text is worth about 14 points in this list even though the replacements recovered that loss. That distinction matters when evaluating an actual deckbuilding decision. Likewise, removing all six Discover effects from the original bodies gave 45.42%, while a legal rebuild without Discover reached 68.86%.

The movement test removes the ability to move from Open Hand's Leaves. The suit test removes its Blade and Cup triggers while opponents keep theirs. That differs from the [earlier symmetrical test](threepots-fields-suit-study.md), where disabling those suits for everyone still yielded 83.5%. The combined trait test covers Discover, Deal, Shield, Fortify, Shatter, Volley, Hunt, Chase and Strike. Other traits, suit effects and movement remain. The losses from different tests overlap and cannot be added.

## Matchups on fresh deals

Each cell gives Open Hand wins out of 80. The individual rows are noisier than the combined results. Wounded prey and Steel rush gave it the closest games. Wounded prey went from losing 55 games to losing 38 with repeat Discover capped and 21 with the mobile pair replaced. Stone circle still lost 67 games with the cap. There is a risk of widening the gap between opponents.

| Opponent | Base | Swap pair | Once each | No Scout | No Barrier | Neither pick | No Volley, Hunt or Chase |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Crossroads | 71 | 51 | 68 | 63 | 68 | 48 | 55 |
| Wild leaves | 72 | 52 | 59 | 54 | 64 | 40 | 65 |
| Steel rush | 56 | 33 | 50 | 40 | 60 | 22 | 42 |
| Stone circle | 78 | 68 | 67 | 66 | 66 | 58 | 66 |
| Second wind | 71 | 60 | 60 | 64 | 66 | 51 | 61 |
| Lucky draw | 64 | 47 | 53 | 52 | 57 | 41 | 57 |
| Last Call | 74 | 64 | 69 | 69 | 72 | 61 | 69 |
| Wake Guard | 73 | 60 | 62 | 67 | 65 | 58 | 61 |
| Harbour Watch | 66 | 51 | 52 | 60 | 66 | 47 | 65 |
| Lantern Fleet | 75 | 64 | 66 | 63 | 71 | 60 | 69 |
| Full cups | 71 | 57 | 60 | 62 | 63 | 57 | 59 |
| Wounded prey | 55 | 21 | 38 | 32 | 47 | 10 | 26 |
| Blade and Cup | 61 | 43 | 53 | 47 | 50 | 35 | 30 |
| Stone and Cup | 66 | 51 | 60 | 63 | 60 | 39 | 47 |

## How to reproduce

The four batches ran 7,168, 10,752, 14,560 and 5,600 games, respectively. Each pair of batches repeats one baseline to check determinism. The two baseline replays matched every result, leaving **36,064 games across distinct test conditions and deals** after removing 896 and 1,120 duplicate control runs from 38,080 executions. The second seed supplies fresh shuffles. The last batch tests the same deals as the third.

Both players use the current Dealer under Option A, including the updated Blade forecast. The 14 opponents are equally weighted. Each deal plays out twice with Open Hand starting once and replying once. Every variant starts from the same per-seat shuffle and random seeds. Redraw decisions, later draws and game paths can diverge. Win rates count outright wins, including draws in the denominator. The approximate 95% margins for differences use the paired change averaged over the two starts per deal, with sampling variance calculated within each opponent. These exploratory comparisons share controls and have no correction for multiple tests.

Private test cards affect only Open Hand. Opponents retain the original versions of shared cards. The once-per-card tests mark the other pots spent for a particular Leaf after its first real Discover. Before that trigger, the Dealer may still plan for repeats. Choice restrictions simply ask this pilot to pick something else from the same three offers. They give no rerolls or replacement options. A redesigned pool could perform differently. These numbers describe this Dealer and the specified opponents. Human play, other custom lists and players adapting to a rule change remain unmeasured.

```powershell
node tools/threepots-fields-open-hand-check.js
$run = 'tools/threepots-fields-open-hand.js'
$out = (New-Item -ItemType Directory -Path (Join-Path $env:TEMP ([guid]::NewGuid()))).FullName
node $run 32 729183 5 > "$out/swaps.jsonl"
node $run 32 729183 5 'textDiscover,textMobile,textStationary,textSignal,textChoices,textShield,textDamage,textStrikes,textMovement,textSuits,textAll' > "$out/isolate.jsonl"
node $run 40 276143 7 'mobile,textMobile,textAllIn,textFair,textMobileLeaf,once,onceAllIn,onceFair,skipBarrier,skipScout,skipBoth,textDamage' > "$out/fresh.jsonl"
node $run 40 276143 5 'moveSkipBarrier,moveSkipScout,moveSkipBoth,playSkipBoth' > "$out/crossings.jsonl"
```

Each JSON result includes the original card IDs, replacement stats, win and draw counts, outcomes by opponent and starting seat, and Discover sources, offers and picks. The worker count only partitions the schedule.
