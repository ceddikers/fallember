# Three Fields · Blade and Cup

[Trial tables](threepots-fields-suit-results.md) · [Simulation code](threepots-fields-suit-lab.js) · [Previous AI study](threepots-fields-ai.md)

**Option A was selected and implemented in both projects.** Its study name is `triage`. This report records the original v20 comparison. Throughout the tables, `live` means the former rules. The current game also updates the Dealer's threat forecast for the new Blade. The Coin and card costs are unchanged. See the [Open Hand investigation](threepots-fields-open-hand.md) for the next round of tests.

## Original recommendation

**Playtest the nonlethal cut and the wounded-ally buff together.** Leave the five proposed mana increases out of the first playtest. Keep the current game available as the control. The text I would put in the suit tooltips is short.

| Suit | Proposed effect on Arrival |
| --- | --- |
| Blade | Deal 1 to the highest-HP enemy here if it has 2+ HP. Skip Stone. |
| Cup | Give your lowest-HP wounded **other** ally here +1/+1. |

Blade can prepare a kill, enable Rush or Hunt, or remove a Shield from a target with at least two current HP. The suit by itself cannot clear the last HP. Printed damage still can. Cup saves and strengthens an exposed unit. It can reward escaping a closed pot with a wounded Leaf. A healthy ally gets nothing. The arriving Cup cannot buff itself. Both effects remain automatic on each card's first visit to a pot, before printed abilities.

This choice creates a decision for the defender. A wound left by an enemy Blade is also a potential target for your Cup. The attacker has a reason to spend a second action to finish the job. My main concern is how often Cup has no eligible target, especially in an opening hand.

## What changed in the fresh-deal test

These are new deals, separate from the first screen. All five rows use the same shuffles. Each row has 1,248 games for the custom Blade and Cup deck against the other 13 original lists and 2,016 games between the seven starters. Starter spread measures the gap between the highest and lowest starter win rates. Rounds and first-player results are from the starter league.

| Proposal | Blade and Cup wins | Starter spread | First wins | Mean rounds |
| --- | ---: | ---: | ---: | ---: |
| Live | 91.3% | 53.8 pp | 44.6% | 8.93 |
| Finish a wounded enemy and buff a wounded ally (`wounds`) | 70.0% | 34.4 pp | 44.1% | 10.19 |
| Cheap cards require wounds, expensive cards get stronger effects (`veterans`) | 67.0% | 50.9 pp | 43.5% | 9.47 |
| **Nonlethal cut and wounded ally (`triage`)** | **63.5%** | **27.1 pp** | **41.2%** | **9.81** |
| Same rule plus five mana increases (`priced`) | 63.7% | 28.6 pp | 42.7% | 9.85 |

**Why this one?** The nonlethal cut dropped the custom deck from 1,139 wins to 792. The paired change was −27.8 ± 3.0 percentage points. The old deck still has a reason to exist. It beat Lucky Draw in 57 of 96 but lost to Wounded Prey in 65 of 96 and Steel Rush in 58 of 96. Its win rate when starting was 55.9%, against 71.0% when going second.

- **The finisher** keeps the immediate kill, but it needs someone else to open a wound first. Its average starter matchup was about as close as the nonlethal proposal. Second Wind fell to 40.5%, and its moving Blades and Cups triggered less often. This would be my second playtest if players miss killing with Blade.
- **The mana threshold** rewards paying for a big card and retains most movement triggers. Steel Rush still won 75.9% while Stone Circle won 25.0%. It also adds a second rule to each tooltip.
- **The five increases** changed the original deck's result by just three wins. They did improve average starter matchup closeness and took 6.3 ± 2.7 points off Open Hand. I would test these costs individually so we know which cards actually warrant a change.
- **The per-pot cap** left the original list at 83.7% in the exploratory screen. A cap still gives each cheap body a large first effect in each pot. The similar single-target approach landed at 84.6%. Neither justified the longer validation run.

### Starter win rates

| Deck | Live | Nonlethal Blade and wounded Cup |
| --- | ---: | ---: |
| Crossroads | 40.1% | 49.5% |
| Wild Leaves | 26.7% | 46.0% |
| Steel Rush | 74.7% | 64.9% |
| Stone Circle | 20.8% | 37.8% |
| Second Wind | 71.2% | 47.7% |
| Lucky Draw | 72.6% | 64.2% |
| Last Call | 43.8% | 38.9% |

Mean distance from an even matchup fell from 26.0 to 13.0 points. Wild Leaves went from 7 to 40 wins out of 96 against Steel Rush. Stone Circle went from 3 to 33 against Second Wind. There are still rough matchups. Stone Circle won just 19/96 against Lucky Draw. Last Call needs a separate look.

### What the win rates hide

- **Tempo.** Games finishing by round six fell from 11.4% to 1.9% in the starter league. The first pot still predicted the winner 75.7% of the time, compared with 76.9% live. The price of the closer matchups is a slower opening. Check whether players still feel able to race.
- **Activity.** Starter movement rose from 5.90 to 7.24 moves per game. However, only 603 of 1,173 moving Blade or Cup Arrivals triggered a suit benefit, down from 1,332/1,442. Printed movement abilities still work. Cup found a wounded target on 6,509 of 15,951 Arrivals (40.8%). That is a serious risk for players who enjoy frequent triggers.
- **Initiative.** The first player won 830/2,016, down from 900/2,016. The paired difference is −3.5 ± 2.5 points. In a separate test I removed the responder's Coin while keeping these two suit changes. First-player wins rose to 46.2% (+5.0 ± 2.7 points), but the original Blade and Cup list rose to 67.6%. That trades one improvement for another problem. I would keep the Coin for the first suit playtest.
- **The rest of the field.** In a complete 15-deck round robin, each list played 1,344 games. Including Open Hand changes the original deck's opponent mix and brings it to 61.1%. Wounded Prey climbed from 53.6% to 69.2%, Full Cups dropped from 66.4% to 43.4%, and Lantern Fleet dropped from 48.7% to 36.9%. Stone and Cup held close to 54%. Movement and healing lists should be part of the playtest.

## What the larger test says about Open Hand

Open Hand won 1,185/1,344 games with live rules and 1,143/1,344 with the nonlethal Blade. The five cost changes brought that down to 1,058/1,344. Most importantly, **Open Hand still won 1,122/1,344 (83.5%) with both suit triggers switched off**. These are fresh shuffles against the same 14 opponents in each test.

That result separates two problems. Blade and Cup are responsible for a large part of the original deck's advantage. Something else can also make a custom deck oppressive. Discover, Shield, efficient bodies and movement all coexist in this new list. We have not isolated which of them explains the result. I would keep the list as a benchmark and swap one package at a time before nerfing any of those mechanics.

## What a human playtest should resolve

1. **A wounded survivor.** Play an ordinary Blade against a two-HP card. The defender is left on one. A separate attack can finish it. Barber's printed Volley can still do the job if that defender is alone. Against two enemies, the extra damage is uncertain. Does the defender get a meaningful chance to respond often enough?
2. **An ally to save.** A 1/3 Pilot takes one damage. Lantern Moth enters. Cup turns the wounded 1/2 into a 2/3 with four maximum HP. Moth then heals it to 2/4. Healing removes the wound, so a second Cup needs a different target or another injury. Is it obvious which card will be buffed before committing?
3. **An empty pot.** Cup has no automatic self-buff there. The player can deploy for its printed effect, hold for a wounded ally or move a wounded Leaf into the pot first. Does that make too many opening Cups feel blank?
4. **A healthy alternative.** If the nonlethal Blade feels frustrating against one-HP units, try the wounded-target finisher next. It keeps the satisfaction of a direct suit kill but requires a prior wound.

Before a live change I would want human feedback on those four situations, especially whether the damaged condition is readable and whether surrendering the immediate kill still feels like a Blade. There is no human playtest or telemetry in this report.

## Why test these changes?

The current Blade cut deals two damage to the highest-HP non-Stone enemy in the pot. Out of 46 one- and two-mana collectibles, 38 lack Stone and printed Shield. Ten of those have one HP, 22 have two. A two-damage cut covers **32 of 38** printed bodies where a one-damage cut covers **10**. These are starting stats. Current HP, target competition and Shield decide actual kills.

The current Cup gives every friendly card here +1/+1, including itself. Play three Cups into an empty pot, ignoring printed abilities. They grant **six** permanent bonuses, one on the first play, two on the next, three on the last. The first Cup has grown by +3/+3 before it ever needed to attack. Cutting the self-buff still leaves three bonuses. A single-target rule gives two.

The custom Blade and Cup deck has 15 cards costing at most two mana and 19 of its 20 cards carry one of these suits. Those cards still have printed abilities. The size of the suit effect, how often it fires and what it costs to put the unit in play can all matter.

### Lessons from other games

- **Check the health of actual targets.** Wizards describes how Shock changes value between sets full of two-toughness and three-toughness creatures. Its Ward article also explains why removal needs to let a trailing player catch up while leaving room to build a board. That prompted the printed-HP count, a nonlethal cut and an outnumbered condition. [Magic design article](https://magic.wizards.com/en/news/making-magic/price-progress-grading-homework-2012-11-05) · [Introducing Ward](https://magic.wizards.com/en/news/card-preview/introducing-ward-2021-03-25)
- **Test the price of the whole card.** Hearthstone raised Big Game Hunter from three to five mana because removal attached to a minion was too efficient. That motivated testing a cost increase on a small group with strong printed effects and a separate reduction to cheap units' HP. [Keeping Hearthstone Fresh](https://hearthstone.blizzard.com/en-gb/news/20097355/keeping-hearthstone-fresh-4-20-2016)
- **Reward setup.** Hearthstone gave Lamplighter a fixed payoff for playing an Elemental on the previous turn. I tested whether damage that both players can see could create opportunities for either suit. [Hearthstone 31.0.3](https://hearthstone.blizzard.com/en-gb/news/24161533/3103-patch-notes)
- **Check the cost of a trigger limit.** Marvel Snap capped Lockjaw's swaps at one per turn to curb repeated cheap triggers. It later lifted that cap after the card moved to a higher cost. That suggested measuring how many movement-based Arrivals still do something alongside the win rates. [April patch](https://marvelsnap.com/patch-notes-april-18-2023/) · [July update](https://marvelsnap.com/july-18th-balance-updates/)

These are precedents for choosing experiments. The recommendations in this study come from Three Fields matches.

## Study size

**57,024 games** across the preliminary screen (18,432), fresh trials with the finalists and controls (24,384), remaining matchups for the complete 15-deck league (10,944) and a separate Coin check (3,264). These are game runs, with many replays of the same shuffles. The screen used 12 paired deals per matchup. The larger tests used 48 paired deals per matchup, or 96 games.

I prioritized the cheap mixed deck's win rate, the spread between starters, individual matchup extremes, opening advantage, game length and whether there were still meaningful opportunities for both suits. I selected the three suit finalists after seeing the screen. I added the five-card price test to challenge the leading proposal on fresh deals. The complete round robin compares the live rules with that proposal only. The Coin sensitivity test followed the initiative finding.

## Rules tested

Default target order is highest current HP among eligible non-Stone enemies for Blade and lowest current HP among eligible **other** allies for single-target Cup. Ties go left to right. A buff adds one attack, one current HP and one maximum HP permanently. It preserves missing health. A wounded card has less than its maximum HP. Shield absorbs a hit. All of these are local to the pot.

| Lab name | Blade | Cup |
| --- | --- | --- |
| `live` | Deal 2 | Buff the whole row including the arriving card |
| `soft` | Deal 1 | Buff all other allies |
| `focus` | Deal 1 | Buff one ally |
| `limit` | Deal 1, once per pot per turn | Buff all other allies, once per pot per turn |
| `wounds` | Deal 2 to a wounded enemy | Buff one wounded ally |
| `support` | Deal 1 if another ally is here | Buff one ally that is no longer fresh |
| `price` | Deal 1 below three mana, otherwise 2 | Buff one ally below three mana, otherwise all others |
| `contest` | Deal 1 if outnumbered here before entry | Buff one ally if any enemy is here |
| `off` | Disabled for comparison | Disabled for comparison |
| `company` | Deal 1 with another Blade here | Buff one other Cup |
| `triage` | Deal 1 if the target has at least 2 HP | Buff one wounded ally |
| `veterans` | At 1–2 mana the highest-HP target must be wounded to take 1. At 3+ deal 2 | At 1–2 mana buff one wounded ally. At 3+ buff one ally |
| `lean` | As focus | As focus. Cheap cards of either suit lose 1 printed HP, minimum 1 |
| `tariff` | As focus | As focus. Eight printed costs increase by one |
| `duel` | Deal 1 if the target has at least 3 HP | Buff one ally with 2 HP or less |
| `rescue` | Deal 1 if the target has at least 2 HP | Buff one ally if any enemy is here |
| `priced` | As triage | As triage. Five printed costs increase by one |
| `noCoin` | As triage | As triage. Only this separate sensitivity check removes the responder's Coin |

All prices refer to the arriving card. Cheap means one or two mana. The two counters in `limit` are independent and only spent when a target is found. Every card still spends its own first visit to that pot, even when no suit target is available. A return to the same pot cannot retrigger it. Moving or replaying into a new one can. Printed abilities still resolve in the usual order after suit effects.

- **Eight price changes** apply to Barber, Ash Painter, Cold Blades, Bath Attendant, Cook, Bell Boy, Brood Tamer and Climber. This checks whether cutting down the number of efficient plays per turn helps the simpler single-target rule.
- **Five price changes** move Ash Painter, Bath Attendant, Ink Master, Cook and Signalman from two to three mana. These combine damage or card selection with a suit. This test was added after screening to probe whether those effects also need their own price adjustment. It is a package test and cannot identify each card's contribution.

## Opponents and method

The [existing 14 lists](threepots-fields-catalog.md) are unchanged. Every starter faces all six others. The cheap Blade and Cup deck plays the other 13 lists. The new **Open Hand** list plays all 14, including Blade and Cup. I chose its cards before screening, using the previous card study. It combines six Discover cards, one top-three draw, movement, Shield and printed damage. Fourteen cards cost two or less and 15 carry Blade or Cup.

```text
xLodger xBarber xFigure cLamp xPost xAllIn xInk xCook xSignal xClimber
bCold xBath xPainter xTamer xDealer xWeather xSkiff xDrake xGlass xTicket
```

For each shuffle the same physical side keeps the same deck. Each player gets a start. Each variant reuses the shuffle and seat-specific AI seeds. Choices, costs and later rolls may diverge. Wins count outright victories. Draws stay in the denominator. The confidence margins for deck win rates and changes use the two starts as a pair, estimate variance within each opponent and average equally across opponents. These are approximate margins for these lists, without a correction for screening multiple designs.

The starter spread is the best deck's win rate minus the worst. Mean matchup distance is the average absolute distance of each of the 21 pairings from a 50% win rate, using the first listed deck. It can reveal polarizing matchups even when deck averages look similar. First-pot conversion uses only games where a pot was captured before settlement. Split games are ones in which the first two captured pots went to different players.

The v20 Dealer receives each variant's actual resolution rules for its action branches. Its estimates were tuned on the live game. For example, it can overestimate how hard an incoming mobile Blade will hit. Its search key also omits the experimental per-pot counters in `limit`. These are AI trials on fixed lists. Humans can change their decks, choose different lines and tell us when a condition feels unsatisfying.

## Reproduce the study

Run in PowerShell in the main project. Node 24 was used for the reported runs. The following combines the two initial passes into one file per league. Workers partition deal indices without changing their order. The last command prints the [detailed results](threepots-fields-suit-results.md).

```powershell
node tools/threepots-fields-suit-lab-check.js
node tools/threepots-fields-ai-check.js
$run = 'tools/threepots-fields-suit-lab.js'
$out = (New-Item -ItemType Directory -Path (Join-Path $env:TEMP ([guid]::NewGuid()))).FullName
$screen = 'live,soft,focus,limit,wounds,support,price,contest,off,company,triage,veterans,lean,tariff,duel,rescue'
$final = 'live,wounds,veterans,triage,priced'
node $run 12 $screen 821971 6 main > "$out/screen.jsonl"
node $run 12 $screen 896772 3 stress > "$out/stress.jsonl"
node $run 48 "$final,noCoin" 730183 6 main > "$out/final.jsonl"
node $run 48 "$final,off" 637219 3 stress > "$out/finalstress.jsonl"
node $run 48 live,triage 616691 4 custom > "$out/custom.jsonl"
node tools/threepots-fields-suit-report.js "$out/final.jsonl" "$out/finalstress.jsonl" "$out/custom.jsonl" "$out/screen.jsonl" "$out/stress.jsonl"
```

The Node lab uses private engine instances. It never writes either game's files. To reproduce the original comparison, it selects the archived suits for `live` and the v20 Dealer forecast for all variants. I checked the original control and earlier reduced rules against the original audit and obtained identical outcomes, movement, rounds, hits, Shield blocks and direct kills in 136 games. Switching between one and three workers reproduced the same results.

The [rule checks](threepots-fields-suit-lab-check.js) cover damage thresholds, targeting, printed effects, movement and re-entry, simulated and actual caps, HP and costs. The [report generator](threepots-fields-suit-report.js) validates the schedules, seeds, game counts, outcome codes and event totals. The main, stress and custom validation batches cover all 105 pairings for the live and triage rules. The full league table reuses those games.
