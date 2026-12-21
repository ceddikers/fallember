# Plan 68: Three Pots, the Dealer's card game

Written 2026-12-21 for another session to build. The user asked for "a full card game for the dealer that you can play
before/after this fight", "a sort of like collectible card game with a bit of depth to it", "something like queen's blood in
simplicity", and later "write the full build plan now, with interesting takes on the game, maybe each plain card should also
have a small bonus effect beyond their suit".

Four ideas were offered. The user picked Three Pots and has played a beta of it: "oh its actually pretty cool".

**The beta is the reference for everything in sections 1, 8 and 9.** Run it before reading further:
`tools/threepots.html` through a local server (file:// will not load its scripts), code in `tools/threepots.js`,
song in `js/songs/cards.js`. It is not wired into the game.

Nothing here is copied from another game. Queen's Blood and Triple Triad are the bar for how easy it should be to learn.

---

## 0. What the user has decided, and what is still open

Decided by the user, in their words or by agreeing:

| Decision | Detail |
|---|---|
| The game | Three Pots, with the beta's rules |
| Where it starts | The Dealer in area 1, act 1, at THE TABLE (plan 56 §2). Cards are offered before and after his fight |
| The unlock | After you beat him, he sits at every campfire and sets up in town |
| Campfire | Free, costs no camp action, one sitting per campfire |
| Match length | The player picks each time: a quick single match or a best of 3 |
| Starting cards | The full plain set |
| Drops | Only elites, optional bosses and bosses drop a card, each with its own art. Normal enemies drop nothing |
| Town | Other players, and the Dealer runs a shop |
| Plain cards | Each gets a small bonus effect beyond its suit (section 3) |

Assumed by me and never contradicted. Check each with the user at step 0:

1. "Beat him" for the unlock means beating him **at cards**, not in the fight. A player who loses the fight can still unlock the game.
2. A dropped card is **guaranteed the first time** you beat that foe, not a chance. A chance drop on a boss you meet once a run would feel bad.
3. Both match lengths can win the opponent's stake card. Best of 3 pays more gold.
4. Every name in this plan that is not already a monster's name is a stand-in. The user names the players and the special cards.

---

## 1. The rules, as the beta plays them

A match is one player against one. Each brings a deck of 12 cards.

- **The table** has three pots. Each pot starts with 2 chips and has three places for your cards and three for theirs.
- **Your hand** is 7 cards dealt from your 12. You never draw more. The other 5 sit the game out.
- **On your turn** you do one thing: play a card into a pot, move a Leaf, fold a pot, or stand.
- **Every card that enters a pot adds 1 chip to it.** A pot both sides fight over grows.
- **Fold** a pot: your cards there come back to your hand at their printed numbers, they take its chips now, and the pot shuts.
- **Stand:** you take no more turns. They may keep playing. When both have stood, each open pot goes to the higher total. A tie splits it, rounded down.
- **Most chips wins the match.**

The four suits:

| Suit | Colour | What every card of it does |
|---|---|---|
| Blade | red | On entering, cuts their strongest card in that pot by 2 |
| Cup | gold | On entering, your other cards in that pot get +1 |
| Leaf | green | Once down, it can move to another pot as your turn, one time |
| Stone | grey | Can't be cut |

Never blue: the interface kit forbids it (`docs/ui-kit.md`).

**Decks:** 12 cards, 40 points or fewer. A plain card costs its number. A special costs its number plus 1. At most 3 specials in a deck, so the plain set always matters.

Why it works, measured in the beta: a game is about 18 turns (two to three minutes). Hands are small, so standing early with a lead forces them to spend cards chasing it. Folding is the trick new players miss: it gives up one pot to bring strong cards back for the other two.

---

## 2. Interesting takes

These are the ideas that make it more than a number comparison. Each is cheap to build because the rules engine already simulates any move before the opponent's brain picks one.

### 2.1 Knacks: every plain card does one small thing

Section 3 has all sixteen. This is the user's idea and the biggest change from the beta.

### 2.2 House rules: every player in town changes one rule

Each opponent plays at their own table with one rule that is different. It is stated on the screen before you sit down and shown in a slab during the match. It binds both sides. This is what makes the fifth opponent feel different from the first without new cards.

| House rule | What changes |
|---|---|
| Open hands | Both hands are face up. (The Dealer's first table. Only his hand is open in the beta; make it both, so it is a rule and not a handicap) |
| Rich middle | The middle pot starts with 5 chips |
| Blind middle | Cards in the middle pot are face down until the count |
| Short hands | 5 cards each, and you may throw one back for a new one before the first turn |
| Hard table | Folded cards do not come back to your hand |
| Last word | After both stand, each side may play one more card, the one behind in chips first |
| Two places | Each pot holds two cards a side, not three |

Build the first four. The last three are for later players and need the brain measured against them first.

### 2.3 The Dealer stops showing his hand

The first time, he plays Open hands with a loose brain. After you have beaten every player in town, he offers a second game: hands closed, a deck built from the specials you have seen, and a brain that looks two moves ahead. This is the card game's own secret boss. Beating it gives his second card and a card back nobody else has.

### 2.4 Cards with a monster's own rule on them

A dropped card carries the idea of the fight it came from. Section 4 has the rules for designing them and a first set.

### 2.5 Best of 3 with a change between games

Between games you may swap up to 2 cards between your deck and your collection. The loser of a game chooses who plays first in the next. A best of 3 then tests the deck and the read on the opponent, and one bad deal does not decide it.

### 2.6 Held back on purpose

Ideas I considered and left out so the game stays as simple as the user asked. Do not build these without asking.

- **Raising:** putting chips you have already won back into a pot. Reads well in poker, adds a second resource to track here.
- **A fourth pot,** or pots of different sizes. Three is what fits the screen and the head.
- **Drawing cards** during a game. The fixed hand of 7 is why standing matters.
- **Point-limit upgrades** in the shop. They make every later deck strictly better than every earlier one.

---

## 3. The plain set: sixteen cards, each with a knack

The player owns all sixteen from the start. Each is a common enemy, drawn from its own sprite (section 8). The knack is one short line, shown in the foot bar when the card is pointed at, and marked on the card face by a small notch in the number's tab so a player knows there is something to read.

**Rule for the builder:** low cards get the strongest knacks, and the highest card in each suit gets a drawback. That gives a 1 a reason to be in a deck and keeps a 6 from being an automatic pick.

Two cards change art from the beta. The Frozen Bearer is a boss, so it cannot be a plain card: the Stone 6 becomes Rockjaw. The beta's Leaf and Cup pictures stay.

### Blade (cuts their strongest card in the pot by 2)

| # | Card | Knack | Why it is interesting |
|---|---|---|---|
| 1 | Duskwing | **Swoop.** Cuts by 3 if they have exactly one card in that pot | Punishes a lone big card. A 1 that kills a 3 |
| 2 | Ash Jackal | **Pack.** +1 for each other Blade of yours in that pot | Rewards a Blade deck stacking one pot |
| 3 | Ashwalker | **Burn.** Adds no chip, and one chip in the pot burns away | The only way to make a pot worth less. Play it into a pot you expect to lose |
| 4 | Mire Stalker | **Reach.** If their strongest card is a Stone, cuts it by 1 | The plain set's answer to a wall of Stone |

### Cup (your other cards in the pot get +1)

| # | Card | Knack | Why it is interesting |
|---|---|---|---|
| 1 | Lantern Moth | **Beacon.** Your next card played into that pot gets +1 | A lift that pays later. Tells them where you are going |
| 2 | Gleaner | **Glean.** If you win that pot, you take 1 extra chip | Makes one pot worth more to you than to them |
| 3 | White Stag | **Mend.** Your cut cards in that pot go back to their printed numbers | Undoes Blades. Best played late |
| 4 | Millstone Man | **Weight.** A tie in that pot goes to you | Turns a split into a win. Changes how both sides count |

### Leaf (can move once)

| # | Card | Knack | Why it is interesting |
|---|---|---|---|
| 2 | Storm Kite | **Gust.** Can move twice | The most flexible card in the game, and the weakest Leaf |
| 3 | Tusker | **Charge.** When it moves, cuts their strongest card in the new pot by 1 | A second, smaller Blade on arrival |
| 4 | Fogfang | **Carry.** When it moves, it takes one chip from the pot it leaves to the pot it joins | Shifts value away from a pot you are giving up |
| 5 | Ember Whelp | **Hatch.** Enters as a 3. When it moves it becomes a 6 | Costs 5, so it has to move to be worth it, and they can see that coming |

### Stone (can't be cut)

| # | Card | Knack | Why it is interesting |
|---|---|---|---|
| 3 | Cinder Beetle | **Shell.** Your weakest other card in that pot can't be cut either | Protects a Cup or a small Leaf |
| 4 | Road Ogre | **Block.** Their Leaves can't move into or out of that pot | Pins a Leaf deck |
| 5 | Sparring Golem | **Spar.** Each time they cut a card of yours in that pot, the Golem gets +1 | Makes their Blades cost them |
| 6 | Rockjaw | **Dead weight.** Adds no chip when it enters | The biggest number, in a pot it does not grow |

**The fallback.** Sixteen knacks is a lot to learn at once. If the user finds it too much at step 1's verdict, keep knacks on the 1s, 2s and the top card of each suit (ten cards) and leave the middle six plain. Build it so a card with no knack is the normal case.

**Wording.** Every knack line must fit the foot bar on one line at 640 wide. The tables above are written to that length. Card rules text is not spoken dialogue, but any line a person says about a card is, and `DIALOGUE.md` applies to it.

---

## 4. Special cards: what the monsters drop

### 4.1 The rules for making one

- It has a suit and keeps that suit's effect, or replaces it with a stronger version of the same idea. A player must be able to guess roughly what a card does from its colour.
- Its number is 2 to 5. It costs its number plus 1.
- Its extra rule is one line and comes from what the fight was about. **The builder reads the foe's own file before writing the rule**; the drafts below were written from names and plans, not from every kit.
- Its frame is gold, and the glint crosses it (the beta does both).
- Nothing a special does may remove a card from the game, look at a face-down hand for free, or take a turn away. Those are the three things that make a small card game feel unfair.

### 4.2 A first set (drafts)

| From | Suit, number | Draft rule |
|---|---|---|
| The Dealer | Cup 3 | Your other cards there get +1, and the pot gets 2 more chips. (In the beta as The Old Hand) |
| The Dealer, hands closed (§2.3) | Leaf 3 | Can move once. When it moves, you may also fold the pot it left at no cost of a turn |
| Six-Shot | Blade 2 | Cuts by 1, six times, each on their strongest card at that moment |
| The Ink Master | Blade 3 | Cuts by 2, and the cut card's suit effect is blotted out for the rest of the game |
| The Collector | Stone 4 | Can't be cut. +1 for each different suit among your cards in that pot |
| The Ember Smith | Blade 2 | Cuts every card of theirs in that pot by 1. (In the beta as Whet Edge) |
| The Frozen Bearer | Stone 5 | Can't be cut. Their cards in that pot can't be lifted by Cups |
| Shell Beast | Stone 4 | Can't be cut. +1 for each other Stone of yours in that pot. (In the beta as Keystone) |
| The Shrouded Man | Blade 4 | Enters face down as a 0. Turns over at the count and cuts then |
| The Saint | Cup 2 | Your other cards in every pot get +1 |
| The Storm Drummer | Leaf 3 | Can move once. Each move of any Leaf of yours adds 1 more chip to the pot it joins |
| The Moon Reaper | Blade 3 | Cuts their weakest card in that pot to 0 |
| The Stranger | Stone 5 | Can't be cut. While you have fewer chips than they do, it is a 7 |
| The Hunter | Leaf 4 | Can move once, into a pot that is already full on your side, sending the weakest card there back to your hand |

That is fourteen. There are about forty elites, optional bosses and bosses in the game (`KITS` entries with `elite: true` or `boss: true`, and `SECRET` in `js/secretbosses.js`). Write the rest in batches of eight, area by area, after the first fourteen have been played. A foe with no card yet drops nothing; the drop table is a plain list, so adding one later is one line.

### 4.3 How a drop is shown

After the fight's normal rewards, one more beat: the card turns over on the reward screen with the foe's portrait on it, its line under it, and a sound of its own. It is skipped when the player already owns the card. This screen is a reward moment and should feel like one (`docs/ui-kit.md`, the popWord and Sparks pieces).

---

## 5. Where you play

### 5.1 The Dealer's table, act 1 (`js/table.js`, `js/scene-table.js`)

- THE TABLE event gains a third choice beside fighting him and walking on: play cards.
- The first game is the lesson (section 7). It is Open hands, and he plays loosely.
- You can play before the fight, after it, or instead of it. Playing cards does not use up the event's fight.
- Beating him at cards the first time: his card, and the unlock for campfires and town. The scene after it is his to speak; write it under `DIALOGUE.md` and plan 14.
- His score is already kept in `Bank.story.dealer`. Add the card game's own counts beside it, not inside the fight's.

### 5.2 Campfires (`js/camp.js`, `js/campscene.js`, `js/camptalk.js`)

- Once unlocked, he is sitting at every campfire with his cards out.
- Sitting down is free and does not use the camp's action. One sitting per campfire: a quick match, or a best of 3.
- He needs a seated pose at the fire. His body is `ART.dealer` in `js/foes/dealer.js`. Read `sprite-library\DESIGN-PHILOSOPHY.md` and `sprite-library\GUIDE.md` before drawing it, and keep his existing look.
- The stake at a campfire is gold only. No card is at risk for either side.

### 5.3 Town (`js/town.js`, `js/ui2-town.js`)

- The Dealer has a table in town. It opens a menu in the game's own style (the user's standing rule: Persona-feel menus as in Fallember, ease of use first, never plain forms).
- **Play:** a list of who is at the table tonight, each with their house rule, their stake card shown face up, and your record against them.
- **Deck:** the deck builder (section 8).
- **Shop:** section 6.
- Players unlock in order. Beating one brings the next to the table. Start with four besides the Dealer:

| Stand-in name | House rule | Deck and manner |
|---|---|---|
| The Mason | Rich middle | Stone after stone. Never folds. (In the beta) |
| The Grinder | Short hands | Blades and Leaves. Folds early and comes back. (In the beta) |
| The Lamplighter | Blind middle | Cups and small cards. Bluffs the middle pot |
| The Carter | Open hands | Leaves and Road Ogre. Moves late, after you have committed |

- After all four: the Dealer with his hands closed (§2.3).
- Each player needs a small portrait or bust for the list. They do not need battle sprites.

### 5.4 Stakes and what you win

| Match | Against a town player or the Dealer | At a campfire |
|---|---|---|
| Quick single | Their card, the first win only. Then a little gold | A little gold |
| Best of 3 | Their card, the first win only. Then about three times the quick match's gold | About three times |

Losing costs nothing but the sitting. Set the gold against what a fight pays at that point in the run; the builder measures this, I have not.

---

## 6. The Dealer's shop

Sold for gold. Nothing here makes a deck stronger than one built from won cards.

- **Card backs and felts.** Looks only. Three of each to start. The beta's green is the default.
- **A second and third deck slot.** So a player can keep a deck for a house rule.
- **Four shop-only specials,** number 2 or 3, sideways in what they do and no stronger than a drop. Drafts: a Cup that lifts your cards in the two neighbouring pots; a Stone that adds 2 chips and is a 1; a Leaf that swaps places with another card of yours; a Blade that cuts by 1 and comes back to your hand.

---

## 7. Teaching it

The Dealer teaches the first game by playing it with you, hands open.

- Three prompts, each tied to a real move in the game and never a page of text: play a card and watch the chip go in; watch him cut one of yours; be shown the Fold button when you are behind in a pot. Then the game is yours.
- Knacks are not taught. The notch on a card and the foot bar are enough, and the first deck should be mostly cards whose knack explains itself.
- A rules page stays one key away (the beta has one on R).
- Everything he says is dialogue: `DIALOGUE.md` first, then plan 14. The beta has no spoken lines for this reason.

---

## 8. Screens and look

Move the beta's screens into the game. They are already drawn with the interface kit's pieces, on `tools/proto/kit.js`; the game's own copy is `js/uikit.js`, and the names match.

- **The table.** One wooden table with a rail, brass studs and felt lit over each pot. Three pots, each with a ring for its chips and marked places for cards. Tilted with `shearBlit`. The Dealer stands beside it.
- **The cards.** 44 by 56. A cream frame with cut corners (gold for a special), the monster on its suit's sky, the number in a dark tab top left, the suit mark top right, the suit's colour along the foot. The monster is cut from its own sprite at full, half or a third size; see `bust()` and `face()` in the beta.
- **The card, large.** Pointing at any card (or holding one chosen) shows it at 136 by 192 in the right-hand column, laid out like a card you could hold: a name bar with its number and suit, a painted picture, a line saying what it is and what it costs, and its rule written out in a text box. The picture is made once per card: a place in its suit's colours (a red dusk over ridges, a gold dawn, a wood with light through it, a quarry), with the monster lit from behind. See `bigArt()` and `bigCard()` in the beta. A knack's line goes in this text box under the suit's line. The user asked for this: "imagine a yugioh card or pokemon card".
- **Known rough spots to fix:** the tallest sprites (Ashwalker, Road Ogre, the Dealer) are cut at the knees, and the widest (Duskwing) comes out small. Give those a hand-set frame. `DEST_BUST` in `js/destfoes.js` already does this for the Destination screen and can be shared.
- **Motion that exists:** cards fly from hand to pot, a cut is a white-hot slash, numbers rise off what changed, chips stack in fives, pots are counted one at a time at the end with a stamp each, a "DEAL" call at the start, a pull bar between the two scores.
- **Still to make:** the house rule's slab, the knack notch, the drop reveal (§4.3), the between-games swap for best of 3, the town list, the shop.
- **Deck builder.** The beta's is a grid you click. It needs the point count to react as you hover, a warning before you leave with an illegal deck, and sorting by suit.
- **Controls.** Mouse and keys both, as the beta: arrows to pick a card, 1 2 3 for the pot, S to stand, R for rules, Escape back.

---

## 9. Sound and music

- **The song** is `js/songs/cards.js`, "All In": C minor, 132 bpm, a hook of three knocks and a long note over a 3 + 3 + 2 stride. It passes `tools/songcheck.js`. **Nobody has heard it checked for loudness**: run `tools/music.html?check` and keep peaks under 0.9.
- It is not in `index.html`. Add it in the songs' load order after `boss-dealer.js`, and have `Music.pick` in `js/music.js` return `cards` while a card screen is up.
- A quieter version for the deck builder and the town menu would help: the same hook on piano and clarinet with no drums. Write it as a second song on the same tune.
- **Sounds.** The beta borrows `cardIn`, `uiMove`, `deny`, and the Dealer's `dlChips` and `dlTable` from `js/sfx.js`. It needs its own for a cut, a fold, a stand, a pot won, a pot lost, and the drop reveal.

---

## 10. The opponents' brain

The beta's is in `judge()` and `choose()`: it tries every legal move on a copy of the game, scores the result, adds some noise, and picks the best. Because it plays moves on a copy, **knacks, specials and house rules need no extra brain code** so long as they are all inside the rules engine.

What to add:

- **Three levels.** Loose (the Dealer's first game: high noise), steady (town players: low noise), and deep (the Dealer with hands closed: for each of its moves it also tries your best reply).
- **A manner for each player:** how readily they fold, how early they stand, which pot they favour. The beta has the fold bias; add the other two.
- **Hidden cards.** When a hand is face down the brain must not read it. Have it judge against the cards it has seen plus an average for the rest. The beta's brain reads the player's hand; that is fine for Open hands and wrong everywhere else. **Fix this before any closed-hand player ships.**
- **Measure every player** with the beta's `TP.sim`: the same steady brain in the player's seat with the starter deck. Targets: about 50% against the Dealer's first game, 40% against the middle players, 30% against the last, and under 20% against the Dealer with hands closed. The beta measured 51%, 40% and 26% for its three, before knacks.

---

## 11. Code layout and what is saved

| File | What it holds |
|---|---|
| `js/cards/rules.js` | The cards, suits, knacks, specials, house rules, and the game: `newGame`, `legal`, `apply`, `settle`, `advance`. No drawing, no globals from the game, so node can run it |
| `js/cards/brain.js` | `judge`, `choose`, the levels and manners |
| `js/cards/art.js` | Card faces, backs, the table picture |
| `js/cards/table-ui.js`, `deck-ui.js`, `town-ui.js` | The screens |
| `js/cards/players.js` | Who plays, their decks, rules, stakes, and the drop list |
| `tools/cardsim.js` | Plays the brain against itself from the command line and prints win rates |

Kept in `Bank` (it outlives a run): the collection, up to three decks, the chosen back and felt, who has been beaten and how often, and which campfires have been sat at this run (that one belongs with the run's own state, not `Bank`).

Wrap the card game's code in its own object, as the beta does with `TP`: the game has hundreds of global names and a clash is silent.

---

## 12. Build order

Each step ends in something the user can play or look at, and waits for their verdict before the next. Add each to `docs/open-verdicts.md` and `docs/changelog.md` as it lands.

| Step | What is built | The verdict asked for |
|---|---|---|
| 0 | Nothing. Ask the four assumptions in section 0 | Answers |
| 1 | Knacks, in the beta. Rockjaw replaces the Bearer. The notch and foot-bar lines. Win rates measured again | Are sixteen knacks fun or too much? (The fallback is in section 3) |
| 2 | The rules moved to `js/cards/rules.js` and `brain.js`, with `tools/cardsim.js`. The hidden-hand fix | None; show the measured numbers |
| 3 | The table, card and deck screens in the game on `js/uikit.js`, reachable from a test key. The song in `index.html` | Does it look and sound right inside the game? |
| 4 | The Dealer's table in act 1: the third choice, the lesson, the first win and unlock | Is the lesson clear? Are his lines right? |
| 5 | The campfire seat and his seated pose | The pose, and whether one sitting per fire feels right |
| 6 | Drops: the reveal screen and the first fourteen specials | Each card's rule against its fight |
| 7 | Town: the table menu, four players with house rules, the ladder | The players, their names, their rules |
| 8 | Best of 3 with swaps, stakes and gold | Is best of 3 worth choosing over a quick match? |
| 9 | The shop | Prices and what is on sale |
| 10 | The Dealer with hands closed, the deep brain | Is it hard and fair? |
| 11 | The remaining specials in batches of eight. Sounds. The quiet song. A last balance pass | Each batch |

Steps 1 to 4 are the game. Everything after adds reach. If time runs short, stop after any step and it still holds together.

---

## 13. Things the builder should not get wrong

- Read `DIALOGUE.md` before any line a person speaks, including the lesson and every player's greeting.
- Read `docs/ui-kit.md` before any screen. Chosen things are heated steel; never blue; no plain forms.
- Read `sprite-library\DESIGN-PHILOSOPHY.md` and `GUIDE.md` before drawing the Dealer's seated pose or any player's bust, and keep the game's own art style.
- A Leaf moves once. The first version of the beta let it move forever and games never ended. Storm Kite's two moves and the Whelp's change must keep that guard.
- A folded card comes back at its printed number with its move restored. A knack that changed it does not follow it to the hand.
- The song was written unheard. Do not call it finished until the user has listened.

## Added 2026-12-21: the frame of a special card

The large view of a special card wears a drawn frame in its suit's colour (`tools/cardframe.js`, five were tried; see `tools/threepots.html?frames`).
The user's pick: **the dragon** and **thornwood**, then "can you combine them to make a better design". The beta now puts the combined
frame, the Briar Dragon (`briar`), on every special. The user has seen it and has not yet said it is final. Royal, forge and tarot were not picked.

## Added 2026-12-21: what the duels showed, and the rules that changed

About 55,000 duels were played by the beta's own brain against itself (`TP.sim`, and a longer script that is not kept). The user then asked for
"a list of fixes/balances/fun improvements/qol", a plan, and for the plan to be carried out. **The beta (`tools/threepots.js`) now plays by the
rules below, and they replace sections 1 and 3 where they differ.** Each sits behind a switch in `RULES` so it can be measured again.

| What the duels showed | What changed | Measured after (same deck, same brain both sides) |
|---|---|---|
| Whoever played first won 34 in 100 | The first player holds 8 cards (`RULES.firstExtra`) | First player wins 56 in 100 |
| Big numbers won; a 6 won 59 in 100 when dealt, a 1 won 44 | All sixteen knacks are in (`KNACK`), with the small cards' made stronger than section 3 had them | Spread is 45 to 56 |
| A third of games ended 10 chips apart; ahead after 8 turns won 73 in 100 | Knacks | 22 in 100 end 10 apart; ahead after 8 turns wins 58 |
| A Stone deck did no better against Blades than any other | Shell and Spar | Stone deck v the Grinder 49, starter deck 42; Blade deck v the Mason 36 |
| One Leaf in five ever moved | Gust, Charge, Carry and Hatch pay for moving | One in three moves |
| Standing was rarely a choice | The first to stand takes 1 chip (`RULES.standFirst`). 2 chips was tried and was no better | Stands with a card still playable: 17 in 100, up from 10 |
| The Grinder beat the starter deck 3 games in 4 | Lighter decks for all three | Starter deck wins 58 v the Dealer, 44 v the Mason, 42 v the Grinder |

**Knacks as the beta has them** (where this differs from section 3, this is the one to build): Swoop cuts by 3 if it is their only card ·
Pack +1 per other Blade · Burn adds no chip and burns one · Reach also cuts their strongest by 1 if it is a Stone · Beacon gives the next card
played there **+2** · Glean takes 1 chip more on a win, a fold included · Mend heals your cut cards before the Cup's +1 · Weight takes a tie
(two Weights cancel) · Gust moves twice **and gets +1 each time** · Charge cuts by **2** on arrival · Carry takes a chip along · Hatch enters
as 3, +3 on its move · Shell covers your weakest non-Stone card there · Block stops their Leaves moving into or out of the pot · Spar +1 per
cut on your side · Dead weight adds no chip.

**On the card.** The user: "idt we need to restate what each card does on the card itself. could just state its type like Stone ... and on a
side tooltip, like hearthstone, have the keyword effect show". So the large card prints the suit's name as one line and the card's own knack
under it; the suit's rule is on a note beside the card. A special prints its own rule and its note says "Special".

**Still weak, known:** Storm Kite (45) and the small cards as a deck (a 32-point deck wins 35 in 100 against the starter). That is partly right,
since they cost fewer points, but the builder should measure again once house rules are in. A 40-point deck of Cups and big cards beats the
starter 67 in 100: deck building pays, perhaps too well.

**Not measured:** how a person plays. Every number above is the one-move brain against itself.

## Added 2026-12-21 (later): keywords, and what a card's text box says

The user: "these should be keywords if we plan to have multiple cards use them", and "really take a minute and study the rules of the game
before you make these keywords to make sure that they make sense and fit what we have already established and add to the game rather than make
it more confusing". **This replaces the knack list in the section above.** The rules a card's effect must keep (also at `KEYWORD` in the code):

1. An effect fires at one of the three moments the game already has: a card is played into a pot, a Leaf moves, a pot is counted. Never "each turn".
2. Only a Leaf moves, so a keyword that fires on a move is a Leaf keyword. The user on Hatch: "any young leaf monster i assume as others cant move".
3. No effect breaks a suit's rule. Reach (a Blade that cut a Stone) did and is removed; the Blade 4 has no effect of its own.
4. A Blade aims at their strongest card, so the Cinder Beetle now shields your strongest other card. Shielding the weakest protected nothing.
5. A keyword is one word on the card with its meaning on a note beside the card, and only if more than one card carries it or will. What one
   card alone does is written on that card in full.

**Keywords:** **Hatch** (Leaf only; when it moves it grows into its next form: Ember Whelp 3 becomes Ember Drake 6, a card of its own with its
own picture, `l5x`; a fold turns it back; pointing at the Whelp for two seconds shows the Drake beside it) · **Pack** (when played, +1 for each
other card of its own suit you have in that pot: Ash Jackal, and the Keystone, which is now shown as a Stone with Pack) · **Miser** (adds no
chip when it enters: Rockjaw, and Ashwalker, which also burns a chip).

**Written out:** Duskwing, Lantern Moth, Gleaner, White Stag, Millstone Man, Storm Kite, Tusker, Fogfang, Cinder Beetle, Road Ogre, Sparring
Golem (texts in `KNACK`). When a second card gains one of these, make it a keyword then.

Measured after (starter deck, one-move brain): wins 60 in 100 against the Dealer, 42 the Mason, about 44 the Grinder. Spread of cards 45 to 55.
Ideas the user has seen and not yet picked, each a form or a token shown on pointing as Hatch does: Pack call, Ripen, Wake, Echo, Last stand.


## Added 2026-12-21 (last): a card for every great fight, the town's decks, and the Ember Cup

The user asked for a unique card for every elite, boss and optional boss, a deck of their own for each town player, and a tournament. All three are in the beta (`tools/threepots.js`, pictures in `tools/cardart-bosses.js`). This section replaces the drafts in 4.2 and the stand-in players in 5.3.

**Frame.** The user chose the quiet dragon (`drake` in `tools/cardframe.js`) for every special card. Ignore the earlier Briar Dragon note.

**How a card's rule is stored.** One table, `FX`, for plain and special cards alike: `kw` (its keywords), `k` (the code name of what it alone does) and `text` (that, written on the card). `has(card, name)` answers for both. A special costs its number plus 1, and the deck screen now counts that.

**No keywords.** (2026-12-21, the user: "i think we dont need keywords except the suits".) The four suits are the only named rules. Every other rule is written out in full on each card that has it, even when two cards share it. The Ember Whelp still shows its grown form when pointed at for 2 seconds; its suit note says to keep pointing. In the code the shared rules keep short names (`kw`) so the rules engine can check them, but no player ever sees those names.

**The 35 specials.** Each rule was checked against the foe's own fight (its moves file, read 2026-12-21) and changed where it missed. Suit and number, then the rule as the card says it.

| From | Card | Rule | From the fight |
|---|---|---|---|
| The Dealer | Cup 3 The Old Hand | When played, the pot gets 2 more chips. | his table |
| Shell Beast | Stone 4 Keystone | When played, +1 for each other card of its own suit you have in that pot. | plates lapped like roof tiles |
| Frozen Bearer | Stone 5 | When played, freezes their strongest card in the pot: it can't move or go up. | Ice Coffin |
| Black Sun | Blade 4 | Cuts every card in the pot by 1, yours too. Stones are spared. | The Sun Comes Down |
| Giant's Hands | Stone 4 | Their Blades can't cut your other cards in its pot. | the stronger hand covers the weaker |
| Hunter | Leaf 4 | When it moves, cuts their strongest card in the new pot by 2. | Out of the Storm |
| Stranger | Stone 5 | If you lose its pot at the count, you still take 2 of its chips. | Kept Embers, What the Light Keeps |
| Ink Master | Blade 3 | No cut when played. At the count, cuts each card of theirs in the pot by 1. | Wet Ink: the strokes wait for the seal |
| Sable | Blade 4 | Cuts by 3, not 2, if it is their only card in the pot. | a duellist |
| Six-Shot | Blade 2 | Cuts by 1, six times: each time, their strongest card then. | Six Chambers |
| Shrouded Man | Blade 4 | No cut when played. Each time they play into its pot, cuts their strongest by 1. | The Sword Shuts: he acts only when you do |
| Collector | Stone 4 | When played, +1 for each other suit among your cards in the pot. | nine weapons |
| Saint | Cup 2 | Lifts your other cards in every pot, not only its own. | The Halo, Five Moons |
| Nobody | Leaf 4 | Adds no chip to the pot. When a Blade would cut it, that Blade is cut instead. | Mine: he gives your hit back |
| Two As One | Cup 2 | Also cuts like a Blade: their strongest card in the pot, by 2. | two lives in one body |
| Ash Mother | Cup 4 | Blades can't cut it while you have another card in its pot. | Three of Her: the copies take the hits |
| Ash Painter | Blade 2 | Its cut also cuts their strongest card in each other pot by 1. | The Painted Line joins fighters |
| Storm Dancer | Leaf 3 | When played, each Leaf of yours that has moved can move once more. | Turn the Wind |
| Diver | Stone 3 | When played into a pot they are winning, +2. | the dive |
| Cloud Eel | Leaf 4 | Can move twice, and gets +1 each time it moves. | loops of body, the charge running along them |
| Glutton | Cup 4 | If you win its pot, take 1 chip more. | what it has eaten |
| Hoard Keeper | Stone 4 | Blades can't cut your strongest other card in its pot. | the shell over the hoard |
| Scaled Lancer | Blade 4 | Also cuts their next strongest card by 1. | the Jump, lance first |
| One Who Fell | Leaf 3 | When played, matches the number of their strongest card in the pot, if higher. | It Is Him: your own echo |
| Ash Pilgrim | Cup 2 | Your next card played into its pot gets +2. | the ash cloud charging his next blow |
| Roped Man | Stone 3 | Their Leaves can't move into or out of its pot. | He ties himself to you |
| Skiff Man | Leaf 3 | When it moves, 1 chip goes with it to the new pot. | the ferry |
| Sleeper | Stone 3 | +3 the first time they play a card into its pot. | Noise wakes it |
| Ember Smith | Blade 2 Whet Edge | Cuts by 1 more for each other Blade you have on the table. | Hot Iron heats with every blow |
| Surveyor | Leaf 3 | When played, +1 for each empty place on their side of the pot. | she measures |
| Sweeper | Blade 3 | Cuts every card of theirs in the pot by 1, in place of the one cut by 2. | Tidy Up |
| Drake | Leaf 5 | When it moves, cuts every card of theirs in the new pot by 1. | Furnace Breath |
| Brood Tamer | Cup 2 | Your Leaves in the pot get +2 from it, not +1. | The Command |
| Thunder Knight | Blade 4 | Cuts by 3, not 2, if their strongest card is a 5 or more. | the lightning finds the tallest |
| Two Who Stayed | Stone 3 | When played with exactly one other card of yours in the pot, both get +1. | Together |

Giant's Hands no longer sends a card back to the hand; that broke rule 4.1 ("never take a turn away"). Every rule above keeps the rules agreed for card effects: effects fire only when a card is played, when a Leaf moves, or at the count; only Leaves move; no card breaks its suit's rule.

**Pictures.** Every special has its own painting in `tools/cardart-elites.js` (the Dealer's is in `tools/cardart.js`), drawn from the foe's design and colours as reported from its sprite file, and showing the foe doing what its fight is about. They are drawn the same way as the plain sixteen but more quickly, and they are not all equal: the weakest are Sable (the face is small), Scaled Lancer, Diver and Hunter. A painter should take those four further first.

**Who plays in town (7).** Each has a deck built round one idea and stakes one card on your first win. Beating one opens the next.

| Player | Opens after | Deck idea | Stakes |
|---|---|---|---|
| The Dealer | start | plain, hand face up | The Old Hand |
| The Gatekeeper | Dealer | Stones and Block, never folds | Roped Man |
| The Smith | Dealer | Blades and Sweep, folds early | Whet Edge |
| The Scholar | Gatekeeper | Cups, Saint, Collector | Ash Pilgrim |
| The Sparring Master | Smith | moving Leaves | One Who Fell |
| The Charm-maker | Scholar | odd one-off cards | Brood Tamer |
| The Magistrate | Charm-maker | the area bosses' cards | Black Sun |

Measured with the simulated brain playing the starter deck (800 duels each): Dealer 60%, Gatekeeper 43%, Smith 45%, Scholar 47%, Sparring Master 43%, Charm-maker 37%, Magistrate 18% (after the rules were matched to the fights). The Magistrate is meant to need a better deck than the starter. No town player has spoken lines yet; any line follows DIALOGUE.md.

**The Ember Cup.** Opens after the first win over the Dealer. Eight sit down (you and the seven), single elimination, one game a match, three rounds. The other matches are played by the brains off the table. Each round you win pays one special you do not own; taking the cup pays three for the last round. Leaving a cup match counts as a loss. In the full game, the fights drop their own cards (section 4), so the cup should pay from a smaller pool there, or pay something else; that is an open choice.

**Card strength, all 51 cards.** In random 12-card decks (2,400 duels) every card won between 31% and 63% of the games it was dealt in. Strongest: Hoard Keeper, Stranger, Sable, Two As One. Weakest: Lantern Moth (31%), Shrouded Man, Storm Kite, Giant's Hands, Nobody; the last three new ones were then raised by 1. The sample per card is small, so read only the two ends. The brain does not understand most of the one-off rules, so cards that need planning (Nobody, Storm Dancer, Sleeper, Shrouded Man) are likely better in a person's hands than these numbers say.

**Standing by itself.** A side with no card to play and no Leaf that can move stands at once; the game does not wait for a Stand press (folding alone is no reason to wait). The plain Cup 3 card now reads "When played, your cut cards in the pot get their numbers back" in place of "heals", since nothing else in the game heals.

**Leaving a cup match.** The first ESC in a cup match warns that leaving counts as a loss; a second ESC within 3 seconds leaves.
