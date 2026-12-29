# Three Fields · Scout and Barrier

[All comparisons](threepots-fields-tactics-results.md) · [Rules](threepots-fields-tactics.js) · [Match runner](threepots-fields-tactics-run.js) · [Report generator](threepots-fields-tactics-report.js)

**My pick for a human playtest is Scout alone. Keep Barrier and repeat Discover as they are.** Scout changes what a cheap deck can do when it would otherwise run out of cards. The Barrier change hits other decks hard, especially Lucky draw. Combining the changes makes aggressive decks that already win often even stronger. No proposal has been applied to either game.

## The four options

Across 2,016 games per rule for Open Hand against the 14 other lists, the two sets of shuffles agreed on the ranking. All win-rate changes below are paired against current rules.

| Rule | Open Hand wins | Change ± approximate 95% margin | Repeat Discover picks per game | Turns ended empty |
| --- | ---: | ---: | ---: | ---: |
| Current | 84.9% | — | 1.84 | 15.0% |
| Scout | 72.9% | −12.1 ± 1.9 pp | 1.84 | 25.6% |
| Barrier | 85.2% | +0.2 ± 1.8 pp | 1.66 | 10.4% |
| Both | 64.8% | −20.1 ± 2.3 pp | 1.62 | 26.2% |

**Scout preserves the movement decision.** The original list generated 3,719 repeat choices under current rules and 3,714 with Scout alone. Open Hand actually moved slightly more often (5.31 to 5.46 times per game). It still finds answers by visiting new pots. It just has to wait for a draw to get the card it chose. It ended more turns empty-handed, a meaningful cost for a list with 14 cards priced at one or two mana.

**Barrier alone has no clear effect on Open Hand.** Under current rules, 3,554 of its 5,013 Barrier picks protected the source. Once self-protection became illegal, the pilot could often take a draw instead. Scout picks rose from 2,950 to 4,925. This is why forbidding the pilot from taking Barrier in the previous study gave a different result. In the actual redesign, new legal tactics fill the offer.

**Both changes give the strongest reduction against the original list.** Adding Barrier to the new Scout took away another 8.0 ± 2.2 points. Open Hand still beat 11 of 14 opponents, but lost hard to Steel rush and Wounded prey, winning only 45 of 144 games against each. Scout alone brought those same matchups to 70 and 55 wins. The combined rules move a lot of power toward cheap damage.

## Other decks

The combined rules helped Stone circle, Second wind and Last Call, but one matchup shows the risk. Lucky draw won 65 of 144 games against Steel rush before the changes, 47 with Scout alone and only 27 with both. Each starter played 864 games per condition. Fresh starter deals confirmed the movement in the full league.

| Starter | Current | Scout | Barrier | Both |
| --- | ---: | ---: | ---: | ---: |
| Crossroads | 48.6% | 50.3% | 52.0% | 55.1% |
| Wild leaves | 45.6% | 44.2% | 39.5% | 39.7% |
| Steel rush | 69.3% | 72.6% | 71.5% | 75.2% |
| Stone circle | 37.2% | 37.6% | 42.0% | 42.1% |
| Second wind | 47.3% | 46.4% | 53.2% | 53.6% |
| Lucky draw | 66.0% | 62.5% | 52.3% | 42.8% |
| Last Call | 35.5% | 36.0% | 38.9% | 40.7% |

**Scout alone has a cost.** The spread between the strongest and weakest starter widened from 33.8 to 36.6 points. Steel rush gained 3.2 ± 1.8 points and Open Hand still won 72.9% of its broader schedule. I would test Steel rush alongside Scout before shipping the change. None of these proposals fixes the existing second-player advantage. The first player won between 41.9% and 43.2% across the starter tests. Mean game length stayed between 9.66 and 9.79 rounds.

Against the other 13 non-Open-Hand lists, Lucky draw went from 59.3% to 57.5% with Scout alone and 41.5% with both. Its nine Discover cards rely on protection. In the full league it used 1,969 of 2,647 Barriers on the source. Lantern Fleet also went from 40.4% to 34.6% with both when excluding Open Hand, while Wounded prey rose from 73.9% to 77.9%. The [full results](threepots-fields-tactics-results.md) include every deck and the separate starter league.

## What an opponent could build next

On a third set of fresh deals, **a four-card rebuild reached 80.4% with both changes enabled**. On those same deals the original list won 60.9%. That's a paired advantage of 19.4 ± 4.9 points over the original. Refill has only three Discover cards. Two Farewell draws, a conditional Wake draw and another choice from the top three help keep its hand full. With both rules, it ended 11.7% of turns empty, compared with 27.0% for the original. The cards also have different bodies and other traits, so these tests cannot isolate one specific draw effect.

Changing two global tactics leaves a strong alternative available. My next balance investigation would test the cheap damage and alternative draw cards in Refill against Wounded prey and Steel rush. The immediate playtest question for Scout is whether choosing the next draw feels worth an extra prompt. The pilot selected the second card 749 times in 1,472 Scout resolutions under Scout alone, so the choice often changed the next draw.

## Confidence in the result

On a separate sample, changing how highly the Dealer valued Scout moved the original deck between 64.3% and 69.3% under both changes. The current deck won 87.4% on those deals. The combined change still had a large effect across those assumptions. The **number of Scout selections** was much less stable. A low valuation resulted in 12 picks across 672 games and a high valuation produced 1,770. The simulation gives stronger evidence about deck strength than about how often people would choose the new tactic.

## Exactly what changed in the lab

| Condition | Scout | Barrier |
| --- | --- | --- |
| Current | Draw one card. | Give Shield to the lowest-HP unshielded ally here, including the source. |
| Scout | Look at the top two cards. Keep one on top and put the other on the bottom. | Current |
| Barrier | Current | Give Shield to the lowest-HP **other** unshielded ally here. |
| Both | Choose the next draw. | Protect another ally. |

Scout gives no immediate draw under the proposal. The player commits to Scout before seeing either card. The game offers it only with at least two cards left in the deck. Barrier excludes the card that triggered Discover, skips other shielded allies and uses leftmost order on ties. It drops out of the offer pool if there is no eligible target. I treated these as eligibility rules for useful choices, consistent with conditional tactics such as Spark. The lab shuffles the ordinary tactic pool once, skips newly ineligible entries, then offers up to three. If only two remain, the player sees two. This differs from the [earlier pilot restrictions](threepots-fields-open-hand.md), which forced the pilot to decline choices without replacing them.

Every change applies symmetrically to both seats. **Repeat Discover stays active in all runs.** Each unit may trigger on its first visit to each pot. Moving and folding leave the visit history intact. Option A, all costs, all card stats, High Stakes, redraws, the Coin and starting bonuses stay fixed. The lab works with private copies of the local engine and Dealer. Neither game loads these experiments.

## What the comparisons can tell us

- **Full league.** The 15 original lists play every other list under all four conditions. Seven decks contain no Discover. Those 21 pairings serve as negative controls. Their results and recorded events must be identical across conditions. The tables also isolate the 14 opponents playing each other without Open Hand and the seven starter decks playing each other.
- **Extra Open Hand sample.** Fresh shuffles against the same 14 opponents check the result outside the first sample. In the league Open Hand is the second seat in every matchup. It is the first seat in the extra sample. Combined rates use both batches, matching each pair of deals to the same opponent and starting order.
- **Starter confirmation.** A separate 48 shuffles per starter pairing supplement the original 24. Starter figures use only these seven decks.
- **Rebuilding.** Two alternatives each replace four of Open Hand's 20 cards and keep the mana cost and suit of each slot. Travelers swaps Ink Master, Cook, The Old Hand and Ticket Man for Sword Planter, Wake Scribe, White Stag and Scaled Lancer. Refill swaps Lodger, Ink Master, Cook and The Old Hand for The Swarm, Sackhead, Wake Scribe and Hush Owl. Each uses the same fresh deals as an unchanged Open Hand. These examples cover two ways to adapt. Other strong rebuilds may exist.
- **Uncertainty.** Each condition gets the same seeded shuffles, random streams and starting orders. Play diverges once decisions change. Rates count draws in the denominator. Paired win-rate changes average both starts within a shuffle and weight opponents equally. The approximate 95% margins estimate variation across shuffles within opponents. They do not cover uncertainty about the opponent mix, the AI or human behavior. Individual matchup rows are exploratory and uncorrected for multiple comparisons.

## How the Dealer handles Scout

The existing Dealer values a card in hand at 2.25 and an unknown future Discover at 3.2. Rearranging a hidden deck adds no immediate material. I assigned the new Scout a provisional selection value of 1.35 before revealing the pair. After choosing it, the pilot ranks the two cards by cost, estimated next-turn mana, stats, mobility, protection, card access and possible immediate answers. The pilot sees only the offered pair. As with other draws, later planning masks the deck, so the pilot cannot fully exploit remembering a selected card for a second draw effect that turn.

I repeated the combined rules with Scout valued at 0.4 and 2.1, reduced the credit for future Discover to 2.1 in a separate run, and tested exact next-turn starting mana with the Coin cap in place of the simple turn-based estimate. The [last table](threepots-fields-tactics-results.md#how-much-the-ai-valuation-matters) shows how these changes affected choices and wins.

## Reproduction

Run from the main project in PowerShell. The worker count affects scheduling only. The report generator checks pairings, seats, counter totals, source exclusions, Scout resolution and unchanged non-Discover matchups. The [rule tests](threepots-fields-tactics-check.js) exercise real plays, moves, folds, repeats, both seats, hidden-card access and the last two cards in a deck.

```powershell
node tools/threepots-fields-tactics-check.js
$run = 'tools/threepots-fields-tactics-run.js'
$out = (New-Item -ItemType Directory -Path (Join-Path $env:TEMP ([guid]::NewGuid()))).FullName
node $run 24 193864 8 league > "$out/league.jsonl"
node $run 48 442771 3 open > "$out/open.jsonl"
node $run 16 890173 4 rebuild > "$out/rebuild.jsonl"
node $run 24 693281 5 value > "$out/value.jsonl"
node $run 48 175679 6 starters > "$out/starters.jsonl"
node tools/threepots-fields-tactics-report.js "$out/league.jsonl" "$out/open.jsonl" "$out/rebuild.jsonl" "$out/value.jsonl" "$out/starters.jsonl"
```
