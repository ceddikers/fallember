# Plan 68: Three Pots, the Dealer's card game

Written 2026-12-21 for another session to build. The user asked for "a full card game for the dealer that you can play
before/after this fight", "a sort of like collectible card game with a bit of depth to it", "something like queen's blood in
simplicity", and later "write the full build plan now, with interesting takes on the game, maybe each plain card should also
have a small bonus effect beyond their suit".

Four ideas were offered. The user picked Three Pots and has played a beta of it: "oh its actually pretty cool".

**The beta is the reference for everything in sections 1, 8 and 9.** Run it before reading further:
`tools/threepots.html` through a local server (file:// will not load its scripts), rules in `tools/threepots.js`, screens in
`tools/threepots-ui.js`, `threepots-match.js` and `threepots-menus.js` (rebuilt 2026-12-22, see the end of this file), deck building in `threepots-plans.js`,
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
- **Your hand** is 7 cards dealt from your 12. You never draw more. The other 5 sit the game out. (Since 2026-12-25: 5 cards, and you draw 1 at the start of each of your turns. See 80-three-pots-mana.md.)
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

**Decks:** 12 cards, within a limit of cost. (Since 2026-12-22 every cost is measured, and the limit is 42 to 56: see the last section. As first written: 40 points or fewer. A plain card costs its number. A special costs its number plus 1.) At most 3 specials in a deck, so the plain set always matters.

Why it works, measured in the beta: a game is about 18 turns (two to three minutes). Hands are small, so standing early with a lead forces them to spend cards chasing it. Folding is the trick new players miss: it gives up one pot to bring strong cards back for the other two.

---

## 2. Interesting takes

These are the ideas that make it more than a number comparison. Each is cheap to build because the rules engine already simulates any move before the opponent's brain picks one.

### 2.1 Knacks: every plain card does one small thing

Section 3 has all sixteen. This is the user's idea and the biggest change from the beta.

### 2.2 House rules: every player in town changes one rule

Each opponent plays at their own table with one rule that is different. It is stated on the screen before you sit down and shown beside the match. It binds both sides. This is what makes the fifth opponent feel different from the first without new cards.

(Built 2026-12-22, with other rules than first planned here: see "Added 2026-12-22: house rules, and the Dealer's second game", at the end. Left from the first list and not built: short hands of 5 cards, folded cards that do not come back, one more card after both stand, two cards a side.)

### 2.3 The Dealer's second game

No hand is ever shown, his included (the user, 2026-12-22: "i dont think we should ever see the opponents hand"). The first time, he plays with a loose brain. After you have beaten every player in town, he offers a second game: a deck built from the specials you have seen, and a brain that looks two moves ahead. This is the card game's own secret boss. Beating it gives his second card and a card back nobody else has.

(Built 2026-12-22. He does not look two moves ahead but plays the game on in his head 1,200 times: see the end.)

### 2.4 Cards with a monster's own rule on them

A dropped card carries the idea of the fight it came from. Section 4 has the rules for designing them and a first set.

### 2.5 Best of 3 with a change between games

Between games you may swap up to 2 cards between your deck and your collection. The loser of a game chooses who plays first in the next. A best of 3 then tests the deck and the read on the opponent, and one bad deal does not decide it.

### 2.6 Held back on purpose

Ideas I considered and left out so the game stays as simple as the user asked. Do not build these without asking.

- **Raising with chips you have won:** putting them back into a pot. Reads well in poker, adds a second resource to track here. (A simpler Raise, one x2 chip a game, was built on 2026-12-23: see the end of this file.)
- **A fourth pot,** or pots of different sizes. Three is what fits the screen and the head.
- **Drawing cards** during a game. The fixed hand of 7 is why standing matters. (The user asked for it on 2026-12-25, and it was built.)
- **Point-limit upgrades** in the shop. They make every later deck strictly better than every earlier one. (2026-12-22: the user asked for a limit that goes up. It is won, not bought: see "Added 2026-12-22: building a deck".)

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
- Its number is 2 to 5. (Its cost is measured: see the last section.)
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
- The first game is the lesson (section 7). He plays loosely.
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
| The Carter | Last word | Leaves and Road Ogre. Moves late, after you have committed |

- After all four: the Dealer's second game (§2.3).
- Each player needs a small portrait or bust for the list. They do not need battle sprites.

### 5.4 Stakes and what you win

| Match | Against a town player or the Dealer | At a campfire |
|---|---|---|
| Quick single | Their card, the first win only. Then a little gold | A little gold |
| Best of 3 | Their card, the first win only. Then about three times the quick match's gold | About three times |

Losing costs nothing but the sitting. Set the gold against what a fight pays at that point in the run; the builder measures this, I have not.

---

## 6. The Dealer's shop

(Built 2026-12-24, with changes: the last section says how.)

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

(Built 2026-12-22, further than this plan: see "Added 2026-12-22: opponents who think ahead", at the end. What follows is as first written.)

The beta's is in `judge()` and `choose()`: it tries every legal move on a copy of the game, scores the result, adds some noise, and picks the best. Because it plays moves on a copy, **knacks, specials and house rules need no extra brain code** so long as they are all inside the rules engine.

What to add:

- **Three levels.** Loose (the Dealer's first game: high noise), steady (town players: low noise), and deep (the Dealer with hands closed: for each of its moves it also tries your best reply).
- **A manner for each player:** how readily they fold, how early they stand, which pot they favour. The beta has the fold bias; add the other two.
- **Hidden cards.** When a hand is face down the brain must not read it. Have it judge against the cards it has seen plus an average for the rest. The beta's brain reads the player's hand. No hand is ever shown to the player, so this is wrong at every table. **Fix this before the card game ships.**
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
| Whoever played first won 34 in 100 | The first player holds 8 cards (`RULES.firstExtra`) | First player wins 56 in 100. **Taken back 2026-12-22:** after the later rule changes, even hands give the first player 46 in 100 and the extra card 59, so hands are even again (7 each) |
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
| Shell Beast | Stone 4 Keystone | +1 each time you play another Stone into its pot. | plates lapped like roof tiles |
| Frozen Bearer | Stone 5 | When played, freezes their strongest card in the pot: it can't move or go up. | Ice Coffin |
| Black Sun | Blade 4 | Cuts every card in the pot by 1, yours too. Stones are spared. | The Sun Comes Down |
| Giant's Hands | Stone 4 | Their Blades can't cut your other cards in its pot. | the stronger hand covers the weaker |
| Hunter | Leaf 4 | When it moves, sends their weakest card there back to their hand. | Out of the Storm |
| Stranger | Stone 5 | If you lose its pot at the count, you still take 2 of its chips. | Kept Embers, What the Light Keeps |
| Ink Master | Blade 3 | No cut when played. At the count, cuts each card of theirs in the pot by 1. | Wet Ink: the strokes wait for the seal |
| Sable | Blade 4 | Cuts their strongest card on the whole table by 2, whichever pot it is in. | a duellist |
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
| Cloud Eel | Leaf 4 | When it moves, +1 for each other card in the new pot, theirs too. | loops of body, the charge running along them |
| Glutton | Cup 4 | When played, eats your weakest card in the pot and gains its number. | what it has eaten |
| Hoard Keeper | Stone 4 | When played, +1 for every 3 chips in the pot. | the shell over the hoard |
| Scaled Lancer | Blade 4 | Also cuts their next strongest card by 1. | the Jump, lance first |
| One Who Fell | Leaf 3 | When played, matches the number of their strongest card in the pot, if higher. | It Is Him: your own echo |
| Ash Pilgrim | Cup 2 | +1 each time you play a card into another pot, 3 times at most. | the ash cloud charging his next blow |
| Roped Man | Stone 3 | When played, pulls 1 chip out of each other pot into its own. | He ties himself to you |
| Skiff Man | Leaf 3 | When it moves, takes your weakest card in the pot along with it. | the ferry |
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
| The Dealer | start | plain, plays loosely | The Old Hand |
| The Gatekeeper | Dealer | Stones and Block, never folds | Roped Man |
| The Smith | Dealer | Blades and Sweep, folds early | Whet Edge |
| The Scholar | Gatekeeper | Cups, Saint, Collector | Ash Pilgrim |
| The Sparring Master | Smith | moving Leaves | One Who Fell |
| The Charm-maker | Scholar | odd one-off cards | Brood Tamer |
| The Magistrate | Charm-maker | the area bosses' cards | Black Sun |

Measured with the simulated brain playing the starter deck (800 duels each): Dealer 60%, Gatekeeper 43%, Smith 45%, Scholar 47%, Sparring Master 43%, Charm-maker 37%, Magistrate 18% (after the rules were matched to the fights). The Magistrate is meant to need a better deck than the starter. No town player has spoken lines yet; any line follows DIALOGUE.md.

**The Ember Cup.** Opens after the first win over the Dealer. Eight sit down (you and the seven), single elimination, one game a match, three rounds. The other matches are played by the brains off the table. Each round you win pays one special you do not own; taking the cup pays three for the last round. Leaving a cup match counts as a loss. In the full game, the fights drop their own cards (section 4), so the cup should pay from a smaller pool there, or pay something else; that is an open choice.

**Card strength, all 51 cards.** In random 12-card decks (2,400 duels) every card won between 31% and 63% of the games it was dealt in. Strongest: Hoard Keeper, Stranger, Sable, Two As One. Weakest: Lantern Moth (31%), Shrouded Man, Storm Kite, Giant's Hands, Nobody; the last three new ones were then raised by 1. The sample per card is small, so read only the two ends. The brain does not understand most of the one-off rules, so cards that need planning (Nobody, Storm Dancer, Sleeper, Shrouded Man) are likely better in a person's hands than these numbers say.

**Standing by itself.** A side with no card to play and no Leaf that can move stands at once, and takes the first-to-stand chip if it is the first (it did not until 2026-12-22); the game does not wait for a Stand press (folding alone is no reason to wait). The plain Cup 3 card now reads "When played, your cut cards in the pot get their numbers back" in place of "heals", since nothing else in the game heals.

**Leaving a cup match.** The first ESC in a cup match warns that leaving counts as a loss; a second ESC within 3 seconds leaves.

---

## Added 2026-12-21 (later): more fun, easier to pick up, and a mellower song

The user: "can we continue developing this mode a bit to make it more fun and user friendly? song could also be a bit different, like a bit more mellow but cool", and "study other minigame card games like witcher 3 gwent, hearthstone, queens blood, etc. and figure out what people love the most about them and try to find a way to incorporate it into this game".

**What players and critics say they love** (reviews and developer interviews; there are no player surveys):
- **Queen's Blood** (FF7 Rebirth): simple rules with real depth on a lane board; opponents everywhere in the world, each new town bringing new players and cards; set challenges that teach. Reviewers called it the deepest minigame in the game and "addictive".
- **Gwent** (Witcher 3): quick to learn but deep (card advantage, when to pass); rare cards won from the strongest players, so playing is tied to travelling the world; an AI tuned to seem to bluff. The common complaint: once you hold the strong cards it gets too easy.
- **Hearthstone**: every action answered with feedback, clarity above all, quick games, and Arena, a draft mode where every run is a new deck.

Three Pots already had the town players with their own decks, cards won from them, the cup, and plenty of feedback. What it lacked: a way to learn by doing, a mode where every run is different, and help when stuck.

**What was added (tools/threepots.js):**

| Feature | From | What it does |
|---|---|---|
| **Table Tricks** | Queen's Blood's challenges | 8 set tables. They have stood (with their 1 chip for it); you have 1 to 3 moves to win. Each teaches one thing: the cut, the Cup's lift, placing Stones, moving a Leaf, the order of play, folding to get cards back, two Blades together, special cards. A box before says what the trick is about; after, why the winning line works. Solving all 8 pays one card you don't have. Each was checked with a solver that tries every line: one or two lines win, standing at once loses, and from the third on the game's own brain doesn't find the way. |
| **The Long Night** | Hearthstone's Arena | Pick 1 of 3 cards, 12 times, from every card in the game (owned or not), within the limit you start with (each offer holds only cards the deck can still afford). Then play the seven town players in order with that deck; three losses end the night. Cards you don't have are paid at the end: 1 for 2 wins, 2 for 4, 3 for 6, 4 for all seven. A tied table is played again. Without the points limit, always taking the biggest card cleared all seven tables in over half of 400 simulated nights; with it, nights end after 2 or 3 wins on average, and about 1 in 25 clears every table. |
| **Hint** | general ease of use | H, or the HINT button beside RULES. At a table it suggests what the brain would do in your place: it picks the card, rings the pot in green, and says the move at the bottom. In a trick it gives the next step of a winning line, or says to start again if no win is left. |
| **The title, tidied** | | Too many rows for one list, so the seven town players now sit behind THE TOWN TABLES. The main list: The Town Tables, The Ember Cup, The Long Night, Table Tricks, Your Deck, How to Play. Each row has a short line in the bottom bar and a longer one in the box. |

**The song: "Low Stakes"** (`js/songs/cards.js`, `SONGS.cards`). A card room late at night: a slow shuffle (4 beats of 3), F minor with a seventh in every chord, the clarinet (the Dealer's own instrument) on a lazy swung tune over a walking bowed bass, off-beat piano, brushes and the chips' wood clicks. Then the cello takes the tune, the room warms into A-flat with the violins, First Light on the piano alone, and the clarinet again with a violin an octave above. No brass and no climb. About two notes a second at most (house rule 14). `node tools/songcheck.js` style check: no clashes. Peaks 0.21 to 0.56 (All In's were up to 0.92). The old song, "All In", is kept as `SONGS['cards-allin']` in case the cup's last round wants it.

**Not done, and worth doing next:**
- **The Magistrate** still wins about 4 games in 5 against the starter deck.

## Added 2026-12-22: table talk

The user: "yeah write the table talk for the town players". The lines are in `TALK` in tools/threepots.js; they were written to `DIALOGUE.md`.

**When they talk.**
- **As you sit down:** one line ("sit" the first time, "again" after that).
- **During the game:** at most two lines, each answering what just happened on the table:
  - your Blade cut their card, or theirs cut yours;
  - you folded, or they did;
  - they played their own card (always gets its line);
  - you stood while they still hold cards.
  The rest fire about 3 times in 5.
- **At the end:** one line on the end screen under the title.

Puzzles have no talk. A line shows for about 5 seconds in a green box at the top of the side panel.

**Voices.** Each is taken from where the person already appears in the game:
- **The Dealer** is calm, fair and pleased by good play: "That's the game", and the warm chair (js/table.js, js/scene-table.js).
- **The Gatekeeper** (a woman; the beta's "nothing moves past him" is fixed) is still on watch.
- **The Smith** has the forge on his hands.
- **The Scholar** is halfway through an Archive page (no pronoun given anywhere, so none is used).
- **The Sparring Master** says as little as will do (js/area2-story.js): "Sit up straight", "Again", "Better".
- **The Charm-maker** never stops selling.
- **The Magistrate** writes it all down with the real time, in words: "Seated, ten past four" (js/scene-court.js).

Nobody says the hero's name, because the player can change it.

**Checked in the page.** Every table was played; the opening, middle and end lines fired and fit; nothing showed in the puzzles. When the lines were read in play order, four didn't follow from the move before and were rewritten:
- The Gatekeeper said she was "used to waiting" when you stand, but she's the one who plays on.
- The Smith promised to come back to a pot he had given up.
- The Magistrate said "cut by two", which isn't true of every one of his Blades.
- The Gatekeeper's "the one card that wasn't stone" isn't true when she has several.

## Added 2026-12-22: a second look, against everything the user had asked for

The user: "really see if things are okay based on what ive had you change before".

| Found | Now |
|---|---|
| Nine special cards did only what a plain card does (left over from shared keywords), against "every optional boss/boss/elite have a unique card". Roped Man and Skiff Man were weaker than the plain card at the same cost | Each has its own rule, taken from its fight (the card table above). Checked: no two cards share a rule |
| A side that stood by itself did not get the first-to-stand chip; in 1 game in 4 it went to whoever stood second | Any stand counts |
| The Dealer's note said he never folds; he folds in about 4 games in 10 | "A bit of everything, played loose." |
| The Scholar's book was "open at the Shell Beasts" (there is one Shell Beast, a boss) | "the Cinder Beetles", a card in that deck |
| The beta page loaded `coldswords.js` without `clb-body.js` | Loaded first, as in the game |

The Gatekeeper's Leaf is now a second Golem, since the new Keystone made her easier. Her line for the Roped Man changed with his rule: "Rope's on. It all comes to that pot now." Her own card's line can be crowded out if two others have been said.

**Starter deck, one-move brain, win rate:** Dealer 56, Gatekeeper 46, Smith 39, Scholar 53, Sparring Master 41, Charm-maker 39, Magistrate 23. **A player who plays each move out 12 times, guessing the hidden hand (60 games each):** Dealer 98, Gatekeeper 92 (before her deck change), Magistrate 92. So the later tables need a brain that looks ahead. Cards dealt from random decks win between 41 and 64 in 100 (33 to 66 before).

## Added 2026-12-22: the cards redrawn

The user: "redesign the art ... i want it to look great, look at references for other card games and design based on that". On the first pass: "i like the designs but could they be less ugly and more cool".

- **The card** (`tools/cardface.js`): the picture runs edge to edge, the number sits in a socket shaped by the suit (Blade a slant, Cup a coin, Leaf a leaf, Stone a cut block), the words are cream on coal, and horns, wings and weapons cross the frame. The back is ember with three pots.
- **The pictures** (`tools/cardpaint.js`, `cardpaint-set.js` to `set4.js`): the 16 plain cards, Ember Drake and The Old Hand. The small card is painted at its own size, never shrunk. `tools/cardpaint.html` shows them all.
- **What the second pass changed:** no big noses, gaping grins or mud. Sleek outlines, bodies mostly dark, eyes burning in shadow, one strong light behind. The later cards should follow this.
- The other 34 specials were repainted the same day (below). `threepots.html?old` is gone.

## Added 2026-12-22: every effect, read again

The user: "make sure the effects make sense go through them all and make sure the language is easy and simple too". Every line was read against what the code did.

**How a line is written.** The full list is above `FX` in `tools/threepots.js`.
- "here" is the pot the card is in, "there" is the pot it moves to.
- "When played:" happens once, "When it moves:" each time it moves, "At the end:" when the pots are counted. With none of these, it is true for as long as the card lies there.
- "cut" is the one word for a number going down, "+1" the one way to say it goes up.
- A card whose rule replaces its suit's rule says so: "not just one by 2", "No cut when played".

**Rules that changed, because they did not make sense:**

| Card | Now |
|---|---|
| Nobody | A cut on it goes back to the card that made it, not to some other card |
| Sparring Golem | Grows only when *they* cut one of your cards, not when your own Black Sun does |
| Glutton | Eats first, then gives its +1, so it gains the number you saw |
| Ash Painter | Cuts in the other pots even when there is nothing to cut in its own |
| Skiff Man | Can't take a frozen card with it |
| Gleaner | Two of them give 2 chips |
| Ash Walker | Burns 1 chip and adds none, as its text says |
| TWO CUPS (puzzle) | The order now matters, as its text says |

**Win rate of the starter deck, one-move brain, before and after:** Dealer 58.8 to 55.9, Gatekeeper 43.6 to 44.7, Smith 39.7 to 42.7, Scholar 50.3 to 49.4, Sparring Master 38.2 to 38.3, Charm-maker 35.5 to 35.1, Magistrate 20.6 to 22.8.

**Checked:** 88 checks, at least one for every card, and every puzzle solved by trying every line. None is won by standing at once.

## Added 2026-12-22: 34 cards repainted, and the screens rebuilt

The user: "some cards that arent focused on a face are a bit blurry, make sure the cards are easy to understand" and "can we do a full ui rehaul too to make it easy to understand, responsive, etc". Verdict pending.

**The pictures.**
- The 34 specials that still had their old pictures are close-ups now (`tools/cardpaint-sp1.js` to `sp4.js`), so all 52 are painted.
- **They are kept as files** in `tools/cardpics/` (3.7 MB, four dots to a unit). A painting takes one or two seconds of hard work, too much to do in the page. **After changing a painting, run `node tools/bake-cards.js <id>`**, or the game shows the old one. It needs Chrome.
- `cardface.js` loads them four at a time and asks again if one fails. The preview server turned some away when all were asked for at once.

**The screens.** The code is in three files: `threepots-ui.js` (the stage and the pieces), `threepots-match.js` (a match) and `threepots-menus.js` (the rest, and the start).
- **It fits the window.** The old page was one 640 by 360 picture, stretched. Now the stage takes the window's shape: wide (table left, side panel right) or tall (one column, for a phone). A unit is a whole number of the screen's dots wherever that leaves the words big enough.
- **It says what to do.** One strip between the table and your hand gives whose turn it is and the next step. Tips and warnings show there too.
- **It shows the result first,** but only in the pot a card is held over (changed 2026-12-22, see "dragging a card" below). A pot you can't use says FULL or BLOCKED.
- **The score** is what each side would win if the pots were counted now, worked out by the rules code itself.
- **Any way in:** click, tap, drag a card onto a pot, or keys. Hold a card to see it large. On a touch screen the deck reads on the first tap and changes on the second, or with the button.
- **STAND and FOLD ask twice.** STAND asks only if you aren't winning, or in your first three games.
- **The first games point things out** once each (`NOTES` in `threepots-match.js`, remembered in `SAVE.seen`).
- **The page is light:** it used to load the whole game (250 files, 23 MB, 1.2 s). Now about 60 files, 1.5 MB, 0.1 s, plus large pictures as they are needed.

**Checked:** every screen at 1280x720, 1366x650, 1024x768, 768x1024, 390x780, 360x640 and 812x375; a whole match by mouse and one by touch, with drags, a Leaf move and a hold; keys; the window changing shape in the middle of a match; 116 frames a second; no page errors. Not tried on a real phone.

## Added 2026-12-22: building a deck

**(Costs and the deck limit are gone since 2026-12-24: see the last section. A deck is any 12 different cards.)**

The user: "maybe add more plain cards and a way to increase deck limit? idk it feels like deck building is a bit disjointed." Verdict pending.

**What was wrong, measured.** A deck built round one suit won no more than the mixed starter deck: against the starter, Blades won 48 in 100, Cups 41, Leaves 35, Stones 49. Each suit had four plain cards, and most specials work alone. So picking a theme earned nothing.

**Eight more plain cards (24 in all).** Two to a suit: one worth more the more of its suit you play, one that ties the suit to something else. All are the road's own common monsters. You own them from the start, and old saves get them.

| Card | Rule |
|---|---|
| Cold Blades, Blade 2 | Each time you play another Blade: cuts their strongest card here by 2 |
| Cinder Picker, Blade 3 | When played: +2 if one of their cards here was already cut |
| Lamp-tail, Cup 2 | When played: +1 for each other Cup you have on the table |
| Brazier Bearer, Cup 3 | Your cards here that are 3 or less get +2, not +1 |
| Thunder Ram, Leaf 3 | +2 each time another Leaf of yours moves |
| Coal Toad, Leaf 2 | When it moves: your other cards there get +2 |
| Cairn, Stone 2 | When played: +1 for each other Stone you have on the table |
| Hollow Mail, Stone 3 | The first time you have 3 cards here: +2 |

**Three weak Leaves made stronger:** Storm Kite gets +2 each move (was +1). Storm Dancer also gives the Leaves that moved +2. Skiff Man's passenger gets +2.

**The limit goes up.** A deck may cost 40, and 2 more for each person in town you have beaten, up to 54 (42 to 56 since the costs were measured, next section). It is worked out from `SAVE.won` (`deckMax`), so nothing new is saved. It is the cost and not the number of cards: you hold 7 of your 12 and draw no more, so a bigger deck would only bury the cards it is built on. The Long Night stays at 40.

**The deck screen shows what goes together.**
- While you read a card, the ones it works with have a star (measured since: next section).
- The suit tabs count how many of each suit are in the deck.
- **BUILD FOR ME** makes a deck from the cards you have, round one of five plans: Cut Them Down (Blades), Build Them Up (Cups), Keep Moving (Leaves), Stand Firm (Stones), A Bit of Everything. MY LAST DECK puts the old one back.

**The town's decks** have no doubles any more. Four of them held two or three of the same card, because there were too few plain ones.

**Measured after** (one-move brain on both sides, average over the seven tables, 400 games a table; the key card rule came just after and moved nothing by more than 2):

| Deck | Plain cards only, limit 40 | Every card, limit 54 |
|---|---|---|
| Starter deck | 46 | 46 |
| Blades | 60 | 80 |
| Cups | 61 | 81 |
| Leaves | 60 | 83 |
| Stones | 62 | 83 |
| A bit of everything | 61 | 83 |

Starter deck table by table, before and after: Dealer 57 to 59, Gatekeeper 45 to 53, Smith 41 to 46, Scholar 54 to 51, Sparring Master 39 to 50, Charm-maker 36 to 36, Magistrate 19 to 24.

**After changing what a card does,** run the lab again: next section.

**Found in the last check of the screens:** late in a Long Night draft an offer can be two cards, and choosing the empty third place with the keys broke the deck. Fixed, and the screen says why there are only two.

**Not done, worth thinking about:** swapping a card or two before the first turn, as Gwent does. You see 7 of 12, so a plan sometimes stays in the box.

## Added 2026-12-22: the lab, and what a card should cost

**(Costs and the deck limit are gone since 2026-12-24: see the last section. A deck is any 12 different cards.)**

The user: "I want you to develop a system and engine to help determine what a card should cost after tons of testing. The cards shouldn't have arbitrary costs associated with them but rather costs that truly are determined by their effectiveness and make sense so deck building is a cohesive experience". Verdict pending.

**What was wrong.** A card cost its number, and a special one 1 more, so what was written on it was free. One Who Fell (a 3) plays better than Mire Stalker (a 4) and both cost 4.

**How a cost is found** (`tools/threepots-lab.js`; the top of that file says how to run it):
1. **A yardstick.** Ten blank cards, 0 to 9, with no suit and no text. One point of cost is what one more on a blank card's number is worth. Blanks of 0, 1 and 2 are as bad as each other, so that is where cost starts: 0 is a card that does nothing for you.
2. **A good player.** It takes its best few moves and plays each out to the end many times, against hands it can only guess at. It beats the game's own brain more than 9 times in 10. The game's brain looks one move ahead, so it thinks little of a card that pays later.
3. **Games.** Any seven cards against any seven, more than half of the hands leaning to one suit as real decks do. 120,000 games by the good player, and 1.2 million by the quick one, which are only used to spot which pairs of cards go together.
4. **Worth.** All the games are weighed at once: what each card adds by itself, and what each two add together.
5. **The cost.** Right when the best deck with a card is as good as the best deck without it. Then a whole number.

**What came out.** Costs run from 1 (Duskwing) to 6 (Glutton, Rockjaw). The full list is `tools/threepots-costs.js`, which the lab writes and the game reads. Nobody types a cost in.

| Moved most | Number | Was | Now |
|---|---|---|---|
| Storm Kite | 2 | 2 | 4 |
| Saint, Six-Shot | 2 | 3 | 5 |
| Glutton, Sleeper, One Who Fell | 4, 3, 3 | 5, 4, 4 | 6, 5, 5 |
| Sweeper, Hunter | 3, 4 | 4, 5 | 2, 3 |
| Roped Man | 3 | 4 | 2 |
| Black Sun | 4 | 5 | 3 |

**Does it work?** 14,400 new games between good players, with decks the costs were not made from (`prove`).

| Question | Old costs | New costs |
|---|---|---|
| How much of a deck's strength does its cost explain? Decks thrown together | 37% | 80% |
| The same, decks with a suit in mind | 44% | 90% |
| The best deck money can buy, against ordinary decks of the same cost: wins in 100 | 70 to 76 | 63 to 66 |
| Put in a card you like whatever its cost: games in 100 it loses you, at worst | 6.6 | 3.1 |
| Cards that lose you more than 3 in 100 | 17 | 2 |

The best deck should win a little more than half: with costs that were exactly fair and not rounded it would still win about 60, because some cards go together, and finding them is the point of building a deck. The new costs are about 4 above that. That is the rounding to whole numbers. Costs in halves would take off about half of it (worked out, not played), and whole numbers are easier to add up.

The tool also prints a figure for decks built as well as can be (68% and 99%). Leave it out of any comparison: those decks were built by the new costs.

**In town** (`town`): a careless player with the first deck beats the Dealer 61 times in 100 and the Magistrate 23 to 27. With a deck of 54, which is what you can have by the time you reach the Magistrate, 55 to 65. So the raised limit is felt and the last table is still a fight. A good player beat everyone nearly always, because the people in town played with the game's one-move brain. They think ahead now: next section.

**The rest follows from the same numbers.**
- **Limits:** the deck you start with costs 41, so the limit starts at 42, and still goes up by 2 for each person beaten, to 56. The best twelve cards in the game cost about 61.
- **Stars:** two cards have a star if the games say having both is worth at least a quarter of a point more than having each. (They were my reading of the cards before.) A few cards have none: they are as good in any deck.
- **BUILD FOR ME** picks by what cards are worth, alone and together, within the limit.
- **The Long Night** starts from the same limit, keeps enough back that there are always three cards to choose from, down to the last pick (12,000 drafts tried), and no longer offers a card you already picked.
- **On the screens,** a red tag shows the cost on every small card wherever a deck is being built, because it is no longer the number on the card.

**A pair that looked like a fault and is not:** Roped Man with Saint or Glutton is the strongest pair in the game. He pulls the chips into one great pot, both sides fill it to three cards, and those two are the ones that can still add to a full pot: the Saint from another pot, the Glutton by eating a card there.

**How sure it is.**
- A card's worth is known to within about 0.1 of a point. Priced twice, each time from a different half of the games, 52 of the 59 cards got the same cost and the other 7 were 1 apart.
- An even stronger player (it wins about 6 in 10 against the good one) played 7,560 games of its own. Its worths match the good player's (0.98 out of 1 once luck is taken off), and no card is off by more than 0.8. The game's own brain only manages 0.83: it thinks far too little of Roped Man, The Old Hand and Glutton.
- All of these are programs playing, not people. A card that is hard to play well may feel weaker than its cost.

**Running the lab after this:** add a card or change what one does, then `play` (about 45 minutes), `price`, `prove`, `town`. A new card costs its number until then. The games are kept in `tools/threepots-lab-games` (git leaves it alone), in a folder for each set of rules, so games played with an old version of a card are never mixed in. Changing only the words on a card changes nothing.

## Added 2026-12-22: opponents who think ahead

The user, asked whether the later opponents should be smarter: "Smarter, think moves ahead and react". Verdict pending. The code is `tools/threepots-brain.js`.

**How they think.** For each move they play the game on in their head: their move, your likely answers, their answers to those, then quickly to the end. They do it up to 600 times, and try what goes well more often. (Monte Carlo tree search.) Cards and rules need no code of their own here, because it plays by the real rules.

**They never look at your hand.** Each time they deal you a hand you might be holding. Tested: 649 moves asked twice, the second time with your hidden cards swapped for others, and all 649 stayed the same.

**They react.**
- Every move is worked out from the table as it is after yours.
- They guess your hand from what you show. If you play Stones, they expect more Stones.
- When you fold, they remember the cards you took back.
- They remember the cards you brought last time you played them, for two games (`SAVE.met`; not in the Long Night). The list in town says so once it is true.

What that is worth, honestly: with 5 of your cards shown, they guess 10% of the rest of your hand right instead of 5%, and 15% if they have met your deck. It wins them perhaps 1 to 3 games in 100 (51 and 52 against 50, give or take 2). Most of what feels like an answer is the thinking ahead.

**Everyone is someone.** `mind` in `FOES`: how many times they play it on (`think`), how often they don't and just play what looks best (`rash`), how near the best a move must look to be played now and then (`slip`), and a taste for folding (`fold`) or moving Leaves (`roam`).

(As it was before the house rules. Four of these `rash` numbers have changed since: see the last section.)

| | think | rash | |
|---|---|---|---|
| Dealer, until you beat him | no | always | as he was, a loose first game |
| Dealer after that | 80 | 8 in 10 | |
| Gatekeeper | 80 | 45 in 100 | never folds |
| Smith | 100 | 5 in 10 | likes to fold early |
| Scholar | 200 | 4 in 10 | |
| Sparring Master | 200 | 45 in 100 | likes to move Leaves, about 3 times a game |
| Charm-maker | 300 | 1 in 10 | |
| Magistrate | 600 | 1 in 10 | |

**The ladder.** Wins in 100 for three kinds of player, each with a deck they could have by then (`node tools/threepots-lab.js town`; add `--before` for the old brain). Good to about 5 either way.

| | Dealer, 1st game | Dealer | Gatekeeper | Smith | Scholar | Sparring Master | Charm-maker | Magistrate |
|---|---|---|---|---|---|---|---|---|
| Careless (a beginner, one move ahead) | 71 | 35 | 54 | 27 | 21 | 21 | 21 | 13 |
| before | 66 | 68 | 73 | 57 | 63 | 71 | 74 | 45 |
| Thoughtful (looks ahead half the time, and slips) | 91 | 66 | 79 | 78 | 64 | 60 | 50 | 40 |
| before | 89 | 88 | 95 | 97 | 95 | 93 | 93 | 85 |
| Strong (looks 400 games ahead every move) | 99 | 90 | 94 | 99 | 91 | 90 | 91 | 69 |
| before | 98 | 100 | 100 | 100 | 98 | 100 | 100 | 98 |

These are programs, not people. If a table feels too hard or too easy, change that person's `rash` first: up is easier. The Long Night and the Ember Cup use the same people, so both are harder too.

**How hard it could be.** At 800 it beats the lab's strong player 78 times in 100, and the old brain 98. Even 60 beats the lab's player 62 times in 100. So `rash` and not `think` is the way to make someone easier.

**At the table.** They think 8 thousandths of a second in each frame (6 on a phone), so nothing stops moving. An easy choice takes 0.7 seconds and a close one up to 1.5. A slow phone stops at 2.2 seconds and plays what looks best by then (tried in a browser slowed to a quarter: 66 to 480 looks a move, and with only 80 the Magistrate is a little easier at most). Not tried on a real phone. HINT uses the same thinking, at full strength and without looking at their hand. Following only the hints won 5 of 6 games with the Dealer.

**The rest:**
- The cup's other tables are still played by the quick brain. They only decide who you meet.
- The lab's costs did not change: the lab's own player set them, and it is not this one. This one is stronger, so the next full run could use it.
- The table's copy function is written out by hand now and is four times as fast. A new field on a card must be added there. `node tools/threepots-lab.js check` finds it if you forget.

## Added 2026-12-22: house rules, and the Dealer's second game

The user, on what to build next: "yes build the house rules, then the dealer's second game". Verdict pending. Both are in the beta only.

### The house rules

One rule is different at each table, for both sides. `HOUSE` in `tools/threepots.js`; a game carries its rule in `S.house`.

| Table | Rule | What it says |
|---|---|---|
| Dealer (not in your first game with him) | RICH MIDDLE | The middle pot starts with 5 chips, not 2. |
| Gatekeeper | NO FOLDING | Nobody can fold. A card that moves gets 2 weaker. |
| Smith | BACK IN THE FIRE | When you fold a pot, your cards come back with +1 each. |
| Scholar | FOUR A SIDE | You can each have 4 cards in a pot, not 3. |
| Sparring Master | LIGHT FEET | Every card can move to another pot once, like a Leaf. |
| Charm-maker | LUCKY SUIT | One suit is lucky, a new one each game. Its cards get +1. |
| Magistrate | SEALED POT | Cards in the middle pot stay face down until the end. Only their numbers count. |

- **Where they hold:** in town and in the Long Night, which goes from table to table. Not in the Ember Cup.
- **Where you see them:** in the list in town, on a banner before the first card (it waits for DEAL the first time you meet a rule, and closes itself after that), beside the match, and at the top of RULES.
- **The sealed pot:** nothing in it does anything and nothing is done to it. You see the numbers of your own cards there and nothing of theirs. It is turned over last. Their brain guesses your cards there as it guesses your hand; swapping the hidden cards changed none of its moves.

**Are they fair?** `node tools/threepots-lab.js houses`: the decks BUILD FOR ME makes for the five plans, against each other, both sides the thoughtful player. Wins in 100, 800 games a line (600 for NO FOLDING), good to about 4.

| | who begins | Blade | Cup | Leaf | Stone | mix |
|---|---|---|---|---|---|---|
| plain rules | 48 | 50 | 51 | 51 | 48 | 50 |
| RICH MIDDLE | 45 | 44 | 50 | 47 | 56 | 52 |
| NO FOLDING | 44 | 41 | 58 | 57 | 43 | 51 |
| BACK IN THE FIRE | 47 | 51 | 51 | 49 | 55 | 44 |
| FOUR A SIDE | 51 | 48 | 49 | 46 | 54 | 53 |
| LIGHT FEET | 48 | 50 | 52 | 43 | 51 | 55 |
| LUCKY SUIT | 48 | 52 | 49 | 47 | 51 | 51 |
| SEALED POT | 48 | 41 | 44 | 50 | 55 | 59 |

NO FOLDING was not fair at first: Leaf decks won 68, because moving was the only way to take back a mistake. 3 chips for standing first did not help (69). 1 weaker for moving gave 64, and 2 weaker gave 57.

### The Dealer's second game

It opens once you have beaten all seven, and the title screen says so. He is the last row in town: THE DEALER, FOR REAL. `BOSS` in `tools/threepots.js`, apart from `FOES`, because the cup, the Long Night and the deck's limit are about the town's seven.

- **Dealer's choice.** He picks one of the seven house rules each game, never the same one twice running.
- **His deck** is the seven cards you won in town, All In and four strong ones (Stranger, Frozen Bearer, Glutton, Rockjaw). It costs 45; yours may cost 56 by then. The strongest deck the lab could find for him (54) was too much: a thoughtful player won 12 in 100.
- **He thinks** hard: he plays the game on in his head up to 1,200 times for each choice, twice the Magistrate's 600, and he never plays in a hurry. He takes 0.8 to 1.4 seconds a move at the table.
- **His song** is "All In".
- **You win** his second card and the back of his cards. The back shows while your hand is dealt, and on your cards in a sealed pot. He is the only other one who has it.
- **All In** (Leaf 4, costs 3): "When it moves: doubles the chips there." You see it lie there and know what is coming. No draft and no prize gives it away (`only` in `DEFS`). Its cost is measured, from 7,560 new games with it in one of the hands. Every other card kept its cost.
- **The picture** is painted in `tools/cardpaint-sp5.js`.

### The ladder with house rules

Wins in 100 (`node tools/threepots-lab.js town`), as in the section above. Good to about 5 either way.

| | Dealer, 1st game | Dealer | Gatekeeper | Smith | Scholar | Sparring Master | Charm-maker | Magistrate | Dealer, for real |
|---|---|---|---|---|---|---|---|---|---|
| Careless | 70 | 43 | 41 | 22 | 22 | 23 | 20 | 15 | 9 |
| Thoughtful | 86 | 67 | 71 | 65 | 66 | 66 | 48 | 36 | 33 |
| Strong | 100 | 97 | 94 | 96 | 89 | 97 | 91 | 55 | 65 |

The house rules made four of them harder than meant, so they play in a hurry more often now. `rash`: Gatekeeper 0.65, Scholar 0.6, Charm-maker 0.2, Magistrate 0.35. An earlier 120 games with the same Dealer gave the thoughtful player 23 and not 33, so take him as about 29: as hard as the Magistrate, or a little harder.

### Also new
- Your hand is dealt face down and turned over card by card.
- **To try the second game at once:** press B on the PLAY list. It marks all seven as beaten. (A on the deck screen gives every card, as before.)
- BACK after a match in town goes to the list of people, not to the title.
- On a phone, a full row of 4 cards is a little smaller, so that every number shows.
- **One new card, without the 40-minute run:** `node tools/threepots-lab.js add <card> --from <the last rules- folder>`, then `price --only <card>`. It keeps the old games and every other cost, and takes 6 minutes.
- `threepots-lab.js houses` tests the rules, `town --at <who>` tests one table, and `check` covers the house rules too.

## Added 2026-12-22: what happened, in pictures

The user: "instead of showing text to show what happened, can we instead take hearthstone's approach and make it like show the cards in a vertical line and then show what the card did to itself and others when hovered over?"

- **The line** (`tools/threepots-history.js`) stands down the left of the table, newest on top, and scrolls. Each card played or moved is a small picture; a fold or a stand is a thin tag. Yours are ember with the thick edge underneath, theirs are green with it on top. A small arrow means the card moved. It took the place of the WHAT HAPPENED text.
- **Point at one** (or tap it, or use the up and down keys) and that move opens over the table: the card, then every other card it changed, theirs above and yours below. A red burst is a cut, a green badge a gain, and under each card is the old number and the new. It also shows cards eaten, frozen, brought along or sent back to a hand, and the chips that went in or out. The card's own words are read beside the table (under it on a phone), as always.
- **It is not written card by card.** The table is looked at before and after each move, and what changed is shown. A new card or house rule needs nothing added.
- **A face-down card of theirs** shows only its back, in the line and when a sealed pot is folded.
- **Kept in words:** a table trick's idea, and the hidden line for screen readers (`#say`).
- **Checked:** 258,000 random moves with every card and house rule, at five screen sizes. The picture matched the table every time and always fitted the screen.

## Added 2026-12-22: dragging a card, and seeing what it will do

The user: "i want cards to be able to be dragged to their spots if possible and ONLY when a card is dragged to its location, it should show how it'd change on the field. currently clicking a card and seeing all 3 fields change is a bit confusing."

- **Dragging is the main way to play.** The words, the rules and the first-game note all say "Drag a card to a pot". Clicking a card and then a pot still works, and so do the keys.
- **Choosing a card changes no number.** It only outlines the places it can go.
- **Hold it over a pot and the change shows there:** its place is marked (since 2026-12-23 the card itself stays in your hand, see below), each card it would change gets the same red burst or green badge as the line of past moves, and the totals read old, arrow, new (3 ▸ 6). Chips read +1 or -1. EATEN, FROZEN, COMES TOO and TO HAND are written on the card. Another pot changes only if the card really reaches it (Ash Painter, Saint, Roped Man).
- **Let go to play it.** Let go anywhere else and it glides back to the hand. A full or blocked pot refuses it and says why.
- **FOLD steps aside while a card is chosen.** On a phone it sat in the middle of the pot and caught taps meant to play a card. A tap on nothing puts the card back.
- **On a touch screen** the card rides above the finger, and a finger still on the hand is over nothing, so a tap that slips can't play a card.
- **How:** `would()` in `tools/threepots-match.js` plays the move on a copy of the table and reads it with `TPHist.record`, so a new card needs nothing added. A card in a sealed pot does nothing until the end, so nothing hidden can leak.
- **Checked:** 120,000 previews against the real result, every card and house rule, all the same. Real mouse and touch drags at five sizes: over each pot, dropped, refused, cancelled, a Leaf, and a card held to read and then carried off.

## Added 2026-12-23: how it feels

The user: "i dont want it to lock in place, but just let me drop it on the slots and it can move itself over to it if i were to drop in the middle of a pot, can you do that? give the game good feel. overall."

- **A held card is never pulled into place.** It hangs from where you took hold of it and swings as you move. The place it would take is marked by four corners. Let go anywhere in the pot and it flies there by itself. Let go elsewhere and it goes home.
- **One motion system** (`tools/threepots-feel.js`). Every card has a place, a speed and a spring, so nothing jumps: the hand closes up when you carry a card off, pots make room, folded cards come back to your hand.
- **Nothing happens before the card lands.** Then, a few hundredths of a second apart: the thump, what it does to itself, each cut and gain, the chips, the totals. `stage()` in `tools/threepots-match.js` sets the order. The rules are worked out first and only the showing waits, so moving again early is safe.
- **Weight.** A heavier card lands harder: more dust, a deeper thump, a bigger nudge to its neighbours and the table. Special cards flash.
- **Chips are thrown,** from your side, their side or another pot. At the end each pot's chips cross to the winner and the score climbs as they arrive.
- **Their side is alive too:** a card lifts in their hand while they think, and turns over on its way to the table.
- **Buttons** go down under the finger and spring back.
- **Sounds.** This page never loaded the file with the road's card sounds, so laying a card, chips and standing had been silent. It now has its own soft set: card, felt and clay, and two knocks for a stand.
- **Less motion:** a device set to "reduce motion" gets no shaking or leaning, and short flights.
- **Checked:** about 800 random moves frame by frame, with every house rule: nothing changed before the card landed, and everything ended in its right place. Real mouse and touch drags at four sizes. Drawing takes the same time as before.

## Added 2026-12-23: the song turns into a fight

The user: "i like the song but i want, when choosing to start a fight, the song to turn into a more dramatic, battle-esque version of itself that flows seamlessly in and out based on if you're in a duel or not".

- **High Stakes** (`cards-duel` in `js/songs/cards.js`) is Low Stakes as a fight: the same tune, chords, key and shuffle, half as fast again. The walking bass is a gallop, the violins and then the horns have the clarinet's tune, and the piano runs. It has a low part climbing on the tune's first four notes, First Light swung as the quiet part, and a climb into everybody.
- **The way in.** When you sit down, the song goes on to its next half bar (about a second, a second and a half at most). Then one bar speeds up from the old speed to the new one, on the chord that pulls back to the tune, and the tune lands with the whole orchestra.
- **The way out.** When the count is done, one last blow rings, the violins hand the line to the clarinet, and the song slows back to the table. It comes in at the part after the one it left, so you don't always hear the start.
- **The Dealer's second game** keeps its own song, All In, joined on the same way.
- **Puzzles** keep the calm song.
- **How:** `turn` on a song and `turnTo` in `js/score.js`. The notes are laid most of a second ahead, so the ones past the join are taken back. `next` fetches the fight's instruments while the calm song plays.
- **Loudness.** This page had never set the game's music level, so the song was squashed and hid the card sounds. The calm song is now about 5 dB lower, the fight about 6 dB over it, and the card sounds 5 dB higher.
- **A hidden page** pauses the song, and it goes on from the same note.
- **Checked:** 1,068 random switches with a pretend clock (every one on the beat, every written note played, no silence), recordings of both joins and the whole loop, and a real duel with the sound on.

## Added 2026-12-23: the first duel opens without a freeze

The screen froze for about 0.7 seconds as the first duel opened. The page's own code took only about 0.1 of that. There were two causes.

- **New kinds of drawing.** The browser stops to make a small program the first time it meets a new kind of drawing, then keeps it for next time, so it was worst on a first visit. The two that cost most were a shape filled with a straight blend of colours (about 0.12 s) and one filled with a round blend (about 0.19 s). The table, its studs and the card backs use them. No menu does.
- **`prime()`** in `tools/threepots-ui.js` puts a dab of each kind on the stage before the first frame, black on black, while the page is still opening. It holds only what the duel uses: every possible kind cost twice as much (774 ms against 348, once, on a first visit). If a screen brings in a new kind of drawing and stutters the first time, add a dab of it there.
- **Slow pictures.** On a phone's sharp screen each special card's border takes about 0.3 s to make, or more on a busy machine. They were made one by one on timers, so one could land in the duel (a stop of about 1 s as the first card flew in).
- **`CardFace.warm()`** now makes the edges, sockets and borders in slices of 6 ms, with the screen's turn between them. If a card is wanted before its picture is ready, `now()` finishes the one already begun. A new slow picture should be a `function*` that yields once a row.
- **Checked,** first visits, old against new: wide screen, five deals, worst frame in the duel 680 to 884 ms before, 47 to 67 after. Phone shape, three deals, 739 to 838 before, 50 to 72 after. Every card picture is the same dot for dot at all three sharpness levels. The computer was busy, so times are rough. Not tried on a real phone.

## Added 2026-12-23: legendary cards, cards with two suits, and special moves

The user: "id love if special cards had their own special play animation and hovering/holding animation like hearthstone legendaries do (maybe we can reclassify cards as legendary etc) maybe we can even add some cross class cards like blade leaf? i think we have a leaf that behaves like a blade too, those would be super special cards". Verdict pending.

**Three kinds of special card** (`tier` in `DEFS`, `tools/threepots.js`). The kind changes how a card looks and how often you win it. It never changes its cost: only the lab does that.

| Kind | How many | On the card | Chance as a prize |
|---|---|---|---|
| Rare | 15 | a stone on top of its frame, a small gem on the little card | 3 |
| Legendary | 15 | the dragon, a crown | 2 |
| Two suits | 6 | the dragon and frame in two metals, a two-coloured crown | 1 |

(The last column is a weight for each card: a rare is three times as likely as a two-suit card. `prizeFrom()`.)

**The six with two suits.** A card with two suits does what both do, and counts as both for every other card, the deck screen's tabs and BUILD FOR ME. All six were already special cards of one suit; Drake is the Leaf that behaved like a Blade.

| Card | Suits | Number | Cost before, now | What it alone does |
|---|---|---|---|---|
| Drake | Blade, Leaf | 4 | 5, 5 | When it moves: cuts all their cards there by 1. |
| Two As One | Blade, Cup | 2 | 3, 6 | Cuts two times. Gives +2, not +1. |
| Thunder Knight | Blade, Stone | 4 | 4, 5 | If the card it cuts is 5 or more, cuts it by 3. |
| Skiff Man | Cup, Leaf | 3 | 3, 4 | When it moves: your weakest card here goes with it, and gets +2. |
| Two Who Stayed | Cup, Stone | 3 | 4, 7 | When played: if you have exactly 1 other card here, both get +2. |
| Nobody | Leaf, Stone | 4 | 5, 5 | If they cut one of your cards here, the card that did it gets cut instead. |

- **The costs** come from 18,000 more test games with the six in them (`add`, then `price --only`). No card is a must now: going without any one loses 1.9 games in 100 at worst (7 at worst with the old costs). Two Who Stayed is the first card to cost 7.
- **The Charm-Maker** holds Nobody and Two As One, which are both stronger now. A strong player won 79 in 100 instead of 91, so their `rash` went from 0.2 to 0.35: careless 18, thoughtful 53, strong 87 (before all this: 21, 50, 91). Everyone else is within the margin of the test.
- **In the code:** `suit2` on a card; `is(id, suit)` asks if it has a suit, `suitsOf(id)` lists them. Never compare `.suit` for a rule.

**How a special card behaves** (`tools/threepots-legend.js`, one entry in `SCENES` for each of the 36, with `hold` and `slam`).

- **Pointed at, chosen or carried:** its picture moves inside its frame and leans away from the pointer, and something of its own happens round it (Drake burns in two colours, the Hunter opens its wings, the Stranger's lantern hangs beside him). The same on the large card, on the deck screen and on a card you have just won. The number and the words are never covered.
- **Played:** it goes up over the table, and comes down in its own way. From letting go to landing: about 0.46 seconds for a legendary or two-suit card, 0.4 for a rare, 0.2 for a plain card. Then it does its effect (below).
- **No band.** For a few hours a legendary or two-suit card had a band across the table first, with its eyes and its name. The user: "i dont think they need the cut in, just the animation on placing". Don't bring it back.
- **The opponent's cards** do it too.
- **Reduced motion** (a setting of the computer or phone) turns all of it off.
- **A new special card** needs an entry in `SCENES`, and one in `WORK` if it does something to a card or a pot. Without them it is played as a plain card is.
- **What to keep:** whole pixels, four or five tones, ragged edges, no soft fades, no large white flash. Every effect was filmed and looked at frame by frame; do that for a new one.

**How a special card does its effect** (`tools/threepots-deeds.js`). The user: "make them have a special animation when they do their effect too, like if they are blade, have them do a special attack animation over to it".

- **`WORK`** has one entry a card: which way of working it uses, and what that looks like. **`KIND`** has the ways: when each hit falls, and how the card itself moves for it.

| Way | Who | What you see |
|---|---|---|
| `dash` | Scaled Lancer, Whet Edge, Two As One, Thunder Knight, Drake, Hunter, Glutton | draws back, goes over, strikes, springs home |
| `paint` | Ash Painter | cuts one by hand, and drops from the brush fly to the others |
| `sweep` | Sweeper | goes along their whole row |
| `flare` | Black Sun | hangs over the table and burns every card in the pot, yours too |
| `breath` | Drake, when it moves | fire along their row |
| `shoot` | Six-Shot | six shots, one at a time |
| `blink` | Sable, Shrouded Man, Nobody | gone from its place, out beside the card it cuts, and back |
| `brush` | Ink Master | one stroke along their row, at the end of the duel, before the count |
| `cast` | The Dealer, Ash Mother, Ash Pilgrim, Saint, Tamer, Skiff Man, Two Who Stayed, Storm Dancer | sends something to each card it helps |
| `pull` | Collector, Hoard Keeper, Cloud Eel, One Who Fell, Surveyor, Keystone | calls something in from each card, chip or empty place it counts |
| `reel` | Roped Man | a rope to each other pot, and the chips come back on it |
| `frost` | Frozen Bearer | stamps, and ice runs to the card it freezes |

- **Who did it.** `S.did` in the rules now also says which card made each cut. So a card that only answers (the Shrouded Man, Nobody) makes its own attack. The rules themselves did not change.
- **The numbers** change at the moment each hit lands, card by card, and each pot's total when its own cards have settled. `plan()` works out those moments; `stage()` in `threepots-match.js` shows them.
- **A card that is eaten or sent back to a hand** keeps its place in the row until that is seen (`gap`), so the Glutton lands beside its meal and not on it.
- **No move of their own:** Giant's Hands, Stranger, Diver and All In, which change nothing on another card. The Sleeper, and the Ash Pilgrim as it gains, only wake for a moment.
- **How long:** most are over in half a second to a second after the landing.

**Also changed:** the reading panel and the large card explain both suits; HOW TO PLAY explains the three kinds; the last puzzle's answer has its new number (10 against 6).

**Speed.** `CardFace.warm()` now has four more frames to make, so it runs longer. If a frame is wanted before its turn, the plain one is drawn for a moment and the fine one goes to the front of the queue (`CardFace.soon`). First visits were timed again: worst pause in the first duel 16 to 55 thousandths of a second, and holding or playing six of the cards for the first time, 40 at most. The shine that crosses a large special card was one more new kind of drawing (0.11 s, the first time one was shown large; older than this work), so `prime()` has a dab of it now.

**Checked:** each two-suit rule by hand, and the game's own code against its slow plain version on 6,000 games. 125 random duels at six screen sizes, most of the cards special, entrances skipped at random: no errors, and every score right. A full duel with sound. Films on a wide screen and a phone's shape. Not tried on a real phone.

**Checked again after the attack moves:** every card with a move filmed and looked at, some of them as the opponent's too. 91 more random duels at six screen sizes, with sound and with reduced motion: no errors, no number, total or card left out of place. The rules check agreed on 6,000 games, and every puzzle's hint still wins. A frame with a special card at work takes as long to draw as one with a plain card (3 to 7 thousandths of a second).

## Added 2026-12-23: small moves for the plain cards

The user: "yeah those are great, can we add some like smaller/less grand animations to the base cards too just so everything feels like it does something". Verdict pending.

All 24 plain cards, and Ember Drake, have a small landing, a small move for what they do, and a light touch when held. All of it is in `tools/threepots-small.js` (`TPSmall`).

**Smaller than a special card, always.** No going up over the table, no moving picture, no wake sound, and at most a card's width of drawing round the card. If a plain card's move is ever as big as a special card's, make the plain one smaller.

| Suit | Landing | What its cards do |
|---|---|---|
| Blade | a glint and two sparks | go a short way over and hit once: claws, a bite, a beak. Lantern fire, the thrown sword and the coal are sent instead |
| Cup | a ripple and drops | send something small to each card they help: light, grain, a leaf, flour, a coal |
| Leaf | two arcs and leaves, and a trail of wind when it moves | act where they arrive: tusks, a splash, lightning, rising wind, teeth in fog |
| Stone | dust and chips of rock | stay put: a shell round the guarded card, stakes along the pot, fists, steam, a chewed chip |

- **`WORK`** has one entry a plain card. **`KIND`** in `tools/threepots-deeds.js` has six more ways of moving for them: `nip`, `dart`, `toss`, `sip`, `flex`, `tug`. `plan()` handles plain and special cards the same way, so numbers change as each hit lands here too.
- **Lantern Moth.** Its light waits in the next empty place on that side for as long as the rule does (`beacon`), and goes into the card that takes the +2. This also shows with reduced motion on, because it tells you something. Before this, nothing on the table showed it.
- **Cards that answer** (Thunder Ram, Sparring Golem, Hollow Mail) move when their own rule gives them something, not only when they are played.
- **Face-down cards** (the sealed pot) get none of it.
- **A new plain card** needs an entry in `WORK`. Without one it still lands in its suit's way.

**Also fixed:** a pot that loses a chip shows it until the chip leaves (the Roped Man's pots too), and a floating +2 or -2 goes with its card if the card moves away.

**Checked:** every one of the 24 filmed and looked at as the player's, eight as the opponent's too, and four on a phone's shape. 163 random duels at six screen sizes, a third of them with almost only plain cards, with sound and with reduced motion: no errors, no number, total or card left out of place. Every plain card laid face down looks the same as any other. The rules check agreed on 6,000 games, and every puzzle's hint still wins. A frame takes about 3 thousandths of a second to draw, as before. Not tried on a real phone.

## Added 2026-12-23: the ending, the deck screen and the options

The user, asked what else to polish: "yes build the new ending and fix the small faults / 2. nah / 3. nah / 4. yes / 5. yes make it more easy to understand/sort / 6 yes". Verdict pending.

**Turned down the same day, so don't offer them again:** faces for the people at the table, and a look back after a loss at the move that cost you most.

**The count** (`tellCount` in `tools/threepots-match.js`)
- **`countOrder`** tries every order of the pots and takes the one in which the other side could still catch up for longest, then the one that leaves the closest pot for the end. A face-down pot is always last. In 3,000 duels between computer players, the winner was still open at the last pot in 52 of 100 counted left to right, and in 84 of 100 in this order.
- **`tense`** is the wait before that last pot (half a second more), only when it really decides the duel.
- **`strike`** moves the winning cards. **`pay`** throws the chips, for a fold too. What a Gleaner brings in (`glean`) leaves from the Gleaner.
- **`rush`** is a click during the count: time runs three times as fast until the result.

**The result** (`drawEnd`, `drawPrize`)
- **The card lies under the words** once it has landed, so its moving picture passes behind them. Its landing is the one it has on the table (`TPLegend.scene`), at twice the size.
- **`choices()`** gives the buttons, the main one first. Enter presses the main one. `nextFoe()` is the first person you have not beaten and may play.
- **`toDeck()`** opens the deck screen with `{ put, from }`. It is not offered in the cup, because leaving the table there would lose the result.

**The deck screen** (`Deck` in `tools/threepots-menus.js`)
- **`swap`** is the card waiting to go in when the deck is full. `fits()` says which of the twelve make enough room. If none does, all of them can be chosen, and the screen says the deck will cost too much.
- **Kept in the save:** `sort`, `fresh` (cards not read yet), `decks` and `slot`. The deck you play with is always `SAVE.deck`. The others are put away in `decks` when you switch, so older saves still work.

**The options** (`Options`) are kept in `SAVE.opt`: `sound` and `music` from 0 to 10 (8 is how loud it was made), `on` for the M key, and `speed`. `pace()` runs their moves a little faster or slower, and the time they think changes more (1.7 times as long, as before, or 0.4).

**Checked:** films of the count and the result on a wide screen and both phone shapes, with a win, a loss, the cup, a trick's prize and the Dealer's second game. Random duels at six screen sizes, with sound and with reduced motion, comparing the chips shown with the chips won. More than 600 random clicks and keys in every menu. No errors. The rules check agreed on 6,000 games, and all eight puzzle hints still win. The deck screen takes as long to draw as before. Not tried on a real phone.

## Added 2026-12-23: seven boss cards, harder opponents, drawn art

What the user asked for is quoted in the changelog (#three-pots-boss-cards-2026-12-23). Verdict pending.

**The cards**: Juggler (cost 1), Outrider 2, Storm Drummer 2, the Rival 3, Climber 4, Moon Reaper 4, Magistrate 5.
- **The Magistrate** first locked a pot for the whole game. That measured a fair cost of 9, above the limit of 7, so it is 2 of their turns now. `P.locked` is `[n, n]`, the turns left for each side. Every place that makes a pot must set it.
- **Steven**: `DEFS.xRival.name` answers "Steven" only once the card is owned, and `TP.parts.hush(true)` holds it back until the fire hits the plate (`Cup.reveal` in `tools/threepots-menus.js`). `only: true` keeps the card out of the prizes and the Long Night. Never put it in an opponent's deck, and never write his name anywhere he speaks.

**The opponents**: how often a thoughtful player wins, 60 to 200 games each.

| Dealer, first game | Dealer | Gatekeeper | Smith | Scholar | Sparring Master | Charm-maker | Magistrate | Dealer again |
|---|---|---|---|---|---|---|---|---|
| 89 | 71 | 65 | 61 | 52 | 36 | 33 | 22 | 23 |

To make one easier, raise `rash` in `FOES` (`tools/threepots.js`). `hard: 1` or `2` puts HARD or VERY HARD on their row.

**The art**
- Code can't draw anime. The cards load picture files (`tools/cardpics/`), so real pictures go straight in.
- `python tools/card-art.py refs` writes the reference sheets and prompts. `python tools/card-art.py in` cuts finished sheets into cards. `docs/look/cards/<id>.png` is a picture for one card and beats its sheet.
- Cards with a drawn picture are listed under `drawn` in `tools/cardpics/index.js`, and `tools/bake-cards.js` leaves them alone unless asked for by name.

**SVG art** (`tools/cardsvg`): `kit.py` has the ink, hair and face tools; each card is its own file. `python tools/cardsvg/make.py reaper` writes the SVG and a picture of it. Copy that to `docs/look/cards/<id>.png` and run `python tools/card-art.py in`. Lessons: thin coloured ink, never thick black; hair as a few big clumps with one jagged band of light; light from behind on the outer edges only; keep the face between 200 and 400 down, because the crest and the name plate cover the rest.

**Five styles, pick pending (2026-12-23).** `girl.py` holds one shared figure (`figure(a, look)`), and `s1_hoyo.py`, `s2_slayer.py`, `s3_dark.py`, `s4_cel.py`, `s5_poster.py` each give it their own eyes, line, colours, face outline and background. The user picks one; then the other cards get redrawn in it. Learned: at scale 1.08 the whole head clears the frame's crest; foam drawn as thin curls reads as noodles, so use a few big pointed tongues instead; light trails must run outward from both eyes, never across the nose.

**Decided 2026-12-23: the user makes the card pictures from prompts** ("lets just do the prompts lol"). Six sheets in `docs/look/cards/PROMPTS.md`, written by `python tools/card-art.py refs`; `python tools/card-art.py in` cuts finished sheets into the game. Sheet 1 arrived the same day and is in the game; the look is modern anime game art. Sheet 2 is in too, and the Rival's hair is recoloured to match the game (`docs/look/cards/xRival.png`, golden orange). Sheets 3 and 7 are in as well. Until sheets 4 to 6 arrive the other cards keep what they have. Their prompts are written from the game's own sprites (`docs/look/cards/sprites`), never from the old card paintings, which had drifted from the characters. Each finished sheet: run `in`, look at the cards in the big frame, in the hand and in the deck screen, and move a small crop with `SMALL` if the number covers a face. No more SVG card art unless asked.

**The big card shows its art (2026-12-23, "is there any way we can see more of the art on the cards?").** The picture covers the whole card, and the words lie on a see-through panel (`big` in `tools/cardface.js`, `bigCard` in `tools/threepots-ui.js`). The clear part is the top 70% with a two-line rule, about 65% with three lines. The ART tag shows only where the mouse can reach the big card: a chosen card, a card they just played, the deck screen, the list of opponents, a prize.

**Faces studied and redrawn (2026-12-23).** The user asked to study anime faces, compare, learn and redraw. `head.py` is the new head and `reaper2.py` puts the Moon Reaper on it; `v1_hoyo.py`, `v2_ink.py`, `v3_dark.py`, `v4_cel.py`, `v5_poster.py` replace the `s1` to `s5` drawings (kept only until the pick). Use `head.py` for every new face.

Shares of the face's width at the eyes:

| | official art | old faces | new head |
|---|---|---|---|
| gap between the eyes | 0.31 to 0.39 | 0.17 to 0.19 | 0.30 |
| an eye's height | 0.19 to 0.22 | 0.28 to 0.39 | 0.20 |
| nose off the middle, head turned a little | 0.07 | 0.12 to 0.14 | 0.03 |
| hair's width | 1.57 to 1.90 | 1.27 to 1.37 | about 1.5 |

(The new head's numbers are for style 1. Style 4 has taller eyes on purpose, style 3 narrower ones.)

Rules learned:
- Place every feature on a turned ball, never by eye on a flat face, so the far eye narrows and the nose, mouth and chin agree.
- The upper lid carries the weight and cuts the iris flat; the lower lid is a thin line with a few lashes at the outer corner. Two shines at most.
- The nose is a dot or one short line a third of the way from eyes to chin, the mouth two thirds.
- The near jaw needs a corner; a straight line from ear to chin looks wrong at once.
- The fringe is four big clumps over smaller ones, with uneven gaps. A row of equal points looks like teeth.
- Lines must run out from the crown, or the top of the head looks like an egg. The shine is a few thin broken pieces, not a band of blocks.
- The neck is in shadow under the chin, and the collar touches the neck.

**Checked:** 40 random duels at six screen sizes, more than 1,500 random clicks at three, all eight puzzles, the lock in a real match and the reveal on three shapes, no errors left. The rules check agreed on 6,000 games and 200 more by each house rule.

---

## Wording and dragging (2026-12-23)

- **Words**: "your opponent", never a bare "their". All the rules are in `docs/card-wording.md`; run `node tools/cardwords.js` after changing a line.
- **Cards are only dragged, and only read while pointed at.** There is no chosen card. `M.sel` in `tools/threepots-match.js` is the card in your hand while you drag it. The user: "no select and then select the pot, causes too much confusion".
- **The art is finished**: all 68 cards are drawn, from seven sheets. `SMALL` and `SIDE` in `tools/card-art.py` say which part a small card shows.

---

## The phone version, on its own page (2026-12-23)

The user: "can you make a fully playable version of three pots for phone users and give it its own github page".
It is live at https://ceddikers.github.io/three-pots/ (repo ceddikers/three-pots, kept beside this project in `../three-pots`).

- **It is the same game.** The page is built from `tools/threepots*.js`. Change things here, never in that repo.
- **To update it**: `node tools/threepots-app/build.js`, then commit and push in `../three-pots`.
- **Its songs are recordings** in `tools/threepots-app/music`. After a change to `js/songs/cards.js`, make them again with
  `tools/threepots-app/render-music.js` (about 7 minutes a song), one part at a time.
- **Not tried yet on a real iPhone.** It was tested in Chrome set up as a phone.

## Added 2026-12-23: Raise, and a new look

What the user asked for is quoted in the changelog (#three-pots-raise-2026-12-23). Verdict pending.

**The rule** (`canRaise`, `legal`, `advance` in `tools/threepots.js`). Once a game each, in your turn, on an open pot where both sides have a card. It is not a turn and neither is the answer. `S.ask` is a raise waiting for its answer: until then the only moves are `fold` and `stay`. Each pot can be raised once, not once both sides of it are full (`brim`), and nobody can be raised after they have stood. At a NO FOLDING table there is nothing to answer, so the chips double at once. No Raise in the first game with the Dealer or in the tricks.

**After STAY IN, nobody can fold that pot** (`RULES.stuck`). Three versions were played by the strong player, one side with a raise and the other without, about 690 games each, good to about 2 either way:

| | the side with the raise wins | games in 100 where it was used | a pot stayed in goes to the raiser |
|---|---|---|---|
| The pot can still be folded later | 48.9 | 38 | 44 in 100 |
| **Nobody can fold it after that** | 51.4 | 48 | 52 in 100 |
| Folding also costs you the cards | 52.2 | 40 | 60 in 100 |

The gaps are close to the margin of the test, so they lean this way and prove nothing. The second was taken because it is the easiest to say and a raise means something in it. Having a Raise wins few extra games, if any. It is there for the choice, not for the edge.

**Why not on a full pot.** In 748 games, on full pots where nobody had a Leaf left to move, the other side folded 36 of 49, so the raise gained nothing. At the Gatekeeper's, where nobody can fold, the raiser took 40 of 41, about 8 chips for nothing. Marvel Snap has no such case: a snap raises the whole game and not one place, and the other player can still leave before it counts.

**How the others use it**: `HELD` (0.8) is how much a raise must gain before they use it, `scare` makes a person fold sooner when raised, `bluff` makes them raise with less. The Charm-maker bluffs most, the Smith folds soonest.

**Is everyone as hard as before?** A thoughtful player's wins in 100 (`node tools/threepots-lab.js town --who thoughtful`), 100 games each, good to about 5:

| | Dealer, first game | Dealer | Gatekeeper | Smith | Scholar | Sparring Master | Charm-maker | Magistrate | Dealer again |
|---|---|---|---|---|---|---|---|---|---|
| Before Raise | 94 | 78 | 73 | 62 | 59 | 30 | 30 | 27 | 23 |
| With Raise | 89 | 72 | 69 | 48 | 42 | 40 | 28 | 27 | 24 |

The Smith and the Scholar had become harder, so their `rash` went up: 0.5 to 0.58 and 0.45 to 0.65. **Testing one person alone (`--at smith`) deals other practice decks than testing everyone, so its numbers only compare with another `--at` run.** The version before Raise against the final one, 200 to 300 games each, good to about 3:

| | Gatekeeper | Smith | Scholar |
|---|---|---|---|
| Before Raise | 61 | 57 | 58 |
| Final | 53 | 59 | 61 |

The Gatekeeper was left alone. In 536 games with the same hands each time, a player won 80 in 100 with Raise at his table and 77 with nobody raising, so it is not Raise that makes him harder. The test takes about a quarter of an hour for everyone.

**The look** (`tools/threepots-look.js`). It replaces three of the kit's pieces (`slab`, `blade`, `backdrop`) on this page only.
- **`PLACE`** has a line for each person and screen: whose picture the place is made from, the colour of its lights, the cloth and the thread. A new person needs a line here.
- **`scene`** blurs the picture by itself, because the canvas blur is missing in some phone browsers.
- **`craft`** makes a table, in small steps. **`ready`** runs those steps while you are still choosing whom to play, so sitting down has no hitch.
- **`strip`** is the picture in a row of a list, **`glass`** and **`wash`** are for panels with little on them.

**Speed**, in a slow test browser at phone size, half of all frames under: title 39 ms (was 47), town 41 (57), deck 39 (56), rules 34 (53), table 34 (48). Not tried on a real phone.

## Added 2026-12-24: in the game itself

The user: "can we connect this to the main game now". The card page is opened over the game in a frame that fills the window, and the game stands still behind it. Nothing of the card game was copied, so the page on its own, the phone page and the one in the game are the same files.

| File | What it does |
|---|---|
| `js/cards.js` | the game's end: opening and closing, what you own, gold, his seat at the fire and his table in town |
| `tools/threepots-host.js` | the card page's end. On its own or on the phone `TPHost` is null and nothing changes |
| `js/scene-table.js` | the fourth choice at his table on the road, and what is said before and after |

**Where you play**
- **The road**: PLAY CARDS WITH HIM, beside fighting him, his one hand for coin, and walking on. It never uses the fight up: you come back to the same choices. The first game is the lesson
- **Campfires**: a Cards tile. A quick game or a best of 3, for gold. One sitting at each fire, counted from the first card dealt, and you can still rest or train. A tie is played again. If you leave a best of 3 it is lost, and he asks first
- **Town**: his table is on the street between the Forge and the stall, and in the town's list. The Dealer, the Gatekeeper, the Smith and the Sparring Master are always there. The Scholar comes with the Archive, the Charm-maker with her stall, the Magistrate once you have met them
- **The Ember Cup** has four seats until all seven are in town, then eight. The Long Night waits for all seven

**What opens it**: beating him at cards, or beating him in the fight. Either one is enough for the campfires and the town.

**What you win**
- **Gold**: 10 for a quick game, 30 for a best of 3 (`CARD_PAY`). An ordinary fight pays 10 to 16
- **Boss cards**: each elite, optional boss and boss who has a card gives it the first time (`CARD_FOES`). It is shown right after the fight, before the rewards. They start once you have beaten him at cards. Those already beaten are all handed over on one screen after that first win
- Prizes for tricks and cups are never a card whose monster you have not met

**What is saved**: the card game's own save sits in the save slot, `Bank.story.cards`. A run that is opened again puts the town back as it was when the run last saved (`js/runsave.js`); cards you won are kept through that, and the gold from the same sitting is not, because the stop starts over.

**Not built** (the shop came later the same day: see the last section)
- Changing cards between the games of a best of 3 (section 2.5)
- Playing a card with a controller. Its menus work with one, but cards are only dragged, as the user asked

**Testing it**: `tools/playroad.html?event=dealer` opens his table on the road (`&past=won&won=1` for later meetings). That page never saves.

## Added 2026-12-24: area 4's cards

Thirteen new cards, one for each elite and boss of area 4 and one for the Tailor. You get each one the first time you beat its owner, like the other boss cards (`js/cards.js`, `CARD_FOES`).

| Card | Suit and number | Cost | What it does | From |
|---|---|---|---|---|
| **The Figurehead** | Leaf 3 | 2 | When this moves: send your opponent's lowest card there to the old pot. | act 1 elite |
| **The Captain** | Blade 3 | 3 | The first time you have 3 cards here: cut all your opponent's cards here by 1. | act 1 elite |
| **The Heron** | Blade 3 | 4 | No cut when played. At the end: cut your opponent's highest card here by 4. | act 1 elite |
| **The Pilot** | Leaf 3 | 3 | Your other cards here can move to another pot once. | act 1 boss |
| **The Night Clerk** | Stone 3 | 7 | Your opponent can't play or move a third card here. | act 2 elite |
| **The Bath Attendant** | Blade 2 | 1 | When played: if the card this cuts was already cut, cut it by 4 instead. | act 2 elite |
| **The House Band** | Cup 3 | 4 | When played: if you have the same number of cards in each open pot, +3. | act 2 elite |
| **The Host** | Cup 4 | 6 | When played: give all other cards here +1. At the end: cut your opponent's by 3. | act 2 boss |
| **The Signalman** | Cup 2 | 2 | Each time you move another card here: give it +2. | act 3 elite |
| **The Stevedore** | Stone 4 | 4 | When played: bring your highest card in another pot here. | act 3 elite |
| **The Swimmer** | Leaf 4 | 3 | Can't be cut until this moves. | act 3 elite |
| **The Harbour Master** | Stone 4 | 5 | Your opponent can't fold this pot. | act 3 boss |
| **The Tailor** | Blade 3 | 4 | When played: give what this cuts to your lowest other card here. | optional boss |

**Costs** came from the lab, not by hand: 19,880 games with these thirteen in the pile (`tools/threepots-costs.js`). The words were checked with `node tools/cardwords.js`.

**How each one comes in and is played** is its own small scene, in `tools/threepots-area4.js`.

**Pictures**: these are stand-ins, made from the game's own figures. The two sheets to draw from are in `docs/look/cards/PROMPTS.md`: sheet 8 (the nine elites) and sheet 9 (the three bosses and the Tailor), with `ref-8.jpg` and `ref-9.jpg`. Until they're drawn, the cards look softer than the rest.

**Seen on the real table**: the Heron's cut at the count, and the Captain moved in later. **Not looked at yet**: the Harbour Master's tied-up pot and "NO ROOM".

## Added 2026-12-24 (later): the Dealer's shop

The user: "Build the shop". A row on his table's menu in town, once you have beaten him at cards.

**What changed from section 6**
- **Embers, not gold.** Gold is only there during a run, and the shop is in town
- **Chip sets, not card backs.** The user: "i guess card backs dont really make sense since you'll never see them?" True: your own back shows only for a moment while your hand is dealt, and in the Magistrate's face-down pot
- **Decks 2 and 3** were already free, so they are not sold

| On sale | Embers | What it is |
|---|---|---|
| **Quarry Ox** | 60 | Stone 2, cost 1. When played: add 2 chips here instead of 1. |
| **Sawyers** | 60 | Leaf 3, cost 2. When this moves: send your highest card there to the old pot. |
| **Sackhead** | 60 | Blade 2, cost 3. When played: cut by 1 instead. The first time, this comes back to your hand. |
| **Lamplighter** | 60 | Cup 3, cost 4. When played: give your cards in the other pots +1 instead. |
| **Cloths**: Blossom, Moonlight, First Light | 60 each | Covers every table you play at |
| **Chips**: Blossom, Moonlight, First Light | 40 each | In every pot you play for |

(The cards were 100 for the first few hours. With twelve more on sale they went down to 60: the next section.) An act pays about 150 embers.

**Costs** came from the lab like the rest (`tools/threepots-costs.js`). `node tools/threepots-lab.js check` still plays the same games.

**On its own page and on the phone** there are no embers. The four cards are ordinary prizes there, and the row is called CLOTHS AND CHIPS, where everything is free to use.

| File | What it does |
|---|---|
| `tools/threepots-shop.js` | the screen: three shelves, a close look, the Dealer beside it |
| `tools/threepots-shopcards.js` | how the four cards land and work |
| `tools/threepots-look.js`, `tools/threepots-feel.js` | the cloths; the chips |
| `js/cards.js` | the prices (`CARD_SHOP`) and the sale. The game takes the embers, never the card page, and only in town. The embers and what you bought are saved together, in a waiting run too |

**The card that comes back** (Sackhead): in the rules he is in the hand again at once. On the table he stays where he was played until his stone has come back (`this.guest`, `tools/threepots-match.js`).

**Saved**: `cloth`, `chips` ('' is the house's own) and `bought` in the card save.

**Pictures**: the four cards wear stand-ins made from the game's figures. Sheet 10 in `docs/look/cards/PROMPTS.md`, with `ref-10.jpg`, is ready to draw from.

**Left over**: three card backs were painted before the change (kinds 3 to 5, `tools/cardface.js`) and nothing uses them. They could go to opponents, whose backs you do see. "First win: you get his card and back" has the same fault as backs in the shop.

## Added 2026-12-24 (evening): twelve monsters of the road, in the shop

The user: "lets add some cards to the shop! like shop only cards, can be some normal enemies?" Three of each suit, from all four areas. Each does what its monster is known for in a fight.

| Card | Suit and number | Cost | What it does | Why |
|---|---|---|---|---|
| **Keg Runner** | Leaf 3 | 2 | When this moves: cut all other cards there by 2, even yours. | his kegs go off among everybody |
| **Eel-Netter** | Leaf 3 | 2 | When this moves: bring your opponent's lowest card from the old pot. | her net |
| **Thing on the Roof** | Stone 2 | 4 | You can have 3 other cards here. | it hangs from the roof, so it takes up no place |
| **Rod Bearer** | Cup 4 | 5 | If this would be cut: +1 instead. | what hits them feeds them |
| **Stilt Walker** | Leaf 6 | 4 | If this would be cut: cut it to 1 instead. | tall, until the stilts go |
| **Sword Planter** | Blade 2 | 2 | Your other cards here cut by 1 more. | the planted swords join the others' blows |
| **Ring Walker** | Blade 3 | 2 | When played: cut the highest card in your opponent's hand by 2 instead. | the one enemy that reaches those not in the fight |
| **Anchor Man** | Stone 7 | 5 | You can't fold this pot. | even the pull can't lift him |
| **The Quiet** | Stone 3 | 3 | Cards do nothing when played here, even yours. | not a sound near it |
| **Barber** | Blade 2 | 1 | When played: cut your opponent's highest card here to match their lowest instead. | a trim |
| **Cook** | Cup 2 | 3 | When played: also give the lowest card in your hand +2. | he feeds his own |
| **Bell Boy** | Cup 1 | 1 | When played: take another turn. | he rings, and someone else goes at once |

**When they go on sale.** The first four are always there. Each of the twelve comes in once you have met its monster on the road (`CARD_ROAD` in `js/cards.js`, asked of `Bank.seen`), so nothing further on is given away. The rest are not shown at all. The game checks this again when something is bought.

**Every card is 60 embers now** (they were 100): sixteen at 100 would have taken more than ten acts to pay for. All sixteen are 960, everything on sale is 1,260, and an act pays about 150.

**The shelf** has one row for four cards and two rows from the fifth on. After eight it has pages, with arrows under its name; on a phone each page is one row. New cards come first and say NEW until you have looked at them for a moment (`seen.wares` in the card save), what you have bought comes last, and nothing moves while you are there. The shop's row on the menu says how many are new.

**Costs** came from the lab: 16,720 good games with the twelve in the pile, next to the games already there. None is near the strongest cards (6 and 7).

**Smaller rules**
- The Quiet: a card played beside it keeps its number and adds its chip, and that is all. What other cards do still happens, and so does a card that moves
- Ring Walker can't cut a Stone in a hand. You are told that it reached into the hand, never which card it was. In the list of what happened the card is face down
- Rod Bearer and Stilt Walker do the same in a hand as on the table
- Anchor Man and your opponent's raise: the chips double at once, because you can't fold
- Thing on the Roof: a pot takes a fourth card on your side, or a fifth with FOUR A SIDE. The cards there lie closer and a little smaller

| File | What it does |
|---|---|
| `tools/threepots.js` | the rules: `capOf`, `hushed`, `moored`, and the new kinds in `FX` |
| `tools/threepots-roadcards.js` | how the twelve land and work, and the air round them |
| `tools/threepots-deeds.js` | cards that answer for themselves: the struck one, the one beside, the net, the hush |

**Pictures**: stand-ins made from the game's figures. Sheet 11 in `docs/look/cards/PROMPTS.md`, with `ref-11.jpg`, has all twelve on one square sheet, like sheets 1 to 5.

## Added 2026-12-24 (night): no more deck costs, and harder opponents

The user, after asking what costs were for: "slowly replacing your cards with better ones you get is nice too, no? even if the whole deck is different. maybe i dont want the costs at all anymore!" And: "lets make the opponents harder too? better AI? better deck builds?" Verdict pending.

**A deck is any 12 different cards you own.** There is no limit and nothing on a card says what it costs. Every earlier section here that talks about a cost or a limit is history.

**What was measured first** (the lab's own player on both sides, small samples, so rough): the best deck without a limit beats the best deck of the highest old limit only 45 times in 100, and the starter deck 87. What it does cost is variety: the best decks use about 40 of the cards instead of about 65. That is why the weak ones were raised.

**Weak special cards have bigger numbers.** (Undone the same night, when mana came: with a price on strength again, the raised cards were worth so much that all 24 plain cards came out at 1 mana. They have the numbers from before, except the 14 weakest: plan 80.) Rules are the same. A special card should be worth putting in over a plain one, so everything under a floor went up until it reached it: 4.3 points for a normal special card, 5 for a legendary, 5.5 for a card with two suits. (A point is one more on a blank card's number. The starter deck's cards average 3.6.) 56 of 87 changed, then the lab played about 11,000 more games and eleven were moved by one again: The Eight, Night Clerk and Model Maker down, eight up. The Saint is still a little weak on purpose: a table trick needs its number.

**The costs file is still there** (`tools/threepots-costs.js`), but only as each card's measured strength (`worth`) and what works together (`pair`). BUILD FOR ME, the stars, the opponents' guesses and the Long Night use it. Run the lab again after changing a card, and leave the cost numbers alone: nothing reads them.

**The Long Night** had to change, because costs were what kept its picks fair. The three cards you choose from are now about as strong as each other (`nightOffer`): 3 in 10 offers are weak cards, about half middling and a quarter strong.

**The opponents**
- **Every deck is new.** Same idea and same prize card, but built from what works together, and each one stronger than the last. Nobody in town uses a card from the shop or from area 4 on, except the Dealer in his last game, who has the Night Clerk.
- **They think far more often.** The old ones played without thinking (`rash`) in 6 to 9 moves out of 10 at the first tables. That was what made them easy, not how far they look.

How often two test players win, in 100 (small samples: 14 to 34 games a number in this last round, so good to 9 or so either way; "before" is what the plan had measured with costs, for the thoughtful player):

| | Dealer, first game | Dealer | Gatekeeper | Smith | Scholar | Sparring Master | Charm-maker | Magistrate | Dealer again |
|---|---|---|---|---|---|---|---|---|---|
| Thoughtful, before | 89 | 71 | 65 | 61 | 52 | 36 | 33 | 22 | 23 |
| Thoughtful, now | 71 | 34 | 29 | 33 | 35 | 18 | 21 | 15 | 6 |
| Strong, now | 100 | 79 | 63 | 84 | 62 | 44 | 50 | 17 | 23 |

- The thoughtful player thinks ahead on half their moves and slips now and then. The strong one thinks 400 games ahead on every move. Both have a deck from the cards you could have by then. Their games are few, so read the ladder and not the single number.
- To make one easier raise `rash` in `FOES`; to change a deck keep its trait line true and its prize card in it.
- Tried and left out: other settings for the search itself. None of them won more than the old ones did.

## Added 2026-12-24 (later that night): mana

Every card has a price again, but it is paid in the game, with mana: 4 on your first turn, 5, 6 and 7 after that, four turns each, as many cards a turn as you can pay for. Standing is gone. **Plan 80 (`80-three-pots-mana.md`) is where the rules, the tests and the prices are.** So these parts of the plan are history: one card a turn, standing and what comes after it, "nothing on a card says what it costs", and the opponents' decks and the table of how often you win just above.

- The costs file (`tools/threepots-costs.js`) is read again: `cost` is the price in mana, `worth` is how strong the card is at that price.
- `TP.core.advance` ends a turn by itself when nothing can be done, for the simulations. A game on the screen (`S.seen`) waits until the side ends its turn.
- `S.stood[w]` now means that side has had its last turn.
- A table trick has no mana (`S.mana` is null): there you count moves, as before. All eight were solved again by trying every line; each can still be won by the way it shows.

## Added 2026-12-24 (evening): no card before its time

The user: "as a way to not spoil future cards you haven't gotten, can we have different levels of decks the enemies can use based on the progression of the player and/or lock future fights based on progression so no big spoilers?"

All of it is in `tools/threepots.js`, under "no card before its time":

- `known(id)`: may you see this card? In the game: you have met whoever is on it, or it is yours. On its own page: its area (`AREA`) is no further on than the people you have beaten (`lvl` in `FOES`). **Any new screen that shows a card asks this first, and a new card needs its place in `AREA`.**
- `foeDeck(F)`: the deck they sit down with today. A card held back is replaced by the one of its suit nearest in worth. Never use `F.deck` for a game.
- `stakeSeen(F)`, `faceOf(F)`: whether their prize lies open, and the picture for their row. `tricksNow()`: the tricks whose cards you know.
- Who can be played is locked as before: each person after the one before them, and in the game only when they are in town.

How often the thoughtful test player wins, in 100 (30 games a number, so good to 9 or so either way):

| Decks | Dealer | Gatekeeper | Smith | Scholar | Sparring Master | Charm-maker | Magistrate | Dealer again |
|---|---|---|---|---|---|---|---|---|
| Card game's own page, first meeting | 53 | 30 | 30 | 28 | 8 | 13 | 10 | 7 |
| In the game, area 1's foes met | 47 | 35 | 48 | 28 | 42 | 18 | 23 | 17 |
| Areas 1 and 2 | 48 | 45 | 43 | 35 | 17 | 38 | 15 | 7 |
| Areas 1 to 4 | 50 | 55 | 60 | 58 | 17 | 33 | 20 | 10 |
| Full decks for everyone (before) | 50 | 60 | 35 | 32 | 27 | 15 | 18 | 17 |

So it still gets harder down the list, whatever they may play.

## Added 2026-12-24: area 5's cards

Fifteen cards, dropped by area 5's elites, bosses and secret bosses. What they do as they land is in `tools/threepots-area5.js`. Their pictures are drawn in code (`tools/cardpics/`), until the user draws them.
