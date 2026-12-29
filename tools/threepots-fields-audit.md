# Three Fields · Competitive design audit

This is the original v19 baseline. See the [updated Dealer study](threepots-fields-ai.md) for v20 head-to-head games, the balance rerun and the current recommendation.

28 December 2026 · Local High Stakes rules · [Card catalog and all 14 lists](threepots-fields-catalog.md) · [Rules and glossary](threepots-fields-abilities.md) · [Measurement code](threepots-fields-audit.js)

## The decision

**Keep the three pots, the turn-seven race, the deck format and the free Leaf move. Prioritize the rate at which cheap cards remove enemies and permanently grow allies.** The best part of this game is making a commitment to one pot and finding a way to spend that commitment somewhere else. The worst games finish that argument during deck selection.

A legal 20-card Blade and Cup list won **819 of 910** games against the starters. It beat even the two best starters. A second experiment across 13 opponents reproduced the result at **89.5%**. Merely halving the Blade cut and excluding the arriving Cup from its own buff still left that list at **79.1%**. I would not ship an isolated numerical nerf, a new rarity tier or more expensive finishers to solve this.

The only live rules correction in this pass is the resolution of simultaneous Farewells. All proposed cards, opening changes, suit changes and progression systems below are proposals or lab experiments. No saves, collection access, deck lists, costs, combat timings, illustrations or Classic rules changed.

## What the player actually does

The live table uses 20 distinct cards, with no suit or legendary quota. The 127 collectibles include four Fields originals. Ember Drake is a transformation. Five cards are dealt and up to two can be replaced without immediately redrawing a returned copy. The first player skips the first draw. The second draws, has a one-use Coin and starts with 2, 3, 3 mana against 1, 2, 3. Mana caps at seven.

Take two of three pots. Each side has 10 HP and three card slots at each. Any defender protects the pot. Guard constrains which defender can be attacked. Damage is simultaneous and attack survives wounds. Rush can immediately attack a card, never the pot. A ready card with no defenders can strike the pot. A fold concedes it and returns your surviving cards with wounds, permanent changes, visits and spent effects intact. You pay again to replay them. It does not refresh a spent attack.

Arrival happens once per card per pot. Crossing happens on every move. Leaf can travel before or after attacking, even out of a closed pot. The first move that would cost mana each turn is free. Blade deals 2 to the highest-current-HP eligible enemy, skipping Stone. Shield blocks that hit. Cup gives everyone on its side there, including itself, a permanent +1/+1. The new HP is not healing. A dual suit gets both properties. Printed effects come after the suit resolution. From each player's seventh turn, cards already out at dawn get +3 ATK during that turn. The bonus travels but vanishes on folding. Two quiet passes with empty decks after both reach turn seven settle open pots by HP.

**Why this works.** A full row is safe from face damage and hard to reinforce. Spending an attacker to clear a defender can free a slot for a better Arrival. A Leaf standing in an apparently finished lane may be tomorrow's lethal. Even HP can move via Bridge. These are the decisions worth teaching. The economy already provides plenty of midgame actions.

## Priority order

| Rank | Problem | Evidence and next decision |
|---|---|---|
| 1 | Cheap removal and permanent growth compound | Steel Rush won 387/400 against Wild Leaves. Second Wind won 388/400 against Stone Circle. Test a shared limit on repeated suit value and simultaneous counters to both strategies. |
| 2 | The second player can erase the opener and develop | The responder used the Coin on turn one in 89.8% of games. The starter won 44.2% overall and every starter was worse going first. Retest the opening after the suit work. |
| 3 | The first capture often closes the race | The first pot winner won 81.2%. In 15.6% of games that player took the first two on one turn. Preserve clever double wins while testing ways to leave a response. |
| 4 | The Dealer is a poor judge of some of the most interesting lines | Fold pruning, short searches, deterministic random previews and missed next-dawn attacks distort play. Add tactical fixtures before pricing Leaf, Farewell or late defense. |
| 5 | Collection variety exceeds competitive variety | 37 cards and entire condition families have no starter. Several theme decks showcase their weakest versions. Develop signature lists and counterplay before adding coverage. |
| 6 | Few goals beyond the next game | Give each opponent a recognizable puzzle and a rematch goal. Keep competitive access open. |

## The live league

8,400 games, 4,200 deals, 200 deals per distinct pair. Each deal was played with each side starting. There are 2,400 appearances per deck including 1,200 starts. Win rates count outright wins over all appearances. Six drawn games remain in the denominators. The approximate paired 95% margins use half a point for a draw. They describe deal variation under one policy. They do not cover human play or changes to the opposition.

| Deck | Wins | Win % | ± points | First % | Second % | Rounds | Plays | Moves | Mana used |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Crossroads | 1,037 | 43.2 | 2.3 | 36.4 | 50.0 | 8.70 | 12.22 | 2.10 | 77.4% |
| Wild Leaves | 492 | 20.5 | 1.8 | 15.3 | 25.7 | 8.17 | 11.63 | 4.80 | 90.7% |
| Steel Rush | 1,811 | 75.5 | 1.9 | 70.4 | 80.5 | 9.07 | 13.03 | 0.50 | 76.3% |
| Stone Circle | 633 | 26.4 | 1.9 | 20.8 | 32.0 | 9.14 | 12.01 | 0.13 | 83.6% |
| Second Wind | 1,885 | 78.5 | 1.8 | 72.8 | 84.3 | 8.22 | 11.10 | 1.67 | 80.9% |
| Lucky Draw | 1,542 | 64.3 | 2.2 | 57.2 | 71.3 | 8.73 | 13.09 | 2.26 | 86.6% |
| Last Call | 994 | 41.4 | 2.3 | 36.4 | 46.4 | 9.18 | 12.99 | 1.07 | 85.1% |

### Matchups

Each cell is the row deck's wins out of **400**. Divide by four for percentage points. A pair of opposite cells can total less than 400 because of draws. Mid-table differences of a few wins are noise.

| Wins | CR | WL | SR | SC | SW | LD | LC |
|---|---:|---:|---:|---:|---:|---:|---:|
| Crossroads | — | 316 | 41 | 277 | 54 | 149 | 200 |
| Wild Leaves | 84 | — | 13 | 202 | 28 | 49 | 116 |
| Steel Rush | 358 | 387 | — | 229 | 239 | 266 | 332 |
| Stone Circle | 122 | 198 | 171 | — | 12 | 24 | 106 |
| Second Wind | 346 | 372 | 161 | 388 | — | 263 | 355 |
| Lucky Draw | 251 | 351 | 134 | 376 | 137 | — | 293 |
| Last Call | 200 | 284 | 68 | 294 | 44 | 104 | — |

**The intended counter is incomplete.** Stone Circle does far better against Steel Rush than Wild Leaves does, but still loses 57.3% there. Against Cups, Stone immunity has no target, a defensive body trades down as the opposing row grows, and extra defense rarely adds pressure elsewhere. Steel Rush itself beats all six opponents. Second Wind loses to Steel Rush but wins at least 65.8% against every other deck. Its name suggests recovery. Its fastest plan is building a lead.

The earlier seven-deck balance table in the [abilities notes](threepots-fields-abilities.md) used different Sacrifice and suit rules. The current engine on an independent 5,040 games gave 76.5% Steel Rush, 78.3% Second Wind and 19.7% Wild Leaves. Replaying those same deals after the Farewell correction produced identical aggregate totals, including 2,204 first wins and two draws. The new fixtures, rather than ordinary games, are what expose that rare ordering error.

### Pacing and the three-pot fight

- The first player went **3,711–4,683–6**, a 44.2% win rate and a 44.2% score with an approximate ±0.8 point paired margin. The same deck won both starts in 2,956/4,200 deals (70.4%). This includes substantial matchup effects.
- Mean length was **8.74 rounds**, median 8, 90th percentile 12, maximum 19. There were 17.05 individual turns and 53.45 non-End actions per game. Rounds 4–6 accounted for 788 finishes, round 7 for 2,278, and rounds 8–9 for 2,837. Only 126 went beyond 15. Just 45 reached HP settlement. These are engine counts, not elapsed minutes.
- 8,343 games used all three pots. In 7,862, every pot at some point had opposing cards left standing together after a play or move. At the start of round four only 1,560/8,400 games had two or more such fights at once. This is often a race between open lanes. Requiring three simultaneous fights would erase opportunities for a flank.
- The first non-settlement capture predicted 6,821 wins in 8,399 games. The other player still won **1,572**, with six draws. In 2,383 games the first two captures split. In 1,313 the same player took the first two in one turn. The first capture occurred by round six in 4,141 games, with a further 2,702 on round seven.
- Count only surviving cards in open pots, before the first player acts. A lead of at least two bodies predicted 67.9% wins on round four (3,862/5,689) and 82.8% on round seven (3,853/4,651). A one-body lead at round four won just 48.2%. Size, location and card quality matter. This is an association, not proof that the turn-seven bonus caused the lead.
- There were **30,054 moves**, of which 2,702 cost mana, 10,362 triggered Arrival at a new pot and 4,094 left closed pots. Travel already has substantial option value. Making it universally free addresses only 9% of observed moves. The pure movement list needs a way to keep its travelers alive.
- There were 558 folds in 555 games. In the 419 games where a fold gave up the first pot, the folding player won 74 (17.7%). There were 560 returned bodies and 393 replays. The CPU mostly folds desperate positions. This is weak evidence about an intentional human retreat.

### Opening and mana

[Exact opening analysis](threepots-fields-opening-odds.js) enumerates all 15,504 possible opening fives per deck. It weights possible replacements and the extra post-reshuffle draw. These are chances of **no affordable play** for the first player. The last column assumes two replacements whenever none of the first five cost one.

| First player | Original five | Dealer redraw | Always send two on a miss |
|---|---:|---:|---:|
| Crossroads | 19.37% | 9.93% | 8.30% |
| Wild Leaves | 39.91% | 29.72% | 25.09% |
| Steel Rush | 28.17% | 18.41% | 14.76% |
| Stone Circle | 28.17% | 15.69% | 14.76% |
| Second Wind | 28.17% | 17.23% | 14.76% |
| Lucky Draw | 19.37% | 12.03% | 8.30% |
| Last Call | 28.17% | 18.41% | 14.76% |
| Equal average | 27.33% | 17.34% | 14.39% |

The second player misses a two-mana card or cheaper on only **0.082%** of first turns after taking the extra draw. With the Coin the corresponding chance is **0.0003%**. The live Dealer sends back up to two cards above three, highest first, in either seat. First players that could deploy won 3,108/6,931 (44.8%). Those who missed won 603/1,469 (41.0%). The mix of decks differs between those groups.

I tested one player's redraw policy in mirrors against the normal Dealer, keeping the same physical player, deals and seat switches. Each policy played 3,150 games. The measured player won 1,522 with the live policy, 1,491 keeping everything and 1,527 sending two highest costs on a first-seat miss. The last change produced only **five more wins** in 1,575 starts. It prevented 36 misses. A policy that guarantees a vulnerable body can still feed Barber. Give a missed turn a meaningful setup choice before guaranteeing a one-drop.

| Turn of each player | Turns | Two or more distinct affordable cards at dawn | Mana spent | No action before End |
|---|---:|---:|---:|---:|
| First player's first | 8,400 | 39.3% | 82.5% | 17.49% |
| Second player's first | 8,400 | 98.0% | 100.0% rounded | 0% |
| 2–6 | 83,311 | 98.1% | 95.0% | 0.07% |
| 7 | 14,407 | 94.8% | 84.7% | 0% |
| 8 onward | 28,677 | 55.2% | 59.0% | 1.60% |

Choices count distinct legal cards before Coin, with destinations collapsed. Mana includes the Coin when used and includes unspent mana on winning turns. Actions include choices and movement. At turn eight or later only 1,034 hands were empty at dawn. A low spend often means the remaining attack solves the board. The pilot has to decide where to play, not how to fill a bar. I would keep draw volume and the seven cap.

## Actual games and alternate lines

The [audit runner](threepots-fields-audit.js) records hands, actions, rows, pot HP and ownership from real engine play. Use `node tools/threepots-fields-audit.js trace 9 0` for the first example. The two numbers are the deal index and the side going first. An asterisk marks Shield. These are selected situations, not frequencies.

**Wild Leaves against Lucky Draw · 9 0 · a route worth learning.** Wild started round seven with the left pot open to attack at 8 enemy HP. Thunder Ram moved from middle to left for free. Skiff Man followed from right for one mana. Its fresh Cup Arrival made both attackers 7 ATK, and Bridge sent 1 HP to middle. Cloud Eel blocked direct hits in middle. The two travelers took left. Fair and Foul traded on right. All In crossed, discovered Barrier and struck for 5. Lucky Draw took middle. On turn eight Ram came **out of the won pot**, cleared the last defender and All In finished right. This is the game's hook. Teach this line with one decision at a time.

**Wild Leaves against Steel Rush · 6 0 · a bad kind of certainty.** Pilot opened left. Barber's Blade plus printed damage killed it. The Coin funded Brood Tamer, which buffed both and shielded Barber. Night Postman and The Swarm tried to hold left. Black Sun cleared the pair on entry and the two existing bodies hit for five. Steel won in seven without taking pot damage. I replayed turn two by splitting the two cards across middle and right, then separately with Shadow Player moving for Shield. The CPU resumed after each intervention. Steel still won both in seven. These lines show the burden on the defender, not a proof that every line loses.

**Stone Circle against Second Wind · 15 1 · threat from the far side.** Second Wind missed its first play. Drake later crossed from right to middle, struck there, fought there next turn and returned right. Frozen Bearer with Shield defended right. At dawn seven the same Drake moved left for free and struck for 9 against 8 HP. The Stone player needed to block the empty lane a turn earlier. The important information is the reachable lane and the next dawn's attack.

**Crossroads against Last Call · 1139 1 · winning despite a mistake.** At 3 HP on right, Last Call played Gull there for three, folded, paid three to play it again on left and traded Sackhead in middle. It won on turn eleven with two captures. I replayed the position with Gull straight to left, Sackhead trading and a pass with three mana left. Crossroads spent an attack taking right. Last Call still won on eleven. The first line spent the whole turn manufacturing a fold. An action count can exaggerate the value of a mechanic.

**Steel Rush against Second Wind · 12 0 · playing around the row.** Skiff Man came down middle on four, crossed right, then crossed left on five. Each new pot produced another permanent Cup buff. Second Wind took middle on five and right on eight. A card that brings the growth engine to three lanes is a better finisher than many printed legends. The other initiative on this same deal reversed the winner.

## Deckbuilding and the competitive ceiling

The number of cards at each mana cost is listed from one through seven. Suits appear in Blade, Cup, Leaf, Stone order and dual suits count twice. The seven opponents have fixed decks and use the same Dealer policy.

| Opponent and deck | Curve | Mean | Suits | Game plan and missing decision |
|---|---|---:|---|---|
| Dealer · Crossroads | 5/6/3/4/2/0/0 | 2.60 | 7/4/6/3 | Midrange. Pick a lane, then change the point of attack. A good teaching deck that needs a recognizable payoff for mixing suits. |
| Sparring Master · Wild Leaves | 3/6/6/4/1/0/0 | 2.70 | 1/1/20/1 | Movement combo. Chain fresh Arrivals then redeploy survivors. The roster overpays for mobility on too many fragile bodies. Try a mixed escort version alongside the pure list. |
| Smith · Steel Rush | 4/7/4/3/2/0/0 | 2.60 | 17/1/2/0 | Removal tempo. It can commit after the opponent and remove the blocker in the same play. At 9.07 rounds it also has a long trading game. |
| Gatekeeper · Stone Circle | 4/5/3/5/0/2/1 | 3.10 | 1/3/1/15 | Guard attrition. Stone buys time against cuts, then struggles to turn saved HP into a second pot. Build around absorbing one blow and redeploying support. |
| Scholar · Second Wind | 4/6/4/3/1/2/0 | 2.85 | 2/16/4/0 | Buff swarm. A Cup on an empty row is already ahead of printed rate. The choice to play wide versus tall needs a real opportunity cost. |
| Charm-Maker · Lucky Draw | 5/6/5/1/1/1/1 | 2.70 | 3/8/6/3 | Value combo. Discover, chosen draws and repeat Arrivals make a toolbox. Track whether different tactics are attractive in different states. |
| Magistrate · Last Call | 4/6/5/1/2/0/2 | 2.95 | 5/6/4/5 | Sacrifice and Farewell. Decide who attacks before dying, who pays and which lane records the loss. It needs an engine worth protecting, not a fourth generic sacrifice outlet. |

### Stress tests with legal lists

I built seven additional decks from the existing collection. Each played 130 games against each starter and 200 against each other custom opponent. The two columns use different opponents. None of the custom lists are saved to the player's cases. See the [full lists](threepots-fields-catalog.md#the-fourteen-tested-lists).

| Test deck | vs starters, 910 games | vs other custom, 1,200 | What it tests |
|---|---:|---:|---|
| Blade and Cup | 90.0% | 89.4% | Cheap self-sufficient attackers, cuts, permanent buffs, targeted shields, draw and two mobile threats |
| Full Cups | 73.5% | 60.6% | Whether spending every slot on permanent growth is enough |
| Stone and Cup | 72.7% | 60.0% | A durable front line with a conversion to attack |
| Wounded Prey | 64.7% | 58.0% | Hunting wounded targets and immediate conditional Rush |
| Lantern Fleet | 50.3% | 33.8% | Mobile support plus late dual-suit finishers |
| Wake Guard | 45.8% | 25.0% | Death triggers behind defenders |
| Harbour Watch | 44.8% | 23.0% | Guards with utility and expensive finishers |

**The list to beat.** Lantern Moth, Lamp-tail, Barber, Rocketeer, Figurehead, Cook, Bell Boy, Signalman, Brood Tamer, Gleaner, Wake Scribe, Climber, Skiff Man, Drake, Ring Walker, Cold Blades, Ash Painter, Shrouded Man, Glassblower and Two Who Stayed. Its first test included 70% against Steel Rush, 80% against Second Wind and 129/130 against each of Wild Leaves and Stone Circle. It won 85.1% even going first. This is an existence proof of a dominant accessible build under this policy. It is not a solved optimal deck.

The former lab's Shield/Leaf blitz won 727/1,440 (50.5%) and its earlier sacrifice draft won 488/1,440 (33.9%) against the original six. The old recommendation to nerf cheap moving Shields no longer follows. Wounded Prey is more promising as a future opponent because its payoff is legible and beatable. It beat Full Cups 67% of the time but lost 71.5% to Steel Rush.

### Why the suits run away

In the live league 57,633 Blade Arrivals found 44,922 targets. Shields absorbed 4,426 hits. **21,414 cuts were lethal before printed damage**. A Blade aimed at a lone 3–4 HP non-Stone can wound that target, enable Bath Attendant's hunt and remove it for two mana while leaving a body. Heron can enable its own Rush on a 5 HP target and attack the remaining 3 HP without a counter. Stone, Shield, multiple eligible enemies and keeping a fragile payoff out of that lane are meaningful defenses. The cheap enabler and payoff often share one card.

61,951 Cup Arrivals granted 43,717 additional ally buffs on top of their own bonuses. Three successive Cups in an uncontested row distribute six increments of +1/+1 across three cards. That is permanent. It affects the next combat and every counter, including on the opponent's turn. Shielding an already growing body can make its owner win two consecutive trades. A crowded lane needs to be vulnerable to something besides drawing more cuts.

Skiff Man can pay three once, apply Cup in three different pots and Bridge several times. It carried 4.13 actual pot damage per game in which it was played in the pool study, versus 2.93 for Drake. This is the movement fantasy to protect. A sweeping Leaf buff would also improve two of the best cards.

Last Call made 1,563 sacrifices over 2,400 appearances. Only 727 consumed a Farewell. It presented an explicit two-ally choice 742 times. Forced payment creates useful tension after an attack and misery when trying to defend the last open space. Try accompanying hand and board setups that make spending the only available ally a clever choice. Do not make every sacrifice optional on this evidence.

Across the table the Dealer picked Barrier 10,432 times in 20,558 Discover resolutions, Scout 3,894, Training 2,444, Spark 1,828, Mortar 929, Bandage 632, Rally 227 and Stamina 172. Options have different eligibility. These are shares of selections, not win rates or pick rates conditional on an offer. The Dealer values Shield highly. Test human choices and log offers before cutting tactics.

## All cards and keywords

The [card catalog](threepots-fields-catalog.md) includes costs, printed effects, stats, suit combinations, starting-list coverage, score when included, opening frequency and score, redraw rate, playability, score when played, timing and direct damage. It also gives results for all 45 internal traits. There are 127 collectibles plus Ember Drake. The six dual-suit cards cover each pairing once. The starters use 90 different cards. Of 127, 37 appear in no starter, 50 in one, 32 in two, six in three and two in four. Figurehead and Brood Tamer lead at 4/7. No card is near-universal across the starters. There is no human deck-sharing data here to infer real adoption.

**Three design layers.** Arrival, Crossing, Slay and Farewell govern timing. Guard, Shield, Rush, Ravage, Chain and Shatter govern combat. Sacrifice, Inspire, Bridge and Discover convert one resource into another. Plain-language effects add damage, healing, repair, top-three selection, first-time reactions and movement bonuses. Hunt, Flank and conditional Rush against a damaged foe have no starter representation. A new themed deck can create more discovery than ten unrelated new cards.

### Pool test

10,000 games with two independently sampled legal decks, 2,946–3,364 deck appearances per individual card. These scores give half credit for draws. Percent played refers to a card that became a legal action at least once. An expensive card drawn too late can still be poor value even if it is played at every opportunity. Dual suits count toward each suit. Group numbers pool observations and are correlated.

| Group | Cards | Deck score | Final five score | Played when legal |
|---|---:|---:|---:|---:|
| 1 mana | 16 | 50.6% | 50.1% | 90.9% |
| 2 mana | 30 | 51.2% | 51.8% | 84.8% |
| 3 mana | 30 | 50.4% | 50.6% | 80.5% |
| 4 mana | 23 | 49.4% | 47.2% | 77.9% |
| 5 mana | 8 | 50.2% | 46.9% | 86.7% |
| 6 mana | 10 | 47.5% | 42.4% | 80.1% |
| 7 mana | 10 | 48.2% | 45.5% | 84.0% |
| Blade | 35 | 51.9% | 52.6% | 91.4% |
| Cup | 31 | 51.4% | 53.4% | 90.4% |
| Leaf | 33 | 49.2% | 48.4% | 75.6% |
| Stone | 34 | 47.7% | 46.0% | 75.6% |

- **The most concerning packages** are the two damaged-target hunts (54.3% inclusion score), random enemy pings (53.6%), conditional Rush (53.2%) and targeted heals (53.1%). Shield scored 51.2%, Discover 51.1%, Rush 50.2%, Sacrifice 48.2% and Guard 47.4%. The suit and cost explain part of each figure. For example, the healers bring Cup and can carry an early game without healing anything.
- **Early value.** Cold Blades led at 57.4% when included. Skiff Man scored 55.9% and Drake 55.4%. Among actual final-five hands, Bell Boy scored 60.3%, Sackhead 60.2% and Signalman 59.9%. Cheap bodies that also replace themselves, deny damage or remove something are dangerous in a three-slot game.
- **Reasons to pass.** The Dealer used Ember Whelp in 36.8% of games with an opportunity, Keg Runner 42.2%, Kite Fighter 50.7%, Gull 57.4% and Lantern Ferry 57.6%. Whelp has a real payoff if it can cross immediately. The Dealer often misses that line. Tusker and Eel-Netter are both one-mana 2/1 Leaves. Netter also heals on movement and can gain attack. Singleton redundancy is Tusker's clearest existing function.
- **Legendaries.** All 28 are catalogued, including the 14 outside every starter. Tailor (53.0%), Glassblower (52.8%) and Ticket Man (52.0%) affect combat immediately. Two As One scored 50.9% and was played in 97.2% of legal opportunities, but was redrawn in 99.8% of its initial hands. That is consistent with a good closer. Host scored 44.7%, Hoard Keeper 44.9%, Sparring Golem 45.4% and Rockjaw 45.5%. Host still got played 91.0% of the time when legal. A late body can be the only play left. Costly defensive cards need a decision that changes this turn's loss or the next pot, not simply another point of HP.

### Changing one card at a time

Each pair below shared 19 uniformly sampled allies, excluding both candidates, against the same independently sampled opponent. Equal-cost candidates occupied the same slot and received the same initial shuffle. For each of 700 deals both versions started once and replied once. That is 1,400 games per card, 19,600 total. The gap is the mean paired difference in score. The approximate 95% margin treats the deal as the independent unit. These exploratory comparisons were selected after the pool screen. Margins are unadjusted for multiple comparisons.

| Card A vs card B | A score | B score | A minus B, percentage points |
|---|---:|---:|---:|
| Glassblower vs Millstone Man | 56.0% | 50.0% | +6.00 ±1.90 |
| Bath Attendant vs Ring Walker | 55.9% | 50.1% | +5.82 ±2.44 |
| Skiff Man vs White Stag | 55.8% | 50.8% | +5.00 ±2.16 |
| Cold Blades vs Ash Jackal | 54.5% | 50.6% | +3.89 ±2.36 |
| Bell Boy vs Gleaner | 54.2% | 51.6% | +2.61 ±2.01 |
| Ember Whelp vs Cloud Eel | 47.4% | 49.2% | −1.79 ±1.76 |
| Host vs Saint | 43.5% | 47.7% | −4.18 ±1.67 |

These differences include everything printed on the substitute. They cannot isolate Shield, mana or a keyword alone. Glassblower and Bath Attendant deserve dedicated counterplay tests. Whelp's narrow deficit beside its poor play rate is a reason to test human sequencing before buffing it.

## Controlled rule experiments

These variants are available to Node tests only. Each row reuses the same 1,680 deals, 3,360 games, 960 appearances per starter. Later draws and plays can diverge. CR through LC follow the matchup order. Entries are win percentages. First pot shows the share of first capture winners who went on to win. An HP-only settlement without a prior capture is excluded from that measure.

| Variant | First | CR | WL | SR | SC | SW | LD | LC | Rounds | First pot |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Live | 45.6 | 41.8 | 19.3 | 75.1 | 25.9 | 79.7 | 66.2 | 41.9 | 8.73 | 81.6 |
| Blade hits for 1 | 45.5 | 43.3 | 23.5 | 55.4 | 29.4 | 86.7 | 68.7 | 42.7 | 8.82 | 81.2 |
| Cup buffs others only | 42.0 | 48.9 | 28.7 | 85.5 | 35.2 | 56.6 | 54.2 | 40.7 | 8.74 | 82.3 |
| Both reductions | 39.9 | 51.6 | 29.9 | 75.3 | 39.6 | 59.4 | 55.7 | 38.2 | 8.93 | 79.4 |
| No Blade or Cup suit trigger | 44.9 | 50.4 | 59.8 | 48.1 | 40.8 | 45.1 | 64.3 | 40.9 | 9.84 | 77.4 |
| High Stakes +1 | 43.6 | 35.4 | 14.9 | 62.8 | 35.0 | 84.7 | 67.2 | 49.6 | 9.61 | 80.5 |
| Reply bonus from turn 2 to 4 | 45.7 | 44.1 | 15.7 | 79.1 | 24.6 | 79.7 | 64.5 | 42.4 | 8.67 | 84.6 |
| Reply bonus from turn 1 to 3 | 46.2 | 43.2 | 15.8 | 75.7 | 28.9 | 81.8 | 65.2 | 39.4 | 8.77 | 83.4 |
| Coin unlocks on turn 2 | 44.6 | 42.2 | 16.4 | 74.3 | 26.8 | 81.2 | 67.7 | 41.3 | 8.71 | 82.7 |
| Coin unlocks on turn 3 | 44.9 | 42.3 | 16.8 | 77.4 | 26.3 | 82.0 | 64.0 | 41.2 | 8.73 | 84.2 |
| No Coin | 49.5 | 42.0 | 15.9 | 76.7 | 25.2 | 83.0 | 65.7 | 41.0 | 8.79 | 83.5 |

**Fresh deals check.** Across 5,040 games per row on a separate seed, the first player won 45.2% live, 45.4% with the second-turn bonus delayed, 39.1% under both suit reductions, 42.6% with both reductions plus the delay, and 51.3% without the Coin. Removing it made Wild Leaves fall from 21.3% to 17.1% and raised same-turn double captures from 16.1% to 17.7%. The Coin is already almost automatic, yet deleting it solves the wrong problem first.

**Custom-deck check.** On another seed with 240 games against each of the other 13 lists, Blade and Cup won 2,792/3,120 live, 2,469/3,120 under both reductions and 1,676/3,120 without Blade and Cup triggers. This last test keeps movement, printed abilities, costs, stats and Arrival timing. Stone's suit protection naturally has nothing to stop in that control. It diagnoses the source of the advantage. Removing suit identity would lose some of the best moments.

**What I would test next.** Put a price on repeated suit effects without taking them away from a single large play. My first prototype would give each player one full Blade cut and one full Cup buff per turn, across the table. Further plays still get their printed abilities. A second variant would replenish both once per pot instead. In both, explicitly preserve the ability of a traveler to trigger in a new pot on a later turn. The global version makes sequencing and baiting valuable but can punish the player for playing two cards. The per-pot version rewards spreading and could make Skiff Man even stronger. Include a simpler third comparison with today's rules and reworked starter lists. Show the remaining triggers clearly in any human prototype. None of these rules should be added before agreement.

I would test a missed-opener alternative separately. If the first player makes no play on turn one, let them look at their next two cards and put one on top. No extra card, mana, random free unit or permanent power. Watch for deliberate passing to find a key combo. Test the option *after* stabilizing the suit rules. The current turn-seven jump is better than the +1 test for average length and Leaf viability. Keep +3 for now.

## AI and technical findings

The production Dealer in [threepots-fields.js](threepots-fields.js) is the strongest available Fields opponent. The deeper rollout engines in the Classic lab depend on Classic's rules and ten-card evaluations. They cannot evaluate this board directly. Watch and the seven named opponents all use the same Fields policy. The first player's draw, the second player's Coin and the automatic redraw of side 1 are part of the actual engine in these runs.

1. **No hidden-card cheat found.** The Dealer hides opponent hand identities and both deck orders, except for an active top-three choice. Random previews use a fixed middle roll. This can systematically misvalue Lucky outcomes, random targets and Chain. Use exact enumeration of small target sets and calibrated samples for remaining variance.
2. **It sees short combinations.** It evaluates current actions, then selectively checks one further own action from the best few candidates and Coin. It stops through choices or hidden draws. It does not simulate an opponent's next turn. It discounts movement and prunes folds unless there is an allied card, own HP is at most three, opposing bodies have five more total HP and the opponent has no pot. A serious retreat study needs a policy allowed to discover an earlier fold.
3. **A concrete missed defense.** With right lost and left at 4 HP, a fresh opposing Cairn with 1 ATK will strike for 4 on its next dawn. On the responder's sixth turn, the Dealer put its one-mana Lantern Moth beside Barber and Rocketeer in middle, then lost immediately. Placing Moth left instead survived the seventh turn of the attacker. Pressure uses current attack, ignores the next +3, treats two defenders as safe and ignores routes. A disposable probe adding only the next +3 to projected attacker power and strike scored 2,762 wins and 21 draws as side zero in 5,600 mirror games. The unchanged control on those deals had 2,694 wins and 21 draws. That is a small improvement on matched deals, with no clear head-to-head majority. The live policy stays unchanged. Build an explicit check for forced loss, then compare both AI assignments on unseen deals.
4. **Seat-dependent death order fixed.** Both rows were cleared correctly but the bottom player's healing or damaging Farewell always resolved first. A one-HP Gull survived at 2 HP or died and drew depending on seat. Resolve the acting player's simultaneous losses left to right, then the other player's, then any new wave. The Blade preview now passes the acting side through. Four mirrored tests check actual units, draw, preview purity and observer order. I chose active-side priority because it follows the attacker's decision and gives identical mirrored outcomes. It is a tie-break for an otherwise unspecified interaction.
5. **Measurement pitfalls.** The pace lab intentionally benchmarks six decks including mirrors. Use the deck lab's `seven` or this audit's `live` for all seven. Historical `current` and `tableLive` are different rules. Use final five separately from the responder's sixth card. Distinguish ever playable, chosen, and actually winning with a card. The play rate is a measure of this pilot's preferences. It cannot tell us which cards humans consider fun.

## Proposed card work

Start with a wounded-enemy opponent made from existing cards. That will expose three missing effect families with no new assets. The following six designs are unimplemented sketches, ordered for prototyping. Costs and stats are starting bids. The suit is part of the price.

| Card | Suit, cost, stats | Printed text | Decision and counterplay |
|---|---|---|---|
| Lock Tender | Stone · 3 · 2/4 | Arrival: Bridge 2 HP. If you sent 2, gain Shield. | Turn a doomed lane's HP into one more defense. Attack the weakened source or block the transfer by pressuring elsewhere. |
| Low Tide Runner | Leaf · 2 · 1/3 | Crossing: If this pot trails in HP, gain +2 ATK this turn. | Reward leaving a won pot to rescue a weaker one. Fresh cards still cannot hit pots. Limit the bonus to once a turn if free extra moves become common. |
| The Wake Bell | Stone · 5 · 2/6 | The first allied Farewell here triggers twice. | A sacrifice engine worth guarding. It must be alive after simultaneous removal. Kill the Bell first or force the wrong ally to fall. One trigger per Bell, preserved on folding. |
| Ash Collector | Blade · 3 · 2/2 | Arrival: If a foe here is damaged, draw 1. | A prey build-around that supplies cards instead of another hit. Stone and Shield deny setup. Test only after tuning Blade, which can enable it alone. |
| Last Lantern | Cup · 4 · 1/4 | Farewell: Give the weakest ally in each other pot +1/+1. | Encourages a wider swarm. Empty lanes waste it. The weakest is the lowest current HP with leftmost ties. High risk of compounding Cup dominance, so test late. |
| The Ferryman | Leaf · 6 · 3/5 | Your other allies here can move. | A legendary that makes ordinary Arrivals travel. No attack resets or free replay of a visited pot. The other player can remove the Ferryman or attack the lane the convoy emptied. Test whether a once-per-turn passenger limit is needed. |

**First card revision candidates.** Give Tusker a reason to stay put, such as “Gain +1 HP if you end your turn here without moving” once per card. For Host, test a choice of which pot to repair so it can hold one lane while saving another. For Whelp, test clearer hatch planning by the AI before a price cut. For Glassblower, compare losing Shatter with keeping its whole identity and reducing its own HP by one. Its Shield and ability to confer Shield are the exciting parts. Do not stack those changes or preempt the suit work.

**Folding experiment.** First let the improved Dealer consider a retreat with 4–6 HP left. If deliberate salvage remains unattractive in human games, compare one optional concession benefit. Pick one returned survivor and reduce its replay cost by one this turn only, minimum one. Preserve wounds, visits and attack state. A pot is a real cost. Reject the idea if folding a healthy pot for two triggers becomes standard. No new currency or global catch-up damage.

## A generous reason to return

**Proposed direction for discussion.** Keep every current card, opponent, saved deck and practice option available from day one. The collection should tell the history of a player's games. A separate tavern tour can unlock harder rematches and alternate rules without shrinking the existing game.

- **First evening.** Pick any opponent. After the game, offer one short rematch puzzle based on the signature list. Let the player borrow either side. Reward completing the lesson, even if the match is lost. The first reward is a collection stamp. A first win with any three different plans earns a cosmetic card back.
- **The seven tables.** Dealer teaches arriving in two pots. Smith tests timing a cut around Shield. Gatekeeper evacuates a won lane. Scholar asks the player to race a growing row. Sparring Master teaches Ram's escape. Charm-Maker offers a choice between card access and defense. Magistrate sets up a lethal Farewell. A harder rematch changes a few known deck slots and the opponent's priorities, never hidden mana or a rigged draw. Preview the change.
- **A short run.** Start with a borrowed 20-card list. After each of three matches, choose one of three themed two-card swaps or keep the deck. Show the next opponent before choosing. One retry, then a recap showing the pivotal play. Allow saving the ending list to an explicitly chosen new case. Never overwrite the source. A later draft can use four five-card packets with a visible curve and a final swap.
- **Collection and mastery.** Track firsts such as winning after folding, carrying a Shield across a pot and triggering three different Farewells. Award alternate frames, stamps, card backs, then optional foils that keep portraits still. Let play with a loaner count. A weekly seeded challenge can be replayed from an archive. No streak penalties, timed power or duplicate currency.
- **New cards later.** Trial new sets as complete free loaner decks. For permanent discovery, let the player choose a favorite print after a short themed objective, with a direct alternate route through ordinary play. Keep the competitive pool equal and the current collection intact. Decide whether the collectible should be a print or the gameplay card before implementing an economy. My preference is permanent free rules access with collectible prints.

The first progression prototype should be **one replayable lesson and one three-match tour on paper**. Measure whether players voluntarily choose a different deck, immediately retry a puzzle, and return to a favorite opponent. A reward should not be needed to make the next decision interesting.

## Development order

| Step | Deliverable | How to decide |
|---|---|---|
| 1 · Completed | Deterministic paired lab, exact opening odds, full-pool catalog, custom stress lists, replay traces and mirrored Farewell fix | Reproduce decisions, account for every card, pass existing tests and preserve both games. |
| 2 · Next | Dealer fixtures for the Cairn threat, Gull fold, Whelp hatch, covered crossings, double lethal and a hidden-draw choice | Measure tactical success and latency on compact devices. A new policy must beat the old one across both assignments, never inspect hidden cards and repeat key balance findings on fresh deals. |
| 3 | Compare global and local suit limits with revised teaching lists and unchanged rules | Track both extreme matchups, the 13-opponent challenge, first capture, move value and how often a player cannot answer. Include hybrid and mono-suit builds. |
| 4 | Recheck Coin, missed-opening choice, fold, and turn-seven response on the best two rulesets | Play mirrored human sets. Ask players to identify a turning point and a different line. Check actual duration and whether a loss felt decided at the deal. |
| 5 | Two starter revisions plus Wounded Prey. Prototype Lock Tender, Runner and Wake Bell one at a time. | Each new card should create a line another existing card cannot. Require an opponent demonstration of counterplay. |
| 6 | Approve a progression direction, then prototype one tour, mastery stamps and a three-match run | Look for voluntary rematches and variety before expanding content. Keep Classic and existing storage keys isolated. |

For review, aim for 47–53% first-player score after independent paired tests, starters mostly within 43–57%, no persistent 80/20 intended matchup, a broad challenge list below 65% against serious opposition, and a median around eight to ten rounds. Do not manufacture a 50% first-capture result. Winning a pot should matter. Human sessions should include both seats, new and experienced players, one high-contrast matchup, one mirror and one custom counterpick on desktop and touch.

## Reproducing the audit

Run from the main project root with Node. The audit runner emits one JSON object per mode. The arguments are deal count, modes, seed and worker count. Varying that count partitions the same deal indices. A deal reverses initiative while retaining each deck's physical side, initial shuffle and per-side AI random stream. Later randomness may diverge after different actions. The 500-action guard fails loudly. Live league, challenge and duels exclude mirrors. The pool redraws both decks for each pair of games.

```powershell
$env:FIELDS_DEALER = 'v19'
node tools/threepots-fields-opening-odds.js
node tools/threepots-fields-audit-check.js
node tools/threepots-fields-audit.js 200 live 611277 6
node tools/threepots-fields-audit.js 5000 pool 833221 6
node tools/threepots-fields-audit.js 65 challenge 554971 6
node tools/threepots-fields-audit.js 100 duels 930111 6
node tools/threepots-fields-audit.js 80 live,cut,support,soft,plain,delay,calm 391127 4
node tools/threepots-fields-audit.js 80 coin2,coin3,late,noCoin 391127 6
node tools/threepots-fields-audit.js 225 mirror,keep,fish 245711 4
node tools/threepots-fields-audit.js 120 mixed,mixedSoft,mixedPlain 180977 5
node tools/threepots-fields-audit.js 120 soft,softDelay,delay,live,noCoin 180291 5
node tools/threepots-fields-slots.js 700 773119
node tools/threepots-fields-audit.js trace 1139 1
Remove-Item Env:FIELDS_DEALER
```

The audit and substitution runners use the archived Dealer when `FIELDS_DEALER=v19`. The separate legacy deck lab always uses the installed Dealer. The opening odds depend only on deck lists and redraws.

The ten simulation commands including the slot comparisons account for **129,540 game runs**. This includes matched replays across treatments and is not a count of independent deals. It excludes smoke tests, small manual branches, the older deck-lab cross-checks and the disposable AI probe. No stalls or illegal actions in the counted batches. The combined results reconcile two sides, 40 deck appearances and ten original and final opening slots per game. The live deck lab cross-check is `node tools/threepots-fields-deck-lab.js 120 seven,blitz,stress 453917`. Its legacy custom tests use six opponents. The current live engine includes the Farewell fix.

For clarity, `cut` reduces Blade to 1, `support` excludes the arriving Cup, `soft` combines those two, `plain` disables both suit triggers, and `calm` uses +1 attack at High Stakes. `delay` moves the second player's turn-two bonus to turn four. `late` moves the turn-one bonus to turn three. `mixed` tests the Blade and Cup list against all other lists. `keep` and `fish` change only side zero's redraw in mirrors. For the separate AI probe I used `400 mirror 245711`, first with normal policies, then with only side zero adding +3 to projected enemy attacks, defender-clearance checks and the cost of spending an attacker when the enemy's next turn was at least seven. The probe was exploratory and is not a runtime option.

The code and results describe local AI play. They cannot establish human win rates, popularity, fun, actual minutes per match or retention. No human participants, online telemetry or live mobile hardware were used.
