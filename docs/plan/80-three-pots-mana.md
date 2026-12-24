# Plan 80: mana for Three Pots

Written 2026-12-24. The user: "should we have a mana system? can we balance it around that? first create a plan and see if its viable", and "like start at 3, go up each turn". Then: "build the mana system add it stylishly to the ui too, and try different starting amounts/ending amounts and see which games were the most fun across thousands of simulations".
**Built 2026-12-24, published the same day (c525902) without area 5's 15 cards.** What it looks like and what changed is in the changelog, #three-pots-mana-2026-12-24.

## The rules

- **4 mana on your first turn, 1 more each turn, four turns each: 4, 5, 6, 7.** What you don't use is gone.
- **Play as many cards as you can pay for**, then END TURN.
- **Every card has a price in mana**, measured by the lab (`tools/threepots-lab.js`), in the violet gem at its lower left corner.
- **Moving a Leaf costs 1 mana.** Folding is free, but you pay again for the cards that come back.
- **Standing is gone.** The game ends after four turns each.
- **Whoever goes first gets 1 more mana every turn, and starts with 3 chips.** The other side has the last turn, which is the biggest. With neither, going first won 20 games in 100; with the mana alone 36; with both 48.
- A table trick has no mana: there you count moves, as before.

All of it is one line in `tools/threepots.js`: `MANA`.

## Which amounts make the best games

7,143 games between two players who both think ahead, over 18 ways to start and end, each at two or three levels of price. Fun can't be measured, so the score is made of what goes with it: the winner had been well behind (comeb), three quarters through it was still open, it ended close, few runaways, hard choices, turns with two cards or more, few turns with nothing to do, little mana wasted, the better player winning, and a deck of only the best cards not beating a mixed one. `tools/threepots-mana/score.js` has the weights.

| Mana | Turns | Games | Score | Comebacks | Turns with 2+ cards | Turns with nothing to do | Only-the-best deck beats a mixed one |
|---|---|---|---|---|---|---|---|
| 5 to 8 | 4 | 593 | 80 | 63 | 45 | 6 | 51 |
| **4 to 7** | 4 | 933 | **79** | 65 | 48 | 6 | 50 |
| 3 to 6 | 4 | 686 | 78 | 68 | 49 | 5 | 49 |
| 3 5 7 9 | 4 | 248 | 76 | 71 | 45 | 10 | 48 |
| 3 to 7 | 5 | 650 | 76 | 66 | 25 | 10 | 53 |
| 4 to 8 | 5 | 536 | 74 | 62 | 24 | 10 | 49 |
| 2 4 6 8 | 4 | 644 | 74 | 75 | 47 | 11 | 63 |
| 2 to 6 | 5 | 334 | 72 | 63 | 26 | 12 | 51 |
| 1 to 5 | 5 | 301 | 71 | 70 | 30 | 13 | 59 |
| 1 to 6 | 6 | 332 | 68 | 58 | 17 | 22 | 50 |
| 3 to 8 | 6 | 254 | 67 | 63 | 12 | 20 | 51 |
| 2 to 7 | 6 | 346 | 66 | 61 | 14 | 21 | 52 |
| 3 to 9 | 7 | 255 | 56 | 50 | 6 | 31 | 38 |
| No mana (as it was) | | 145 | 63 | 37 | | | 88 |

- **Four turns beat five, and five beat six.** You hold seven cards and draw no more, so a longer game only adds turns with one card or none.
- **The first three can't be told apart** (luck moves a score by 2 or 3). 4 to 7 was picked because it stayed good at every price level and is in the middle of the three. The user's own idea, 3 to 6, is one number away: `start: 3`.
- Comebacks went from 37 to 65 in 100, and a deck of only the best cards went from beating a mixed one 88 times in 100 to an even fight.
- Saving mana for the next turn made it worse, so it is not in.

**Again on the finished game.** Those games were played with first-guess prices. The best three were played once more with the real ones (`again.js`, 1,712 games). It is stricter about a turn with nothing to do (it also counts a turn where a player could play and chose not to), so its scores are lower and can only be compared with each other:

| Mana | Games | Score | Comebacks | Better player wins |
|---|---|---|---|---|
| 3 to 6 | 639 | 65 | 65 | 72 |
| **4 to 7** | 594 | **64** | 68 | 72 |
| 5 to 8 | 633 | 63 | 67 | 70 |

Still level, give or take 2 or 3. So the choice between them is a matter of taste.

## Prices

From `tools/threepots-lab.js`: 42,080 games between good players, in which every card's price went up or down by 1 now and then, so the lab could see what a mana is worth. A card's strength is known to within a quarter of a point (a point is one more on its number).

- **A mana is worth little on a cheap card and a lot on a dear one:** 0.12 points around 2 mana, 0.57 around 5. So prices that are strictly fair bunch up at 1 and at 5. Instead the cards are put in order of strength and shared out: 16 of 111 cost 1, then 26, 24, 16, 11, 9 and 9 cost 7 (`--share`).
- **How many cost 6 and 7 is what matters most.** With only 10 there, a deck of the twelve dearest cards won 65 in 100 against everything, and mana meant nothing. With 18 it wins under half.
- **A special card costs a little less than it is worth** (`--gift 0.4`), so winning one still makes your deck better.
- **Plain cards of one suit** are kept in order of their numbers.
- **The 14 weakest special cards went up.** Bell Boy 1 to 3 and Quarry Ox 2 to 4; by 1: Bath Attendant, Signalman, Barber, Roped Man, Sword Planter, Sackhead, The Old Hand, Brood Tamer, Whet Edge, Ash Pilgrim, Outrider, Storm Drummer. Two are the first cards you win and six are sold in the shop, so they should not be the worst in the game.
- **No card is a must.** Going without any one card loses you 2 games in 100 at worst.

Seven kinds of deck against each other, 3,366 games at the final prices (whoever goes first won 52):

| Deck | Mana a card | Wins in 100 |
|---|---|---|
| One card a turn, on the curve | 5.2 | 60 |
| A bit of every price | 3.9 | 55 |
| Lots of cheap cards | 2.9 | 50 |
| The best cards at 5 to 7 | 6.7 | 49 |
| Only 3s and 4s | 3.7 | 49 |
| Only 6s and 7s | 6.7 | 44 |
| Any twelve cards | 3.4 | 43 |

**The last turn counts.** The player who goes last can still win from behind in 27 to 67 games of 100, depending on the decks. When they can, they nearly always do play; most turns with no card played come when the game is already decided.

## The town

New decks for everyone, on the curve and true to what each is about. How often you win in 100 games, each time with a deck you could have by then (30 to 110 games a table, so give or take 5 to 9):

| | First game | Dealer | Gatekeeper | Smith | Scholar | Sparring Master | Charm-Maker | Magistrate | Dealer, for real |
|---|---|---|---|---|---|---|---|---|---|
| Thoughtful player | 68 | 42 | 34 | 35 | 38 | 22 | 19 | 18 | 20 |
| Strong player | 99 | 88 | 71 | 66 | 68 | 54 | 42 | 24 | 31 |
| Thoughtful, before mana | 71 | 34 | 29 | 33 | 35 | 18 | 21 | 15 | 6 |

(The strong player met the Dealer, the Gatekeeper and the Scholar just before those three were made a little more careful.)

- **The Dealer's last deck** no longer holds all seven town prizes: Whet Edge and Brood Tamer held it back. He has the other five, All In, Two Who Stayed, Two As One, Sleeper, Hoard Keeper, Nobody and the Magistrate's card.
- **He picks among three house rules** that suit that deck (No Folding, Back in the Fire, Four a Side), never the same one twice in a row.
- **House rules**, 240 games each: whoever goes first wins 45 to 58, and no kind of deck wins less than 30 or more than 64.
- Shop cards and area 5's cards are in nobody's deck.

## How it looks

Made again on 2026-12-24 after the user's "make the visuals for mana look better overall". The first stones were flat violet diamonds.

- **The stones are cut, not painted.** `tools/gem-art.py` follows light through a stone made of flat planes and writes `tools/threepots-stones.js`, one picture of 143 KB with every stone in it (to look at: `docs/look/mana-stones.png`). It takes about a minute. Change a stone there, never in the js file, and raise its number in `tools/threepots.html`.
- **A drop**, because no suit has that shape. Four shapes were tried on the real table (the leaning diamond, a cut drop, a smooth drop, a six-sided stone). Loose stones sparkle; a price has a calm dark middle, so its number can be read.
- **Brass**, because the table's edge is brass.
- `tools/threepots-gems.js` draws them. It costs under half a millisecond a frame. `Stage.k` is 64 while a card is in motion: never size a picture by it without the check in `pic()`.
- `TPLegend.warm()` draws one of each kind of legendary light, too faint to see, in the first frames of the page. Without it the game stops for up to a fifth of a second when the first legendary card lights up. A new kind of light that does this goes in `FIRST`.

## Each side has its own tray (added later on 2026-12-24)

The user: "id prefer if each side had their own mana shown". Two trays now, always on: yours over your hand, your opponent's small one beside their name. `TPGems.turn(side, mana, fresh, dealer, next)`: `next` is what the other side gets on its next turn, and its stones lie dim until then. `TPGems.row(side, ...)` draws one.

## Drawing cards: first tried in test games (2026-12-24)

The user: "what about drawing cards?" 2,816 games of seven ways to do it, both sides the same player, prices stretched to fit. The score is made the same way as the one above, out of 100.

| Dealt | Drawn each turn | Games | Score | First player wins |
|---|---|---|---|---|
| 3 | 2 | 560 | 78 (give or take 2) | 50 |
| 5 | 1 | 584 | 75 (2) | 51 |
| **7 (now)** | **0** | 677 | **74 (2)** | 49 |
| 6 | 1 | 102 | 72 (4) | 56 |
| 4 | 2 | 100 | 70 (5) | 46 |
| 4 | 1 | 624 | 70 (2) | 47 |
| 3 | 1 | 169 | 67 (4) | 47 |

Only "deal 3, draw 2" scored higher than now, and the lead is small enough that luck could explain it. It would take away what the game is built on: you see your seven cards and plan where they go over four turns. It would also mean new prices, a fuller hand on a phone and another wait at the start of each turn. It is worth a try only if the user wants the surprise of a draw.

## Drawing cards: built (2026-12-25)

The user, the next day: "please add drawing, start with 5 and draw? and maybe we can make some have effects like draw cards/reshuffle cards into your deck on new cards or old cards without effects? variations are good too!" So it is 5 and 1, the second row of the table above.

- **The rule** is `DRAW = { hand: 5, turn: 1 }` in tools/threepots.js. You draw at the start of every one of your turns, the first included. The first draw is part of the deal, so both sides begin with the same number of cards.
- **`S.decks`** holds both decks; the last card is the top. A deck array is never changed in place, because the brain copies the table thousands of times. Table tricks have no decks: there, everything that draws does nothing.
- **`drawCard(S, w, o)`** is the only way to draw and **`sink(S, w, c)`** the only way back in. Both leave a line for the screen (`S.drew`, `S.sunk`).
- **`c.got`** is the turn a card was drawn on (Mine Crawler), **`c.mix`** says that it was shuffled in, so nobody may know if it is in the deck or in the hand.
- **The brain** never looks at the order of a deck, not even its own, nor at which cards you hold: it guesses (`seenBy` in tools/threepots-brain.js).
- **Quickscale** goes into the deck only after it has landed, so that you see it move: `goHome`.
- **The screen:** tools/threepots-deck.js has the pile, every card that flies to or from it, and the panel of what is left. tools/threepots-drawcards.js has the moves, sounds and lights of the eight special cards; the plain ones are in tools/threepots-small.js.
- **Prices** come from the lab as before: `play` and `price`, three times. In the last round 15 prices still moved, 14 of them by 1. Four of the new cards came out too weak and were made stronger, then priced again with `add` and `price --only`: The Swarm (+3, was +2), Quickscale (its two cards get +1 each), Ticket Man and Gull (the highest card; it was the lowest, and any card).
- **What the lab found:** whoever begins wins 51 in 100 with good players on both sides. The Juggler went from 2 mana to 7, because hands stay full. Cards are off by 0.7 points on average, the same as before drawing. The five strongest (Hoard Keeper, The Eight, Two Admirals, Two As One, Anchor Man) are still worth more than the 7 mana they cost, as they were before: nothing can cost more than 7.

## To run the tests again

`tools/threepots-mana/` works on a copy of the tools as they were before mana (commit eb5b179 plus the change of the same day that took deck costs out): `patch.py` puts a mana that can be set from outside into the copy. `fun.js` plays all the versions, `score.js` scores them, `sim.js` and `duel.js` are the first, smaller tests. `again.js` does the same on the game as it is now and needs no patch: it copies the tools, changes `MANA` in the copies and stretches the prices to fit. To try another amount in the game itself, change `MANA` and play.
