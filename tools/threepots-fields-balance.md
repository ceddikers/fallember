# Three Fields | Scout, deck balance and area opponents

## Blade follow-up

**On Arrival, deal 1 to the unhurt foe with the most HP.** Skip Stone. Resolve ties left to right. Shield absorbs the cut. A fresh 1/1 can die, but a wounded 1/3 can survive a whole row of Blades. If Shield blocks the first hit, the next Blade can still target the same card. Healing to full opens the target again.

A cut happens before the card's printed effects. This lets the first Blade set up Hunt and Chase. The defender can use a wounded unit for Cup. The attacker can follow with combat or printed damage. The new blue rim appears while a card can block a hit and disappears when the Shield is spent. It stays visible alongside Guard and in reduced motion.

### Five rules on the same deals

The Dealer played both starts on nine deals per pairing across 16 decks. Each rule had 2,160 games. Target rate counts all first entries to a pot, including an empty opposing row. It includes blocked hits. Direct damage counts HP actually removed, without excess damage or follow-up effects.

| Rule | Target rate | Damage per game | Direct kills per game | Steel Rush | Wounded Prey | Refill |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Prior rule, 1 at 2+ HP | 58.3% | 3.92 | 0 | 47.8% | 50.4% | 61.5% |
| 2 to the highest-HP wounded enemy | 32.5% | 4.09 | 1.79 | 44.8% | 27.4% | 64.1% |
| 2 at 3+ HP | 38.9% | 5.42 | 0 | 45.9% | 44.1% | 62.2% |
| 2 down to a minimum of 1 HP | 60.0% | 6.59 | 0 | 55.2% | 57.0% | 70.0% |
| 1 at any HP | 80.9% | 5.49 | 2.09 | 63.3% | 53.7% | 56.7% |

The wounded-only version often had no target. It could also kill the only wounded enemy before Hunt or Chase checked the row. It lost the ability to create a wound. The unrestricted version gave decks full of cheap Blades repeated removal.

### Confirmation on the previous balance study's 7,200 deals and starts

The same 120 pairs played 30 deals each, with both starts. Each list faced 900 games per rule. The full-health rule found a target on **40,817 of 58,090** entries (70.3%), up from **33,663 of 57,730** (58.3%). When the opposing row had cards this rose from 67.8% to 79.4%. Damage per game rose from 3.87 to 4.66. Shields blocked 7,233 cuts. Blade accounted for 12,656 direct kills, or 1.76 per game. The starting player won 48.7%, with 9.92 rounds per game.

| Deck | Prior rule | 1 at any HP | 1 at full HP |
| --- | ---: | ---: | ---: |
| Crossroads | 56.8% | 53.9% | 55.8% |
| Wild Leaves | 50.3% | 47.9% | 50.6% |
| Steel Rush | 50.7% | 60.4% | 50.2% |
| Stone Circle | 50.9% | 50.4% | 50.4% |
| Second Wind | 46.6% | 45.4% | 50.2% |
| Lucky Draw | 47.0% | 43.7% | 44.9% |
| Last Call | 45.7% | 53.6% | 51.9% |
| Wake Guard | 47.3% | 49.8% | 49.1% |
| Harbour Watch | 45.1% | 42.6% | 43.9% |
| Lantern Fleet | 45.2% | 44.7% | 48.2% |
| Full Cups | 46.4% | 44.3% | 49.4% |
| Wounded Prey | 55.6% | 57.0% | 52.3% |
| Blade and Cup | 50.8% | 52.0% | 50.9% |
| Stone and Cup | 55.9% | 50.6% | 54.4% |
| Open Hand | 46.1% | 46.9% | 44.8% |
| Refill | 58.1% | 56.0% | 52.4% |

The full-health rule narrowed the range to 43.9–55.8%. Particular matchups still swing much further. Wounded Prey won 51 of 60 games against Full Cups. Small differences in overall rates can be noise. These are Dealer results on fixed lists. They do not predict individual players' win rates.

### Seven starters on new deals

In a separate 8,400-game run, each starter faced 1,200 games per rule. Steel Rush went from 49.9% to 47.3%. Its toughest matchup was still Stone Circle (29.0% before, 29.5% after). Crossroads finished at 55.7%, Second Wind 55.6%, Last Call 51.1%, Wild Leaves 48.2%, Lucky Draw 46.5% and Stone Circle 45.2%. The opening player won 49.95% under the full-health rule.

The engine replay reproduced every result and the recorded round, fold and movement totals for the full-health trial and the prior release. The prior rule is available as `settled`. Run these from the project root.

```text
node tools/threepots-fields-balance.js all 9 467987 6 settled,wounded,heavy,lethal,floor
node tools/threepots-fields-balance.js all 30 951379 6 settled,lethal,live
node tools/threepots-fields-balance.js starters 100 188231 6 settled,live
```

## Earlier Scout and opening study

The remaining tables describe the release before the Blade follow-up. In this earlier study, “live” refers to the prior 2+ HP rule (`settled`). Campaign and counter tests use the current engine when rerun.

Scout offers the top two cards when both exist. Keep one on top and put the other on the bottom. This uses the normal draw, so a hand full of cheap Discover cards cannot keep replacing itself with Scout. Both mobile and desktop use the same choice. The Dealer values the next draw using board threats, the known hand and available mana. Only its own known top card survives in search. Drawing that card normally or taking it with Deal clears that knowledge.

Barrier still works on the source. Moving to a new pot still repeats Discover. Blade and Cup keep their Option A effects. Every mana cost, keyword, Coin and High Stakes bonus stays unchanged. The second player starts at **2, 2, 3 mana**, keeping the Coin and the extra draw. The first player still skips their first draw. With the same cards across the three initiative trials, the starting player won 42.3% with two bonus turns, 46.4% with one and 56.4% with none. One bonus turn gave the closest split and preserved the option to spend the Coin on a strong second turn.

## Results on fresh deals

The baseline is **Scout alone** on the previous stats and opening mana. The live column includes Scout, the stat changes below and the new opening mana. The previous [Scout and Barrier study](threepots-fields-tactics-study.md) separately measured Scout against the original draw effect.

The seven playable lists and nine experimental decks played every other list with the strongest Dealer on both sides. Each pairing used 30 fresh deals in both starting orders, for 7,200 games per ruleset and 900 per deck per ruleset. These are fixed deck lists. Area opponents are measured separately below. Wins exclude draws. The change column gives percentage points and an approximate 95% interval half-width, using the paired deals within each matchup. Individual opponent results have only 60 games per pairing.

| Deck | Scout only % | Live % | Starts % | Replies % | Change in pp | Toughest opponent and win % |
|---|---:|---:|---:|---:|---:|---|
| Crossroads | 45.8 | 56.8 | 53.8 | 59.8 | +11.0 ±4.1 | Stone Circle 33.3 |
| Wild Leaves | 44.3 | 50.3 | 53.3 | 47.3 | +6.0 ±4.4 | Crossroads 30.0 |
| Steel Rush | 58.9 | 50.7 | 44.2 | 57.1 | −8.2 ±4.0 | Stone Circle 26.7 |
| Stone Circle | 33.3 | 50.9 | 51.8 | 50.0 | +17.6 ±4.3 | Full Cups 25.0 |
| Second Wind | 38.7 | 46.6 | 43.3 | 49.8 | +7.9 ±4.0 | Wounded Prey 13.3 |
| Lucky Draw | 50.2 | 47.0 | 48.0 | 46.0 | −3.2 ±4.5 | Crossroads 26.7 |
| Last Call | 31.4 | 45.7 | 46.4 | 44.9 | +14.2 ±4.3 | Crossroads 31.7 |
| Wake Guard | 43.8 | 47.3 | 50.4 | 44.2 | +3.6 ±4.3 | Crossroads 33.3 |
| Harbour Watch | 36.3 | 45.1 | 42.9 | 47.3 | +8.8 ±4.0 | Stone and Cup 21.7 |
| Lantern Fleet | 36.6 | 45.2 | 48.7 | 41.8 | +8.7 ±4.1 | Wounded Prey 21.7 |
| Full Cups | 40.0 | 46.4 | 46.2 | 46.7 | +6.4 ±4.3 | Wounded Prey 10.0 |
| Wounded Prey | 71.4 | 55.6 | 51.3 | 59.8 | −15.9 ±3.8 | Stone Circle 28.3 |
| Blade and Cup | 61.0 | 50.8 | 44.4 | 57.1 | −10.2 ±4.3 | Crossroads 33.3 |
| Stone and Cup | 50.6 | 55.9 | 52.0 | 59.8 | +5.3 ±4.3 | Full Cups 45.0 |
| Open Hand | 69.7 | 46.1 | 44.0 | 48.2 | −23.6 ±4.0 | Refill 26.7 |
| Refill | 87.2 | 58.1 | 57.1 | 59.1 | −29.1 ±3.8 | Crossroads 36.7 |

* The starting player won 43.85% before and 48.63% after. Only 14 of the 7,200 live games were draws. Average rounds went from 9.33 to 9.95, moves from 6.14 to 6.56 and folds from 0.059 to 0.073 per game.
* Within just the seven playable decks, the live range was 45.3–55.8% and the starter won 49.3%. Equal schedules average just under 50% with draws. With decisive games a 50% floor for every deck would require equal win rates across the field.
* In a separate test on the live rules, the current Dealer went 1,672–566–2 against the frozen v19 AI. Swapping policies and starts on every deal produced a 74.7% score (±1.8 pp, draws worth half). On the 560 mirror games it scored 75.8% (±3.8 pp). This demonstrates a decision-making advantage for the stronger policy. Human outcomes need playtesting.
* Deck construction still matters. Wounded Prey punishes unprotected healing decks while Stone Circle checks it. A player with only Cups can have a particularly rough matchup. Treat the individual extremes as estimates and resist balancing a single matchup at the expense of every other deck.

## What made the cheap cards strong

First, temporarily charge one extra mana for one card in the pilot's deck only. Keep the opponent's copy unchanged. This gives an initial sensitivity check with 128 games per treatment against eight opponents. Then test groups at **unchanged** costs using the live attack and health on the pilot's cards only, 256 games per treatment. The latter uses the previous initiative rule on both sides and holds all opposing cards at Scout-only stats. These effects interact and cannot be added.

* **Steel Rush** benefited from immediate threats that survived a trade. Ring Walker had the largest individual price signal (−7.0 ±7.0 pp). Reducing the stats on Ring Walker, Whet Edge and Cold Blades together moved the result by −4.7 ±6.6 pp. Brood Tamer and Sackhead together gave −4.7 ±5.4. No single culprit was clear. All changed bodies together gave −7.4 ±7.1.
* **Wounded Prey** combined pings with follow-up attacks. Barber, Ash Painter and Bath Attendant gave −6.6 ±5.9 pp. The movement group gave −2.3 ±5.8 and the Rush group +0.8 ±5.0. The full list moved −17.2 ±6.3. The single-card tests were noisy.
* **Refill** used cheap trades to free slots and replace cards. The largest price signals came from The Swarm (−10.2 ±6.3 pp), Night Postman (−7.8 ±6.5) and Sackhead (−7.0 ±4.9). The Swarm is already a 1/1. It keeps its Farewell. At original costs, the Barber, Painter and Bath group gave −11.3 ±5.3, while Sackhead, Signalman, Hush Owl and Wake Scribe gave −3.5 ±4.1. The six support cards in the runner gave −8.2 ±5.6. Together all body changes gave −32.8 ±6.5.

## Printed attack and health

The 58 changes keep each card's mana cost and effect. The defensive buffs help a player survive long enough to heal or move an ally. Cheap units that already deal damage, draw or give Shield are easier to clear.

| Change | Cards |
|---|---|
| −1 HP | Cold Blades, Whet Edge, Ring Walker, Barber, Lamp-tail, Skiff Man, Night Postman, Wake Scribe |
| −1 ATK | Sable, Brood Tamer, Eel-Netter, Quickscale, All In |
| −1/−1 | Ash Painter, Bath Attendant, Hush Owl, Climber |
| 3/1 to 1/1 | Sackhead |
| 1/3 to 1/1 | Signalman |
| +1 HP | Ink Master, Gleaner, Saint, Bell Boy, Coal Toad, Storm Dancer, Swimmer, Pilot, Diver, Octopus, Bead Counter, Relay Knife, Kiln Crab |
| +1 ATK | Lantern Moth, White Stag, Brazier Bearer, Ash Mother, Ash Pilgrim, Two Who Stayed, House Band, Host, Keeper, Lamplighter, Cook, Porter, Laundress, Surveyor, Storm Drummer, Shadow Player, Stilt Walker, Gull, Cinder Beetle, Hollow Mail, Roped Man, Magistrate, Stevedore, Harbour Master, Quarry Ox |
| +1/+1 | Lantern Ferry |

## How much can a player do about a hard matchup?

A separate 1,728-game follow-up used 48 deals with both starts for each row and treatment. The left-hand deck always used the current Dealer. The middle treatment replaced Climber and Skiff Man with the Stone guards Cinder Beetle and Cairn. The right-hand treatment kept both original lists and gave the opponent the older v19 AI. Each percentage is the left deck's win rate.

| Pairing | Equal AI | Two guards | Stronger pilot |
|---|---:|---:|---:|
| Second Wind vs Wounded Prey | 21.9% | 37.5% | 63.5% |
| Second Wind vs Steel Rush | 30.2% | 40.6% | 60.4% |
| Second Wind vs Stone Circle | 63.5% | 63.5% | 87.5% |
| Full Cups vs Wounded Prey | 14.6% | 34.4% | 38.5% |
| Full Cups vs Steel Rush | 33.3% | 42.7% | 53.1% |
| Full Cups vs Stone Circle | 54.2% | 75.0% | 70.8% |

Against Wounded Prey, the guard swaps gained 15.6 ±10.2 pp for Second Wind and 19.8 ±11.2 for Full Cups. A skilled pilot can recover a lot, but the all-Cup experiment remains badly exposed to wound payoffs even with the AI advantage. Use the two guards as a deckbuilding option against Blade-heavy opponents. The original lists and saved decks remain intact.

## Area opponents

Fallember supplies the furthest area unlocked in the current save, including the active run. Opponents can use base cards, ordinary cards up through this area and their own signature. A boss card needs an encounter, pending reward or ownership, even if the player has progressed further. Opponent portraits, names, Random and both AI seats in Watch follow the same visibility rules. The player-only tournament card is always excluded. The Dealer's finale prize is reserved until earned or the standalone Fields ladder is complete.

Without a campaign, wins against distinct opponents advance the standalone pool. With zero through seven distinct wins, the stages are 1, 1, 2, 3, 3, 4, 5 and 6. Classic milestones can also advance this pool. Bosses can enter after passing their area. Only actual player wins count, recorded separately in `tp.fields.wins.1`. A hosted game ignores this record.

Every match builds a fresh legal list from the authored 20 slots. Eligible originals take priority over substitutes. Wild Leaves can use a defender and a movement payoff while the early Leaf pool is small. The Judge uses the four Fields originals while waiting for a safe reveal. A signature is a guaranteed inclusion for its opponent. Ordinary signatures can also appear in another list once available by area. There are no new restrictions on the player's deck, collection or editor. Player-selected previews can still show cards from later areas.

### Testing the actual AI lists

The first generic substitution pass left Wild Leaves at 21.4% in the opening area. Tailored substitutes for the missing movement cards, protection and attack support brought that to 49.7% on the fresh final test. All seven opponents averaged 45.7–54.3% across the ten snapshots. The first player won 50.1%.

The 12,600-game check used 30 new deals per pairing and both starts, or 360 games per seat per snapshot. A1–A5 mean the designated area with no recorded encounters, an intentionally sparse save. P1–P4 mean entry into the next area with the previous areas' catalogued encounters recorded. Done is a standalone player who has beaten all seven opponents. The mean gives each snapshot equal weight. Deals are reused between snapshots, so these are correlated tests. Results are percentages.

| Opponent's list | A1 | A2 | A3 | A4 | A5 | P1 | P2 | P3 | P4 | Done | Mean |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Crossroads | 45.0 | 44.4 | 45.3 | 51.1 | 49.4 | 45.6 | 41.7 | 46.4 | 43.9 | 44.2 | 45.7 |
| Wild Leaves | 49.7 | 50.6 | 54.4 | 61.7 | 51.9 | 55.8 | 55.0 | 55.3 | 53.9 | 51.7 | 54.0 |
| Steel Rush | 45.8 | 61.4 | 53.1 | 56.7 | 57.8 | 48.6 | 52.5 | 54.7 | 55.6 | 56.7 | 54.3 |
| Stone Circle | 53.1 | 47.2 | 48.9 | 47.2 | 42.2 | 46.7 | 51.7 | 49.4 | 52.2 | 49.4 | 48.8 |
| Second Wind | 47.2 | 44.2 | 47.5 | 42.8 | 55.3 | 40.8 | 49.7 | 50.6 | 47.2 | 48.1 | 47.3 |
| Lucky Draw | 50.6 | 45.6 | 45.0 | 39.4 | 38.9 | 54.2 | 47.2 | 46.9 | 44.4 | 48.6 | 46.1 |
| Last Call | 58.3 | 56.7 | 55.6 | 50.3 | 54.2 | 57.8 | 51.9 | 46.4 | 52.5 | 50.0 | 53.4 |

The worst remaining stage spreads were on the artificial empty encounter lists. Wild Leaves reached 61.7% in A4, Steel Rush 61.4% in A2 and Lucky Draw 38.9% in A5. The corresponding P3, P1 and P4 snapshots were 55.3%, 48.6% and 44.4%. Keeping the spoiler protection intact takes priority over filling those slots with unrevealed bosses.

## Reproduce

From the main project, run `node tools/threepots-fields-balance.js` with the following arguments. The columns are mode, deals per opponent, seed, workers and any variants. Each line of output is a JSON record per pairing and configuration. Within each scores string, consecutive pairs are the two starts. Zero means the first listed deck won, one the second, and two a draw. The runner fails on illegal actions or stalls.

```text
screen 8 761845 7
league 10 319843 7 scout,trim,tax,mix
league 12 441341 7 curve,bodies,shift
all 7 834789 7 guard,steady,early,level
all 8 150137 7 reach,value,narrow
all 10 363119 7 anchor,hold,trade
all 20 319098 7 rally,shelter
all 24 893851 7 scout,bench
all 11 394281 6 mend,rest,guardrail
all 30 951379 6 scout,settled
packages 16 542839 5
campaign 30 362194 7
counters 48 739043 2
```

The exploratory rules and temporary prices are confined to the lab. Reproduce the skill test with `node tools/threepots-fields-ai-duel.js 20 773141 5`. The duel swaps both policies and starting sides on each deal and includes mirrors. Leave the historical rule override unset for this test.
