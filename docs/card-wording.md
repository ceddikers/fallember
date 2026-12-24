# How the cards of Three Pots are worded

The user, 2026-12-23: "i want is for the game to like say instead of "their" i want it to be like "your opponent's" etc. do an extensive study on hearthstone and marvel snap card effects to make sure these cards are consistent too".

`node tools/cardwords.js` checks every suit, card and house rule against the rules below. Run it after changing a line.

## The rules

1. **Your opponent, by name.** "your opponent's highest card", never "their highest card". "Their" only right after "your opponent" in the same line, for something a player owns (their hand, their turns).
2. **Highest and lowest**, by the number on the card. Not strongest and weakest.
3. **This** is the card itself. **It** is the card just named.
4. **Order: when, if, what.** "When played: if your opponent is ahead here, +2."
5. **What happens is an order**: cut, give, add, bring, remove. Not cuts, gives, adds.
6. **+2 alone** means this card's number goes up. For another card: give it +2.
7. **Instead** ends a line that takes the place of what every card of the suit does. **Also** adds to it.
8. **Here** is the pot the card is in, **there** the pot it moves to, **on the table** all three.
9. **Digits**, "twice", "can't", "for each".
10. **Three lines at most** on the big card (120 wide), so that the picture stays open.
11. **Mana** has no plural. A card *costs* 3 mana, you *have* 5 mana, a card gives "+2 mana this turn". What a card costs is never written on it: the violet gem says it.
12. **Your deck** is the pile on the table, and the 12 cards you chose. You *draw* a card (from the top, into your hand), or a card is *shuffled into* a deck. "Draw a card" alone is from your own deck. "All cards in your deck" is the pile as it is then, not your hand.

| Words | They mean |
|---|---|
| When played: | once, as it goes down |
| When this moves: | each time it moves |
| Each time ...: | whenever that happens |
| The first time ...: | once a game |
| At the end: | when the pots are counted |
| none of these | true for as long as the card lies there |

## The study

Counted in the full card lists: 7,476 Hearthstone cards ([hearthstonejson.com](https://hearthstonejson.com/)) and 563 released Marvel Snap cards ([marvelsnapzone.com](https://marvelsnapzone.com/cards/)).

| What was counted | Hearthstone | Marvel Snap |
|---|---|---|
| "enemy", for cards on the board | 818 | 51 |
| "your opponent" | 198 | 27 |
| "your opponent's", for a hand, a deck or a turn | 188 | 35 |
| "their" for the other player, with nobody named first | 0 | 0 |
| highest / lowest | 41 / 42 | 18 / 11 |
| strongest / weakest | 0 | 0 |
| "cannot" (always "can't") | 0 | 0 |
| "If" before the effect / after it | 388 / 5 | 23 / 4 |
| "for each" / "for every" | 301 / 1 | 55 / 0 |
| "twice" / "two times" | 74 / 2 | 1 / 0 |
| Words on a card, in the middle | 10 | 12 |
| Words on a card, 9 in 10 have no more than | 16 | 19 |

- **Where we differ on purpose**: both games say "enemy" for a card on the board. We say "your opponent's" there too, because the user asked for it and because it is one term fewer to learn.
- **Same effect, same words.** Hearthstone's team calls this templating: cards that do alike things are worded alike, so you know a new card at a glance ([Hearthstone design notes](https://hearthstone.fandom.com/wiki/Design_and_development_of_Hearthstone)). Marvel Snap went over all its cards for the same reason in [November 2026](https://marvelsnap.com/balance-update-november-12-2026/).
- **Ours now**: 11 words in the middle, 15 or fewer on 9 in 10, 21 at most (2026-12-25).

## The cards that draw (2026-12-25)

| Card | Its line |
|---|---|
| Mire Stalker | When played: draw a card. |
| Mine Crawler | When played: if you drew this card this turn, cut by 4 instead. |
| Hush Owl | When played: also give all cards in your deck +1. |
| The Swarm | When played: shuffle a copy of this with +3 into your deck. |
| Shellback | Each time you draw a card: +1. |
| Quickscale | When this moves: shuffle this into your deck, then draw 2 cards with +1 each. |
| Bead Counter | When played: +1 for each card in your deck. |
| Chain Gang | When played: draw a Stone. |
| Ticket Man | When played: shuffle your opponent's highest card here into their deck instead. |
| Porter | When played: draw the highest card in your deck. |
| Gull | When this moves: draw the highest card in your opponent's deck. |
| Laundress | When played: shuffle your hand into your deck, then draw that many cards with +1 each. |
| Lord Haru | When played: draw a card, then cut by its number instead. |

Both games say it the same way: Hearthstone "Draw a card." and "Shuffle ... into your deck.", Marvel Snap "Draw a card." and "Shuffle ... into your deck."

## Every line, before and after

| Card | Before | Now |
|---|---|---|
| Duskwing | Cuts by 3 if they have only 1 card here. | When played: if your opponent has only 1 card here, cut it by 3 instead. |
| Ash Jackal | When played: +1 for each other Blade you have here. | When played: +1 for each other Blade you have here. |
| Ashwalker | Burns 1 chip here, and adds none. | When played: remove 1 chip here instead of adding 1. |
| Lantern Moth | The next card you play here gets +2. | When played: give the next card you play here +2. |
| Gleaner | If you win this pot, you get 1 extra chip. | If you win this pot, you get 1 extra chip. |
| White Stag | When played: undoes all cuts on your cards here. | When played: undo all cuts on your other cards here. |
| Millstone Man | You win ties here. | You win ties here. |
| Storm Kite | Can move twice. +2 each time it moves. | Can move twice. When this moves: +2. |
| Tusker | When it moves: cuts their strongest card there by 2. | When this moves: cut your opponent's highest card there by 2. |
| Fogfang | When it moves: drags 1 chip along with it. | When this moves: bring 1 chip from the old pot. |
| Ember Whelp | When it moves: grows into Ember Drake, a 6. | When this moves: grow into Ember Drake, a 6. |
| Cinder Beetle | Your strongest other card here can't be cut. | Your highest other card here can't be cut. |
| Road Ogre | Their Leaves can't move into or out of this pot. | Your opponent's Leaves can't move to or from this pot. |
| Sparring Golem | +1 each time they cut one of your cards here. | Each time your opponent cuts one of your cards here: +1. |
| Rockjaw | Eats the chip it would add to the pot. | Adds no chip to this pot. |
| Cold Blades | Each time you play another Blade: cuts their strongest card here by 2. | Each time you play another Blade: cut your opponent's highest card here by 2. |
| Cinder Picker | When played: +2 if one of their cards here was already cut. | When played: if your opponent already has a cut card here, +2. |
| Lamp-tail | When played: +1 for each other Cup you have on the table. | When played: +1 for each other Cup you have on the table. |
| Brazier Bearer | Your cards here that are 3 or less get +2, not +1. | When played: give cards that are 3 or less +2 instead of +1. |
| Coal Toad | When it moves: your other cards there get +2. | When this moves: give your other cards there +2. |
| Thunder Ram | +2 each time another Leaf of yours moves. | Each time you move another Leaf: +2. |
| Cairn | When played: +1 for each other Stone you have on the table. | When played: +1 for each other Stone you have on the table. |
| Hollow Mail | The first time you have 3 cards here: +2. | The first time you have 3 cards here: +2. |
| The Old Hand | When played: adds 3 chips here, not 1. | When played: add 3 chips here instead of 1. |
| Keystone | +1 each time you play another Stone here. | Each time you play another Stone here: +1. |
| Whet Edge | Cuts by 2, and by 1 more for each other Blade you have on the table. | When played: cut by 1 more for each other Blade you have on the table. |
| Frozen Bearer | When played: freezes their strongest card here. It can't move or go up. | When played: freeze your opponent's highest card here. It can't move or go up. |
| Black Sun | Cuts every other card here by 1, not just one by 2. Even yours! | When played: cut all other cards here by 1 instead, even yours. |
| Giant | Your other cards here can't be cut. | Your other cards here can't be cut. |
| Hunter | When it moves: sends their weakest card there back to their hand. | When this moves: return your opponent's lowest card there to their hand. |
| Stranger | If you lose this pot at the end, you still get 2 of its chips. | If you lose this pot at the end, you still get 2 of its chips. |
| Ink Master | No cut when played. At the end: cuts all their cards here by 1. | No cut when played. At the end: cut all your opponent's cards here by 1. |
| Sable | Cuts the strongest card they have on the table by 2. | When played: cut your opponent's highest card on the table by 2 instead. |
| Six-Shot | Shoots 6 times, not once. Each shot cuts their strongest card here by 1. | When played: shoot 6 times. Each cuts your opponent's highest card here by 1. |
| Shrouded Man | No cut when played. When they play a card here: cuts their strongest here by 1. | No cut when played. Each time your opponent plays here: cut their highest by 1. |
| Collector | When played: +1 for each other suit you have here. | When played: +1 for each other suit you have here. |
| Saint | Gives its +1 to your cards in every pot. | When played: give your other cards in every pot +1 instead. |
| Nobody | If they cut one of your cards here, the card that did it gets cut instead. | If your opponent cuts one of your cards here, cut the card that did it instead. |
| Two As One | Cuts two times. Gives +2, not +1. | When played: cut twice, and give +2 instead of +1. |
| Moon Reaper | Cuts their weakest card here down to 0. | When played: cut your opponent's lowest card here to 0 instead. |
| Storm Drummer | Each time one of your Leaves moves: 1 more chip goes to that pot. | Each time you move a Leaf: add 1 more chip to that pot. |
| Outrider | Can move 3 times. When it moves: cuts their strongest there by 1, then 2, then 3. | Can move 3 times. Each time: cut your opponent's highest card there by 1, 2, then 3. |
| Magistrate | When played: they can't play or move cards here for their next 2 turns. | When played: your opponent can't play or move cards here for their next 2 turns. |
| Climber | If you fold this pot, it comes back to your hand with +3. | If you fold this pot, this comes back to your hand with +3. |
| Juggler | +1 for each card still in your hand. | +1 for each card in your hand. |
| The Rival | If it is 1 card against 1 here, you win this pot. | If you and your opponent each have only 1 card here, you win this pot. |
| Ash Mother | Can't be cut while you have another card here. | Can't be cut while you have another card here. |
| Ash Painter | Also cuts their strongest card in each other pot by 1. | When played: also cut your opponent's highest card in each other pot by 1. |
| Storm Dancer | When played: your Leaves that have moved get +2 and can move again. | When played: give your Leaves that have moved +2. They can move again. |
| Diver | When played: +2 if they are ahead here. | When played: if your opponent is ahead here, +2. |
| Cloud Eel | When it moves: +1 for each other card there, even theirs. | When this moves: +1 for each other card there, on both sides. |
| Glutton | When played: eats your weakest card here and gains its number. | When played: eat your lowest other card here and gain its number. |
| Hoard Keeper | When played: +1 for every 3 chips here. | When played: +1 for every 3 chips here. |
| Scaled Lancer | Also cuts their second strongest card here by 1. | When played: also cut your opponent's second highest card here by 1. |
| One Who Fell | When played: copies the number of their strongest card here, if it is higher. | When played: if your opponent's highest number here is higher, copy it. |
| Ash Pilgrim | Each time you play a card in another pot: +1, up to +3. | Each time you play a card in another pot: +1, up to +3. |
| Roped Man | When played: pulls 1 chip here from each other pot. | When played: bring 1 chip here from each other pot. |
| Skiff Man | When it moves: your weakest card here goes with it, and gets +2. | When this moves: bring your lowest card from the old pot, and give it +2. |
| Sleeper | The first time they play a card here, it wakes up: +3. | The first time your opponent plays a card here: +3. |
| Surveyor | When played: +1 for each empty place they have here. | When played: +1 for each empty place your opponent has here. |
| Sweeper | Cuts all their cards here by 1, not just one by 2. | When played: cut all your opponent's cards here by 1 instead. |
| Drake | When it moves: cuts all their cards there by 1. | When this moves: cut all your opponent's cards there by 1. |
| Brood Tamer | Your Leaves here get +2, not +1. | When played: give your Leaves here +2 instead of +1. |
| Thunder Knight | If the card it cuts is 5 or more, cuts it by 3. | When played: if the card this cuts is 5 or more, cut it by 3 instead. |
| All In | When it moves: doubles the chips there. | When this moves: double the chips there. |
| Two Who Stayed | When played: if you have exactly 1 other card here, both get +2. | When played: if you have only 1 other card here, both get +2. |
