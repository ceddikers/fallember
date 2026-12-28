# Three Fields · Movement and card interactions

## In the game

The first Leaf move each turn that would cost mana is free. A card that moves for free keeps that allowance available. Attack state, summoning sickness and High Stakes bonuses travel with the card. The Wild Leaves starter keeps all 20 slots mobile. Surveyor, All In, Gull and One Who Fell replace Eel-Netter, Tusker, Coal Toad and Quickscale.

The interactions work in any deck. Arrival triggers the first time a card enters each pot, including a Leaf move or a replay after folding. Crossing triggers on every move. A card remembers both the pots it has visited and any first-time effects it has used. Unless a duration is specified, attack gains stay with the card.

| When it happens | Cards | Result |
|---|---|---|
| First hit survived with actual HP loss | Quarry Ox, Sleeper, Chain Gang, Road Ogre | Gain 1 attack after damage. |
| First time lost HP is restored | Keeper, Ash Pilgrim, Sparring Golem, Swimmer | Gain a Shield. Raising maximum HP does not trigger it. |
| Arrival alongside another friendly Guard | Giant’s Hands, Model Maker, Stevedore, Collector | Gain 1 attack. |
| First friendly card that moves into this card’s pot | Storm Drummer, Stilt Walker, Porter, Brazier Bearer | The arriving card gains 1 attack. |
| Crossing into a pot containing a damaged enemy | Eel-Netter, Fogfang, Quickscale, Sawyers | Gain 1 attack for this turn, once per turn. |
| Arrival against a damaged enemy | Heron, Fire Chief, Sword Planter, Ash Painter | Gain Rush. The enemy must already be damaged before Arrival deals damage. |

### Examples

- Move Night Postman into a defended pot for free. If the enemy survives with less than full HP, play Heron to attack immediately without retaliation on its first attack.
- Play Moon Reaper beside Sackhead. Sacrifice makes it a 7/5 and Sackhead’s Farewell draws a card. Moon Reaper strikes damaged defenders for 9. Its counter and pot damage stay at 7.
- Move Skiff Man into a new pot with two allies. Its Cup icon gives all three cards +1/+1, then Arrival offers Bridge. A return trip to the same pot triggers neither bonus.
- Set up Storm Drummer, then move Ember Whelp in. The Whelp becomes a 5/5 Ember Drake before any temporary attack bonuses.
- Put Model Maker beside a Guard. The Guard unlocks an attack bonus and Model Maker still has its own Shield.
- After Swimmer takes damage, moving to a new pot heals it and activates its one-time Shield.

The design drew on [Hearthstone’s first surviving hit](https://hearthstone.blizzard.com/en-us/news/23652237/forged-in-the-barrens-is-now-live), [Shadowverse’s rewards for developing a board](https://shadowverse.com/cards/cardpack/fortuneshand?lang=en) and [Magic’s ally arrival triggers](https://magic.wizards.com/en/news/feature/streets-of-new-capenna-mechanics-2022-04-07). Here the relevant state is visible within a single pot.

## Corrected Dealer tests

The AI previously copied rows based on an action’s pot index. Discover choices store the index on the pending prompt. An unchosen preview could mutate real units and affect later previews. In a controlled example, asking the AI to choose between Barrier, Training and Stamina modified a 1/2 card into a shielded 2/3 before the choice was applied. The AI now copies the pending pot’s rows. Tests assert that choosing an action leaves the entire match unchanged, including previews that would cause a death.

This invalidates earlier balance estimates involving Discover. All results below use the corrected two-action Dealer. The six starters face the other five with seats reversed on each deal. No mirror matches. A deck's percentage counts wins across all its appearances, with draws left in the denominator. Leaf moves are the average number of moves by Wild Leaves per game. Matches last until a win or the regular empty-deck settlement. Human enjoyment and real playing time require playtesting.

## Main comparison

Each row includes 2,100 matches on fresh deals, or 700 appearances per deck. A setup’s strongest deck can still have individual weak matchups. Small differences of a few percentage points can be noise, particularly after screening several variants. These six starter lists cannot measure the full custom deck pool.

| Setup | Crossroads | Wild Leaves | Steel Rush | Stone Circle | Second Wind | Lucky Draw | Starter wins | Leaf moves | Rounds | Past 15 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| bay | 49.4% | 48.0% | 54.6% | 46.7% | 54.9% | 46.0% | 57.9% | 6.00 | 10.02 | 2.8% |
| control | 49.9% | 47.7% | 65.7% | 38.7% | 37.1% | 60.4% | 44.0% | 5.97 | 9.91 | 2.7% |
| cove | 48.6% | 49.1% | 52.0% | 48.6% | 53.3% | 48.0% | 45.7% | 6.22 | 9.99 | 2.9% |
| current | 48.3% | 48.7% | 64.6% | 41.4% | 38.4% | 58.4% | 45.0% | 6.07 | 9.94 | 3.6% |
| discover | 55.9% | 45.4% | 74.1% | 52.0% | 46.9% | 25.4% | 44.6% | 5.88 | 9.73 | 3.6% |
| dock | 50.4% | 47.6% | 52.6% | 47.1% | 52.0% | 50.3% | 55.7% | 6.09 | 10.05 | 3.5% |
| isle | 44.1% | 51.7% | 46.3% | 49.6% | 50.7% | 57.1% | 57.8% | 6.23 | 10.03 | 3.4% |
| jetty | 43.7% | 53.1% | 48.0% | 47.1% | 49.4% | 58.1% | 57.8% | 6.39 | 10.07 | 3.6% |
| sand | 47.7% | 44.0% | 53.7% | 50.6% | 52.3% | 51.3% | 55.3% | 6.07 | 10.14 | 3.5% |

- **control** uses the new movement and deck list with the original card text.
- **current** is the playable ruleset including the 24 revised cards.
- **discover** uses the earlier proposal of +1 mana on all Discover cards up to 7, and −1 HP at original costs 3 or less, with a minimum of 1 HP. Lucky Draw fell to 25.4% and Steel Rush reached 74.1%.
- **cove** uses the smaller adjustments below and keeps the live opening. It averaged 9.99 rounds, with 60 games going past round 15 and 12 HP settlements. The starter took 960 of 2,100 matches.
- For the remaining rows, the same cards as **cove** were used. **bay** restores the starter’s first draw. **jetty** and **isle** skip the second player’s first or second draw respectively. **sand** and **dock** remove the second player’s turn-one or turn-two bonus mana respectively. Each of these overshot toward the first player.

### Suggested balance changes, simulation only

The tests modify base stats wherever those cards appear. The deck editor and both local builds retain their original numbers.

| Change | Cards |
|---|---|
| −1 HP | Cook, Ink Master, The Old Hand, Lamplighter |
| −1 ATK | Duskwing, Sweeper, Scaled Lancer, Sable |
| −1 HP | Black Sun, The Rival |
| +1 HP | Shellback |
| +1 HP | Bell Boy, Keeper, Porter |
| +1 HP | Pilot |

The revised Discover price proposal is unnecessary in this test. The four affected Discover cards still offer a choice but are easier to clear. Attack reductions on Rush cards leave them able to act immediately. Extra survival time gives Guard and healing strategies more chances to use their effects.

### Head-to-head wins with the cove changes

Each entry counts wins against the column deck out of 140 games. Missing wins in opposing entries are draws.

| Deck | Crossroads | Wild Leaves | Steel Rush | Stone Circle | Second Wind | Lucky Draw |
|---|---:|---:|---:|---:|---:|---:|
| Crossroads | — | 69 | 61 | 62 | 67 | 81 |
| Wild Leaves | 71 | — | 53 | 80 | 62 | 78 |
| Steel Rush | 79 | 87 | — | 65 | 69 | 64 |
| Stone Circle | 78 | 60 | 75 | — | 68 | 59 |
| Second Wind | 73 | 78 | 70 | 72 | — | 80 |
| Lucky Draw | 59 | 61 | 76 | 80 | 60 | — |

Wild Leaves went 78–62 against Lucky Draw but won only 53 of 140 against Steel Rush. A movement deck is still vulnerable to a well-timed Rush attack. Against slower decks it can take advantage of open lanes.

## Independent opening test

These matches use the same 15 suggested card changes and 2,400 games per setup. Reserve, stash and save unlock the second player’s coin on turn 2, 3 or 4. Third and fourth move the second player’s turn-two bonus mana to turn 3 or 4. Cove keeps the regular opening.

| Setup | Crossroads | Wild Leaves | Steel Rush | Stone Circle | Second Wind | Lucky Draw | Starter wins | Leaf moves | Rounds | Past 15 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| cove | 47.1% | 50.0% | 53.4% | 49.5% | 48.0% | 51.3% | 45.8% | 6.14 | 10.02 | 3.0% |
| fourth | 46.1% | 48.9% | 57.3% | 48.1% | 49.1% | 50.1% | 49.3% | 6.13 | 10.05 | 3.4% |
| reserve | 50.5% | 44.8% | 51.3% | 52.0% | 50.5% | 50.9% | 46.1% | 6.04 | 10.12 | 3.5% |
| save | 50.9% | 45.6% | 51.0% | 49.1% | 50.0% | 53.1% | 47.8% | 5.95 | 10.07 | 3.2% |
| stash | 50.8% | 43.3% | 53.8% | 51.5% | 49.5% | 51.0% | 48.2% | 6.06 | 10.14 | 3.9% |
| third | 47.3% | 49.6% | 55.8% | 51.8% | 48.8% | 46.5% | 46.4% | 6.16 | 10.05 | 3.1% |

The regular opening repeated the movement result (6.14 moves, Wild Leaves at 50%) but had a second-seat edge. Moving the bonus to turn 4 gave the closest seat split at 49.3% for the starter. That test also put Steel Rush at 57.3%. The live opening stays unchanged. A human test should check whether the extra turn-four mana makes attacks feel too abrupt.

## Reproduce the batches

The corrected screening and validation batches below total 68,460 matches. Run from the project root. Full card deltas for each label are in the lab’s packages and tune function. The first four batches are screening runs. Some use the same deals across alternatives. The last two use fresh seeds.

```sh
node tools/threepots-fields-deck-lab.js 20 A,B,C,D,E,F,bastion,control,current,discover,edge,pressure,tempo 916135
node tools/threepots-fields-deck-lab.js 16 G,H,I,J,K,L,M,N,O,P,Q,R,rush4,rush5,rush6,rush7,rush8,rush9 916135
node tools/threepots-fields-deck-lab.js 24 S,T,U,V,W,X,Y,Z,dash,forge,kiln,ward 41793
node tools/threepots-fields-deck-lab.js 42 W,Z,bank,harbor,hearth,quay,ridge,river 492780
node tools/threepots-fields-deck-lab.js 70 bay,control,cove,current,discover,dock,isle,jetty,sand 612768
node tools/threepots-fields-deck-lab.js 80 cove,fourth,reserve,save,stash,third 683952
```

## Screening results

### 600 matches per setup, seed 916135

| Setup | Crossroads | Wild Leaves | Steel Rush | Stone Circle | Second Wind | Lucky Draw | Starter wins | Leaf moves | Rounds | Past 15 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| A | 56.0% | 45.5% | 70.5% | 58.5% | 51.5% | 18.0% | 46.0% | 5.72 | 9.68 | 3.2% |
| B | 57.0% | 48.0% | 71.0% | 53.5% | 51.5% | 19.0% | 44.3% | 5.90 | 9.59 | 2.5% |
| bastion | 56.5% | 45.5% | 72.5% | 56.5% | 49.0% | 20.0% | 47.0% | 5.74 | 9.7 | 3.5% |
| C | 56.5% | 47.5% | 65.5% | 57.5% | 54.0% | 19.0% | 47.5% | 5.91 | 9.75 | 3.3% |
| control | 50.5% | 47.5% | 72.0% | 36.5% | 33.0% | 60.5% | 45.0% | 5.83 | 10.04 | 3.8% |
| current | 51.5% | 46.5% | 73.5% | 36.5% | 33.0% | 59.0% | 46.2% | 5.83 | 10.04 | 4.2% |
| D | 49.0% | 44.0% | 74.0% | 62.5% | 51.0% | 19.5% | 41.8% | 5.36 | 9.59 | 2.7% |
| discover | 59.5% | 52.0% | 79.0% | 48.0% | 39.5% | 21.5% | 45.7% | 5.91 | 9.7 | 2.8% |
| E | 48.5% | 46.0% | 72.5% | 59.0% | 51.5% | 22.0% | 40.2% | 5.49 | 9.61 | 2.5% |
| edge | 57.0% | 51.5% | 77.0% | 52.0% | 42.5% | 19.5% | 44.7% | 5.88 | 9.66 | 3.2% |
| F | 52.5% | 47.0% | 68.5% | 59.5% | 52.0% | 20.5% | 40.3% | 5.58 | 9.53 | 1.8% |
| pressure | 56.5% | 53.5% | 77.0% | 47.5% | 43.0% | 22.0% | 42.8% | 6.00 | 9.64 | 2.8% |
| tempo | 62.5% | 54.5% | 71.0% | 47.5% | 43.5% | 20.5% | 44.3% | 6.10 | 9.66 | 3.0% |

### 480 matches per setup, seed 916135

| Setup | Crossroads | Wild Leaves | Steel Rush | Stone Circle | Second Wind | Lucky Draw | Starter wins | Leaf moves | Rounds | Past 15 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| G | 48.1% | 36.9% | 59.4% | 45.6% | 46.9% | 63.1% | 49.2% | 5.64 | 10.24 | 4.4% |
| H | 46.3% | 40.6% | 55.6% | 48.8% | 45.6% | 63.1% | 50.4% | 5.74 | 10.19 | 3.3% |
| I | 53.1% | 36.9% | 55.6% | 45.6% | 45.6% | 63.1% | 45.8% | 5.54 | 10.11 | 3.5% |
| J | 50.0% | 40.0% | 55.0% | 45.0% | 47.5% | 62.5% | 48.8% | 5.76 | 10.06 | 4.2% |
| K | 43.8% | 35.6% | 61.3% | 46.9% | 48.1% | 64.4% | 49.0% | 5.65 | 10.03 | 3.5% |
| L | 42.5% | 42.5% | 48.8% | 48.1% | 51.3% | 66.3% | 46.5% | 5.78 | 10.22 | 4.0% |
| M | 48.1% | 41.3% | 56.3% | 49.4% | 47.5% | 57.5% | 48.1% | 5.62 | 10.09 | 2.7% |
| N | 48.1% | 41.3% | 55.0% | 53.8% | 49.4% | 52.5% | 46.3% | 5.66 | 10.14 | 2.9% |
| O | 45.0% | 40.6% | 54.4% | 50.6% | 48.1% | 61.3% | 46.7% | 5.67 | 10.18 | 3.1% |
| P | 47.5% | 40.0% | 55.6% | 51.3% | 43.8% | 61.9% | 50.0% | 5.79 | 10.15 | 3.3% |
| Q | 51.9% | 43.8% | 58.1% | 55.6% | 52.5% | 37.5% | 48.5% | 5.78 | 10.04 | 2.7% |
| R | 47.5% | 42.5% | 59.4% | 56.3% | 50.0% | 44.4% | 46.0% | 5.83 | 10.16 | 4.4% |
| rush4 | 46.3% | 46.9% | 64.4% | 43.1% | 37.5% | 61.9% | 47.9% | 5.91 | 10.08 | 4.2% |
| rush5 | 46.3% | 47.5% | 62.5% | 43.1% | 36.3% | 64.4% | 46.0% | 5.97 | 10.05 | 3.3% |
| rush6 | 45.0% | 47.5% | 61.3% | 43.1% | 39.4% | 63.8% | 42.7% | 5.88 | 10.1 | 3.8% |
| rush7 | 48.8% | 48.1% | 60.6% | 41.3% | 36.3% | 65.0% | 44.2% | 5.99 | 9.88 | 2.5% |
| rush8 | 42.5% | 43.1% | 65.6% | 41.9% | 40.6% | 66.3% | 46.3% | 5.88 | 9.87 | 2.7% |
| rush9 | 40.0% | 51.9% | 55.0% | 45.6% | 41.3% | 66.3% | 44.8% | 5.93 | 10.11 | 4.4% |

### 720 matches per setup, seed 41793

| Setup | Crossroads | Wild Leaves | Steel Rush | Stone Circle | Second Wind | Lucky Draw | Starter wins | Leaf moves | Rounds | Past 15 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| dash | 43.3% | 50.8% | 40.8% | 58.8% | 52.5% | 53.8% | 45.4% | 6.20 | 9.94 | 2.4% |
| forge | 41.7% | 49.2% | 47.9% | 55.4% | 53.3% | 52.1% | 45.8% | 6.13 | 9.89 | 2.4% |
| kiln | 43.3% | 51.3% | 45.0% | 57.5% | 49.2% | 53.3% | 46.3% | 6.29 | 10.08 | 2.9% |
| S | 44.2% | 50.0% | 41.3% | 59.6% | 51.7% | 53.3% | 45.4% | 5.77 | 9.89 | 2.4% |
| T | 45.0% | 49.6% | 43.8% | 60.0% | 51.7% | 50.0% | 43.9% | 5.77 | 9.97 | 2.8% |
| U | 45.0% | 47.1% | 46.3% | 58.3% | 51.7% | 51.7% | 44.3% | 5.73 | 9.95 | 3.3% |
| V | 43.8% | 49.2% | 45.0% | 57.5% | 52.5% | 52.1% | 44.4% | 6.19 | 9.98 | 3.2% |
| W | 45.0% | 46.3% | 48.3% | 56.7% | 51.3% | 52.5% | 44.9% | 5.98 | 9.93 | 3.2% |
| ward | 44.6% | 50.8% | 41.7% | 60.0% | 53.3% | 49.6% | 44.9% | 6.19 | 9.99 | 2.5% |
| X | 44.6% | 49.2% | 46.7% | 58.8% | 53.3% | 47.5% | 44.0% | 6.18 | 10.02 | 3.3% |
| Y | 45.8% | 46.7% | 47.9% | 59.6% | 52.5% | 47.5% | 43.8% | 5.75 | 9.98 | 3.5% |
| Z | 46.3% | 50.4% | 45.8% | 55.8% | 53.8% | 47.5% | 44.3% | 6.03 | 9.95 | 3.2% |

### 1260 matches per setup, seed 492780

| Setup | Crossroads | Wild Leaves | Steel Rush | Stone Circle | Second Wind | Lucky Draw | Starter wins | Leaf moves | Rounds | Past 15 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| bank | 38.1% | 50.7% | 53.3% | 47.4% | 49.5% | 61.0% | 53.2% | 6.26 | 10.1 | 2.5% |
| harbor | 47.4% | 52.1% | 43.3% | 51.0% | 49.3% | 56.4% | 46.0% | 6.23 | 10.11 | 4.0% |
| hearth | 38.8% | 51.4% | 50.2% | 50.0% | 51.9% | 57.1% | 46.9% | 6.25 | 10.13 | 3.5% |
| quay | 45.5% | 47.4% | 50.0% | 46.4% | 50.0% | 60.5% | 54.0% | 6.14 | 10.22 | 3.1% |
| ridge | 49.3% | 52.9% | 44.8% | 46.7% | 48.8% | 57.4% | 45.9% | 6.23 | 10.07 | 4.1% |
| river | 40.2% | 51.4% | 50.5% | 51.9% | 50.0% | 55.5% | 45.6% | 6.27 | 10.09 | 3.9% |
| W | 39.5% | 50.5% | 50.5% | 54.3% | 49.5% | 55.5% | 46.5% | 6.26 | 10.09 | 3.7% |
| Z | 42.9% | 52.9% | 46.4% | 53.8% | 47.6% | 55.7% | 46.7% | 6.33 | 10.12 | 3.3% |
