# Changelog and playtest notes

One section per build, newest first: what changed, what to check, and the verdicts given.
These were 161 files in docs/playtest/ until 2026-12-11. What is still waiting on a verdict is in docs/open-verdicts.md.


<a id="three-pots-sharp-2026-12-24"></a>
## Three Pots: sharp words, and one look for the card you point at (2026-12-24)

The user: "why some look like this vs that", "i prefer right one", "a lot seems.. blurry? like the text", "its like the card is good but the menu is blurry".

- **The words were soft.** The moving background (added 2026-12-23) turned picture smoothing on and left it on, so every word, number and slab drawn after it was smeared at its edges. The large card turned it off for itself, which is why only the card looked right. It is off again as soon as the background is done (tools/threepots-look.js). At 1920x937, 623 different words and numbers were soft before and none are now. The big number in the mana tray is lined up with the screen's dots too.
- **Every card has the full look beside the table.** It used to be drawn small, with its words under it, wherever the full one didn't fit. On an ordinary 1080p window that was nearly every card. Now the picture ends sooner where there is less room, and the words are as large as ever. The dragon on a legendary card reaches up over the line under the chips, which makes way for it.
- **A card that is cut shorter shows its face.** The user, of the first try: "that sable card looks strange in the preview or is that a hoax". The name bar lay on her chin. `FACE` in tools/threepots-ui.js says how far down each picture the face is, so where a card must be cut shorter, that part is the part you see.
- **The rule of its suit comes out beside the card.** The user: "we can make the standard 4 types tooltip just appear on the left of it after a second of hovering maybe?" It lay under the card, which was cut shorter to make room for it. Now the card has nearly its full height, and after a second of pointing at a card the rule comes out on the card's left, level with its name, over the table but clear of your mana (`aside` in tools/threepots-ui.js). It goes when you point at something else or pick the card up. A card of two suits shows both rules, and what Ember Whelp grows into comes after its rule, further out. It works on every screen that shows the large card. On a touch screen, holding a card shows both, as before.
- **A mouse that moves is a mouse.** On a computer with a touch screen the game could take you for a finger until your first click.
- How: `bigCard` takes `h`, `CardFace.shorter` takes a strip out of the middle of a frame, and `CardCrest.fits` picks a length that leaves no break in the scales down its sides.
- Checked: all 111 cards looked at one by one at 1920x937, and measured at seven wide sizes from 844x390 to 2560x1305, every screen's words at those and on a tall phone, and drag games at 1920x937 and 390x844. The rule beside the card at 1920x937 and 1280x720: not there at 0.9 seconds, there at 1.25, gone while a card is dragged. No errors.


<a id="three-pots-mana-2026-12-24"></a>
## Three Pots: mana (2026-12-24)

The user: "build the mana system add it stylishly to the ui too, and try different starting amounts/ending amounts and see which games were the most fun across thousands of simulations"

- **Mana.** 4 on your first turn, then 5, 6 and 7: four turns each. Every card has a price. Play as many as you can pay for, then END TURN (E on a keyboard). What you don't use is gone.
- **Standing is gone.** Moving a Leaf costs 1 mana. Folding is free, but you pay again for the cards that come back.
- **Whoever goes first** gets 1 more mana each turn and starts with 3 chips, because the other side has the last and biggest turn. The chips fly to their score as the game begins.
- **How it was picked:** 7,143 games over 18 ways to start and end. Four turns beat five, and five beat six. 4 to 7, 3 to 6 and 5 to 8 came out as good as each other. The table is in docs/plan/80-three-pots-mana.md.
- **On the screen** (made again the same day; the user: "make the visuals for mana look better overall"): a mana is a violet drop, cut like a jewel, with real light in it. Yours lie in a brass tray
  made like the table's edge, each in its own setting, with the count in a large stone at its head. The same stone in brass is the price on every card.
  - As your turn begins the stones fill with light from below, one after another, and the new one drops into its setting.
  - Hold a card and the stones it costs rise out of the tray, with light running from them to the card. Let go and they fly into its price, which breaks. What you don't use drains away.
  - A card you can't pay for is dark, with a dull stone. Hold it and the settings you're missing show in red. Your opponent's tray is there on their turn.
  - END TURN says which turn it is, and lights up when nothing is left to do.
- **The deck screen** shows how many cards you have at each price, and can sort by mana.
- **Fixed on the way:** a card in motion had its stones drawn anew at a huge size on every frame; the game stopped for up to a fifth of a second the first time a legendary card lit up;
  "Wait for your opponent" ran into the dots beside it; the first card's price was cut off on a phone.
- **Prices come from the lab**: 42,080 games between good players. 16 cards in 111 cost 1, then 26, 24, 16, 11, 9, and 9 cost 7. Your first deck costs 1 1 1 2 2 2 3 3 3 4 6 7. A special card costs a little less than it is worth, so winning one still makes your deck better.
- **Everyone in town has a new deck** with cheap and dear cards, and thinks a whole turn ahead. A thoughtful player wins 68 of 100 first games and 18 to 22 at the last four tables. The Dealer's last game has a stronger deck, and he picks a house rule that suits it.
- **The 14 weakest special cards have bigger numbers** (Bell Boy, Quarry Ox and others: the list is in plan 80).
- **Bell Boy** gives you 2 mana this turn. **The Magistrate** locks a pot for your opponent's next turn only.
- **The first game teaches it**: two new notes, for mana and for END TURN. How to Play is rewritten.
- **The Long Night** offers three cards at different prices, and keeps your picks in order of price.
- Checked: the game playing itself by dragging on a computer and a phone, the first game played through at both, every changed screen, all 236 sounds, all eight table tricks solved again, the campfire, the road event, the cup and saving inside the main game. 6,000 games came out the same by the game's code and by a plain, slow version of it. Not checked: a real phone or a real controller.
- Area 5's 15 cards are counted in the numbers here, but they aren't in the published game yet.
- What to look at: docs/open-verdicts.md.


<a id="three-pots-no-costs-2026-12-24"></a>
## Three Pots: no more deck costs, and harder opponents (2026-12-24)

The user: "slowly replacing your cards with better ones you get is nice too, no? ... maybe i dont want the costs at all anymore!" and "lets make the opponents harder too? better AI? better deck builds?"

- **No more costs.** A deck is any 12 different cards you own. The old costs, the limit and SORT BY COST are gone from every screen.
- 61 special cards had bigger numbers for a few hours. They went back the same night, when mana gave strong cards a price again. Only the 14 weakest are up now (see above). Nobody ever played with the bigger ones.
- **All eight opponents have new decks**, each with its old idea, and each stronger than the one before.
- **They think far more often** instead of playing the first thing that looks good. The later ones take up to two seconds a move (less at the fast speed).
- **The Long Night** offers three cards that are about as strong as each other.
- Fixed on the way: two of area 5's cards had texts that broke the wording rules.
- Checked: about 11,000 new test games for the numbers, about 270 games a round against the opponents in three rounds, every changed screen on a computer and a phone, the game playing itself
  by dragging at both sizes. Not checked: a real phone or a real controller.
- What to look at: docs/open-verdicts.md. The numbers and why: docs/plan/68-three-pots.md, last section.


<a id="three-pots-road-cards-2026-12-24"></a>
## Three Pots: twelve monsters in the Dealer's shop (2026-12-24)

The user: "lets add some cards to the shop! like shop only cards, can be some normal enemies?"

- **Twelve new cards**, only sold in his shop: Keg Runner, Eel-Netter, Thing on the Roof, Rod Bearer, Stilt Walker, Sword Planter, Ring Walker, Anchor Man, The Quiet,
  Barber, Cook and Bell Boy. Each does something no other card does, and lands in its own way, with sound.
- **Each goes on sale once you have met that monster** on the road. The shop's row on the menu says how many are new.
- **All cards are 60 embers now** instead of 100.
- **A bigger shelf**: two rows of cards, then pages with arrows.
- **Pictures are temporary.** One prompt sheet for all twelve is ready: sheet 11 in docs/look/cards/PROMPTS.md.
- Checked: every rule by itself, 41 games of random play, the same games by the lab's two ways, buying in the real town, cards you haven't met yet refused, mouse, touch,
  five screen sizes, every new sound. Not checked: a real phone or a real controller.
- What to look at: docs/open-verdicts.md. The cards and why: docs/plan/68-three-pots.md, last section.


<a id="three-pots-shop-2026-12-24"></a>
## Three Pots: the Dealer's shop (2026-12-24)

The user: "Build the shop", then "i guess card backs dont really make sense since you'll never see them?", so he sells chips in their place.

- **In town, at his table**, once you have beaten him at cards. He takes embers: four new cards at 100, three cloths at 60, three sets of chips at 40.
- **Four new cards**: Quarry Ox, Sawyers, Sackhead (he comes back to your hand the first time) and Lamplighter. Each lands and works in its own way.
- **Its own page and the phone**: the cards are ordinary prizes, and CLOTHS AND CHIPS on the menu lets you use every look for free.
- **Three sounds that were silent** on the card page now play: choosing a row, cards laid out on the table, and the Magistrate's lock.
- Checked: buying in the real town, a reload, a waiting run, too few embers, forged sales, mouse, touch, controller, three screen sizes, and the older card tests.
  Not checked: a real phone or a real controller.
- What to look at: docs/open-verdicts.md. How it is built: docs/plan/68-three-pots.md, last section.


<a id="area-4-built"></a>
## Area 4 built, areas 5 and 6 planned (night of 2026-12-24)

The user, going to sleep: "Area 4-6 ... I want Area 5 completely planned out, bosses, setpieces, epic moments, new events, new equipment, everything. If Area 4
isn't done, finish it. Don't wait for me for any decisions." Everything here was chosen by Claude. Verdict pending on all of it. Nothing pushed.

**How to get there**: from the Gate once area 3 is cleared, or straight in with `tools/playroad.html?act=10`, `11` or `12`.

- **Act 1, the dry sea** (rule: wet sand). Flatfoot, Lamp Crab, the Barnacle Man, Sand Ray, Thief Gull. Elites: the Figurehead, the Captain, the Heron. Boss: **the Pilot**
- **Act 2, the harbour town** (rule: kind offers with a catch). Porter, Laundress, Cook, Barber, Bell Boy. Elites: the Night Clerk, the Bath Attendant, the House Band. Boss: **the Host**
- **Act 3, the long pier** (rule: heave, the ropes pull once a round). Empty Boat, Seals, Oil Man, Line Walker, Ticket Man. Elites: the Signalman, the Stevedore, the Swimmer. Boss: **the Harbour Master**, and the giant behind him
- Every elite has a finisher. Every boss has a second half with its own song, and an ultimate
- **Secret bosses**: the Climber is now in act 1 and the Juggler in act 2, both at full strength. **The Tailor** is new, in act 3 (`tools/playroad.html?event=thread`): cuts pieces off your side of the screen and sews them on their coat; hit the coat to get them back
- **His sister** walks with you the whole area: in the scenes, at the fires, and once a fight you can have her take a turn with any of her seven moves (under More; js/sisterstep.js). If you lose, she carries Ash out (js/sistercarry.js)
- **Story**: 13 scenes (js/area4-story.js), 9 short talks at the fires (js/camp4.js), 17 events (js/area4-events.js), all viewable in `tools/area4story.html?id=...`
- **Gear** (js/area4-gear.js): 12 materials, 10 weapons, 3 armors, 3 charms, 2 Mythics. The Tailor gives **The Uncut Book**
- **Songs**: 20 (js/songs/area4.js). Nobody has heard them. Rendered and measured, they're as loud as the older ones; the piano's top octave ran past the end of its recordings and now drops down instead
- **Three Pots**: 13 new cards with stand-in pictures. The two sheets to draw are sheets 8 and 9 in docs/look/cards/PROMPTS.md
- **Pace**: measured in the simulator, elites were getting two or three turns in a hundred seconds, so most of their moves were never seen. They are quicker now and hit less hard for it (js/area4.js, PACE). At average skill they win about one fight in ten
- **Fixed on the way**, in every area: Kindle's line could be said again at the same second of the next fight, and stop the game if that fighter wasn't there (js/view.js, reset)
- **New tools**: tools/shorebal.js (balance for acts 10 to 12), tools/area4story.html, tools/threadfilm.html, tools/autorun-area4.js
- **The Red Ball at area 4's fires**: his sister is in the circle now, between Ash and Tess, and it's thrown to her like anyone else (js/redball.js, js/camp4.js)
- **Asleep, not down**: a fighter who took the Host's bed now says ASLEEP in blue on the party panel and in the swap list, and doesn't get the grey "is down" moment (js/ui2-fight.js, js/main.js, js/partyfall.js)
- **A second polish of every enemy** in the area, from films of every move: each elite and boss has hit shapes of its own instead of borrowed ones, whites are softer, and nobody's finisher leaves the picture. Bugs found on the way: the Captain's cannons went off when nothing was fired, Flatfoot's stripes could fill the screen, the Empty Boat's second oar could hit a neighbour, the seals all froze while one moved, and the Tailor's hole over Swap never showed
- **Held fighters stay put** (js/giveway.js): a fighter who can't move no longer hops aside when an enemy walks through them. The Barber's chair was left standing empty. The same goes for the Chain Warden's lock, Ash Burial, the Tailor's pin and the Lancer's spear.
- **The Line Walker is in view** (js/run.js, js/foes/linewalker.js): up on his rope, his face was behind the party's panels. He stands nearer now, his partner goes behind him, and the camera stays out.
- **The Tailor's other gifts** (js/nightcloaks.js): the first time you beat them, all five get a cloak with night sky sewn inside, and the stars stay still while the cloth moves. Change outfits at the Gate as before. You see all five wearing them as they're handed over. Come back and you can read their notebook: everyone's measurements, how many pieces they took in each fight, and your best time. Their needle is on a small shelf at the Gate
- **Area 5** (docs/plan/76, 77) is planned in full, with a first painting of all seven of its places (js/fields-opensea.js, -whaleback, -raft, -raftcanal, -lightrock, -towerstair, -lamproom; docs/look/fields/area5/) and drawings of its three act bosses, three secret bosses, nine elites and fifteen common enemies (tools/area5looks.html; docs/look/foes/area5/). The game doesn't load any of it yet. **Area 6** (docs/plan/78) is an outline


<a id="three-pots-in-the-game-2026-12-24"></a>
## Three Pots, in the game itself (2026-12-24)

The user: "can we connect this to the main game now". Verdict pending. How it is put together: the end of docs/plan/68-three-pots.md.

- **On the road** (js/scene-table.js): Play cards with him, a fourth choice at the Dealer's table. Losing costs nothing, and you can still fight him after. The first game teaches it
- **At campfires**: once you have beaten him, at cards or in the fight, he sits down at every fire. A quick game pays 10 gold and a best of 3 pays 30. One sitting at each fire, and you can still rest or train
- **In town**: his table is on the street by the Forge. The people who have come to town play there
- **Boss cards**: elites, optional bosses and bosses give their card the first time you beat them, right after the fight. The ones you had already beaten are handed over together, after your first win at cards
- **One save**: cards, decks and wins are kept in the save slot. What you had on the card page alone is not carried over
- **New**: js/cards.js, tools/threepots-host.js. The page on its own and the phone page play as before
- **Not built**: his shop, changing cards between the games of a best of 3, and playing a card with a controller


<a id="turn-start-2026-12-24"></a>
## Turn starts get their own moment, and new petals (2026-12-24)

The user: "i want the petal animation to look more elegant, like actual sakura petals flowing around them", and "any sort of start of turn effect should have that few seconds to do what its supposed to before the enemy acts/player acts". Verdict pending.

- **Turn starts** (js/engine.js, fightTurnFx): what a turn starts with plays by itself first, on both sides, then the menu opens or the enemy moves. Burn, poison, bleed, regen, doom, Burning Ground, Sticky Charge, Aftershock, the Gate Sword's petals, mending boons, Packed Lunch, Kindle, and spells or weapons that come back. About 1 second each, 2.3 for the Gate Sword. Poison, burn and bleed on the same one tick together. A turn with nothing at its start is as quick as before
- **Petals** (js/haru-gifts.js): real petal shapes with the nick in the tip, that turn over as they fall, behind and in front of the enemy. Waiting ones come down round them as if from a tree. The Gate Sword: a breeze winds them up round the enemy, one long thin cut, and they drift to the ground. Petal by Petal: one small thin cut each, then a long one
- **Juggler**: a burn that knocks the last thing out of the air as her turn starts now dazes her, like any other hit
- **Checked**: tools/turnfxcheck.js puts these on everybody in 541 fights and fails if anyone acts early. tools/turncheck.js takes 1/3, 2/3, 3/3 to run in parts


<a id="gate-sword-2026-12-24"></a>
## Lord Haru: what he gives (2026-12-24)

The user: "keep going, build his rewards next". js/haru-gifts.js, given out in js/uppergate.js. Verdict pending.

- **The Gate Sword**, for Ash, the first win: very long, thin and curved. His counters deal 40% more damage (60% at +5) and leave petals on the enemy; when its next turn starts they cut it for 30% of the counter (45% at +5). Anyone who beat him before it was made gets it on their next win. It was inside the bar across his gate, and he hands it over in the talk after
- **One of three boons each win**: Petal by Petal (each clean block leaves a petal on that enemy, up to 10; the next counter sets them all off, 12% of the counter each), Good Posture (after Brace, the next counter deals double), Long Afternoon (from a fighter's 5th turn, 5% more damage every turn, up to 40%)
- **Changed from the plan**: Long Afternoon counted rounds; the game has none anyone can see, so it counts each fighter's own turns
- **Copycat Counter fixed**: its second hit landed before the counter's own; now just after
- **Checked**: tools/harugiftcheck.js (every rule, and whole fights). Petal by Petal is worth about as much as Riposte. The auto-battle never chose Brace for Good Posture in the fights tested, so it does nothing there
- **Films**: docs/look/foes/blossom/17-the-gate-sword.gif, 18-petal-by-petal.gif, 19-reward-icons.png. `&gswear=1` and `&petals=8` on tools/film.html
- **Still to come**: his songs, the ten-block duel, the sign that counts days


<a id="please-knock-2026-12-23"></a>
## Lord Haru: how he's met (2026-12-23)

The user: "keep going, build his meeting next".

- **He's in the real game now**: road stops of area 3's first act, from the fourth row on. After he has been fought he has his own icon on the map (his hat) and a sure stop, like the other optional bosses
- **The scene** (js/scene-gate.js): a shut gate with no wall, and a man on a bench who says it's closed. Simon strolls round the end of it and knocks from the other side
- **Ask for a match**: the fight. Win or lose, the run goes on
- **Read him his letter**: Sophie reads out his mother's letter while he stands at the tree. Then he sharpens one weapon you pick: 12% more damage for the next 3 fights. Each fighter has their own talk with him, and there are three letters
- **Go round the gate**: free. He looks at the tree until they're gone
- **Met before**: different talk after a win, a loss, a letter or walking round
- **Flow (2026-12-24)**: the user: "yeah its fun and cute, just make sure it flows naturally. improve the flow". Every version of the talk rewritten where a line didn't come out of the one before (why open a gate you can walk round, where the letters came from, what he tells you on repeat visits, how he gets to the question), and answers come quicker
- **Still to come**: his songs (a shared boss song plays for now)

To check: does it flow now, is it too long (the first talk is about 100 seconds if nothing is pressed), is the 12% worth skipping the fight for. Play it: tools/playroad.html?event=haru (&past=won&won=1 and so on to meet him again). Films: docs/look/foes/blossom/13 to 16.

<a id="upper-gate-2026-12-23"></a>
## Lord Haru: the Upper Gate, and better visuals (2026-12-23)

The user: "keep going, build his place next", then "make visuals look better for this fight".

- **His place**: a shut red gate in front of the wound, broken stairs, raked gravel round his tree, a stuffed letterbox, a rake, a notice on the door
- **After "Bloom."**: the lanterns go out and the place turns to a clear moonlit night, with pink light from the tree and petals lying in drifts. It used to be one dark purple sheet over everything
- **Petals**: every wave, river and rope of petals has a light top and a dark underside, so it reads as one solid thing. Quicker to draw than before
- **Fixed**: his darkening was drawn over his own petals and made them dull
- **Check**: is anybody hard to see? Is the change of place at "Bloom." clear?


<a id="party-lines-2026-12-23"></a>
## The line under a move says when it's for everyone (2026-12-23)

The user: "put in his like flavor text for the attack that its gonna be for the whole party similar to how clair obscur does", "every attack the enemy does should have some flavor text", "i dont like the "whole party" indicator thing".

- **Gone**: the red WHOLE PARTY sign over the party, and the one big ring round all of them. The arrow and small ring on each fighter stay
- **Lines**: every move enemies use has one. Moves that always hit everyone now say so ("The Stormdancer turns the wind on all of you")
- Lord Haru's lines are shorter, with no counts in them
- `node tools/movecheck.js OUT --says` finds a move without a line, or one that hits everyone and doesn't say so
- **Check**: is it clear enough without the sign? Do too many lines sound the same?

<a id="counter-hit-2026-12-23"></a>
## Enemies react to a counter when it hits them (2026-12-23)

The user, on Lord Haru: "make sure the boss's hit animation is only played" when the counter hits him, "it looks early"; then "yeah of course please other enemies wait too!" Every enemy used to be thrown back on the block, about a third of a second (slowed down) before the counter reached it. Now it holds the end of its own attack, and the tip back starts with the counter's hit (`staggerOf` in js/view.js; Ash's, Sophie's, the party's and the rival's counters all use it).

- **Check**: block a whole attack cleanly against anything. Does the counter feel like it lands harder?
- An attack that is still moving (a roll, a swing on a rope) carries on until the hit. The Doorman still gets his own door in the face first

<a id="climber-room-2026-12-23"></a>
## The Climber's meeting, songs and rewards: Room for Two (2026-12-23)

The user: "yeah go build their meeting, song and rewards". The Climber is finished. The meeting is in js/scene-room.js and js/fields-seafloor.js, the road event in js/roomfortwo.js, the boons and the strap in js/climber-gifts.js, the card pick and the trade in js/climber-cards.js, the songs in js/songs/boss-climber.js. Reload with Ctrl+F5.

- **Play it**: tools/playroad.html?event=climber
- **Where**: area 3's first act, on an event stop from the fourth row on, once all five have joined. About a 60% chance each run until area 4 exists. After you have fought them once they have their own stop on the map
- **The meeting**: a tent beside a wrecked boat on the dry sea floor, with soup on. The number painted on the boat is how many runs they've done, 412 the first time and one more for each of yours. They ask for yours, and Ash gives the real number from your save
- **Three choices**: fight them; share the soup (everyone heals 20% of max HP, and they mark the ? stops ahead on your map with what's really there); or walk on. If you walk on they pack up the camp in four seconds and are waiting at the next place, where you can still fight them
- **They remember**: what they say next time depends on whether you won, lost, ate or walked past, and on the last card you gave them
- **Songs**: "One More Time" for the fight, in seven beats to the bar, with First Light whistled over it. "Nothing to Carry" from when the pack comes off, faster and with the whole orchestra
- **First win**: the Spare Strap, for good. One fighter can wear two charms (its own tab on the gear screen). Also 1 Heartstone, then 2 for each win after that
- **One of three boons each win**: Climbers' Rule (after an elite or a boss, give up one boon and pick one of three in its place), Packed Lunch (on each fighter's third turn, heal 15% of max HP and gain 2 Focus), Travel Light (start a fight with 3 items or fewer and everyone gets 12% more Speed)
- **You pick a card for them** after each win. It stays on their pack for good, up to ten, so each fight is harder than the last
- **If you lose**, they borrow one of your boons for the next fight. You keep yours
- **How hard on the road**: 66% health and 72% strength, because area 3 comes earlier than the level 23 they're made for. 16 fights each at level 18: 7 won at 70% timing, 13 at 80%. With three cards on their pack, 7 at 80%. With ten, 3 at 80% and 12 at 90%
- Closing the game on the reward screens is safe: nothing is lost or given twice
- **Checks**: tools/climbgiftcheck.js for the boons, the strap and the cards. Films: tools/roomfilm.html?part=meet, fight, soup, walk, second, fight2, pass2 or cards
- **To check**: does the scene work? Is the soup worth taking over the fight? Is two charms on one fighter too strong? Do the two songs fit?


<a id="spar1-2026-12-23"></a>
## The first spar with Ash's sister (2026-12-23)

The user: "yeah start on the first spar". A practice fight on its own page, tools/spar.html. She isn't in the game yet. Rules in js/foes/sister-spar-moves.js, the look in js/foes/sister-spar.js.

- **There's one fire, and you take turns with it.** She pulls it out of Ash's sword. Block the last hit of her move CLEAN and it jumps to you for two turns: 30% more damage, and your hits set her on Burn
- **Without it she's violet and quick**, and only goes for whoever has it. If a hit gets through on them, she has it back
- **Ash's sword goes dark** while somebody else has the fire, and his fire skills throw ash
- **Three moves with the fire** (Three Cuts and One More, Elbow, Off the Roof) and a short version of each without it
- Her own way in, laugh, kneel and ending
- At 60% timing: full party 48 of 60 won, about 2 min 50 s. Ash alone 53 of 60, about 1 min 15 s
- **To check**: is taking the fire fun? Is two turns right? Can you always tell who has it?


<a id="climber-ult-2026-12-23"></a>
## The Climber's ultimate: The Short Way Up (2026-12-23)

The user: "yeah go build their ultimate". Rules in js/foes/climber2-ult-moves.js, the places in js/foes/climber2-ult-place.js, the body, camera and effects in js/foes/climber2-ult.js. Reload with Ctrl+F5.

- **They stamp a hole in the ground and everyone falls past the whole game**, down to the first road. Then they run back up through it with you: the cliff road, the burning steppe, the storm ridge, the last stair, the hanging hills, and back here. The green fire throws everyone up to the next place. No cuts
- **Six hits, one for each place**: a kicked rock, a slide at the shins, blown over by the wind and landing pack first, boots off a chain rail, a drop from upside down, and one big cut. The music stops for the last run
- **The first five go to anyone. The last goes to whoever has blocked the most CLEAN**
- **All six CLEAN**: the party's counter, then they fall over their own feet. They take 50% more damage until their next turn
- **Their ring** sits beside their name, like yours, with a boot in it. It fills when they're hurt, and when you don't block CLEAN or dodge. Breaking them empties part of it. Once with the pack, once without. Without it everything comes a bit sooner
- **Anyone knocked out** comes along on the bit of road they were lying on
- **The whole fight is a little gentler**: 172 strength (was 190) and 52000 health (was 50000). 60 fights each at 60, 70, 80 and 95% timing. Full party: 5, 17, 42 and 60 wins. Ash alone: 3, 16, 45 and 60
- What an enemy says goes above it if it has something tall on its back (`sayTall`, js/main.js)
- **To check**: can you follow who is next while everything moves? Is 15 seconds too long the second time? Is the wait before the last cut fair?
- **Not built yet**: their meeting, song and rewards. The films use the glass lake as the place you fight them, because the dry sea floor isn't drawn


<a id="follow-ups-2026-12-23"></a>
## Follow-ups, and Tess from the bench (2026-12-23)

Plan 73. The user: "Yes to all please". Reload with Ctrl+F5.

- **15 follow-up boons**: one for each fighter and ten that make follow-ups better. They have their own colour, tag and heading, and a glossary page. The ten only show up once someone has a follow-up
- **Tess shoots from the bench**: Cover Fire and Open Shot, on her own STR and CRIT. She leaps in from the edge of the stage and back out
- **The party's signs**: fire on everyone with Keep Warm, a leaf round each ally while Tess is ready to shoot, a gold light over whoever Celestia sang to
- **Cut In** goes from one broken enemy to the next
- **Spiral Weave** has its own ending with all five Echoes, one of each element
- **Set It Off** gets bigger with more Burn
- **A follow-up that wins the fight** stops the picture on whoever landed it
- **Ash's level 10 upgrade** Follow Up is now Quick Start
- **Later the same day**, after a run built on Tess's critical hits from the bench: Open Shot is offered within the first four picks while she is there (it came at fight 11 on average, and in 2 runs of 5 never), and her follow-ups count for her own Open Target, as Celestia's beam does for Follow the Light
- **Keep Warm's fire** is on the whole team now: everyone's outline burns, wisps come off their backs, and it burns down when Ash spends his Heat. Numbers in plan 73, section 10
- **Tess's own CRIT** makes her jump in now. After an ally's attack with no critical hit, the chance that she shoots is the same as her CRIT. Built for CRIT, she shoots about twice as often. Her arrow is a little weaker (100% of her STR, not 120%). Numbers in plan 73, section 11
- **To check**: with Tess built for CRIT on the bench, does she jump in often enough now? Is she too strong?
- **Keep Warm starts Ash with 4 embers of Heat**, so the fire comes up in short fights too. With Banked Fire he starts full. Numbers in plan 73, section 12
- **To check**: is the fire there too often now?
- **To check**: does the fire on the team look good, or is it too much in a long boss fight?
- **To check**: do follow-ups feel like a team, or do they get in the way? Is Tess on the bench worth building for? Is the stop at the end too long?


<a id="climber-2026-12-23"></a>
## The Climber: the first half of the fight (2026-12-23)

The user: "yeah thats great, continue building". The second secret boss of plan 72, look B, the Kid. Rules in js/foes/climber-moves.js, body in js/foes/climber.js, effects in js/foes/climber-fx.js.

- **They play by your rules**: they have Focus, up to 8, shown under their name. Clean blocks and dodges give them none
- **The pack blocks**: two attacks a turn go into it for half damage. An attack with every press clean goes round it
- **Everyone sinks**: landing with the pack on, or taking a heavy clean hit, puts them a step deeper. At three they're stuck and lose a turn. Your fighters can sink too, and get out by running at them
- **Six moves**: Walk-In, Strap, Shoulder Check, Leapfrog, Carry Me, Tea Break. Three rhythms for each attack
- **The pack has weight**: it swings behind them, and everything tied to it swings too
- **Walk-In redone the same day**, after "is that first attack gif for climber supposed to look derpy". It wasn't, mostly. They took nine tiny steps to cross the stage, stood on Ash's toes, turned by flipping the picture over, and wobbled for a second between hits. Now: three bounds in, a stop out of reach, a low lunge, right round with the pack passing in front, a second lunge. The long wait is a low skid with the pick held back. The third hit is a turn in the air. Same timing as before
- **All their moves**: a proper run with both feet off the ground, and a face that no longer passes through "surprised" on its way to another one
- **Not built yet**: their items, the cards you pick for them, the pack coming off, the ultimate, the meeting, the song and the rewards. Difficulty isn't final
- **The second half, the same day** ("okay good, keep building", which also approved the new Walk-In). Rules in js/foes/climber2-moves.js, drawing in js/foes/climber2-fx.js:
  - **Items.** They dig in the pack, and the item is in their hand until their next turn: Bottle Bomb (off their head and at you, burns) or Drink Up (heals). A heavy hit makes them drop it.
  - **You pick their cards.** At 66% and 33% health they stop, sit down and wait. You get three of twelve and pick one; it's theirs for the fight and shows on the pack or on them. Keys 1 to 3, arrows, mouse; auto-battle picks too. The cards sit left of the party's health so you can see it while you choose.
  - **The pack comes off** after the second card. It cracks the ground and stands there as a second target: heavy hits knock cards off it, and at no health it falls over and they lose all of them until they stand it up. From then on they move after every turn of yours.
  - **Fast moves:** Light Feet (a kick, a cut going past, a heel or a slide, at whoever just moved), Round the Houses (a lap of the party, five cuts, a stop before the last) and Over and Under (up the pack and down on one of you, while the pack slides into another).
  - **The feather:** the first time they'd fall, they get back up. When they lose for good, the pack lands on their back and the hand carries both off.
- **Found by playing it out:** a good player never let them earn the Focus for their two best running moves, so the second half was Light Feet twelve times. Light Feet now gives them 1 Focus, as Walk-In does. Long Straps' second hit could land on the wrong fighter; it needed `spread`.
- **Found by looking with three fighters:** in Carry Me and Leapfrog the camera went up so far that Ash and Simon were off the bottom while being landed on. It now stops where everyone's still in shot.
- **Found by losing in the real game:** the DEFEATED screen threw an error on every lost fight, against anyone, because its ticking sound got its values in the wrong order (js/howclose.js, from the polish pass). Fixed. It also counted the Climber's pack as a second enemy left standing; `thing: true` on a kit keeps it out of that count.
- **Play it**: tools/playroad.html?fight=climber&lv=23&act=6
- **To check**: is the pack fun to fight around? Do you see why an attack went into it? Does Tea Break feel like an opening?


<a id="juggler-tonight-only-2026-12-23"></a>
## The Juggler: Tonight Only (2026-12-23)

The rest of her: how you meet her, her songs and what she gives.

- **The meeting**: a stage in a square at night, with nobody watching. Sit down and watch (the fight), ask for a lesson (no fight), or walk past. She remembers what you did last time
- **The lesson**: she throws, you catch, one press each. Three on the ground end it. It pays 1 gold a catch, up to 40
- **Her songs**: Tonight Only, The Second Half, Everything at Once
- **Rewards**: one of three boons each time (Good Catch, Keep It Up, Hands Full). The first win also gives the Long Throw, a bow for Tess, and the Red Ball
- **The Red Ball**: a game at any campfire. One press as it reaches each of you, faster and faster. 50 in a row gives a boon, once a run
- **Where**: area 3's last act, in 6 of 10 runs, weaker than she'll be in area 4
- **Play it**: tools/playroad.html?event=juggler
- **Not built**: the coins the audience throws
- **To check**: is she funny and a little sad, or only one of them? Is the lesson too easy? Is the Red Ball worth stopping for?


<a id="follow-ups-2026-12-23"></a>
## Follow-ups, and finishers with 6 Marks (2026-12-23)

The user: "cut in could have a cool animation of simon heading over to hit the broken enemy, granting a free perfect mark maybe", "i'd love if tess cover fire could protect allies but also do follow up hits", "sixth mark should enhance/make the animations cooler if casting at 6 perfect marks". Rules in js/engine.js (FOLLOW), animations in js/followfx.js and js/sixfx.js.

- **Cut In** (Simon, level 30): he leaps over the broken enemy, drops through it and springs home. It adds 1 golden Mark. If that Mark fills the set, his mask comes off. Three enemies broken at once means three leaps
- **Cover Fire** (Tess, level 30): after an ally attacks a Studied enemy, she shoots it too, with one of three shots. Studied enemies deal half damage to allies below half HP, with no limit per fight, and her arrow hits the attacker just before the blow
- **Follow-ups never fill the stagger bar**, use no turn and need no keys
- **Finishers with 6 Marks** (Sixth Mark): any mix makes a six-pointed star of gold and purple. All 6 golden: six golden copies of Simon cut through first, then the whole star bursts. Coup, Rend, Expose and Last Curtain
- **Sophie's second side** is now called Support
- **Auto-battle** uses Study more when Tess has Cover Fire
- **Balance** (auto-battle, 180 hard fights each, enemies made tougher for level 30): Cover Fire deals 10% of the party's damage, and fights are 6% shorter. Cut In is level with Shared Target
- **Plan**: docs/plan/73-follow-ups.md, a boon section for follow-ups. Not built
- **To check**: do the follow-ups feel good at full speed, or do they slow the fight? Is the golden finisher too long?


<a id="level-upgrades-25-30-2026-12-23"></a>
## Upgrades for levels 25 and 30 (2026-12-23)

The user: "keep going with building". The last 20 of the 60, so every fighter now picks 1 of 2 at 5, 10, 15, 20, 25 and 30. All are in js/upgrades.js. The plan is docs/plan/70-upgrades-every-5-levels.md.

- **Changed from the plan**:
  - Set It Off deals double the Burn's damage. The same damage would have been no gain, since the Burn was going to deal it anyway
  - Can't Look Away makes every enemy Vulnerable for 1 turn. The old one needed Blind, which only Too Bright gives her
  - Cover Fire helps an ally below half HP, once for each ally per fight. "The ally with the least HP" was hard to follow
  - Keep Warm went from 10% to 15%, Free Echo from 1 Echo to 2, Shared Target from 4% to 3% per Mark
  - Mask Off says "uses up Marks", as the skills do
- **The turn order bar** shows Wind for All's Haste before you pick a target. On My Way can't be shown early, since it depends on a hit that hasn't happened
- **Small icons** in fights: a target (Open Target) and a lantern (Follow the Light) on an enemy, and a blue Echo (Pass It On) by a fighter's name. Each is in the glossary
- **Pages**: the Upgrades page in town has six rows, and the fighter's page on a run fits six pictures
- **Balance** (auto-battle on eight hard fights, 20 tries each): all six picks win 16 to 26 points more often than none with Ash, Sophie and Simon, and 6 to 11 more with Ash, Tess and Celestia. Those fights are made for levels 10 to 13. At level 25 those fights are won every time, but the road and secret bosses made for levels 14 to 19 are still hard
- **Tried by auto-battle at levels 9 to 30** (the user: "ill let you try them and tell me how they are"):
  - Wind for All isn't too strong, even with Tailwind used all the time
  - Spread the Marks hardly ever did anything. Groups fell before Simon had Marks to spend, and a boss alone has nobody to spread to
  - Sore Spot rarely did either. It used to delay an enemy hit on a weak spot. 13 of 43 kinds of enemy are weak to Frost Lance or Storm Lattice, and none of the road bosses. In 31 of 72 hits its name came up but the enemy couldn't be delayed any further
  - Last Block, Mask Off and Cover Fire come up about once every 2 to 5 fights. Keep Warm needs somebody who blocks well
- **Both reworked the same day** (the user: "yeah"):
  - Spread the Marks: when Simon's attack puts Marks on an enemy, every other enemy gets 1 Mark too. It fires about once a group fight now. It was close to never. It still does nothing against a boss alone
  - Sore Spot: if no key is missed, Sophie's spells also fill 10% of the enemy's stagger bar, or 20% on a weakness. Bosses get broken about twice as often with it (0.63 to 1.29 times a fight), and the fights take as long as before
  - The right side's six picks win 96% of eight hard fights, and won 92% before (112 tries each). With weaker play it is 78% and 79%


<a id="juggler-ultimate-2026-12-23"></a>
## The Juggler: a new ultimate (2026-12-23)

The user, on the five new moves: "yeah thats great, now give her that ultimate move she deserves".

- **Everything at Once is new from start to finish.** She used to sway on the spot while things dropped. Now the stage goes dark and a tent of lamps lights up. She throws everything into the air and jumps up through it, kicking it at you. She runs back through the party and juggles all of you, then throws you down one by one. Then she swings across on a trapeze, lets everything go so it lands at once, and drops onto the trunk in the middle of you
- **Your answer**: everyone who caught something throws it back together at the end
- **Blocking**: each kick and each landing is one press. The last hit is one press for the whole party
- **If you catch everything**, there are still at least four things for the finale, out of the trunk
- **Marks**: each kick marks who it's for, nobody is marked while you're all up in the ring, and WHOLE PARTY shows for the last hit
- **Difficulty is the same as before** (40 fights each, level 25): a full party wins 1, 25 and 39 at 60%, 80% and 95% timing, Ash alone 0, 30 and 40
- **With reduced motion on**, the camera holds still and nothing slows down
- **Verdict**: "yeah thats great, continue building" (2026-12-23)


<a id="juggler-moves-2026-12-23"></a>
## The Juggler: five more moves, and the rope put right (2026-12-23)

The user: "keep building more fun moves and is she supposed to stand on the rope she spawns". She is.

- **The rope**: she stands on it all through the second half now, in films as well as in the game. It bends under her feet, hums when she lands, and is left up while she's away from it. She hops back up onto it
- **Fixed, the big one**: her hits landed on the wrong fighter. After the first hit of an attack, the rest went to that same fighter whoever they were thrown at, about half of them at a full party. Every other enemy was checked too (8700 hits): only hers did it
- **Five new moves**: Nobody in Here (the trunk creeps up on bare feet), Keep It Going (every block sends the ball back), Hold This (keep the plate up and it's yours), Mind Your Heads (across the party on your heads), High Bounce (off the rope and out of sight). Timings in docs/plan/72-the-far-secret-bosses.md, 3.4
- **Also fixed**: an object thrown at somebody who then goes down bends over to the one it hits. What Ash catches is held behind him, not in front of his face
- **She**: the game says she and her for the Juggler
- **Harder to wear down**: 46000 health to 52000, so more of her moves get seen
- **Tools**: tools/film.html takes `&jghalf=1` (start on the rope). tools/jugglercheck.js checks that each hit lands on the one it was thrown at
- **Verdict**: "yeah thats great"


<a id="juggler-2026-12-23"></a>
## The Juggler, the first of the three secret bosses for area 4 (2026-12-23)

The user, after the plans and the looks: "go build more". Look B for each was taken from that. The plan is docs/plan/72-the-far-secret-bosses.md, section 3. Not in a run yet.

- **The rule**: everything they throw stays in the air, and what's in the air is the next attack. Eight objects, each with its own fall. Block one clean and that fighter catches it, then throws it back on their turn. An empty sky breaks them
- **Eight moves**, then the second half at 60%, lights out at 25%, and Everything at Once at 40% and 15%. In Volunteer, one of your party goes round in the air with the rest and still takes turns from up there
- **Under their health**: a row of small pictures of what comes next, in order. Point at one for how it falls
- **Their own** entrance, fall, sounds and hit shapes. The chairs fill as you block clean
- **Fixed on the way**: their status pictures broke the fight's interface in the real game, though not in the films, because main.js loads after the enemies. tools/aimcheck.html had been broken for every enemy (scripts missing from it)
- **Tools**: tools/jugglercheck.js plays the rule out; tools/playroad.html takes `?fight=` for an enemy with no scene on the road yet, with `&hp=` and `&auto=1`
- **To check**: is catching fun, do the eight objects read, is it hard enough, does the dark work? Only the standard boss song plays for now


<a id="level-upgrades-2026-12-23"></a>
## Upgrades at levels 5, 10, 15 and 20, and the level cap is 30 (2026-12-23)

The user, on building levels 5 to 20 with a cap of 30: "yeah go". All 40 are in js/upgrades.js. The plan is docs/plan/70-upgrades-every-5-levels.md.

- **Picking**: after the wheel and any new skill, two cards come up. One is yours in every run. It starts working in the next fight
- **In town**: the Gate, Party, Upgrades. Changing is free there, and can't be done during a run. Anyone who missed picks gets them there, and the street, the Gate and their face show it
- **Where they show**: the skill's card in a fight and on the Skills page, the fighter's page during a run (point at a picture), their name over their head as they fire (the first 3 times in a run), two lessons and a Glossary page
- **Words that changed from the plan**: Hot Wheel and Kind Water need no missed press. Follow Up is the next other skill. Wide Weave adds half damage to every other enemy (was 60% to each). Crater is a quarter on a boss. Over Here! says that a few special attacks ignore it (in the test, about 9 attacks in 10 went to Ash)
- **Second Mask and Not Done Yet** hold until that attack is over, so its next hit can't waste them
- **The Tusker** leaves its mark for Over Here!
- **Balance** (Ash, Sophie and Simon, computer players that hit half their presses, 12 fights a row): with the upgrades a party has by then, wins moved by -2 to +3 points. With all four at once on 16 harder fights: +4 to +13. No enemy was changed
- **Fixed, Brace**: the picture stopped for a moment each time someone Braced (the camera looked for a target it doesn't have, since 2026-12-21)
- **To check by playing**: do both cards ever feel worth picking, and is any upgrade one you never notice
- **Next**: levels 25 and 30
<a id="nobody-update-2026-12-23"></a>
## The ??? update: a last ultimate, a rally that pays, and his own marks (2026-12-23)

The user: "can we actually a ??? update and make him even cooler/enhancing his effects etc. or whatever you think he needs". **Verdict 2026-12-23:** "yeah they all look good".

- **The Whole Road, nobody hidden (2026-12-23, asked for by the user).** What goes by in front of everybody stays below their feet now: pews in the Abbey, dry grass on the Steppe, low ice on the Mere, ferns in the hollow. Before, a whole pillar crossed Ash as the third sword hit him. On the ice ??? cuts Simon from beside him and then slips past behind him, on all three cuts; he used to skate across in front. The knee in the mist no longer covers the one it hits. The times of the blows and their damage are the same.
- **The Last Cut, form 4** (js/foes/nobody4e-moves.js, nobody4-last.js): once, at a tenth of his health, after The Whole Road. Three swords into one, five cuts, a wait with his back to you, and the place breaks. Each cut blocked clean takes a tenth off the last hit. Stop all of it and it can finish him
- **He always gets that far**: a floor under his health until each of the two has begun. Everybody striking back at the end of the road used to kill him there
- **The rally** (nobody4f-moves.js, nobody4-heat.js): every second catch, everybody strikes back; the sixth breaks his guard. The swords round him speed up and more join in
- **Forms 1 to 3** (nobody-hits.js): his kicks, throws and drops leave black glass. Knock Knock's door comes in, the book loses pages, and his eye opens behind you on the last hit, wider in each form
- **Form 3's cut** slides the place apart. It never had: it copied an empty layer
- **Difficulty**: form 4 hits a third harder (NOB_HARD). 40 fights each at level 16: at 60% clean he is never beaten for good, at 80% 42% of the time, at 95% 90%. In another 10 to 12% he gets bored and leaves, which counts as a win
- **Checked**: tools/check.js exit 0, every move of his in movecheck (none broke) and hitsync, each form played on the real screen, him beaten by the last hit of The Last Cut
- **To check**: the new sounds, which nobody has heard. The Whole Road's pillar still passes over Ash for a moment, and ??? hides Simon for about a second there


<a id="polish-pass-2026-12-23"></a>
## The polish pass: the whole game checked and fixed (2026-12-22 and 23)

The user: "do a comprehensive check across many of the systems in the game ... find issues with it, find weak points with it, and continuously just fix them ... mostly the thing i want the most is fun and dopamine/satisfaction". Done on its own branch, `polish-pass`, so each part can be kept or dropped. The whole list, commit by commit, is docs/polish-pass-2026-12-23.md.

- **Harder where it was asked for**: "optional bosses should be very hard and act bosses decently". Late elites last long enough to show their best moves
- **Worth using**: ultimates, pair moves, weak skills, weak boons and weak gear all measured in fights and raised. Seventeen new pieces of gear
- **More to feel**: the last hit of a fight, a fighter going down, an ultimate being ready, clean presses in a row, big finds, forging, boons, a new act, a beaten boss
- **Enemy attacks**: every move filmed. Fixed: hits that missed, hid someone, were off screen, burnt out in light or came from nothing. Ash steps out of an enemy's way
- **Fixed**: two boss fights that could stop dead, silent and blank things, words that covered each other, wrong numbers on cards
- **Verdict 2026-12-23:** "yeah they all look good commit and push it all"
- **What to check**: the list at the top of that file, the changes to how the game plays


<a id="area4-plan-2026-12-23"></a>
## Area 4 planned, and three secret bosses for it (2026-12-23)

The user: "develop a plan to make 3 new, all new, secret bosses ... if area 4 isnt planned yet, do that first! IN DEPTH!" Plans and drawings only. Nothing in the game changed.

- **Area 4** (docs/plan/71-area-4.md): the other side of the wound, act by act, with its enemies, bosses, scenes, ending and what has to be built. Four decisions are the user's
- **Three secret bosses** (docs/plan/72-the-far-secret-bosses.md): the Climber, the Juggler and the Tailor, with every move, their timing, second halves, ultimates, how you meet them and what they give
- **Nine looks** to pick from (docs/look/foes/area4/), made with `python tools/mkfar.py`
- **Next**: a look for each, then the Juggler's plain test with shapes and no body


<a id="level-stats-2026-12-22"></a>
## Level-ups: only stats they use, every wheel pick worth it, and "SCALES WITH" on moves (2026-12-22)

The user, on a list of five changes: "true ok remove magic from non magic users and remove str from non str users (some may use both so keep) so maybe you can add a 'scales with ___ stat'". The look of the screen and the wheel are the same.

- **Unused stats are gone** (LV_OFF in js/levels.js): MAG for Simon, STR for Sophie and Celestia. They don't rise, can't be picked and aren't shown on the level-up, gear, forge or run screens. Their growth went to HP and DEF. Ash and Tess keep both. A charm with a stat the fighter can't use says so. MAG or STR a save already gained there did nothing before and does nothing now
- **SCALES WITH STR / MAG / STR + MAG** at the top right of every move card, on the Skills screen and on a new skill. It is worked out from the move itself (scaleStat). A move no stat changes has no label
- **The wheel**: each number counts 3 for DEF and RES (was 1), and 2 for CRIT (was 1) with 4 CRIT DMG on top. In bot fights against four bosses, picking DEF went from about 66% won to about 79%, and CRIT from about 57% to about 64% and as fast as the main stat (12 to 14 fights each, so a rough guide). RES only helps against magic
- **It says what each stat does** at the bottom while you pick, and it starts on the stat they hit with
- **GOOD, GREAT, PERFECT** go by points gained against what that fighter usually gains, not by how many stats rose. GOOD is about 1 level in 3 (was 2 in 3), GREAT about 1 in 6, PERFECT 1 to 4 in 100 and needs every stat up. The plain one says "3 STATS UP", not "+3 STATS"
- The level lessons and Glossary match, with a new Glossary page, Stats
- **Next**: docs/plan/70-upgrades-every-5-levels.md, waiting for the user


<a id="no-speed-word-2026-12-22"></a>
## No speed word on the fight cards (2026-12-22)

The user: "i dont think we need heavy speed etc." SWIFT / QUICK / NORMAL / HEAVY / CRUSHING SPEED is gone from the move cards and from the hover note on a move. The turn bar still shows where the next turn lands. A card with nothing else to say on that line starts at its description. The speed lesson and its Glossary page told players to look at bars beside each move, which the current menu never draws: both now point at the turn order. Nothing about how speed works changed.


<a id="party-text-2026-12-22"></a>
## Everyone's moves and the pair moves written the same way as Simon's (2026-12-22)

The user, on Simon's: "yeah do everyone else and the pair moves the same way". Ash, Sophie, Tess (her lore moves too), Celestia and the ten pair moves. Words only.

- **White line**: damage, target and number of hits, or who is healed or helped. **Gold line**: the effects, with the real numbers (Protect 33%, Vulnerable 30%, Revive 25% HP, Steady +8%, Resonance +6%)
- **The damage words** go by STR and MAG scaling times the fighter's own stats, at level 1: light under 40, medium 40 to 80, heavy 80 to 160, massive over 160. Simon's Last Curtain counts the Marks it adds itself
- How to press is left to the prompts in the fight, except for ultimates and pair moves
- **Corrected**: Lullaby said the enemy in front falls asleep when no note is missed. It is the target
- Every move except the pair moves and Ash's four in js/plus/hero2.js was played in a test fight, and its effects matched its words. Those were checked against their data only


<a id="simon-text-2026-12-22"></a>
## Simon's moves written like other games' abilities (2026-12-22)

The user: "i wish they sounded like other game ability descriptions to get the point across". Simon first, as the pattern for the rest. No number, timing or name changed.

- **White line**: "Deals [light / medium / heavy / massive] damage to [one enemy / every enemy] in N hits." What each word means is in the section above
- **Gold line**: what it does with Marks, with the real numbers ("+35% damage for each")
- It says now that a Mark takes a **clean** hit, which his text left out
- **Fixed**: Rend and Expose had lost their orange SPENDS MARKS label. It was read from the words of the gold line, and the ability text pass earlier the same day moved those words. markRole now goes by what the move does (reap, rend, expose)
- The Skills screen shows BUILDS MARKS or SPENDS MARKS beside the move's name, in place of a sentence on its own line


<a id="ability-text-2026-12-22"></a>
## Ability text says what the ability does (2026-12-22)

The user: "i dont want vague/cryptic sounding abilities". About 70 skills, ultimates, lore moves and pair moves had a first line that described how the move looks ("The fallen stand again"). Words only: no number, timing, rule or name changed.

- **The order for every ability**: what it does, then how to press it, then (the gold line) the extras. An effect's name comes with its meaning where there is room ("Vulnerable: it takes more damage")
- Expose now says its target can't dodge for 2 turns. It always did that, and the text never said so
- **Ash's sister**: her seven moves have a line for the plate under the move's name (js/foetells.js). She isn't in the game yet, so they only show once she is
- The Magistrate's The Law says "He makes a rule for this round"

To check: the pair moves' cards in a fight, the longest ones.


<a id="menu-text-2026-12-22"></a>
## Menu, item and ability text made plainer (2026-12-22)

The user: "menu and item text needs a check for readability and stuff!! please all items and aiblities no weird text". Items, gear, moves, boons, the glossary, enemy notes, menu lines and event choices. Words only: no number, timing or rule changed.

- **One word for one thing.** A well-timed block is a clean block (the screen says CLEAN), never a perfect block or guard. PERFECT is only Simon's gold zone and level-ups. The bar is the stagger bar and a full one makes the enemy Broken (not break bar, guard or dazed). Ward, not shield. Weakened, not Weak. Effects, not statuses. Enemy, not foe
- **Heat is counted in embers**, as the bar shows it (5 embers, each worth 2 points in the code). Banked Fire said 2 Heat for what shows as 1 ember
- **"Half as hard again"** and "half as much damage again" read as half damage. They now say 50% harder and 50% more
- **Pair moves** described as a list of keys (Rime Spiral had ten) are sentences now
- **Glossary**: the Stranger's swords, the Bell Wardens, the Stag's crown, Study, Bonds and the bonus wheel are reworded
- When a broken enemy loses its turn, the pop-up says LOST TURN (it said DAZED)

To check: how the pair moves read in their menu, and whether "Fill his stagger bar" is clear in the enemy notes.


<a id="enemy-boost-2026-12-22"></a>
## Bigger effects for bosses, elites and regular enemies (2026-12-22)

The user, after the party's: "keep going". The same idea on the other side: each enemy move has one big shape at its hit, behind whoever is hit. 401 moves of the enemies in all three areas. No hit time, press, damage number or camera changed.

- **Regular enemies and elites** (js/foeboost.js) share a set of shapes, in each enemy's own colours: rakes, horns, a burst of splinters, thrown water, slabs torn out of that field's own floor, ice, fire, lightning, smoke, wind, a net of chain, turns of rope, a string of beads, feathered wings, skin wings.
- **Bosses and road bosses** (js/foeboost-boss.js) have their own: the Shell Beast's shell whorl, the Forge-Bearer's snowflake, Sable's clock face, the Ink Master's seal and brush circle, Six-Shot's cylinder with a chamber spent for each shot, the Outrider's horseshoe, the Magistrate's wax seal, the Dealer's cards and dice, the Giant's palm print, the Black Sun's eclipse, the Storm Drummer's drum mark.
- **Some shapes last the whole move** and each blow adds to them: the snowflake grows, the clock cracks, the cylinder turns.
- **Blocks:** a good block shows a smaller shape, a perfect one a smaller one still, turned back at the enemy. A block just in time folds the shape away.
- **Quieter:** the gold star and the ring on the floor that many enemies added to every blow are gone next to a shape. The white cross and the red body when hurt stay as they were.
- **The Rival:** his rising first cut (Golden Wheel, Starfall Waltz, Twin Suns) goes through the fighter now; it stopped short in front of them. His left-hand trail, crossed beams and the light under his pillar come to points; they were plain yellow bars.
- **The streak behind a swing in area 3** (js/foes/clb-body.js) thins out along its path. It was three flat blocks of colour with a square end.
- **Left as they were**, because their own effects are already strong: the Moon Reaper, the Shrouded Man, most of the Thunder Knight's, the Cloud Eel's and Nobody's moves. The Stranger and the sister are being worked on elsewhere.
- **Toned down** (the user, the same day: "i think some big ones like the shell beast big shell vfx could be toned down"). The Shell Beast's shell is about a third smaller, open between its ridges so the fight shows through, and gone sooner. The other shapes that covered the fight came down to the size of the party's own finishers, about half as much on screen as before: the Storm Drummer's mark (only the ring and commas now), Six-Shot's cylinder, the wax seals, Sable's clock, the giant palm, the eclipse, the snowflake, wings, feathers and the storm dancer's fan. Hit times the same.
- **Speed:** the shapes are painted into a block of pixels and laid down in one go (EnPaint), 2 to 10 times quicker than pixel by pixel. Lightning and fire are drawn straight, being partly see-through.
- **Checked:** all 433 moves (the Rival's too) played open or blocked against the old look, hit times the same; two moves of every shape with reduced motion and with late blocks; press cues and key timing. tools/movecheck.js now names any move that breaks part-way (BROKE).
- **To see the old ones:** add ?boost=old to the address.

<a id="party-boost-2026-12-22"></a>
## Bigger effects for the party, and One Cut's new ending (2026-12-22)

The user: "make animations/vfx updated like that" (like the Rival's and Sophie's, #rival-and-sophie-boost-2026-12-22). Approved the same day from before and after films: "wow they look amazing". No hit, press, damage number or camera of a party move changed.

- **One shape for each hit** (js/boost.js), behind whoever is hit. The white flash that every party hit shared is gone from these moves; it hid everything else. A clean press draws the full shape, a good one a smaller one, a miss nothing.
  - **Ash:** a crest of fire, a phoenix, a sun breaking open, a brand, a cone of flame, a ring of embers, a crown of fire.
  - **Simon:** panes of violet ice, his mask, a figure eight, a glass rose, crescent moons, a mirror, a torn seam, a broken guard, a spiral, a bow.
  - **Tess:** curling leaves, thorns, a whirl of wind, a heart of leaves, two tusks, a hawk, a star of arrows, grass and spears out of the floor.
  - **Celestia:** a bell, a lotus on whoever she heals, wings, a crown, stars, a ring of candles round the fallen, a moon over each sleeper, a stained-glass window. The white pole of light over every clean song is gone from these.
- **Left as they were:** Heartfire and Cinder Wheel only lost the white flash. Last Curtain, Wingbeat, Falling Star, Daybreak, Tess's lore moves, Sophie and the pair moves are untouched.
- **One Cut, won clean** (js/foes/rival3-onecut.js, from One-Cut-Finale-Plan.txt): in close as the Rival settles, a gold light along Ash's blade, one frame of black ink on ivory, then a brushstroke that tears the storm open round the moon. The rain hangs and the music stops. Ash lowers his sword, it clicks, and the moon slides apart. The Rival goes down on one knee in a puddle with the cut moon in it. The fight ends 1.8 s later than it did. The guard, the draw, the loss and the damage are the same.
- **Fixed:** the Rival and Ash turned round to face the other way for a second after a won One Cut.
- **Reduced motion:** no ink frame, no fast camera (one slow step back instead), no slow clock; the moon opens and parts gently.
- **To see the old ones:** add ?boost=old to the address.
- tools/movecheck.js: --after (pictures round a hit), --hit, --q, One Cut filmed in its own round, Vigil with someone down.
- **To check:** One Cut's new sounds, which nobody has heard.

<a id="dialogue-flow-2026-12-22"></a>
## Conversations rewritten to flow (2026-12-22)

The user: "i had an issue with convos not feeling like they flow well", then "Do a full rewrite fix". Verdict pending. Why: docs/dialogue-check-ffx.md.

- **What was wrong.** Most lines were the same medium length, everyone took a turn in a circle, and few people just reacted.
- **Rewritten:** the road events in both areas, the road bosses' talk (Clear Night, Lights Out, the Fence, the Toll, a little of the Flats and Two Nights), the lantern man, the frozen bearer, the mine, the crossroads, the first three camps, the nest, the night before the dragon and the Abbey.
- **Left alone:** bond talks, the campfire supper, the rival at the fire, the last duel and the ending, the Painter, Nobody, the court, the card table.
- **Story:** Sophie's "It's not finished!" is back at the camp before the nest, so the later line about it makes sense. At the Abbey, Sophie knows the lantern man, and he lets them go instead of saying he was beaten.
- **Read again for sense.** Seven lines fixed where a word the next line needed had been cut or never fitted: Clear Night (the stars Ash is counting), the sword in the ground, the burial, the ash camp, the buried caravan, the camp after the mine, the candle door. Also one word in js/painter.js ("Almost?").
- **Then area 3, the town, the last duel and the lantern man's last scenes.** Eight lines changed. The lantern man: "the wound" is named twice where it wasn't clear what was being left open or let through, his no-healer line at half health no longer repeats the scene before the fight, and Ash's sister says "carried". The rival: he no longer says he went up twice just before Ash says "you told us you went up once", and his tied and losing scores now lead into "You're literally on the floor." The town: the scholar came to town, not down from the mountain.
- **To check:** the Abbey before and after the fight, the camp after the mine, a few road events in each area.

<a id="rival-and-sophie-boost-2026-12-22"></a>
## Bigger effects for the Rival, Sophie and every sword cut (2026-12-22)

Made by the user with Codex, 2026-12-21 and 22. The timing of every hit and press is unchanged.

- **Sword cuts** (js/fx.js, drawSlashWake): a broken inner arc follows the blade, and chips leave the edge along the swing.
- **Sophie** (js/magefx.js): a seal of her element round each rune she gets right, and one big shape at the hit: an ice bloom, linked lightning, water petals, golden plates, wings of wind. The user: "these look nicer".
- **The Rival's attacks** (js/foes/rival.js, rival2-fx.js, rival3-fx.js): a fan of blades on Starfall Waltz, a wheel of blades on the Golden Wheel, a turning star on Heaven's Applause, a crown on Sundown, splinters off his dashes and landings.
- **The clash:** both fighters lean into the locked swords and give ground.
- **One Cut, won:** a longer pass, a cut right across the screen, a held moment under a red moon, then the scene splits along the cut. The user: "looking better yes more epic please".

<a id="animation-check-2026-12-22"></a>
## Every animation looked at (2026-12-22)

The user: "do a check to make sure all animations look and do what theyre supposed to do". Verdict pending.

- **How it was checked.** tools/movecheck.js plays every move in a real fight, takes pictures as it goes, and notes errors, missing poses, numbers that aren't numbers, moves where nothing moves, and hits on someone who is off the screen. `--life --who=KIND` does the same for an enemy's way in, idle, hurt, broken and beaten. tools/movecheck-report.js lists what it found. Every sheet of pictures was looked at too.
- **Hits that missed on the picture:** the Skiff Man's hook now reaches whoever it catches (its tip was also cut off), and his kick lands on them in the boat, not where they had stood. The Cold Blades' wings come down to them. The Bearer's Silt Lunge has the sword in them when it hits. The Titheman's pan stays on them a moment.
- **The White Stag's Rut Charge** does what it says: it picks them up on its antlers, carries them and throws them over its back. A block keeps them on their feet.
- **The Thunder Ram** had no entrance and no fall. It gallops in, brakes and slams its horns alight; beaten, it tries one more charge and its front legs go.
- **Water, ash and song redrawn:** the Skiff Man's, the Diver's and the Sweeper's water, the Ash Mother's wave, the Cantor's notes. They were flat shapes. The one being hit is drawn in front of them now.
- **Camera:** a fighter high up or far off stays sharp. The Ember Smith's and the Tall Warden's close shots keep the ones they hit on the screen. The camera stays in until the last enemy is down.
- **Fields:** the Tide Court's floor and Sunfall's sky no longer burn to white.
- **Small ones:** the Sweeper's heap could crash the picture with more than 5 HP; twelve moves had a broken number in a pose.

<a id="three-pots-raise-2026-12-23"></a>
## Three Pots: Raise, and a new look for everything round the cards (2026-12-23)

The user: "build raise first", then "afterwards, make visuals look better"

- **Play it**: tools/threepots.html
- **Raise**: once a game you can drag your x2 chip onto a pot where you both have a card. Your opponent folds it and you get the chips as they are, or stays in and the chips double. After that, nobody can fold that pot
- **Not on a full pot**: once both sides are full, it is too late to raise it. (The user: "what about like we have 3 cards both sides on it and i use 2x?", then "Yes, stop them")
- It is not a turn, so you still play a card after it. They can raise you too: FOLD or STAY IN (keys F and S)
- At the Gatekeeper's table nobody can fold, so a raise doubles the chips at once. There is no Raise in your first game with the Dealer or in the tricks
- **A place behind every screen**, made from the card art, far out of focus, with lights drifting in it. Each person in town has their own
- **A real table**: wood, brass corners, cloth with a sewn ring for each pot, and a different cloth at each person's table. The Dealer's is still green
- **Panels and buttons** have light on them and clean edges, and the rows in the menus show card art
- **Bigger pots have bigger piles of chips**
- **Fixed**: the Charm-maker's rule said "Leafs". It says "Leaves" now
- **The Smith and the Scholar** play on instinct a little more often. With Raise they had become harder to beat, and now they are about as hard as before
- **Tested**: a raise by hand at 1280x720, 390x844 and 844x390, at the Gatekeeper's, on a sealed pot, in the cup and the long night. Random games, random drags and random clicks. 6,000 games by the rules check. Every screen draws faster than before
- Verdict pending


<a id="three-pots-decks-2026-12-23"></a>
## Three Pots: confirm a built deck, Remove All, and empty decks (2026-12-23)

The user: "when doing 'build for me' it should be, click and see, and then press bottom right confirm button instead of clicking and automatically choosing", "decks should have a 'remove all' button too so players can start fresh, deck 2 and 3 should be empty to boot"

- **Play it**: tools/threepots.html, YOUR DECK
- **Build for me**: a click shows a plan's deck, CONFIRM at the bottom right takes it. Pointing at a row only lights it up, so the pick can't change on the way to the button. Up, down and Enter work the same way
- **Remove All** takes every card out of the deck you are looking at. The button then says UNDO until you put a card in. A full deck can also be had back later from BUILD FOR ME, as MY LAST DECK
- **Decks 2 and 3 start empty.** In an old save, one that was still an exact copy of another deck is emptied once. A deck you changed is left alone
- **You can leave with a deck half made** (before, DONE refused, and an empty deck 2 would have kept you there). It is kept, and you play with a finished one. With none finished, picking someone to play sends you back to the deck
- **Tested**: real clicks at 1280x720, 390x844 and 844x390, seven kinds of old save, random clicks and whole games
- Verdict pending


<a id="three-pots-words-and-drag-2026-12-23"></a>
## Three Pots: every card reworded, and cards are only dragged (2026-12-23)

The user: "i want is for the game to like say instead of "their" i want it to be like "your opponent's" etc", "do an extensive study on hearthstone and marvel snap card effects to make sure these cards are consistent too", "i also want movement and placing of the cards to be hover ONLY hover drag only / no select and then select the pot, causes too much confusion", "if a card isnt actively being hovered it shouldnt be selected or shown on the side either".

- **Play it**: tools/threepots.html
- **Every card reworded**: all 66 card lines, the four suits, the house rules, the puzzles, the messages, the history and the end screen now say "your opponent". What a card does is the same
- **One way to say each thing**: highest and lowest instead of strongest and weakest, "this" for the card itself, the condition before the effect. The rules, the numbers from 8,039 real cards and every line before and after are in docs/card-wording.md. tools/cardwords.js checks them
- **Cards are only dragged**: a card lifts as you press on it. A click picks nothing and tells you to drag. Pots can't be clicked. The arrow keys and 1, 2, 3 no longer play cards; S, H, R, M, Up, Down and Esc still work
- **The side shows a card only while you point at it** or drag it. The card your opponent just played no longer pops up there; the line at the left still has it
- **A hint shows the move** with a pale copy of the card sliding to its pot, and picks nothing up
- **Right-click a card** to see its whole picture. That was the ART tag, which needed a chosen card. On a phone the tag is still in the deck screen
- **Fixed on the way**: a lost pot is red on the end screen, as it is on the table
- **Tested**: whole games played by dragging at three sizes with random clicks in between (no click ever played a card), 66 random games, 6,000 games by the rules check
- **On your phone**: https://ceddikers.github.io/three-pots/ has all of this too
- **The suit notes under a card** say just Blade, Cup, Leaf or Stone, not "every Blade" (the user: "i dont think it needs 'every ____'")
- **Fixed: a special card's number, name and words faded in and out** (the user: "the outline freaks out on the menu"). The glow in the crest's eyes multiplied the transparency and divided it back. In browsers that round that number, the result can be a hair over 1, which is refused, and the rest of the card stayed faded. tools/cardcrest.js now puts the old value back. With the rounding copied in a test, 5,842 of 8,600 frames were faded before and none after, on all 43 special cards
- Verdict pending


<a id="three-pots-boss-cards-2026-12-23"></a>
## Three Pots: seven boss cards, harder opponents, and drawn art (2026-12-23)

The user: "can we make sure nothing looks tacky, including art and animation, or 'beta' but all polished and release worthy", "can we get these cards made too, and if the rival doesnt have a name, id love to have his name reveal be on his card, which is Steven lol", "but the rival should never have his name on anything he says except that card", "I want the other player's decks to include these special cards too not just basic cards, and some should be actually hard to fight etc", "can we make the art look like actual anime artwork somehow?" Reload with Ctrl+F5.

- **Play it**: tools/threepots.html
- **Seven new cards**, each with its own landing and sound: Moon Reaper, Storm Drummer, Outrider, Magistrate, Climber, Juggler and the Rival. Their costs come from test games like every other card's
- **Steven**: you win the Rival's card with your first Ember Cup. It lands as THE RIVAL, fire hits the name plate, and it says STEVEN. His name is nowhere else, and he is in nobody's deck
- **Everyone in town now plays special cards**, from 5 in the Dealer's deck to 11 in the Magistrate's. The Sparring Master and the Charm-maker are marked HARD, the Magistrate and the Dealer's second game VERY HARD
- **The Magistrate's card** locks the other player out of a pot for 2 turns. An iron frame round the pot counts them down
- **Drawn art**: the Rival, Sable and the Stranger have real anime pictures now, cut from the user's own earlier art. The other 65 still have the pictures drawn by code. Six ready prompts for all of them are in docs/look/cards/PROMPTS.md
- **SVG art, a try**: the user then said "no i wanted you to [try] doing the art but like SVG? and make them look nice". The Moon Reaper, One Who Fell and Fogfang are drawn as SVG in a flat anime style (tools/cardsvg). Verdict pending; the other 62 wait for it
- **Five styles to pick from**: the user asked for "5 options to choose from to pick a style". The Moon Reaper is drawn five ways (tools/cardsvg/s1_hoyo.py to s5_poster.py): 1 Hoyo, 2 inked like Demon Slayer, 3 dark and glowing, 4 90s TV anime, 5 Persona-style poster. Picture: docs/look/cards/five-styles.png. None of the five is in the game yet; the pick is pending.
- **The five redrawn on a studied face**: the user asked to "study how to draw an anime style face", compare, learn and redraw. The old faces were measured against official art: the eyes were half as far apart as they should be and a third too tall, the nose was twice too far off centre, and the hair was too narrow, with bangs all one size. New head in tools/cardsvg/head.py, the Moon Reaper in reaper2.py, the five styles in v1_hoyo.py to v5_poster.py. Pictures: docs/look/cards/five-styles-2.png and faces-before-after.png.
- **Back to prompts**: the user then said "lets just do the prompts lol", so they make the card pictures themselves. docs/look/cards/PROMPTS.md is rewritten: six sheets for all 68 cards, the main characters first, in clean modern anime art, with five other looks to paste in. The old paintings are given only as rough drafts, and the finished sheet 1 is attached to the rest so that they match. tools/card-art.py now finds the lines between pictures by itself, uses the newest picture of a card, and says which ones are small.
- **Sheet 1 is in the game**: the user's twelve anime pictures (Moon Reaper, the rival, Sable, Stranger, Climber, Juggler, One Who Fell, Ink Master, Saint, the Old Hand, Six-Shot, Storm Drummer). Two small cards show another part of their picture so that the number doesn't cover the face (SMALL in tools/card-art.py).
- **Looks**: softer brushes in the big effects, new frames and light round special cards, a cup that catches fire when you win it, more room in the menus. "Beta" is gone from the page
- **Fixed**: Table Tricks crashed on opening a puzzle (only since the lock was added, never on GitHub)
- **To check**: do the hard opponents feel hard but fair? Does the Steven reveal land? Is the drawn art the look you want for every card?
- **More of the art on every card**: the user asked "is there any way we can see more of the art on the cards?" The black text box is gone. The picture now runs to the bottom of the big card, and the words lie on smoked glass that it shows through. The name bar sits lower, the suit is a mark on it, the cost hangs on the bottom edge, and the RARE and LEGENDARY tags are gone (the dragon or the gem on the frame already says it). Click the big card (it has an ART tag) to see the whole picture with no words. Small cards have a smaller number, further into the corner
- **Sheet 2 is in the game**: Duskwing, Ash Jackal, Ash Walker, Mire Stalker, Cold Blades, Cinder Picker, Lantern Moth, Gleaner, White Stag, Millstone Man, Brazier Bearer and Lamp-tail. Seven of them show a wider part of the picture on the small card, so that nothing important is cut off
- **The Rival's hair**: the user asked "is the rival off? his hair color". It was: the card had it bright red, because the prompt said red-gold. It is golden orange now, matched to his portrait in the game. Only the hair was recoloured; the sheet itself is untouched and the new picture is docs/look/cards/xRival.png
- **The prompts for sheets 3 to 6 rewritten from the game's own sprites**: after the Rival's hair, every remaining card was checked against its character. The old card paintings had drifted (the Sleeper is a giant hare, not a wolf; the Hunter is a wyvern, not a hawk-woman; the Sweeper is an old woman), and the prompts with them. All 44 are written again, and the pictures to attach now show the real sprites. Sheet 7 is optional: Cold Blades, Lamp-tail, Gleaner and Brazier Bearer again, closer to the game
- **Sheet 7 is in the game**: the user made Cold Blades (a bird of swords), Lamp-tail (a teal serpent with its light on its tail), Gleaner and Brazier Bearer again, and they look like the game's now. The first try came out bolder than sheets 1 and 2, so the prompts now ask for soft thin lines and go with sheet 2 attached, and the user made these four once more that way: the second try is the one in the game
- **Sheet 3 is in the game**: Storm Kite, Tusker, Fogfang, Ember Whelp, Ember Drake, Thunder Ram, Coal Toad, Cinder Beetle, Road Ogre, Sparring Golem, Rockjaw and Cairn. Drawn from the real sprites, and the same soft style as sheet 1.
- **Sheets 4, 5 and 6 are in the game, so every card has drawn art now**: all 68. Each of the 32 was checked against its character's sprite and all of them match. 19 show another part of their picture on the small card, so that no face or hand is cut off or under the number. Picture: docs/look/cards/sheets-4-5-6-in-game.png
- Verdict pending


<a id="three-pots-ending-2026-12-23"></a>
## Three Pots: a new ending, an easier deck screen, and options (2026-12-23)

The user, asked what else to polish: "yes build the new ending and fix the small faults / 2. nah / 3. nah / 4. yes / 5. yes make it more easy to understand/sort / 6 yes". Verdict pending. The beta only (tools/threepots.html).

- **The count ends on the pot that decides it.** Before, pots were always counted left to right, and in about half of all duels the last one couldn't change anything. Now the closest call comes last, after a short wait.
- **The cards that win a pot strike,** and the others are knocked back. The Gleaner throws its own extra chip, so you can see where the +1 comes from. Click during the count to speed it up.
- **The card you win comes down large,** with its own effect, and PUT IT IN MY DECK takes you straight to the swap. Its picture no longer moves over the words.
- **After a first win the main button is the next person.** The screen also says when something opens: the Ember Cup and the Long Night after the Dealer, and the Dealer's second game.
- **Your deck is easier to sort and read.** Sort by suit, cost, number, special cards or new. Bars show how many cards you have at each cost. New cards are marked until you read them.
- **A full deck asks which card comes out.** Cards that make enough room stay bright and the others go dark.
- **Three decks to switch between.** A new one starts as a copy. The list of people to play has a button to your deck.
- **Options:** sound, music, how fast the others play, and the keys (or what to do with a finger). From the title, or from RULES in a duel.
- **Fixed on phones:** the hot line under a chosen row ran through its words, a scroll bar cut through YOUR CARDS in the tricks, and some screens said "point" or "click" where you tap. The Long Night now says COST like everywhere else.

<a id="three-pots-plain-2026-12-23"></a>
## Three Pots: small moves for the plain cards (2026-12-23)

The user: "yeah those are great, can we add some like smaller/less grand animations to the base cards too just so everything feels like it does something". Verdict pending. The beta only (tools/threepots.html).

- **All 24 plain cards now do something you can see.** Each lands with a small touch of its suit, then makes one small move for its effect: Duskwing swoops and claws, Ash Jackal bites, the Tusker charges, the Coal Toad splashes, the Road Ogre puts stakes along the pot, Rockjaw chews its chip.
- **Smaller than the special cards on purpose:** shorter, quieter, drawn close to the card, with no big landing.
- **Lantern Moth's light stays on the table.** It waits in the place where your next card will go, so you can see where the +2 is. The next card takes it.
- **A Leaf that moves** leaves a short trail of wind.
- **Pointed at or carried,** a plain card gives off a few specks of its suit.
- **The opponent's plain cards** do it too. A face-down card shows nothing.
- **Fixed on the way:** a pot that lost a chip to a Leaf showed the lower number before the chip had left.
- **Reduced motion:** with that setting on, only Lantern Moth's light shows, and it stands still.
- **No rule, number or cost changed.**
- **Details:** docs/plan/68-three-pots.md, last section.

<a id="three-pots-legends-2026-12-23"></a>
## Three Pots: legendary cards, two-suit cards and special attacks (2026-12-23)

The user: "id love if special cards had their own special play animation and hovering/holding animation like hearthstone legendaries do (maybe we can reclassify cards as legendary etc) maybe we can even add some cross class cards like blade leaf? i think we have a leaf that behaves like a blade too, those would be super special cards". Verdict pending. The beta only (tools/threepots.html).

- **Three kinds of special card:** 15 are rare, 15 are legendary, and 6 have two suits. Each kind has its own frame and its own mark on the small card. The better the kind, the harder it is to win.
- **Six cards with two suits:** Drake (Blade and Leaf), Two As One (Blade and Cup), Thunder Knight (Blade and Stone), Skiff Man (Cup and Leaf), Two Who Stayed (Cup and Stone), Nobody (Leaf and Stone). Each does what both suits do, and has its own rule too.
- **Pointed at or held, all 36 come alive.** The picture moves inside its frame, and something happens round the card: Drake burns in two colours, the Hunter opens its wings. The same on the large card, on the deck screen and when you win one.
- **Played, each one lands in its own way.** At first a legendary or two-suit card also had a big name band before it landed. The user: "i dont think they need the cut in, just the animation on placing". The band is gone, and the landing stays.
- **Each one does its effect with its own move.** The user: "make them have a special animation when they do their effect too, like if they are blade, have them do a special attack animation over to it". Blades go over to the card they cut and strike it: Drake claws it, the Scaled Lancer charges through it, Sable steps out of a tear beside it, Six-Shot fires six shots. The others send something, take something or freeze: the Glutton bites its meal, the Dealer throws cards. The opponent's cards do it too.
- **Numbers change as each hit lands,** one by one.
- **A card that is eaten or sent back to a hand** keeps its place in the row until you see it go.
- **Costs from testing:** 18,000 more games. Two As One went from 3 to 6, Two Who Stayed from 4 to 7, Thunder Knight from 4 to 5 and Skiff Man from 3 to 4. Drake and Nobody stay at 5.
- **The Charm-Maker** holds two of the new cards and had become harder, so they now slip a little more often. They are as hard as before.
- **Reduced motion:** with that setting on, none of this moves.
- **Details:** docs/plan/68-three-pots.md, last section.

<a id="three-pots-freeze-2026-12-23"></a>
## Three Pots: no more freeze as the first duel opens (2026-12-23)

The user: "fix". The beta only (tools/threepots.html).

- **What it was:** the first time a browser meets a new kind of drawing, it stops to get ready for it, then remembers it. The table, its studs and the card backs were new, so the screen froze for about 0.7 seconds as you sat down. On a phone, the special cards' borders were also slow to make, and one could stop the duel for about a second.
- **The fix:** the page shows the browser those kinds of drawing before its first frame. The card pictures are now made in tiny slices, so none of them can hold up the screen.
- **Measured:** the worst pause in a first duel went from about 700 thousandths of a second to about 60, on a wide screen and on a phone's shape. Not tried on a real phone.
- **Nothing looks different.**
- **Details:** docs/plan/68-three-pots.md, last section.

<a id="three-pots-song-2026-12-23"></a>
## Three Pots: the song turns into a fight (2026-12-23)

The user: "i like the song but i want, when choosing to start a fight, the song to turn into a more dramatic, battle-esque version of itself that flows seamlessly in and out based on if you're in a duel or not". Verdict pending. The beta only (tools/threepots.html).

- **High Stakes:** the table's song as a battle, with the same tune, half as fast again, for the whole orchestra.
- **In and out on the beat:** one bar speeds up into it when you sit down to a duel, and one bar slows back down when the count is done. It never stops or starts over.
- **The Dealer's second game** keeps All In, joined on the same way.
- **Louder cards, quieter music:** the song had been far louder here than in the main game.
- **The main game:** js/score.js can now turn one song into another. No song there uses it yet, so nothing sounds different.
- **Details:** docs/plan/68-three-pots.md, last section.

<a id="three-pots-feel-2026-12-23"></a>
## Three Pots: loose cards and better feel (2026-12-23)

The user: "i dont want it to lock in place, but just let me drop it on the slots and it can move itself over to it if i were to drop in the middle of a pot, can you do that? give the game good feel. overall." Verdict pending. The beta only (tools/threepots.html).

- **A held card stays loose.** Drop it anywhere in a pot and it flies to its place by itself.
- **It lands, then things happen:** the thump, each cut and gain, the chips, the totals, one after another.
- **Everything moves with weight:** the hand, the pots, folded cards, thrown chips, the buttons, and the count at the end.
- **Sounds:** cards, chips and standing had been silent on this page. They have sounds now.
- **Details:** docs/plan/68-three-pots.md, last section.

<a id="three-pots-drag-2026-12-22"></a>
## Three Pots: drag a card to see what it will do (2026-12-22)

The user: "i want cards to be able to be dragged to their spots if possible and ONLY when a card is dragged to its location, it should show how it'd change on the field. currently clicking a card and seeing all 3 fields change is a bit confusing." Verdict pending. The beta only (tools/threepots.html).

- **Drag a card onto a pot to play it.** Clicking a card, then a pot, still works.
- **Choosing a card changes no numbers.** Hold it over a pot and only then the change shows: on each card it would touch, and in the totals (3 ▸ 6).
- **Other pots stay still** unless the card really reaches them.
- **Let go elsewhere** and it glides back to your hand.
- **FOLD hides while a card is chosen,** because on a phone it caught taps meant for the pot.
- **Details:** docs/plan/68-three-pots.md, last section.

<a id="three-pots-line-2026-12-22"></a>
## Three Pots: what happened, in pictures (2026-12-22)

The user: "instead of showing text to show what happened, can we instead take hearthstone's approach and make it like show the cards in a vertical line and then show what the card did to itself and others when hovered over?" Verdict pending. The beta only (tools/threepots.html).

- **A line of cards down the left,** newest on top, instead of the WHAT HAPPENED text. Ember is yours, green is theirs.
- **Point at one to see that move:** the card, what it did to itself, and each card it changed, with the cut or gain on its face and the old and new number under it. Tap it on a phone, or use the up and down keys.
- **Folds and stands** are thin tags on the same line. Their face-down cards show only a back.
- **Details:** docs/plan/68-three-pots.md, last section.

<a id="three-pots-house-2026-12-22"></a>
## Three Pots: house rules, and the Dealer's second game (2026-12-22)

The user: "yes build the house rules, then the dealer's second game". Verdict pending. The beta only (tools/threepots.html).

- **House rules.** Each table in town has one rule of its own, for both of you: a rich middle pot, no folding, folded cards that come back stronger, four cards a side, every card can move, a lucky suit, a face-down middle pot. Your first game with the Dealer and the Ember Cup keep the plain rules.
- **You always know the rule:** in the list, on a banner before the first card, beside the match and on the RULES page.
- **Tested for fairness.** With thoughtful players, no kind of deck wins fewer than 41 or more than 59 in 100 at any table.
- **The Dealer, for real.** Beat all seven and he wants to play you again. He picks a new rule each game, brings every card you won in town, thinks twice as far ahead as the Magistrate, and has his own song.
- **What you win:** All In, a new card ("When it moves: doubles the chips there."), and the back of his cards.
- **The ladder:** a thoughtful player wins 86 in 100 in the first game, 36 against the Magistrate and about 29 against the Dealer for real.
- **Small:** your hand is dealt face down and turned over. Four cards in a row fit on a phone.
- **Details:** docs/plan/68-three-pots.md, last section.

<a id="three-pots-minds-2026-12-22"></a>
## Three Pots: opponents who think ahead (2026-12-22)

The user, asked whether the later opponents should be smarter: "Smarter, think moves ahead and react". Verdict pending. The beta only (tools/threepots.html).

- **They think ahead.** For every move they play the game on in their head, up to 600 times: their move, your answers, their answers to those (tools/threepots-brain.js).
- **They react.** They guess your hand from what you show, remember the cards you took back when you folded, and remember the cards you brought last time. They never look at your real hand (tested).
- **Each one is harder than the last**, from the Dealer's easy first game to the Magistrate. A thoughtful player used to win 85 to 97 in 100 against everyone. Now it is 91 for the first game and 40 against the Magistrate.
- **They keep their habits.** The Gatekeeper never folds, the Smith folds early, the Sparring Master keeps the Leaves moving.
- **Time:** an easy choice takes them 0.7 seconds, a close one up to 1.5, and the table never stops moving.
- **HINT** thinks ahead the same way.
- **Details:** docs/plan/68-three-pots.md, last section.

<a id="three-pots-lab-2026-12-22"></a>
## Three Pots: the lab, and measured costs (2026-12-22)

The user: "I want you to develop a system and engine to help determine what a card should cost after tons of testing. The cards shouldn't have arbitrary costs associated with them but rather costs that truly are determined by their effectiveness and make sense so deck building is a cohesive experience". Verdict pending. The beta only (tools/threepots.html).

- **The lab** (tools/threepots-lab.js) plays the game with a player that beats the game's own brain 9 times in 10, and works out from 120,000 games what each card is worth, alone and with every other card.
- **Every cost is measured.** Right when the best deck with a card is as good as the best deck without it. Costs run from 1 to 6. The lab writes them (tools/threepots-costs.js); nobody types them in.
- **Tested on 14,400 new games:** a deck's cost explains 80 to 90% of how strong it is (it was 37 to 44%). The best deck there is wins about 64 in 100 against ordinary decks of the same cost (it was 74; perfectly fair costs would give about 60, because some cards go together).
- **Limits:** 42 at the start, 2 more for each person beaten, 56 at the end.
- **Stars and BUILD FOR ME** use the same measurements.
- **A red tag** shows the cost on every small card wherever a deck is being built.
- **The Long Night** no longer offers a card you already picked, and always leaves enough to finish the deck.
- **Details, and how to run it after a card changes:** docs/plan/68-three-pots.md, last section.


<a id="three-pots-decks-2026-12-22"></a>
## Three Pots: decks that hang together (2026-12-22)

The user: "maybe add more plain cards and a way to increase deck limit? idk it feels like deck building is a bit disjointed." Verdict pending. The beta only (tools/threepots.html).

- **Eight new plain cards,** two a suit, that pay you for keeping to a plan: Cold Blades, Cinder Picker, Lamp-tail, Brazier Bearer, Thunder Ram, Coal Toad, Cairn, Hollow Mail.
- **The deck limit goes up** by 2 the first time you beat each person in town: 40 to 54.
- **The deck screen** stars the cards that work with the one you are reading, and BUILD FOR ME makes a deck round one of five plans.
- **Measured:** a deck of one suit used to win no more than the starter deck. Now all four win about 60 in 100 with plain cards alone, and the starter 46.
- **Fixed:** a Long Night draft could break when only two cards were left to offer.
- **Details:** docs/plan/68-three-pots.md, last section.


<a id="three-pots-screens-2026-12-22"></a>
## Three Pots: every card repainted, every effect read again, and new screens (2026-12-22)

The user: "make sure the effects make sense", "some cards that arent focused on a face are a bit blurry", "can we do a full ui rehaul too to make it easy to understand, responsive, etc". Verdict pending. The beta only (tools/threepots.html); nothing in the game itself changed.

- **Cards:** the last 34 specials are painted as close-ups. Pictures are files now (tools/cardpics/); run tools/bake-cards.js after changing a painting.
- **Effects:** seven card rules and one puzzle were put right, and every line is written the same plain way.
- **Screens:** fit any window, computer or phone, upright or sideways. One line always says what to do, and a chosen card shows what each pot would become. Click, tap, drag or keys.
- **Details, balance numbers and what was checked:** docs/plan/68-three-pots.md, the last two sections.


<a id="master-talk-2026-12-22"></a>
## The talk with the sparring master, after the truth (2026-12-22)

The user: "yeah do that", to writing and building the talk the truth scene leads to. Verdict pending. Films: docs/look/foes/area3act3/36 to 39.

- **The scene** (js/truth-home.js, `area3Home`). The fire that left the wound comes down in the Yard, where the master is standing. He counts them as they come out of it, and the voice in the sword adds one more. His practice sword slides out of his hand. Ash asks how long he has known; his ears go red. Celestia sends the others indoors.
- **What the player learns:** she was his best student and he told her she was ready; her sword came back alone, stuck in the Yard and lit; he gave it to Ash because Ash was going up anyway. This is what he nearly said at the Gate before area 3. She doesn't know yet what she wants. More comes back to her every time they go up, so she asks to be taken back up: the reason to return to area 3.
- **When it plays:** once a save, straight after the truth. A save that has seen the truth but not this gets it the next time he is beaten. Ash is home already, so the ball of fire in the street doesn't fall again on that one return (js/homefall.js is unchanged).
- **It follows the party:** the count, who holds on to Ash, who is sent in. "Thirty-one times, so far" is the player's own number of falls.
- **One line changed in the truth scene:** the party has heard the sword speak at the nest, so it is now "That's the voice we heard in the storm!" instead of "Did your sword just talk?". Saves that never heard it keep the old line.
- **Checked:** played through index.html three ways (first time, truth already seen, both already seen) with no errors; every party's lines and poses in code; on film with everyone, with Simon and Celestia, and alone.
- **Not built:** the three talks at the top, and what area 3's last fight is once the truth is known (plan 52 section 7; needs the user's yes).

<a id="stranger-end-2026-12-22"></a>
## The Stranger's second fight finished: its last moves, songs, and the truth (2026-12-22)

The user: "finish this fight and make it epic". Verdict pending. Films: docs/look/foes/area3act3/30 to 35.

- **He was never in the game before this.** js/area3.js loads before his files, so his fight was dropped from area 3's act 3 and the act used the Giant's Hands again. js/foes/stranger3-moves.js now puts it in itself.
- **Three moves** (js/foes/stranger3-stand-moves.js, stranger3-stand-fx.js): Her Song, Wrong Again (Celestia sings the last note right with one clean press, and every sword falls), The Thin Sword (a free turn at a quarter), and His Own Sword at 1 health (six cuts from both sides, then one from high over Ash). He stops only if somebody is still standing after it.
- **Two scenes** (js/stranger3-story.js). Before the fight he asks for the wound to be left open and shows the swords; it is shorter on a repeat, and friendly once the truth is known. After the first win he says what the embers are, Ash starts to pull the wound shut, and his sister shouts from the sword. Viewer: tools/bridgeway.html?id=swords, swordsagain, swordsafter, truth.
- **Three songs** (js/songs/boss-stranger2.js) that change at the half and when she sings it back, and one for the truth. Nobody has listened to them yet. js/score.js: a finished rise no longer blocks the next one.
- **Balance** at full health, level 15, auto-battle: 40% timing 0 of 10, 60% 14 of 20, 80% 10 of 10, 8 to 10 minutes. 10% less health changed neither the odds nor the length. The old numbers started him at 40% health (tools/strangerbal.js, fixed); tools/handsbal.js had the same fault.
- **Checked:** the whole path in index.html with no errors, first time and repeat; both scenes for every party size in code, and on film with two and four companions.
- The talk with the sparring master that the scene leads to: #master-talk-2026-12-22, above.

<a id="hit-sync-2026-12-22"></a>
## Every hit lands when it looks like it lands (2026-12-22)

The user: "find where they'd be expected to hit versus when they are hitting and either fix the animation or the timing or both". Verdict pending.

- **How it was checked.** tools/hitsync.js plays every attack in the game in a party fight and measures, frame by frame, how far the weapon, body or effect is from the one being hit; tools/hitsync-report.js lists the ones that look off. Those were then looked at in close pictures (--shots). The older audit in tools/contactfilm.js only reads the times written in the moves.
- **Hits you don't block show on contact.** The game waits a moment for a late block (0.10 s, 0.22 s on Assist), and nothing used to happen until it was over. Now the fighter flashes and is thrown into the hit pose as the blow touches; the number and the slide back follow, and a late block still turns it into a block (View.touched). The block timing itself is unchanged.
- **Tess's shots do their damage as the arrow arrives,** not as she lets go (blowFly, blowHitT in js/engine.js). A new draw can start while the last arrow is in the air.
- **Didn't reach the one they hit:** the Roped Man's swing, the Skiff Man's kick and capsize, the Root Hanger's roots, the Surveyor's marks, plumb line and cut, the Thing on the Roof's Climb Back, the Sweeper's fire, the Swarm's hand, the Sleeper's sighs.
- **Came too late:** the Tall Warden's Shelter, the Ember Smith's Slag Wave, the Dealer's Cut the Deck, the Storm Drummer's gusts, the Saint's moonbow and sky beams, the Glutton's Second Helping. Tide Hymn's notes waited for its lashes; they now land in order.
- **Came too early:** the Black Sun's two breaths and Playing Dead, the Cairn's Bow, the Sweeper's shove, the Thunder Knight's Rust Storm, the Ash Jackal's Fire Wheel.
- **Left as they are:** a wide sweep (the Ogre's, the Thing on the Roof's) can be touching two neighbours at once, and each still has their own block, 0.2 s apart.

<a id="camera-hold-2026-12-21"></a>
## The camera holds until a move is over; Simon kept in the shot (2026-12-21)

The user: "make sure the camera doesnt zoom back out until animations are through", and Simon "doesnt get blocked by the terrain and stuff when he pops out the other end during some moves". Verdict pending.

- **The spotlight lasts the whole move.** A party move that goes out stays close until its last blow's follow-through and burst have played (0.55 s) and they are most of the way home (it used to pull back as soon as they turned). A move from where they stand stays close until the move is over (it used to be 0.75 s after the last blow). A target that falls stays in the shot while it falls.
- **The camera goes by the move as it is drawn,** not the fight clock: after a freeze or slow motion the picture runs behind, and the camera used to pull out while the move was still on screen. That includes a fight's last move.
- **The one making a party move stays on the screen,** and the one they strike once they are at it, whatever has the camera (Coup's slow motion used to leave Simon half off the edge when he came out the far side). The shot slides over, and comes out only as far as it must.
- **The near grass and rocks go see-through** where a fighter stands behind them (Stage.frontCut).
- **The contact check** (tools/contactfilm.js): the timing audit passed every one of 2622 hits and 2076 guards. That audit only checks the times written in the moves, and only eight close films were looked at, so it missed hits that looked off. The real check is hit-sync-2026-12-22, above.

<a id="stranger2-tricks-2026-12-21"></a>
## The Stranger's second fight: his four tricks (2026-12-21)

Plan 54 section 3, moves 7 to 10. The user: "Start the tricks". Verdict pending.
Films: docs/look/foes/area3act3/12-sleep.gif, 13-ask.gif, 14-swap.gif, 15-kept.gif.

- **Each trick comes once on its own first,** on a turn when no sword is lit (that is the tell). After that it rides along at the end of his sword moves (about half of them).
- **Sleep:** he holds his hand out to Ash's blade from across the stage. Block it clean, or its fire goes out (Smothered) for three turns, two when it rides along. Grey smoke comes off the blade while it lasts.
- **Kept:** when one of them is down, he takes their ember into his lantern and hangs it between them and him. Nobody can carry them back. Break the lantern (2600 HP) and they stand up with 35% HP. After the first time, he keeps any ember lying free at the end of each of his moves.
- **In, and Out:** he names who goes out (the healthiest of them, never Ash) and who comes in (Celestia first, if she is on the bench). Block it clean to stay.
- **A Question:** he asks one of them something from their own story. Their next press clean, and they answer him. Anything less, or a Brace, and they are Weak for two turns. A small light circles their head until then.
- **What he asks** (each true; he never lies). Ash: "Who taught you to hold it like that? It wasn't your master." Sophie: "What do you write on the pages nobody gets to read?" Simon: "Do you want to know where the fire from your theater went?" Tess: "How many has it taken from you? You'd know the number." Celestia: "Did I ever lie to you? Even once?" Their answers, when clean: "Doesn't matter." / "Nice try. Those pages stay shut." / "Later. I'm working." / "Yes. Don't make me count you." / "No. That's what makes this hard."
- He is now of the wound (act 3's embers rule is on in his fight).
- **Cold Front and Round made smoother** (the user: "the animations should be much more fluid"): the swords turn in 5° steps instead of 10°; the frost sword draws back, then swoops in on a curve with its point leading and quivers once it's in the floor; the heavy sword arcs over turning flat, rises a little, slams and bounces once; the spokes spin up from still, open out, and keep turning on the way home; he eases into his walk and out of it. Films redone (10-cold-front.gif, 11-round.gif).
- **Cold Front made deadlier** (the user: "cold front needs to look deadlier"): the crust is thicker with teeth of ice standing out of it; a shadow grows on the ice under the heavy sword; the slam throws ice up round it with shards and a bigger shake; then a white crack runs through the ice to each of them in turn, and a tall burst of ice comes up under each one with shards and a cold flash.
- **Round's swords in front of him or behind** (the user: "the swords need to track if they're in front of or behind him"): each spoke is drawn in depth order with him and the party, so on the far side of its circle it goes behind him and on the near side in front.
- **Every sword strike given weight** (the user: "animations could look way better, they dont have that oomph to them"). The swords used to ease into each hit, slowing just before contact, sit still after it and float home. Now every strike (cwStrike in stranger3-fx.js) goes: over to its ready spot, turning to aim; pulled back hard and held a moment, shaking; snapped through, faster all the way in, a little past the contact point; stuck in, quivering; then it rebounds out the way it came (the short pair spin as they rebound). Fast swords leave ghosts of the blade behind them. Round's spokes lunge out at whoever they hit and spring back. The heavy sword's slam on the ice is quicker. He pulls his far hand back high, weight on his back foot, and then flings it forward, stepping into each strike (cwCock, cwWhip). Every blow jolts the screen a little, the heavy ones more. Films: 13-guard.gif, 14-laid-to-rest.gif, 15-come-here.gif.
- **Pushed further** (the user: "push further"): the pull-back is deeper and longer and shakes harder; a glint flashes on the steel at full draw, with a high ring; the snap is quicker, and a bright streak follows its path, drawn behind whoever is hit; more sparks fly, sprayed along the strike; heavy blows shake the screen twice as hard; the rebound tears the sword out and flings it back turning over; he leans back further and lunges further. Fixed along the way: the long sword pulled back off the right edge of the screen; the impact light washed out whoever was hit; and the reworked swords had been drawn with no angle, so the thrust, hook, drop and falling swords vanished mid-move. Films are now of the whole screen (scale 0.75; longer films at scale 1 come back empty): 10-guard, 11-laid-to-rest, 12-come-here, 13-cold-front, 14-round, 15-her-song.
- **Her Song, Wrong (move 11).** Only when Celestia is on the stage, and most likely just after he has called her in. He rings one of her own songs: Mending Light's three notes, Benediction's four or Vigil's five, one sword to a note, so swords knocked down make it shorter. Each sword rises on its note, then they hang over the party and fall in the same rhythm, twice as slow as she sings it, each ringing again as it drops. One note is wrong: it rings a semitone flat and that sword comes down 0.3 s late, on Celestia, and harder. His line: "I taught you this one. You always came in late." Film: 12-her-song.gif. Bots at level 15: 1/8 at 40%, 8/8 at 60%, 7/8 at 80%.
- **Set pieces.** The user found the sword moves lame and picked bigger set pieces. Now, while he gathers a move's swords, the stage goes dark and the camera pushes in on him (relative to where the fight's camera already is). The swords of Two of Them, Guard, Come Here and Cold Front sweep into a V in front of his chest, all pointing at the party and breathing together, before they go one by one. Laid to Rest's swords turn in a slow crown over the fighter, then each stops over its spot and drops. Every blow punches the camera in a little. On the move's big hit (the heaviest blow, Cold Front's slam, Her Song's wrong note) time slows to a third, the screen darkens round it and the camera closes on the fighter. The user: "much better" (films seen and deleted). Film pages are cropped unless given `crop=0,0,1280,720`; that is the whole screen.
- **The half: Every One of Them (12) and The Bearer's Cut (13).** At half his health, once, he reaches down and his own plain sword comes up out of the floor into his far hand. He keeps it for the rest of the fight. Any sword knocked down stands back up, every sword rises at once, and they line up high over the party. The thin one hangs behind him and never hurts anyone. They fall down the row from front to back, on uneven gaps, with the heavy one last and hardest, while he points each one down with his own sword. The camera is in on him for the draw, then swings over to the party for the line. After the half he can use The Bearer's Cut, at most every other turn: he glides in and makes one big overhead cut with his own sword, on one fixed timing. It is the hardest single blow of the fight (weight 13, strength 1.45), with slow motion on contact. His poses now carry the sword's angle (pw), and the sword is drawn in front of him with a bright trail on fast swings. Bots at level 15: 3/8 at 40%, 8/8 at 60%, 8/8 at 80%. Films: 16-every-one-of-them.gif, 17-bearers-cut.gif.
- `&flndown=archer` in tools/film.html starts a film with that fighter fallen.
- **Bots** (node tools/strangerbal.js 10): won 3/10 at 40% timing, 9/10 at 60%, 9/10 at 80%. The tricks take turns from his sword moves, so he got a little easier. Balance is for the last step.

<a id="stranger2-swords-2026-12-21"></a>
## The Stranger's second fight: the seven swords and his first six moves (2026-12-21)

Plan 54 section 3, first part. The user approved the swords' look ("Looks good, start"). Verdict on the moves pending.
Films: docs/look/foes/area3act3/10-cold-front.gif, 11-round.gif. Look sheet: 9-cold-swords.png (tools/coldswords.html?cold=1, python tools/mkcold.py).

- **He is his own kind now** (`strangerII`, js/foes/stranger3-moves.js and stranger3-fx.js), with fight 1's body. Area 3 act 3's boss is no longer a stand-in.
- **The seven swords** (js/foes/coldswords.js) stand in a ring round him on the wound's floor. Five can be aimed at:
  - Knock one down and it lies cold for two of his turns. A move that needs it comes out one blow short.
  - With four down at once, his next turn is Stand Them Up: no attack, and until his next turn he takes half as much again (Open).
  - The lit ones show the next move: he picks it as his turn ends, and its swords burn at the edge until he makes it.
  - The thin sword and his own plain sword can't be aimed at. A sword's name shows only while it is aimed at, so seven tags don't cover the stage.
- **His first six moves:** Two of Them, The Guard and the Dancer, Cold Front, Come Here (the hook drags one of them out of place and puts their turn back), Round (four swords turn round him as he walks through the party), Laid to Rest.
- **Not built yet:** his four tricks (Sleep, Kept, In and Out, A Question), Her Song Wrong, the half (Every One of Them, The Bearer's Cut), Sing It Back, The Thin Sword, his songs, the end and the twist. For now his fight 1 theme plays.
- **Bots** (node tools/strangerbal.js 10, level 15, auto-battle): won 0/10 at 40% timing, 4/10 at 60%, 10/10 at 80%. He was stood up 0.4 times a fight at 80%.

<a id="dealer-blind-2026-12-21"></a>
## The Dealer's blind throws (2026-12-21)

The user: "make him harder, some throws hidden until late". Verdict pending. Film: docs/look/foes/secret56/dealer/26-blind-throw.gif.

- **A blind throw** (js/foes/dealer-moves.js `DL_BLIND`, js/foes/dealer-fx.js `dlCardHang`, `dlTurnSnap`):
  - The card is still the one on the table and still strikes the way its suit always does, so he still never lies.
  - It leaves his hand face down, spins out to a spot in front of the fighter and hangs there, bobbing, for 0.35 to 1.15 s.
  - Then it snaps face up, throwing off short pale lines in its suit's colour, and strikes. From the flip to the hit is 0.3 to 0.4 s, about a quick reaction.
  - Never at the first Showdown of a fight. After that, every card is blind (first built at half; the user: "Make every card blind"). With every card blind the human-like bot wins average 30 of 30, casual 25 of 30.
- The pot's glossary text says so: "After the first Showdown, every card goes up face down ... Wait for the card to flip over, then block."
- `&dlblind=1` in tools/film.html makes every card blind.
- **What the bots say:**
  - The press bot doesn't look at the screen, so its numbers don't change: 28 / 78 / 99 of 100 at 40 / 60 / 80%.
  - The human-like bot, 30 fights each: average 30 of 30, casual 23 of 30, skilled 30 of 30. Its model says a person can time a block cleanly from anything seen 0.3 s or more before the hit, so the flip doesn't trouble it.
  - Shortening the flip below a reaction time would make it unfair, so it stays at 0.3–0.4 s.
  - Stronger plain moves (strength 48 or 60, from 34): average still 30 of 30, casual about half. That also breaks the plan's rule about his plain moves, so strength stays 34.
- aimcheck 0 misses, dealercheck all right, check.js passes.

<a id="secret56-runs-2026-12-21"></a>
## The three of plan 56 in whole runs (plan 56, step 20, 2026-12-21)

All three were already in js/secretbosses.js with their map icons (table.js, flats.js, court.js). Their icons draw, lit and greyed.

- **Fixed:** the Dealer was missing from the list in `roadPick` (js/roadevents.js) that gives a secret boss the first road stop that fits. The Outrider and the Magistrate were in it. Now he is too, so he comes up in about half of all runs, as written.
- **Fixed:** a hero finisher (js/herofin.js) read `View.warp.hold` when there was no warp, in a fight that is never drawn.
- **The autopilot** (tools/autorun.js, tools/autorun-area2.js):
  - It knows the three scenes: it fights by default, or `&dealer=hand|walk`, `&outrider=race|walk`, `&magistrate=pay|walk`.
  - It plays the candles game, which it had never met before.
  - `&area=1` now starts it as a save that has cleared area 1 and is back on area 1's random maps. A first run from an empty save uses the story map, so the Dealer can't come up there.
  - A stuck run now notes which event it was in.
- **Whole runs** (60% timing unless said):
  - Area 1, level 5, 8 saves: the Dealer came up in 3 of them. He was beaten in all 3 fights at 60% and in the 1 at 40%. No errors; the run goes on after.
  - Area 2, level 8, 6 saves with `&roads=4`: the Outrider came up in 5 of them, 8 fights (1 won; she is built for level 11). No errors. Every run went on and 6 of 6 cleared the area.
    - Without `&roads=4` the autopilot skipped act 4's road stops and met nobody there. In 6 of 10 act 4 maps she can come up.
  - Area 3, level 14, 4 saves: the Magistrate came up twice and the party lost both (he is built for level 19). The save that lost to him went on to clear the area.
- **The human-like bot, 20 fights each:**
  - The Dealer, level 5, Ash and Sophie: average wins 20 of 20, casual 15 of 20. It blocks the Showdown clean 85% of the time, because every throw can be read once it leaves his hand.
  - The Outrider, level 11, all five: average wins 8 of 20.
  - The Magistrate, level 19, all five: average wins 13 of 20.
  - No errors, and no fight dragged on.
- **The Showdown has three holds** before the throw (0, 0.45 or 0.95 s, never the same twice running; `DL_BEATS.dlShow`). The human-like bot hardly noticed: average 30 of 30, casual 24 of 30, clean blocks 81%.
  - More health doesn't change it either: at 8,500 or at 10,000 the average bot still wins 29 of 30.
  - **For a player who reads his throw he is easy.** That is open for the user's word. His health stays 7,000.
- dealercheck: all right. check.js passes.

<a id="dealer-step6-2026-12-21"></a>
## The Dealer's songs, AI, lesson and balance (plan 56, step 6, 2026-12-21)

Verdict pending. Nobody has listened to the songs yet.

- **Songs** (js/songs/boss-dealer.js, wired in js/music.js and every page that loads the Magistrate's):
  - "Cut the Deck", D minor, 112 bpm: a clarinet over plucked cellos and wood-block chips, the oboe at the Showdown, First Light on the piano between hands.
  - "Full House", E minor, 132 bpm: plays from the turn he goes for Full House (`mem.dlFull`), with brass, organ and choir.
  - tools/songcheck.js finds nothing in either.
- **Balance** (js/foes/dealer-moves.js): health 4200 to 7000, strength 34 kept. Half of all damage goes into the pot (was a third) and the cap went from 0.7 to 0.95.
  - Raising his strength instead broke the plan's rule that his other moves alone never beat a party that guards the Showdowns, so it was put back.
  - tools/area2bal.js at level 5 with Ash and Sophie, 200 fights: 29% at 40% skill, 83% at 60%, 99% at 80% (targets about 25 / 50 / nearly all).
  - The 60% figure can't come down to half without pushing the 40% one far under a quarter, because the bot's misses pile up in the pot. Left like that, as with the Magistrate.
  - If every Showdown is blocked clean, the rest at 40% skill wins 42 of 60, and at 60% wins all 60.
- **Auto-battle** (js/foes/dealer2-moves.js, js/auto.js): the AI weighs what each move puts into the pot, against how well the one he'll throw at blocks, and folds (Brace) only when it pays.
  - No change in wins (31/81/99 without it, 32/83/99 with it), but fights are shorter: in one test 558 turns instead of 732, and 38 Braces instead of 250.
- **Lesson** (js/coach.js): Sophie's "THE POT", three pages, the first time there are chips in the pot.
- **Checklist:**
  - aimcheck: 0 misses.
  - check.js: passes. Its notes say his blows have no pose on the landing key itself; his poses lead the throw by design (the card flies), as with other thrown moves.
  - dealercheck: all right.
  - Checked in the real game (playroad?event=dealer): both songs switch, and the lesson opens.

<a id="dealer-gifts-2026-12-21"></a>
## What the Dealer gives (plan 56, step 5, 2026-12-21)

The user picked "B" of three shapes for the Ace (docs/look/foes/secret56/dealer/25-ace-shapes.png). Everything else in this step is built; verdict pending.

- **Files:** js/dealer-gifts.js (new, loaded after js/magistrate-gifts.js on every page). js/table.js gives it all when he is beaten. tools/acesheet.html shows the three shapes (&solo=1: each sword alone, big).
- **The Ace** (Ash's relic, STR 24, CRIT 5): black steel with a white edge, square at the end with one corner cut off, a white spade for a guard. His first hit in every fight is a critical hit, unless the press is missed (a missed press never crits anywhere in the game). At +5, his first two.
- **House Edge:** a clean block or dodge gives that fighter 2 Focus, once for each enemy move.
- **Double Down:** after a skill (not the ultimate) with every press clean, that fighter's next skill deals 50% more. An icon beside their name while it waits. The auto-battle counts it.
- **Last Card:** once a fight, a fighter who would fall stays up on 1 HP if their block or dodge before that blow was clean. Changed from the plan's "their last guard": the blow that knocks someone down is nearly always one they missed, so as written it never fired in 120 test fights.
- **The Deck** (keepsake): once a run, a pick of three boons can be dealt again ("Deal again (the Deck)" above "Take nothing"). Only random picks; a boss's own three can't be changed. The plan also said gear and level-up skills, but neither comes as a pick of three in this game.
- **When he is beaten:** the Deck, his three boons to pick from, and the Ace with a Heartstone; once the Ace is owned, two Heartstones.
- **Checked:** in the real game (the reward screen, the Deck's row, a boss's three with no Deck row); in played-out fights: House Edge about 7 times a fight, Double Down about 2, Last Card 8 saves in 40 hard fights and never twice in one, the Ace's first hit a crit whenever the press was in time. check.js and dealercheck pass.

<a id="dealer-table-2026-12-21"></a>
## THE TABLE: meeting the Dealer on the road (plan 56, step 4, 2026-12-21)

The user: "yeah go" (which also accepts step 3). Verdict pending. He is in the game now (index.html), on the Road (act 1), once Sophie has joined.

- **Files:** js/table.js (the stop, what each choice gives, the score his table keeps, his map icon), js/scene-table.js (the scene), tools/tablefilm.html (films it). Small changes in js/foes/dealer.js (notches on the fight table) and js/secretbosses.js.
- **The stop:** an event at row 3 or later, half of all runs (its own dice), like the Outrider and the Magistrate. The fight is on the cliff road (field `cliff`). Winning gives 2 Heartstones until step 5.
- **The scene:** he plays against an empty stool and loses (deals, turns both cards, pushes his chips across). Sophie asks the rules; Ash says there's no time and sits on the stool. Play him for real: Ash gets up, he squares the deck, the fight. Walk on: they go, stop when he calls that the chair is still warm, then go on.
- **One hand for coin:** 15 gold to play (dimmed with less). Three cards face down, the ace, the king and a three, placed by the run's dice. Pick with the arrows or the mouse. The ace pays 30, the king gives the 15 back, the three loses it. He turns the other two over after, so you can see where the ace was.
- **Keeping score (Bank.story.dealer):** a stack of chips on his side of the table for each fight he won, a notch in its edge for each the party won (in the scene and in the fight). After three notches his first move in every fight is an Ante. Met again, he talks about last time.
- **Fixed on the way:** the Magistrate's and the Outrider's road scenes drew each frame with the camera of the frame before (the lens reads the camera when it opens). In the game that showed them wide; the films never showed it.
- **Checks:** checked in the real game (tools/playroad.html?event=dealer): the scene, the hand by mouse, a won fight, the after-talk, the score, the Ante opener. dealercheck all right, check.js exit 0.

<a id="dealer-house-2026-12-21"></a>
## The Dealer's second half: two cards, face down, Full House (plan 56, step 3, 2026-12-21)

The user: "go keep going" (which also accepts step 2). Verdict pending. Still not in index.html (step 4).

- **Files:** js/foes/dealer2-moves.js (rules, motion), js/foes/dealer2-fx.js (the hall of cards, the lamp, sounds). Small changes in dealer-moves.js and dealer-fx.js.
- **Two cards, from half health:** two different suits on the table (F.dlCard, F.dlCard2), half the pot on each (b.def.dlPart). Each is blocked, tied or missed on its own; a tied half stays in the pot. A miss takes 35% of their health at most, so two misses come to the old 70%. The second leaves his hand at least 1.25 s after the first.
- **Face down, from a quarter (F.dlHid):** backs on the table and in the turn strip. He turns each one over 0.52 s or more before he throws it.
- **Full House (dlHouse):** once, on his first turn at half health or less. One wall on each fighter in a mixed order, again from the other side, then the roof on whoever has the most chips. Three rhythms. Everything it does goes into the pot in full.
- **What stays until the fight ends:** the lamp, a broken bottom row, cards on the floor. The field's own lamps are hidden while the walls stand (Light.glow).
- **Checks:** dealercheck all right (strip 3494 of 3494), aimcheck 0 misses (it calls the card flicked at the wall "untimed": that one is aimed at nobody), check.js exit 0.
- **Still too easy, for step 6:** level 5 with Sophie, 40% timing wins 42 of 60, 60% wins 58, 80% wins all.
- **Film options:** `&ehp=0.45` (two cards), `&ehp=0.2` (face down), fights dealerCupBlade and dealerLeafStone, `&emove=dlHouse&wait=all`.

<a id="dealer-moves-2026-12-20"></a>
## The Dealer's pot, Showdown and plain moves (plan 56, step 2, 2026-12-20)

The user: "Start his moves" (which also approves his body). Accepted 2026-12-21 ("go keep going"). He can't be met in the game yet (step 4); see him with tools/film.html.

- **Files:** js/foes/dealer-moves.js (rules, moves), js/foes/dealer-fx.js (cards, dice, chips, sounds, icons, the number over the table), tools/dealercheck.js (his rules played out).
- **The pot:** a third of all damage by either side. Chips fly to his table and the number over it follows as they land.
- **The Showdown:** comes once everyone standing has had a turn, outside the turn order, with its own card in the turn strip. CLEAN: the pot hits him and half his stagger bar fills.
  Blocked or dodged in time: a tie, the pot stays. Missed: the pot hits that fighter, 70% of their health at most. No counter on it.
- **Suits:** Blade 0.26 s in the air, Stone 0.66 (skips at 0.36), Leaf 0.8, Cup 1.05. One fixed timing each, so they can be learned. His plain moves have three rhythms each (DL_BEATS).
- **Brace folds;** attacking afterwards puts that fighter back in. A fighter swapped in takes over the seat's chips. Everyone folded: he takes a quarter of the pot and heals.
- **Dazed:** he gets up and takes his own turn first, then the Showdown comes. The turn strip knows.
- **Checks:** dealercheck all right (the strip right 3564 times of 3564), aimcheck 5 moves 0 misses, check.js exit 0. tools/turncheck.js lists false mismatches for him, because the Showdown sends no turn event.
- **Too easy for now:** at level 5 with Sophie, 40% timing wins 76 of 100, 60% wins 95, 80% wins all. The plan wants about a quarter, half, and nearly always. That is step 6, after his second half is in.
- **Film options:** `&fight=dealerCup&dlpot=300&dlnow=1` (the Showdown at once; `dlnow=2` everyone folded), `&emove=dlCut&dlbeat=0..2` (which rhythm).

<a id="magistrate-done-2026-12-20"></a>
## The Magistrate finished: balance, songs, lesson, auto-battle (plan 56, step 19, 2026-12-20)

The user: "Start step 19". Play verdict pending.

- **Harder.** Auto-battle won 83 of 100 at 80% timing; the plan asks for about four in ten. Health 18000 to 24000, STR 112 to 148, and Recess left alone heals 6% (was 4%).
- **The Sentence is a smaller share of his strength** (0.82 to 0.54): at the new STR a missed one took Sophie and Simon from full health to nothing, and the point of it is the lost turn. It takes 55 to 85% of
  their health at level 19 with no gear.
- **Balance** (`node tools/area2bal.js 200 "the magistrate"`, level 19, no gear): 40% timing wins 0 of 200, 60% wins 2, 80% wins 83, in about 225 seconds. Six party sizes, none stuck.
- **Obeying against breaking:** measured just before the last change to the numbers, at 80%: obeying every law 89 of 200, breaking whenever it helps 81. The plan wanted a party that only obeys to lose; it does not, the two
  come out about even.
- **The Fair Scales:** against him at 70% timing, 57 of 100 with nothing, 68 with its stats, 66 with its stats and the cure (before he was made harder). The cure made no difference anyone could measure in three boss fights.
- **His songs** (js/songs/boss-magistrate.js): "All Rise" and "Final Ruling", one eight-bar bass line that never changes under both. The second starts on his third knock in the Final Ruling, and its rise ends as the
  great maul first falls (3.65 s later).
- **Lesson:** Simon explains the laws, the first time one hangs over the stage (`mjLaws`, js/coach.js; `at: 'mjlaw'` points at the tablet).
- **Auto-battle:** weighs how often the party has blocked him CLEAN before breaking a law, swaps out whoever is in the Dock or Held, and keeps ultimates until his book is out of his hands. Each is sensible; none moved
  the win rate by more than chance (200 fights each).
- **Fixed:** tools/syncpages.js missed lines with two script tags, which is how the test pages came to load scripts twice.
- **Checked:** check.js, lawcheck.js (100 fights), mjgiftcheck.js, the aim check (6 moves, no misses), song clashes and loudness, the lesson and the song change in the real game. Not checked: anyone playing him by
  hand, and nobody has listened to the songs or sounds.

<a id="magistrate-gifts-2026-12-20"></a>
## What the Magistrate gives (plan 56, step 18, 2026-12-20)

The user: "keep going". js/magistrate-gifts.js. Of three shapes for Celestia's weapon the user picked "A", the scales. All of it is in; play verdict pending.

- **Pick one of three boons.** Good Standing: a fighter deals 20% more until they miss a block or dodge in that fight. Letter of the Law: three different moves in a row by one fighter,
  and the third deals 60% more. Overruled: the first bad effect an enemy gives each fighter goes back onto it (the plan said once a fight; that was weaker than Clean Page in every way).
- **The Blank Tablet,** a keepsake every win gives. As a boss fight starts it comes down on its chains, and the party picks a law from three, or leaves it blank. It binds both
  sides until the fight ends, and shows as an icon on the boss. Five laws: Hit Harder (30% more damage), Go Easy (25% less), Same Speed, No Tricks (no bad effects), Hurt and Angry (up to 50%
  more damage the less HP someone has). It works on optional bosses too, but not on him.
- **The Fair Scales,** Celestia's relic staff (MAG 30, HP 90, RES 6), given with one Heartstone on the first win; later wins give two Heartstones. An iron staff with a brass balance, her light in the near pan
  (the light of her spells comes from the flame). Each heal also cures a bad effect (two at level 5). The plan also had her heals get past anything that blocks healing; only his law No Mending
  does, so they get past that. He has a few lines handing it over (js/court.js).
- **Balance** (80 fights each, 80% timing, Shrouded Man at level 15): no boon 37 won, Letter of the Law 42, Good Standing 51. Laws: Same Speed 40, Go Easy 49, Hit Harder 39, No Tricks 34, Hurt and Angry 33.
- **Shared code:** the Objection menu and the tablet's menu are one function now (lawPickMenu, js/foes/magistrate2-fx.js).
- **Tools:** `node tools/mjgiftcheck.js` checks every rule; with `bal` it measures a boon or a law. film.html `&blanktab=hard`, `&scales=1`. Five test pages loaded the two gift files twice; fixed.

<a id="magistrate-court-2026-12-20"></a>
## The Magistrate: COURT IS IN SESSION, the fine and its receipt, the book (plan 56, step 17, 2026-12-20)

The user: "Start step 17". He is in the game now: area 3, act 2. js/court.js (event, book, map icon), js/scene-court.js (the scene), js/fields-court.js (the room). Verdict pending.

- **The event.** Half of runs, from the third row on, once all five are in the party. He sits reading in half a room at the edge and tells them they are late. Stand trial, Pay the fine
  (40 gold), or Leave the room. The fine is dimmed, with the price, when there isn't enough gold.
- **The Hanging Court,** a new field: a round stone floor with brass scales in it, two broken walls, chains, and nothing in front. The fight is held there too, so the Final Ruling's pillars
  and gallery have a room to come up in.
- **The receipt** is a keepsake. "It says you paid 40 gold for being late. It doesn't do anything." Simon carries the money over and gets handed it.
- **The book** (Bank.story.magistrate) keeps who broke which law, how the Sentence went, and who won, paid or left. Next time he reads back up to three of them. A law they cracked last time
  (a Clean Block on its Sentence) has been mended and comes up first in the fight.
- **After one fight** he is on the map with his own icon, like the other optional bosses.
- **Winning gives 2 Heartstones for now.** His boons, Celestia's weapon and the Blank Tablet are step 18.
- **Tools:** tools/courtfilm.html films each part of the scene, first meeting or later ones; tools/playroad.html `?event=magistrate` plays it.

<a id="magistrate-ruling-2026-12-20"></a>
## The Magistrate: Objection, more laws at once, Final Ruling (plan 56, step 16, 2026-12-20)

The user: "Start step 16". Rules in js/foes/magistrate2-moves.js, effects and the menu in js/foes/magistrate2-fx.js. Still not on the map. Verdict pending.

- **Objection.** When his stagger bar fills he is not dazed. He sits down, a Sentence on its way is dropped, and the party writes him a law: three to pick from,
  drawn from five. He Hits for Half (two of his turns), He Takes Double (two), He Loses a Turn, No New Laws (one turn), No Sentences (two). It costs nobody a turn.
- **More laws at once.** One a round, then two after the Final Ruling. Under a quarter of his health one of the old ones stays up too, so there are three. He never puts
  up laws that would leave him nothing to do. Laws already struck out stay out, so a party that breaks them sees fewer.
- **Final Ruling,** once, on his first turn at half health or less. Three strikes on the floor bring up pillars, a gallery and his high bench. Three laws go up. Then a
  great maul drops on each fighter once, in any order, and once more on whoever broke the most laws. Three rhythms. The pillars and gallery stay until the fight ends.
- **The laws are hauled up out of the way** while one of the party is acting: their keys are drawn where the tablets hang.
- **The bot at level 19, 30 fights each:** 40% timing 1 (was 0), 60% timing 4 (was 3), 80% timing 23 (was 25).
- **Tools:** lawcheck.js tests each law the party can write, and writes random ones in half its fights; film.html `&mjpick=1` works the pick menu down to that row.

<a id="magistrate-timings-2026-12-20"></a>
## The Magistrate made harder, and fewer Glossary notes (2026-12-20)

The user: "bring up the difficulty by having various timings on attacks and up dmg maybe?" and "every single new debuff being added to the glossary with a popup
is a bit much - maybe just important debuffs that arent boss specific". Verdict pending.

- **Rhythms (MJ_BEATS, magistrate-moves.js):** Order and the Dock land at three different times, the Sentence at three, Cross-Examine and Read the Charges have four
  patterns of gaps each. Never the same one twice running. Only the hold changes: on Order, the Sentence and the swings of the maul, the last lean back before a
  blow is always the same length.
- **Damage:** Cross-Examine and the Dock hit about 35% to 40% harder. Order, the Sentence and Read the Charges stay, because one miss already takes nearly all of
  Sophie's health. He is faster (speed 28 to 42), so he gets more turns.
- **The bot at level 19, 30 fights each:** 40% timing 0 (was 1), 60% timing 3 (was 24), 80% timing 25 (was 30). The bot doesn't feel the rhythms: it hits the same
  share of presses whatever the timing, so a person should find him harder than that.
- **Glossary notes (GLOSS_LOUD, js/glossary.js):** only Bleeding, Poison, Burn, Sleep, Stun, Frozen, Paralyzed, Blind, Silence, Confused, Weakened, Vulnerable, Slow and Doom
  are noted on screen. Everything else still goes into the Glossary quietly and still has its hover note.
- **Tools:** film.html `&mjbeat=0` picks the rhythm; lawcheck.js checks every rhythm.

<a id="magistrate-laws-2026-12-20"></a>
## The Magistrate's laws (plan 56, step 15, 2026-12-20)

The user: "Start his laws". Rules and moves in js/foes/magistrate-moves.js, effects in js/foes/magistrate-fx.js. Still not on the map. Verdict pending.

- **A law each round.** He strikes the floor, the old tablet goes up and a new one is let down on chains between the two sides, with its sign and its name.
  Eight of them. He picks the one that gets in the way of what the party did last round, never the same one twice running.
- **He keeps them too.** When the law stops what he wanted to do, he sighs and does something else.
- **The Sentence.** Break a law and the action still works, but his chain drags whoever broke it over and the maul comes down. Blocked clean, the tablet cracks and
  that law is gone for the fight. Not blocked, they are Held and lose their next turn. Dodged, or blocked but not clean: neither.
- **Two laws can't be broken:** An Eye for an Eye and Let the Small Speak change how the round works.
- **Moves:** Order, Cross-Examine, Read the Charges, The Dock, Recess.
- **Menu:** what is against the law is dimmed and says AGAINST THE LAW, and the card says who he would sentence. It can still be chosen. The auto-battle weighs it.
- **tools/lawcheck.js:** plays whole fights and breaks every law on purpose, clean and missed. tools/film.html: `&fight=mjLawPlain&mjtry=mjOrder` picks the law and the move.
- **Balance is not done (step 19).** The bot at level 19 wins 1 of 30 at 40% timing, 24 of 30 at 60%, 30 of 30 at 80%: too easy for the plan's target.

<a id="magistrate-body-2026-12-20"></a>
## The Magistrate's body (plan 56, step 14, 2026-12-20)

The user: "Start the Magistrate". Look B, the Bailiff. All in js/foes/magistrate.js. He has no moves yet, and is not on the map. Verdict pending.

- **Body:** robes over armour, the ring of keys, three tablets on the pack frame, the maul on a handle as long as he is tall. His eyes, hands and colours were
  lifted a little from the concept, because he was too dark on the Torn Edge's grass.
- **The bench is the pile of his own three tablets**, laid flat. The same three are on his back for the rest of the fight.
- **Entrance (6.4 s):** he is already there, sat reading. He looks up, reads to the end of the line, shuts the book and gets up. The tablets are hauled onto his
  back on their chains, one at a time, and light up. The maul comes last, swung up over him and brought down on the floor.
- **Idle:** reads his book and turns two pages; lifts the maul and lets it down once; looks up at where the law will hang, and sighs.
- **Aimed at:** one finger up. **Hit:** rocked back, then straightens his collar and writes it in the book.
- **Fall (6.2 s):** the letters go out, the tablets come down into the pile, he sits, lays the maul over his knees, and shuts the book.
- **tools/strip.html:** `&hitat=1` makes a clean hit land on the enemy then, to check a flinch and what comes after it.

<a id="area3-places-2026-12-20"></a>
## Area 3's three places (plan 52, step 2, 2026-12-20)

The user: "keep going". All three are in js/fields-top.js, after the user's painting of the top. Verdict pending.

- **Act 1, the Last Stair** (`laststair`): a landing above a sea of cloud, two lanterns, chain rails, the broken flights going on up toward the wound.
- **Act 2, the Torn Edge** (`tornedge`): a torn-off hillside. Others hang round it on chains with water falling off them. Crumbs of earth and grass float up
  toward the wound. The wound stands upright here, as in the painting: they are right under it, looking along it.
- **Act 3, Inside the Wound** (`woundin`): a round stone floor with the ring cut in it, old stones round it, the sky underneath, folds of pale light, and
  thousands of embers hanging still. A few stir now and then. The slit they came in by is on the left.
- The Torn Sky is no longer used in area 3. Act 1's boss keeps the bridge.
- **Darkened after testing in fights:** the first paintings were too bright. Once the fight's glow was added, act 3 went pure white.
- **Speed:** each paints in 0.17 to 0.33 s (the Torn Sky took 0.45) and its moving parts take under 0.5 ms a frame.

<a id="outrider-done-2026-12-20"></a>
## The Outrider finished: balance, songs, lesson (plan 56, step 13, 2026-12-20)

The user: "Start step 13". Play verdict pending.

- **Fixed: her horse was missing.** The road event asked for her alone, so from step 11 until now the fight in the game had no horse, no gaits, no Wind and no
  falls. The films and test fights all had it, which is how it was missed. It is in the event's fight now (js/flats.js, js/run.js).
- **Hitting the horse is worth it now.** Measured, it always lost more fights than it won. At half Wind it slows down one step ("SLOWS DOWN"). Out of Wind, she
  loses a whole turn and takes 60% more damage (was 30%). It has less than half the Wind it had.
- **Harder:** health 12500 to 18000, STR 88 to 112 (the horse 78 to 98), a Canter hits 20% harder and a Gallop 45% (were 15% and 30%).
- **Balance** (`node tools/area2bal.js 100 "the outrider"`, level 11): 40% timing wins 0 of 100, 60% wins 2, 80% wins 55. The plan: 60% rarely, 80% about half.
  A party that only goes for the horse wins 61 to 70 of 100 at 80%, in about 220 seconds instead of 160.
- **Her songs** (js/songs/boss-outrider.js): "Neck and Neck" goes from a walk to a canter to a gallop; "The Long Ride" starts as she rides off to the horizon.
- **Lesson:** Tess explains the horse, the first time it speeds up.
- **Auto-battle** hits the horse when one move would take a good share of the Wind it has left.
- **Her boons:** Back in the Saddle now starts at 40% HP and heals 35% as well (58 wins of 80 on the Ember Smith, against 50 with no boon). Running Start stays at 50%: swapping is free
  every turn, so a party that swaps all the time already wins 74 of 80 with it, against 65. Auto-battle swaps for it now.
- **Checked:** the event through to the win scene, six party sizes, the aim check (tools/aimcheck.html has her now), song clashes and loudness, check.js.
  Not checked: anyone playing her by hand, and nobody has listened to the songs or sounds.

<a id="outrider-gifts-2026-12-20"></a>
## What the Outrider gives (plan 56, step 12, 2026-12-20)

The user: "Start her rewards". All of it is in js/outrider-gifts.js. Verdict pending.

- **Pick one of three boons** (two changed the same day, see above): Spur (8% faster for each turn taken, up to 24%, lost when they lose HP), Back in the Saddle (the first time each
  fighter drops below 30% HP in a fight, their next turn comes right away), Running Start (just swapped in: the first attack deals 50% more).
  The plan's name for the second, Second Wind, was already a boon.
- **Her Whistle**, a keepsake: More, then Whistle, once a fight. Her horse runs down every enemy for about one basic attack each and pushes their turns
  back by half (a quarter for a boss). It goes by the whistler's better stat. Auto-battle can use it.
- **The Long Sabre**, Simon's relic (STR 28, SPD 3): the first hit of each of his attacks deals 40% more, 60% at +5. The plan said his first cut after a glide; he
  glides into every attack. Three shapes drawn; the user picked A: "Slim, no guard". Beaten again, she gives a second Heartstone in its place.
- **Balance** (40 fights each, 45% timing, level 9, against three enemies): Spur won 34 against 24 with no boon on the Ember Smith, and 28 against 24 on the Rival.
  Back in the Saddle (24, 21) and Running Start (24, 24) made no clear difference with auto-battle playing.
- **Checked:** every rule in the engine, the win scene and reward screen both times, the Whistle from the menu in her own fight.
  Not checked: the fight played through from the event, and the sounds.
- tools/playroad.html was missing 87 of the game's scripts; tools/syncpages.js keeps it in step now.
- **To see it:** docs/look/foes/secret56/outrider/whistle.gif.

<a id="outrider-road-2026-12-20"></a>
## The Outrider's road event: Dust on the Flats (plan 56, step 11, 2026-12-20)

The user, on step 10: "Looks good, go on". She is in the game now: area 2 act 1, all five in the party, from the map's fourth row on, in about
half of all runs, and on the map for certain once she has been fought. Approved: "Start her rewards".

- **The meeting** (js/scene-flats.js): a rider keeps level with the party on the rise behind them, stops when they stop, and rides down to ask
  which one of them is the fast one. Five other openings for a party she has met: won, thrown off her horse, lost, raced, walked away.
- **Stand in the road:** the fight. A win gives a Heartstone for now; her own rewards are step 12.
- **Race her to the stone:** tap to run. She always wins. Everyone loses 10% of their health, and she gives one Rainwater, or two from about five
  taps a second. She has three things to say about it, by how close it was.
- **Step aside:** free. The horse sulks and takes Tess's bread.
- **The marker stone** keeps the score, hers on the left and yours on the right. Once she has been thrown, the horse wears a ribbon for it.
- **Fixed while testing:** Simon and Celestia weren't drawn at all (`T.turn` was never set), and a fast party ended the race before she had passed
  them, which gave the worst result.
- **Not checked:** the fight was opened from the event but not played through from there, and nobody has listened to the scene.
- **Films:** deleted once seen; tools/flatsfilm.html makes them again. To play it: tools/playroad.html?event=outrider
  (`&past=won|lost|raced|walked&thrown=1` for the later meetings).

<a id="sweeps-remade-2026-12-20"></a>
## The last sweeps through everyone, remade (2026-12-20)

The user, about the moves that still went through all three once each: "Remake those too". 16 more moves hit in the `wild` order, so
56 do now: Anchor Swing, Kneel, Trip Line, Trip Line, The Bends, Pendulum, Cut the Line, Flare, Roll Over, Hot Breath, Swing Across, Wake, Capsize, Dead Level, Fault Line, Spring Clean.

- **Eleven got new motion or timing:** Anchor Swing (three throws of the anchor), both Trip Lines (a tug that jumps up under one fighter; the friend slung out
  and dragged round again), The Bends (one valve at a time), Pendulum (over and back, a hit each pass), Cut the Line (the torn hose thrashes), Wake
  and Capsize (a turn of the boat each), Dead Level (three cuts), Fault Line (three blows on the line) and Kneel (four slaps).
- **Checks:** 85 moves of 14 enemies played with no errors. Hits looked at in films.
- **Balance** (30 fights each, 40% timing): most moved by 4 points or fewer. The Diver went from 87 to 73 won, the Anchor Man and the Tithe Man from 87 to 80.
- **Films:** docs/edge-*.gif and docs/climb-beads-kneel.gif. Play verdict pending.

<a id="wild-hits-2026-12-20"></a>
## Enemy moves hit in a less predictable order (2026-12-20)

The user: "i'm seeing a lot of hit one unit then splash to the other two/move to the other two ... multiple hits on one unit, a few on one and
then randomly on to others - less predictable than now".

- **A new order, `wild: true`** (js/engine.js `foeWild`): the fighter it chose is hit first, then every hit either stays on the same one (45%) or
  goes to any of the others. With three hits: 20% all on one, 65% two on one and one on another, 15% the old one each.
- **On 41 moves in all three areas**, each with a throw, drop or step of its own for every hit. List: `grep -rn "wild: true" js/foes`.
- **Seven of area 3 act 3's moves remade**, six of them quick sweeps through everyone before: Walk Round (three steps, then a swing), Gone Still
  (a stab, a foot, both hands), One More Dance (six hits), Carried Home (four embers), Cold Smoke (three swings), Breathes Out (three snores).
  Drumming went from three knocks to five.
- **Left as they were:** moves that are one wave or one spin through everyone (remade later the same day, above), boss set pieces, and the Outrider's and Moon Reaper's moves.
- **Balance:** most simulated fights moved by a few points; the biggest drop was 10 points (the Chain Gang and a Root Hanger, 40% timing, 30 fights). Play verdict pending.

<a id="inside-the-wound-2026-12-20"></a>
## Inside the Wound: all eight enemies and five songs (plan 54, area 3 act 3, 2026-12-20)

The user: "wow looks millions times better go with your picks". Built from Sleeper B, One Who Fell A, Two Who Stayed A, Snuffer A, Cantor A,
Ring Walker A, Sword Planter B, Quiet C. Act 3 has no stand-in enemies left. **Still missing:** its own field (it uses the Torn Sky) and its
boss (area 1's Stranger, made tougher, stands in until his second fight is built). Verdict pending.

- **Embers of the fallen** (js/foes/fallen-moves.js): one of yours who falls here becomes an ember, and another can carry it back with a press.
- **The Sleeper:** asleep it takes three times the damage. Each press that isn't clean makes noise; at 8 it wakes, hits very hard for
  three moves, and lies down again. Its song is a lullaby until it wakes.
- **The One Who Fell:** uses the skills Ash has on, with the same timing. Block one perfectly twice and it starts skipping a cut (the blade goes dark
  on that one). It gets up once with a quarter of its health, and has more health the more runs the save has lost.
- **The Two Who Stayed:** a thread ties your two closest fighters. What one takes from them, the other feels part of. Swap one out to break it.
- **The Snuffer** sets his hat over a fallen fighter's ember; a clean hit gets it back. **The Cantor** rings fallen foes back up, once each.
- **The Ring Walker** hits the stage from the near side and the bench from the far side. **The Sword Planter**'s standing swords add blows to
  his friends' moves; a move that hits every foe knocks them over. **The Quiet** makes no sound: a raised finger drops just before every blow.
- **Balance** (tools/woundbal.js, 40 fights each): at 40% timing the elites win 15 to 22 of 100 and pairs 5 to 20; at 60% and up the party nearly
  always wins. The Snuffer and the Cantor alone are gentle, since their rules need someone else in the fight. They hit with magic, which an act's scale doesn't raise.
- **Songs** (js/songs/wound.js, titles are stand-ins): "Nobody's Talking", "Don't" and "You Woke It", "Every Other Time", "One More".
- **Files:** js/foes/{sleeper,onefell,twostayed,snuffer,cantor,ringwalker,swordplanter,quiet}.js and -moves.js, wnd-body.js, wound-moves.js.
  Films: docs/wound-*.gif. Test fights: add `Act` to a name (`sleeperAct`, `twostayedAct`).

<a id="outrider-big-2026-12-20"></a>
## The Outrider: the Rope, the Long Ride, the Vault (plan 56, step 10, 2026-12-20)

The user, on step 9: "looks good - add some cool moves and we can move on". The plan's two, and one new one on foot. Verdict pending. She still
isn't in the game. Test fights in tools/film.html: `ouHalf` (half health, the Long Ride next), `ouRoped` (after it), `ouFoot`; add `Act` for three.

- **The Long Ride** (her ultimate, once, at half health). She salutes, rides off until she is a dot on the horizon, and comes back at full
  gallop. The lance through one fighter; then the horse leaps and comes down three times without touching the ground, in any order and often
  twice on the same fighter; then she stands in the stirrups and charges one of them. That last blow blocked CLEAN throws her at any gait.
- **After it** she never goes slower than a Canter, and the Rope is the first thing she does.
- **The Rope.** She leaves the lance in the ground and throws a loop over whoever hit the horse last. They are pulled off their feet, whipped
  round, towed the length of the field and thrown over the horse's head (3 hits). Any hit blocked CLEAN: the rope goes tight, the move ends and
  the horse loses half its Wind. The first one dodged: the loop misses.
- **The Vault** (new, on foot, in turns with Drawn Cut). She pulls the lance out, vaults on it, both heels, flips back to it, and the point (2 hits).
- **Measured:** heels 7 to 9 px from the chest, hooves 12 to 15, and the lance through it.
- **Balance:** not tuned. That is step 13.
- **Files:** js/foes/outrider-ride-moves.js, outrider-ride-fx.js, outrider-ride-fx2.js. **Films:** docs/look/foes/secret56/outrider/.

<a id="outrider-foot-2026-12-20"></a>
## The Outrider: knocked off her horse (plan 56, step 9, 2026-12-20)

The user, on the riding moves: "looks good". These approved the same day. She still isn't in the game. Test fights in tools/film.html:
`ouFoot` (her turn first), `ouLoose` (the horse's turn first), `ouShy` (the horse about to run off); add `Act` for the party of three.

- **The throw.** A CLEAN block of the lance at a Gallop (either pass of it) throws her. She loses 5% of her health and a quarter of her
  stagger bar fills. The rest of the pass is called off and there is no counter. The lance stands in the ground until she rides by for it.
- **On foot** she has one turn with **Drawn Cut** (a rising cut on the run, then a second from behind), then she **Whistles**.
- **The horse is its own target** while she is down: **Trample** (over all three, in a random order) and **Kick**. Taking all its Wind makes
  it run off, and she is on foot for one more turn. It comes loose with at least half its Wind.
- **Back on:** a Canter, and it stays a Canter on her next turn.
- **Beaten in the middle of a move:** on foot the counter throws her clear across the field; in the saddle the horse carries her back first.
- **Measured:** the sabre is 1 and 7 px from the chest at its two cuts, the hooves 5 to 14 px, for all three fighters.
- **Balance** (20 fights): 12500 health, strength 88 (was 11000 and 80; being thrown helps the party). The bot wins 8 of 20 blocking 60%
  and 19 of 20 blocking 80%. Too easy at 80%; the full pass is step 13, after the Rope and the Long Ride.
- A film that starts after a killing blow shows her at home at once: start it before the blow (the game draws every frame, so it can't happen there).
- **Files:** js/foes/outrider-onfoot-moves.js, js/foes/outrider-onfoot-fx.js. **Films:** docs/look/foes/secret56/outrider/.

<a id="outrider-moves-2026-12-20"></a>
## The Outrider: her riding moves (plan 56, step 8, 2026-12-20)

The user: "Build her moves" (her body, step 7, approved). She still isn't in the game; `tools/film.html` has the fights
`outrider`, `ouCanter`, `ouGallop`, `ouTired`, `ouWinded` (add `Act` for the party of three).

- **Two targets:** her, and the horse. The horse's blue bar is its Wind. It can't be killed while she's up. At empty it's out of Wind: she drops to
  a Walk, loses a turn to the Breather, and takes double stagger. Each rest, the Wind comes back 20% bigger.
- **The gait** goes up one each turn: Walk, Canter (+15% damage), Gallop (+30%). She jogs on the spot at a Canter and a Gallop. A Daze puts her back at a Walk.
- **Pass:** she rides out, turns, and comes through with the lance. At a Canter the horse kicks on the way past. At a Gallop she also wheels and comes
  back from behind. A clean block of the lance costs the horse 12% of its Wind, 40% at a Gallop.
- **Rear:** it goes up and both fore hooves come down in turn. **Heels:** it turns its back on whoever acts next and kicks; a late block pushes their
  turn back. **Ring:** it gallops round the whole party in a wall of dust and she strikes each of them with the butt of the lance as she passes.
- **Ring, changed from the first version:** strikes come from whichever side of the ring the fighter stands on, so the horse no longer has to sprint
  (top speed 1034 to 488 px a second).
- **Camera:** in Pass and Ring it stays out on the whole field and leans in for each blow. Before, she was off screen for most of a second.
- **Counters land on her:** they used to strike where she was a frame earlier, so the party's counter in Ring hit empty ground. She holds still for it now.
- **Targets:** the mouse picks her or the horse by where you point. Her health is the long bar at the top; the horse's bar hides while they ride.
- **Checked:** the point, butt or hoof is in the fighter at every blow (15 fights of each move); blows are at least 0.54 s apart.
- **Balance** (10 fights each, level 11, party of three): 4 of 10 won at 60% timing, 9 of 10 at 80%.
- **For every boss:** the "your next turn" note is now under the boss's long bar; the bar used to cover it.
- **Until step 9:** a clean block at a Gallop costs 40% Wind. Then it will throw her off.
- **Files:** js/foes/outrider-moves.js, js/foes/outrider-fx.js. **Films:** docs/look/foes/secret56/outrider/.

<a id="torn-edge-2026-12-20"></a>
## The torn edge: all eight enemies, the pull and four songs (plan 54, area 3 act 2, 2026-12-20)

The user: "Use your picks" (Skiff Man A, Surveyor A, Diver C, Anchor Man B, Root Hanger A, Tithe Man C, Chain Gang A, Cold Blades C).
The stand-ins are gone from act 2's fights.

- **The pull:** once a round the wound lifts one fighter or one enemy off the ground. Dust climbs at their feet a round before. They stay up
  through their next turn. Swords do half between high and low; arrows and spells don't care. A lifted fighter does 20% more to what's below.
- **The Anchor Man** can't be lifted, and his chain stops you being lifted too. **The Root Hanger** hangs out of reach until it lets itself fall.
  **The Tithe Man** takes your Focus and gives it back when he's beaten or dazed. **The Cold Blades** guard one enemy from everything but perfect
  presses. **The Chain Gang** is two men on one health bar; at half the short one goes down and the long one drags him and hits harder.
- **The Skiff Man** moves his boat high and low, and fishes a lifted fighter into it for two turns. **The Surveyor** picks who goes up next with
  a chalk cross; a move with every press clean puts it under her. **The Diver** is iron on the ground and takes 60% more hanging on his hose,
  but he swings on it. Under 40% he tears it off.
- **Songs:** "Hold On to Something" (the act's fights, in five), "High Water", "Not on the Plan", "Forty Fathoms". Titles are stand-ins. Checked
  as notes only; nobody has listened to them.
- **Balance** (tools/edgebal.js, level 17, 12 fights each): at 40% timing the pairs and elites are won 67 to 92%, at 60% and 80% all won. Single
  commons were won every time, with about a third of the party's health gone at 40%.
- **Fixed on the way:** a move that ends early on a perfect block (Haul Down, Reach Down, Pressure) crashed the fight; it's cut before the
  engine counts the blow now.
- **Different from the plan:** Anchor Drop is called Moor (the Anchor Man has Drop Anchor), Dead Pull became Double Shift, Turn Aside became
  Both Sides, and the Surveyor got By the Book, Re-measure and Put Me Down.
- **Films:** docs/edge-*.gif. **Files:** js/foes/pull*.js, edge-body.js, tornedge-moves.js, one pair per enemy, js/songs/edge.js.
- **Check:** see docs/open-verdicts.md.

<a id="outrider-body-2026-12-19"></a>
## The Outrider: horse and rider (plan 56, step 7, 2026-12-19)

The user: "The Outrider". Her body and the horse's, and everything they do outside a move. No moves yet (step 8), and she isn't in the game
(`js/foes/outrider.js` is loaded only by tools/film.html and tools/secret56.html).

- **The horse's legs** are solved from where each hoof is, so a planted hoof can't slide (measured: 0 px at all three gaits). Each gait has the
  real order of footfalls: walk four beats, canter three and then a moment in the air, gallop four and then all gathered in the air.
- **Entrance (10 s):** a line of dust along the horizon, a gallop past behind the party, back in front of them at a canter, pulled up, the horse
  rears and wheels round to face them, and she pats its neck twice.
- **Idle (24 s loop):** the horse stamps; she leans down and talks in its ear; it shakes its mane; she lays the lance across her knees while it
  pulls at the bit.
- **Aimed at:** the lance comes down level at you.
- **Hurt, two ways:** a blow on her rocks her back and the horse steps to stay under her; a blow on the horse throws its head up and lifts a
  fore foot, and afterwards she pats its neck. Which one is a film switch (`&orhit=horse`) until step 8 makes them two targets.
- **Fall (6.6 s):** she sags onto its neck, slides down its side, and stands against its shoulder on the lance. It brings its head round to her.
- **Back in the saddle (1.5 s):** a dip, a spring off the lance, her leg over. Nothing uses it until step 9.
- **Different from the plan:** aimed at, the horse stays side-on, because it always is. Reins were added to the picked look.
- **Films:** deleted once seen. `tools/film.html?fight=outrider&arrive=1&gait=walk|canter|gallop` films one gait.
- **Check:** does the horse move like a horse? Is the entrance too long?

<a id="hands-fight-2026-12-19"></a>
## The giant's hands: the whole fight, act 2's boss in area 3 (2026-12-19)

The user: "keep moving". The stand-in (a knight and a dancer) is gone.

- **The right hand strikes:** Drum, Flick, Hammer, Sweep, Pinch, Knuckle Walk. **The left hand writes in the sky:** Written Stone, Written Rain,
  The Pointing. **Both:** Cat's Cradle, Clap (at a quarter).
- **They cover each other:** if one is more than a quarter of its health behind, the other closes over it and takes its hits.
- **Lifted:** Flick and The Pointing put a fighter up in the air. From there, a hit on the left hand's missing finger does double.
- **The fist, at half:** it shuts on everyone and squeezes three times. Enough damage to the cracked palm bursts it open.
- **Song:** "Right and Left", then "Both Hands" (stand-in titles): a low tune and a high one, in turn and then at once. Not heard by Claude.
- **Different from the plan:** the hand on the floor is the right one. Swords do half to the left hand, where the plan had them not reach it.
  Only lifted fighters get the double hit; arrows and spells don't.
- **Strength** (full party, level 15, 100 fights each): 40% of presses well timed wins 2, 60% wins 62, 80% wins 99. About three and a half minutes.
- **Speed:** 8 to 9 ms a frame in the game, the same inside the fist.
- **Fixed on the way:** every boss was announced as "AREA 1 · THE DROWNED COURT"; with auto-battle on, a coach tip opening between turns stopped the
  fight's panels from drawing.
- **Check:** is the fist clear the first time (hit the cracked palm)? Is it obvious that being lifted is a chance? Can you read the bars, side by side?

<a id="moonwheat-stacks-2026-12-19"></a>
## Sheaf of Moonwheat stacks (2026-12-19)

The user: "maybe make the moonwheat stack 3 times? 15 30 45?"

- **New rule:** each attack with a CLEAN hit makes the next heal on that fighter 15% bigger, up to 45%. The heal uses them all up. It was a flat 30%.
- **Counted once an attack,** not once a hit: Ash's three cuts filled all three in one turn, and 69% of heals came at 45%.
- **Shown:** a small wheat icon with the number by the fighter's name, with a hover note and a glossary page ("Moonwheat").
- **Measured** over 282 heals, none wrong: 18% came with none, 18% with one, 13% with two, 50% with three. 28 to 30% more healing overall, about what it was.

<a id="reaper-prizes-2026-12-19"></a>
## The Moon Reaper's prizes checked (2026-12-19)

The user: "make sure the relics are made and correctly in"

- **Tested in the game's own code:** a first win gives the Sheaf of Moonwheat, New Moon and 1 Heartstone. A later win gives 2 Heartstones and no second New Moon.
  A win with nobody reaped ripe gives 1 more. New Moon is never a random find.
- **Both effects measured** over 129 heals, none wrong: the Sheaf adds 30% to the next heal after a CLEAN hit, and New Moon clears one bad status on every 3rd
  heal (every 2nd at +5).
- **New picture** for New Moon in the bags and shops: a sickle with a lamp. It had the plain lantern's.
- **Fixed:** the Archive's page said "He gives these" for every road boss but the Ink Master. Now she, he or they, whoever it is.

<a id="reaper-moon-to-blade-2026-12-19"></a>
## The Moon Reaper: the moon becomes her blade (2026-12-19)

The user: "can we make the transition of the moon becoming her blade look cooler?" (and they like the rest of the fight as it is)

- **Before:** the whole moon shrank to a ball on the end of her scythe, with bites out of it.
- **Now:** she swings the whole moon over on the end of her scythe, and it is carved away as it swings, full to half to its far rim. That rim is
  her blade, as she lands (2.82 s). It is white-hot, and cools from the shaft out to the tip.
- **Tried first:** the moon cut to a crescent in the sky, then the crescent hauled down onto the scythe. The user: "the moon becoming the crescent
  actually being the moment it becomes the scythe, rather than becoming the crescent then the scythe".
- **The camera** keeps the moon and her in view, then nearly all of the blade.
- **Fixed:** the two red strips of light off her hair made a straight red bar across her face whenever she dropped fast, in all her jumps.
- **Strength:** the same. No blow's time changed.

<a id="reaper-whole-fight-2026-12-19"></a>
## The Moon Reaper: the whole fight polished (2026-12-19)

The user: "yeah thats better, can we polish the whole fight now".

- **The camera** works for every move now, not only the big ones: in on her as she gathers, in on the one she strikes, and all three in it
  at every blow of a row.
- **Crescent** ends in a backflip off the top of the cut. **Mill Wheel:** she goes over with the blade. **Double Back:** a somersault into the
  last blow. **Moonrise:** she spins once round, then jumps and drives the scythe's foot into the ground.
- **How she is found:** once she has looked round, she swings the scythe off her shoulder and plants it. 3.95 s (was 3.4).
- **Broken:** she sinks and hangs on her scythe, eyes shut. She used to stand there as if nothing had happened.
- **How she falls:** the scythe flies up out of her hands, turning over, and lands stuck in the ground by its point while she sits down. 3.6 s (was 3.2).
- **Strength:** the same. 60% of presses well timed wins 42 of 100, 80% all 100. No blow's time or strength changed.
- **Check:** does the camera ever get in the way of a block? Is it too much movement for the small attacks?

<a id="reaper-flips-2026-12-19"></a>
## The Moon Reaper: Harvest Moon and Round the Field move like her ultimate (2026-12-19)

The user: "better keep going", after Moon Scythe's new movement and zoom-ins.

- **Harvest Moon:** she somersaults up to the moon and turns over again into the dive. She goes over her own planted scythe into the second
  cut, up and over into the slam, and home in a backflip. Blows at 2.65, 3.45 and 4.3 (were 2.5, 3.15 and 3.85).
- **Round the Field:** she flips on the way in. One cut flips her into the next, that one spins her into the one after, and she goes round
  the end of the row in the air. The jump home over the party is a somersault too. Blows at 2, 2.55, 3.1, 4.06, 4.61 and 5.16 (the last was 4.85).
- **The camera** comes in on her as she gathers and where she hangs, steps in on each blow, and has all three of them in it before each block.
- **Strength:** the same. A party that times 60% of its presses well wins 45 of 100, at 80% all 100.
- **Check:** can you still read each block while she is flipping?

<a id="hands-drafts-2026-12-19"></a>
## The giant's hands move (2026-12-19)

The user picked look B ("B, the Taken"). The body is real now, in the fight's own stage, but only in the film tool, not in the game.

- **Posable:** each fingertip is put where it should go and the joints follow, so a finger lands on the fighter it is after.
- **Four draft attacks:** Drum (a finger for each of you, in the order they lifted), Flick, Hammer, and Written Stone (a letter in the sky; the floor
  lifts the one standing on it).
- **The sky hand pulls up out of the way** while the other one attacks.
- **Speed:** 5 to 6 ms a drawing for the right hand and 2.5 for the left. The Black Sun takes 7.8 and the Glutton 5.1.
- **Check:** are they heavy enough, and can you read each wind-up?

<a id="heartfire-no-charge-2026-12-19"></a>
## Ash never stands and charges (2026-12-19)

The user: "i dont want ash to have the qte that requires him to hold charge", then "heartfire or anything like heartfire". His presses were all taps
already (none has `input: 'hold'`), but some moves made him stand charging first. Damage is the same on all of them.

- **Heartfire:** runs straight into the thrust. The press is 0.6 s in (was 1.6), with no charging blade.
- **Backdraft:** the fire is drawn into the blade during the run in, with no crouch. Presses at 0.62 and 1.12 s (were 1.08 and 1.58).
- **Hearthguard:** the blade catches as he jumps. Presses at 0.74 and 1.26 s (were 1.0 and 1.52).
- **Sunbreaker:** the wait between its two presses is 0.54 s (was 0.9).
- Not changed: the charge-ups that open his ultimates and pair moves, which are the big cinematic moments.

<a id="rivals-sword-2026-12-19"></a>
## The Rival's Sword, a weapon for Ash (2026-12-19)

The user, on Ash with two swords: "now it feels tacked on, maybe just give him the sword as an equip? not as a dual sword". So he keeps
one sword, his swings are the ones he had, and the rival's is a weapon (js/rivalsword.js).

- **How he gets it:** the first win against the rival in area 3 (duel 3), alone or with the party. It goes straight home, so a fall later in the
  run can't lose it. Never found, sold or made.
- **Stats:** STR 32, SPD 2, Legendary.
- **Effect:** land every press of an attack perfectly and it throws a wave of fire and lightning through every enemy, for 25% of the damage the attack did (40% at +5).
- **Look:** broad, gold, white-gold light and Ash's red side by side down the middle, a curled guard. Its own item picture.
- **Two embers in one sword** (the user: "it should have the same electricity but mixed with fire to show their two embers combining"): Ash's fire,
  a redder red, with the rival's own gold lightning through it. Arcs on the blade, lightning laced through every cut, bolts out of each hit, and
  the wave is the rival's crescent of light with Ash's fire pouring off its back. (The rival's glow round the blade is left off: it hid the sword.)
- **Cooler** (the user: "make it look cooler and yeah keep going"): at rest it is one broad gold blade. When he attacks it opens down the middle
  into two halves with both fires in the gap, the guard's arms swing up, and light runs on past the point. It shuts after the last cut. The wave
  starts as two crossed crescents, his red fire and the rival's gold light, that turn into one; it leaves a line of fire on the ground, and
  fire and a bolt stand up on each enemy it meets.
- **How he hands it over** (plan 52 scene 6, js/rival3-rest.js): plays once, after the first duel 3 won, before the spoils. First built as a quiet
  scene ("It wants to rest"); the user: "make the cutscene more epic for getting the sword. dialogue still feels very AI. give it life". Now: the
  sky's lightning snaps one of the bridge's chains, the rival gets in front of everyone and his sword won't light, so he throws it. Ash jumps,
  catches it in the air, both embers light, and he cuts the next bolt in half. Then they argue about it. New lines throughout. He stays on the bridge,
  alive, and it is a loan. Its own music: "Both of Them" (rival-catch in js/songs/boss-rival3.js), his tune and First Light together, starts as it lights.
  `tools/bridgeway.html?id=rest` shows it. Space can't skip over the throw by accident; Shift still skips the scene.
- **Two swords shelved** in docs/shelved/two-swords, with the skill (Flint and Steel) and the ultimate (Carry It Home) that needed both.
- Checked: tools/check.js, key timing, and the real game (won duel 3, equipped it, fought three enemies). `&rswear=1` on tools/film.html shows it.

<a id="two-swords-2026-12-19"></a>
## Ash with two swords: the look, a skill and an ultimate (2026-12-19, shelved the same day)

Plan 52 section 5, on "Start two swords". For a look: nothing in the story turns it on yet (Bank.story.twoSwords; ?two=1 in the
address shows it).

- **The look:** his own sword in his right hand, the rival's gold one in his left, in every pose. The timing, reach and damage of his old moves are the same.
- **One sword at a time (second try, same day).** The user: "needs a more thought about pose and swinging the swords should be a one at
  a time type deal right? study kirito from sao". He stands wide and low, the gold one low in front, his own held high behind his
  shoulder. Every cut belongs to one sword (LEADS in js/twoswords.js: red, gold, red); the other waits, and each cut's end is the
  other's wind-up. Only the one that cuts leaves a trail and fire. Finishing hits take the sword that did not make the last cut.
  (What was wrong: the 2-sword wind-ups were never used. Plans 62 and 63 play gatherA63 and the like, which fell to the old rule,
  both blades side by side. And both blades drew a trail in every cut.)
- **Flint and Steel** (skill, 3 Focus): the gold sword holds them, his own is dragged down its length in a sheet of sparks, then
  the gold one is ripped up out of them. Three presses. A clean last press: Vulnerable for 2 turns. All clean: his own struck once
  across the gold one, like a match.
- **Carry It Home** (ultimate, every enemy, Burn): he cuts in among them (red, gold, red), goes up on a red wing and a gold one, dives home
  through them all, and the two fires he left rise as one bird.
- Both names are stand-ins.
- Checked: key timing, the fight in the real game with one and two enemies, three of his pair moves with two swords. Not done:
  a second scabbard for walking and camp.

<a id="the-climbs-six-2026-12-19"></a>
## The Last Climb, filled in: three more commons and the three elites (2026-12-19)

Plan 54, build step 2, the rest of it, on "Build the next six". No stand-ins are left in area 3 act 1.

- **The Chain Warden:** locks one of you to his chain. That fighter can't be swapped out, and he hits nobody else. Block his Yank
  perfectly, or daze him, and the lock opens.
- **The Bead Counter:** counts your mistakes. Every press that isn't clean lights a bead, up to ten, and Reckoning Up hits as hard
  as there are beads lit. A move of yours with every press clean puts three out.
- **The Lamp-tail:** after two perfect blocks it learns to fake its dive. Watch the tail: lit, it's coming; dark, it's going to stop.
- **The Sweeper (elite):** sweeps the embers into a heap behind her. At five she lights it and it comes across at all of you.
  The heap can be hit, and what flies out can be caught.
- **The Roped Man (elite):** ties himself to one fighter, and whatever throws one of them back throws the other too. A perfect
  block by that fighter pulls him over. A string of two or more presses, all clean, cuts the rope.
- **The Glutton (elite):** an old Glowmaw the size of a cart. It starts with three embers inside it and its three biggest moves
  each burn three. A perfect block makes it cough one up.
- **Music:** one fight song for the act and one for each elite (js/songs/climb.js). The titles are stand-ins.
- **Where:** five early fights, seven late ones, and three elites.
- **Balance** (tools/climbbal.js, full party, level 15, 24 fights each): at 40% timing the elites are won about 80 to 90% of the
  time, at 60 and 80% always, in about 45 to 105 seconds. The commons are won nearly always; pairs leave about half health at 40%.
- **The Cinder Picker's and Glowmaw's fights were 2.5 times too long, and are fixed.** The balance tool started every enemy at 40%
  health, so the last build's numbers were wrong in the game itself. Their health is down to what the tool meant.
- **Found and fixed on the way:** a fight with the Sweeper could go on with nobody left to fight, when she fell with her heap
  still standing. Being tied to the Roped Man had no icon, which stopped the game drawing.

<a id="falling-embers-2026-12-19"></a>
## The Last Climb's own enemies: the first two, and the falling embers (2026-12-19)

Plan 54, build step 2, on "ill go with ur recs" (the looks: Cinder Picker B, Glowmaw A, Chain Warden A, Bead Counter B,
Lamp-tail C, Sweeper A, Roped Man B, Glutton A). This build has the first two; the other six are still to come.

- **Falling embers:** one comes down as the fight starts and one more each round. On your turn, C (or a click) catches one:
  clean gives 2 Focus, in time gives 1, a miss burns your fingers. It doesn't use up the turn. Whatever is left, the foes take.
- **The Cinder Picker:** scoops an ember off the floor into her pan and swings it at you, flings a full pan at two of you, swings
  the pan flat when it's empty, or lobs one she was carrying. A perfect block of the scoop spills it.
- **The Glowmaw:** snaps twice, or eats an ember and then bites; each one lights a rib and makes its bite stronger. With ribs
  lit it can slam them into you, and with all three lit it breathes fire along the whole party. A clean string makes it cough one up.
- **Where:** area 3 act 1's common fights, five of them, in place of the two Storm Kite stand-ins.
- **Balance** (tools/climbbal.js, full party, level 15): the pairs are won about 93% of the time at 40% timing and nearly always
  at 60 and 80%, and leave about 55, 75 and 90% health. No single unblocked move takes a full bar.

<a id="rival-duel-3-2026-12-19"></a>
## The rival, round three: the last bridge (2026-12-19)

Plan 54, build step 1, on "continue the rival 3 fight and execute the plan". He is area 3 act 1's boss now, in place of the
stand-in. Alone or together, chosen at the bridge.

- **The bridge:** nine lanterns, marked along the top. Blows you don't block push you back; locks, breaks and clean strings
  push him back. Off the near end, you lose. At the far end he is cornered: no traps, and he breaks faster.
- **The trap:** his free hand on the scabbard means the first press must be CLEAN. Clean breaks the trap; only good, he
  answers with Not Today. His first pose is always a trap, so everyone meets it. Simon explains it once; Tess explains the bridge.
- **Blade locks:** a clean block on a heavy blow locks the swords. Three presses, two clean to win. He talks in every lock.
- **Round 2:** Bring It Down drops the bridge through the clouds into the storm, with five lanterns left. His ember turns on
  him: it drags, it gives his lies away, and it saves you once.
- **Round 3:** he grabs the ember's sword and fights with two. Left and Right, Against the Grain, Sundown.
- **One Cut:** his last bit of health only goes this way. Always Ash, one tight press, no music; the others step back to the rail.
- **Songs** (stand-in names): "Turn Round", "Through the Clouds", and "Small Fire" after the win.
- **Wins, 150 test fights each, usual gear at level 15.** Alone: 4% at 40% timing, 61% at 60%, 93% at 80%. Together: 26%, 85%, 100%.
- **Not in yet:** the scene after it (he gives you his sword) waits for Ash's two-sword look.
- **Check:** does losing by ground feel fair? Can you see the hand on the scabbard in time? Is One Cut's press too tight?


<a id="moon-reaper-more-2026-12-19"></a>
## Moon Scythe: she moves, and the camera moves with her (2026-12-19)

The user: "by more anime i mean more movements, cooler, tasteful zoom ins etc". She used to spin on one spot for three of the four hits.

- She somersaults up to the moon, plants her feet on it and hauls, kicks off it into a backflip, and lands in a long slide on one hand.
- Then she runs in and cuts across everyone, flips over their heads, cuts across from behind, flips back over, cuts up through them
  into the sky, and turns over once more into the dive. Hits at 4.2, 5.35, 6.5 and 8.35 s (about 0.7 s longer in all).
- The camera goes in close on her as she gathers, pushes in slowly while she pulls, closes in on the landing and at the top of the
  last leap, and steps in on each hit. It is wide again before every hit, so the whole party is always in view to block.
- `MRP_ROLL` (reaper-moves.js) says when her whole body turns over; her blade and its trail turn with her (`state` in reaper.js).

## Moon Scythe, more anime (2026-12-19)

The user, on her ultimate: "could be more anime". Only how it looks; its hits and timing are the same.

- The moon swells to nearly twice its size behind her, and she is a dark shape against it as she pulls.
- Flat ink impact frames (black, crimson, gold) as the moon tears loose and as it lands, everyone in silhouette.
- Speed lines as she coils, pulls and comes down. Rocks float up out of the ground while she hangs over the party.
- A gleam runs down the blade at the top of the last leap and the clock drags. It catches on every cut and nearly stops on the last.
- The last hit cuts the picture in two, one half slipped past the other, until it closes. The blast and the swings are hard-edged
  shapes in three flat tones.
- The ink frames, speed lines, cut picture and slowed clock are off with reduced motion. All of it is at the end of js/foes/reaper-epic.js.

## The Moon Reaper's ultimate: Moon Scythe (2026-12-19)

The user: "keep going, give her an ultimate move too".

- **Moon Scythe** (`mrpLast`): once a fight, after Moonrise, at 28% health or under. She leaps up, hooks her scythe over the moon and
  pulls it out of the sky. The moon is her blade until it breaks. She turns with it three times, quicker each time, then
  leaps and brings it down. Every hit is on everyone at once and takes one press for the whole party (`mrpGroup`).
- The blade itself goes through all three fighters on every hit. With fewer left standing she moves over to where they are.
- The sky has no moon while she holds it. After the last hit its pieces fly back up and it is whole again.
- Its own effects (end of js/foes/reaper-epic.js): the cracks, the moon cut to a crescent on the way down, the moon blade and its
  trail, everything loose on the ground turning with her, the burn in the ground, the pieces. Its own camera, and a groan of stone.
- Balance, 100 fights each: a 60% party wins 40 (it was 50), an 80% party 100.

## The Moon Reaper: two more attacks and more effects (2026-12-19)

The user: "okay add more cool effects and attacks".

- **Double Back** (`mrpDouble`, one fighter, three hits): a cut as she runs past, one from behind on the way back, then a leap down on
  them. The first two cuts stay in the air as thin moons, and the third breaks them all at once.
- **Round the Field** (`mrpRound`, after Moonrise, the whole row, two hits each): the moon goes black and she runs a lap round the
  party, cutting each from the front and then from behind. Wheat comes up along her lap and is let go as she leaps home over their
  heads. From behind she leaves a seed on whoever has no wheat. It follows each Harvest Moon, and the next harvest always waits a turn
  after it.
- **On everything she does:** each cut hangs in the air and breaks into pieces; blue afterimages when she is fast; two red ribbons of
  light off her hair.
- **Fixed:** her skirt shot up into a black spike after she had travelled. Its pose channel was called `fly`, which the view fills in
  itself with a flier's wingbeats. It is `flo` now.
- **Balance** (100 fights): a 60% party wins 50, an 80% party 99. It was 35 of 60 and 58 of 60 before the two attacks.

<a id="moon-reaper-blade-2026-12-19"></a>
## The Moon Reaper hits with the blade (2026-12-19)

The user: "she should be hitting with the blade of the weapon when its enlagred and not the hilt". She stood so close that the shaft
crossed the fighter and the blade went by behind them, in 8 of her 9 blows.

- She stands 11 to 28 px further off (`reach` in js/foes/reaper-moves.js), and five poses were turned so the blade goes through the
  fighter's chest at the blow: Reap, the three of Harvest Moon, Mill Wheel. Sowing Cut, Broadcast and Crescent needed only the distance.
- While the great blade is in somebody it is drawn just behind them and its glow goes down, so they are never hidden.
- Harvest Moon's slam has no trail of its own now: the blade is big enough, and the trail was a different size from it.

<a id="moon-reaper-polish2-2026-12-19"></a>
## The Moon Reaper, polished: the rest of her (2026-12-19)

The user: "keep it up". Looks only; when her blows land has not changed.

- **Moonrise:** she stood still for two seconds. Now she goes down low and lifts the scythe slowly, and the moon comes up with it. She
  goes up on her toes and strikes the foot of the scythe on the ground, and the wheat comes up on that. The white flash over her is gone.
- **Standing by:** her weight goes from foot to foot, the wind takes her hair and skirt, and now and then she looks along the blade.
- **Hit:** she gives at the waist and the scythe is knocked back (`hurt`, js/foes/reaper.js). She hardly moved before.
- **Found on the road:** she turns round, where she used to flip over in one frame.
- **Beaten:** the scythe jumps once off the ground, her head sinks, and the dust is behind her.
- **Harvest Moon:** the great blade keeps its size on its way up for the slam. The light off it is cut at the ground she stands on.
- **Sowing Cut, Harvest Moon:** drawing the blade back leaves no light; only the cuts do.

<a id="moon-reaper-polish-2026-12-19"></a>
## The Moon Reaper, polished (2026-12-19)

The user: "looking better, more polish". Looks only; when her blows land has not changed.

- **She runs:** her legs go by the ground she covers (`mrpStride`, js/foes/reaper.js), so her feet no longer slide. Small dust at each step.
- **Two ways home** in place of one stiff hop: a leap back with the scythe going once round and a landing that gives (Sowing Cut,
  Crescent, Harvest Moon), or she turns her back, runs, and turns round again (Broadcast, Mill Wheel, Reap). Up to 0.4 s longer.
- **Crescent:** one long run in, with no stop in the middle.
- **Reap:** she leans back against the slide between cuts. The mark on the floor is a thin line, not white blocks.
- The light comes off the blade only while she is attacking.
- **Check:** does the way home take too long?

<a id="moon-reaper-body-2026-12-19"></a>
## The Moon Reaper goes to whoever she hits (2026-12-19)

The user: "just having a projectile move from player to player is overdone, the attacks should naturally incorporate movements
that include all the characters being hit if its a multi hit, otherwise dont do it", and "study scythe evie for some cooler
movements too ... just more natural movements".

- **Nothing travels along the row by itself any more.** The thrown seed, Reap's running light and Harvest Moon's ground light are gone.
- **Broadcast:** she throws the seed up over herself, then spins down the row. The blade goes round with her and cuts each of them.
- **Mill Wheel:** the blade bites, its weight throws her up and over it, and it comes down on the next one.
- **Reap:** one long low slide past everyone with wheat, the blade out through them. The field falls as she goes by.
- **Harvest Moon:** down off the moon on the first, the big blade pulls her right round into the second, and a slam on the third.
- **Sowing Cut and Crescent:** the first cut carries on past her and comes back as the second; she hangs in the air, then lands low.
- They are hit in the order they stand, from either end, so she never doubles back.
- Balance after it (60 fights each): a 40% party wins 1, 60% wins 28, 80% wins 60.
- **Scythe Evie:** her videos could not be watched from here and the wiki was closed, so this uses only Nexon's own words: the
  scythe never stops moving, it goes through a crowd "like a field of wheat", and the one-two ends in a slam.
- **Check:** do the turns and the vault look natural at full speed? Is each block easy to time?

<a id="moon-reaper-flashier-2026-12-19"></a>
## The Moon Reaper, flashier (2026-12-19)

The user, after seeing her fight: "make it cooler and more flashy/more vfx". Looks and sounds only: damage and timing are the
same. New file js/foes/reaper-epic.js, on top of reaper-fx.js.

- **Every swing:** a wider, longer trail with a white edge, and grains of light thrown off the blade.
- **Sowing Cut:** a line of light along the ground, shoots springing up beside it, a crossed cut on the hit.
- **Broadcast:** each handful is a comet, and bursts into a fan of shoots where it lands.
- **Crescent:** three moons stand up out of the ground, one behind the other.
- **Mill Wheel:** four blades of light on the shaft, with the wind going round them.
- **Reap:** the stage goes dark, a field of moonlit wheat comes up right across it, her blade doubles in light, and one cut
  takes the top off the whole field.
- **Moonrise:** a bigger moon, shafts of light, and gold wheat spreading out from under it. Gold grains drift up for the rest
  of the fight, and she has a soft gold light round her.
- **Harvest Moon:** a field of gold, a blade three times the size, and a cut that goes through the moon. It hangs in two halves
  for a second, then closes.
- The camera stands back for Reap, and stays back longer for Harvest Moon.
- "make sure when it grows, it doesnt show the origianl scythe": the blade itself grows now. The normal one is hidden while
  the big one is out (Reap, Moonrise, Harvest Moon), and comes back when the light has shrunk to its size.
- **Check:** is it too much at any point? Can you still see who is hit and when to press?

<a id="moon-reaper-2026-12-19"></a>
## The Moon Reaper, an optional boss (2026-12-19)

The user approved her look with "Build her fight". Plan: docs/plan/67-the-moon-reaper.md.

- **Who:** Selka (stand-in name), a farm girl with a scythe taller than she is, on the Storm Ridge at night (act 5, all five
  fighters met, half of all runs). Nothing grows on the road, so she plants wheat on people.
- **Her rule:** her light hits plant wheat on a fighter. It grows each time her turn comes: seed, sprout, ripe. Reap hits only
  fighters with wheat, harder the riper it is, and heals her for ripe ones. A CLEAN hit on her cuts your own wheat back a step;
  a CLEAN block plants nothing; breaking her clears everyone's.
- **Moves:** Sowing Cut, Broadcast, Crescent, Mill Wheel, Reap, Moonrise (half health), Harvest Moon.
- **Prizes:** Sheaf of Moonwheat (after a CLEAN hit, the next heal on that fighter is 30% bigger), New Moon (Celestia's relic
  lantern: every 3rd heal clears a bad status), 1 to 2 Heartstones (one more if she never reaps anyone ripe).
- **Songs:** "Gleaning", then "Harvest Moon" from Moonrise.
- **Fixed on the way:** the Storm Drummer never got his own map icon after being fought (his file loaded too early), and his
  prizes weren't on his card at the Gate. tools/playroad.html had no boss songs.
- **Check:** does the wheat read at a glance? Is there enough time to cut it back? Is Harvest Moon fair at your timing?

<a id="ash-old-drawing-2026-12-19"></a>
## Ash's old drawing deleted (2026-12-19)

The user, after a design sheet showed the wrong Ash: "can we delete any of that old drawing/make sure it isnt ever
refrenced again".

- **Gone:** `ART.hero`, its poses, rig, maps and colours, the `heroLook` setting, the stand-in poses other files made for
  it, and tools/look.html (its approval page). js/hero.js keeps only the helpers other fighters share.
- **Ash's kit now names `heroGC`**, so anything that looks him up gets the real one. `node tools/check.js` stops if any
  file in js/ or tools/ names the old drawing again.
- **Same as before:** all 369 poses and every move's timing. Last Ember, Twin Embers and the counter keep their old fire
  positions and frame rate, written down as plain numbers (`ASH_SWING_AT`, `COUNTER_SH`, `ASH_CRESCENT`).
- **Looks different:** effects that hit Ash now land on his body, 9 pixels lower (they were aimed at the old, taller
  drawing, so they went off above his head).
- tools/beats.html loads the whole game again (it had stopped working); `?who=duelist` shows another fighter.

<a id="whole-run-audit-2026-12-19"></a>
## Three small area 3 fixes from the whole-run audit (2026-12-19)

The user asked for the whole game read start to end and a list of what 1.0 still needs, then: "Fix the small ones".

- **Area 3's experience:** `LV_XP_AREA` (js/levels.js) had no entry for area 3, so its foes gave area 1's amount, half
  of area 2's. Now 4 (twice area 2's, as a level at 15-19 costs about twice one at 9-13). Not measured with whole runs:
  that waits for area 3's own foes (plan 52, step 11).
- **"(stand-in)" out of area 3's boss names** (js/area3.js): the fight header printed it. They still carry `standIn: true`.
- **1 to 4 on the run map** no longer start a practice fight in the middle of a run (js/main.js). Practice is at the Yard.
- **Not a fault after all:** area 3's rival already fights with duel 2's moves (`rv2Fight` takes any area from 2 up).
  Only duel 2's scenes and the alone/together choice are tied to area 2, and the Stranger's scenes to area 1; both are
  left until duel 3 and fight 2 are built.
- Also: js/main.js had lost its CRLF line endings in the working copy; put back, so its diff is readable again.

<a id="master-fight-shelved-2026-12-19"></a>
## The master's fight taken out (2026-12-19)

The user, after the rebuild from the seven reference sheets: "lets scrap this fight". Asked how much: the whole fight,
keep the files, nothing in its place for now.

- **In the game:** no fight with the master. Home from area 1's last boss goes straight to the homecoming, and area 2 is
  at the Gate once area 1 is cleared (area 3 once area 2 is), as before plan 53. "The yard" row at the Gate is gone. He
  is still in the Yard, the lessons and the scenes.
- **Gone with it:** the four yard scenes around the fight (mtAskAgain, mtStandUp, mtGoodEnough, mtYardLost), his three
  songs, his lines under the move names, his row in tools/area2bal.js, his entries in tools/review62-list.js and
  tools/lead62-boss-a.js.
- **Kept, in docs/shelved/master-fight/:** plans 53, 64 and 65; js/ (mastertest.js, the ten js/foes/master*.js files,
  both song files); tools/ (master.html, master-war.html, master64.html, master65.html, mpose.html, scene-master.html,
  mk64.py, mkwar53.py); look/ (the films, poses and the user's seven reference sheets). None of it is loaded.
- **Left alone:** "Five back" still ends on "Ask me again when you can stand up straight." and the Gate scene for area 3
  on "Tell you when you're back." Both read as him putting off the question about the sky. Saves keep masterMet,
  masterWon, masterLost and masterKit; nothing reads them.
- The older entries below about plans 53, 64 and 65 are history: the files they name are in the shelf folder now.


<a id="storm-drummer-2026-12-19"></a>
## The Storm Drummer, an optional boss (2026-12-19)

The user: "Design an epic secret boss and build the whole thing". The first build was a huge kneeling giant in chains.
The user: "I wanted something more like pixel art like the six shot or ink master or nobody", then, shown three
human-sized chained looks, "no like just give me a new epic cool boss". The giant is removed. Plan: docs/plan/66-the-storm-drummer.md.

What is new:
- A festival drummer by the road in the Ash Flats, drawn the way Six-Shot is. Five small drums in a ring on his back.
- His rule: every hit that gets through lights a drum, and he hits 10% harder for each. At five he plays Five Thunders
  on everyone. A CLEAN block puts a drum out; breaking him puts them all out.
- Six moves. Every bolt is led by its drum: the drum flashes, a thread of light goes up, the bolt lands.
- Prizes: His Spare Stick (keepsake: every 3rd clean block gives everyone 1 Focus), Thunderhead (hero relic sword),
  Heartstones, one more if he never reached five.
- Two songs with the big drums in front: "Keep Time", then "Five Thunders" once all five have been lit.
- The FIVE DRUMS lesson, a tell line for every move, his own map icon once fought.

To check (nobody has played him by hand):
- tools/playroad.html?event=drumman
- Does he look like he belongs beside Six-Shot and the Ink Master?
- Is putting drums out with clean blocks fun, and is five the right number?
- His voice in the event. The name is a stand-in.

Checks run: tools/check.js; both songs pass tools/songcheck.js; every move, the entrance and the fall filmed and read frame by frame.

<a id="master-body-2026-12-18"></a>
## The Master gets a body that moves (2026-12-18)

The user: "why cant we get ink master level animations", then "Redraw them".

Why he fell short: the Ink Master is drawn on a fighting body with poses made for each move. The Master was still the
town-keeper drawing: a fixed torso picture, a head, and legs that only skew. Every pose stood bolt upright over the middle
of his feet, so a wind-up and a hit had the same body and only the stick moved.

- **His body can lean and carry its weight** (js/foes/master.js). New pose channels: `lean` (shoulders and head ahead of the
  hips; the torso picture is sheared by rows and the arms go with it), `hx` (the hips carried over one foot while the feet
  stay on their spots), `ffy`/`fby` (a foot lifted). The legs are still the town picture (jointed legs were tried: at his
  size, under the wide trousers, he looked like he was kneeling). The blend moves these with the body, ahead of the hands.
- **All 36 fight poses re-posed** with where his weight is: back on the back foot to gather, over the front foot to hit,
  a longer back leg in the lunges (the table WT in master.js). The young him takes them as they are (his poses are copies).
- **No frozen wind-ups.** From reaching a gathered pose to the cut he keeps sinking into it slowly (m64Sink, in m64Cut).
- **Three Doors' low cut is a cut now.** It started from nearly the pose it ended in. The hands now come in to his hip
  after the high cut, then sweep out low.
- **A viewer that shows him in place**: tools/mpose.html. `?f=pose~pose;lean=5~a>b@0.5` draws poses big; `?mv=m64Doors
  &from=2.2&to=5.5&ev=0.05` plays a move's own keys frame by frame with the landings marked. The game films kept
  panning off him, which is how the mirrored paths and the dead low cut went unseen.

Second pass, same day (the user: "Carry on"):

- **His walk is a step.** The foot that travels comes off the boards mid-pace, his body rises over the standing leg and
  his shoulders roll toward the step (the walk branch of the blend). Longer strides in Low and High.
- **Lock is a brace, then a drive.** The two poses were nearly the same. He now stands upright and braced, then drives
  in over a long back leg on each press.
- **Crossing and Long Draw no longer freeze** in the lunge for two seconds. He sinks, then rises out of it with the sword
  coming down to his side (m64LdRise), and the cut opens as he gets there.
- **He strikes from 9 px further back** (reach +9 on every move, old and young, and on his own paths): the new lunges put
  him on top of the fighter.
- Seen in the game with the new body: the young him (Low, Hip), Come Here, Lock, Crossing. Not looked at: Kindling,
  One Lesson, the cutscene, his entrance.

Checks: tools/check.js clean but for the three older Come Here notes; tools/keytiming.js run after. Balance not re-run
(no damage or press times changed, but Lock's drive now arrives at the press instead of 0.3 s before it).
Films: docs/look/foes/master/plan65/ rising-cut, three-doors, first-cut, falling-cut, ash-row, two-draws, lock, crossing,
long-draw, down-the-row, young-low (.gif). Verdict: waiting.


<a id="master-ash-doors-2026-12-18"></a>
## The Master: Ash Row remade, Three Doors smoothed (2026-12-18)

The user: "ash move still makes no sense, rework it. make the animation for the third gif smoother" (Three Doors).

- **Ash Row, remade (twice).** The flat sweep from one spot is gone: it hit fighters across the stage with nothing near
  them, and its fire was drawn at his own sword. A first remake (he stays put, a crack runs along the floor to each of them)
  was turned down the same day: "just have him move for ash move". Now he walks to the nearest fighter and makes one flat
  two-handed cut, takes a quick step to the next and cuts, and so on, nearest first. Each cut leaves a line of ash hanging
  across that fighter. After the last cut the lines catch fire one after the other in the same order (the fire blows).
  Wood blows are 0.8 s apart (were 0.45), the fire starts 0.7 s after the last, 0.45 s apart.
  New: path 'ash' (m64PathOf). The tell: "cuts each of you in turn. Then the cuts catch fire".
- **He had his back to the party on every path of his own** (the user: "hes facing the wrong way"). m64Path turned the
  path's facing round (`flip: !o.flip`), but his poses already face the party with fl: 1. So in Ash Row, Down the Row,
  Crossing, Long Draw and One Lesson he was drawn mirrored: the wind-up pointed at the party and the cut went away from
  them. Fixed in the two lines of m64Path. None of the earlier look-overs caught it (the sheets were too small).
  Ash Row's ash lines are also centred on the fighter now (they hung where the blade had been, off to one side).
- **Three Doors, smoothed.** Each cut went through and then snapped back to its contact drawing in 0.07 s; he froze for
  0.3 s between the high cut and the low one; the pull back for the thrust was quick, then a dead hold. Now each cut stays
  where it went through to, the high cut drops and scoops into the low one without stopping (m64TdDrop), the sword is
  drawn back for the thrust in one slow pull, and the raise at the start takes 0.32 s, not 0.2. Blow times are unchanged.
  Come Here in Low keeps its own quick versions of the two cuts (highQ, lowQ).

Checks: tools/check.js (Three Doors clean), tools/keytiming.js 56 moves, 0 faults. Balance not re-run (same damage; Ash Row's presses are further apart).
Films: docs/look/foes/master/plan65/ash-row.gif, ash-row-fire.gif, three-doors.gif, down-the-row.gif. Verdict: waiting.


<a id="master-review2-2026-12-18"></a>
## The Master, the rest of the look-over (2026-12-18)

Close-up sheets of every move not looked at yet, with every block missed (gskill=0): Three Doors, Down the Row, Crossing, Two Draws,
Lock, Falling Cut, Ash Row, Kindling, One Lesson, and the young him's Low, High and Both of Us.

- **Craters piled up.** Three Doors left three craters on one spot, a black knot of cracks under the fighter. Now one crater to a
  spot: a second blow there deepens the one that is there and keeps it longer. The cracks are the floor's own deep violet, not black.
- **Ash Row hit the far ones with nothing near them.** Ash is thrown along the boards from his blade to each of them in turn, and a
  flat white stroke crosses each one as the sweep gets there.
- **He was simply there when the fight opened.** His own entrance (ARRIVE.master, master64-fx.js): he stands as he does in town,
  hands on the grip and the point planted; lifts the sword free; sets the point down in his low guard, and one board cracks.
- Looked at and left alone: Crossing, Lock, Two Draws, Falling Cut, the young him's High. One Lesson's long hold is the five key
  presses (the sheet had the interface off).
- Not looked at closely: Come Here, the scene between the halves, the quiet move, the ending.

<a id="master-moved-2026-12-18"></a>
## The Master's test moved to after area 1 (2026-12-18)

The user: "he should be the fight between area 1 act 3 and area 2 act 1, which means actually it should be a fight with all 3 acts of boons".

- **Where it is now.** Home from area 1's last boss, the first time: a new short yard scene that evening ("Ask me again when you can
  stand up straight."), the next morning's scene as before, then the fight. Win and area 2 opens; lose and the Gate has The yard to try
  again. Area 3 now opens on area 2's clear alone. "Five back" no longer starts the fight; its last line stays as it was.
- **What the party brings.** Before, the fight gave everyone their starting numbers (no levels, no gear, no boons). Now each fights with
  their levels, what they wear, and the boons of the run that cleared area 1. Those boons are kept (Bank.story.masterKit), so a later
  try has the same ones.
- **Balance.** Health 20000 to 12000, STR 58 to 44, for a level 8 party (was 14). tools/area2bal.js 60 master: 60% timing won 9/60,
  70% 28/60, 80% 51/60, fights about 5 and a half minutes. The test party has no boons or gear, as for every other boss.
- **Old saves.** One that had already set out for area 2 is past him.
- Checked in the game with writing off: the Gate shows area 1 only, the homecoming starts the scene, the fight starts with levels,
  gear and boon effects, no console errors. Not played from area 1's boss to the win scene by hand.

<a id="master-plan65-2026-12-18"></a>
## The Master: the young him (2026-12-18, plan 65)

The user: "Make it more epic but something along the lines of A", then "3 and start building". New files:
js/foes/master65-moves.js and js/foes/master65-fx.js. Plan: docs/plan/65-the-young-master.md.

- **He Steps Out**, about 12 s, no presses, straight after One Lesson: the yard goes grey; the young him steps out of
  the old man; a close-up of his face and a glint down the steel; one cut across the whole picture, which comes apart
  along it; it snaps back with a crack and a wall of wind; the old man kneels at the edge: "...Go on, then."; gold
  runs up the steel and his name comes up.
- **The young him:** his own health (7000), no Guard. Before every move the old man calls it: Low (a rising cut at
  one), Hip (two draws at two), High (the steel, then gold fire). He never feints. Each cut lands a beat late: block
  on the hit, not the swing. The call comes later as his health drops.
- **All Three** at half his health, **a move with no call** at a quarter, **Both of Us** at 10% (the old man gets up
  and they cut together, steel then wood). "Enough." The young him walks back into him, and he yields.
- Balance (tools/area2bal.js, level 14): 60% 4/60, 70% 30/60, 80% 48/60.
- Films: docs/look/foes/master/plan65/m65-scene.gif, m65-hip.gif, m65-both.gif.
- **Again.**: after a Low, Hip or High (from 80% of his health) the old man may say "Again." and the young him makes
  the same move from a much shorter stillness. Film: m65-again.gif.
- **His song,** "Go On, Then." (js/songs/boss-master-young.js): silence from the grey until the gold, then his tune in D
  minor with a bell and a horn note for each call; First Light on one violin; organ and choir at the end.
  Listen: docs/look/foes/master/plan65/young-master-theme.mp3.
- The steel no longer shrinks to a stub and snaps back when a cut passes the floor (js/foes/master.js, m64Floor).
- One Lesson hands its turn straight to the scene (master64-moves.js).
- **The aftershock** (both halves, master64-fx.js, m64Quake): a blow of his that gets through presses a crater into the
  boards under the fighter, with cracks, a ring of dust and stones, and a second smaller thump. A good block leaves a few
  short cracks; a clean block leaves nothing. Long Draw and All Three split the boards along the line he crossed.
  Films: quake-rising-cut.gif, quake-young-hip.gif.
- tools/mkgif.py films every GIF in real time (&real=1), so a counter's slow motion plays slowed.
- Review of the fight from the top, so far: the opening, the Low and Hip moves, First Cut, Long Draw and All Three looked
  at on sheets. Not yet looked at closely: the High moves, Come Here, One Lesson, the scene and Both of Us.

<a id="master-plan64-2026-12-17"></a>
## The Master, rebuilt: three stances and his Guard (2026-12-17, plan 64 steps 2-8)

The user: "Build it", then "keep building". The old Master fight (the Five Students, the First Form, the young half,
Going Back) is off the page; the old files stay on disk. New: js/foes/master64-moves.js and js/foes/master64-fx.js,
his new poses and the flame in js/foes/master.js. Choices made while building are listed under step 8 of
docs/plan/64-the-master-three-stances.md.

- **Guard:** a second bar under his health. While it stands your attacks do 0.4. Clean blocks, answers and won clashes
  wear it down; bad blocks give some back. Empty: he is broken and open until his next turn.
- **Answer:** after a clean block the fighter's weapon flashes; press Space again to cut straight back.
- **Clash:** the weapons lock and a ring closes on them; press as it meets.
- **Three stances**, each with its own waiting pose and moves: Low (Rising Cut, Three Doors, Down the Row, First Cut at
  65%), Hip (Crossing, Two Draws, Lock, Long Draw at 35%), High with the ash flame (Falling Cut, Ash Row, Kindling).
  Every cut in High lands twice, the wood and then the fire, and the fire burns. First Cut and Long Draw show his
  young self making the cut over him.
- **Come Here:** once a stance he calls one fighter out for a short exchange on that fighter's own rhythm, and talks
  through it (fifteen exchanges). Clean: one more line, and their Focus fills.
- **One Lesson** at 10%: a key for each of the five, then a cut for each; the bench steps in. Then he lowers the sword.
- Lines under every move, the mage's lesson on his Guard, the second song from High, auto-battle taught.
- Balance (tools/area2bal.js 100 master, level 14): 60% 16/100, 70% 50/100, 80% 81/100.
- Shared code: one line in js/main.js (a boss's own gauge, KITS[kind].bar2). tools/check.js and tools/foecheck.js
  give the same results for every other fight.

To check: films in docs/look/foes/master/plan64/ (m64-*.gif). Play the yard fight from the Gate after area 2.

**Fixes and a motion pass (2026-12-18).** The user: "the attacks i saw as well looked pretty janky in those gifs".
- Every cut now has five drawings (gathered, top, the blade in them, through, spent), with 0.13 s to reach contact
  (it was 0.04 to 0.06 s, two or three frames). The top and through poses are made from the drawn ones (master.js m64CutPoses).
- His body moves in order (feet and hips, then hands, then the point), and the hands travel on an arc round the shoulder
  (master.js _blend).
- The walk keeps one pace instead of stopping on every step. His first step no longer jumps a whole stride.
- The point never goes into the boards: drawn poses have the blade turned up to the floor, and between poses it is drawn
  shorter, as if pointing at the camera.
- Rising Cut meets them with the blade level (it was already overhead at contact). The low door drops from the high cut
  instead of swinging round behind him. Ash Row is one sweep across the row, not a new cut at each fighter.
- A cut's keys no longer run into the next cut's (Down the Row, Two Draws, Come Here). His Guard breaking no longer
  snaps him wide in one frame.
- Crossing's clash is counted in: beat, beat, press. ANSWER replaces CLEAN BLOCK instead of stacking on it.
- Sophie's Guard lesson now opens in full (it was a 6 s note). While his Guard holds, hits barely shove him.
- Checks: tools/check.js clean, tools/keytiming.js 56 moves 0 faults, balance unchanged (60% 15/100, 80% 81/100). New
  films: m64-rise, -doors, -draws, -fall, -ash. tools/master64.html ?f=7&mv=... draws a cut every 1/20 s with the
  point's path.

**His effects put on his sword (2026-12-18).** The user: "its bit hard to tell whats going on and the vfx dont match up
with the position or weapon".
- Every effect worked out from his blade was mirrored: the view draws him facing the party with flip on, and
  master64-fx.js read it the other way. His trails, the glint, the guard-break burst, the High flame and the young
  him in the flashes all came off the wrong side of him. One helper now gives the facing (m64Dir).
- The cut lines, the fire, the clash ring, Crossing's pass and One Lesson's cuts were put at a set spot near the
  target. They now follow where the outer part of his blade really goes (m64CutLine, m64Swept).
- The trails and cut lines have a dark edge, so they show on the bright yard floor.
- To check: &m64dbg=1 on a tool page draws his blade as drawn (red) and as the effects see it (cyan).
- Effects put at the spot he stands between turns (the answer's hit, guard-break dust and chips, the cut that opens on
  him) now go where he is drawn. The user: "its showing vfx appearing where master's idle location is".
- First Cut's long line starts at his blade and runs through the middle of the party; the lines that open on each
  fighter (First Cut, Long Draw) take the angle of his cut.
- The young him is drawn a step behind the old one, under him (he stood a step in front, on top of whoever was cut).
- &m64dbg=1 also paints a magenta square on any frame where the two blades differ by more than 3 px. Checked on Rising
  Cut, Down the Row, Long Draw, Lock, Ash Row, First Cut and Crossing: they agree on every frame of his own swings and
  differ only while he is hit (his flinch pose).

<a id="rework-everyone-2026-12-17"></a>
## Ash's movement rework for everyone (2026-12-16 to 2026-12-17)

The user: "can we use this new idea and revamp ALL of the animations in the game", then "make sure you do this for
everything the characters do ... body movements are realistic to an extent", and a handoff of their own
(E:\hyuugame\docs\reference\ash-animation-handoff.md). Plans 60 and 61. Nothing about play changed: every hit lands
when it did, and press windows, tells and slow motion are the same. All of it is behind ANIM59; ?kit=old shows the old.

- The party (plan 60): every move drawn 60 a second, each body part on its own clock into a hit (feet, hips, chest,
  arms, the weapon last and fastest), more time into each hit (about 0.04 s became 0.09-0.11 s, the hit still on its
  moment), and weight from the back foot to the front. Moves between blows (wind-ups, going home, items, guards, being
  hit) move the same way. Simon and Tess had a move-by-move pass; Celestia steps foot to foot with her songs.
- Pair moves: both of the pair at 60 a second on their own timing; dashes push off from standing and brake into a stop;
  Crossfire's sword catch staged (Simon gathers, reaches up, the sword's weight dips him). Fixed: Ash was drawn 30 a
  second in ultimates and pair moves, and a partner's hit froze Ash instead of the partner.
- Enemies (plan 61): the golem, tusker, Duskwing, Nest Hunter and Shell Beast staged with a temperament each (heavy,
  quick, air), and about twenty people foes staged (js/stage/foes.js). The eight secret bosses done
  (js/stage/bosses-a.js, bosses-b.js). Fixed: a change in the last build moved some foes' own parts sideways (Nobody's
  hips, the crawler's neck, the hush owl's head, Six-Shot's hat).
- tools/compare.html: the old and new side by side in the live game code, started together, at full, half or quarter
  speed (tools/film.html &show=1 on each side).

Still to do: about thirty beasts' own weight poses; Ash's sword rules (level contact, diagonal wind-ups, alternating
sides) for Simon and the sword-carrying foes. Waiting on a verdict: Sable's new blade trail.


<a id="old-war-2026-12-16"></a>
## The master's test: the Old War (2026-12-16)

The user: "the master was deadly as a young fighter and the moves need to show that, and i want him to start as the normal
mode and instead of bulky transition i want him to do the going to the past after an epic cutscene then fight with his
deadly relentless self", then "really research what to make, build a plan and then execute". Waiting on a verdict.

- At half health he stops and the fight goes back into his past: the yard fades to old brown, he walks toward the party
  getting younger with each step, his wooden sword snaps, he pulls a real one out of the ground and the yard breaks open
  onto the pass under the wound.
- The young him: Gone (the cut opens when his sword clicks home), Through the Line, Spear, Ten Steps, Shield and Under the
  Arrows. Block a blow badly and he cuts that fighter again at once. Block a whole move clean and his next turn comes later.
- At 40% the ones who held the pass with him stand in front of each fighter; at 30% The Pass: the horde comes down the
  mountain and one cut goes through it and through each of the party in turn. Then the yard comes back.
- The big muscled second form is gone.
- Balance: about half won at 70% timing.

What to check: the scene's pace, whether each young move can be read the first time, and whether the pass looks right
behind the fighters.

Second round, after "looking good but the map makes it so that the characters are standing not on the ground, so fix the
backdrop and make the moves more stylish and the transition way cooler":
- The pass is repainted with its floor starting where the stage's floor starts, so the fighters stand on the mud. The road
  comes out of the gap between the party and him, with ruts, stones, dry grass, stuck weapons and puddles that show the wound.
- Going Back: black bars close in, the yard flickers like old film, flashes of the pass break in on the drum beats, each
  step leaves his older body standing behind him to crumble into ash, the snap and the pull each get a negative frame, and
  the yard burns away from his feet like an old photograph, with ash blown across the screen. His steps now really carry
  him toward the party.
- His cuts leave a thin line through the one he hits that holds a beat and then opens. Gone draws one line across the stage
  that flares when the sword clicks home, with the stage dimmed until then. Through the Line opens all its cuts again at
  the end. Ten Steps leaves its lines round them and ends on a cross. The Shield's hit and The Pass get a negative frame.
  The volley in Under the Arrows is seen going up and over first. The spear leaves a streak. The Five glint together.
- Balance unchanged: 49/100 won at 70% timing.

Third round: "i want the battlefield to have swords in the ground that look like decoration but he actually pulls them up
dramatically and uses them during moves", and "the moment he starts using the swords in the ground should be a big like
'oh my god it isnt a decoration?' moment":
- Nine swords stand in the ground of the pass among the fighters. Spear is now Thrown Sword: he walks to one, pulls it
  out, throws it through two of them, and it sticks in the ground where it
  lands. New move, Swords in the Ground: from sword to sword, one thrown at each fighter. The field changes as the fight goes.
- (Reveal scene and its bigger version taken out: "noo that's not what i want at all like i want him to pick it up
  nonchalantly ... im imaginging someone with long, slow and calculated movements that knows the battlefield".)
  The sword moves are slow now. Each pull: four slow steps to the sword (1.3 s), he reaches down for it without looking,
  draws it up in one easy pull with a quiet scrape, lets it hang point-down at his side, then throws. Afterwards he walks
  back to his place at the same pace. The first sword he picks up in a fight, the camera follows him over to it and stays
  close while he pulls it up. Thrown Sword no longer comes in after the throw (the throws hit harder instead); Swords in
  the Ground is two throws, 3.7 s apart, and he picks swords away from the edges of the screen.
- Balance after: 54/100 won at 70% timing (8 at 60%, 79 at 80%).

Fourth round, the whole fight: "i mean like this entire fight but especially as a young solider, the impact of each
seemingly weak swing should shock the player", and "... the aftershock of the punch creates a giant crater":
- Both of him walk in and back at an unhurried pace (the old him: six steps over 1.6 s each way; the young him walks in
  to Line, Ten Steps, Under the Arrows and Relentless instead of dashing, and walks home). Shield is a slow advance behind
  the shield. Wind-ups are small: a new raiseS / lowBackS for the old him, ySlashLoadS for the young.
- The shock, on every blow of his that lands or is blocked (not dodges, not the arrows): contact holds a beat longer,
  then a deep boom, a hard shake and a camera knock; a crater punched into the ground behind them (wider for heavier
  blows, up to about 150 px across) with cracks running out of it, a wall of dust blasted away from him, rocks thrown up,
  streaks of air torn out past them, and they are shoved back further. Heavy blows that land also flash. Craters stay
  about nine seconds. Gone's pass and the sword throws keep their own timing.
- Balance unchanged: 54/100 won at 70% timing.
- Then: "no like the cool effect where he does the attack and the like SIDE effect a second later it appears like the
  after shock". The blow now lands small (half the usual shake, no extra hold). 0.95 s later (MY_AFTER) the aftershock
  goes off by itself: the air rushes in to the spot, then the boom, the crater, the dust blast, the shake, and they are
  thrown back a second time. In a string of blows the aftershocks follow one after another behind his cuts, often while
  he is already walking away.
- Then: "i guess i didnt mean a real crater but just like the effect of a really strong hit despite looking weak". The
  crater, cracks and delayed aftershock are out. Now on contact: a held beat, a boom under a crack, rings of air thrown
  off the blow and on out behind them (myPress), air streaks (myWake), a hard jolt, driven back far; 0.22 s later the
  wind of it rolls dust away behind them (myBlast). A new design for the whole fight is in plan 53 section 0b, waiting.
- Rebuilt (the user: "yeah rebuild entirely"). Teacher: Tap, Mind Your Feet and Behind You replace Basics and Footwork.
  Young him: The Click replaces Gone, One Line replaces Through the Line (one pass, even beat), The Point replaces Shield.
  Warnings under each move, picker odds and "Again." now default to Tap. Balance 22 / 46 / 90 at 60 / 70 / 80%.
- Going Back made bigger (the user: "so much cooler ... give him a line ... way more vfx and camera work, cool anime vibes"):
  three lines in the lower bar ("You want to know what it was like." / "I was about your age." / "Keep up."), a snap
  zoom as he plants the wooden sword, lines rushing in from the screen's edges on every beat, a camera kick on each step,
  ash rising off him stronger with every step, a whip out with a gleam across the screen, two shockwave rings and a red
  glow at the edges as the yard tears away, a snap in on him for the last line and a gust out. The scene is 1 s longer.
- The sword pick-up in Going Back redone shot by shot (the user: "the sword pick up looks awkward ... each frame given its
  own care"). It used to pop in behind him upside down, he crouched over it hidden in ash, and the camera whipped out on
  the pull. Now: the ash stops and hangs in the air when the wooden sword breaks; a soldier's sword flickers into the
  ground in front of him, point down; the camera drifts down to the hilt with a glint and a hum; his hand closes on it
  (new pose yGrip3) as the stage goes dark, two heartbeats; one pull with a streak up the blade and dirt thrown up; the
  hanging ash blown outward; he holds still while the camera draws back and the yard tears away (the change moved to
  8.45 s, the scene to 12.15 s).
- Going Back's draw and a show of speed (the user: "the sword draw animation could be better", and "slicing the air or
  doing an attack that isn't blockable ... just to show how much faster and deadlier he is"). The draw: straight up out of
  the ground, a beat, then one stroke down to his side (an arc, dirt flicked off the blade), held while the yard goes.
  Then "Keep up.", six cuts at the air in six tenths of a second that hang where they were made and open all at once; then
  he is gone (his shape in ash where he stood, a line along the floor) and behind the party; the sheath clicks and a cut
  opens on every fighter (input 'auto', str 0.2: no key stops it, it is light); then he is back where he started.
  myBackPlan, the fightAutoGrade wrapper ('miss', so it reads as a hit), the drill skips it. Balance 12 / 45 / 79.

## Natural finisher swings, a moment for every clean move, and Simon's builders and spenders (2026-12-16)

The user: "i want you to fix the final slow mo hits we added to Ash so that the sword swings look natural cause a lot of them
are weirdly angled", then "yeah id like them to get those satisfying moments, and please make simon's skill menu easier to
understand what is a builder and spender but keep it not AI written". Waiting on a verdict.

- **Ash's finishers (js/herofin.js):** 9 of 11 had the blade pointing out of the screen or the tip through the floor at the hit.
  Each pose now sets the blade's aim toward the enemy (`aim()`), so cuts stay upright and the tip clears the floor. Heartfire
  goes over his head. tools/fincheck.html draws every finisher's poses frame by frame.
- **Plan 58, clean payoffs** (js/payoff*.js): when every press of a move is clean, the move ends with a moment. Nothing changes
  a number; not on ultimates, pair moves, items or the winning blow.
  - Simon: builders ripple the Marks above the enemy and his salute glints gold; Feint and Estoc leave a gold line off the
    point; spenders end with a flick and gold pops.
  - Sophie: one sign per key stands round the target, flares, folds in and bursts in her element; her book flashes; a rising
    chord.
  - Tess: slow-mo as the last arrow lands, then a pin of light in the enemy. Moves with their own slow-mo just get the pin.
  - Celestia: a full bell chord in the song's key and a column of light on whoever the song was for.
- **Simon's menus:** rows say BUILDS MARKS / SPENDS MARKS in the fight menu, and BUILDS / SPENDS / BOTH in the Skills page, each
  in its own colour; the skill card opens with one plain line on what the move does with Marks.

Not checked: the new sounds by ear; Tess's arrow is rarely caught in flight because her arrows fly 0.05 s; Celestia's column
may want to be softer.

<a id="sophie-sfx-2026-12-16"></a>
## Sound effects for Sophie's spells (2026-12-16)

The user: "i want sound effects created for sophie's abilities, dmging or even buffing like ice for the frost lance etc."
Approved: "They sound good".

Her first seven moves shared a few short sounds (one ring for the lance, one thump for the ice, nothing at all when Tailwind
landed). Each now has sounds for every stage its pictures have, all in js/sfx.js (the `mg` sounds), wired in js/magefx.js:
- **Charge:** a quiet bed of her element from the first key to the release (cold wind and a climbing whistle, water bubbling
  up, an electric hum, the ground rumbling, leaves whirling). `Sfx.span` plays a sound with a length in fight time.
- **Keys:** each key adds its element over the rune chime, a step higher each key (ice crystallising onto the lance, a node of
  the net snapping on, the pool welling then the cloud gathering, rock bursting up / dust / the gold ring's gong, wind rings).
- **Release and landing, sized by how well it was cast:** Frost Lance's throw and a shatter with the ice spikes bursting up one
  after another and frost mist; the water Echo's chill (ice creaking shut); Wisp Bolts a cut as each leaves and a frost pop on
  each hit; Tidemend rain, the pool's crown and a warm rising chime for the heal; Storm Lattice the net pulling in, then
  lightning, thunder and sparks crawling after; Stone Ward the stones lifting and circling with a low chord, and stone chips
  (or the ward toppling) when blows meet it; Tailwind a flick and a whirlwind winding up; Spiral Weave a beam, a strand per
  element and a knot of all five, kept modest.
Hailbloom, Riptide, Chain Spark and Fire Lark already had their own and are unchanged.

Also: the hero's finisher played its slow-motion swell with no length, which threw an error (js/herofin.js); fixed. The
sound lab (tools/sfx-lab.html) had a broken script list and loaded nothing; fixed. tools/film.html takes &sfxlog=1 (sounds
played, listed in window.SFXLOG).

**Listen:** tools/sophie-sfx.html plays each spell start to finish at its timing, clean or with a key missed, the old version,
and each part alone. **Checked:** every spell run in a real fight (tools/film.html&sfxlog=1), each sound fired in order with
no errors; levels sit with the game's other sounds (impacts 0.3-0.45 peak, the hero's clean hit 0.54).

<a id="run-save-2026-12-15"></a>
## Music on the title, and runs saved as they go (2026-12-15)

The user: "can we make it so the music starts without having to click on the start screen", then "if you close the game
during the map area it saves your progress, and if you quit mid fight it restarts you at that fight from where you quit".
Not committed.

**Music:** the sound starts when the page loads (js/main.js, boot). Where the browser lets a page play at once, the title's
piano plays with no click; where it doesn't, the first key, click or tap anywhere on the page starts it.

**Run saves (new js/runsave.js):** a run used to be lost if the game was closed on the road. Now it is saved at every stop:
on the map; on stepping onto a stop (opened again there, the stop starts over: a fight from its first turn with the same foes,
a shop with the same wares, an event from its start); and on a won fight's reward screen. Each save keeps the town's save
beside it and puts it back on opening, so anything drunk, earned or levelled after the last save is undone with it.
Continue goes back onto the road; a slot's card says "On the road · Area 1 · Act 2". The save is removed when the run ends.
Bank.save() now builds its object in Bank.data().

**Check:** close the game on the map, in a fight, and on a reward screen, then Continue. (Checked in the browser: all three
came back as left; going home removed the save.)

**Later the same day:** the Practice tab left Options (its Fight and Field pickers gone; Restart and Back to town show on every
tab during a Yard fight). Then two of the ideas the user picked:
- **Save marker:** a small ember and the word SAVED light up in the top right of the run's screens a moment after each save,
  then fade (RunSave.drawMark in js/runsave.js).
- **Hold to skip (new js/holdskip.js):** the user: "make sure its hold a button". A tap of Shift used to end a scene at once.
  Now, wherever a scene shows [SHIFT] skip, the hint reads "hold to skip"; holding the key 0.8 s skips, with a line filling
  under the words, and letting go early does nothing. One file covers every scene, picture or animated, road events and
  lessons, since all of them draw that hint. A click on the hint still skips at once.
- The user's "retry could even be a relic idea for later": a relic that lets a lost fight be fought again. Not built.

**Check:** the ember's look in the corner; holding Shift in a story scene and in a camp talk.

**Then:** the user: "the starting bonus to get a full item is a bit too strong ... make it 'get the item for this run but you
dont keep it'". The run-start choice "Take a relic and 60 gold" (a relic to keep, which did nothing during the run) is now
**Borrow a relic** (js/startpick.js): a relic not owned yet goes on whoever can wear it, in place of their piece in that slot,
for this run only; their max HP follows the piece; everyone starts at 70% HP (was 60%); no gold. A name card says who wears it.
Nothing comes home with it.

**Then:** the user: "when you do a treasure node, it should tell you what you get, have an animation". It went straight to the
boon list, the gold and items one small line above it. Now a chest scene comes first (new js/chestopen.js): the chest drops
onto the road and lands in dust, rattles twice with light leaking from under the lid, then bursts open (flash, rays, sparks),
gold heaped in its mouth. What was inside rises out one at a time to a row above it, picture and name in big letters: the gold
counting up, each material, and a relic last, bigger, with its own rays and "RELIC" over it. Space hurries it to the end; the
next press goes on to the boon list as before. Drawn in code at its own size and shown at twice that.

**Check:** the chest's look and timing; a treasure with a relic in it.

**Then:** the user: "hero's final hits should have a bit more impact it feels kinda like he just finishes the last hit and then
jumps back ... especially quick slash. i feel like the attack after a clean button press should feel satisfying". After the
last blow's freeze, the follow-through, the settle and the jump home went by in about 0.4 s. Now when the hero's last blow of a
move is pressed clean (engine: a.cleanStand, CLEAN_STAND 0.3 s in js/engine.js; view: heroLands in js/view.js):
- he holds his follow-through 0.3 s longer before he settles and goes home; the move ends that much later;
- the freeze on contact is 0.05 s longer, the camera punches in toward the hit, and a heavier shake and a low thud come as the
  freeze lets go;
- the enemy is thrown back harder, into its full hurt pose;
- sparks burst off the hit, then embers drift down while he holds;
- his momentum carries him a few pixels on and back onto his mark (v.glide) in place of the small rebound backwards.
Not for a chain cut short, a hop back, a scene or a move on its own clock. Filmed: Quick Slash and the three-cut basic attack.

**Check:** how Quick Slash and the basic attack feel with a clean last press.

**Then (plan 57):** the user: "after pressing the last button of an ability, there should always be at least one more hit that
ends in like a slow mo/cool animation to really make it feel like "ah man i did that" when all the presses are clean". Every
press of a hero attack clean: one more hit goes on the end with no key of its own, struck in slow motion, then he holds his
finish (js/herofin.js; the engine adds it in fightResolve). Eleven moves, each with its own body and a new effect:
Three cuts (Oathbreaker, a fire column), Quick Slash (Severance: through it, back turned, and the cut opens late), Rising
Ember (a lash of fire), Heartfire (a leap and a burning cross in the floor), Cinder Wheel (a wheel of fire rolled through
them all), Searing Brand (a lunge and a brand on the floor), Blazing Rush (a third pass and a star), Phoenix Spiral (wings of
fire), Sunbreaker (a crescent thrown through them all), Backdraft (three claw marks), Wildfire Relay (every fire leaps up).
Its damage is about half the last press's. Not on ultimates, pair moves or Hearthguard, and not if the press before it fells
the enemy. The finishing hit has no white burst or whole-screen flash: held by the slow motion they whited it out. Filmed:
all eleven with clean strings; strings with a miss get none. Win rates not measured again.

**Check:** each finisher's look and timing in play; the slow motion's length.

**Then, a pass over the finishers** (the user: "make sure the final new hits added look and feel good and are animated
correctly"), each filmed up close. Phoenix Spiral, Blazing Rush and Sunbreaker counted the move's last blow for their own
burst, so the finishing hit took it over (Phoenix Spiral lost its slam to a plain cut, and the slam and its ring went off on
the finisher): their own effects now skip it (js/plus/hero.js). Sunbreaker's crescent was drawn on the floor, slid behind
the enemy and stopped 40 px past him, and the camera framed the empty floor between them: now it cuts through in front,
carries on 150 px and fades, the fire leaping up on them is taller, and the camera is on the one it hits. Rising Ember's lash
starts at his leading hand (it trailed from behind his back). Backdraft's claw marks are drawn in front of the enemy (they
were hidden behind him). The brand on the floor burns (low flames, lines two pixels wide) rather than a thin outline. Phoenix
Spiral's wing on his side is shorter and higher (it covered him). Quick Slash stands a little further past a big enemy. The
enemy's white hit flash on a finisher is held to half (the slow motion kept it on three times as long), and the clean-hit
light is not added on top of the finisher's own.

**Borrow a relic, shown** (the user: "taking a relic ... should SHOW you what relic you get before going back to the map"):
its own reveal before the map (js/chestopen.js, Chest.lend): the chest scene's burst of light without the chest, the relic
rising with its picture, name, what it does and who wears it. A relic from a chest now also says what it does (it said
"Relic: Charm for anyone").

**Notes from a playtest (2026-12-15):** the map's boons start just past the act's title, 13 slots where there were 8. Moving
the cursor off the stops hides the stop's card (the arrows bring it back). Items on a reward screen say what they are when
pointed at (js/ui2-run.js, r2ItemTip: name, whose, and what it does or is used in). Heartfire is a plain press, not a hold
("i want qtes to be consistent among each character"; holding is Tess's); its blade still charges (charge on the blow).
Simon's moves say +MARK, USES MARKS or both beside their cost. Shatterpoint is Simon's alone (it was offered to anyone,
Ash included). A fight shows the run's boons under its name, with the same note when pointed at (js/main.js).
Relics: each fighter on the run has their own relic come up three times as often as one for anyone (js/gear.js,
relicPick). Simon's was one of nine, so after he joined his never seemed to drop; now Ash's, Sophie's and his each come up
one time in five.


<a id="dealer-body-2026-12-15"></a>
## After v0.89.0: plan 56 step 1, the Dealer's body (2026-12-15)

The user picked "C A B" for step 0, so the Dealer is look C, the Old Hand. Step 1: his body, the table, idle, aimed-at, hurt,
entrance and fall. Films only, not in the game yet (index.html does not load him; placement is a later step). Not committed.

**New:** js/foes/dealer.js. His head and torso are pixel-letter maps, drawn the way Six-Shot is; the blanket is cloth. Also in that file:
- the folding table and the stool, View props kept as sprites. He stands in front of the table; in his entrance and fall he is
  behind it, so it is drawn over him;
- the effects: pipe smoke (dlPuff) and the spilled cards (dlSpill);
- eight sounds;
- a stand-in kit, KITS.dealer (passive, like the training post, until step 2 writes his moves), and FIGHTS.dealer.

**Changed:** tools/film.html loads js/foes/dealer.js, and `aimat=` now also drives his aimed-at (v.dlAimTest).

**What he does:**
- **Entrance (5 s):** he holds the table folded upright and tips it over. The legs come down with a knock and dust. He sets a stack
  of chips on it, squares the deck against its edge twice, then walks round the end of the table to stand in front.
- **Idle (21 s loop):** a one-handed cut twice; a riffle; a card walked over his knuckles; his own cards fanned and looked at, with a
  nod. Pipe smoke now and then, and the pipe's coal glows.
- **Aimed-at:** the cards fan up in front of his mouth and he looks at you over the top.
- **Hurt:** he rocks back and the cards spill from his hand. He catches all but one, then looks down after it.
- **Fall (5.4 s):** he turns, walks round behind the table and sits on the stool. He lays his hand down face up and pushes his chips
  across.

**Films:** docs/look/foes/secret56/dealer/ (1-entrance, 2-idle, 3-aimed-at, 4-hurt, 5-fall).

**Entrance changed the same day.** The user: "i want him to enter by flinging a card from off screen at the player and hitting them for 1
damage". Now:
- a card flies in from off the stage on his side, spinning, and hits the hero nearest him for 1. The hero jolts and a "1" comes up;
  the card drops at the hero's feet;
- then he walks on carrying the folded table, and sets up as before. The entrance is 7.4 s;
- the camera frames both sides at the start, so the hit can be seen;
- the damage is done in the fight itself, by a new general hook. An entrance can now say `hit: { at, dmg }` (js/engine.js,
  fightUpdate) and show the blow in `onHit` (event 'arriveHit', js/view.js on()). The blow never takes a hero's last point;
- with Reduced motion there is no entrance, so no card and no damage.

Films: 1-entrance.gif (whole) and 1b-card-hit.gif (close).

**Known weak spots:**
- the fan in aimed-at reads as a green block more than single cards;
- the riffle and the knuckle walk are small at game scale;
- in the entrance he passes through the table's end corner when he steps round it.

**Verdict pending:** step 1 (plan 56 has a verdict stop here).

<a id="secret56-looks-2026-12-15"></a>
## After v0.89.0: plan 56's three secret bosses, step 0: their looks (2026-12-15)

The user: "build the new secret bosses off the new plan". Step 0 of plan 56: three looks each, the rest pose and one action pose,
beside the hero on their own act's field. Stills only, not in the game. Not committed. Decided: "C A B" (docs/open-verdicts.md).

- `tools/secret56.html` (a copy of roadboss.html's page) and `tools/mksheet56.py` (a row per look, rest and action side by side).
- **The Dealer** (`tools/dealer-concept.js`, dlA dlB dlC, on the cliff road): A the Road Sharp (Deal), B the House (Cut the Deck),
  C the Old Hand (the Showdown). docs/look/foes/secret56/dealer-looks.png.
- **The Outrider** (`tools/outrider-concept.js`, orA orB orC, on the steppe): A the Lancer (a pass at the gallop), B the Courier
  (the Rope), C the Horse-Lord (the Rear). One horse built in code for all three, with its own joints. outrider-looks.png.
- **The Magistrate** (`tools/magistrate-concept.js`, mgA mgB mgC, on the Torn Sky): A the High Bench, B the Bailiff, C the Hooded
  Bench, each with Order (the maul from overhead). magistrate-looks.png.
- Known weak spots, for the round after the pick: horse legs are plain tubes and the rider's legs barely show; the Outrider's three
  faces are one face; the Rope reads as a halo when still; the Rear is cluttered round her head. The Magistrate's raised arms sink into
  his robes, and C's chain and staff read as one spike. The Dealer's House ribbon is bright; his cards are small at game size, on purpose.

<a id="masters-test-2026-12-15"></a>
## After v0.89.0: the master's test, planned and his looks drawn (2026-12-15)

**His second form (2026-12-15).** The user: "i want him to go roshi on them in his second form". At half health he does
Full Strength: a breath, a flash and steam, and the old man is twice the size, a hand-typed muscled torso (js/foes/master-big.js)
under his own small head. Four moves with his hands, remade to be cooler (Hundred Fists, Earth Splitter, a shoulder-charge Who's
tired?, Air Fist, Whirlwind, Big Shout, Too Slow, Catch!), with afterimages when he moves fast, new effects (steam, gusts of air, punch bursts) and sounds. At 30% he shrinks back
and does The First Form. Foe tells for all his moves. tools/film.html &big=1 starts him in the second form. Not committed.

The user: "i think maybe we can open with the master fight actually, to test if they're ready as a final area 2 act 3 boss
(kinda secret but really just comes after the last boss)". Plan 53 written (docs/plan/53-the-masters-test.md): after the dragon and
Five back, the master fights all five in the yard; won, area 3 opens; lost, nothing is taken and the yard waits on the Gate. His rule is
"Again.": a badly blocked blow comes back until it's blocked clean. Area 3's later plans are now 54 (foes) and 55 (the run).
Three new looks were drawn and set aside: the user, "can't we just use the same model". So his fight body is his town sprite
(js/foes/master.js, not loaded by the game yet), with legs that lean to where each foot is; five poses in docs/look/foes/master/poses.png.
Then his moves (plan 53 steps 3-4, without Five Students yet): Basics, Footwork, Who's tired?, Pick it up and The First Form, and the
"Again." rule (js/foes/master-moves.js, master-fx.js, loaded by the game but not yet placed in the run). He walks up in steps
(mtWalk), cuts with a wooden sword (dry knocks, a pale smear, yard dust), and never falls: at 30% he does The First Form and
the fight is won (engine.js: a kit with `holds` yields only after its last move). tools/area2bal.js has a row for him. Not committed.

<a id="area3-open-2026-12-15"></a>
## After v0.89.0: area 3 opens, with stand-ins (2026-12-15)

The user: "let's plan area 3", picked four story points (the rival's ember rests and he gives up his sword, the ember is an older sister,
three talks at the top, the secret boss as a rare stop in area 3), then "i leave it to you and you make stuff and i'll approve".
Plan 52 written (docs/plan/52-area-3.md) and its step 1 built. Not committed. Verdict pending.

- `js/area3.js`: acts 7 to 9 (Area 3 · Act 1 to 3: The Last Climb, The Torn Edge, Inside the Wound; usual levels 15, 17, 19).
  Everything is a stand-in until plan 54: area 2's foes made stronger, the Torn Sky field for all three acts, and three stand-in
  bosses (the rival made tougher, alone; a Thunder Knight and a Storm Dancer for the giant's hands; the Stranger's first fight
  made stronger). The act names are stand-ins too.
- The Gate offers area 3 once area 2 is cleared; the area count is no longer fixed at two (`areaOf`, `actStart`, the Gate's
  destinations and Set out card, the save slot's line). Shop bottles and the steppe's essences carry on into area 3.
- The first time out: the user's painting of the top (art round two) with two lines. Then **scene 1, "the last time he asks"**
  (`gateTop`): the master is up before them, starts to say something, looks at the sword, and doesn't. Tess notices he didn't
  count them. Film: docs/look/area3/gate-top.mp4.
- The secret boss can turn up in area 3's acts too (he stays in area 2 as well for now).
- Fixed on the way: the Stranger's area 1 ending could play after any fight won against him; now only in area 1, act 3.
- `tools/autorun-area3.js` (tools/autorun.html?area=3): a save that has just cleared area 2. First check, 80% timing: all three
  acts cleared on the first run with no errors. The stand-ins are too easy; balance waits for the real foes.
- Area 2's plans (24, 25, 27) moved to docs/plan/done/: all of area 2 is built.

<a id="boon-swap-2026-12-15"></a>
## After v0.89.0: remove or swap a boon at the shop (2026-12-15)

The user: "swap a boon could be good, build both and push". Pushed. Verdict pending.

- `js/boonswap.js`: two rows in the shop's Supplies list. **Remove a boon** (50 gold, 25 more each time in a run) takes one level of a
  boon off: whose boon (each fighter and the party, with how many they hold), then which. **Swap a boon** (40 gold): pick one to give
  up, then one of three new ones for the same holder (strong ones for a strong one). Both go back to the shop after.
  Keepsakes can't be taken off; a boon that raised max HP gives it back when it goes.
- The reward screen's gold line ("+0 gold ADDED") is hidden on screens that pay no gold (`R.plain`: these, the Shrine, the Trader,
  the start choice), and a held boon's card shows the level held (`r.held`). The shop's tiles read the list from `RunUI.rawRows`
  (js/stophub.js) so other files can add to it.
- Checked by a probe: remove (5 boons to 4, 300 gold to 250, next price 75), swap (the old one gone, the new one held, 40 gold).
  8 bot runs: all won.

<a id="start-choice-2026-12-15"></a>
## After v0.89.0: a choice at the start of each run (2026-12-15)

The user asked what the map lacks next to Slay the Spire, CZN and the like. Offered: removing or swapping a boon, a choice at the start
of a run, boons that change the map, and harder levels after a win. The user picked the start choice. Not committed. Verdict pending.

- `js/startpick.js`: before the first map of every run but the very first, BEFORE THE ROAD: the ember offers three things, take one.
  Two are small and free, drawn from: 75 gold; a boon (the pick after a fight); everyone +8% max HP; everyone's ultimate starts full.
  The third is bigger with a cost, one of: a strong boon (the elite pick) for 10% max HP; a relic and 60 gold, starting at 60% HP;
  200 gold, starting at 50% HP. Which three come is set by the run's seed.
- Each of the seven checked: it does what its line says. 8 bot runs (4 area 1 first runs, which skip it, and 4 area 2): all won.

<a id="new-stops-2026-12-15"></a>
## After v0.89.0: three new map stops, and the stop tiles centred (2026-12-15)

The user asked for more fixes like the icon centring and the map work. Not committed. Verdict pending.

- **Icons checked, every set:** the stop tiles (Rest, Supplies, Boons, Leave, Talk, ...) sat up to 3 px off; `hubPaint` in
  js/stophub.js now centres each by its outline. The bell press shape was 1 px left (its art trimmed, js/ui2-fight.js). The 279 item
  icons, 172 status icons, 19 map icons and the other press shapes were already centred. The half moon is lopsided on purpose; the
  eye and hawk shapes are steps of an animation.
- **Three new kinds of map stop** (js/newstops.js), picked by the user from four (an ambush treasure was passed over):
  - **Shrine:** give blood (everyone loses 10% of their max HP for the run) or leave 50 gold, for a strong boon (the elite pick,
    with a run-changer for the party); or walk on.
  - **Burning elite:** one elite on every made map burns (from a third of the way along). The same fight with 35% more HP and 20% more
    strength; winning pays double gold and a relic (two materials when no relic is left).
  - **Trader:** a cart selling a relic (90 gold), two crafting materials (30) and a strong boon, pick one of three (70). Each once.
  - About one Shrine and one Trader a map (`MAP_SIZE` kinds 0.3 each, in place of a fight). The hand-set maps (the first map, area 2's
    first trips) keep their stops. The Burning elite isn't in the legend (it would run into the key bar); its card says what it is.
  - The test bots know them (tools/autorun.js, tools/humanrun.js). 16 area 1 runs: all won, hero level 7 as before; the bots used
    each new stop.

<a id="general-boons-2026-12-15"></a>
## After v0.89.0: fifteen general boons, given to whoever you pick (2026-12-15)

The user: "so currently there are 3 boons + a party boon that appear after each combat - can we make like 10-15 general boons that appear
in the party slot sometimes and can be equipped to a person of their choice?" Not committed. Verdict pending.

- `js/boons-any.js`: the boons. After a common fight the party's card is one of them about a third of the time (`ANY_CHANCE` 0.35);
  never in an elite's or a treasure's rare pick, and never in place of a pair move that is ready. The card says YOU PICK WHO.
- Taking it opens WHO GETS IT?: everyone who has joined, bench too, with what it would change for each (DEF 21 > 27, Max HP 410 > 472,
  or their HP). Each fighter can hold each one once, so the same boon can come again for someone else. Back returns to the boons.
- Then: "can you research other boons from different games and create a more diverse list of general boons that arent just stat
  increases, except crit". Now 15, and only Lucky Charm is a stat. Each is after a kind of boon another game uses well:
  Lucky Charm (+10% crit; Darkest Dungeon's crit trinkets), Head Start (first turn half a turn sooner; FFX's First Strike),
  Payback (after being hurt, next attack +30%; Hades), Penny Pincher (every 3rd skill refunds its Focus; Slay the Spire's Ink Bottle),
  Phoenix Feather (once a fight, someone else who falls gets up with 25% HP; FFX's Auto-Phoenix), Tight Spot (first drop below half HP:
  Protect and Shell for 2 turns; FFX's SOS Protect/Shell), Jumping Spark (every 4th hit jumps to another enemy for 30%; Risk of Rain's
  Ukulele), Oil Flask (a knockout sets Burn on every other enemy; Risk of Rain's Gasoline), Bag of Marbles (a random enemy starts
  Vulnerable for 2 turns; Slay the Spire), Rusty Nail (clean hits poison for 2 turns, not while already poisoned; Tri-Tip Dagger /
  Snecko Skull), Wake-Up Call (first time hurt in a fight: 2 Focus; Centennial Puzzle), Slow Fuse (4th turn's attack deals double;
  Stone Calendar), Mercy Knife (a crit that leaves a non-boss below 20% HP finishes it, the user: "if the attack were to leave the enemy below 20% it should execute too"; Darkest Dungeon 2's Murder Weapon), Untouched (+6% per
  turn in a row without being hurt, up to 24%; Balatro's Ride the Bus), Afterglow (their ultimate heals the party 10%).
- Dropped: Whetstone, Quick Feet, Thick Skin, Iron Hide (stats), Spare Focus, Field Rations, Clean Guard (too close to Kindling,
  Field Dressing, Stone Guard), Catch Breath (became Tight Spot).
- Copy Step (16th; after Hades' perfect-dash boons, from the boon study `docs/reference/boon-study.md`): a clean dodge leaves a pale-blue
  copy a step behind them; it takes the next enemy blow as a clean dodge (dodge boons like Light Step fire), starts no counter and
  makes no new copy. The user: "maybe once per enemy attack too?", so one copy per enemy attack. Picture: `docs/look/boons/copy-step.png`.
- Jumping Spark, Rusty Nail, Oil Flask and Mercy Knife have their own effects (a gold bolt, green seep, fire running to each enemy, a white cut).
- Tests: every effect fires in fights (20 fights holding all of them). Autoruns below.
- Picture: `docs/look/boons/general-boons.png` (the offer, the chooser, the twelve icons).

<a id="mid-combo-kills-2026-12-15"></a>
### An enemy falling mid-combo (2026-12-15)

The user: "can it be a bit smoother if an enemy dies mid combo, like just in general".
- Then: "i was just wanting the combo to either finish or resolve at those times", and "id like it if the hero just jumps back
  maybe if it isnt a cutscene move". A fighter up close whose enemy falls with blows still to come now jumps straight back
  home: a crouch by the body, up through the air (26 px at the top), a landing crouch at home, with a swish and dust (js/engine.js
  `a.hopBack`, `HOPBACK_TAIL` in js/moves.js, the poses made from each fighter's own in `View.hopPoses`). Not for scenes, pair
  moves, moves from afar or a blink. The blows never thrown leave no fire trail. (Two first tries, carrying on to the next enemy
  and playing the swings out in place, were taken out.)
- The kill that wins the fight: its slow motion puts the drawing behind the fight clock, and the move used to end with the hero
  still out by the enemy, so they jumped home in one frame (206 px). The move now plays out on screen first, at its own speed
  (`View.actOf`; and the move with the winning blow plays at its own speed after the freeze, `w.won`).
- A monster killed mid-flinch fell from its old stance in one frame (the Tusker's head, ears and tail): its fall now starts from
  the pose on the screen.
- Checked with tools/mkjumps.py on six fights against near-dead enemies, against the same fights without the change: no new
  pops; the snaps above gone.

<a id="more-boons-2026-12-15"></a>
### The rest of the boon study's highlights (2026-12-15)

The user: "yeah now go make the rest of them too". Some took new names: the study's were other games' names or clashed with ours.
- Eleven more general boons (you pick who): Grand Finish (every press of an attack clean = a free extra hit for 30%), One More!
  (breaking an enemy gives another turn at once), Tag Out (swapping out heals 15%), Glare (swapping in puts Weak on the nearest
  enemy), Final Act (knocked out, they hit the attacker back once), Copycat Counter (after a counter, a hit for half their last
  attack), Sticky Charge (a clean hit sticks a charge, set off at the enemy's next turn for 60%; a red light blinks on it while it
  waits), Long Curse (their harmful statuses last 1 turn longer), Aftershock (the first clean hit marks an enemy; at its 2nd turn
  after, it takes half the damage it took since), Spare Change (overkill turns into gold, 1 per 40, up to 15 a fight), Blueprint
  (pick a fighter, then copy for them a general boon someone else holds; only offered when someone could copy one).
- Four for the whole party: Empty Bowl ("Take nothing" heals everyone 10%), and three run-changers for the card after elites and
  treasures: Open Hand (every pick shows one more choice), Twin Bond (a general boon two fighters hold gets stronger for both; the
  card says how, "Held by two: ..."), Dark Bargain (2 fights of 25% more damage taken, then 20% more damage dealt for the run; the
  card counts the fights left).
- Each has its own effect: a gold cross cut, a red burst and "ONE MORE!", green motes, a red flash, a last comet from the fallen
  fighter, a violet copy of the hit, a fire blast, shards up from the ground, coins.
- All boon icons were drawn 1 px up and to the left of their slab's middle (the centring used an 18-wide box, the box is 19):
  now every one (177) sits on the middle, within half a pixel. The fix is in `boonIconPixels` (js/boonicons.js).
- The pick wrapper leaves an act boss's three boss boons alone.
- Tests: 20 fights holding all of them, every effect fired (grand finish 74, sticky 50 set and 30 went off, aftershock 31 set,
  one more 20, tag out 20, glare 20, spare change 23 times for 73 gold, copycat 10, final act 2); Blueprint, Empty Bowl and Open
  Hand checked on the reward screen. Picture: `docs/look/boons/more-boons.png`.
- The user: "make sure they all work". Each boon tested alone against its card's numbers (scratch test any12): all pass. Fixed on the way:
  Dark Bargain's extra damage taken also hit the enemies (now only the party); Spare Change missed kills made by a counter, and its
  "+N GOLD" numbers didn't add up to the fight's gold (now each kill shows what it adds); Long Curse shows its boon icon when it
  adds a turn; Open Hand, Twin Bond and Dark Bargain were never offered (rare party boons only come as run-changers: they are now);
  the Sticky Charge mark was a 4 px dot, hidden on dark bodies (now a 7 px charge with a pale rim and a blinking light).

<a id="map-branches-2026-12-15"></a>
## After v0.89.0: the map has twice the branches, and one look (2026-12-15)

The user: "id like the map to look a bit more cohesive and have more branches to the extent of like CZN or slay the spire, not like a
ridiculous amount but enough that people have many options for their runs", then "im worried about it looking messy so maintain neatness too".
Not committed. Verdict pending.

**The map (`js/run.js`: `mapRoads`, `mapKinds`, `mapGate`, `mapSet`)**
- Five lanes (were four), and roads never cross (a map had about one crossing before). Forks met on an average road, the first choice
  not counted: act 1 1.6 -> 3.2, act 2 2.2 -> 4.3, act 3 2.9 -> 5.4. Stops on a map: about 22, 29 and 36 (were 15, 18 and 22).
- Then ("i want paths to like have more forks too"): every road meets at least 3 forks in act 1 and 4 in act 3, and never more than
  two or three stops go by without one. Average forks a road: 3.7, 4.6 and 6.2.
- A road is as long as it was, with the same number of fights, elites, shops and so on, so a run takes as long and is as hard.
- The two sides of a fork are usually different kinds of stop; the same kind doesn't come twice running where it can be helped.
- The meetings and the rival are one stop that every road goes through, not a whole row of the same stop.
- Act 1's hand-set map is only until the mage has joined, and it forks after the shrine. Area 2's three hand-set maps fork now too
  (they were straight lines); the stops that teach or tell the story are still on every road.

**The look (`js/runmap.js`)**
- Every stop's icon drawn again in colour, in the same style as the optional bosses'. Solid roads, a dark sheet under the map, the boss
  twice the size; the giant word and the red band behind the map are gone. Gold and embers sit beside the party, so the map has more room.
- Neat: the stops keep to even lanes and rows, what the chosen stop can't reach goes dark, what was passed by nearly disappears. Icons sit in the middle of their leaning tiles
  (the user: "the icons feel slightly too far to the left"), each centred by its own outline.

**Fixed:** a fighter swapped out while their hit was still landing lost that hit's effects (`View.of`).

**Checked:** 300 maps an act; 16 auto-played runs an area at 80% timing, before and after: area 1 won 11 and 11, area 2 won 16 and 16.

<a id="secret-bosses-map-2026-12-15"></a>
## After v0.89.0: the optional bosses have their own stops on the map (2026-12-15)

The user: "He should have his own map icon once you face him once so players can actively choose to fight him ... for all the secret
bosses, i want them to be revealed by their map icon only after facing them once whether you win or lose". Not committed. Verdict pending.

- New: `js/secretbosses.js`. All eight: the Ink Master (act 2), Sable (act 3), Six-Shot (area 2 act 1), the Shrouded Man (area 2 acts 2 and 3),
  the Collector and the Saint (area 2 act 3), the secret boss (area 2 acts 2 and 3), and the two as one.
- **Before a fight with them:** as it was, behind ordinary event stops. The full moon no longer says who is under it.
- **After one, won or lost:** every later map of their act has a stop that is theirs, with an icon and their name. Its card shows their
  picture and how often you have won and lost. Walking away without a fight doesn't count. Old saves are read from what each boss remembers.
- The Shrouded Man and the Saint are always on one road, so both can be met in a run. The two as one still only come up after both.
- Once the secret boss has been fought, nothing calls him and he isn't at the campfire, and "Leave him some food" is gone (it only made him easier to find).
- An act's very first map is set by hand and has none of them.
- Checked: 3,000 maps, nobody missing; auto-played runs; `tools/check.js`.

**Check in play:** fight one of them, then look at that act's map on the next run.

<a id="secret-boss-done-2026-12-15"></a>
## After v0.89.0: the secret boss is finished (plan 51, steps 9 to 11, 2026-12-15)

The user: "perfect keep building until everything is done". Not committed. Verdicts pending.

- **He is in the game.** After area 2 has been beaten, with all five in the party, from act 2 of area 2 on. Five ways: luck, an elite beaten with nothing getting through, two road bosses in one run, walking past three stops, and counting everyone at a campfire.
  A meeting earned too late in a run waits for the next one. Until he has been met he sometimes stands far back in ordinary fights.
- **What he pays:** each form beaten pays, even when you lose. Three boons of his, five weapons (one for whoever lands the last hit), five outfits (that fighter's, if nobody was knocked out in his last form).
- **Outfits** (new: `js/outfits.js`): an OUTFIT tab on a fighter's page at the Gate once theirs is won. They change only how the fighter looks, in fights, scenes, the town and at the camp.
- **Fixed: the Black Sun could go on for ever.** If he was staggered during his ultimate he stayed at 5% health and could not be beaten. Found by the auto-played runs; both runs that got stuck now finish.
- **He hits harder.** In real runs, with boons, 80% timing beat him 60% of the time. Now it is 48% (20 of 42 fights), and 94% at 95% timing. No single hit takes more than 75% of anyone's health.
- **Fixed: a hit's sparks were lost** when a fighter took poison or burn damage and was swapped out in the same instant (`js/view.js`).
- `docs/look/outfit-portraits.md`: prompts for portraits in the new clothes.
- Checked: `tools/check.js`, `tools/aitells.js`, every recording the 65 songs use is there, auto-played runs of area 2 with each of the five ways to meet him, and the first three forms in the drawn game with the outfits on, with no errors.

**Check in play:** wake him up; the OUTFIT tab; "Count everyone" at a campfire.


<a id="epic-themes-2026-12-14"></a>
## After v0.89.0: the boss and fight themes written again (2026-12-14)

The user: "much better, please use the study today to remake boss and important fight themes to be more epic".

- **36 songs**: the fight songs of every place, all the elites, and every boss and rival except the six approved the same day and the secret boss. Each keeps its own tune, key and jokes.
- **What's new in each:** the tune in three or four octaves, one low rhythm for strings, brass, piano and drums together, a slow part, a climb with a beat of silence at the top, and the whole tune back in a higher key.
  Second songs have First Light in major with the choir.
- **Gone:** shamisen, koto, harp, music box and marimba in fights.
- **Not changed:** the six approved songs play the same notes as before. "Not a Sound", while the Black Sun lies there, is the old one.
- **Files:** js/songs/epic.js is new (the shared parts). tools/songcheck.js and tools/music.html read the order of the song files from index.html.
- **Checked:** every new song renders without an error, and nothing clips. Nobody here can hear them; the levels were measured against the approved songs.
- **Verdict:** "sounds amazing" (2026-12-15). All 36 stay.

<a id="better-orchestra-2026-12-14"></a>
## After v0.89.0: a better orchestra, and the older songs redone on it (2026-12-14)

The user: "any other higher quality instruments we can get?", then "Can we download all of these please and redo all the important music with them".

- **New recordings** (VSCO 2 by Versilian Studios, CC0, 166 files): violins, violas, cellos, horns and oboe now have a soft and a loud recording of each note, so playing harder sounds
  different and not only louder. There is one real solo violin, and a flute that swells on long notes. The piano in every song is the concert grand.
- **What was wrong:** the game had the softest recording of every horn, cello and oboe note, even at the loudest moments, with five to fourteen notes between horn recordings.
- **The older songs** (js/songs/renew.js): the tunes are the same. The synthetic choir is the recorded one now, harpsichord and harp runs in fights went to the violas and piano, and
  most fight, elite and boss songs go round twice before they repeat. The second time, one violin often takes the tune first, and then everybody plays it.
- **The six newer boss songs and the title screen's** keep their notes and play on the new recordings. Where one violin plays alone, it is a real one.
- **Checked:** all 63 songs, 101,369 notes, play in the game without an error; no clipping. The heaviest song lost 0.009 s of sound in 45 s of play.
- **Verdict:** "much better". The fight and boss songs were then written again (above).

<a id="secret-boss-songs-2026-12-14"></a>
## After v0.89.0: the secret boss's four songs (2026-12-14)

Step 8 of plan 51 (js/songs/boss-nobody.js). His tune is First Light, whistled, and he never plays its last note.

- **Form 1, "Hands in His Pockets":** the whistle and a slow drum.
- **Form 2, "One Hand":** G minor put under the same notes. Bass and drums, then piano and violins, and a tune of his own.
- **Form 3, "Both Hands":** C minor under them. Horns, and a part where the tune changes instrument every bar, as his metal does.
- **Form 4, "Everything":** both of those, the whistle over the top, the choir in four places, and First Light in its own key. There, once, the last note lands.
- **When they start:** forms 2 and 3 as their title comes up. Form 4 as the wing snaps open: its first eight seconds last until his health is back. It's quiet from the moment he catches your blow.
- **A whistle** was made for it (tools/mkwhistle.py), not recorded or downloaded. Orchestra only, so the guitars in the plan are horns and low brass.
- **Song 4 approved 2026-12-15**, heard over the third heal. tools/mkvideo.py films a fight with its sound. **To check:** the other three by ear.

<a id="secret-boss-endings-2026-12-14"></a>
## After v0.89.0: the secret boss's two endings (2026-12-14)

Step 7 of plan 51 is built (js/foes/nobody4-end.js).

- **He loses:** flat on his back, out of breath: "...Oh, that was good." He kicks himself up, it hurts, and he laughs about it. The wing stays on the road as feathers. His three swords (stuck in the road since he fell)
  sink into the road and come up in his hand as one black bar. He walks to whoever hit him last and holds it out, and it is that fighter's weapon as they take it. He walks off
  whistling First Light. The camera follows his footprints to where they stop, and the tune stops one note early. VICTORY waits for all of it (about 24 seconds).
- **You lose (any form):** he walks over, crouches by whoever fell last ("Nearly. Eat something."), leaves a potion and goes. Space skips it.
- **Fixed on the way:** in the third heal, and when he walks off bored, he walked away still facing the party. He turns round now.
- **Not yet:** the weapon is only shown, not given (step 9). Losing doesn't yet put a potion in the pouch or keep the run going; that comes with the event he is met in (step 11).
- **To check:** films 101 to 103, and the sounds.

<a id="secret-boss-whole-road-2026-12-14"></a>
## After v0.89.0: the secret boss's last big move, and no more snapping (2026-12-14)

The user: "go" (The Whole Road), and "on those previous moves you sent make sure he isnt glitching out any time".

- **No more snapping.** All thirteen of his last form's moves were played frame by frame, hit and blocked, with a script that lists anything that moves too far in one picture. Found and fixed:
  - When a blow was blocked perfectly he slid 30 pixels off his own swords for a third of a second.
  - When he turned round he was flipped in one frame, several times a second while spinning. Now he narrows and widens as he turns, and so do his wing and the swords in his hands.
  - A sword leaving the ring could snap half a turn.
  - After a sword move in All of It he was home in two frames. He walks it now.
  - Anyone thrown or dropped could jump 60 to 80 pixels in one frame. It is spread over two or three.
- **The Whole Road** (js/foes/nobody4d-moves.js, nobody4-road.js, nobody4-place.js): once, at a quarter of his health, about 30 seconds. He puts one of you through the road and stands on
  their back all the way down, then goes through the Ashfall Steppe, the Lantern Abbey, the Frozen Mere, Mistpine Hollow and the Cliff Road, with a different one of you in each. Then
  straight up, and he lands on the road hard enough to bring it down.
- Stop the big hit of a place with a perfect press: the next place is one hit shorter, and the last blow loses a twelfth of its strength (half, for all six).
- After it the road is on the ground. No more rally, and he leaves your moves alone.
- **Win rates at 80% timing:** 12 of 40 whole fights (30%), 20 of 40 from the last form on.
- **To check:** films 97 to 100, and every sound.

<a id="secret-boss-rally-2026-12-14"></a>
## After v0.89.0: the rally, and swings that fit his swords (2026-12-14)

The user: "make sure the animations fit his sword", "like the all of it", and "now i want you to develop the rally".

- **The swords:** the edge now leads every cut, in every form 4 move. In All of It he swings one of his own three swords, not the old metal shape. How far he
  stands, where his hands are and how big the trails are all go by the length of that sword.
- **The rally:** stop the last hit of his combo with a perfect press and the count starts. The next fighter goes straight in, he answers with one short move, and
  a perfect press on that one's last hit keeps it going. Each count is +10% damage, up to +100%. His answers get 12% stronger with each count.
- **Miss one** and he does a full combo at once: Keep Up the first time, then any of his others. After that you get one attack he won't hit back.
- **Healing or any other move that isn't an attack** ends the rally. He does nothing about it.
- **Five answers:** Right Back, Stay, Behind You, Hello, No. **Keep Up:** 18 to 21 hits, all over the rock, and it ends with the road cracked open.
- **On screen:** the count is at the top left, under his eyes.
- **The auto-battle** saves its heals for the free turn unless somebody could fall.
- **Fixed:** on a throw's landing the hero was drawn back at their own spot for a moment.
- **Win rates at 80% timing:** 12 of 40 for the whole fight, 16 of 40 from form 3. Perfect timing won 40 of 40.
- **To check:** films 91 to 96, and all the sounds by ear.

<a id="secret-boss-five-more-2026-12-14"></a>
## After v0.89.0: five more moves for the secret boss's last form (2026-12-14)

The user, on the first three: "yeah these are sick, i want like 5 more moves before the rally".

- **New:** Not Looking, Take a Seat, Which One?, Over the Edge, All of It (plan 51, step 6 says what each does). Films 87 to 91.
- **Over the Edge:** while there is no road under the party, their target marks fall with them and they have no shadows.
- **Win rates at 80% timing:** 45% from form 3, 30% for the whole fight.
- **To check:** the five films, and all the sounds by ear. He can't be met in a run yet.

<a id="title-theme-2026-12-14"></a>
## After v0.89.0: a piano theme for the title screen (2026-12-14)

The user: "i want something akin to dearly beloved or to zanarkand for the opening theme song for the game to play on the title screen", and "it'd be okay to
have a motif from beloved or zanarkand in it as a nod to it".

- **First version** (C minor, the old piano): "a bit.. less depressing? and a bit higher quality? sounds like its underwater".
- **"Before First Light"** (js/songs/opening.js), second version: E-flat major, a little faster (74), about two minutes before it repeats. One piano with a soft
  rocking left hand and a tune that steps up and holds. Strings join, it climbs, First Light comes in whole with the violins, and it ends at rest.
- **A real concert grand:** the Salamander Grand Piano by Alexander Holm (CC BY 3.0; credited in music/samples/CREDITS.txt), in stereo. The old piano's
  recordings have almost no high sound, and the player darkened soft notes on top of that. In the quiet parts the clear upper sound is about 25 dB stronger.
- **The nod:** To Zanarkand starts by dropping an octave and climbing back up the chord. This does it in the major over the opening bars and once more at the end.
  The rest of the tune is the game's own.
- **First Light** still plays in the opening scene and when a run comes home.
- **Fixed:** a browser that had kept the old list of recordings played a new instrument as silence. The recordings now carry their own stamp (PACKS in js/music.js).
- **Verdict on the second version:** "its nice, i like it".

<a id="three-songs-2026-12-14"></a>
## After v0.89.0: new music for the Shrouded Man, the Saint and the two as one, in the game's own style (2026-12-14)

The user first asked for these three fights' music to be "all epic" with a choir when they change form, and after hearing that version: "it's better but
i think i want a general rescoring, take inspiration from games like ff and kingdom hearts ... then rescore these fights entirely", and "I want this to
be what the game does moving forward".

- **All six songs are new:** new tunes, new chords. Only First Light was kept, and it is in every one of them.
- **The house style** is written down in plan 09, section 7: a running piano all the way through, violins with long tunes, brass and organ for weight,
  a slow start and a slow middle, and a choir that waits for the second form. Orchestra only.
- **A real recorded choir** (twenty singers, free to use with credit: music/samples/CREDITS.txt) in place of the one made by a program.
- **The two as one:** his tune and hers were written over nearly the same chords, so their song plays them two bars each, then both together.
- The Saint hums her new tune in the scene before her fight.
- **Made bigger the same day** ("find any other resources to help make the songs epic ... look up way more scores please and study them"). What was read
  and what came of it is in plan 09, section 7. In the game: the whole low end plays one rhythm, timpani are tuned to it, big tunes are in four octaves, the bass climbs a step a bar into every big return and stops dead before it, and the second songs start and end
  with a bar for one or two instruments alone. Tunes now sound like a section: a second player on each line, on the other side of the hall. Same tunes, same names.
- **The choir sings legato.** The first bigger version chanted: "its very choppy ... id prefer more legato". The short notes are now long lines, every note runs
  into the next on one breath, and held strings sit under the voices in place of hammered ones.
- **Piano and violins lead, and the choir is rare.** "maybe we can use the choir sparingly and focus on the other instruments more, namely the piano and violin
  and orchestra". In the three second songs the choir now sings in four places only: the first chord, the top of the climb, First Light, and the last time through.
  Violins in two octaves with the piano on the tune have the rest, with horns and trumpets behind them. The piano plays the big tunes in the first songs too.
- **The choir breathes.** "when it sings a note it just holds that note and transitions to the next note jarringly ... like a robot switching pitches". Phrases now
  grow and ease, long notes swell, women and men take breaths at different times, and notes melt into each other without a slide. Violins, cellos, horns and
  winds get a gentler version of the same.
- **The Saint's songs and the two-as-one's, again from nothing.** "I think I want a rework on saint's and the mix, the shrouded man one is nice but too much plink plink
  plink in saint's, can we go from the ground up". No music box, harp, harpsichord or plucked strings in any of the four. Her new tune is long and slow, on one violin, over
  strings that rock like water, with a low heartbeat on the drums: asleep at first, racing once her eyes open. It was written to lie on top of his, so the two
  as one now play his real tune and her real tune at the same time. She hums the new tune in her scene. His two songs are unchanged.
- **The music no longer breaks up in busy places.** Every note had its own filter and vibrato, and the biggest bars dropped about 3 seconds of sound out of 11
  (measured with the browser's own count). Notes now share a filter and the vibrato is written into each note: a few hundredths of a second, nearly the same as with no music. This helps every song in the game.
- The score engine can now change speed and bar length inside a song, slow down into a pause, and start fast string notes on time. New:
  js/songs/house.js, tools/songcheck.js, tools/mkepicchoir.py, tools/mkonsets.py.
- **Verdict:** all six stay. The Shrouded Man's: "nice". The Saint's and the two-as-one's: "yeah this is good lets keep these".

<a id="story-holes-2026-12-14"></a>
## After v0.89.0: the story's holes, and all the dialogue in play order (2026-12-14)

The user: "fix the holes and make sure dialogue flows well and naturally". Every scene, camp, event and bond talk in both areas was read in the
order a run plays it. What didn't connect, and what it is now:

- **The hole in the sky** was over the first mountain in area 1 and far away in area 2. Now they see from the top of the road that it is way past it.
- **The Stranger** never said why he fights. At the Abbey he asks them not to close it, and afterwards they ask why he never told them. Sophie knows
  him from the road; he taught Celestia. He still keeps what closing it does to himself.
- **The dragon** was never mentioned before its fight. The area 2 view and the night camp now say what it is and that nobody knows how to beat it.
- **The Hunter's scar** is set up at the shrine ("You got her right across the eye").
- **Tess and Celestia** had no reason to be at the mine, and Simon no past. New camp talk, the first rest of act 3 (`PAIR_NIGHT`, js/camptalk.js).
  New lore: the Tuskers wrecked Tess's village, an ember burned down Simon's theater, Celestia grew up at the Abbey.
- **The sword talking** after the nest now depends on whether the player has heard it before (`swordTalk`, js/nest-story.js).
- Area 2's camp remarks are about area 2 (ash, sheep, no birds), and area 1's stay in area 1.
- **Area 1's ending showed three "picture not made yet" boxes.** Two use paintings the game already had; the last one is a new animated scene,
  the Stranger in a room of cold swords (js/scene-vault.js, js/fields-vault.js; viewer tools/scene-ash.html?scene=abbeyVault).
- **Approved 2026-12-14** ("yeah keep the backstory"): Simon's, Tess's and Celestia's pasts.
- **To check:** where the hole is, the Stranger's scenes, the room of swords.

<a id="one-long-night-2026-12-13"></a>
## After v0.89.0: how you meet the two as one (2026-12-13)

The user: "ok continue with the event". Plan 50, sections 1, 5 and 6.

- **The odds:** meet the Shrouded Man or the Saint, and the other one is there 90% of the time at the next road stop late enough in the act. Meet
  both, and a full moon comes up over the map, with a stop of its own before the last boss. He can be met in the Ember Hills now.
- **New event, One Long Night** (working name): the scene, a hard fight that never ends the run, and other lines when you meet them again.
- **New:** three boons, a charm (Half a Moon), two songs, a lesson about the two health bars.
- **Its dialogue was remade** the same day, before, after a win, after a loss and for meeting them again: one conversation where each line answers
  the last, and they say what they want from the party.
- **Walking away from a road boss is a joke now** (the user: "just a kind of like silly 'hey wait where you going' type deal"). All seven call after
  the party, each in their own way, and leaving is free. The Painter has a new third choice, "Keep walking", a picture of it (trees on their legs)
  and her own lines the next time. Six-Shot still shoots the bottle, but it's an empty one: no item is lost. Unchanged: the Collector's toll, and
  the Shrouded Man's "Walk past him" (the sword to block); his joke is on "Turn back". Viewers: `&go=...&after=1` counts from the choice.
- **Fixed:** one of its bells could stop the fight with an error (a note that wasn't in the list, `saiBell`).
- Played through by the test bot: won, lost and walked past, each back on the map with the right rewards and everyone healed.
- **To check:** the meeting, the songs, whether the rewards are worth the fight.

<a id="all-acts-balance-2026-12-13"></a>
## After v0.89.0: every act measured again (2026-12-13)

Plan 46's last step, with all twelve new common enemies in. The auto-battle party, no boons or gear, at each act's usual level: 60 tries a fight
(the road bosses, the last three elites and the dragon: 40) at 40 / 60 / 80% timing.

- **Common fights:** every one is won at least 56 of 60 times at 60%. Most are won 50 or more at 40%.
- **Made easier:** the Jackal and Beetle at the start of area 2 (37 wins at 40%, now 58), the lone Cinder Beetle (it left the party at 37% health,
  now 72%), and the Lamplighter with the Swarm (34, now 46).
- **Elites:** 12 to 37 wins at 40%, 50 to 59 at 60% (the Brood Tamer 9 and 32 of 40 on the second count).
- **Act bosses at 40 / 60 / 80%:** Shell Beast 23 / 56 / 60, Frozen Bearer 5 / 45 / 59, Stranger with all five 0 / 20 / 54, the Rival's second duel
  1 / 10 / 48, the Nest 9 / 44 / 59 (of 60), the Black Sun 1 / 17 / 39 (of 40).
- **Optional bosses** (of 40, at 80%): Six-Shot 40, the Collector 27 to 37, the Shrouded Man 23, the Saint 24, the two as one 17.
- `COMMONS=1 node tools/area2bal.js 60` measures area 1's common fights and area 2's early ones, which no tool did before.

<a id="cairn-2026-12-13"></a>
## After v0.89.0: the Cairn (2026-12-13)

The user: "Build A" (the Stack). The last of plan 46's twelve common enemies.

- **New common enemy on the Storm Ridge, the Cairn** (`js/foes/cairn*.js`, names start with `cnr`): alone or with a Storm Kite early, with a Rod
  Bearer or a Thunder Ram later. Try it: `index.html`'s practice fights, or `tools/film.html?fight=cairnAct`.
- **Its rule:** it starts four stones high and adds one every turn, and each stone makes it hit 12% harder. An attack that costs 2 Focus or more
  (or an ultimate, a pair move, or earth) knocks a stone off. At seven it's too tall: the same attack brings it all down for a quarter of its
  health, and it loses two turns. Blocking a whole attack perfectly at seven does it too. Storm attacks add a stone.
- **Moves:** Skim, Bow, Scatter, Offering. A Rod Bearer can call lightning down on it, which adds two stones.
- **It grows no higher than seven** (the plan said eight): an eighth stone put its head behind the party's health. Its name and health are at its
  foot (`tagFoot`, js/main.js), and the camera stays back when it's tall.
- **The line at the bottom of the screen** no longer says "It goes for Sophie, Space: block" during an enemy turn with no attack in it. It says what
  the turn does (js/main.js, every enemy).
- Auto-battle knows the rule (`cnrAuto`). Win rates at 40 / 60 / 80% timing: with a Rod Bearer 57 / 60 / 60 of 60, with a Ram 51 / 59 / 60.
- To check: is it clear that seven is when to hit it hard? Sounds are unheard.

<a id="shell-beast-hits-2026-12-13"></a>
## After v0.89.0: seeing what hits you in the Shell Beast fight (2026-12-13)

The user: "i got hit by something called cinder? idk what happened". CINDER was the Cinder Reliquary, the party's own relic, going off on the same
frame as the boss's blow.

- **Cinder Reliquary** (js/sigfx.js): the blow is seen first; half a second later the fire comes up behind the wearer, with the line "Cinder
  Reliquary: every enemy burns". What it does is the same.
- **Deepwake's first wave hurt the wrong fighter** (js/foes/sb2-moves.js): it washed over one and the damage went to whoever the last slam was
  aimed at. Every enemy's blows were checked for the same mistake (23,010 of them): no other move had it.
- **The Shell Beast is drawn behind whoever it attacks** (js/shellbeast.js): its head hid the fighter it bit.
- **The waves of Call the Tide and Deepwake go behind the party** (js/foes/sb2-fx.js); only a low wash crosses their feet.
- **No more timing rings** (the user: "Yes, remove it"): the white ring closing on the next target in its whole-party moves, and the red circle
  filling up under each target of Tidebreak. The arrows still show who is next.
- **Its splashes and bursts are drawn behind the fighter they land on**, and their light is softer (Fx `hitBehind`, js/fx.js; js/foes/sb2-fx.js).
- To check: every one of its moves at the moment it hits.

<a id="lights-out-2026-12-13"></a>
## After v0.89.0: the Saint is in the game (2026-12-13)

- **Lights Out**, an event in the Ember Hills on runs after the dragon has been beaten: the fires go out, everyone on the road is asleep, and the
  Saint comes down in the moon (js/quietnight.js, js/scene-lightsout.js, js/fields-hillsnight.js). Wake everyone up (the fight), sit down for a
  minute (stay awake while the moon rocks), or keep walking. Losing to her doesn't end the run.
- **Her fight**, plan 49: 28,000 HP, the halo she lends, Eyes Open at 60%, The Full Moon at 20%.
- **Rewards:** boons Full Moon, Give It Back and Sleep It Off; the keepsake Her Blanket; The Night Lamp for Celestia.
- **Two songs:** "Lights Out" and "Eyes Open" (js/songs/boss-saint.js).
- To check: the scene, the stay-awake presses, how hard she is at level 14 and 15, the songs and sounds.

<a id="names-2026-12-13"></a>
## After v0.89.0: the party has names, and more time to read the keys (2026-12-13)

- **Names, the user's:** Ash (the hero), Sophie (mage), Simon (duelist), Tess (archer), Celestia (healer).
- **The player names the hero** at the start of a new save (js/names.js): type it or pick letters with the arrows, the mouse or a pad. Ash is
  already filled in, so Enter keeps it. 8 letters at most. Options > Display > Hero's name changes it. Old saves start as Ash.
- **The others are named once you meet them.** Until then the tag over their lines is THE GIRL, THE DUELIST and so on. Sophie and Simon say
  their names as they join. Tess and Celestia say each other's at the mine.
- About 280 pieces of text use the names now. In text the hero is written `{hero}`; a line that types out goes through `nameLine`.
- **More time to read the keys:** in Sophie's spells and in ultimates, the first keys come up when they always did, and the ball sets out 0.75 s
  later than it used to. Nothing stops: she gathers or he charges a little longer. Only the starting keys: the second part of an ultimate
  goes on as before. A pair move's row of keys has 0.75 s more on its clock. Sophie's Q Q Q and everyone's normal moves are the same.
  Options > Battle > Time to read keys: Off, Short (0.4 s), Normal. (readRoom, js/engine.js; qteDraw, js/skillfx.js.) Turned down first: a
  card before every move, holding the fight still, and the extra time on every row.
- To check: how 0.75 s feels.

<a id="craft-tabs-2026-12-13"></a>
## After v0.89.0: crafting by fighter (2026-12-13)

- **Craft, Temper and Break down have a tab per fighter** (js/ui2-craft.js): a face for each one who has joined, with their weapons, then
  armor, then charms. With only the hero there are three tabs; each fighter who joins adds one. A tab with nothing in it is hidden.
- The title and colours follow the open tab ("Craft Grimoires", in the mage's pink). A gold square marks a tab with a new blueprint, and
  Craft opens on that tab.
- A weapon's card in Craft shows what it would change against the one that fighter has equipped.
- Q and E, left and right, Tab or a click change tabs. Once the charm stall is open, its charms are a single list with no tabs.

<a id="press-feedback-2026-12-13"></a>
## After v0.89.0: press timing, press and hit feedback, item pictures (2026-12-13)

- **Timing of the keys.** Keys used to light up to 0.1 s before they were due, and the shapes on ultimates never touched their key. Now the
  shape is on the key at the moment to press, the key lights then, and CLEAN / GOOD / MISS shows as you press. The mage's Wisp Bolts
  and Storm Lattice have more room between presses. The bar on the duelist's quick attacks comes up 0.2 s sooner.
- **tools/keytiming.js** plays every move and ultimate of all five fighters and checks this. Run it after any change to a move's presses.
- **Clean, good and miss feel different** (js/pressfeel.js, cueBurst and cueWord in js/ui2-fight.js): a word, a burst and a sound each. The
  clean sound climbs with each clean press in a row.
- **Enemy hits:** a white flash and a tick on the frame the hit lands. Damage taken adds a burst, red screen edges and a short freeze.
- **Items have pictures** (js/itemicons.js) in gear, the Forge, the stall, the Storehouse, the Archive, rewards and the end of a run. A
  weapon is on its fighter's colour with their name, blueprints are blue, relics gold. The card says it in words ("Healer's lantern",
  "Armor for anyone"). Lists keep each fighter's weapons together.

<a id="stilt-walker"></a>
## After v0.89.0: the Strider (2026-12-13)

- **New common enemy in the Ash Flats, the Strider** (`js/foes/strider*.js`, names start with `strd`): alone early on, and later with two
  Ash Jackals or with an Ashwalker.
- **It spooks.** Fire, a crit, or a skill that costs 3 or more scares it one step. At the third it runs through everybody, its own side
  too (they lose 22% of their health), and then it's out of breath for a turn and takes 40% more. Left alone for a turn, it eats.
- **Beaten without ever having run, it walks off** into the haze. Otherwise it lies down.
- **Come By:** a calm Strider lets an Ashwalker ride it past the whole party. Once it has been scared, it won't.
- Long Kick, Neck, Ash Roll (Blind) and Bolt, each with its own effects and sounds. Auto-battle knows the rule.
- **The party's counter lands where the enemy is.** After a move that carries the enemy through the party (Bolt, Come By, Doorstep) it used to hit the empty spot it started from. Those moves have `holdPc: true`: js/view.js strikes where the enemy is drawn, and `holdClock` (strider.js) holds it there.
- **The Doorman no longer passes through his own door:** new entrance, new fall, and the door is drawn on the right side of him in his moves.

## After v0.89.0: the Doorman (2026-12-13)

The Ash Flats' first new common enemy (plan 46, section 5.2): js/foes/doorman-moves.js, doorman.js, doorman-fx.js. Names start with `dman`, `dmn` or `dms`.

- **The third one gets in.** He stands behind his front door. The first attack on him does 85% less, the second 55% less, the third 70% more, then he slams it. It counts whole attacks, not hits, and spells count the same. Four icons (Door Shut, Door Ajar, Door Open, Burning Door) show where it is, and so does the door itself.
- Fire lights the door for two of his turns: it opens after one attack and not two, but every hit of his gives Burn. Water puts it out. A perfect block on Slam sends the door back into his face (5% of his HP) and leaves it open.
- Moves: Slam, Knock Knock, Backdraft, Doorstep (one slide through the row, nearest first), and Let Them In with Ash Jackals (they run round behind him, come out through the door, go next and hit 25% harder).
- Fights in act 1: alone (early), with two Jackals and with a Beetle (late). Wins at 40/60/80% timing, 60 runs each: 56/59/60 and 49/60/60.
- Auto-battle opens the door with cheap moves and keeps its best one for the third.
- Shared files: js/view.js, a move on its own clock can ask for 60 frames a second (`hz`); js/pix.js, a sprite can ask for a mirrored shadow (`st.shFlip`).
- Whoever he hits stays in full view: the dust, splinters and fire are drawn behind them, and in Doorstep so is he (js/view.js `v.ord`: the row a fighter is drawn on, for one frame).

## After v0.89.0: the Hollow Mail (2026-12-13)

Plan 46's seventh new enemy, in the Ember Hills: a suit of armor with nobody in it, only smoke.

- **Long Arm:** its arm comes off the shoulder and swings the sword across the whole stage.
- **March:** its legs walk over and kick twice on their own, then the rest flies over and lands on you.
- **Helm Toss:** it takes its helmet off and bowls it at all of you, one after another.
- **Last Order:** the smoke goes back into the armor, the broken sword is whole for one cut, and it hits very hard.
- **Block its attack perfectly** and that piece stays on the floor. It spends its next turn going to get it.
- **When it dies with a friend still standing,** the smoke carries its helmet and breastplate over to that friend. Hit
  the friend with water, or block its attack perfectly, and the smoke goes out. Otherwise the friend puts them on: it
  takes less damage and hits harder until you knock both pieces off.
- **Fights:** with one Whelp early in act 3, with two later. Wins with two Whelps: 55, 79 and 80 of 80 at 40%, 60% and 80% timing.

Smoothed the same day, as asked: it's drawn 60 times a second and not 30; the helm, the loose shoulder and the far arm follow the body
and settle after it; Long Arm's swing is one sweep round the shoulder; the march's flight is one arc; it strides to its target and back
at a walking pace.

## After v0.89.0: the Stilt Walker (2026-12-13)

Plan 46's second of Ember Hills' three, in act 3's fights alone, with a Brazier Bearer, or with the Coal Toad.

- **They're too high up for a sword.** While they're on stilts, hits by hand do 40% to them, and wear down the stilt. Magic and
  arrows do full damage.
- **They fight three ways.** On two stilts: Stride (a hot shoe on one of you) and Rake Coals (fire up under each of you). On one: Pole
  Dance (a kick, then a stab) and Pogo (onto each head). On the ground: Hot Feet (three rake hits) and Iron Shoe (the broken stilt's
  shoe, swung round on its cloth; it burns).
- **The first stilt breaks** at 9% of their health in hits by hand, the second at 14%. When the second goes they fall and are hurt, and
  from then on the hot ground hurts them every turn.
- With a Brazier Bearer: when it pours fire at your feet, the Stilt Walker walks straight into it and stamps harder.
- **The walk on two stilts** was redone the same day (the user wanted it "a bit more convincing"): three heavy steps that each land, dip
  and rock, the stamp is the fourth, and four steps back.
- Measured at level 13: beside a Brazier Bearer 15, 19 and 20 wins of 20 at 40, 60 and 80% timing; with the toad 12, 19 and 20.

<a id="coal-toad"></a>
## After v0.89.0: the Coal Toad (2026-12-13)

Plan 46's toad, in act 3's fights with a Whelp, a Brazier Bearer or a Jackal. The first of Ember Hills' three.

- **What's in its mouth is what comes out.** It spends a turn eating something, you can see it glowing in its throat, and on its next turn
  it spits it. Fire off your floor is Belch, a rock is Cannon, ash is Smokestack (three hits, can blind), a friend is Express (the friend
  gets up and bites).
- **Take a tenth of its health with one move while its mouth is full and it chokes:** the attack never comes, it's hurt and dazed. A
  smaller hit gives it hiccups: it spits right away, 30% weaker.
- A Brazier Bearer throws it coals. Two coals are two breaths. With an empty mouth it also has Tongue and Belly Flop.
- It sits in the hill as a heap of embers until it opens one eye (ARRIVE `there: true`: on the stage before its entrance starts).
- tools/film.html: `&gob=fire:2|rock|ash|friend` fills its mouth, `&first=kind` has that enemy go first, `&burnon=hero` sets a fire under him.

<a id="lamplighter"></a>
## After v0.89.0: the Lamplighter (2026-12-13)

Plan 46's man with the pole, in act 3's fights with a Lantern Moth, a Rockjaw or the Swarm. The last of Hollowdeep's three.

- **His pole holds up to three flames**, and each makes his attacks 10% harder. Gold ones are his. Blue ones he took off you: one good
  effect (Haste, Protect, Regen...), or 1 Focus if you have none. A taken effect works for him while it burns on his pole.
- **Getting them back:** block every hit of an attack perfectly and one flies home; daze or beat him and they all do. Any water spell puts
  one out. With none left he loses a turn lighting his pole again. Small blue flames over the party show what he could take.
- Moves: Snuff, House Rules (one turn, then the pole comes round through everyone), Back of the House (hooks whoever stands furthest
  back), Light the Way (a row of flames on the floor that stands up), Striking a Match, Good Evening (lights a moth's lantern: it hangs
  low, then its next Lantern Drop hits 40% harder).
- He lights a lamp over the stage as he comes in, and it goes out with him.
- tools/film.html: `&lights=mage:haste+regen` gives fighters good effects (write + as %2B); `&wicks=own,haste` sets his flames.

<a id="swarm"></a>
## After v0.89.0: the Swarm (2026-12-13)

Plan 46's bats, in act 3's fights alone and with a Lantern Moth. 240 bats, each flying to its own place, so every shape pours into the next.

- **You can't punch a cloud:** a one-hit move does a quarter of its damage, two hits half, three or more all of it. While it holds a shape
  (after the Hand or the Jaw) the next move does full damage. Block a whole attack perfectly and it scatters and loses a turn.
- Moves: the Hand, the Jaw, the Wheel, Lights Out (covers the lamp; the next attack comes in the dark), Round the Lamp (guards a moth).
- tools/film.html: `&emove=a,b` forces one move, then another.

<a id="clear-night"></a>
## After v0.89.0: A Clear Night, the Shrouded Man on the road (2026-12-13)

The user, after the glass breaking: "yeah thats it, puttem in". Plan 48, step 5. Play him: tools/playroad.html?event=nightman (level 14, all
five joined; no save is read or written). The scene on its own: tools/clearnight.html.

- **Where.** On the Storm Ridge, from the fifth row of the map on, once the dragon has been beaten and all five are along. The first time is
  certain; after that about every second run.
- **The scene (js/scene-clearnight.js).** The rain stops in the air, the cloud opens on a sky full of stars, and when they look down again he is
  on the road. Go through him (the fight); walk past him (one blow, blocked as the fifth piece of his sword shuts); or turn back.
- **The place (js/fields-ridgenight.js), "The Eye of the Storm".** The storm goes on all round it. No Static in this fight (enc.calm, js/run.js).
- **What he gives (js/nightman.js).** The Five-Piece Sword for the hero (each ally's turn opens a piece, up to 5; his next attack does 12% more
  for each) and a Heartstone, two Heartstones after that. One of three boons: Make a Wish, Falling Star, Last Piece. For blocking him as they walk
  by: the Road Star. Missing the block costs everyone 10% HP. Losing to him ends the event, not the run.
- **He keeps score in the sky.** Every fight leaves a star over the road, gold for won and red for lost. Fifteen of them make a wing.
- **Music (js/songs/boss-shroud.js):** "A Clear Night" (one voice, a low organ, a figure of five notes), nothing at all while the sword breaks,
  then "One Wing" from the moment the wing opens.
- **A lesson from the healer** the first time his sword stands open.
- **How hard.** The user: "bump up damage numbers cause its an optional boss". 24000 HP, 150 Strength, 126 Magic, stagger 70 (they were 14000, 62, 50 and 60).
  Auto-battle at level 14 in base gear with no boons wins 0% at 60% timing, 53% at 80%, 87% at 90% and 97% at 95%.
- The move lines of his that ran under the party's panel are shorter. tools/playroad.html plays music now.

<a id="shrouded-man"></a>
## After v0.89.0: the Shrouded Man (2026-12-13)

The first of plan 48's two bosses: body, twelve moves, the change at 60%, entrance, fall, sounds, his rule, icon, glossary entry, enemy move
lines and auto-battle. Watch him with tools/film.html?fight=shroudAct (&shrwing=1 starts him after the change).

- **His rule: the sword shuts.** He has no turn of his own. What the party does shuts the five open pieces of his sword, and he goes for
  whoever shuts the last one (docs/plan/48-the-shrouded-man.md, section 2).
- **Every swing redone** after the user's "a bit weak, clunky/not hitting their mark": the blade is in them when the blow lands, the swing goes
  on through, one sweep of night behind it instead of five rings, and he no longer floats home.
- **He no longer walks** (the user: "he shouldnt have the dorky walk up"). He comes over a pool of night, low and fast, then upright and drifting.
- **Which One rebuilt** ("just go all out with coolness"): three of him circle one fighter and come through them; every cut opens at once.
  Walks Past is now called Passes By.
- **The Last Star has a real ending** ("choreographed better, i want more moves"): five different cuts as he takes his sword back piece by
  piece, each one leaving a crack across the whole sky; then one cut with the giant; and on the last clack of the sword shutting, the night
  breaks along all of them (js/foes/shroud-last.js). It does about as much damage as before. Then ("maybe the final slash can break it a bit
  quicker? the movement of the pieces feels slow") the night breaks right on the last clack and the pieces burst away in about half a second.
  Then ("a few more hits with an even more epic climax"): three giant cuts on everyone, and a last one with a sword as long as the sky. About
  7% more damage than before if nothing is blocked. Then ("i want the glass breaking to look a little more epic but otherwise so good") the
  night shatters into about two hundred tumbling pieces instead of sliding apart in slabs, with glitter after and a sound of its own.
- His wing is kept between frames, so it costs a third less to draw.

<a id="mage-keys"></a>
## After v0.89.0: the mage's keys (2026-12-13)

The user: "i also want the mage qte to be more clear, its a bit cluddered with where the telegraphs are". Each key had two blades closing
from its sides, and in a row they hid behind the keys beside them.

- **One ball of light hops along the keys, landing on each at its moment (hopAt, cueHop, js/ui2-fight.js; o.hop in qteDraw, js/skillfx.js).** It
  is in the spell's element, changes with each key of the ultimate, and is the only thing to watch. The first try was a bar rising to each key;
  the user: "make the telegraph different". The keys stand wider apart in one level row, a little lower than the other fighters' (y 132), with the
  spell's name under them. Timing is the same.
- **Each spell has its own hopper, tail and landing** (HOP_LOOK, HOP_DRAW, hopLand, js/ui2-fight.js), after the user asked "can we stylize each of
  hers that way?". Same hops, same press. Wisp Bolts: a wisp with a face. Frost Lance: an ice splinter. Hailbloom: a snowflake that opens an ice
  flower. Tidemend: a drop. Riptide: a leaping fish. Stone Ward: a tumbling rune stone. Tailwind: a leaf. Storm Lattice: a ball of static that strings
  its net between keys hit in time. Chain Spark: a lightning bolt. Fire Lark: a fire bird. Spiral Weave: a different one for each element.
- Her spells for the party have their keys on the right: the camera comes in on her, and the usual spot was over her face.
- A finished row goes before the next key comes up. CLEAN stands beside the key it is about.
- Two notes over one fighter no longer print on each other, and "added to the Glossary" waits until a move is over.
- Her lesson, the glossary and the line at the bottom say it the new way. The other fighters' cues are unchanged.

### The archer's, healer's and duelist's presses, a look a move

The user: "can i see the healer archer and duelist ones now". Each keeps their own way of pressing and its timing; each move has its own shape
(`PRESS_ART`, `SHOT_LOOK`, `SONG_LOOK`, `DUEL_LOOK`, js/ui2-fight.js). A new move needs a line in one of those.

- **Archer (28 shots):** what she shoots rides the fill to its own outline over the notch: let go as they meet. A heart that splits for Heartseeker, a
  drill for Burrow Shot, a bell for Knell. The drawn part of the bar is rope, wind, frost or lightning where it fits. Let go, each leaves its own way.
- **Healer (9 songs):** each song has its own notes. Buds that bloom (Mending Light), doves (Benediction), candles (Vigil), moons (Lullaby), domes that
  step up (Sanctuary). The notes stand a little wider apart than the bells did. Daybreak: a small sun swings under the row from key to key.
- **Duelist:** his own blade rides the bar to its outline, with its own cut where he stops it. Key strings leave a cut on each key: slashes for Coup, red
  crosses for Rend, cracks for Expose, spirals for Death Spiral. Plain thrusts: his own blades close on the point of contact in place of the four corners.
  Last Curtain: his mask glides along the keys.
- **Spiced up** (the user: "anything you'd do to spice them up?", "Yes, all three"):
  - The archer's shapes live while she draws (`shotPose`): the hawk flaps, the drill spins, the heart beats faster, the eye opens, the sand runs down.
  - Every press clean, and the row does one last thing together: the healer's doves fly off and her candles join on a string of light (`songEnd`), the
    duelist's cuts go off again under one long gold stroke (`duelEnd`), the mage's shapes all leave at once (`hopEnd`), the archer's shots go as a volley
    (`shotVolley`, on moves of two shots or more).
  - A miss goes wrong in its own way: candles puff out, buds wilt, swords and spears snap, hearts break, hawks turn round, his mask cracks, her fish
    flops on the key (`shotMiss`, `songMiss`, `pressBreak`, `hopMiss`). The red stroke, MISS and TOO SOON stay. Timing is unchanged.
- **The hero's presses** (js/heropress.js). A first version gave each move its own closing shape, hit marks and finish. The user: "i think you may have cooked a
  bit too much cuase its hard to see", "try a differnet more simple design". Now one design for all his moves: the move's icon on a small dark disc at the
  point he strikes, and one plain ring closing on its edge. The disc lights up as it is time to press. In time: one thin ring. Missed: the icon goes grey and drops.
  Last Ember and Twin Embers: one ember hops along the keys. Furnace Heart is as it was. The ring's pace and the timing have not changed. Approved 2026-12-13 ("Yes, looks good").
- The Tusker's thought bubble glowed white and its face could not be seen. It is drawn on the interface now, left of its name bar, and hides while the party attacks.
- Falling Star's bar stands lower, under its name. The "added to the Glossary" strip waits until the bar is gone.

<a id="map-to-fight"></a>
## After v0.89.0: Focus by the menu, and the map-to-fight transition (2026-12-13)

The user: "maybe you could have a little ui that shows your focus closer to that side of the screen", and "the transition from
clicking battle to the zoom in to the screen breaking is a bit weird, can we smooth it out". The burn was approved 2026-12-13 ("I like the burn").

- **Focus by the command list** (menuFocus, js/ui2-fight.js): beside the fighter's name in every list. What a move spends blinks, what it
  is short of is flat red. The healer's Resonance is there too.
- **Map to fight** (introBurnDraw, js/main.js): the map stays still and burns away from the chosen stop, with the fight already behind
  it. A first version kept the zoom and the shatter and smoothed them; the user: "i think that pattern of zoom into screen breaking is
  weird, can we change it?", so both are gone, and the sword cuts with them. Yard fights burn from the middle. Bosses keep the swirl.
- Fixed: the old cuts were slicing a picture of the empty field, because the walk ended halfway through drawing the map.
- The opening's clock skips the two frames a fight takes to load, so it doesn't jump ahead of its sounds. New sound: introBurn, unheard.

<a id="perfect-second-spin-2026-12-13"></a>
## After v0.89.0: a PERFECT level gets a second spin (2026-12-13)

The user, offered it: "Yes, build it". When all seven stats rise, ONE MORE! strikes in after the first bonus and the wheel comes back for
another stat (the first one is locked). Risk it works on both spins. js/levels.js toSecond; the first bonus is kept in E.first.
PERFECT comes 1 to 6 times in 100 levels, most often for the archer: between one and two in a whole game, all five fighters together. Offered 1 in 20 for everyone, the user said "Keep it rare".


<a id="campfire-skills-2026-12-13"></a>
## After v0.89.0: skills at a campfire, a swap on the NEW SKILL card, and Risk it (2026-12-13; "yeah thats amazing")

The user: "should we able to let players change abilities mid run at a campfire?", then "Yes, build all three".

- **Campfire:** a free Skills tile, once someone on the run knows more than they can carry. It opens the Gate's skills page (CampSkills in
  js/ui2-gear.js). Also at the camps between acts. Weapons, armor and charms still change only at the Gate.
- **NEW SKILL card:** when that fighter's skills are full, pick one to swap out there and then, or "Not now" (js/levels.js drawSwap).
- **Risk it:** after missing the bright number, keep what you got or spin once more. The second number replaces the first, even if it is
  lower. On that wheel the 1s are 0s, the 2s and 3s are thinner, and it turns 15% faster (LV_RISK in js/levels.js). Keep is chosen first.
- **Odds** for a good player: the second wheel pays 2.0 on average, so a +1 is usually worth risking, a +2 is even, a +3 is not. The average
  bonus goes from 2.4 to 2.6. Nobody gets far ahead: a stat that is ahead for its level still gets the small wheel.
- Fixed: the wheel's lesson came up as a side note over the wheel. It and the Risk it lesson now open in full.


<a id="level-up-2026-12-13"></a>
## After v0.89.0: the level-up screen on the interface kit, and a harder bonus wheel (2026-12-13; "looks amazing wow very satisfying")

The user: "can we revamp the levelup screen to fit this new ui theming? ... the spinner is too easy ... make levels look even more satisfying".
All of it is in js/levels.js (LevelShow); the lessons are in js/coach.js and the Glossary has the new rule.

- **The screen.** After LEVEL UP! over their head, the screen is cut open in the fighter's own colours, with their victory picture. The old
  level number is cut in half by a sword and the new one slams down in its place. A blade strikes through each stat that rose, harder for a
  +3 than a +1. GOOD / GREAT / PERFECT is struck in under them. A new skill gets a card of its own: name, Focus cost, what it does.
- **The wheel.** Space doesn't stop it, it slows it down: a blade grinds on it and it crawls past a few more numbers (1.8 s). The +4 is thin,
  with a +1 on each side; the 3s are wider and sit among 2s. It turns either way, from anywhere, and speeds up while you wait.
  The roll is up to 8% longer or shorter each time, either way alike; it never looks at which number is coming.
- **Odds** for a good player, modelled on the game's own code: the +4 about 3 times in 10 (the old strip: more than 9 in 10). Aiming for a
  3 pays more on average (2.4 against 1.9). The timing setting makes the bright number wider and the wheel slower, or the other way on Strict.


<a id="area2-full-runs"></a>
## After v0.89.0: whole runs of area 2 (2026-12-13)

The autopilot now plays area 2 from end to end: tools/autorun.html?area=2&skill=0.6&n=8 (tools/autorun-area2.js). It starts as a save that
has just cleared area 1 (level 8, all five, rare gear at +2). After a lost run it uses the Forge and sets out again from the act it reached.

**What it turned up, fixed**
- **Levels fell behind.** A party that never lost reached the dragon at level 10; the fight is built for 13. Area 2's enemies now give twice
  the experience (LV_XP_AREA in js/levels.js), and parties get there at 11 to 13.
- **Steppe weapons couldn't be made.** Each needs a part that dropped 2% of the time. Area 2's common enemies now drop their epic part 8%
  of the time and their rare one 25% (2% and 15% before; DROP_TABLE.steppe in js/items.js). A clear run now pays for about one or two pieces.
- The test pages had lost some of the game's files, the dragon's among them. node tools/syncpages.js makes them match index.html again.

**After the changes** (one save's way to clearing the area; wins / tries at each boss)

| Timing | Saves that cleared it | Runs it took | Rival 2 alone | Rival 2 with the party | The nest | The Black Sun |
|---|---|---|---|---|---|---|
| 40% | 2 of 5 in 8 runs | 2 and 4 | 0/5 | 5/9 | 5/5 | 2/7 |
| 50% | 6 of 6 | 1 to 3 | 3/6 | 3/4 | 6/8 | 6/8 |
| 60% | 6 of 6 | 2 to 4 | 5/6 | 1/1 (7/7 when always picked) | 6/8 | 6/11 |
| 80% | 8 of 8 | 1 | 8/8 | | 8/8 | 8/8 |

The 40% row was run before the drop change. No errors in the game, and no fight or screen that can't be left. At 40% the bot should take the
party against the rival: alone it won 2 of 41.


<a id="no-freezes"></a>
## After v0.89.0: scenes no longer freeze, and the game goes on when you tab out (2026-12-13)

You said: "the cutscenes like often freeze every few frames - can we fix that? also can make it so music and the game doesnt freeze when
tabbed out".

**Why scenes froze.** Whenever no key had been pressed for a second, the game painted one background it hadn't shown yet, so that fights
wouldn't stall on it later. Each takes 0.3 to 1 second or more, and the picture stood still meanwhile. In a scene nobody presses keys, so
it happened every 2 seconds until all 25 were done.

- **Backgrounds are painted on a thread of their own (js/fieldwork.js).** All 25 come out pixel for pixel the same, moving parts too.
  Opened by a double-click the browser doesn't allow that, so there one is painted each time the doors close between two screens
  (that dark lasts up to a second longer, for the first 20 or so).
- **Faces in the talk boxes** are unpacked ahead. The first line of talk used to stop the picture for about 0.1 s.
- **Music:** recordings are read faster, and notes are laid 0.9 s ahead (was 0.6), so a slow moment no longer cuts the song.

Times the picture stood still for more than 0.1 s, in 18 to 30 s of each scene (real page, music on, a busy machine; the first moment,
as the page has only just loaded, left out):

| Scene | Before | Now |
|---|---|---|
| The Collector | 9 | 0 |
| The opening | 19 | 0 |
| Meeting the rival | 19 | 0 |
| Meeting the duelist | 14 | 0 |
| The stranger | 10 | 0 |
| The Ink Master | 9 | 0 to 2 |
| The shrine | 11 | 0 |
| Six-Shot | 9 | 1 |

**Tabbed out (js/away.js).** Music, scenes, talk, the town and fights go on in real time, in another tab or with another window in front.
- A fight you play by hand goes on up to the next attack that needs a press, then waits for you there.
- Auto-battle still leaves the presses to you. It waits 5 seconds (time for a screenshot), then plays on without them, so those attacks
  are weak and enemy hits land in full. (You were asked if it should wait instead: "No, keep playing".)
- Scenes still wait at each line unless Auto text is on.
- "Mute in background" in Options is now off by default, for everyone. Turn it on for silence.

To check: a scene on your own screen; tab out during a scene, a fight and an auto-battle, and listen for gaps in the music.


<a id="area2-rewards"></a>
## After v0.89.0: area 2's last two scenes, its rewards and its balance (2026-12-13, committed in 2313baa)

The films were shown and deleted. Scenes: tools/scene-ash.html (&scene=ashFirst, nestGround). Lore shots: tools/film.html
with &mmove=ventShot&eburn=3, rodArrow, or snatch&ehaste=2.

**Scenes (js/area2-story.js), each once per save**
- **Ash (scene 2):** before the first Ashwalker. The grass ends, embers fall like snow, and they all drift to the hero's sword.
- **Her ground (scene 10):** before the nest boss. The nest is made of whole trees with eleven swords in it, and she is above them.
- The hero stood in a squat in every scene where he walks in. Fixed (heroStride in js/campscene.js).

**Keepsakes (js/keeps-ash.js):** beating one of area 2's eight newer elites gives a boon made from its own trick. It is given, not picked.

**Gear (js/gear-ash.js):** the ten steppe weapons have their effects. New: Ash Coat, Wax Coat, Scale Vest, and the charms Clay Mask,
Glass Fork and Jackal's Eye. Two bottles in the shop: Rainwater (clears Burn and puts out the burning place) and the Copper Pin.

**Archer lore (js/plus/archer-lore2.js)**
- **Vent Shot** (Cinder Beetle, 3 Focus): uses up the target's Burn and blows it out of its back. More Burn, more damage.
- **Rod Arrow** (Rod Bearer, 2 Focus): a copper arrow beside the enemy. Storm moves hit it 30% harder for 3 of its turns.
- **Snatch** (Gleaner, 2 Focus): takes Haste, Protect, Shell, Regen or Revive and she keeps it. With nothing to take, she gets 2 Focus.
- **The archer's notes (js/archer-notes.js):** a clean Study on any of 22 area 2 enemies puts what she noticed on its Archive page. The
  Ashwalker's gets longer after the eggshell's drawings are copied, the Hunter's after she is beaten.

**Balance** (tools/area2bal.js, 40 fights each, no gear or boons; wins at 40 / 60 / 80% timing)

| | Change | Wins now |
|---|---|---|
| Two Cinder Beetles; Beetle and two Jackals; Ram, Kite and Jackal; Whelp, Ram and Kite; Whelp and two Jackals | Enemies' HP and damage cut 10 to 15% | 30-37 / 36-40 / 40 |
| The nest boss | HP 19000 to 17500, str 62 to 57, mag 96 to 89 | 5 / 31 / 39 |
| Rival duel 2, alone | HP 14000 to 12500, str 96 to 78, mag 40 to 36 | 0 / 5 / 34 with no gear; about half at 60% in area 1 gear |
| Elites, the Black Sun | None, on target | 10-24 / 34-39 / 39-40; 0 / 16 / 40 |

The Collector is much harder
than anything else in the area (0 / 2-5 / 28-32); he belongs to plan 44's balance step.


<a id="added-fits"></a>
## After v0.89.0: ADDED fits on the reward screen (2026-12-13)

With all five fighters the reward line filled the screen and the flashing ADDED ran off the right edge. When the line is too long and
everyone got the same XP, it now says it once ("XP: +130 each"). If it's still too long, ADDED shows above the end of the line. Code: js/run.js.


<a id="collector-toll"></a>
## After v0.89.0: the Collector is in the game (2026-12-13, not committed)

Plan 45, steps 26 to 28. Play him: tools/playroad.html?event=collector (level 15, all five joined; no save is read or written).
Films: docs/look/collector/the-toll-1.gif and the-toll-2.gif. Theme: docs/look/foes/road-bosses/collector-theme.mp3.

- **THE TOLL** (js/scene-toll.js, js/collect.js): he sits in the road with other people's swords beside him. Fight him and pick three of
  his eight weapons, pay with a piece of gear nobody is wearing, or ask about the wooden sword. He is in about half the runs, in the later
  part of the Ember Hills. Losing leaves everyone at a quarter health and the run goes on. He remembers wins, losses and tolls.
- **What you win:** one of the three boons from the weapons you fought, a Heartstone, and the next of three weapons: Crescent Edge (hero),
  Hook Foil (duelist), Lantern on a Rope (healer). Any gear he took as a toll comes back too.
- **His theme:** "What Have You Got?" and, from Nine Rack on, "Nine on the Rack". Nobody has listened to it or to his sounds yet.
- **A lesson,** THE OPEN HAND, from the duelist, the first time his free hand opens.
- **How hard,** all 56 sets of three weapons, auto-battle with no gear or boons: at the act's usual level (13) it wins 72% at 80% timing and
  5% at 60%. Two levels up, 79% and 10%. Every weapon is within about 6 points of the others. A missed guard on one of his
  heaviest blows takes most of a health bar, and at level 13 now and then all of the mage's. The human-like bot lost its first two fights at average skill, then won ten in a row.
- To check: how hard he is, how he talks, the picker, his theme and sounds.


<a id="rest-hp-bars"></a>
## After v0.89.0: a rest's healing on the HP bars (2026-12-13, not committed)

The user: "as for rest maybe instead of saying the numbers you can just show visually on the HP bar the heal that they'll get."
With Rest, Sleep or the Ember Well's Drink selected, each fighter's HP bar in the left panel shows the health they would get back in
green, with a white mark where it ends. The list of numbers is gone. If everyone is full, or Burning Pact stops the healing, the words say so.
Code: healShown and drawSide in js/run.js, tileWords in js/stophub.js. A choice with a `heal` share gets the same green automatically.


<a id="area2-ending"></a>
## After v0.89.0: the end of area 2, and its missing scenes (2026-12-13, committed in 8f52c21; the user: "yeah looks good")

The dragon has its own field, and the story scenes that were never written are in. Each scene plays once per save.
Code: js/fields-hollow.js and js/area2-story.js. To look at them: tools/scene-ash.html (&scene=ashMask, gateFive, fiveBack or
camp) and tools/field.html?f=hollow.

- **The Hollow:** a bowl of black rock open to the red sky, with hundreds of cold swords in heaps and seven woven baskets of embers.
  In the dragon's last stage the swords near him start to glow. In his ultimate the basket fires stream up into the eclipse and
  burn low until he lands.
- **Setting out (scene 1):** the master counts the five of them before they leave for area 2.
- **The mask (scene 4):** after the first Ashwalker. It is on one knee, reaching for the sword, and its hand follows when he lifts it.
  The hat and mask fall off, there is a smaller mask under them, and then it blows away as ash. The mage keeps the hat.
- **What he didn't say (scene 8):** the camp after act 1, only if the rival has sat at their fire. The mage starts writing
  something and won't show it.
- **The night before (scene 15):** the last camp before the dragon is inside an old eggshell.
- **Five back (scene 19):** straight after the hand in the sky. The master counts them in, the hero asks what is holding it open, and
  the master tells him to rest.
- Checked in the real game's page: each one starts at the right stop, plays once, and goes back to the map, the spoils or the end of the
  run. Not played by hand, and no sounds heard.


<a id="area2-last-elites"></a>
## After v0.89.0: area 2's last five elites (2026-12-13, not committed)

The user went to sleep: "just dont stop and keep going no questions". So every look here was picked by me.
**Approved the same day: "everything is great so keep going".** All their sounds are unheard. With these, every act of area 2 has its full set of elites. Auto-battle wins of 40, at 40 / 60 / 80%
timing, are after each name.

- **The Ash Painter** (act 1) 18 / 38 / 40, look B, The Banner Back. He paints a line between two of you: while it holds, what one takes the
  other takes half of. A perfect block by either breaks it, and so does a swap. At half health he breaks his brush in two and can
  join all three. Ultimate: Crossed Out, where he paints the party on the sky and crosses each one out.
- **The Cloud Eel** (act 2) 13 / 39 / 40. Its light runs from tail to head, and the bite lands when it gets there. Each loop hanging
  out of the cloud makes the run 0.6 s longer and the blow 25% heavier. Ultimate: The Long Way Round, right round the edge of the screen.
- **The Thunder Knight** (act 2) 18 / 38 / 39. He flashes, then the blow lands with the thunder: 1.5 s later at first, 1.0 s from two
  thirds health, 0.5 s from one third. The gap is the same for every thunder move. Ultimate: The Storm Is Here.
- **The Hoard Keeper** (act 3) 10 / 39 / 40. It throws treasure. Catch a piece with a perfect block and the party keeps the gold, 60
  at most. Miss and it heals. At half health the shell splits: less armour, quicker. Ultimate: The Dragon's Share.
- **The Scaled Lancer** (act 3) 14 / 36 / 40. Three vials of dragon's breath on his belt, one for each fire move. When they are gone he
  kneels to refill, and is Vulnerable until his next turn. Pin names who his next Jump is for; swapping them out frees them. From
  half health he gains Burning Jump. Ultimate: Sky of Lances.
- Checked: no blow misses its fighter, the timing cues have no faults, and no body snaps between poses in an auto-battle.
- Fixed for everyone (poseMix in js/hero.js): a long weapon could whirl right round as a held pose settled after a move. It now turns
  the short way.
- Found on the way: tools/check.js had been crashing at area 2. It runs again, and lists 50 moves, some of them from these
  elites: mostly row moves whose next wind-up starts under 0.16 s after the last blow (Three Dots, Two Brushes, Tail Whip, Coin
  Toss, Rust Storm and others). Not changed: a longer gap would put a stop in the middle of those moves. Worth a look in play.

<a id="ash-mother"></a>
## After v0.89.0: the Ash Mother (2026-12-12, not committed)

- Area 2 act 1's new elite, look C (Three Tails). She is in act 1's fights.
- Her rule: she shakes off two tails and each stands up as a copy. Only she has lit eyes and a shadow. A hit on a copy does
  nothing to her, but bursts the copy; a clean block of a copy's bite bursts it too. The tail then grows back.
- Her body, entrance, hurt and fall, Split, Three Fangs, Pyre Howl and Ember Eyes are approved ("shes cool").
- The user: "maybe the clones could have different animations while they're idle?" Each copy now does its own thing: one sits
  and scratches, one sniffs and digs, one lies down, one keeps watch and snaps at the ash.
- **Lights Out**, her ultimate (js/foes/ashmother-dark.js; the user: "looks great but make the final biting less derpy? and the
  face? otherwise its cool". Redone: the head is side-on and the jaws shut once; the user: "give her an ultimate, creative,
  move first"). Once, on her first turn at 35% health or below. She breathes in every fire on the field and it goes black. Eyes
  open all round and bite, two blows each in any order. Then a giant head of ash closes its jaws on all three, one blow each.
  Block a bite in the dark perfectly and that fighter stays lit and takes a third less from the jaws. Auto-battle wins are now
  14, 39 and 40 of 40.
- Approved ("Yes, keep going"): Ash Burial (Slow, and no swapping out until that fighter's next turn), Circle Hunt, Fire Triangle,
  Smoke Swap, Coal Rain, Five of Her (four copies from half health, her mane on fire) and The Whole Pack (first turn at 60%
  health or below, then every fifth turn).
- Changed from plan 25: in Five of Her the group doesn't circle while idle, because each copy has its own idle instead. In The
  Whole Pack the copies stay back and howl, so the fighters can still be seen.
- Strength raised from 72 to 80. Checked: aim 0 misses, cues 0 faults, auto-battle wins 17, 38 and 40 of 40 at timing 40%,
  60% and 80%. The aim check can't time the ash wave or the coals; those were checked on film.

<a id="collector-nine"></a>
## After v0.89.0: the rest of the Collector's weapons, and Nine Rack (2026-12-13, not committed)

- **Nine Rack made bigger** (the user: "it looks so good everything", and Nine Rack "a bit more epic"). Every cut he makes now hangs
  in the air in its weapon's colour. The ring pulls them in and grows into a storm that fills the picture. It goes up through the
  clouds and leaves a hole, and he jumps up through it. The weapons come down out of the hole, each with a column of its colour. Then
  each one sends its colour up to him, and he comes down with all of them behind the spear. It is 1.5 seconds longer. Damage and
  who gets hit are the same. New file: js/foes/collector-nine-fx.js.
- The user: "just continue building every single weapon and ultiamte moves until you're done, i trust you". Seven more weapons
  are built, each with its own rule, its own moves and its own ultimate. He still can't be met in the game.
- **Shield and spear:** he faces one fighter, whose hits do half damage. Ultimate: Downhill.
- **Hooked blades:** a hit you don't guard takes one of your good statuses. Ultimate: Slingshot.
- **War fork:** he throws fighters at each other. Guard in time and nobody is hurt. Ultimate: Hay Day.
- **Iron staff:** a skill he has seen does a quarter of its damage, and he hits back. Ultimate: Three Pieces.
- **Long axe:** guard the last hit perfectly and he loses his next turn. Ultimate: The Tall Stone.
- **Chain whip:** he goes for whoever moved last. Ultimate: Coil.
- **Wooden sword:** his last weapon, with no tricks. Ultimate: Last Lesson. He also uses any skill he took from you: one each for the
  hero, the duelist and the archer.
- **Nine Rack:** once, at 28% health. He throws every weapon he still has into the air and uses them one after another, swings
  them all round him on the end of the chain, and lets go. They stay in the road for the rest of the fight.
- The skills menu greys out a skill he has taken, with the tag TAKEN and how to get it back (js/ui2-fight.js).
- Every new move has its line under the name (js/foetells.js). Auto-battle knows each rule.
- Checked: aim (40 moves, 0 misses, also with fighters walking and falling), no two blows on different fighters closer than 0.45
  seconds, each move with the whole party falling partway through, drawing speed, and 352 simulated fights without an error.
- Not done: sounds have not been listened to; he is easier than planned at good timing (step 28).

<a id="collector-hammer"></a>
## After v0.89.0: the Collector's meteor hammer (2026-12-13, not committed)

- The user: "make sure the full team targets are randomly chosen". Gate Bar and Mountain Wheel now visit the party in a random
  order, and the last extra hit can land on anyone. Every weapon after this one works the same way.
- His second weapon: an iron ball on a rope. Three moves and an ultimate, Every Knot. He still can't be met in the game.
- The rule: after two of the moves the ball stays on the ground behind the last fighter it hit. On his next turn he pulls it
  back first, and it hits whoever is standing there. An icon marks that fighter, and swapping them out works.
- The rope is simulated, so it sags, goes tight and drags on the ground by itself. Fighters can be pulled across the field.
- Daze him and he drops it, even with the ball far out. Fixed for the halberd too: broken in the middle of his own move, it used to vanish.
- Checked: move rules, aim (0 misses), one fighter left, a fighter falling partway through, random order with several seeds.
  Damage is a first guess until step 28. Sounds have not been listened to.

<a id="collector-halberd"></a>
## After v0.89.0: the Collector's halberd (2026-12-12, not committed)

- His first weapon: three moves and an ultimate, Mountain Wheel. He still can't be met in the game.
- The rule: each hit in a move is 15% stronger than the last, and a perfect guard stops the blade. One icon by his name says so.
- Daze him and the halberd flies out of his hands and sticks in the road. He pulls it back out on his next turn.
- While he is out among the party, the soft blur at the top of the screen is held back so you can see all of him (js/lens.js).
- Checked: move rules, aim (0 misses), one fighter left, a fighter falling partway through. His health and damage are first
  guesses until step 28. Sounds have not been listened to.

<a id="collector"></a>
## After v0.89.0: the Collector's body (2026-12-12, not committed)

- The Collector (look B, the Old Soldier) is drawn and animated: entrance, idle, aimed at, hurt, fall, and changing weapons.
- He can't be met in the game yet, and has no moves.
- Six-Shot is approved: the event, the cup game, his reward and how hard he is.
- Approved the same day. His sounds have not been listened to. What comes next is planned in docs/plan/45-collector-nine-weapons.md.

<a id="six-shot-road"></a>
## After v0.89.0: Six-Shot can be met (2026-12-12, not committed)

- A new road event, THE FENCE LINE, in area 2 act 1 after the first trip. Fight Six-Shot, bet 20 gold on shooting cups
  with the archer, or keep walking and lose a bottle.
- A loss ends the event, not the run. He cuts a notch in the fence post for every fight and remembers the last one.
- Beating him gives The Sixer (a bow), His Coin, a Heartstone, and one of three new boons.
- His foe card, the archer's lesson about his six rounds, and his theme in two parts.
- While he reloads he takes 50% more damage (was 30%). Auto-battle saves ultimates for it.
- Fixed: an enemy move line said "The Six-Shot".
- Polish pass: his pose no longer flicks back at the end of Take a Bow and the misfire, and his hat stays in his hand
  when he's countered mid-bow. The cup count waits until his last line is gone.
- Fixed: pressing a key right after his last line could freeze the cup game.
- Fixed: His Coin landing heads showed SECOND WIND, the name of another boon. It also used to take Second Wind's halo.
- Fixed: the frost from the mage's counter grew at the enemy's starting spot instead of under it. This was every enemy
  that comes up close, not only him.
- The line at the foot of the screen says "He goes for the hero" for Six-Shot and the rival, and "She" for Sable and the
  Ink Master. It said "It".
- To check: play him at tools/playroad.html?event=gunman, and listen to his theme and sounds.

<a id="six-shot"></a>
## After v0.89.0: Six-Shot's body and moves (2026-12-12, not committed)

- Six-Shot (look C, the Showman) is drawn and animated: entrance, idle, aimed at, hurt, after a miss, fall. Approved.
- His cylinder shows his next six rounds. When it's empty he has to reload, and that's the time to hit him. He now has
  his five rounds, Close Shave, Coat Tail and Two for One.
  Details: docs/plan/44-three-road-bosses.md, steps 8 to 11.
- Four tricks: he bows and shoots through his hat, pretends his pistol jammed, steals a bottle (and drinks it when he
  reloads, unless you fill his stagger bar first), and kicks up the coins he left on the ground to shoot them again.
- Two big moves, once each: Fan the Hammer at half health, and High Noon, his ultimate, at a quarter.
- tools/film.html: `&coins=N` puts N of his coins on the ground, `&took=potion` gives him a stolen bottle.
- tools/film.html and strip.html: `&aimat=a,b` aims at him between two times, `&missat=t` plays his look after a miss.
- To check: the films of his moves (docs/look/six-shot/), and his sounds (unheard).

<a id="ink-master"></a>
## After v0.89.0: the Ink Master's difficulty (2026-12-12, not committed)

- To play her: tools/playroad.html (the real game at level 6; no save is read or written).
- She hits harder, acts more often and has a little more health. A painted hit you don't guard in time now leaves two
  strokes of ink, and each of the Carp's leaps leaves ink. Details and win rates: docs/plan/44-three-road-bosses.md, step 7.
- The wet ink lesson opens by itself the first time.
- Losing to her, to Sable or in a duel no longer says "the run is over".
- To check: how hard she is, whether the ink matters enough, and her sounds (unheard).

<a id="brood-tamer"></a>
## After v0.89.0: the Brood Tamer and her drake (2026-12-12, not committed)

**Grand Finale** (the user: "can we get a cool finishing move/special move?"; verdict pending). One move they do together,
once a fight, after the chain has snapped: she grabs the broken end, he swings her round the party three times with her whip
on fire, quicker each time, and hits one fighter each time round. He throws her into the sky and breathes fire onto her whip,
and it comes down as a dragon of fire that goes through each fighter in turn and stands up out of the ground at the end.
- It comes when either of them is down to 45% health, or on his third turn off the chain. At 30% they shake off Broken or a
  Stun to do it. In 60 test fights it came up in 57, and they won 8, 18 and 20 of 20 at 40%, 60% and 80% timing.
- Times are in `FN`, rules in `dkFinalePlan` and `tmLast` (js/foes/tamer-moves.js), drawing in the Grand Finale part of
  js/foes/tamer-fx.js. `bzBlaze` (js/foes/brazier-fx.js) draws the same fire faster, and takes `big: true` for wide fires.
- Last polish: she no longer looks see-through up high (the lens blurred the top of the screen; `fnClearK` keeps it sharp, and
  js/lens.js now also listens to `sixClearK` in the real game, where it was being ignored); the dive has no sharp corner; the
  dragon's jaw opens less and its head turns the short way; their name plates hide during the move (`art.noTag`, js/main.js).
- **A new ending** (the user: "the dragon at the very end gives me a vibe it'd do something so give it a sort of climax"): it
  stands up, draws in all the fire on the field, and crashes down on the whole party at once. One press guards everyone
  (`dkCrashNext`, js/foes/tamer-moves.js). Its wings stay burnt into the ground. The dives hit softer to pay for it: 8, 17 and
  20 wins of 20 at 40%, 60% and 80% timing. A blow with `def.crash` shows every aim arrow lit (`AIM.all`).
- The wound's breathing light (`WoundLive`, js/fields.js) lit a whole box of sky on red fields. It now lights only the tear.

- After the user's notes on the first films: all his fire and the molten glob now leave his open jaws, and he turns his
  head to aim. Her whip arcs over his back. Burn It All dives on a slant, and kicks up dust where the grey smoke was.
- Last polish ("a bit more smooth/naturalness polish and its good!"): both are drawn 60 times a second in their moves
  (`hz` on their art, 30 for everyone else), they never stand dead still between turns, she crouches before Whip Dance's
  jump, and his front feet stay planted through Thrash.
- She has one whip: a thrown lash swings back into the whip she holds, and the next is thrown from there (tmLash, tmHeld).
  Before, the last lash hung low while a second whip went up with her in Whip Dance's jump.
- For every enemy (js/view.js `dispTime`): after a party counter, the pose catches up over the rest of the move instead of
  rushing, and an enemy's move in slow motion is drawn 120 times a fight-second, not 30.
- tools/film.html: `&real=1` now draws between two fight steps, so slow motion no longer films each picture twice.

- The user picked look B, the Bone Hood and the Hound. Both are drawn, animated and in act 3 (js/foes/tamer.js, drake.js,
  tamer-moves.js, tamer-fx.js). Act 3's elite is the Ash Pilgrim or this pair; the hand-set first trip has the pair.
- 15 moves. While the chain holds he moves only when she orders it, and the number of whip cracks says which move is
  coming. At half his health the chain breaks and he fights on his own.
- The auto-battle at act 3's usual level wins 9 of 20 with a weak player, 18 of 20 with a middling one, 20 of 20 with a
  good one: about the same as the Ash Pilgrim.
- Big fires draw much faster, pixel for pixel the same (bzBlaze in brazier-fx.js).
- To check: the moves, the sounds (unheard), how hard they are. They play the usual elite music.

<a id="ash-pilgrim"></a>
## After v0.89.0: the Ash Pilgrim, and stronger ash (2026-12-12, not committed)

- The user approved the Duskwing's wingbeat and the Tusker's charge ("looks good, keep building"). The ash in the air on
  the Ashfall Steppe and in the Ember Hills is now bigger and brighter, mostly behind the fighters.
- **The Ash Pilgrim (plan 38)** is drawn, animated and in act 3 as its elite, in place of the three whelps. What changed
  from the plan is at the top of docs/plan/38-greatsword-elite.md.
- Verdict, 2026-12-12: the user keeps both the Ash Pilgrim and the stronger ash. To check in play: his sounds (unheard) and how hard he is.

<a id="v0.89.0"></a>
## v0.89.0: the whole game in the new style (plan 40)

The user: "i want the entire game in this style and make sure the timings are accurate still". The approved
concept (tools/proto) is now the game's look: js/uikit.js, the user's menu art in art/menu/, the style guide
docs/ui-kit.md. Only drawing and layout changed; no cue keeps its own clock.

### Timings (checked by tools)
- engine.js: pressWin / pressK, the judge's own windows, which every cue now reads. The judge's math is unchanged
  (tools/check.js: judged differently 0 in every row).
- Key cues: tilted coal keys, two ember blades closing on each key that meet it exactly on the landing, the key
  flashing cream exactly while a press would be clean. Plain blows: four corners closing on the contact point.
- tools/cuecheck.js films every hero and mage move at 60 frames a second and checks each cue against the judge:
  2826 cue frames, 0 faults.
- The duelist's bar now draws the judge's real windows: before, the first move of a fight and a frosted duelist got
  a wider band on the bar than the judge used.
- Human-bot runs (average) before and after: about 73% clean, 16% good, 10% miss on presses either way.

### The fight
- The party's plates at the top right: face in the ultimate's ring, health, Kindle, Focus, own gauge, hover notes.
  The one choosing is heated steel. Lessons point at them.
- The command list at the bottom left: leaning blades, the chosen one long steel with its name big; the card with
  what it does just above it. Up and Down (or Left and Right) walk it; the mouse works as before.
- Aiming: the move on a blade, the enemy's card top left, hot corners closing on the target.
- Enemy plates and the boss bar on leaning slabs (the boss bar moved left, clear of the party's plates); the enemy's
  move name on a struck slab; VICTORY on a coal band.
- While choosing, the camera eases out to a calmer 1.18x shot of everyone (menu phase only; nothing on the fight
  clock moves).
- The duelist's Q, the Coup string and the pair-move charge strings use the same keys.

### Every older screen
Panels, slabs and rows everywhere (Options, yes/no, Controls, the glossary, cards, tips) are the kit's leaning slabs
with the chosen row in heated steel. Talk boxes name the speaker on a steel blade. The lesson note sits under the
party's plates in a fight and over the footer elsewhere.

### Town and run screens (helpers)
- Title, save slots, street hints, Gate, Destination, Forge, Stall, Storehouse, Yard, Hearth, Archive: kit look, hot cuts between screens, mouse on every row.
- The run: the map reads left to right (START to BOSS) with a stop card and legend; the run menu (Tab) with PARTY, BOONS, PACK; every stop (shop, well, smith, treasure, rewards, rest, camp, events, crossroads, level-up, run over) on one layout. Logic, prices and rewards unchanged.

### The fighter's page (plan 41, from the user's notebook)
- js/ui2-gear.js: one page per fighter at the Gate with tabs (weapon, armor, charm, skills, ultimate charge; Q/E or click). Gear tabs list every piece for that slot: scroll with the wheel or keys, point at one to compare every stat (green up, red down), Space or click equips. Tab or the faces change fighter.
- Skills: NOT EQUIPPED on the left, EQUIPPED on the right (the slots, then the ultimate's own slot). Drag a skill right to equip it, onto a slot to replace that one, or left to take it off; Space does the same by keys (a full loadout asks which skill to swap out). The order in fights is unchanged, so key letters stay where they were.
- Each fighter has their own colours and motes on their page (hero ember sparks, mage rose and snow, duelist violet cuts with rows leaning the other way, archer moss and leaves, healer gold rings), and the mage and archer stand on the right. Their fight command list and run-menu page take the same colours; timing cues keep one look.
- Sounds of their own (unheard): equip, take off, tab, change fighter and pick up a skill, each with the fighter's own note (hero iron, mage glass bell, duelist thin steel, archer string, healer chime); buy, temper and forge at the shops. Menu music: "First Light, Quietly" (js/songs/menu.js) in the town's menus, much quieter than the street; the run menu lowers the field song to half instead of changing it.
- The first new animated scene: the duelist joining in act 2 (js/scene-duelist.js), made like the soup campfire. He is fighting Duskwings when the hero and mage walk up; they talk, shake hands, and a third Duskwing dives in, where the old choice appears (same results). Each choice ends with its own short beat. Set on the Frozen Mere at night (the user: on an actual pond). Fixed: he popped in at 5 s, because a pose key with no blend time made his pose NaN. About 52-58 s; Space moves on, Shift skips to the choice. Awaits the user's verdict before the next scenes.
- The Gate is now Party, Destination and Set out (the user: "a bit crowded with everyone written"). Party opens the fighter page (Tab goes through everyone); the figures still stand on the right and a click on one opens that fighter. Destination now chooses where Set out goes and comes back; Set out shows where it will go.
- The duelist scene opens on a real fight while the hero and mage walk up: he parries a lunge, spins into the other Duskwing's wing, slips its rake and lunges back, before the last rake and the spinning cut.
- Animated scenes, batch A (js/scenes-a.js): the opening, meeting the mage at the shrine (her choice inside the scene), her joining after the fight, and the master after the first lessons. Unapproved.
- Menu polish: at the Gate the fighter you point at lights up (the others dim) with their name over their head; Set out's card shows the act's usual level beside the hero's (red when well under) and a strip of its foes (? until met); a boon in the shop with two lines of text gets room for them; the new-lesson note comes in on the left on the run's Party page so it no longer covers the gear list.
- Every cutscene is now an animated scene (plan 41 step 6b): batch B (js/scenes-b.js: the man in grey after the Shell Beast, the rival on the road and after his duel, the cold sword on the Frozen Mere), batch C (js/scenes-c.js: the archer and healer at the mine door with the choice inside, the ember after a fall and at a run's start, the nest's eggs), batch D (js/scenes-d.js: the second rival duel's meeting, rematch, together, camp bowl and after). Each plays wherever its picture version did (Cutscene.play prefers ANIM_SCENES); every choice, prize and fight after them was checked to be unchanged. Unapproved; viewers in tools/scene-*.html.
- Talk boxes in the animated scenes, camp talks and picture cutscenes: the speaker's picture is now a cut-out (120 px) behind the box, its lower part hidden by it (the user's sketch, then "behind it slightly, a bit bigger"), no square frame; js/portraits-bust.js from tools/mkportraits.py --bust, uiTalkBust in js/portraits.js. The Crossroads box (at the top of the screen) keeps the framed face.
- The rival's blade lightning in his scenes is drawn where his sprite is drawn: it no longer stays on the ground while he stands on the stone or hops (js/scenes-b.js RivalBase.afterOf), and fades with him.
- (plan 42, the user's second round of art) Talk cut-outs now come from the new waist-up sheets (138 x 184, faces the size of the approved ones), and Sable, the ash trader, the master, both siblings and the man in grey in area 3 have them too. The rival's sword is lightning in all twelve.
- (plan 42) The new title picture with all five; each pair move opens and finishes with its own strip of both of them; the rival's Starfall Waltz, Sable's World's Seam and the man in grey's All Souls and What the Light Keeps open with their strips; the last bond talk of each pair ends on its painting; the Destination screen shows the area's painting, and the first time out to an area plays it with two lines; after the rival's and Sable's fights their full-body picture stands behind the spoils; area 2's last boss has The hollow before it and The hand after it. tools/mkart2.py makes js/art2-data.js from docs/look/art-round2/.
- (plan 42 B1) The mage's battle sprite redrawn from her turnaround: auburn wavy hair with a lock by each cheek, a cream dress with a gold-edged capelet and a red gem at the collar, a knee-length rose-wine overskirt over a cream front panel with a cream frill, tall brown boots with cream cuffs, a bigger pink bow and a wine-red book. Same size, rig and moves; ribbons, flower and ponytail kept.
- (plan 42 B1) The healer's battle sprite redrawn from her turnaround: a navy-violet hood and robe (was slate blue) with gold embroidery on the hood's edge, the cape and the hem, a cream apron with a stitched lavender sprig over a cream underskirt, a leather belt with a pouch and two bells, warm brown skin and hair beside her face, brown boots; her plain staff is now a gnarled wooden crook with a twine binding, lavender and bells, and a brass lantern with a roof. Same size, rig and moves.
- (plan 42 B1) The duelist's battle sprite matched to his turnaround: a plum-violet coat (was blue-black) with silver-edged lapels and silver buttons over a black vest, a violet cravat at the high collar, a belt over the sash, coat tails lined in bright violet, silver cuffs and boot studs, violet beads in his braid, the mask's violet line through the near eye as in his portraits, and a silver rapier with a violet edge, a swept hilt and a silver pommel. Same size, rig and moves; mask off unchanged apart from the coat.
- (plan 42 B1) The archer's battle sprite redrawn from her turnaround: near-black hair with brown strands in a high ponytail with a leather tie, warmer brown skin and gold-green eyes, feather earrings on a gold bead, a ragged olive-moss mantle closed with a gold brooch and torn to her knees at the back, cream rolled sleeves over bare forearms with leather bracers and gloves, a brown leather vest with straps, brown trousers with cream wraps under the knee and tall laced boots, cream-fletched arrows in a quiver at her hip; her plain bow is now tan with green wraps and bone tips. Same size, rig and moves.
- The menu pictures: stray bits left at the edges when they were cut out are cleared (42 files; originals kept outside the repo).
- (plan 42 B4) The rival's battle sprite matched to his turnaround: golden-orange hair with violet in its shadows, a brighter crimson coat open over a cream shirt and his bare chest, two brown belts with gold buckles, sleeves turned back over cream cuffs with brown bracers banded in gold, a bigger cream mantle with gold marks and a gold tassel, cream puffy trousers in tall dark boots with gold straps; his sword is all gold now (golden blade, curled cross guard round a gold boss, red-brown wrapped grip), the thrown sword in duel 2 too. Same size, rig, moves and blade line: the lightning still sits on the blade.
- (plan 42 B1) The hero's battle sprite brought toward his turnaround: lavender-silver hair with a lock over his near eye (one grey eye shows, as in his portraits; were two red eyes), a plum-black coat with old-gold trim and collar, a brown strap across the chest with a buckle and a second belt on the coat skirt, two buckled straps on each boot in place of the red cuffs (in the town run too), crimson scarf; his own sword is slimmer and single-edged, dark steel with a red ember core (was orange and white). Same size, rig, poses and moves; other swords' looks unchanged.
- (plan 42 B4) Sable's battle sprite matched to her turnaround: her ash-white hair long and loose down her back in four locks (the user chose loose hair over the braid), paler grey skin, a high collar edged in white, a white band across the chest, a belt with a white buckle and one white line down the coat (the straps are gone), white cuffs on her black gloves, and both blades outlined (white edge, grey back, white guard), her thrown blades too. Same size, rig, moves and blade line: her void, glints and effects sit where they did.
- (plan 42 B4) The man in grey's battle sprite matched to his turnaround: lavender-grey hair tied up in a bun, a smiling face with short grey stubble (the long beard is gone), grey-mauve robes over a darker inner robe with a cream collar, a cream shawl with gold embroidery over his shoulders and down the front, wide sleeves with cream and gold cuffs, a plum sash with tan ties, a brass bracelet with a bell, brown boots under the hem; his staff is now a straight red-wood pole with a crossbar, and the lantern a round amber one with red ribs, brass rings and a red tassel (the hand bell is brass on a red cord). Same size, rig, poses and moves; his light still sits on the lantern. The lantern is no longer cut off when he lifts the pole high in What the Light Keeps.
- (plan 42 B3) The mage's spells drawn after her effect sheets: frost creeps in a ring of ice round her feet as she builds the lance, and its crystals crack and break into blocks that melt into frost; the storm nodes are orbs with curling static, the drop is a forked violet bolt that bursts out of the floor in violet and leaves sparks crawling on it; a column of water rises by the swell with each key of Riptide, and a puddle with ripples is left after the crash; Stone Ward cracks the ground under her, then rock spikes and dust burst up round each of the party; Tailwind pulls leaves into a spiral on her book, flies as a cutting crescent, whirls in thick bands and leaves torn leaves drifting; Fire Lark's fire burns low round the enemy's feet before it dies. Spiral Weave's storm, water and earth strands land the same way, smaller. Timings and hits unchanged.
- (plan 42 B3) The duelist's, archer's and healer's effects drawn after their sheets: a glint runs down his rapier to a sparkle on the point, a thrust leaves a needle of light with thin cuts fanning off it, and his crossed cut hangs with violet fire, then splits into pieces that slide apart; her drawn arrow is lit with green wind curling round its head, flies with a streak of wind blades behind it, and lands in a white star of green blades with leaves and feathers falling after; the healer's lantern swells in a round glow with a cross of light, her bell sends out rings one after another, healing stands a column of light on each fighter, and petals drift down after. Timings and hits unchanged (check.js and cuecheck.js clean). The helper building these was cut off before it finished checking; one broken line in js/plus/healer.js was fixed on 2026-12-12. Unapproved.

- (plan 42 B3) The hero's fire drawn after his sheet C01 (js/skillfx.js, FIRE_C01): every cut burns as a crescent with a white-hot edge, cooling to orange and red behind it and trailing flame off its back; a creamier core and deeper crimson rim, tips curling over as they rise; fire on the ground about twice as tall; as it dies it leaves thin dark-red flames, rising embers and a glow on the floor; the fire on his blade taller and streaming back. Only his fire; enemy and camp fire unchanged. `&fire=old` in the address shows the old look. The user, 2026-12-12: "Keep the new fire".
- (plan 43 batch 2) Hits drawn after the user's sheet C16 (js/fx.js): a clean cut is a blade of light with shorter strokes beside it that breaks into dashes; the star on a clean or critical hit is a gold cross of long rays with a broken ring and small sparkles (it stays a little longer); a heavy blow from the party, or a heavy blow the party takes, bursts in a ragged star of fire that tears into dark red curls; blocks strike blue-white sparks off the blade; every spark in the game is now a short streak along its flight instead of a dot. `&hits=old` shows the old hits. Timing unchanged (check.js, cuecheck.js clean). Approved (the user, 2026-12-12: "Keep the new hits").
### Full check (plan 41 step 7, 2026-12-12)
- Timing: tools/cuecheck.js, 2826 cue frames, 0 faults. tools/check.js: judged differently 0 everywhere; its gear rule wrongly
  flagged the 15 base pieces for having no recipe (they have none on purpose since v0.87.0), so base gear is now left out of that rule.
- Human-like bot, areas 1 and 2 from an empty save: skilled cleared both in 2 runs, average in 15 (area 1 on run 8). No script
  errors and never stuck.
- Every town screen, every fighter's page and tab, every run stop, the run menu, Options, the glossary and a fight (commands,
  skills, aiming, cues) driven in headless Chrome with keys, mouse, wheel and skill drag-and-drop on a save that had cleared area 2.
  No script errors. Pictures: docs/look/menus-v0890/.
- Fixed: at the Forge the chosen BREAK DOWN ran under the info panel; the chosen word in the big lists now shrinks to fit (cmdList maxW).
- Fixed: Break Down said "You own no gear yet" to a player with 19 pieces; it now says base gear and relics are kept.
- Fixed: on the fighter's page the "X in, Y out" line covered the skill card's text; it now shows up by the tabs.
- Left as it is (older than this build): the "First try: easier timing" line can sit on the fighter's head while the camera is in close.

- (plan 43 batch 3) The rival, Sable and the man in grey after sheets C10-C12: the rival's charged blade glows gold and its edge runs white-hot, his arcs carry lightning, his crosses burst in a big X and leave cracked X scars on the floor; Sable has no crescents left (her cuts are straight white rips with torn smoke), her hits open a white star into a black hole with a spiky lip, dark flame closes round her in a bowl before big moves (saGather, redrawn later the same day: it had looked like grass standing on a ruled line), stones hang and fall after heavy ones, and she steps into Rift Fang and lunges after Void Spear; the man in grey's lantern swells with rings before his spells, his hits bloom in stepped white-gold rings, and a pool of light with embers is left on the floor. Hit times unchanged. Approved (the user, 2026-12-12: "Keep all three").
- (plan 43 batch 4) Ash flakes tumble and embers streak and cool into ash (Ember Hills, Ashfall Steppe, the duel ring, burning places), with smoke wisps; the wound in the sky now lies across the sky after sheet C15 and breathes, flickers and drips embers (js/fields.js WoundLive); the Duskwing beats its wings bigger and unevenly with its body heaving (wyvBeat); the Tusker's charge is a real gallop with all four feet off the floor and dust at each stride. Hit times unchanged. The wound lying across is approved (the user, 2026-12-12: "Keep it across"); the rest unapproved.
- (plan 43 batch 5, common foes) All nine of area 1's common foes have their own effects for every move (the shared kit A1FX is in js/foes/shellback.js; `?vfx=old` turns the new effects off), and the flat moves move with the whole body: Quarry Ox Split, Spin, Drive; Sackhead Roll, Fling, Grind, Re-hoop; Moth Drop; Millstone Man Flour, Turn, Lever; Fogfang Howl, Fade; Crawler Lash, Spit. Bank Shot and Wedge and Wheel have effects of their own. Hit times, damage and tells unchanged (check.js, cuecheck.js clean). tools/mkjumps.py no longer crashes on the landing log. Approved 2026-12-12.
- (plan 43 batch 5, elites and bosses) The Hunter, Road Ogre, Thing on the Roof, White Stag, Shell Beast, Frozen Bearer and Bell Wardens have new trails, impacts and afters (shared `ef` tools in js/foes/hunter.js), and their stiff moves move with the whole body. Hit times, damage and tells unchanged. Still fairly quiet: Dead Calm, Wrong Note, the Roof's Spit, the Shell Beast's Spin and Plate. Approved 2026-12-12.
- (plan 43 batch 6, common foes) Area 2's eight common foes have new effects (shared kit A2FX in js/foes/jackal2-fx.js; `?vfx=old` turns them off): jackal, beetle, ashwalker, kite, ram, rod bearer, gleaner, whelp. New body motion for the kite, rod bearer, gleaner and the beetle's Slag Ball; the jackal stays curled in its Fire Wheel. The beetle's target ring no longer counts down to the hit. Hit times and damage unchanged. Approved 2026-12-12.
- **Effects renewal, batch 6 second half (plan 43):** the Ember Smith, the Storm Dancer and the Hunter's Nest: new effects and body motion. The Nest's wings are no longer cut off flat when they swing low, and her breath is one solid beam. Approved 2026-12-12.
- **Effects renewal, batch 7 first half (plan 43):** 22 party moves redone (mage 4, duelist 7, archer 7, healer 5, counting both forms of Passata); the rest left as they were. Approved 2026-12-12.
- **Effects renewal, batch 7 second half (plan 43):** four pair-move endings redone, beats and timing unchanged. Firestorm: a spinning column of fire with her lightning wound round it (`fsTwister`). Crossfire: one great X, his fire and the duelist's violet (`cfGreatX`). Arrowstep: the Marks driven out the far side of each enemy as blades (`asPierce`). Great Bell: the bell breaks into plates that tumble and land (`gbShatter`, `gbPlates`). The other six were filmed and left. Approved 2026-12-12 ("omg these look SO much better now keep").
- **Fixed:** Great Bell's broken pieces flew up beside the healer, not from the bell; the hero's solo-ultimate splash (the slanted beam) played over Firestorm's and Crossfire's endings (js/skillfx.js); The Sky Opens' last bolt was a knot, now one heavy bolt (js/foes/dancer.js).
- **Fixed:** Piercing Shot stored its arrow's path under the same name as a pair move's key string (`a.pc`), so the fight code tripped over it. Now `a.prc` (js/plus/archer.js).
### After the full check (2026-12-12)
The check above missed the level-up, victory, Crossroads and run-over screens, the run menu's Party and Pack pages, and buying at a
shop. They have now been opened and looked at too (tools as before, no script errors). Changes, all unapproved:
- The Archive lists every foe met (24 on the test save, was 4): its list was fixed before most foes were loaded (bookKinds in
  js/town.js). A boss's later forms share its page, a move with two versions is one line, and the Hearth says "monsters met 24" with no total.
- The title menu is one row along the party's boots (TitleKit.row, js/ui2-town.js), so all five show. Left and Right walk it; Up and Down still do.
- The run menu with PARTY chosen shows everyone's level, health and weapon; a click on a row opens that fighter's page.
- The skills hint is shorter: "Space or drag right to equip."
- Fixed: on a treasure with long boons, "Take nothing" was hidden behind the footer. Reward rows now close up to fit.
- Fixed: on the run menu's Party page the name touched the level and HP line.
- Seen, not changed: the first level-up's lesson note covers some of the stats for about 6 seconds.
- Run again afterwards: cue check 0 faults of 2826; skilled bot cleared both areas in 3 runs with no errors.

### Drop chances in the Archive, and easier boon text (2026-12-12, unapproved)
- The Archive shows a drop's chance beside it once it has been found (dropChance in js/items.js, read from DROP_TABLE, so it follows
  any change there). 40,000 rolls each for four foes gave the numbers shown. The foot says how to raise them.
- A find is now credited to every foe of the fight that can drop it. Foes that share another's material (a Lantern Moth's Dusk
  Feather) said "Nothing yet" for ever. Old saves fill in as the drops turn up again.
- A boss's common material is not listed: the boss table never gives it. Sable, the Hunter at the nest and the Gleaner have pages.
- Boon rows (treasure, rewards, shop, the Boons page): the slabs still lean, a little less, and the words are drawn level. Text is cream
  or white on every row, with numbers, statuses and shares in gold (BOON_MARKS, js/ui2-run.js).

### Level words on every choice screen (2026-12-12; the user said the boon rows look good)
- The smith, well, events, shop supplies, The Run Ends and the go-home screen: slabs lean 0.015, words are level, small text is brighter.
- Fixed: an event choice with a long effect ran off the right edge (The Peddler's Mule). It now takes two lines; all 68 events measured.
- Fixed: on The Run Ends the first item covered "The rest is lost".
- Fixed: a fight's picture could stall for about a second when Kindle had been used in the fight before (the camera looked for a
  fighter from the old fight; one line in View.camera). Found by the bot on seed 13001, which then cleared with 0 errors.
- Still slanted: the town's lists (the Archive, the Forge and so on), which use the town kit.

### One press per command, and menus that move into each other (2026-12-12, unapproved)
The user picked 1, 2, 4 and 5 from a comparison with Clair Obscur and Persona (3, weaknesses beside skills, not picked).
- Fight commands have a key each: 1 Attack, 2 Skills, 3 Items, 4 More, 5 Ultimate, and the numbers pick rows in every
  sub list. On a pad in the main list: X, Y, LB, RB. The key is drawn on its row. Back has no number. In practice fights
  the digits now pick commands; they switch the practice fight only after it ends (Options > Practice otherwise).
- The command list keeps clear of the party: shorter chosen blade, the chosen row's cost beside the fighter's name, the
  camera moved over (View.menuCam), and a small-letter fallback for long names (MENU2.size).
- Run menu: the chosen word slides up and becomes the page's title, and back down again (RunUI.flow, r2Flow). Off with
  reduced motion.
- Run menu, PARTY: hover a fighter, or Left/Right or Q/E, and the big picture changes to them. Only fighters who have
  joined are listed; alone, there is no fighter switching at all.

### Echoes on the cards (2026-12-12, the user's wording, unapproved)
- One line each: "Leaves Frost Echo", then "Consumes Water Echo: the enemy's next turn comes later" (magefx.js echoLines).
  In a fight the Consumes line is grey until she holds that Echo, then bright with READY.
- The skills pages in town show the same lines (they said nothing about Echoes before). The words over her head, the
  Glossary and her lesson say "consume" too.

### Echoes you can see (js/echofx.js, 2026-12-12, unapproved)
- Each Echo has its element's shape (snowflake, drop, bolt, rock with a lit crack, leaf, flame), with a trail and its own
  light. They circle her waist, behind her and in front, so her face stays clear. The gauge on her plate uses the same
  shapes.
- Gained: it flies home from where the spell landed and opens round her. Chosen: the one a spell would consume gets a
  ring and blinks on her plate. Consumed: it dives to her book, goes out with the spell and bursts in its own way on
  everyone it affects (both enemies for Storm Lattice, the whole party for Stone Ward).
- After filming Hailbloom, Riptide, Chain Spark and Fire Lark: a gained Echo follows her (Riptide leaves her by the
  enemy), it opens behind her, Wind's burst is a thick ribbon with leaves, and "Echo consumed" is written under her feet.
- Only drawing: no rules changed. Timing check 2826 frames, 0 faults; a bot run cleared both areas with no errors.

### Sounds (unheard by me)
Menu moves tick like steel, choosing draws a blade, back sheathes it, no is a dull clank.

### To check
- [ ] The fight reads at a glance: plates, list, target, cues.
- [ ] Presses feel exactly as before (timing).
- [ ] The calmer camera while choosing feels right, not too far in.
- [ ] The new menu sounds.
- [ ] The command list replaces the 2x2 command grid of v0.61.0 (the concept's list). Say if the grid should come back.

### The Brazier Bearer (2026-12-12, plan 25, look B; approved)
- js/foes/brazier-moves.js (rules), brazier.js (body), brazier-fx.js (effects, sounds, entrance, fall).
- It feeds whelps: the whelp heals 8%, is Stoked (next fire move +30%, new icon and glossary entry), and its throat
  lights, so clean hits give it hiccups. Auto-battle goes for the Bearer first when a whelp is beside it.
- tools/area2bal.js at act 3's level, 40% clean presses: won 11 of 12 with a whelp, with a ram, and as a pair (two
  whelps: 10 of 12). At 70%: all won. aimcheck: 3 thrown shots, 0 misses.
- In act 3 (js/area2.js): with a whelp (early and late), with a ram, and two together. It drops the ash people's
  materials (Burnt Cloth, Clay Mask Shard, Herder's Cord).
- Events: the procession is now two Brazier Bearers. Loose gold, "Take all of it": even odds of +70 gold, or a Brazier
  Bearer first and the gold after (it was -20% HP). A gamble can now end in a fight (js/roadevents.js).
- The first trip through act 3 is set by hand (js/area2.js HILLS_STOPS): whelp and kite, the helmet, Bearer and whelp,
  rest, the procession, Bearer and ram (the plan had two Bearers, which the procession can already be), the elite, shop,
  rest, boss. Played through to the boss in the real game.
- The whelp's sixth move, Wing Fan (1.50, 2.05, 2.60; 0.35 each): three waves of heat, one at each fighter, and the last
  beat knocks it over backwards. It ends Stoked, and its next move is always fire. A Stoked backfire burns 30% more. At
  50% clean presses a Stoked whelp backfires about 7 times in 10 (a plain one about 4). Approved 2026-12-12.
- Wing Fan, Coal Shovel, Offering, Feather Storm and Wing Buffet hit the fighters in a random order (`mix: true` on the
  move, js/engine.js). Moves that travel along the row still go nearest first after the one they picked.
- Fixed: drawing stopped for up to a second when a burning fighter swapped out as their turn began (js/nums.js).
- To look at: tools/film.html?fight=brazierWhelpAct.


<a id="v0.87.0"></a>
## v0.87.0

## v0.87.0: stop tiles, base gear, foes at the Gate, one set of words, area 1 harder

After the fresh-save run: fix what came up, give everyone starting gear, make the shop and campfire screens
friendlier, make area 1 harder (60% timing should clear about 2 runs in 5), and make the words and keys the same
everywhere.

### 1. Shop and campfire tiles (js/stophub.js)
The shop and the rest stops open on big picture tiles. Boons and Supplies open their own list; Rest, Sleep, Train,
Talk, Go home and Leave act at once. A lit rest tile shows everyone's HP now and after.
- [ ] The pictures read at a glance (boons stone, bottles, signpost, campfire, crossed swords, speech bubbles, house, moon).
- [ ] Mouse and keys both feel natural. Shift, Backspace or a right click goes back from a list.

### 2. Base gear
Every fighter starts with their own weapon, armor and charm (js/gear.js). They show as "base gear" at the Forge.
- [ ] A fresh save starts with them equipped.

### 3. Choose destination shows the act's foes
At the Gate, Choose destination lists each act's foes: met ones as head-and-shoulders cards, a ? card for each
foe not met yet. Pips under a card are its drops, lit once found. Point at a card for the drop names.
- [ ] Every foe is easy to recognise from its card.

### 4. Escape is always Options
Escape opens Options on every screen. Shift (or Backspace, or a right click) goes back in menus and skips
cutscenes, camp talks, road events and lesson pages. A Yard lesson is stopped from Options (Stop the lesson).
- [ ] Nowhere still says "Esc: back" or "Esc: skip".

### 5. One set of words
equipped (not worn), HP (not health), heal (not mend), Skills (not Arts), materials (not parts), stagger bar,
ultimate ring, Kindle bar, good and bad effects, the glossary's status names, pips for Focus and Heat (embers are
money only), "Mage loses 40 HP" in choices, no full stop at the end of a choice's line, American spelling.
- [ ] Anything that still reads differently from the rest.

### 6. Town feel
The hero no longer looks blurry running (drawn between his steps). Building names and messages fade; a closed
building says when it opens; the key bar fits each screen; SPACE enter only shows at an open door.
- [ ] Running along the street looks smooth.

### 7. Smaller fixes from the fresh run
The party's front spot moved clear of the party panel; the map legend fades when a stop is under it; someone not
in the party no longer speaks in the Stranger's scenes.

### 8. Area 1 harder (plan 36, docs/plan/done/36-area-1-stronger.md)
The common fights of acts 2 and 3 are stronger, and the bosses were tuned. 33 autoplayed first runs at 60% clean:
39% cleared (it was 45%). Most losses are now at the Frozen Bearer, then the Stranger. At 80% clean every run still
clears; plan 36 wanted 65-75% there. The balance pass was still being checked when this was pushed.
- [ ] Does area 1 feel harder in the right places?


<a id="v0.86.1"></a>
## v0.86.1

## v0.86.1: smoother, plainer, hits that land

You played to the second boss and said: a strong base, but little things add up to "mediocre". The press prompts
move with the character, the cut into a fight is too quick, some enemy hits make no sense, the boons could be more
fun, the dialogue still sounds AI. Then: "run through them. and find other stuff that'd make the game a more
seamless experience." Nothing is committed.

### 1. Press prompts stand still
Every prompt now appears in one place, top centre of the field: the mage's keys, the duelist's needle bar, the
archer's bar, the healer's bells, the hero's key squares. The hero's timing ring on the enemy no longer drifts
when the camera moves.
- [ ] A long string of keys (the duelist's finisher, an ultimate) stays readable where it is.
- [ ] Nothing important sits under the prompts (an enemy's name, a big enemy's head).

### 2. The cut into a fight is slower
The screen holds a beat, the three sword strokes come one at a time, and the pieces fall for longer: 2.3 s, from
1.6 s. Boss entrances are unchanged.
- [ ] Not too slow on the twentieth fight of a run.

### 3. The dialogue
Every story line has been rewritten: road events, bond talks, camp remarks, cutscenes, the first night, the first
campfire, the rival, the stranger. The rules are in `docs/plan/14-writing-style.md` section 11 (strangers want
things, one joke at most and never last, plain endings, no echo lines). Every scene still does the same thing,
costs the same and gives the same.
- [ ] The opening, the shrine, the first night: do they read like people now?
- [ ] A few bond talks (Talk at a rest).
- New small facts I let in: the duelist hasn't been home in a long time; the hero says "Someone used to tell me
  when to eat" (meant as a hint at his sibling); the hero has used a sword "since I could lift one". Cut any you
  don't like.

### 4. Enemy hits
A new tool, `tools/mkcontact.py`, films every enemy move and measures where the enemy's body is when each hit
lands. Every area 1 enemy's blows were then photographed at their landing frame and checked by eye.
(Results in section 6.)

### 5. The bonus wheel is harder to read
You said the level-up's length is fine (so it is back as it was) but the wheel is "a little predictable and easy to
get what you want". It always had the same order, started at the same slot and turned at one speed, so the +4 came
round at the same moment every time. Now every spin shuffles the numbers, starts at a random slot, and speeds up:
from 1.3x the old slot time to 0.7x over 2.4 s. Waiting for a slow, sure look costs you. The numbers on it are
the same.
- [ ] Hard enough? Too hard on Strict? (The Generous and Assist settings still make the slots wider.)

### 5b. Mage Q Q Q, rewards, stops
- **The mage's Q Q Q basic attack ignored every Q.** The game only lets Q W E R through during spells and a few
  other moves; her new basic attack wasn't on that list. Fixed.
  - [ ] Wisp Bolts: three Qs, each mote bright when on time.
- **Rewards add themselves, visibly.** Gold, embers and XP count up from zero with coin ticks, the line flashes
  and an ADDED tag shows, then the drops come in. Only the boon is a choice.
- **Stops say how many you may pick**, in a gold line over the choices: rest ("Choose one: Rest or Train. Then
  you move on. Talking is free"), camp, the well, the shop, the smith, the reward.
  - [ ] Clear enough, and not in the way of the campfire?

### 5c. Into a stop, and guards
- **A card before every stop that isn't a fight.** From the map, the doors close, the stop's name is struck onto
  a slab in the dark with a short line under it ("SHOP / A trader on the road", or a road event's own name),
  then the doors open on it. About 1.5 s. Story scenes keep their own opening.
  - [ ] Too long once you've seen it ten times? (`STOP_CARD.hold` in js/ui.js, now 0.75 s.)
- **Guards build.** Clean blocks in a row each ring a step higher, throw more sparks and hold a little longer.
  Blocking every hit of a move cleanly (two hits or more) ends with ALL BLOCKED: a deeper bell, a flash, a ring
  along the floor, the attacker knocked back further.
  - [ ] Does a long combo feel better to block now?

### 5d. Map into fights, destinations, gear
- **The map leads into a fight.** When the pennant reaches a fight, the map pushes in on that stop, its mark
  flares, the edges darken, and the sword strokes cut that close-up. (A press during the walk still hurries it.)
- **Choose destination at the Gate.** Next to SET OUT (which now says which act it goes to) is DESTINATION: every
  act you've reached, with its usual level and whether your level still gets full XP there. Pick act 1 to go
  back for XP.
- **Gear before/after.** Choosing a piece shows BEFORE > AFTER, what it replaces, and each stat it changes with
  the difference: green for a gain, red for a loss.
- **Presses wait for a stop's card.** A key or click while a stop's card is up no longer picks a choice on the
  screen behind it.
- [ ] Destination list clear? Gear colours readable?

### 6. What was found in the enemy hits
Checked: every move of all 20 area 1 enemies, bosses and elites included (Tusker, Shell Beast, Road Ogre,
Sackhead, Quarry Ox, Millstone Man, Fogfang, Stag, Moth, the Thing on the Roof, both Bell Wardens, Rockjaw, Mine
Crawler, Stalker, Shellback, Storm Kite, Duskwing, Golem, Frozen Bearer). Almost every blow lands on contact. Two
did not:
- **Tusker, Rampage, second pass:** he stopped short of the fighter and the hit landed on air. He now runs
  through them like on the first pass.
- **Frozen Bearer, Coffin:** the frost breath that freezes you was drawn under the room's bright floor light, so
  it couldn't be seen; you froze out of nowhere. It is now a thick blue stream from his visor to the fighter.
- [ ] If a hit still makes no sense to you, name the enemy and the move. I'll film that one.
- Hits from a distance that look odd on a still frame but are meant that way: the Shell Beast's sea draining
  out, the Bell Wardens' rings, the Bearer's boiling floor (a closing ring under your feet is its warning).

### 7. Boons
A proposal, not built: `docs/plan/done/35-boons.md`. Signature boons that change a move you can see, a boon picked
again goes up a level, pair boons with both fighters on the card.
- [ ] Is this the direction?


<a id="v0.86.0-plan34"></a>
## v0.86.0-plan34

## v0.86.0 (plan 34): easier to get into

You asked for the game to be easier to get into: less taught at once, things hidden until they matter, plain
explanations, and fixes from the audit (`docs/plan/done/34-audit-fixes.md`). Steps 1 to 4 and 6 are built. Step 5 is
skipped, as the plan says to when area 2 comes next. Step 7 (area 2) waits on your answers.

This sits on top of the other uncommitted v0.86.0 work (plates lesson, Lessons tab, NEW tags and so on). Nothing
is committed.

### 1. Small fixes

- The browser tab says **Fallember** (it said "The first exchange").
- The fight's name at the top is dropped when it would run under the TURNS label. "AREA 1 · ACT 3" stays.
- The glossary's Items page now matches the game: up to 5 of each bottle, kept between runs.
- A boon is never offered twice in one pick (it was Blood Price for the hero *and* the mage). Checked over 40 seeds.
- The glossary's Ultimate page no longer says everyone chooses an ultimate (only the hero has two).
- Not changed: the boon "Wildfire" and the move "Wildfire Relay" share a word. The move is plan 33's, still
  waiting for your verdict, so I left the name for you.

### 2. Hidden until it matters

| What | Shows when |
|---|---|
| Swap, under More | someone is on the bench (area 1 act 3) |
| The Gate's Arts row | a fighter knows more skills than they can carry, or a second ultimate |
| The Gate's Ultimate charge row | a fighter has learned a second way to fill the ring |
| Glossary pages for statuses (Harmful, Helpful, Battle) | that status has been seen on someone in a fight. An empty tab isn't shown |
| Bell harms page | the Bell Wardens have been met |
| PACK and BOONS on the run panel | there is something in them |
| The Tannery door | never (it could never open). The house stays, unlit and unlabelled |
| Options "Hero look" and "Enemy look" | removed. The game always uses the current look |
| The archer's Lore | shows how many she knows, not "3 / 15" |

The map legend already listed only the stops on the map, so it needed nothing.

**Old saves:** a save with runs behind it keeps every glossary page it had.

**Not hidden:** MAG, RES and CRIT DMG on the run panel. Some of the hero's moves do use MAG, so hiding it would
mislead.

#### The glossary shows only what you know (you asked for this after the first pass)

- Every page waits until it has been met. A status is met when it shows on someone in a fight. Rules and commands
  are met through the lesson that teaches them, or when they first happen (a first critical hit, a first item in the
  pack). A new save opens with an empty glossary; G does nothing until the first lesson.
- When something is added, a small note slides in: "**BURN** added to the Glossary", with its icon. In a fight it
  sits under the turn line. Three or more at once make one note ("3 pages added to the Glossary"). Notes wait
  until a lesson is closed.
- New pages have a **NEW** tag in the list until looked at, and their tab has a small ember dot.
- Old saves keep every page and get no notes or tags for what they already had.

### 3. One lesson at a time

The first fight now teaches the menu, Attack, pressing and blocking, and nothing else. Every other lesson waits
for the fight where it first matters. A fight gets **one lesson at most**. A member's own lesson always comes
first, and a second new member waits for the next fight. A boss fight keeps its lesson for the boss's own trick
(the Shell Beast's plates). No lesson is longer than three pages (plates keeps its five, as you asked for that
scene).

| Lesson | When | Pages |
|---|---|---|
| The commands | first menu of all | 2 (was 6) |
| Timing | right after | 3 (was 6) |
| Skills | first run fight where the hero has Focus | 2 (new) |
| Counter | the first counter | 2 (new) |
| Heat | the hero first has 2 Heat | 2 (new) |
| Stagger | an enemy's stagger bar first passes half | 2 (new) |
| Items | someone under half health with a bottle in the pouch | 1 (new) |
| Speed | the second run fight | 2 (new) |
| Dodge | the third run fight | 2 (new) |
| Evasion | the first enemy that can dodge | 2 (new) |
| Analyze | the first elite | 1 (new) |
| The bench | first fight with someone on the bench | 2 (new) |
| Arts | someone first has a choice of moves | 1 (new) |
| Ultimate | a ring first fills | 2 (was 4) |
| Mage, duelist, archer | their first turn | 3 each (were 6, 10 and 5) |
| Elements (mage) | her next fight | 2 (new) |
| Mask off (duelist) | he first unmasks | 2 (new) |
| Study (archer) | her next fight | 2 (new) |
| Levels, The bonus | the first level-up | 3 each (were 6 and 5) |
| Bonds | area 2's first fight after bonds start | 3 (was 7) |
| The road | the first map | 2 (new) |
| Boons | the first boon pick | 2 (new) |
| Embers | first time on the street after a run | 2 (new) |

The Forge and the Stall got no lesson: their keepers' panels already explain them.

Every lesson can be read again in the glossary's Lessons tab. **Old saves** with runs behind them skip the new
basic lessons; they still get the new member ones (Elements, Mask off, Study) only if that member's own lesson is
still untaught.

**Checked:** a first run played on autopilot, lesson by lesson:

| Fight | Lesson |
|---|---|
| A Tusker | The commands, Timing |
| (reward) | Boons |
| (map) | The road |
| Two Duskwings | Skills |
| At the shrine | Mage (then The bonus at the level-up) |
| Tusker and Duskwing | Evasion (then New skill at the level-up) |
| Two Tuskers | Speed |
| Road Ogre | Analyze |
| Shell Beast | Plates |
| Act 2, first fight | Arts (Twin Embers learned) |
| In the mist | Duelist |
| The Rival | Dodge |
| White Stag | Items |

The autopilot never plays the Yard, so the first two show in the first road fight there. With you playing they
come in the Yard.

### 4. Removed (nothing a player sees)

- The old Party screen and the old Arts list in town: neither could be opened any more.
- The party toggle behind them.
- The ten retired stat boons and their icons.

**Kept on purpose:**
- The old boss kits: the new Bell Wardens, Stranger and Bearer are built on top of them.
- The Doom and Shell statuses: Shell is used by one of plan 33's new moves. Doom is hidden from the glossary now
  anyway.
- Old songs: your call. (`builds/` was deleted 2026-12-13.)
- `js/duskwing2.js` and `tools/sfx-old.js`: tool pages still load them.

`node tools/check.js` gives the same output before and after.

### 6. Your decisions (built with the plan's defaults; change any)

- **A, ultimate charge modes:** all 12 kept; the row hides until there's a second one.
- **B, Kindle:** kept hidden, to unlock in area 2 act 2.
- **C, the Smith:** no change needed. Its tempering lasts one run, and its screen already says so.
- **D, similar statuses:** none merged.
- **E, Old look toggles:** removed.
- **F, Tannery door:** removed.
- **G, moves above level 14:** left as they are.
- **H, names:** stand-in labels kept.

### To check

1. A new save: the first lesson, then the first run's first few fights. Does each lesson come at a good moment?
2. Is any lesson's wording off? The mage, duelist and archer lessons are in their own voices.
3. The glossary on a new save: only How to play and Characters at first, more tabs as statuses appear.
4. The Gate on a new save: only Sword, Armor and Charm.
5. The street: the Tannery house dark, with no name over it.


<a id="v0.84.0"></a>
## v0.84.0

## v0.84.0: longer maps, new stops, new events

You asked for:
- the map extended and made smoother;
- act 1 at 7 stops, act 2 a bit longer, act 3 the longest;
- Unknown, Ember Well and Smith stops;
- more random events with more unique rewards: some for one act, some for one area, some for anywhere;
- scrolling to see the whole map.

### Map size by act (both areas)

| Act | Rows | Stops per trip | Stops on the map |
|---|---|---|---|
| 1 | 8 | 7, then the boss (as before) | 13 to 15 |
| 2 | 10 | 9, then the boss | 16 to 19 |
| 3 | 12 | 11, then the boss | 20 to 23 |

The first scripted run of Area 1 is unchanged. On a longer map, an elite never comes within two rows of another
elite, and the middle rows have more fights and fewer campfires.

The average trip, measured over 1,500 roads per act:

| Act | Plain fights | Elites | Unknown | Events | Rests | Well | Smith |
|---|---|---|---|---|---|---|---|
| 1 | 1.75 (was 1.92) | 0.84 | 0.49 | 0.63 | 1.17 (was 1.45) | 0.47 | - |
| 2 | 2.57 | 0.78 | 1.03 | 0.74 | 1.24 | 0.46 | 0.56 |
| 3 | 3.20 | 0.96 | 1.55 | 1.27 | 1.29 | 0.47 | 0.56 |

About 3 in 10 Unknown stops are fights, so Act 1 has the same number of fights as before. Its Unknown takes a road
event's place, and its Well takes a spare campfire's.

### The map

- The parchment is as tall as the act needs. It scrolls through the same window.
- The camera follows the chosen stop and shows a little more of the road ahead.
- A new act's map opens on the boss, then pans down the road to the start.
- **Looking around:** click and drag the map to move it (it stays under the mouse; a click that doesn't move still picks a stop). The mouse wheel scrolls the map, Page Up and Page Down step through it, Home jumps to the boss
  and End to the start. Arrow keys or choosing a stop bring the view back. "WHEEL look" is on the key bar when the
  map is taller than its window.
- Where there is more map out of sight, the edge darkens and a small arrow breathes.
- Choosing a stop: the pennant walks the road to it, bobbing as it goes, and the red ink follows it. A press
  finishes the walk at once.
- Unknown stops turn over on arrival with a spark ring, then show what they are.
- The open-stop rings and the chosen stop's diamond now pulse smoothly instead of blinking.
- Each road has a soft worn track under its dashes.
- The title ribbon, the compass and the act's name stay still while the map scrolls. The act's name sits on a clean
  strip of paper so it can be read over the mountains.
- The map title now says AREA 2 in area 2 (it always said AREA 1 before).
- The legend lists only the kinds of stop on this map.

### New stops

- **Unknown (?)**: what it holds is drawn when you choose it:
  - a road event, 40% (while the act has one left);
  - an ambush, 30%: a late fight that pays half again the gold;
  - treasure, 14%;
  - an Ember Well, 8%;
  - a Smith, 8% (from act 2 on).
- **Ember Well**: take one gift:
  - fill the ultimate ring of anyone on the field (it starts the next fight full);
  - or everyone heals 25%;
  - or embers: +25 in act 1, +35 in act 2, +45 in act 3.
- **Smith**: up to three worn pieces from anyone in the party, each tempered +1 for this run only, for 30 gold plus 15 per
  level. There is also a free sharpening: skills and ultimates deal 15% more in the next fight. Not in act 1.

### New events (10)

Four can happen anywhere:
- **The Map Case**: show the map's ? stops, or +35 gold.
- **The Stone with a Hole**: a keepsake, or a gamble.
- **The Wrapped Bundle**: 50 gold, or haggled to 25, for a relic not yet found (a Heartstone if none are left).
- **The Smith's Kids**: a worn piece tempered +1.

Two are for Area 1:
- **Embers from the Sky**: a keepsake, or +30 embers.
- **The Empty Shell**: Tide Plates, or a rest. It needs the Shell Beast beaten.

Two are for Area 2:
- **The Buried Caravan**: gold and parts, or the ? stops shown.
- **The Glass Field**: Storm Glass, or a keepsake.

One each for Area 2's acts:
- **The Hot Spring** (act 1): heal, bond points for the hero and duelist, or two potions.
- **The Kite on the Ridge** (act 2): bond points for the archer and mage, or the hero's ultimate filled.
- **The Warm Egg** (act 3): a fight with two whelps for gold, or a keepsake.

Before this, Area 2 had no road events at all. An act's own events are drawn first, then its area's, then the
anywhere ones.

**Keepsakes** are new boons that only events give, each for the whole party:

| Keepsake | Effect |
|---|---|
| Road Stone | Everyone's first attack in each fight deals 25% more |
| Bottled Ember | Everyone's ultimate fills 15% faster |
| Storm Glass | Hits fill the stagger bar 15% faster |
| Whelp Scale | A blow blocked in time sends 20% of it back |

Each has its own icon.

### To check

- Does the pennant's walk feel right at about half a second? Does Act 3's opening pan feel too slow or too fast?
- Act 2 and 3 trips have about 1 and 2 more fights than Act 1, so the party ends those acts with more boons.
  Experience still tapers above the act's usual level.
- The event writing follows the style guide. Every line is new and unapproved.


<a id="v0.83.0"></a>
## v0.83.0

## v0.83.0 · menu and screen polish (2026-12-09)

Open `index.html`. No fight, damage or timing changes: only the interface.

You asked: "Any sort of menu/UI polishing we can do?", then "go ahead and do all of those fixes if you
think they're necessary".

### Bugs fixed

- **Glossary:** a long tab (Harmful, Helpful, How to play) scrolls inside its panel instead of running past
  the bottom into the key line. It holds still until the chosen row would leave sight, like the town lists.
  Small ember arrows show when there is more above or below. The mouse wheel scrolls it too.
- **Glossary:** an entry shows its full text once (it used to say the short line, then the same thing again).
- **Map:** the NEXT box that fell off the bottom of the side panel (with five fighters) is gone. The chosen
  stop's row in the Legend lights up instead (a red ink band).
- **Tutorial:** only one master's slab at a time (the Yard's lesson slab hides while a tip is up). Esc on a
  tip skips it, and no new tip opens until you pick a move.
- **Craft:** embers read "25 (have 300)" instead of "300 / 25". A material you haven't found yet shows its
  name (faint) instead of `? ? ?`.
- **Archer's Lore menu:** only the lore she has learned is listed (no `? ? ?` rows). The Skills row still
  shows "n / 11".
- **Battle menu:** sits above the party's slab by the right amount for any number of fighters (it used to
  run into the slab with three on the field, and into the HP box with the hero alone).
- The "PACK 2 items / Nothing yet" mismatch from my report was my test's fault, not the game's.

### Whose stats

- **The run's side panel shows any fighter's stats, not just the hero's.** The chosen fighter's name is gold
  with an ember beside it. Q and E step through the party; the mouse over a name picks them too.
- **The Pack** shows that fighter's gear ("MAGE WEARS"), with Q and E to step through.

### Layout

- **Battle:** the description of the chosen command or move sits on the card right above the menu (with
  its speed and notes) instead of bottom-centre. The bottom line now only shows press prompts, enemy turns,
  and aiming.
- **Battle:** the speed line under the turn strip ("NORMAL  Your next turn stays where it is") sits on a
  small slab instead of floating in outlined letters on the sky.
- **Practice fights:** the key bar is down to Esc, G, P and M. Restart and Back to town are in Options,
  Practice (R and T still work). They only show in a practice fight.
- **Victory, Shop, Pack, Run Ends, events:** a soft dark slab behind the lines under the title, so they no
  longer sit straight on the landscape. Not at the campfire.
- **The Gate:** the chosen fighter stands in the empty foot of the right panel, holding their worn weapon.
- **Big titles:** the sword-cut line no longer runs across the space between words ("THE_GATE").
- **Rarity marks:** small cut diamonds lit from the upper left, instead of pixel pluses that looked like `*`.
- **Craft:** each weapon says whose it is (Hero, Mage, Duelist, Archer, Healer).

### Left as it was

- **Storehouse:** it looks empty only when nothing is stored; with items its three columns fill.
- **Map Legend:** it still sits over the decorative road at the bottom left, but it covers no stops.

### Check

1. Glossary (G), Harmful: hold Down to Doom and back up. The list should never touch the key line.
2. A run with the whole party: the map's side panel ends at BOONS. Press Q and E and watch the stats change.
3. A fight with three on the field: Skills open. The card and menu clear the party slab.
4. The Gate: pick each face and look at the fighter in the corner.


<a id="v0.70.4"></a>
## v0.70.4

## v0.70.4: bond ranks

Bonds start at area 2's first campfire, as before. What's new:

- **Bond points.** A won fight with both of a pair on the field gives 1 point (an elite 2, a boss 3). Every event
  gives 1 point to each pair in the party.
- **Ranks 1 to 5.** 3, 7, 12, 18 and 25 points.
- **A small boost at ranks 1 to 4**, while both are on the field:
  - Rank 1: both start fights with 1 more Focus.
  - Rank 2: both fill their ultimate ring 10% faster.
  - Rank 3: 2 more Focus.
  - Rank 4: 20% faster.
  A fighter with several bonds on the field uses the best one; the boosts don't add up across bonds.
- **Talks at ranks 1, 3 and 5.** The rank 5 talk teaches the pair move. (Before, talks came after 2, 6 and 12 fights.)
- **A slab at the bottom of the map** when a rank goes up, saying what it gives and if a talk is ready.
- **Pips by each name** in the map's side panel: their bond rank with the hero.
- **A bonds lesson** (the mage tells it) at the first fight after bonds begin. Also in the glossary under The run.

Things to decide:
- [ ] Points needed (3/7/12/18/25). About 25 fights and events together for a pair move.
- [ ] The rank boosts (Focus and ultimate ring).
- [ ] The slab and the pips.

### v0.70.5: talks for the other six pairs

- **18 new bond talks**, three each for mage + duelist, mage + archer, mage + healer, duelist + archer, duelist +
  healer and archer + healer, from plan 27's beats. Each pair's second talk has a choice. Each third talk sets up
  that pair's move (planned in docs/plan/done/28-pair-moves-round-two.md, not built yet).
- They come up at rests like the hero's talks, at bond ranks 1, 3 and 5.
- The duelist talks with his mask off in some of them (his bare portrait).
- In a bond talk the two faces now sit on opposite sides. Before, the hero and duelist were both on the left.

Things to decide:
- [ ] The 18 talks (voices, choices).
- [ ] Plan 28: the six pair moves.

### v0.70.6: camera tricks for Firestorm and Crossfire

Firestorm (hero + mage):
- **The camera turns round him** as her storm pours down into his sword in a spinning funnel, faster and faster.
  His flash snaps it level.
- **The dashes happen in the dark.** Only lightning flashes show where he is now. One long flash after the last dash
  shows every cut at once, with thunder.
- **Up through the clouds.** For the sky strike he flies up through her storm clouds and hangs above them in a calm
  night sky with stars and the wound huge beside him. Then he dives back down through the clouds.

Crossfire (hero + duelist):
- **Split screen for the throws.** The hero throwing on one side of a slanted line, the duelist catching on the
  other. When the sword goes back, the hero is in the air on top and the duelist throws from below.
- **Under the ice.** During the duelist's flurry the camera looks up through the ice: everyone upside down, blue,
  the cuts glowing. On the hero's slam the camera goes under again, the ice cracks along every cut, and it bursts
  toward the camera as the view comes back up.

Things to decide:
- [ ] The turning camera (how far it turns).
- [ ] The dashes in the dark.
- [ ] The cloud layer and the sky above it.
- [ ] The two split screens.
- [ ] Under the ice and the shatter.

### v0.70.7: camera tricks trimmed

- Firestorm's turning camera is gone. The dark dashes and the climb through the clouds stay.
- Crossfire's under-the-ice shots are gone.
- Crossfire's split screens are smoother. The line slides in and out instead of popping, the camera eases in, the
  hero's side holds still, and nobody shows up on both sides of the line.

Things to decide:
- [ ] The smoother split screens.
- [ ] Firestorm's dark dashes and clouds: keep them?

### v0.70.8: Crossfire's throws and the sword in the duelist's hand

- The hero throws his sword while he is still in among the enemies, so the split screen shows him there and the
  duelist on the other side. He leaps back beside the duelist after the catch.
- The duelist holds the burning sword in his other hand next to his rapier. He spins it during his keys.
- His flurry takes turns: big fire swings with the sword, then quick violet stabs with the rapier.
- While the sword is away the hero has nothing in his hands: no blade, no fire, no glow. His picture pops in only
  after he catches it again.

Things to decide:
- [ ] Throwing from among the enemies.
- [ ] The duelist with both blades, and the take-turns flurry.

### v0.70.8: every pair move checked frame by frame

- Flares at the pose sit on the raised weapons. Partner keys no longer flare on the hero.
- Firestorm: he raises his sword at the pose; the hanging cuts are solid lines.
- Sunfall: his blade lies along her arrow.
- Dawnbreak: the heal plays even when the enemies fall early; her line no longer sits on the key prompts.

Things to decide:
- [ ] Do all four read clearly now?

### v0.70.9: pair move keys you can learn

- Every pair move now asks for the same keys in the same order each time you use it.
- Plan 28 is redone: six new pair moves, each built around one WOW moment. Nothing built yet.

Things to decide:
- [ ] The six WOW moments in plan 28.

### v0.70.10: Sunfall's hops from above

- In the shot from above, he hops down from arrow to arrow, smaller each time as he gets closer to the ground.
- Plan 28 is redone again as action pieces: Rime Spiral, Thunderline, Tide Hymn, Arrowstep, Great Bell, Night Hunt.

Things to decide:
- [ ] The hops from above.
- [ ] The six new moves in plan 28.

### v0.70.11: Sunfall's hops, animated

- From above, he crouches on each arrow, springs off, tucks in the air, reaches for the next one and lands.

Things to decide:
- [ ] Do the hops read as jumps now?

### v0.71.0: Arrowstep (duelist + archer)

- The duelist's pair move with the archer, in a red canyon at sunset: her arrows, his blinks to them, the walls, the
  fan of twelve with a copy of him on each, the drill through his spin. GIF: docs/look/pair/arrowstep.gif.

Things to decide:
- [ ] Is the fan of twelve copies the WOW it should be?
- [ ] The canyon.
- [ ] Go on to Rime Spiral (mage + duelist) next?

### v0.71.1: Rime Spiral (mage + duelist)

- The mage's pair move with the duelist, on a frozen sea at night: freeze, cuts, the spiral ramp, four laps up it,
  the jump, the shatter, blinks down the shards, the slam. GIF: docs/look/pair/rime-spiral.gif.

Things to decide:
- [ ] Does the run up the spiral feel fast enough to be the WOW?
- [ ] The frozen sea.
- [ ] The title uses her pink, like her other moves, not the plan's frost blue. Keep it?

### v0.71.2: Rime Spiral's new end

- The mage now leads the end: up on a pillar of ice, she fuses the shards into one great crystal, he rides it down,
  spires and tombs of ice burst up round them, and she snaps the book shut to shatter all of it. All new effects.
  GIF: docs/look/pair/rime-spiral.gif.

Things to decide:
- [ ] Does she feel like she's doing something now?
- [ ] The crystal and the shatter: cool enough?

### v0.71.3: Rime Spiral remade

- Every beat is new and flashier: a glyph at the pose, her frost lances bursting into crystal flowers, his skating
  crescents and frost twister, the spiral raised lap by lap from her book, rings of light as he runs it, a star-spin
  leap, the spiral shattering, shard-to-shard blinks with X cuts, then the v0.71.2 end. All new effects.
  GIF: docs/look/pair/rime-spiral.gif.

Things to decide:
- [ ] Flashy and exciting enough now?
- [ ] Anything that reads as too busy (the hanging shards during the blinks)?

### v0.71.4: Rime Spiral's diamond and dash

- She builds the ice diamond and seals it; he backflips away with after-images, then dashes through it, and its shards
  slice every enemy in 16 small hits. GIF: docs/look/pair/rime-spiral.gif.

Things to decide:
- [ ] Does the dash through the diamond feel like the big moment?
- [ ] Are the 16 shard cuts easy to see?

### v0.72.0: Night Hunt

- The archer and healer hunt in the dark Nightwood by lantern light; the lantern bursts into noon for a 12-arrow volley,
  then a burning arrow down the held beam. GIF: docs/look/pair/night-hunt.gif.

Things to decide:
- [ ] Does the noon burst feel like the big moment?
- [ ] Is the dark too dark, or just right?
- [ ] Do the Nightwood's trees look good?

### v0.73.0: Thunderline

- The archer's arrows stay in the enemies as lightning rods; the mage's storm strikes them, a bolt as wide as a tree
  comes down after the archer's arrow up, and a web of lightning jumps between every arrow. GIF:
  docs/look/pair/thunderline.gif.

Things to decide:
- [ ] Does the great bolt and its web feel like the big moment?
- [ ] Is the end (the line of lightning with bolts coming down on it) too bright?
- [ ] Do the Storm Ridge and its rain look good?

### v0.74.0: a key string at the start, Night Hunt and Thunderline remade

- Every pair move opens with five keys to press while the two of them charge up. No presses during the scene after that.
- Night Hunt: the healer's light goes into the archer's bow, and she fires one huge beam. GIF:
  docs/look/pair/night-hunt-small.gif.
- Thunderline: the mage's lightning goes into the archer; she blinks between them, holds a pillar of lightning and
  whips it through them, then shoots a wall of bolts up from the ground. GIF: docs/look/pair/thunderline-small.gif.

Things to decide:
- [ ] Is the key string at the start easy to read and press? Five keys, 3.2 s: too many, too few, too fast?
- [ ] Night Hunt: does the beam feel like the big moment?
- [ ] Thunderline: does the archer moving as lightning feel like more than shooting?
- [ ] Is anything still too bright (the pillar, the wall)?

### v0.74.1: Night Hunt, rebuilt with everything picked

- Special arrow and aura at the start; lighthouse sniping, ricochet, mirror motes, bell-lit spiral, comet; the beam;
  a cage of arrows to end. The archer stays far back the whole time. GIF: docs/look/pair/night-hunt-small.gif.

Things to decide:
- [ ] Which parts do you like, and which should go?
- [ ] At about 20 s, is it too long?

### v0.74.2: Night Hunt's finale

- After the cage: the knot, both drawing the special arrow together, the green moon and its pillar, then the dawn.
  GIF: docs/look/pair/night-hunt-small.gif.

Things to decide:
- [ ] Does the finale feel like the climax?
- [ ] At about 22 s, is it too long?

### v0.75.0: Great Bell

- The duelist and the healer's pair move, in a frozen abbey courtyard. Her rings, his cuts through them, the bell of
  light from the tower, the circle of cuts, the drive into its crown. GIF: docs/look/pair/great-bell-small.gif.
- It heals the party a little and removes the enemies' good statuses.
- Their third bond talk ends on "I'll ring. You keep time."

Things to decide:
- [ ] Does the bell dropping over them feel like the WOW?
- [ ] Is the bell too big over a pack of three (it grows with how spread out they are)?
- [ ] Should it heal more, or less?

### v0.76.0: Tide Hymn

- The mage and the healer's pair move, in a sunken temple. Water lashes while she sings, the cathedral of water with
  stained-glass light, fists of water, the crash, the healing wave. GIF: docs/look/pair/tide-hymn-small.gif.
- Their third bond talk ends on the healer's "Then sing with me."

Things to decide:
- [ ] Does the cathedral feel like the WOW? Is it too bright when her notes flash it gold?
- [ ] The water fist reads a bit like a beam: more splash, or fine?
- [ ] Heal amount (0.8 of her MAG on everyone) and one bad status off each: right?

### v0.77.0: area 2 groundwork (plan 27, the parts that need no answers from you)

- Swapping someone to the bench puts out their Burn. The mage explains it the first time someone has Burn 2 in area 2.
- The auto-battle now uses pair moves (in elite and boss fights, or when the enemies have enough health left to be worth
  it), and swaps out anyone at full Burn or nearly down for a healthy bench member.
- Area 2's elite stops still use stand-in foes. Until the real elites are built, the first foe there now pays elite XP
  and elite drops.

Things to decide:
- [ ] Should the auto-battle save pair moves for bosses only?
- [ ] Is the Burn lesson clear, and does it come at the right time?

### v0.77.1: area 2 balance (bots)

The new tools/area2bal.js plays each area 2 act's late fights, its elite and its boss at the act's usual level (9, 11,
13) with all five joined, 20 fights each. It has no pair moves. Before this, acts 2 and 3 were far too easy: their
monsters had act 1's stats while the party was 2 and 4 levels higher.

- Storm Ridge and Ember Hills common fights are now 1.3x and 1.5x stronger (health and strength).
- The Storm Ridge elite (two rams) is much tougher, the Ember Hills elite (three whelps) a bit tougher, and the
  stand-in Hunter's Nest tougher. All three are stand-ins until their real foes are built.

| Fight | 40% timing | 60% timing |
|---|---|---|
| Ash Flats commons | 14-20 of 20 | 19-20 |
| Ash Flats elite | 10 | 17 |
| Rival, round two (stand-in, alone) | 0 | 3 |
| Storm Ridge commons | 13-20 | 19-20 |
| Storm Ridge elite | 11 | 20 |
| Hunter's Nest (stand-in) | 6 | 19 |
| Ember Hills commons | 13-18 | 20 |
| Ember Hills elite | 10 | 20 |
| Dragon (stand-in) | 3 | 14 |

Area 1 is unchanged (tools/area1bal.js gives the same table as v0.64.2). The Stranger with all five joined wins 17 of
20 at 60%. In a 12-fight check, the auto-battle's swaps took it from 7 wins to 9.

Things to decide:
- [ ] The rival's second duel is as hard as the first (0 of 20 at 40%). Keep it a skill check?

### v0.77.2: Tide Hymn's big moments

You said it was cool but still needed a cool moment, and picked the maelstrom and the tsunami. The fists are gone.

- After the cathedral, the arches crack and it all pours down into a whirlpool round the enemies. A wall of water
  turns round them and carries them in circles. The mage lashes them through it four times, and the healer's notes
  ring it gold twice.
- The mage slams her book down and the whirlpool fires straight up as a geyser, with the enemies inside it.
- A wave rises behind the two of them. The mage jumps onto it and rides the crest. The healer sings a stream of gold
  light up into it, and it turns gold from the top down. It curls over and breaks on the enemies as they fall out of
  the geyser.
- GIF: docs/look/pair/tide-hymn-small.gif. It's now about 17 s, up from 16.

Things to decide:
- [x] Is the wave the moment it needed? (2026-12-09: "yeah its good")
- [ ] The wave's lip is smooth and gold. More foam, or fine?


<a id="v0.70.0"></a>
## v0.70.0

## Fallember v0.70.0: Sunfall and Dawnbreak

Two new pair moves, both built from your picks in plan 26. Each plays as a scene in a place of its own. Each is
learned in a third bond talk (the talks are new too). To try them in a fight straight away: tools/film.html with
`&bonds=1&first=hero&move=sunfall` (with `&with=archer`) or `&move=dawnbreak` (with `&with=healer`).

### Sunfall (hero + archer), on the Cloud Sea

- Above the clouds at dawn, on a floating ledge of grass and rock, the sun coming up out of the cloud.
- **Her keys are holds** (hold and let go: her charge to perfect), shown over her. Two shots pin enemies with gold
  arrows; his three cuts set her arrows alight and they burst.
- She shoots straight up. He leaps after it and cuts it at the top: a hundred burning arrows.
- **The camera looks straight down** from above them as they fall: the ledge far below, the enemies tiny dots,
  clouds rushing past, him falling head first among the arrows.
- Back at the side, he drops through the rain, three cuts knocking burning arrows into them.
- He hops back to her; his press lays his burning blade along her last arrow. The stage dims, she lets go, and it
  flies as a **firebird** through all of them.

### Dawnbreak (hero + healer), in the Flower Field

- A field of white flowers at night, hills black behind it, one old tree.
- She sings three phrases (her keys on the beat). **Each of her notes lights more of a gold spiral of flowers**
  round where he will stand, and each phrase **lightens the sky a step**: night, grey, rose. One of his cuts answers
  each phrase. The enemies' shadows stretch long across the field.
- Her last four notes. He walks out to his spot, and **the sun comes up right behind him**.
- He holds his sword up into the sun (his hold) while it grows into a **blade of light** as long as the screen.
  **Everyone turns to black shapes with gold edges against the sun.** One cut across the whole field.
- A **storm of petals** off her lantern, round the enemies and back over the party: it heals them.

### Also

- Bond talks for the hero and the archer (her counting, a miss, the move) and the hero and the healer (a blanket,
  her song, the move). Each second talk has a choice, like the duelist's.
- A pair move's heal now uses the partner's MAG (engine.js), so Dawnbreak heals on hers.

Things to decide:
- [ ] Sunfall overall, and the shot from above.
- [ ] The firebird: big enough? Readable?
- [ ] Dawnbreak overall: the sky getting lighter step by step, the silhouette cut.
- [ ] The petal storm and the heal: is the heal right, and is it clear enough that it heals?
- [ ] The bond talks (lines in js/bonds.js).

### v0.70.1, from your notes

Sunfall:
- **The split is bigger.** His cut hangs in the air, the arrow's two halves fly apart, and a sun of arrows opens
  round him: three rings of them, a gold disc with rays behind him, the arrows lighting in a sweep round the wheel.
  It turns, every arrow swings to point down, and they go.
- **He is a real sprite in the shot from above**, not rectangles: seen from behind, diving face down, the black coat
  with its red lining flapping open, the scarf streaming, his spiked white hair, one arm out and the sword arm
  reaching ahead with the blade on fire. Shaded and outlined like the other sprites, 15 frames a second.
- **He rides the firebird.** As she lets go he jumps on its back. The camera rides with him while it climbs over
  the field, then it dives. He leaps off just before it hits and comes down through its fire with one big cut.

Dawnbreak:
- **He fights the whole time she sings.** He runs in and keeps swinging at them while she plays (with his own cut
  after each song), and goes from one enemy to the next.
- **Each song fills his sword.** A ribbon of light runs from her lantern into his blade at the end of each song:
  fire, then fire and light, then a full **fire-light blade**, longer than the steel, with a white core.
- **Then he comes back to her** ("That's three. Come back.") and holds the sword up. Her last four notes bring the
  sun up behind him, and **a beam of light goes up off his sword into the sky**.
- **She calls the petals up round the beam**: three strands of them, swirling round it as it climbs.
- **He swings down and the beam comes with him: one huge wave of light across the whole field**, white at its core,
  gold to flame at the edges, streaks racing along it, the petals spinning round it.
- **He runs after it** and cuts them four times with a shorter, hotter blade of fire and light. The last cut hits
  all of them.
- The petals come down over the two of them, and that heals the party.
- New lines to match: "Keep swinging. I'll keep singing." / "Deal." The bond talk now ends on those lines.

Things to decide:
- [ ] The sun of arrows at the split.
- [ ] His sprite in the shot from above.
- [ ] Riding the firebird, and the cut down through its fire.
- [ ] Dawnbreak's new flow: fighting while she sings, the ribbons, the blade filling up.
- [ ] The petal swirl round the beam (is it easy to see?) and the wave of light.
- [ ] The chase.

### v0.70.2

All four pair moves:
- **The same presses in every pair move: one key at a time from Q W E R A S D F.** No more holding, and no set
  letters: each key is picked at random when the move starts, never the same one twice in a row. This covers
  Firestorm, Crossfire, Sunfall and Dawnbreak.
- **Timing checked.** Keys in a row now come at least 0.25 s apart. Crossfire's four quick keys were 0.2 s apart and
  are now 0.25 s.
- While the cuts that need no press are playing, the bar keeps showing the key count ("CUT 7 / 9"), not "RELEASE".
- **All four work against one enemy** (tried on the Sparring Golem): every cut, hop and blink goes round that one
  enemy.

Sunfall:
- **Coming down through the rain, he hops from arrow to arrow and cuts on his own**: eleven quick cuts, with no
  presses, just watch. He lands on a burning arrow, cuts, kicks it down into them and jumps to the next one, side to
  side and lower each time. He is drawn in front of them so he doesn't get lost behind their wings.

Dawnbreak:
- **The wave of light is a towering shockwave** now, far taller than before, with a curved front and a flame edge.
- **He dashes into it.** The camera follows him inside: the whole screen is gold-orange light racing past, and the
  enemies are dark shapes with burning edges. He blinks round them cutting nonstop between your four keys, then
  bursts out as the last one lands.

Things to decide:
- [ ] One random key at a time, same in all four moves.
- [ ] The arrow hopping in Sunfall.
- [ ] The taller wave, and the fight inside it.

### v0.70.3

Sunfall:
- **The cut back to her.** After the last arrow hop he jumps past the enemy furthest to the right, turns, and cuts
  back through all of them in one dash, right to her side. A line of fire hangs where he went, and a beat after he
  stops they burn one after another. Then her last draw and his blade on her arrow, as before.
- **The firebird shoots straight.** It hangs off her bow for a moment, wings beating, while he jumps on. Then it
  goes straight at them, flat and very fast, leaving a line of fire behind it. He leaps off just before it hits and
  comes down with the big cut. The move is about 0.8 s shorter.

Things to decide:
- [ ] The cut back to her.
- [ ] The straight firebird shot.


<a id="v0.69.0"></a>
## v0.69.0

## v0.69.0: pair scenes, round two (Firestorm redone, and Crossfire)

You said: "i want the lightning going to the sword to be a bit more dramatic and i had these ideas (one youre making
the other is new) ... these can be like 20-25s long scenes! i like the transition you did, just make it even cooler
and more animated! more vfx!" The plan is docs/plan/done/26-pair-scenes.md. The GIFs are docs/look/pair/firestorm.gif and
docs/look/pair/crossfire.gif.

### The transition, for every pair move
- The two slabs come in in the pair's two colours, with sparks off their torn edges.
- Where they meet, cracks run out, then the whole screen shatters like glass and the shards spin away. The camera
  punches in on the new place.
- The way back is the same shatter. The third fighter shimmers back in where they stood.
- On the biggest hits the screen goes white with black streaks for a frame, then black with white (impact frames).

### Firestorm (hero + mage), about 23 s, from your page
1. "Again?" "Again." FIRE STORM. He lifts his sword and fire grows on it. She charges, her keys Q A W.
2. Her static bounces three times, the camera following the bolt (back and forth with one or two enemies).
3. Off the last one it goes up into the storm. A ball of lightning grows in the clouds, then a bolt as thick as a tree
   comes down into his sword (press as it lands). Fire and lightning twist up the blade.
4. The flash, the swing to his side, then the afterimage dash through each enemy and back through all of them.
5. He jumps into the storm, she presses E, and he comes down: her giant lightning and his fire dome land together.
6. Back to their spots, the world comes back, the third fighter reappears.

### Crossfire (hero + duelist), about 23 s, new, from your page
Learned in their third bond talk ("Mind if I borrow it?" "Bring it back.").
1. **The Glass Lake.** A frozen lake at night under a big moon, broken marble columns on the shore, pines, the ice a
   mirror with cracks in it, snow falling.
2. **The pose.** He salutes, still masked. CROSS in his violet, FIRE in the hero's fire.
3. **Tag team.** Four rounds: his key (A S D F) blinks him behind an enemy for a thrust that leaves Marks (violet pips
   over them); the hero's press runs him in from the front for a cut. The hero's sword heats up with every cut.
4. **The unmask.** He vaults back over them and takes the mask off; every Mark lights up. The hero spins up a fire
   tornado in among them (three presses).
5. **The pass.** The hero leaps back and throws him the burning sword, end over end. Close up: he catches it, a wink,
   a sparkle.
6. **The flurry.** His key string (Q W E R), then twelve blinks round them with the burning sword, quicker and quicker,
   the camera pushing in. Every cut hangs in the air. One last pass through all of them.
7. **Together.** The hero runs in and jumps. The duelist throws the sword up to him; he catches it in the air and comes
   down (press). His fire dome and every Mark bursting violet go off at the same moment.

### Fixed on the way
- Firestorm's key groups pointed at the wrong presses, so the catch key and the first two dash keys never showed.
- A missed key's grey sparks crashed the scene.
- The auto-battle was adding up the pair move's damage wrong (it couldn't weigh it at all). Now it does, for both.

### Things to decide
- [ ] Firestorm: is the lightning into the sword dramatic enough now?
- [ ] Crossfire as a whole. Is 23 s right?
- [ ] The Glass Lake's look.
- [ ] The wink: a sparkle at his eye (his sprite has no closed-eye frame). Want a real wink frame drawn?
- [ ] The hero throws with his cut motion (he has no throw pose).
- [ ] The cuts that hang in the air, and the Marks as violet pips.
- [ ] **Hero + archer and hero + healer: pick one idea for each** (or mix them). They're in plan 26:
  - Archer: **A. Meteor Shot** (he rides her arrows in, then a rain of burning arrows), **B. Blind Spot** (his clean
    presses mark weak points, her charged shot hits them all), **C. The Hunt** (she drives them into one spot, he cuts
    through all of them as her volley lands).
  - Healer: **A. Last Light** (her song builds sunlight on his sword, morning comes, it heals as it lands),
    **B. Guardian** (he blocks every blow aimed at her, each block charges her song, she lifts him on a beam of light),
    **C. Bell and Blade** (he cuts on her beats, the cuts ring like bells, all ring at once at the end).

---

## v0.69.1: easier to follow, every slice his own, more flair

You said: "id like it to be a bit more obvious whats going on and the slices should be different with what hero is
doing, put a bit more pizzazz into it". And: "can we get more cinematic ideas for archer healer".

- **His slices follow his sword.** Each cut's fire crescent is traced from the real path of his blade on that swing,
  so the down-slant, the rising cut, the heavy flat cut, the spin and the tornado whirls all look different. Each also
  has its own finish: an X of light and cracked ice, a column of embers, a shockwave along the ice, a ring of fire.
  The cuts stay hanging in the air as thin lines of fire and flash when the last strike lands.
- **Firestorm's dashes** each get their own crescent through the enemy: flat, down on the slant, rising, then a huge
  one through all of them.
- **Slow motion on the beats to watch.** Crossfire: the throw, the catch (a hit-stop), the sword going back up, the
  strike. Firestorm: the bolt into his sword, the top of his jump, the strike.
- **Face cut-ins**, like Persona's Showtimes: the duelist's eyes with a sparkle as he winks, the hero as he leaps
  back in, the hero as the bolt fills his sword, the mage as she brings the storm down.
- **No damage numbers during the scene**, so you can see what they're doing. The hit count stays in the corner and
  the total comes on the finish card.

Things to decide:
- [ ] Is it clear what's going on now?
- [ ] The traced slices, and the cuts hanging in the air.
- [ ] The slow motion: too much, too little?
- [ ] The face cut-ins.
- [ ] Hiding the numbers during the scene.
- [ ] **Archer and healer: the new cinematic ideas are in plan 26** (Eagle Eye, Sunfall, Wild Hunt; Dawnbreak,
      Guardian, Bell and Blade). Pick one each.

### v0.69.2

- **Shorter black flash** on Crossfire's final slam and on Firestorm's bolt into the sword (and its final strike).
  Those flashes were timed in game time, so the slow motion was stretching them. They're about a tenth of a second
  now, and the slow motion on those beats is lighter and shorter.
- **Firestorm's final lightning, bigger:** the main bolt forks as it comes down, a bolt hits each enemy, two more
  hit either side, the cloud base lights up and strobes with arcs crawling along it, lightning races out across the
  floor, the main bolt strikes a second time, and static drifts up off the ground afterwards.

Things to decide:
- [ ] Is the black short enough now?
- [ ] Firestorm's final lightning: enough, or too busy?


<a id="v0.67.0"></a>
## v0.67.0

## v0.67.0: bond talks and the first pair move

Plan 24 (docs/plan/done/24-area-2.md), steps 2 and 3.

### Bond talks

- From area 2's first campfire, every fight you win counts for each pair that was on the field together.
- When a pair has won enough fights together, a **Bond talk** row shows at the next rest, above Talk. One bond talk
  per campfire.
- The hero and the mage have three talks so far:
  1. **The page.** She started a page on him in her notebook. He gets a say in what goes on it.
  2. **The counting.** He asks why she counts things. You pick: **Tell her** (she answers for real) or **Dodge it**
     (she counts his questions instead).
  3. **The move.** She has him hold his sword up and tries her storm on it. It catches.
- After talk 3, the pair move **Firestorm** is learned. It shows in the hero's Skills.

### Firestorm (hero + mage)

- **Who pays:** the hero pays 4 Focus. The mage has to be on the field and able to act. It uses up both their turns:
  her next turn comes later.
- **Her part first:** she raises her book and presses **Q A W** while storm clouds roll in over the enemy. Each key
  drops a small bolt and leaves a rune at her book.
- **The catch:** her bolt goes from her book onto his raised blade, a second bolt comes down from the storm, and his
  fire goes up.
- **His part:** three cuts, then the falling slam. These are Last Ember's presses.
- **The finish:** her storm comes down on the enemy as a violet pillar, with his fire going up inside it.
- The cutscene banner says PAIR MOVE and shows both of them.
- Auto-battle is taught it. It should pick Firestorm when Firestorm would do more than the hero and the mage each
  attacking. Not yet checked in a full auto run.
- Test hit: level 1 hero and mage on a Cinder Beetle did 1120 damage.

### Chosen without asking

- [ ] Fights needed for each talk: 2, then 6, then 12 (total fights won together).
- [ ] The pair move uses both turns. The other option was that both of them pay Focus.
- [ ] Hero cost 4 Focus.
- [ ] One move with both styles: her keys first, then his presses per cut.
- [ ] The talk lines themselves, all three.
- [ ] Firestorm's damage and how it looks.

### Still to come in plan 24

- [ ] Talks and pair moves for the other nine pairs. Each one is shown to you before it's built.
- [ ] Duel 2 moves, the hunter's nest and the Kindle unlock, road events, the dragon (drawn for approval first), then
      balance.

---

## v0.67.1: Firestorm redone

You said: "an enhanced looking static move while hero is charging and then after the last enemy it jumps to the sword
and hero completes his charge and then goes ham with an epic animation".

- **He charges, standing still.** Sword up, embers pulled in, static crackling around him.
- **Her lightning (Q A W):** each key she hits sets a crackling knot of static on the next enemy. Then her lightning
  runs the chain, a bigger version of her Chain Spark: from her book to each enemy, one hit each. With one or two
  enemies it bounces off the floor and back up into the same enemy.
- **Off the last enemy, it jumps to his sword.** That completes his charge: fire and lightning together.
- **Then he goes all out.** He crosses in a lightning step, cuts twice, does a low whirl, then a rising cut that
  carries him into the air, and plunges down. The plunge brings down her whole storm with his fire inside it.
  Lightning crackles off every cut.
- The camera shows the whole field while her chain runs, then moves in on him.
- If his target goes down partway through, he steps across in lightning to the next enemy and keeps going (before,
  the move just stopped).
- Her chain counts for her (her MAG). The hero still pays 4 Focus, and it still uses her turn.

- [ ] Does it look the way you pictured?
- [ ] Five cuts for him (it was four).

---

## v0.68.0: pair moves play as a scene (like Persona 5 Royal's Showtimes)

You said: "i want the pair skill to pop and it creates a sort of cutscene (this is for every character) ... each char
to get their moment and then together do an all out attack". The plan is docs/plan/done/26-pair-scenes.md, and the GIF is
docs/look/pair/firestorm.gif.

How it goes (about 12.6 s, and every pair move works the same way):
- **The pop.** A white-hot line cuts across the screen and it flashes. Two sword-cut slabs close in from the sides.
- **A new place.** When the slabs open, the two of them and the enemies they target are somewhere else. The third
  fighter is gone. Firestorm's place is the **Stormfield**: a plain of black stone columns with fire in the cracks,
  under a storm and the wound.
- **The pose.** They talk ("Again?" / "Again.") and strike a pose together, back to back. FIRE STORM burns across
  the screen, each half in that fighter's own fire.
- **Her moment.** The camera moves in on her for Q A W, then pulls back for her chain lightning.
- **His moment.** The lightning jumps to his sword, the camera moves in on him, then he does his five cuts.
- **Together.** She calls the storm (E) and he plunges it down onto the field.
- **The finish card.** Their two cut-in pictures slide across, with FIRESTORM and the total damage.
- **The way back.** The slabs close again and open on the real field. Everyone is back where they were.

Rules:
- Once a fight per pair. After that, Skills shows "Used this fight".
- It costs no Focus now (it was 4) and still uses both turns.
- When it's ready on the hero's turn, a badge pops up: "PAIR MOVE READY: FIRESTORM / in Skills", with both faces.
- Auto-battle saves it for a big enemy or a field with a lot of HP left, so it isn't spent on scraps.
- If her chain kills every enemy, it skips straight to the finish card.

Things to decide:
- [ ] Does it feel like a Showtime? Is 12.6 s the right length?
- [ ] The Stormfield's look.
- [ ] "Again?" / "Again." as their lines.
- [ ] No Focus cost.
- [ ] The badge.
- [ ] The finish card uses their cut-in strips for now. A picture made for it would look better. Prompt, if you want
      one: "anime key visual, wide 16:9, a white-haired swordsman with a red scarf and a flaming sword, back to back
      with a light-brown-haired girl in a white and pink robe holding an open glowing grimoire, purple lightning and
      orange fire swirling around both, dark stormy sky, black hex stone ground with glowing cracks, dramatic low
      angle, high detail".


<a id="v0.66.0"></a>
## v0.66.0

## v0.66.0: area 2 opens

Plan 24 (docs/plan/done/24-area-2.md), step 1. Area 1 cleared, the Gate now has two buttons at the bottom: **Area 1** (the
road) and **Area 2** (the steppe).

Area 2 is three acts on the Ashfall Steppe. Everyone comes from the first stop.

| Act | Fights | Elite | Boss |
|---|---|---|---|
| 1, the Ash Flats | Ash Jackals, Cinder Beetles | two Cinder Beetles | the rival, round two: the hero alone (stand-in) |
| 2, the Storm Ridge | Storm Kites, Thunder Rams | two Thunder Rams | the hunter's nest: her and two kites (stand-in) |
| 3, the Ember Hills | Ember Whelps | three whelps | the dragon: three big whelps (stand-in) |

- The screens say "Area 2 · Act 1" and so on. Beating act 3's boss clears area 2.
- A fall starts the next area 2 run at the furthest area 2 act reached, like area 1.
- The first campfire in area 2 (a rest stop or the camp between acts) plays the campfire scene with all five:
  "Sit. All of you.", the question about after, and the soup. It was only in tools/campscene.html before.
- That night, bonds begin. Nothing shows yet: each fight won counts for every pair who were on the field together.
  Bond talks and the first pair move (hero and mage) are the next step.
- The stand-in bosses are marked "(stand-in)". Their real fights are later steps of plan 24.

Chosen without asking:
- [ ] Round two with the rival is the hero alone, like the first duel. As an act boss, losing it ends the run (the
      first duel didn't). He has 1.5x his health and 1.25x his strength until his new moves are built.
- [ ] The act names: the Ash Flats, the Storm Ridge, the Ember Hills.
- [ ] Not balanced yet. Area 2's usual levels are 9, 11 and 13; a balance pass comes at the end of the plan.

- [ ] Does the campfire scene play right in the game (it opens at the first rest of area 2)?


<a id="v0.65.0"></a>
## v0.65.0

## v0.65.0: the crossroads is a scene

Sable's road event in act 3 used to be talk in a box and two choices. Now it plays out on the field (js/crossroads.js),
and nobody talks to her:

1. The party walks into the tunnels from the left. The mage asks which tunnel leads outside. The archer sees something:
   "Get down." They all crouch behind an ore cart.
2. The camera goes down the tunnel to where it splits. A woman with her back to them is practising with two black
   swords: slow moves, then a cut too fast to see (a swish), then slow again. The camera moves in on her.
3. Behind the cart they whisper. The archer knows her: "Sable." "Everyone down here does." The camera cuts back to
   Sable while the duelist says he couldn't even see her last cut. Then the archer: "If we're smart, we avoid her."
4. The choice comes up over the scene while she goes on practising with her back to them. She never looks at them
   unless they choose to fight. The music has been off since they ducked.
   - **Confront her**: "This will be a hard fight, but you keep going whether you win or lose". They stand up and come
     out from behind the cart. She hears them, stops, turns round and looks at them for the first time, drops into her
     stance, and the fight starts on her theme.
   - **Go around**: they back away the way they came, staying low. She keeps practising and never turns round. Then
     the map.

Space skips to the next line, Esc skips to the choice (or to the end after it). The mouse works on the choice.
The lines after the fight (won or lost) are the same as before.

- [ ] Does hiding and watching her give you a bad feeling? Is anything too slow? (The intro is about 37 seconds left alone.)
- [ ] The lines, all in plain words.
- [ ] The cart: big enough to hide behind? The archer and the hero peek over it; the mage and healer crouch at its end.
- [ ] Without the archer, the duelist says "Get down", "Sable" and "If we're smart, we avoid her", and the two lines
      about knowing her are dropped.

tools/crossroads.html plays the scene on its own (&go=confront or &go=around, &party=mage,duelist,healer).


<a id="v0.64.3"></a>
## v0.64.3

## v0.64.3: 99 full runs of area 1, and what they changed

Every run starts from an empty save and plays the whole first run of area 1 (the story path), 33 runs at each share
of clean presses. The autopilot uses the auto-battle choices and plays the map as a careful player would: a campfire or
the shop when hurt, no elite when low, and it walks round Sable unless the party is near her level. Made with
tools/autorun.html (see tools/autorun.js); a run takes 5 to 60 seconds there.

### Results

| Clean presses | v0.64.2 (autopilot always took the first path and fought Sable) | v0.64.3 | Where v0.64.3's lost runs ended |
|---|---|---|---|
| 40% | 0 / 33 cleared | 0 / 33 | Road Ogre 10, Shell Beast 10, White Stag 8, Frozen Bearer 3, act 1 fight 2 |
| 60% | 13 / 33 | 17 / 33 | Stranger 10, Bearer 2, Shell Beast 2, Stag 1, Roof 1 |
| 80% | 29 / 33 | 33 / 33 | (none) |

No errors and no stuck runs in any of them.

### Changes

- [ ] **The first run's Road Ogre** (the story path's elite, met before any campfire): 85% of his health and strength
      became 55% and 60%. He ended half of the 40% runs and a fifth of the 60% ones. Now a 40% party beats him about
      two times in three; most of their losses to him are close.
- [ ] **The quick Bell Warden:** strength 52 to 44, speed 30 to 22 (still quicker than the tall one's 18). Her Ring
      Out and Patter did most of the damage in a lost fight; they won 4 of 20 at 40% timing at act 3's level, now 9.
- [ ] **Losing to Sable** leaves everyone at least a quarter of their health (it was 1 HP). Her choice says "Losing
      ends this, not the run", but at 1 HP the next fight ended the run every time.

### For you to decide

- A 40% player never clears area 1 on their first run: most of them end in act 1, where the story path is five
  fights in a row before the first campfire (after the Road Ogre). Levels carry over, so the next run is stronger.
  A campfire part way through that path would help most, but the map is your design, so I left it.
- At 60% the Stranger is now what ends runs (10 of 16 losses). That suits the area's last boss; say if it's too much.


<a id="v0.64.2"></a>
## v0.64.2

## v0.64.2: area 1 played through, two fights rebalanced, the counter flash fixed

### A full run of area 1

The autopilot played area 1 from an empty save at expert timing (85%): the opening, all three acts, 16 fights, the camps,
events and story scenes. Every fight was won and nothing broke. The hero ended act 2's Bearer on 135/660 and every
fighter was hurt by the Stranger, so the bosses bite even at that level.

### Balance at the act's usual level (20 fights each, auto-battle AI)

| Fight | 40% timing | 60% | 80% |
|---|---|---|---|
| Road Ogre (elite 1) | 11/20 | 19/20 | 20/20 |
| Shell Beast (boss 1) | 10/20 (was 17/20) | 18/20 (was 20/20) | 20/20 |
| Rival duel | 0/20 | 5/20 | 19/20 |
| White Stag (elite 2) | 10/20 | 19/20 | 20/20 |
| Frozen Bearer (boss 2) | 2/20 | 17/20 | 20/20 |
| Thing on the Roof (elite 3) | 12/20 (was 20/20) | 19/20 | 20/20 |
| Bell Wardens (elite 3) | 4/20 | 17/20 | 20/20 |
| Stranger (boss 3) | 0/20 | 11/20 | 20/20 |

- [ ] **Shell Beast:** health 9,000 to 10,000, strength 30 to 40. It was easier than the elite before it.
- [ ] **Thing on the Roof:** health 3,000 to 3,800, strength 34 to 60, magic 26 to 46, speed 26 to 32. A 40% party
      always won with two thirds of its health left; it had been tuned when act 3 sat at a lower level.
- Left alone: the rival duel stays a skill check, as tuned with you; the Wardens and the Stranger are the hardest
  of act 3 by design.

### The white flash after the Full Peal

- [ ] When a counter lands, the game shows one frame of the stage in negative. The stages are dark, so the negative
      came out almost white (worst in the Full Peal's dimmed slow motion). The negative frame is now dimmed to the
      stage's own brightness: a grey inverted frame with the white star where the counter struck.
      Check a few counters still feel like they hit hard.


<a id="v0.64.1"></a>
## v0.64.1

## v0.64.1: every elite has its own theme

Each elite fight now has its own song (js/songs/elites.js). Each one plays the First Light opening once, in its own key.
They're short fights, so each song has no second phase. All four are in `tools/music.html` under FIGHTS.

- [ ] **Road Ogre, "The Nailed Club":** heavy bassoon and tuba over big-drum footsteps, the club landing every
      fourth bar, then horns standing up to him.
- [ ] **White Stag, "The Frost Crown":** a gallop with a breathy wooden flute; one more bell sparkle each bar as the
      crown grows; the choir comes in for the Hollow Herd and the crown shatters down the bells.
- [ ] **Thing on the Roof, "Out of Reach":** creeping plucked strings, drips, a low organ, a swaying viola; horns and
      drums when it's brought down.
- [ ] **Bell Wardens, "Two Bells, One Rhythm":** the big bell calls, the small bells answer; together in "In Tune".
      The Wardens no longer play the Abbey's bell song; other Abbey fights still do.
- [ ] The Hunter dropping into a fight still switches to her own theme.
- [ ] Each song loops cleanly and sits at about the same loudness as the other fight music.

The Frozen Bearer no longer has Riptide (removed from his moves, phases and docs).


<a id="v0.64.0"></a>
## v0.64.0

## v0.64.0: two new boss fights (plan 22)

### The Frozen Bearer, rebuilt (act 2 boss, the Mere)

A new fight from the ground up. His idea is the frozen mere and its reflection. He has three phases and his world
changes once. Every move is in docs/look/foes/bearer2/ as a GIF.

- **Phase 1, the Frozen Giant (100-60%).** The ice has grown over him into a giant twice his size: ice legs and skirt, a
  crested helm, a sword grown into a blade of ice. Redrawn after "could look less stupid": thinner legs with shards at
  knee and shin, icicles hanging from the belt, spines down the back, crusted forearms with spurs, helm icicles swept
  back, and a taller crown. His reflection under the ice moves on its own.
  - **Glacier Fall** (redone after "make it look cooler"): he hauls the ice sword up over his head with both hands and
    falls forward into the swing, the blade leaving a frost trail. The world slows just before it lands, and the blade
    goes into the ice at you. He ends on one knee leaning on it, not flat on the floor, while cracks and ice spires
    burst out around you. Then he levers himself back up.
  - **Mere Breaker:** he lifts his knee high and stamps, cracking the mere. A wave of tall ice blades runs along the
    floor, and a spike bursts up under each of you in turn.
  - **Reflection Cut:** the giant lifts his sword, but that's the fake. The reflection's sword comes up through the ice
    under you, and a ripple marks where. The first time they're far apart; later there are two, close together.
  - **Frost Crown:** big icicles (twice the old size) grow from his shoulders and are thrown out, one at each of you.
  - **Coffin:** a breath of frost freezes one of you in a block of ice. Only a perfect block keeps you out. Inside you
    can't act, but nothing hurts you. A spell or fire breaks it at once; a sword chips it (it takes four hits).
- **The Mere Gives Way (at 60%).** He drives his sword into the floor, cracks run across the whole stage, the floor
  drops away and you all go down under the ice. His empty giant's shell stays frozen in the ice ceiling.
- **Phase 2, Under the Ice (60-25%).** Dark teal water, light coming down through the ice. Now it's the man himself,
  fast, with a fencer's high guard (Evasion 40) that the duelist's Marks wear down. Every heavy blow pushes a ring of
  water ahead of it that closes on you exactly when it lands: the ring is your cue.
  - **Silt Lunge:** he crouches, then shoots along the bottom at one of you.
  - **Dead Calm:** the water goes still and he vanishes. A ring forms on one of you, he's there; then another.
  - **Anchor:** he swims up to the ice, turns over and dives sword first onto one of you.
  - A coffin left for two of his turns now hurts the one inside (10% a turn).
  - Swimming (redone after "make the swimming look less stupid"): when he swims flat he kicks his legs in turn and
    rolls with the stroke. He swims home face down and head first with the blade trailing along his side, and only
    turns to face you once he's home (before, he slid home upright and backwards, or on his back).
- **The Ember Wakes (at 25%).** The camera comes in; the ember in his chest lights and flares, the water turns hot gold
  and his sword catches fire. It is his second wind: he heals back to 35%. Phase 3: frost and water hurt him more, fire
  less (Evasion 25). The final form keeps gaining moves as it burns lower:
  - **Steam Cut:** he raises a column of steam and cuts through it; the cut comes out burning.
  - **Boiling Point (from 32%):** he drives the ember into the floor; under each of you the water starts to boil
    (a ring and bubbles about a second ahead), then a geyser of boiling water bursts up under each of you in turn.
  - **Thaw (his ultimate, once, at 22%):** the ice ceiling breaks and gold-lit shards rain on you, one string for each
    of you (watch for the glint before each lands), then one cut of fire through all three.
  - **The Last Form (from 14%):** he gets faster (Speed x1.3). He crouches, then flies flat across the water at one of
    you and cuts all round them: from the front, a vault over them for a backhand, down from above, and a dash through.
    Each cut is left burning in the water. He glides home and stands with his back to you as all four go off at once.
- **His own theme:** "The Long Winter" (First Light frozen: tuba and basses two octaves down, a music box creaking
  against the beat), then "Under the Ice" from the moment his sword goes into the floor, the whole song heard as if
  through water.
- **Auto-battle** knows to break coffins with spells and fire, and to save a friend once the cold starts hurting them.
- **Balance** (bot runs, whole party at level 5, 20 fights each; HP 11,800, Strength 54): 40% timing wins 1 of 20
  (the losses end near 20%), 50% wins 13 of 20, 60% wins 18 of 20. Fixed: if the last one standing is in a coffin,
  the ice cracks open (before, the fight stalled with him hitting the coffin).

To check:
- [ ] Is the giant big and heavy enough in phase 1? Does the Reflection Cut's fake read, and can you see the real blade?
- [ ] Does going under the ice feel like a world change? Is the water bright enough to fight in?
- [ ] Are the water rings a clear enough cue in phase 2?
- [ ] The Ember Wakes and Thaw: grand enough? Can you follow the falling shards?
- [ ] Does the giant look better now? Do Glacier Fall's shadow and spires make the fall feel cooler?
- [ ] Does the swimming look natural now?
- [ ] Boiling Point and Last Form: do they make the final form feel like it keeps getting worse?
- [ ] The theme: does part two sound like it's under water without being too dull?
- [ ] Too hard or too easy at act 2's level?

### The Stranger, rebuilt (act 3 boss, the Lantern Abbey)

A new fight from the ground up. He is the gentle head of the house: everything he does is light, and he is teaching,
not killing. Every move is in docs/look/foes/stranger2/ as a GIF. Test it with fight=stranger2Act.

- **His three rules.**
  - **Kept embers (the archer's job):** when one of you would fall, your ember goes up into a lantern over where you
    stood instead. Arrows and spells break it, but swords barely reach it. A broken lantern brings you back with 30%
    health. After three of his turns it goes dark and you're out for the fight.
  - **The Hymn (the healer's job):** gold notes circle his head, one per verse. At three he sings The Last Hymn. Each
    of her songs takes a verse back.
  - **Window light:** his lantern's light through a window onto one of you. Blue is Sleep, red is Burn, green is
    Poison, violet is Silence.
- **Phase 1 (100-60%).**
  - **Censer:** he walks out, lets the lantern out on its chain and whirls it round him, turning with it. It sweeps
    through each of you in turn.
  - **Vault:** two strides, the staff planted, high over and down staff first on one of you.
  - **Window Light:** he tilts the lantern up into a window, and a coloured shaft falls on one of you.
  - **A Kindness:** "Here. Let me see to that." He heals the most hurt of you to full, then puts a hand on your
    shoulder, and you fall asleep unless you block.
  - **Verse:** he sings a note to each of you (two verses).
- **The Vigil (at 60%).** The windows go dark: "Now. Be still a moment." He lifts the lantern and the hall fills with
  rising lanterns, yours among them. The camera goes up to the rafters and back. The music turns into "The Vigil",
  with First Light on the choir.
- **Phase 2 (60-30%).**
  - **Keeping:** a long cue. Only a perfect block keeps your ember in.
  - **Procession of Lights:** lanterns come down out of the dark one at a time, one onto each of you.
  - **Lights Out:** "Can you find me in the dark?" He shuts the lantern, and you only see him on the three clicks
    of his staff.
  - **Wick:** the flame pulled out into a whip of light that cracks across one of you twice.
  - **The Last Hymn:** a beat on each of you; miss it and you sleep. "Rest. I'll keep watch."
- **What the Light Keeps (at 30%, his ultimate):** close-up: "Look. This is what I keep." Strings of lanterns spiral
  down onto each of you, then three big ones, then they all go out.
- **The end:** "That's enough." "Thank you. All of you." He bows, every lantern rises (the kept ones too), and he
  walks away.
- When he's idle he hums, trims the wick, and looks at each of you.
- Every blow can be blocked. A gold ring closing on the floor shows who's next, about a second ahead.
- Balance (the bot at level 7): 80% timing always wins, 60% about 6 in 10, 40% about 1 in 10. In phase 1 only Verse
  adds verses; after the Vigil every move of his adds one, so the healer has time to heal early on.

To check:
- [ ] Does he feel calm and kind, and still dangerous? Do his lines sound like him?
- [ ] Does the Vigil feel like a set piece? Are the rising lanterns big enough? Some are tiny dots.
- [ ] Censer: the lantern swings very wide for the fighters at the back. Too wide?
- [ ] Window Light: can you see the window it comes through? The camera's zoom can cut the windows off.
- [ ] Kept lanterns: is it clear you have to shoot them down? Is three turns long enough?
- [ ] The Hymn: can you see his verses (the notes round his head) and know to answer with her songs?
- [ ] Lights Out: can you follow him in the dark?
- [ ] The ultimate and the yield: grand enough? Does the goodbye feel warm?
- [ ] The Vigil music: does First Light come through?
- [ ] Too easy at 80% timing? (About 9 in 10 wins; the hope was 3 in 4.)


<a id="v0.63.0"></a>
## v0.63.0

## v0.63.0: road events, new animal attacks

### Road events (plan 20, js/roadevents.js)

The eight act 1 events are written in the style you picked: characters set the scene, there's a short back-and-forth,
each choice shows its cost, and the end is warm. The mule is your sample, word for word.

- **Where to find them:** act 1's drawn map, which starts after the first Shell Beast win. Two or three plain fights
  become road stops (the "Event" icon), and each one holds a random event you haven't met this run.
- **How one plays:** the talk shows one line at a time with faces, the same way as camp talk (Space for the next line,
  Esc to skip). Then the choices appear under the last few lines. After you choose, the after-talk plays, then what you
  gained.
- **Candles in order** has a small game: four candles light up one after another, then you light them in the same
  order with Q W E R.
- **The bell tower:** "Climb the outside" starts a fight against two Duskwings, and the rest of the scene plays after
  you win.
- **Honey** is a new pouch item you only get on the road: it heals 20% and gives 2 Focus. It's only listed in Items
  once you have some.
- **In-game names:** the hero and mage show as HIM and THE GIRL (the names camp talk already uses). The people you meet
  are THE PEDDLER, THE COOK and THE BOY.

To check:
- [ ] Do the lines sound like them? Mark any line that reads as AI writing and I'll redo it.
- [ ] Are the costs and gains fair? The mule's 20 HP is from your sample, so it's small next to the others (50-90 HP).
- [ ] Is the candle game too easy with 4 candles?

### New animal attacks (approved monsters, made as lively as the party's moves)

- **Duskwing: Wing Blade.** It turns its back, holds one wing up like a drawn blade, then swings its whole body round
  and cuts. This is now its most common attack.
- **Shellback: Shell Spin.** It flips onto its back and spins like a saw blade into your shins: two bites, then a big
  third one. It ends wobbling and has to hop back onto its feet.
- **Rockjaw: Hammerhead.** It rears up with its stone head over its shoulders, then brings it down on you and into the
  floor, splitting the ground.

Films are in docs/look/foes (duskwing-dwBlade, shellback-shSpin, rockjaw-rjHammer).
- **Fogfang: Pack Relay.** The wolves take turns: one bites from the front, a packmate from behind, a third low at your
  arm, then the first one leaps on you from above. With two wolves they share the four bites. A wolf on its own bites,
  runs round you and bites from behind.
- **Lantern Moth: Lamp Swing.** It uncoils a long feeler with a glowing bead on the end and swings it down on you twice.
  The second swing throws its whole body into it.
- **Mine Crawler: Ore Whip.** Its tail now ends in a club of ore. It raises the tail like a scorpion, cracks it down
  once, then hauls it up high and brings the whole length down.

Films: fogfang-ffRelay (also -pair and ffRelay1), moth-lmSwing, crawler-mcWhip.

To check:
- [ ] Are you happy with the Crawler's ore club being part of its standing look now?
- [ ] Are you happy with the Moth's feeler and bead?
- [ ] A perfect guard against a packmate's bite counters the wolf whose turn it is, not the one that bit. Is that OK?

### Smoother movement (you: "much smoother animations as whole")

- **The six animals with new attacks** move along curves, ease into and out of each move, and their loose parts
  (tails, wings, heads, the moth's feeler, the crawler's plates) trail behind the body. The wolves run round you in
  smooth curves instead of turning corners, and the moth's feeler no longer touches the hero's head.
- **Every monster:**
  - It eases into its hurt pose over three frames when hit, instead of snapping in one.
  - After a counter, the rest of its move (follow-through and the walk home) plays at an even speed instead of
    rushing by in a few frames.
  - Idle breathing and twitches are drawn 30 times a second instead of 12-15.
- **Snaps measured:**
  - Fogfang, Moth and Crawler fights: 609 down to 45.
  - A two-Tusker fight: 55 down to 14.

To check:
- [ ] Does anything now look too floaty? Hits are meant to stay sharp.

### The Road Ogre (act 1's new elite)

Look A, the Nailed Club. He takes the Sparring Golem's place as act 1's elite: on the drawn map's elite stops (alone,
or with a Duskwing) and on the story map's elite stop. He is about twice the hero's height. The name is a stand-in.

- **Nail Driver** (his first move every fight). He lifts the club high and a glint runs along its nails. Then he brings
  it down on you three times, slow, slow, FAST, like driving a stake. Each blow leaves a bright trail as the club comes
  down, and each impact is bigger than the last: a dust ring, stone chips, a shockwave along the floor, a crack, and a
  harder shake. The third flashes white, leaves a crater, and sends a line of rock shards along the floor.
- **Wide Swing.** He drags the club behind him as he walks in, and sparks fly off the nails with each scrape. He stops
  once, in a spot that reaches the whole party, and with his feet planted he swings the club round, low and flat. A big
  crescent trail follows it through everyone, each of you is hit as it passes, and a gust of wind comes off the end.
  If everyone blocks in time, the party counters together. (He no longer slides from one of you to the next.)
- **Batting Practice.** He grabs you by the collar, lifts you, tosses you up and swats you with the club as you come
  down: a crescent trail on the swing, an impact star and burst, and speed lines behind you as you fly. Block the grab
  in time and you get away, and he swings at nothing.
- **Hammer It In.** He stays back, pulls a big nail from his belt and hammers it into the club with his fist. Sparks
  fly with each knock, the new nail glows hot, and heat rises off him. His hits are 20% harder for the rest of the
  fight, and the nail stays in the club (the "Nailed club" icon shows it). He only does this when he's under 60% health,
  at most twice. Once there's a nail in the club, he uses Nail Driver more often.
- **Boomerang Club.** He spins once on the spot and lets the club fly. It turns end over end, with a spinning trail and
  nails that glint, and leaves a faint trail along its path. It goes for two of you, picked at random: it shoots
  straight through the nearer one, keeps flying almost to the edge of the screen, makes a quick U-turn there (slowing
  into the turn, then whipping out of it), and flies back in through the other one. Then it goes over his head as he
  ducks, and he catches it with a grunt and skids back a step: dust, a ring and a small shake. If you're alone, it hits
  you on the way out and again on the way back. Each hit lands where the club reaches you, and the club keeps flying
  smoothly the whole way. A perfect block of the second hit counters, like any other blow. Sounds: a whirr that moves
  left and right with the club, a thunk on each hit, a slap at the catch. He never opens with it.
- He never uses the same move twice in a row. He is weak to frost.
- **Harder now.** At level 2, a weak player (40% timing) with the mage wins about 26 fights in 30, ending around 62%
  health. The story map's ogre (on your first run) is a little softer: 85% of his health and strength.

Films: docs/look/foes/ogre-ogDrive, ogre-ogSweep, ogre-ogBat (grabbed), ogre-ogBat-escaped, ogre-ogNail, ogre-ogRang, ogre-ogRang-three (three of you).

To check:
- [ ] Do the effects make the moves feel heavier? Too much or too little anywhere?
- [ ] Does Wide Swing look right now, with him standing still?
- [ ] Does the Boomerang Club read right: through the first, almost off the screen, U-turn, back through the second, caught?
- [ ] Is he hard enough now? Is the story map's softer ogre right for a first run?
- [ ] Is the face readable under the spiked shoulder plate?

### Sable at the crossroads (plan 21, js/roadevents.js)

You picked: her own boons, a Heartstone for sure, her blade as a look, and built for level 9.

- **Where:** act 3, once a run, in about half of all runs, when the whole party of five is with you. THE CROSSROADS: she
  waits with two swords planted in the road and never starts it. "Draw your weapons" (Fight her. Best at level 9.
  Losing ends this, not the run) or "Walk the long way round" (nothing lost).
- **How strong:** HP 18,000 and STR 90 (in a party fight every foe gets x2.5 HP and x2.9 STR). The auto-battle bot,
  whole party at level 9: 80% timing wins about half (31 of 60), 70% wins 6 of 40, 60% never. At level 7, 80% wins
  15 of 40. Timing matters more than level, because her biggest blows (World's Seam, the stitches, thrown-back spells)
  don't come from her STR.
- **If you lose:** her lines, then everyone walks on with what she left them (at least 1 HP). The run goes on.
- **If you win:** the spoils screen says SABLE DEFEATED, with:
  - a pick of her three boons in place of the usual ones (never in shops or after other fights):
    **Hour Lock** (enemies take their first turn later), **Heavy Fall** (blocks and counters fill stagger 60% faster),
    **Void Mantle** (everyone starts each fight with a shield worth 20% of max HP);
  - a Heartstone;
  - **Seamcutter**, a legendary relic rapier for the duelist (beaten again: a second Heartstone instead).
- **The auto-battle** now knows her orbs swallow spells and throw them back, so it mostly keeps spells off her.

Picture: docs/look/foes/sable-seamcutter.png (bottom right is Seamcutter, next to his other rapiers).

To check:
- [ ] Is Seamcutter's look right for her blade cut down to his size? (pale ash slab, dark spine, black cracks, square end)
- [ ] Do her lines sound like her? She has no talk portrait yet. Want me to write a portrait prompt for her?
- [ ] Is half of all runs the right chance for her to show up?

### Sable: Gloom, her world, her theme (plan 21, the rest)

- **Gloom** (a black sun icon): Focus doesn't come back on its own. Clean presses and Brace give none while it lasts.
  Her three heaviest void hits cause it (the Void Spear, Stopped Second's last cut, Delayed Hour's strike), unless you
  block or dodge them in time. The healer's cleanse removes it.
- **The Other Side**, her world (once, her first turn at 60% health or less). She goes still with her head bowed. One
  hand comes up slowly and closes, with the camera close on her. The colour drains out of the world from her outward,
  then the stage lifts away like ash, band by band. Her void stays for the rest of the fight: black, drifting white
  specks, a faint floor. Only your party keeps its colour. As the floor goes, its weight hits each of you once (block
  as usual). When she falls, the void fades and the road comes back. No cracks or rubble this time.
  Film: docs/look/foes/sable-saWorld.gif.
- **Her theme.** "The Slow Hour": First Light in a minor key, slow and low on cello and bassoon, under a ticking
  clock and a temple bell. When her world opens it turns into "The Other Side": faster, brass on the tune, strings
  driving, the clock twice as fast, then the choir. Play it in tools/music.html. I couldn't listen to it myself here.
- Still about half wins at level 9 with 80% timing (29 of 60).
- **Left out:** her shadow and Still Water from the old plan. The shadow's "same cut again a beat later" is what
  Second Hand already does with time, and Two Moons was a dash across the stage. Still Water let spells through, but
  her orbs swallow spells, so you'd have nothing to do into it.

To check:
- [ ] Does The Other Side feel like a set piece? Too slow, too quiet?
- [ ] Does her theme sound like First Light gone dark? Is the clock too much?

### Act 3 road events (plan 20, js/roadevents.js)

Seven stops for Hollowdeep, written in the voices you picked: the archer wild and loud, the healer gentle and
nervous. They all come after the pair joins at the mine door. The table is in docs/plan/done/20-act-events.md. Every
choice was run in a test page (gold, HP, parts, Focus next fight, the Potion, both fights).

- [ ] The runaway cart, the little yellow bird, the glowing mushrooms, the lamp seller, the big echo, the coin in
      the roof, the last miner (the long one): do the lines sound like them, and does anything sound like AI?
- [ ] The archer: loud enough? The healer: soft enough, without being a pushover?
- [ ] The duelist calls the hero "idiot" in the cart and the archer calls him "fancy boy": too rude, or right?
- [ ] At the Crossroads (Sable), the archer and healer lines were rewritten to these voices.


<a id="v0.62.2"></a>
## v0.62.2

## v0.62.2 · The Millstone Man (2026-12-07)

You said: "may as well make old miller one as the millstone man". So look C from the millstone sheet is now an enemy
of its own, in act 1. The name is a stand-in until you name him.

### Him
- A short, wide old miller, white with flour, in a soft rust cap with a long white beard.
- His millstone is strapped on his back like a shell, and it's wider than he is.
- He leans on an iron pry-bar like a cane.
- When he's hit, flour puffs off him.

None of his moves are the Sackhead's or the Ox's: he never rolls, flings or swings the stone. **He hits with his
back.**

### His moves
| Move | What he does | When to block |
|---|---|---|
| **Back Drop** | He walks in, turns his back, and shuffles backwards at you in his clogs: tok, tok, tok. Then he hops back and the stone on his back crashes down on you. After, he wobbles like a turtle before he finds his feet. | 1 hit, on the beat after the third clack |
| **Seesaw** | He jams the bar under your feet, climbs up on its other end and bounces. On the third bounce he drops his whole weight and the bar flips up under you. | 2 hits: the jab, then the beat after the second bounce |
| **Flour Sack** | From where he stands: he pulls a sack of flour from behind the stone, whirls it over his head and lobs it high. It bursts on you and you cough: **Silence** for 2 turns (no spells). | 1 hit, when the sack comes down |
| **Turn the Stone** | He turns his back to you, knocks twice on the stone and peeks over his shoulder. He gets **Protect**. | No blow |

- He opens with the Back Drop.
- He uses Turn the Stone once he's down to two thirds of his health.
- He's **weak to fire** (flour in the air goes up) and shrugs off earth.

### Where he is
Act 1:
- Early fights: The Millstone Man, alone.
- Late fights: Millstone Man and Duskwing, and The Mill (the Sackhead and him).

### How hard
Bot fights, the hero and the mage at level 2, 30 fights each:

| Fight | 40% timing | 60% | 80% |
|---|---|---|---|
| Millstone Man | 19 s, 96% health left | 16 s | 14 s |
| Sackhead (for comparison) | 20 s, 92% | 16 s | 12 s |
| Quarry Ox (for comparison) | 22 s, 96% | 19 s | 16 s |
| The Mill | 45 s, 87% | 33 s | 28 s |
| Millstone Man and Duskwing | 34 s, 94% | 27 s | 22 s |

GIFs: docs/look/foes/miller-mlDrop.gif, miller-mlLever.gif, miller-mlFlour.gif, miller-mlTurn.gif

### Check these
1. **His name:** a stand-in until you name him.
2. **Back Drop:** do the three clacks set up the crash clearly?
3. **Seesaw:** can you read the bounces as a count?
4. **Flour Sack:** is Silence the right harm for flour, or would you rather it was Blind or something else?


<a id="v0.62.0"></a>
## v0.62.0

## v0.62.0 · The Duskwing's volleys, a party counter, the Tusker's dirt ball, markers, heavier counters (2026-12-07)

You said: "maybe the duskwing could shoot feathers out in a ding ding ding or some sort of pattern that has an obvious
beat to it, and then the block is that obvious beat ... setting the feathers/or some sort of projectile, into the air
and then after a second they shoot at the player with the exact same rhythm", "the character being targeted should
always have some sort of indicator", and "more impact vfx on the counter too, look at clair expedition counters".

### Volleys
A volley has two halves:
1. **The set.** The monster sets its shots in the air one at a time, one on each beat. Each shot rings a note (ding),
   flashes and hangs there, pointed at whoever it will hit.
2. **The shots.** About a second later, they fire in the same order and the **same rhythm**. Each one lands on its
   beat and rings the same note again. **Block on each ding.**

Every volley has a few rhythms, and one is picked each time. **Only the Duskwing has volleys.** You said: "the rhythm
thing, i want to be duskwing for now and then in future areas maybe other winged enemies can do something like it, but
i really want originality".

| Volley | Who | Its beat | GIF |
|---|---|---|---|
| **Feather Volley**: each wingbeat sheds a feather | one of you | 3 or 4 beats: even, or a long gap and two quick | docs/look/foes/volley-dwFeathers.gif |
| **Feather Storm**: it climbs, and four feathers hang in a fan | **whole party** | 4 beats, one held back | volley-dwStorm-partycounter.gif |

- The Duskwing opens its first fight with a volley, then uses one about one turn in three.
- It uses Feather Storm only when two or more of you are standing.
- A whole-party volley goes along the row, nearest first: one shot each, then round again.

#### Party counter
Block every shot of a whole-party move clean, and **the whole party counters**: PARTY COUNTER!

You said: "they dont need to shoot beams they can just all jump to the enemy and do their normal counter but make it
even more epic and dont stack them". So now:
1. Each of you does **your own counter**, the same one you'd do alone, **one after another**, nearest first. The hero
   lunges in with his fire cut, and the mage throws her ice lance from where she stands. Nobody's counter lands on top
   of another's.
2. The slow motion stays on between them. The camera slides from one fighter to the next without cutting.
3. Each counter has its own impact frame, flash and number.
4. The last one hits hardest: a ring in each fighter's colour, a bigger jolt and a deeper zoom.

The beams are gone. Each one still does 60% of their own counter.

### The Tusker: Dirt Ball
Its own move, with no rhythm:
1. From where it stands, it scrapes the floor twice, then kicks a packed ball of earth (with a tuft of grass on it)
   high into the air. The ball has a shadow on the floor, so you can follow its arc.
2. It watches the ball come down, drops its head and swings its tusks up through it like a club. Crack.
3. The ball flies straight at one of you and bursts into dirt.

1 block, a breath after the tusk swing. It's used about one turn in four, and on its second turn.
GIF: docs/look/foes/tusker-tkDirt.gif

The Shellback and the Rockjaw are back to their own moves; their volleys are gone.

### Who is being hit
This works in every fight, the hero alone too (before, only fights with a party showed a marker):
- **A red arrow** over each one an enemy is going for. The next blow's arrow is the brightest, and it bounces.
- **A red ring** turning on the floor round them.
- **A whole-party move** draws one big ring round all of you and says **WHOLE PARTY** over your heads.
- The party panel marks them too.

### Counters
On the counter's hit:
1. **One impact frame:** the whole picture flips to its negative, with a white star where the blow lands.
2. **A short white flash** after it.
3. **Speed lines** burst out from the point struck.
4. **Two shock rings**, one round the point and one along the floor.
5. **Shards** fly both ways, with dust and a harder jolt.

It's over every fighter's own counter (the mage's frost, the hero's fire), in their own colour. GIF: the end of
volley-dwFeathers.gif.

### How hard
Bot fights, the hero and the mage at level 2, 30 fights each:

| Fight | 40% timing | 80% |
|---|---|---|
| Duskwing | 13 s, 97% health left | 7 s |
| Tusker | 15 s, 96% | 11 s |
| Rockjaw and Tusker | 35 s, 86% (v0.61.0: 36 s, 86%) | 23 s |
| Two Shellbacks and a Duskwing | 55 s, 79% | 29 s |

About the same as before.

### Check these
1. **The beat:** does the set's rhythm read as the one to block? Is a second of rest about right?
2. **The party counter:** do the beams meeting on it feel like the party fighting together?
3. **The dirt ball:** can you follow it up and down, and is the tusk swing a good cue for the block?
4. **The dings** are synth bells for now. I can put them on real instruments from the music library.
5. **The counter's negative flash** is bright: keep it, soften it, or make it longer?
6. **The markers:** are the red arrow and ring clear without being too much?


<a id="v0.61.0"></a>
## v0.61.0

## v0.61.0 · Two quarry hands who carry their weapons (2026-12-07)

You said: "B, the Sackhead and A can be a completely different enemy too but also built", and before that: "keep that
cool level of attacks for humanoids but dont outright copy them, keep the philosophy ... make even basic enemies fun
to fight". Plan: docs/plan/done/19-weapon-foes.md.

Both are in act 1 now, alongside the Shellbacks and Rockjaws:
- **Early fights:** a Sackhead, a Sackhead with a Duskwing, a Quarry Ox
- **Late fights:** the two together ("The Quarry"), a Quarry Ox with a Shellback, a Sackhead with a Tusker

### The Sackhead
A tall, thin quarry hand with a sack over his head and two eye-holes cut in it. He pushes a millstone like a wheel on
a hook-pole. He never speaks, and he treats the wheel like a dog he's fond of. When standing by, he rolls it a little
under the pole, tips his sack right down to look at it, and now and then spins it with a flick of his foot.

His moves are all the wheel, each used a different way:
- **Yo-Yo Roll:** he stops a long way off, unhooks the wheel and bowls it at you on a rope. It hits, bounces over
  you and lands behind. He braces and yanks, and it rolls back into you **from behind**. 2 hits; you time the second
  off his yank. GIF: docs/look/foes/sackhead-sqRoll.gif
- **Wheel Ride:** he hops up on the wheel and rides it at you like a circus act, balancing with the pole. At the
  last moment he springs off: the wheel rams you, then he comes down heel first. 2 hits close together. GIF:
  sackhead-sqRide.gif
- **Millstone Fling:** he whirls the wheel over his head on the pole: a slow loop, then a faster one. Then he holds it
  at the top for a beat and brings it down. The floor cracks. 1 heavy hit; count the loops. GIF: sackhead-sqFling.gif
- **Grindstone:** he stands the wheel on its edge against you and spins it like a coin, whipping its rim with the
  pole to keep it going. Each time its face comes round, it bites. Then he kicks it into you and the grit gets in your
  eyes. 4 light hits in an even beat, then 1 that **Blinds**. GIF: sackhead-sqGrind.gif
- **Re-hoop:** his trick for act 1's plates. The wheel's two iron hoops are plates (18 each): they take the edge off
  your cuts until the mage's Sunder cracks them. Once both are cracked, he stands the wheel up and hammers new hoops
  on. You can see the cracked ones on the wheel. GIF: sackhead-sqBrace.gif

### The Quarry Ox
Look A, made bigger: a huge bald quarryman with a short beard and bare arms. His maul is a millstone fixed on the
end of an oak pole. He carries it on his shoulder. Where the Sackhead is a trickster, the Ox is a craftsman: slow,
proud, and good at it. When standing by, he rolls his thick neck and hitches the maul higher on his shoulder.
- **Splitter:** he raises the maul high and drives it down at your feet, and the floor cracks. Then he stamps on
  the pole like a wedge, and a slab of floor **heaves up under you**. 2 hits; watch his foot for the second.
  GIF: quarryox-qxSplit.gif
- **Hammer Throw:** he swings the maul round him at arm's length like a hammer thrower. It hits on every pass in front
  of him, three times, the last heaviest. Then he staggers, dizzy. GIF: quarryox-qxSpin.gif
- **Quarry Drive:** from where he stands, he sets a lump of stone on the floor, waggles the maul at it twice like a
  golfer, and drives it at you. Then he shades his eyes to watch it land. 1 hit, a beat after his swing.
  GIF: quarryox-qxDrive.gif
- **Butt End:** quick. A short run and the pole's butt end jabbed into you, landing at 0.9 s. It catches a guard
  that's waiting for a big swing. He likes it right after one of his slow ones. GIF: quarryox-qxButt.gif

He opens each fight with a Drive from far off.

### How hard
Bot fights, the hero and the mage at level 2, 30 fights each. The time is how long a fight takes; the bracket is how
much health the party has left:

| Fight | 40% timing | 60% | 80% |
|---|---|---|---|
| Shellback (for comparison) | 16 s (96%) | 13 s | 11 s |
| Rockjaw (for comparison) | 18 s (93%) | 14 s | 11 s |
| Sackhead | 22 s (92%) | 17 s | 13 s |
| Quarry Ox | 24 s (96%) | 20 s | 17 s |
| Rockjaw and Tusker (for comparison) | 36 s (86%) | 26 s | 22 s |
| The Quarry (both) | 52 s (83%) | 37 s | 30 s |

The bots win every one. The two are a little longer than act 1's animals, which suits people with weapons. The pair is
the longest act 1 fight, so it's in the late fights only.

### Under the hood
- A held pole's angle now blends the short way round, like the rival's flips. This lets the Sackhead whirl the wheel
  in loops without it unwinding. It changes nothing for anyone else.

### Check these
1. **The Sackhead:** does the Yo-Yo Roll's hit from behind read? Is the Wheel Ride fun, or too silly?
2. **The Quarry Ox:** his body reads mostly as skin. Do you want his shirt to show more, or keep him bare-chested?
3. **Names:** both are stand-ins. You name them.
4. Neither has his own death or arrival yet. They fall the way every foe does. Do you want that, as for the bosses?


<a id="v0.57.5"></a>
## v0.57.5

## v0.57.5 · A smoother moonsault that lands on you, and a tabbed Options menu (2026-12-07)

You said: "can we make the moon one more smooth and actually come in contact with the hero / on a separate note maybe
we can like make the pause menu less intimidating by including tabs for each thing"

### The moonsault
Before, he cut from his usual spot and was already leaning back as the blade rose, so it passed in front of you
and never touched you. Then he turned over in about three frames.
- He now steps in low, sweeps the blade past his feet, and brings it up **through** you while still upright. The
  hit lands about 20 px from you, not 44 px.
- Then the cut carries him up and over backward in four steps (about 20° a frame), high over the floor, and he
  lands a step back.
- The arc of light starts low in front of him, through you, and runs up over his head and behind.
- **A fault fixed for every flip he does:** his body turned around a point just above the floor, not his middle.
  The higher he was, the further a half turn swung him down, and while upside down he dropped below the floor.
  This also affected Skylark's front flip and the ultimate's flip from above. Both now turn around his middle.
- You said: "the sword animation is like freaking out a bit ... so off center". Two causes, both fixed:
  - **The blade's light** is drawn apart from his body. It still turned about the old point by the floor, so in a flip
    it swung away from the blade. It now turns with him, about his middle.
  - **The arc of light** was a whole ring left at the spot of the hit. Once he flipped away, he sat at its edge. Now it
    traces only the rising cut, about his shoulder, from low in front up over his head.
- Block timing is the same. It's in Skylark, Golden Wheel and the ultimate's fifth flash. In the last two the moonsault
  carries straight on up into the next move.

### Half Moon's spin
You said: "what about the spin move too like not flip but spin". It had the same faults. It turned back-to-you,
side on, back-to-you again in two-frame snaps, so it never read as one turn. And it cut from 30 px up and 44 px away,
so it barely reached you.
- Now it's **one whole turn in the air**, in even steps: facing you with the blade wound back, side on, back to you with
  the blade swung round level, side on, then facing you as the level cut lands. His facing only changes at the side-on
  steps, where you can't see it switch.
- He comes down a stride nearer and low, so the level cut goes through you.
- The ring of light is centred on him, not on his usual spot.
- Block timing is the same. GIF: docs/look/foes/rival-rvFeint.gif

### A little less damage
You asked for slightly lower damage so 60% timing has a better chance. His strength is now **76** (was 84), about 10%
less from every blow. Hero alone at level 4, 80 fights each:
- 60% timing: **11/80** (was 7/80)
- 80% timing: **66/80, 83%** (was 61/80)
- 40% timing: 0/80
If you want 60% to win more often than this, I can go further.

### Effects check, all his moves
You asked: "golden wheel also may be a little strange vfx wise is it lined up okay? do a quick check across all of
them". I filmed every move frame by frame.
- **Golden Wheel:** while he hung in the air before the dive, his blade's charge sent bolts down to the floor beside
  him: long lines standing off to one side, not part of him. Those floor bolts now come only when the blade's point is
  near the floor. Its other effects were on target.
- **Starfall Waltz:** his body is drawn into a box that only reached 100 px over his feet. In the hang he is 80 px up,
  so he was cut off and **the hang showed nothing**. The box is taller now and he's there, with the sky's bolts
  striking his blade. The same box was clipping the tip of his raised blade in the high flips.
- Lightning Cross (the X and its blast), Crescent Fang (the crescents fly to you and burst on you), Heartstopper,
  Sunbreak (the line to you and the column under you) and Spark Snap (the bolt onto you) were all on target.
- Also: the films crop to the lower half of the screen, so earlier films of the ultimate cut off its hang. The new
  films of the ultimate and Golden Wheel show the whole screen.

### The stranger has his own fight music
You said: "make sure rivals, bosses, etc. all have their own music". Every boss and the rival already had one except
the stranger. His fight played the shared boss song. He now has:
- **A Waltz by Lamplight**, F minor, a fast 3/4. It's his Lantern Man waltz made into a fight: the harpsichord on two
  and three over pizzicato, his tune bent into minor on cello, the music box echoing it high and sweet as if nothing
  were wrong, and the half-step line sliding down under it all. Then the choir and organ hold the First Light motif
  slow while the violins saw at the waltz.
- **Lanterns Out** from his second phase (72% health): a half step higher and faster. His tune on horns and trombones,
  the choir shouting the motif.
The act 2 and act 3 stand-in bosses still use the shared boss song until they are designed.

| Boss | Theme | Second phase |
|---|---|---|
| Shell Beast | its own | from half health |
| Frozen Bearer | Three Edges | One Blade |
| The rival | Crossed Blades | Steel Unbound |
| The hunter | Wings at Dusk | Into the Storm |
| The stranger | **A Waltz by Lamplight** (new) | **Lanterns Out** (new) |

### Options, in tabs
The 18 rows are now split across five tabs, so you see a few at a time:
- **Battle:** timing windows, timing offset, battle speed, press timings
- **Display:** text speed, auto text, depth blur, hero look, enemy look, motion, fullscreen
- **Sound:** sound, music, mute in background
- **Practice:** fight, field
- **Help:** controls, glossary
Each tab ends with Close. Q / E or Tab turn the tabs (click them too). Up / Down choose, Left / Right change, as
before. The tabs look and work like the glossary's. A long hint now wraps onto two lines instead of running off.

### Check these
1. The moonsault: does it hit you now, and is it smooth? GIF: docs/look/foes/rival-rvLeap.gif
2. Options: are these the right groups? Is any row in the wrong tab?

### Your pictures
abbey-hall, abbey-after and the new rival-road (with his lightning) are in the game. The old fire rival-road is kept in
docs/look/cutscenes/old/. Every picture on the list is in now. Only the white stag and the Frozen Bearer bodies are left,
and I draw those in code.


<a id="v0.57.4"></a>
## v0.57.4

## v0.57.4 · The rival's ultimate, and cooler moves in place of the plain slashes (2026-12-07)

You said: "I want him to have an ulti that he uses at 50% one his next turn after being lowered to there / he looks cool
but i want him to have cooler moves than the simple slash ones"

### His ultimate: Starfall Waltz! (6 blocks)
On his first turn after you bring him to half health. Once a duel.
1. "OKAY. NOW I'M TRYING." He lays the blade before his eyes and runs his hand along it, lighting it. Its name comes
   up in a big banner.
2. He raises the blade and a bolt from the sky strikes it. The stage goes dark.
3. He shoots straight up off the screen in a streak of light.
4. He flashes back in from every side, each time with a crack of light: **in front, behind you, from above, behind,
   in front**. That's 5 blocks, each a little quicker than the last.
5. He hangs high over you with the blade back in both hands, and bolts from the sky gather on it, about a second to read.
6. He comes down through you inside a column of lightning. That's the heavy one: **block it perfectly or you're Stunned**.
7. He tosses his hair and flash-steps home.
The camera follows all of it: in on him, up with the bolt, in close for the flashes, up as he hangs, in on the strike.

Golden Wheel stays as his move every fifth turn after that (it no longer has the "Now I'm trying" line).

### The plain slashes, replaced
- **Lightning Cross!** (was Sunflash). He flash-steps **through** you, cutting as he passes, turns and flash-steps back
  through, leaving an X of light on you. Then, standing with his back to you, he flicks the blade down and the X
  explodes. That's 3 blocks: two quick ones, then the blast.
- **Half Moon!** It still starts exactly like Lightning Cross. Where he would flash through, he only jolts in a flash of
  light, which is the fake. Then he leaps in spinning with a ring of light around him, and cuts as he lands. 2 blocks,
  and pressing on the fake is a miss.
- **Spark Snap** (his "MY TURN!" after a sloppy string). He doesn't even come over. Two fingers up, a snap, a wink, and a
  bolt drops on you from the sky. 1 block.

### Every slash its own take
You said: "if he does slashes I want them to have animations that are slash but unique takes on them". He has 6 kinds
of slash now, and he never just swings the blade down:
- **Reverse grip:** the blade hangs point-down behind his fist. He punches the fist out and drags the edge through after it.
- **No-look:** turned away from you, chin up, a wink, free hand on his hip. He swings the blade back behind him into
  you without a glance.
- **Knee slide:** he drops onto one knee and slides in, leaning back, with the blade swept level across you.
- **Front flip:** he somersaults in the air with the blade held out, so it draws a full wheel of light, and lands in the cut.
- **Moonsault:** a rising cut that carries him up and over backward. It leaves an arc of light.
- **Plunge:** he drops onto you with the blade point-down and drives it into the floor at your feet. Lightning bursts out.

Where they are used:
- **Skylark:** a front flip, then a moonsault.
- **Half Moon:** it lands with the plunge.
- **Crescent Fang:** the first crescent is flicked off a reverse grip. The second is thrown back over his shoulder without a look.
- **Golden Wheel:** reverse grip, no-look, the spin, knee slide, moonsault, then down from the top of it.
- **Starfall Waltz** (the five flashes): reverse grip in front, no-look from behind, a front flip down from above, a knee slide from
  behind, then a moonsault in front that carries him up into the hang.
He keeps the same timing for blocks. Flips now really turn his whole body over, and his blade's lightning and
afterimages turn with him.

### Balance
HP is 9000 (was 8400). Hero alone at level 4, 80 fights each:
- **80% timing: 61/80 wins (76%)**
- 60% timing: 7/80 wins
- 40% timing: 0/80 wins
You haven't answered last version's question yet: should 60% timing have a better chance?

### Check these
1. Starfall Waltz: grand enough? Is the high hang before the dive long enough to read? GIF:
   docs/look/foes/rival-rvUlt.gif
2. Lightning Cross, Half Moon, Spark Snap: cool enough? GIFs: docs/look/foes/rival-rvFlash.gif,
   rival-rvFeint.gif, rival-rvCounter.gif


<a id="v0.57.3"></a>
## v0.57.3

## v0.57.3 · The rival's first duel: lightning, a close-up move, flair; counter sounds for everyone (2026-12-07)

You said: "I want the rival to have a few different fun moves, like a skillset of 5-6 in this first fight vs him, ranged,
melee, close up, jumping, etc but all unique to him with like electricity/light vfx to support the moves / he needs to
be flashy with his animations like very cool and ladies man esque / 80% timing should be 75% win rate if possible / oh
and a bit off topic but for the counter animation for the player in general, i want a special slow mo attack sound that
matches everyone's animation and timing for it to feel cooler"

### His power is lightning and light now (not fire)
- **His blade** has a sheath of light along the edge and small arcs jumping off it. At rest you see a stray arc now and
  then. When he charges, a cage of arcs builds up and some strike down into the floor.
- **His afterimages** are pale gold light.
- **His sounds** crackle and zap. His big blows end in thunder.
- He resists storm now, not fire. In this duel it's only the hero, so it changes nothing yet.

### His first-duel skillset (6 moves, each with its own job)
| Kind | Move | What happens | Blocks |
|---|---|---|---|
| Melee | **Sunflash!** | A dash in, a falling cut and a rising backhand. | 2 |
| Ranged | **Crescent Fang!** | Two crescents of light thrown across the field, then a big slow one. Lightning bursts off each crescent when it hits. | 3 |
| Jumping | **Skylark!** | One jump all the way over: a cut as he lands, which throws lightning out along the floor, then a rising cut. | 2 |
| Trick | **Half Moon!** | Looks like Sunflash, but the first cut is a fake. | 2 |
| Close up (new) | **Heartstopper!** | See below. | 3 |
| When he gets serious | **Sunbreak!** | The blade goes into the floor. Lightning crawls along the ground to you and a column of light bursts up under you, then again as he pulls the blade out. | 2 |

He still has **Golden Wheel** at half health and **My Turn!** when your string is sloppy. I kept **Three-Star Cut** and
**Sunfall** out of this duel and saved them for a later one.

**Heartstopper!** He flash-steps right up to you in a streak of light and leans in with a wink. He flicks two fingers off
your brow (a small spark, a light hit). Then he draws the blade back along his arm, and from right there drives it in.
The light goes through you and out behind, and strikes again a moment later. After that he flash-steps home and runs a
hand through his hair.
- The rhythm: a quick press, a wait, then two presses close together.
- **The last bolt Stuns you (you lose your next turn) unless you block it perfectly.** It works like the Thunder Ram's charge.
- Crescent Fang's big last crescent stuns the same way.

### Flair
When he strikes his pose after a string, he shows off once before he holds it:
- **"Too easy" pose:** a hand back through his hair and a toss of the head.
- **Blade overhead, or pointed at you:** he twirls the blade twice in his fingers, then a glint runs to its tip.
- **Wink pose:** two fingers off his brow at you with a wink, then the finger wag.

### Balance
The rival is now **HP 8400** (was 4400), **strength 84** (was 62) and **speed 30** (was 27), with the two stuns above.
These are tests of the hero alone at level 4, 80 fights each:
- **80% timing** (80% of presses perfect, about 90% in time) **wins 60/80 (75%)**. Before this change it won every fight.
- **60% timing** wins 6/80 (8%). It was 28/40.
- **40% timing** wins 0/80.

He is a lot harder below 80%. This is the first boss whose loss can end a run, so tell me if you want 60% timing to have
a better chance. I can soften him there without changing much at 80%.

### Counter sounds for everyone
Every fighter's counter now has its own slow-motion strike sound, timed to their counter animation. Each one draws in
from the wind-up (0.17 s), hits on the strike (0.345 s) and has a tail on the follow-through (0.46 s). The slow motion
stretches each sound with the picture.
- **Hero:** his fire drawn in along the blade, a deep heavy cut, the fire roaring after. His old fire sounds are kept under it.
- **Mage:** a rune humming up through her book, the cold burst of the ice lance, the ice ringing after.
- **Duelist:** a thin high whistle drawn in, a ringing "shing" from the thrust, a glassy shimmer after.
- **Archer:** the bow creaking as it bends, a breath of air, a deep twang as the arrow goes, and the arrow striking.
- **Healer:** a chord of voices rising as she raises the lantern, a great low bell as it flares, its hum after.
The hero's fire charge used to play for everyone's counter. Now it plays only for his.

### Check these
1. Do his lightning and light look right? GIFs: docs/look/foes/rival-rvKiss.gif, rival-rvWave.gif, rival-rvLine.gif,
   rival-rvLeap.gif, rival-rvFlash.gif.
2. Heartstopper: is the wink and lean-in "ladies man" enough? Too much?
3. Are the stuns fair, or too punishing?
4. Counter sounds: does each one fit its fighter?


<a id="v0.57.2"></a>
## v0.57.2

## v0.57.2 · Every skill its own job, cleaner skills, the new fights refined (2026-12-07)

You said: "continue building and refining all the fights you just made / I really want each skill to feel unique and
makes sense. i'd love if each ally skill feels clean and the time to cast and press buttons and the animations feel and
look clean".

### Two skills that did another skill's job
- **Searing Brand** (hero) pushed the enemy's turn back, which Rising Ember already does. Now the second cut in time
  makes the enemy **Weak** (it hits softer) for 2 turns. Rising Ember buys time; Searing Brand takes the sting out.
- **Gore Shot** (archer) went through every enemy, like Piercing Shot. Now it is **one heavy arrow at one enemy**: it
  fills the break bar fast (22 instead of 14) and hits harder, and a clean shot leaves the enemy **Vulnerable** (takes
  more damage) for 2 turns. Piercing Shot stays the one for a crowd.
- Auto-battle knows what Weak is worth.

### Every ally skill checked for snaps
I ran the snap finder over all 62 of the party's moves.
- **A fault in how the party's poses play.** When a move's closing keys were set to start before the last cut's
  follow-through had finished, the new pose jumped in half done on its first frame. Now it starts as the follow-through
  ends. This was behind most of what the finder flagged on the party (and on the rival, who is drawn the same way).
- **The duelist's flourish** after Passata, Remise and Tierce (the twirl and the point brought up before his face) got
  only 2 frames after a jump or a spin, so it jumped. It now has its own time after the follow-through (the move is
  0.14 s longer), and the glint comes at the top of it. The same for his ending when a miss cuts the string short.
- **The mage:** Spiral Weave's last knot draws back over 4 frames instead of 2. Fire Lark's toss is a little less
  sudden.
- Left as they are, on purpose: the duelist's spins (drawn frame by frame), his blinks, an arrow appearing on her
  string, the flash as a shot is loosed.
- Press timing is unchanged everywhere: every blow still lands at its moment, at every speed.

### The new fights
- **The hunter's Wing Buffet** now moves the party: the gust shoves each one back across the floor (a perfect block the
  least, taken the most), with dust torn off their heels.
- **Snatch, blocked:** she wheels away home smoothly. Her body did, but her place on the field jumped home as the move
  ended.
- **The rival** strikes his blade-over-his-head pose when he wins the duel (he used to stand there). Golden Wheel's second
  backhand takes the blade back over 4 frames, not 2.
- **The stranger's Lantern Arc:** he steps back once the lantern's swing is done.

### Check these
1. Searing Brand and Gore Shot: do the new jobs feel right?
2. Wing Buffet: is the push big enough to read, and not so big that it looks silly?
3. The duelist's flourish, a little slower now: still snappy?
4. Still open from before: is the rival's gold smear too bright?

### The rival, redrawn from your pictures
You asked: "can he look more like the one from the images". From rival-road, rival-after and his portraits:
- long wild amber-gold hair thrown back off his brow, one light lock forward, falling down his back in three heavy locks
  that swing as he moves;
- tanned skin and amber eyes, the same big grin (and the wink, the serious face, the hurt face);
- a long wine-red coat worn open to the chest with gold trim and a gold pendant, a dark belt with a gold buckle;
- the cream mantle over his shoulder, falling down his back with a gold edge;
- wine trousers and buckled boots, bare hands with gold cuffs (the black suit, gloves and gold pauldron are gone);
- an ornate gold guard with a red stone; his fire is still white at the heart, now gold into amber at the edges.
His moves, timing and hit boxes are unchanged. Sheets: docs/look/foes/rival-poses.png (new) and rival-poses-old.png;
films of every move: docs/look/foes/rival-rv*.gif.
- No mouth, like every other sprite (you: "no mouth as is standard"). His faces differ by the eyes now.

### The rival's sword energy
You said: "I want him to use sword energy attacks". Two new moves, both thrown from where he stands, each with its own
rhythm. Block each one as the fire reaches you, not when he swings.
- **Crescent Fang!** A falling cut throws a crescent of his fire across the field, then a rising backhand throws a second.
  Then a pause: both hands on the blade overhead while the fire climbs it, and one big crescent comes down at you,
  slower and heavier. 3 blocks. He uses it from the start of the duel.
- **Sunbreak!** He drives the blade into the floor, and a line of fire runs along the ground to you and erupts in a
  pillar under you. Then he wrenches the blade out and the pillar bursts again. 2 blocks: the second comes as he pulls
  the blade up. He saves it until he gets serious (half health).
- A thrown cut leaves its sword trail when he swings, not when the fire lands.
- Balance (hero alone, level 4, 40 fights each): 40% timing wins 1/40, 60% wins 28/40, 80% wins 40/40, about as
  before (6/80, 47/80, 79/80).

### Check these (the rival)
1. Does he look like your pictures now?
2. Crescent Fang and Sunbreak: easy enough to read when to block? The crescents fly for about a third of a second, the
   big one for half a second, and the fire along the floor for 0.8 s.


<a id="v0.57.1"></a>
## v0.57.1

## v0.57.1 · Smoothing pass and a full run checked (2026-12-07)

You said: "go through and check if everything is smooth as expected and runs work start to finish, smooth out animations".

### A whole run, start to finish
An autopilot played the real game from a new save: the title, the intro, the first lesson, the town, then a run through
all three acts (auto-battle choosing, presses landed about 85% in time). It **won the whole run** (about 21 minutes of play): 24 stops, every
fight, event, cutscene, camp talk and the three bosses (the Shell Beast, the Frozen Bearer, the stranger, who bowed and
left), with no errors and no screen that got stuck.

### A bug found on the way
- **Holding Space never sped anything up after the first lesson.** The lesson was never cleared when it ended, so for the
  rest of the session the game thought one was still running. Every new player takes that lesson first, so for most
  players the speed-up never worked. Fixed.

### Other things the run turned up
- **Auto-battle didn't go for the stranger's lamps.** It hit him at half damage while his lamps mended him, and the
  fight stalled (he healed faster than he was hurt). It now knows a lamp is worth nearly double and putting out the
  last one is worth a lot: the same test fight takes half as long (2 minutes, not 4).
- **A stall the first time you reach a new place.** Each field (the cliff, the Abbey...) takes 0.2-0.3 s to paint the
  first time, which froze the way into a fight there. Fields are now painted ahead, one at a time, on screens outside a
  fight when nothing has been pressed for a second (the title paints most of them while it waits).
- Auto-battle still never swaps, so in the stranger's fight the archer waits on the bench unless you bring her in.

### Animations: what snapped, and what changed
I added a tool that plays a fight and lists every part of every fighter that jumps in one frame instead of moving
(`python tools/mkjumps.py "fight=stranger&with=archer,healer&auto=1"`). I ran it over every fight in area 1.
- **Into and out of everything.** A fighter used to be swapped into a move, a block, a hurt, its fall or its victory
  pose whole, from wherever its idle had left it. Now the new pose eases in from the one on screen: 0.06 s into a
  reaction (so a block still shows at once), 0.14 s into a move, 0.2 s back to standing. The same goes for an idle
  changing mood (when your turn comes, or when you aim at an enemy).
- **The end of every move.** After a big hit the picture freezes for a moment, then had to catch up with the clock. It
  caught up so fast that the follow-through and settle (the hero's chain, Rising Ember, the rival's strings) jumped in
  one frame. Now the catch-up starts quick and eases back to normal speed, and a move's closing keys wait for the
  freeze, so they play at their real speed. Press timing is unchanged: every blow still lands at its moment.
- **Falling.** A monster felled in the middle of its own move used to snap back to its stance and then drop. Now it
  falls from the pose it was in.
- **Smaller fixes.** The stalker no longer drops its raised leg for a moment when it stabs a fish. The rival's Golden
  Wheel lowers his blade behind him before the rising cut (it used to swing it forward through the floor in two frames).
  The mage's arms rise over Storm Lattice's drop instead of in one frame.

### Left as they are, on purpose
- Strikes, flinches on a hit, and knock-backs: they are meant to be sudden.
- Monster idles are drawn 12 times a second, so a quick ear flick or a bite moves in a few clear steps.
- The counter's lunge (a flash step inside its slow motion), the duelist's blinks and spins.

### Check these
1. Does anything feel softer than you want? A block or a hurt now takes 2 frames to arrive instead of 1.
2. The hero's chain and the rival's strings after a heavy hit: smoother now, and still snappy?


<a id="v0.57.0"></a>
## v0.57.0

## v0.57.0 · Area 1 finished: the stranger's first fight, the rival, the hunter (2026-12-07)

You said: "finish area 1 completely and once it's done let me know to check the gifs, once you get to it, give the
boss a lot variety of moves and make it fun to fight". Plan: `docs/plan/done/18-finish-area-1.md`.
Area 1's last three stand-ins are gone. Nothing here has your verdict yet.

### The stranger, fight 1 (act 3's boss, the Lantern Abbey)
GIFs: `docs/look/foes/stranger/` (01-10 one per move, 11 the archer and mage shooting his lamps down, 12 his ending).

**His look.** A tall old man, about one and a half times the hero's height and nearly twice that with his staff.
Long grey hair combed back, a short grey beard, a kind lined face. Near-black layered robes to the floor (he glides,
his feet never show). A heavy mantle, the white stole with small bells, a rope belt. A crooked staff with a paper
lantern on its hook: its pale gold is the one colour that glows on him. Three big paper lamps hang high above him.

**The lamps.** While any lamp burns, he takes half damage (a status icon shows it). They hang high: swords do a third
of their damage to them, arrows and spells do all of it, so this is the archer's fight. On their turns they mend him
or pour a sleeping light onto one of you.

**His moves (11):**
| Move | What it is | Answer |
|---|---|---|
| Lantern Arc | the staff swept low, the lantern swinging on after it: 2 hits, uneven | block both |
| The Long Walk | he walks right up to one of you, lantern high ("Sit down. Let me look at you."), and taps them | 1 heavy hit after a long wait |
| Hand Bell | 3 rings of a small bell, each wave rolling to one of you | block each as it arrives |
| A Question | he asks one of you something from your own story, then a long quiet | a perfect block, or Weak |
| Banked Fire (phase 2) | he closes his hand over the lantern; the hero's fire dims | block, or no fire skills for 2 turns |
| Call by Name (phase 2) | he calls a companion off the stage | block, or they swap with the bench (stunned with nobody there) |
| The Wrong Song (phase 2) | the healer's song sung back: 3 notes on time, the 4th late | wait for the late one, or Confused |
| Relight (phase 2, once) | the fallen lamps lit again | shoot them down again |
| The Great Bell (opens phase 2) | the Abbey's bell swings in on its chain: 3 passes over the whole party | block each pass |
| Lantern Fall (opens phase 3) | every lamp drops onto one of you; a pool of light shows where | block each |
| Last Light (phase 3) | "Forgive me. This part is going to hurt." The light gathers into the lantern, then a beam | 1 very slow, huge hit |

**The end.** At a quarter of his health he stops, says "Thank you. That is enough.", bows and fades away. VICTORY waits
until he is gone. Scenes before and after use stand-in panels (pictures wanted, below). Music: the boss theme, then its
second half from 72%.

**Bot fights** (archer and healer, mage and duelist on the bench, level 6): 2/8 won at 40% timing, 6/8 at 60%, 8/8 at
80%; about 5 minutes. Each fight he used 9-13 different moves.

### The rival, duel 1 (act 2)
GIFs: `docs/look/foes/rival-*.gif`; notes `docs/look/foes/rival-notes.md`.
- **His look.** A head taller than the hero, always grinning. Spiky brown hair with one gold lock, a long near-black
  coat edged in gold, a broad blade burning white-gold (the hero's fire is orange-red).
- **His moves.** Seven moves, each named out loud over his head: Sunflash, Three-Star Cut, Sunfall, Skylark, Half Moon
  (a fake stamp first), My Turn (his counter), and Golden Wheel ("OKAY. NOW I'M TRYING." at half health).
- **His rules.** A cut out of time is parried: no damage, and your string ends. A sloppy string gets an instant counter.
  After each string he strikes a pose that is a real opening: cuts in time then do more damage and stagger.
- **Bot duels** (hero alone, level 4): 7% won at 40% timing, 59% at 60%, all but one at 80%. Losing still doesn't end
  the run.

### The hunter (the mother Duskwing, acts 2 and 3)
GIFs: `docs/look/foes/hunter-*.gif`; notes `docs/look/foes/hunter-notes.md`.
- **Her look.** About twice a Duskwing. A crown of horns (one snapped), torn old wings, a scar over a dead eye, one
  gold eye. While she lives a storm rolls over the stage: a dark sky, rain, far lightning.
- **Her moves.** Out of the Storm (her diving entrance), Talon Rake, Tail Lash, Wing Buffet, Storm Call, Skyfall, and
  False Dive (it starts like Skyfall, then she comes in low from behind).
- **Snatch.** She grabs your back member and carries them off: they miss their next turn and can't be targeted, until
  she lets them fall. Block the grab in time and she is knocked aside.
- **Bot fights.** With her in a fight, at 60% timing every fight was still won, but with far less health left and
  twice as long.

### Check these
1. The stranger's look: an old man with a beard, big enough for a boss? (He was too thin before; I widened him.)
2. His lines: polite, long, asking questions, never lying. Do they sound like him? Rename anything.
3. Is the lamp rule clear (half damage while any lamp burns, shown as an icon)?
4. The Great Bell and Lantern Fall: grand enough as set pieces?
5. The rival: the parry and opening rules, fun or annoying? His gold smear may be too bright.
6. The hunter: the grab and carry, and the storm sky.

### Not done or not checked
- The rival has no victory pose of his own. His face is small, so the grin only reads up close.
- The rival's Sunfall leap goes high; I haven't seen its top in the game itself.
- The hunter's Wing Buffet looks like a knock-back, but nobody actually moves.
- I started every fight in the real game, but I haven't played a whole run through to the Abbey.

### Pictures wanted (16:9; prompts in `docs/look/cutscenes/prompts.txt`)
- `abbey-hall`: the party walks into the Lantern Abbey; the stranger waits under three big lamps.
- `abbey-after`: the lamps dark, the bell still; he lowers his lantern and bows.


<a id="v0.56.0"></a>
## v0.56.0

## v0.56.0 · Lit fields and camp, sound, the mouse everywhere, no spoilers, boss tuning, music (2026-12-06)

You said: "make sure environments match those that of the pic too", then "continue from handoff", "can we make that
waterfall look more polished and not just a bunch of rectangles", "give EVERYTHING that layer of care for the
backgrounds, the buildings look careless … can we design a light engine? … please give everything its own light and
redesign them so every set piece has care put into it", and "they all feel very flat looking at them now".
Nothing here has your verdict yet.

### Fields: a light engine, and all ten fields rebuilt on it
- **The light engine** (`js/fieldlight.js`): each field now says where its light comes from (a sun or moon, the sky,
  the ground, lanterns, windows, the wound), and every set piece is painted as a lit shape: rocks, columns, walls,
  roofs, pines, clouds, mountains each turn their faces toward or away from the light. Shadows are hue-shifted
  (toward plum or deep blue), never black. Shadows fall across the floor away from the light; edges facing a light
  behind them get a thin rim; water and ice show real reflections; floors are laid in perspective (stones grow as
  they come toward you). The same lights then light the fight, so what you see painted and what lights the fighters
  agree.
- **Waterfalls** are one rounded body of water now (strands, sheen, a lip, foam or ice at the foot), not strips.
- Pictures: `docs/look/fields/<field>.png`.

| Field | One idea | Its light |
|---|---|---|
| The Yard | the town's old duelling court above the sea at sunset | the sun on the sea behind it; two gate lanterns |
| The Cliff Road | a ledge road at the last light, the valley full of mist | the sun just behind the far peaks; two lanterns on posts |
| The Drowned Court | the sunken court at sunset (your stranger pictures) | the sun behind the court; an iron lantern and the stranger's paper lantern |
| The Wayside Shrine | the shrine where the mage was found; frost where she fought | a gold sun low on the right; two stone lanterns; a candle in the door |
| Mistpine Hollow | the mountain road, a temple on its cliff across the valley (your rival and duelist pictures) | the sun between the peaks; a stone lantern; the temple windows |
| The Frozen Mere | a frozen lake under a full moon (your bearer and duelist-mist pictures) | the moon; a paper lantern standing on the ice, mirrored in it |
| The Lantern Abbey | a roofless abbey at night, still hung with hundreds of little lanterns | the moon from the upper left; three stained-glass windows throwing coloured light; two great lanterns; candles in niches |
| Hollowdeep Mine | the mine's mouth in a cave of teal crystals | one oil lamp over the mouth (it swings, and its light swings with it); the crystals' teal glow |
| The Ashfall Steppe | burnt plain under the wound, a gutted watchtower still smouldering | the wound from above; glowing cracks in the ash; the fire inside the tower |
| The Torn Sky | a broken stair into the light, islands and chains hanging in nothing | the open wound behind everything, white-gold; cool light at the broken corners |

### The camp and the street on the light engine too (you: "Yes, do them next")
- **The camp** (`js/camp-lit.js`): the same clearing, seats and calm fire you approved, but every piece is a lit
  shape now: the logs, trunks, stones, bedrolls and firewood are round and bright on the side toward the fire; the tent
  has a lit face and a shaded one; the pines, bushes and ground have form; the moon rims the far edges in cold blue.
  The wound is in the sky, small, low over the trees. Picture: `docs/look/camp/camp-lit.png`.
- **The street** (`js/street-lit.js`): the same street and doors, painted as lit shapes at dusk with the sea behind.
  The inn is timber-framed with warm windows and a lit doorway; the forge's fire throws orange light out across the
  cobbles; every door has its own lantern; the well, stall, archive and gate each have a lit face and a shaded one.
  Places not yet open stay dark. Viewer: `tools/street.html` (`?pano=1` for the whole street). Pictures:
  `docs/look/street/`.
- The town itself is menus over the street, so the street is its picture.

### Sound
- Every sound is remade with the generator methods from Gravecaller (`js/sfx.js`, party sounds in `js/plus/`).
- All 218 monster sounds remade (the foe files, `js/act2.js`, `js/golem.js`, `js/shellbeast.js`). The old ones are
  kept in `tools/sfx-old.js` so you can compare.
- **`tools/sfx-lab.html`**: every sound in the game (341, in 22 groups). ▶ plays one, OLD plays the version before.
- A click at the start of many sounds is gone.

### Fights, mouse, text, lessons, no spoilers (built in another session, in this build too)
You said: attacks too fast; Esc shouldn't leave fullscreen; the timing ring should always be there; more time on Last
Ember's first two buttons; Esc goes back a menu in a fight; the mouse should work everywhere with the keys still
working; lessons shouldn't move on until passed; don't show things you haven't met yet. And "do 1-7" for the extras.
- **Fight speed** option: slow, calm (the new normal) or fast. Hold Space to speed a fight up 3x while nothing can be pressed.
- **The dodge** (you: "can the dodge be a dodge up or down instead of backwards so its a bit easier to tell"): a quick
  sidestep up the field, then down it next time, turn and turn about; the whole body and its shadow move, then come back.
- **The timing ring** always shows on your own attacks (never on enemy ones); P only turns the readout on and off.
- **Last Ember and Twin Embers:** the two charge keys come later (0.95 s and 1.30 s), with everything after half a second later.
- **Esc in fullscreen** (Chrome, Edge): a tap stays in the game, holding it leaves fullscreen. In a fight, Esc backs out of a menu.
- **The mouse everywhere:** every key hint is a button; rows light up on hover and one click picks them (fight menu,
  targets, town, the map, lists, Options, level-up); right-click goes back; the wheel scrolls. Hints show your own
  keys or gamepad buttons. The fight menu remembers each fighter's last pick, across fights.
- **Text:** Options has Text speed and Auto text; holding Space skips lines. Restart and leave in practice fights ask first.
- **Lessons** wait until you pass (or press Esc); only the first course lets you go, after 6 tries. It can be left
  with Esc when replayed from the Yard.
- **No spoilers:** the Yard, the fight keys and Options only offer monsters you have met (the Sparring Golem always);
  spars only offer members who have joined; the glossary's people, the Forge's weapons, the Storehouse and recipes
  (? ? ? for materials never had) and the Hearth picture show only what you have seen. Still to hide: glossary
  statuses that name later monsters, closed place names on the place list, "x of N" totals.

### The rest of the batch (built before the handoff)
- **Grab blocked = escape:** blocking a grab in time frees you; Snatch's drop then does nothing.
- **Maps** have 13–15 stops; the stop before the boss is always a campfire.
- **Levelling:** the bonus wheel mostly gives +1 to a stat that's already above average.
- **Bosses tuned** to the levelled party: the act 3 stand-in is tougher; the Frozen Bearer HP 9000 → 12600, STR 34 → 61.
- **Music for every scene** (9 new songs; each boss has its song).
- **Every enemy has a quick move, a slow move and several hit counts** (30 new or re-timed moves). New moves come first
  in some enemies' AI lists, which changes approved openers (the Duskwing's, for one).
- **Your art is in:** the 9 cutscene pictures, and the stranger's and rival's talk faces with moods.

### Checklist
1. The fields: do they still feel flat? Which set pieces still look careless? Open each one in a fight too.
2. The Frozen Mere next to your pictures: moon, arches, frozen falls, lantern on the ice, the ice's mirror.
3. The waterfalls (Drowned Court stairs, Mistpine temple, the Mere's frozen terraces).
4. Sounds: open `tools/sfx-lab.html` and play through the groups; flag any that feel wrong.
5. The new enemy openers (the Duskwing etc.) and the bosses' new numbers.
6. The camp: still cozy? The street: does each building look cared for?

### Known rough spots
- In a fight, the lanterns at the Yard and the Shrine bloom large against the bright sunset (the fight's own glow on
  top of the sky). Tunable, but it's the same glow as before.
- The Mistpine cobbles are still a little busy near the front.
- The Torn Sky's middle goes near white in a fight (a white sky plus the fight's bloom). It suits the last arena but
  hides the wound's shape. The Steppe is red and orange throughout; its cart wheel and ribs read thin.
- The Abbey floor is mostly blue-violet; the red diamonds at its sides read as scattered red tiles. The Mine's far
  corners and small floor props are very dark, and its timber goes olive under the teal light.
- Nobody has listened to the new sounds yet.
- The street: the forge's stone reads a little like a checkerboard; the steps between the inn and the forge read as
  pale columns; the cobble dither is busy up close; the stall is boxy.
- The old field paintings are still in `js/fields.js` / `js/fields2.js` (overridden, not used).

### How it was checked
- `node tools/check.js` passes.
- Each field rendered alone (`tools/field.html?f=<id>`) and in a fight (`tools/film.html?field=<id>`), with no console
  errors. One real bug found and fixed on the way: the fight read a field's lanterns before the field had painted
  them, which would have crashed fights on the new fields (`Stage.use` in `js/stage.js`).


<a id="v0.55.0"></a>
## v0.55.0

## v0.55.0 · New bosses and elites, monsters that learn, smoother enemies, moves round 2 (2026-12-06)

You said: "continue with skills and enemies but cap to 2 agents at a time". Then: "tornado should be around enemy not
behind it", "smooth out animations overall for enemies to look more natural", and "thing on the roof needs more
attacks and needs to move more naturally and not at the weird pace it does, model could look a bit better".
This build also holds v0.54.0 (round 2 of the new moves), which never got its own note. Names are stand-ins.
Nothing here has your verdict yet.

### Enemies
| What | Where | The idea | Pictures (`docs/look/foes/`) |
|---|---|---|---|
| **The Frozen Bearer** (boss) | area 1, act 2 | An ice-crusted knight with a dark two-handed sword. Its blows leave Frost (your attack press windows get tighter for 2 actions). Three ice plates for the mage, Evasion 35 for the duelist's Marks. While the blade is dark it can't drop below 30% HP; once it's at half HP or less, a hero fire attack that lands in time lights the blade, melts the plates and opens the last phase. It copies the hero's three-cut string, slow at first, then at full speed without warning. | `bearer-*.png`, `bearer-fbCleave.gif`, `bearer-fbEmber.gif`, `bearer-fbFall.gif` |
| **The Thing on the Roof** (elite, redone after your verdict) | area 1, act 3, the mine | Hangs upside down from the roof: swords do 35%, arrows and spells full. Arrows bring it down; it fights on the floor for two turns, then climbs back. Nine moves now: Rake, Venom Rain (poisons the party), Snatch (lifts a hero up and drops them), Long Sweep, Shriek (Silence), Roof Fall (the big slam), and on the floor Thrash, Frenzy (six hits, Poison) and Climb Back. A heavier body with ribs, spines, a real skull and six eyes; a pendulum swing while it hangs. | `roof-model-before-after.png`, `roof-rfFall.gif`, `roof-rfSnatch.gif`, `roof-down.gif` |
| **The Bell Wardens** (elite) | area 1, act 3, the Abbey | Two keepers of the Abbey who helped raise the healer. The tall one swings a bronze bell on a chain; the quick one has two hand bells. Their bells ring harms (Sleep, Confuse, Silence, Weak, Slow, Vulnerable), never onto the healer, and any healer song lifts them all ("UNDONE"). Pair move: Full Peal. | `warden.png`, `warden-bw*.png`, `warden-bwPeal.gif` |
| **Old monsters learn** | acts 2 and 3 | Monsters you met before come back with a new move: Tusker Feint (act 2) and Trample (act 3, hits the back row), Duskwing Mist Dive (act 2), Shellback Bounce (act 2), Rockjaw Deep Burrow (act 3), Fogfang Sleep Howl (act 3). In act 1 everything is as before. | `learn-*.png`, `learn-tusker-trample.gif`, `learn-duskwing-mistdive.gif` |
| **Smoother enemies** | every monster | Limbs no longer stop dead at each pose; tails, ears and manes trail and settle; held poses settle instead of freezing; moves ease in from the idle and back. Blows still land on the same frames. | `smooth-tusker-before-after.gif`, `smooth-ram-before-after.gif` |
| **Monster fixes** | plan 16 monsters | Turns home with steps, no thin end-on frame; the jackal fades evenly into ash; a broken Lantern Moth falls and climbs back; the whelp hovers over its target before Ember Fall; a fuller Mire Stalker; Rockjaw bites as it bursts; thinner mist in Mist Walk; "Shock" in the glossary. | re-filmed sheets in `docs/look/foes/` |

### Moves
- **Round 2 (your "consistent QTE styles"):** every move presses in its fighter's one style. Archer: charge to perfect
  on every shot (a notch on a bar that fills slow then fast; hold past it and the arrow slips and sticks in the floor);
  Piercing Shot replaces Ricochet; Hawk Dive shot from where she stands. Mage: all keys first; Riptide redrawn as a
  real wave; new fire spell **Fire Lark** (a rose-gold fire bird, Burn). Duelist: plain sweep for Arabesque and
  Flèche, Coup's key string for Death Spiral. Healer: plain call and answer for all three songs, livelier.
- **Phoenix Spiral:** the tornado is a real funnel drawn around the enemy (its near bands cross in front).
- **Rough spots fixed:** Death Spiral's small numbers add up as one total; Flèche turns with a real carve and spins;
  Riptide 5.5 s → 4.4 s; the bright release flash toned down.
- Pictures: `docs/look/moves/`.

### Checklist
1. The Frozen Bearer: its look, and the dark-blade rule (can't go below 30% until the hero's fire lights it). Is Frost
   (tighter press windows) fair? HP 9000 makes it a ~4 minute fight.
2. The Thing on the Roof, redone: better? Its limbs are still thin dark tubes at play size and its head is small.
3. The Bell Wardens: their looks (his hair reads like a hood), and does the healer feel like the answer?
4. The learned moves: does each read? The Tusker's Feint reads as a head bob; Mist Dive's "from behind" reads as
   from above.
5. Enemies smoother: enough? It's subtle, because most poses were already at the turning points. The bigger step
   would be re-timing moves one by one (faster strikes, heavier recoveries), which changes approved timings.
6. Phoenix Spiral's tornado around the enemy.
7. Fire Lark, Riptide, Flèche's turn, the archer's charge to perfect.
8. The White Stag is still look A (pale); the three options were never picked.

### Known rough spots
- The moment the Bearer's blade catches fire was never filmed; arms short in its low poses; tiny eyes.
- The roof's hanging body touches the top edge in some frames; the AI almost never picks Rake with a full party.
- The wardens' sound waves look like lines; no fight-start lines (there's no hook for them outside Kindle).
- Hurt reactions aren't smoothed yet.
- The stag's Lunge forelegs and the whelp's seams at full heat were left as they were.

### How it was checked
- `node tools/check.js` passes (163 moves; auto-battle wins every test fight).
- Bot fights: the Bearer 12/12 at 60% with the act 2 party; the roof 16/16 at 60% with the act 3 party; the wardens
  34/36 at 40% with the healer, 22/36 without; act groups with learned moves 36/36, 40/40, 34/36 at 60%.
- The game page loads with no console errors (one load-order error in the duelist's moves file was found and fixed),
  and a Bell Wardens fight runs in the Abbey.
- Each helper filmed every move frame by frame; I looked at the sheets for the tornado, the healer, the Bearer, the
  roof and the wardens.


<a id="v0.53.0"></a>
## v0.53.0

## v0.53.0 · Twelve new monsters and fifteen new moves (2026-12-06)

You said: "Please continue with the enemy builder and character abilities". Plans 16 and 17 are built. Nothing here
has been seen by you yet, so every look is waiting for your verdict. Names are stand-ins.

### The monsters (plan 16), now in the acts
Area 1 act 1 gains Shellbacks and Rockjaws; act 2 gets Fogfang packs, Mire Stalkers and the White Stag as its real
elite; act 3 gets Lantern Moths and Mine Crawlers. (This also takes out act 3's fight of four enemies, which crashed.)
Area 2's monsters are built and wait for area 2; you can see them in `tools/foe.html` and `tools/film.html?fight=ID`.

| Monster | Where | Its trick | Its big move |
|---|---|---|---|
| Shellback | 1·1 | three shell plates the mage breaks; Shell Up grows them back | Shell Roll: tucks into a ball and rolls into him |
| Rockjaw | 1·1 | a stone plate on its head | Burrow: goes under, the floor cracks under him for 0.7 s, it bursts up |
| White Stag (elite) | 1·2 | Evasion 55, worn down by Marks | Mist Walk: sinks into mist, strikes from behind, in front, then rears and crashes down |
| Fogfang | 1·2, in threes | Evasion 40; one howls and the others act sooner | Fog Fangs: bites from fog, behind, in front, behind, then a leap |
| Mire Stalker | 1·2 | Hide in Mist: much harder to hit until it lunges out | Spear Lunge: legs throw the whole bird behind a straight neck |
| Lantern Moth | 1·3 | out of reach: swords do half, arrows and spells full, until broken | Lantern Drop: climbs, blazes, swings the lantern down on him (Burn) |
| Mine Crawler | 1·3 | climbs the wall, bites from the ceiling | Drop Bite: poison |
| Ash Jackal | 2·1, packs | hides in an ash cloud | Ash Ambush: three hits from the cloud (Blind) |
| Cinder Beetle | 2·1 | hot shell: hit it up close and you catch Burn; cool after its fire blast | Cinder Burst: fire column, rolling wave, fire under him |
| Storm Kite | 2·2 | rides the wind | Bolt: branching lightning (Stun) |
| Thunder Ram | 2·2 | its charge goes off on a late block: only a perfect block is safe | Thunder Charge: gallops through and past him (Stun) |
| Ember Whelp | 2·3 | hits hard (Kindle helps) | Ember Fall: climbs, heats white, slams down, fire bursts out |

The three tricks that last show as icons over the monster, with hover notes and glossary entries: In the mist, Out of
reach, Hot shell.

### The new moves (plan 17)
Each is learned at a level and chosen at the Gate like the others. Every one keeps its fighter's way of pressing.

| Fighter | Move (level) | The press |
|---|---|---|
| Hero | Blazing Rush (10) | three presses: two cuts through it, then the flick that bursts the burning X |
| | Phoenix Spiral (12) | three presses, each sooner, then hold in the air and let go as he slams |
| | Sunbreaker (15) | hold while the fire climbs, let go as it flares, press as the wall reaches them; hits every enemy |
| Mage | Hailbloom (8) | Q W E R, each a little sooner; every key clean freezes them |
| | Riptide (10) | A S A S rocking, then D; pushes its turn back |
| | Chain Spark (12) | a key over each enemy as the spark reaches it |
| Duelist | Arabesque (12) | a sweep that slows at the edge and rushes back; all clean gives him Haste |
| | Flèche (14) | one Q in a very narrow zone; clean 2 Marks and its turn pushed back, gold 3 |
| | Death Spiral (16) | a ring of six keys round the enemy, a needle sweeping it; spends every Mark |
| Archer | Ricochet (7) | a hold, then a press as the arrow reaches each next enemy (with one, it bounces off the floor) |
| | Hawk Dive (9) | backflip; hold while she hangs, let go at the top |
| | Quickdraw (11) | five holds, each shorter; the last shot loosed mid-spin |
| Healer | Lullaby (9) | three slow notes answered; all clean puts every enemy to sleep |
| | Sanctuary (3 Resonance, 11) | four notes answered backwards, last note first; Regen and Protect on everyone |
| | Lantern Comet (13) | three quick notes, the last answer held until the light peaks; clean Blinds |

The auto-battle knows all fifteen.

### Pictures
- Monsters: `docs/look/foes/` (a still and one sheet per move each; a GIF of each big move).
- Moves: `docs/look/moves/<fighter>-<move>.png` and `.gif`.

### Checklist
1. The monsters' looks, one at a time. The White Stag is look A (the pale one) from the three options.
2. The Mire Stalker: from a distance it reads as a thin dark stick figure. Keep, or give it more body?
3. Does Rockjaw's burst read? It comes up head first (the stone plate hides its jaws).
4. The White Stag's Mist Walk hides the hero for about a second around the crash. Thinner?
5. Is the Thunder Ram's rule (only a perfect block is safe from its charge) clear in play?
6. Each new move: does it look good, and does the press feel like that fighter's?
7. Death Spiral: the six small numbers stack on the enemy before the big one lands. Is that too busy?
8. Blazing Rush's last flick goes out to the side, not down. Fine?
9. Sunbreaker's wall of fire is a low sheet along the floor, not a tall wall. Taller?
10. Quickdraw was a tie with Heartseeker in damage; I made its last arrow stronger (1.2) so the newer move edges ahead.

### Known rough spots
- Both the Shellback and the Rockjaw turn home fast with an odd end-on middle frame; the jackal's is a thin sliver too.
- The jackal dithers into a checker pattern when half faded into its ash.
- A broken Lantern Moth only sags a little; it doesn't fall to the floor.
- The Ember Whelp hangs a bit behind the hero before Ember Fall, and floats a moment with its wings folded.
- The hold-release flash (the hero's moves, shared with Heartfire) is very bright for about 0.1 s.
- The archer's upside-down draw in Hawk Dive is small at play size.
- The healer's Lullaby bells linger near the SLEEP words; REGEN crosses a dome ring for a moment.
- Riptide: the open book she rides reads as a small white box. With every key missed she still rides a small wave.
- Hailbloom's hail chunks are small at normal zoom; the flowers stay where a flier stood as it bobs away.
- Several quick hits stack their numbers upward (Chain Spark, Death Spiral), and neighbouring enemies' numbers can
  overlap. That's the game's shared number placement, not one move.
- The auto-battle rarely chooses Sunbreaker or Death Spiral (it prefers cheaper moves).

### How it was checked
- Each helper filmed every move frame by frame and fixed what they found. I looked at the sheets of several.
- `node tools/check.js` passes (132 moves, auto-battle wins every test fight).
- Bot fights against every new monster alone and in each act's groups (with that act's party, auto-battle): all
  won, no errors. The game page loads with every monster and move, no console errors.


<a id="v0.52.4"></a>
## v0.52.4

## v0.52.4 · KINDLED goes a level further (2026-12-06)

You said: "yeah thats a better, go a level further if possible"

### What changed
The word now has a beginning, a middle and an end:
1. **It shows up as a coal:** dark letters in the fighter's colour.
2. **It catches:** a white-hot edge runs through the letters in that fighter's way: left to right for the hero, from
   the middle out for the mage, from the bottom up for the archer, and in a flash for the duelist. The healer's word
   brightens gently and stays gold.
3. **It flares:** as it catches, the flames leap to about twice their height, then settle.
4. **It glows:** the fire lights the air around the word in its colour, flickering. The glow is strongest while it
   flares.
5. **It burns away:** at the end, a white-hot line eats down through the letters from the top, and they go up in flame.
   It used to flicker out.

### Pictures
- `docs/look/kindle/kindled-stages.png`: each fighter in a row (hero, mage, archer, duelist, healer), from the coal
  on the left to burning away on the right.
- `docs/look/kindle/word-hero.gif`, `word-mage.gif`, `word-healer.gif`: the whole thing moving.

### Checklist
1. Is the flare too big or too small?
2. Does the burn-away read as the word burning up?

### How it was checked
- Filmed all five from start to end and checked each up close.
- Fixed along the way: the healer's word turned nearly white while it caught, so her edge is softer and her gold stays.
- `node tools/check.js` passes.


<a id="v0.52.3"></a>
## v0.52.3

## v0.52.3 · KINDLED written in fire, with no border (2026-12-06)

You said: "i want the words to be less bordered and more in line with the effect? like write the word with the effect"

### What changed
- **The dark edge and the shadow are gone.** The word is drawn only in the fire's own colours.
- **The letters are the hottest part of the fire.** Around each letter there's a thin rim of the fire's red that
  flickers and changes shape, where the dark border used to be.
- **The letters' edges flicker cooler now and then,** so each letter looks like it's burning, not cut out.
- The fire between the letters stays below the letters' heat, so they still read as the brightest strokes.
- Everything else is the same as v0.52.2: each fighter's colour, flames, how the heat moves, and how it catches.

### Pictures
- `docs/look/kindle/kindled-words.png`: all five, from top to bottom: hero, mage, archer, duelist, healer.
- `docs/look/kindle/word-hero.gif`, `word-mage.gif`, `word-duelist.gif`: the word catching and burning.

### Checklist
1. Is this "written with the effect"?
2. Is each word still easy to read during a fight?

### How it was checked
- Filmed all five and checked each up close, frame by frame. `node tools/check.js` passes.


<a id="v0.52.2"></a>
## v0.52.2

## v0.52.2 · KINDLED's letters are the fire (2026-12-06)

You said: "no like make the letters themselves have the effect, not like words with a separate effect"

### What changed
- **No lettering with fire behind it any more.** Each letter of KINDLED is now a shape made of fire:
  - white-hot at the foot of each stroke and cooler toward the top;
  - the heat flickers and crawls through it;
  - flames grow straight up out of the letters' top edges, as one body with them.
- **It lights up.** It shows up as a dark coal in the fighter's colour, then catches fire.
- **Readable on pale walls:** a thin dark edge around each letter, and the fire between the letters stays low and dark.
- **Bigger:** the word is a size larger than before.
- **Still different for each fighter:**

| Who | Letters | Fire | The heat inside | Catches |
|---|---|---|---|---|
| Hero | heavy, leaning | ember, blown back | crawls up fast | left to right, like a fuse |
| Mage | round, upright | rose, soft low flames, the word bobs | a slow soft shimmer | from the middle out |
| Archer | plain, upright | green, tall straight flames | upright streaks | from the bottom up |
| Duelist | thin, leaning hard, a burning blade line under it | violet, streaming sideways | races along the word | slides in, catches in a flash |
| Healer | soft | lantern gold, calm like a candle | a slow steady glow | brightens slowly |

### Pictures
- `docs/look/kindle/kindled-words.png`: all five, from top to bottom: hero, mage, archer, duelist, healer.
- `docs/look/kindle/word-hero.gif`, `word-mage.gif`, `word-duelist.gif`: the word catching and burning.

### Checklist
1. Is this the fire letters you meant?
2. Is each one readable at a glance?
3. Should the flames off the top be taller or shorter?

### How it was checked
- Filmed all five and checked each up close, frame by frame.
- Fixed along the way: the hero's flames first filled the gaps inside and between his letters, so the word was hard
  to read.
- `node tools/check.js` passes.


<a id="v0.52.1"></a>
## v0.52.1

## v0.52.1 · KINDLED on fire, in each fighter's own hand (2026-12-06)

You said: "maybe change the font to kindled, make it more fire-y? and different for each character"

### What changed
The word KINDLED now burns. The fire rises off the letters as one body, wispy at the top, like the hero's
slash fire, and it sits behind the letters so the word stays readable. Each fighter's word is different in four ways:
its lettering, its fire colour, how the fire moves, and how the fire catches.

| Who | Lettering | Fire | How it catches |
|---|---|---|---|
| Hero | heavy and leaning, like his damage numbers | ember red and gold, tall, blown back | left to right, like a lit fuse |
| Mage | round and upright, white to rose | rose, soft low tongues; the word bobs a little | from the middle out |
| Archer | plain and upright, pale to moss green | green, tall thin straight flames | from the bottom up |
| Duelist | thin and leaning hard, white to violet, with a blade line under it | violet, streaming sideways as if he were moving | slides in from behind him and catches in a flash |
| Healer | soft, white to lantern gold | gold, calm and even like a candle | brightens slowly |

Smaller fixes:
- The word stays up a little shorter, so it's gone before the first hit lands.
- Auto-battle now waits out the Kindle moment, like the menu does. Before this, its move started over the word.
- The duelist's line sits a little lower, so it doesn't touch his blade line.

### Pictures
- `docs/look/kindle/kindled-words.png`: all five, from top to bottom: hero, mage, archer, duelist, healer.
- `docs/look/kindle/word-mage.gif`, `word-duelist.gif`: the word catching and burning.

### Checklist
1. Is it fire-y enough? Should the fire be taller?
2. Does each word feel like its fighter?
3. Are the mage's and healer's softer fires right for them, or too quiet next to the hero's?

### How it was checked
- Filmed all five kindling (`tools/film.html?...&kin=mage` and so on) and checked each up close, frame by frame.
- Fixed along the way: the mage's word first came out in the hero's ember colours, because the game didn't pass
  along whose word it was.
- `node tools/check.js` passes.


<a id="v0.52.0"></a>
## v0.52.0

## v0.52.0 · Kindle, the powered-up state (2026-12-06)

You said: "a powered up state could be cool! yeah i wanna do that, but maybe unlock it at a hard boss battle? for area
2 act 1? or act 2? like its scripted that the hero team loses or something"

The full design is in `docs/plan/done/15-limits.md`. "Kindle" is a working name, so rename it whenever you like.

### Where it unlocks: area 2, act 2, the hunter's nest
- Act 1's boss is the rival's second duel, and plan 12 wants that fight even. The mother Duskwing at her nest is the
  hard fight with a history, so the loss goes there.
- Stage 1 is built to be lost. The party falls, the screen goes still, the ember in the sword speaks, and all five get
  up kindled at half health. Stage 2 is the same fight, and it can be won.
- That fight gets built with area 2. **Until then Kindle is switched off in play.** It's all in the game, but it stays
  hidden until `Bank.story.kindle` is set.

### What changed

#### The gauge
- Each fighter has a thin gauge under their health in the party panel, drawn in their own colour.
- **What fills it:**
  - taking damage: losing a full health bar's worth fills about 120, so a hard fight fills it about once;
  - a perfect guard: +6;
  - an ally falling: +25 for everyone still standing.
- When it's full it pulses. At the start of that fighter's next turn they kindle by themselves, with no command.
- Kindled lasts three of their turns. The gauge drains a third each turn.
- Every fight starts with the gauge empty.

#### What each fighter's Kindle does
| Who | Kindled | Line |
|---|---|---|
| Hero | +30% damage, and a clean press sets the target burning | "Not yet." |
| Mage | Spells cost no Focus and hit 25% harder | "Okay. Okay! My turn." |
| Archer | Every arrow goes through: each other enemy takes half | "Now I'm awake." |
| Duelist | Every cut in time leaves one more Mark | "Ah. There it is." |
| Healer | Every mend reaches the whole party | "Everyone, behind me." |

#### The look
- When a fighter kindles, the camera zooms in on them. Rings and sparks go off in their colour, KINDLED appears over
  them, and their line shows under it. The menu waits until the moment is over.
- While kindled they have a glow in their colour, motes rising off them, and a slightly brighter sprite.

### Pictures
- `docs/look/kindle/kindled.png`: the hero the moment he kindles.
- `docs/look/kindle/gauge.png`: the gauges in the party panel.
- `docs/look/kindle/hero-kindle.gif`, `archer-kindle.gif`: each one kindling and then fighting kindled. These are
  large files, about 10 MB each.

### Checklist
1. Is act 2's nest the right place for the scripted loss?
2. Does each fighter's Kindle feel like them? Is one too weak or too strong?
3. Is the zoom and flare big enough, or too much for something that can happen every hard fight?
4. Are the lines right for each voice?
5. Do you want a different name than "Kindle"?

### How it was checked
- Headless, with the auto-battle: easy fights almost never fill a gauge, and hard ones (two Shell Beasts) often do.
- Each effect tested on its own: the hero hit harder and set burning; the mage's spell cost no Focus and hit harder;
  the archer's arrow hit the other enemies too; the duelist's Marks went from 1 to 2 in one cut; the healer's mend
  healed both party members.
- Filmed in the test page (`tools/film.html?...&kin=hero`) and checked in the real game with saves off.
- Fixed along the way: a white flash hid the hero (it's a soft light in his colour now); the menu opened over the
  moment; the line ran into the body and then into KINDLED; the gauge was too thin to see (it's 2 px now); and the
  archer's line broke the code.
- `node tools/check.js` passes, and the auto-battle still wins its test fights.


<a id="v0.51.0"></a>
## v0.51.0

## v0.51.0 · Act 2 with placeholders (2026-12-06)

You said: "i can get those pics later but for now keep building and remind me later, build what can be built with
placeholders for now".

This is the story plan's step 5, act 2: "the rival's first duel, the duelist joining, the white stag, the frozen
bearer. Then the hunter." All of it plays now. The new foes borrow bodies that already exist, in new colours, and are
named "(stand-in)". The scenes use stand-in panels until you make the pictures. **What I'm waiting on is listed in
`docs/look/art-wanted.md`.**

### Act 2, in order

1. **The duelist joins (row 2).** A short scene first: he's spinning between three Duskwings and tells you not to
   mind him. The mage asks if he's got it. The hero says no. Help him and he walks with you ("I'm good company. Ask
   anyone.").
2. **The rival (row 3), once ever.** He stops you on the road, calls the hero "Matchstick", and wants a duel.
   - **The hero fights alone.** No party, no swap.
   - **Losing doesn't end the run.** He laughs, leaves a Potion in the pouch, and you get up with a third of your
     health.
   - **Beating his health down counts as lasting.** He calls it off, claims the point anyway, and gives you a
     prize: a boon to pick, and gold.
   - Either way he names the hero his rival. Nobody asked him to. The score is kept (`Bank.story.rivalScore`).
3. **The white stag** is act 2's elite. Its Evasion is huge (55%), so most cuts miss until the duelist's Marks wear it
   down.
4. **The frozen bearer** is act 2's boss:
   - plates the mage has to break;
   - Evasion the duelist wears down;
   - its "Cold ember" blow leaves Weak on whoever takes it in full.
   - It's weak to fire.
5. **After the bearer, once ever:** the lantern man from act 1 is kneeling on the ice, wrapping the cold sword. "When
   a bearer doesn't come home, sometimes the ember goes out." He takes it to the Abbey "to look after". The duelist
   asks "Safe where?"
6. **The hunter** can drop into one fight a run, from act 2 on. It's a storm-coloured Duskwing, bigger in every
   number. She never comes on your first visit to an act.

### The placeholders

- **The rival:** the hero's own body facing the other way, washed gold. He uses the hero's cuts as his attacks, a
  beat slower, with names he shouts ("Three-Star Cut!", "Sunflash!").
- **The white stag:** a Tusker, all white.
- **The frozen bearer:** the stone golem in ice blue.
- **The hunter:** a Duskwing in storm violet.

Each needs a body of its own drawn in code. I'd draw them and show you first, as with every monster.

### Choices I made that you haven't seen

- **The rival's nickname for the hero is "Matchstick".** It's a stand-in like every name. He's after the duelist
  joins, so all three are there.
- **"Lasting" means getting his health to zero.** The plan said "holding out to the end wins a prize". With no turn
  limit in the fights yet, that's the closest fit.
- **The hunter's chance is 1 in 4** per fight, at most once a run.
- **She doesn't get her first meeting at the shrine yet** (plan: she's the mother of the shrine's Duskwings and
  flies off with a cut over one eye). That waits for her real body.

### Art I'm waiting on

Listed in `docs/look/art-wanted.md`:
- **Nine pictures:** the stranger's three and the ember picture from v0.50.0, plus five new ones for this act.
- **Two talk sheets:** the stranger and the rival.

Prompts for the new ones are at the end of `docs/look/cutscenes/prompts.txt` and in `docs/look/portrait-prompts.md`
section 11.

### Check

- [ ] Does act 2 flow well: duelist, rival, stag, bearer?
- [ ] Is the duel fair? He hits hard on purpose, but you should be able to last with good guards.
- [ ] Does the rival sound loud and generous, not mean?
- [ ] Is the bearer scene right: kind on the surface, with something under it?
- [ ] OK to draw the rival, stag, bearer and hunter next, for your approval?


<a id="v0.50.0"></a>
## v0.50.0

## v0.50.0 · No more picking, and the kind stranger (2026-12-06)

You said: "if you need more art please ask so it can better fit scenes · picking isnt needed with the swap function
i think".

### No more picking at the Gate

- The Gate's **Party** row is gone. Everyone who has joined comes along.
- The first two, in the order they joined, start on the stage. The rest wait on the bench, and the swap brings them
  in during a fight.
- Outfitting and Arts at the Gate go through everyone, not just two.
- In area 1 the rule from v0.49.0 still holds: nobody comes before they join in their act.

### Step 4: the kind stranger

The story plan's next step: "After it, a kind stranger thanks them and helps them. He is the villain."

- **Right after the Shell Beast falls,** once ever, a tall man with a lantern comes down the steps of the Drowned
  Court.
- He thanks them: the beast has kept pilgrims off the road since spring. He's from the Abbey higher up. "You would
  both be welcome."
- He sees the mage has been holding her arm, and fixes it.
- He gives them a **Rising Ash** ("ash from our lamps") for the pouch. It shows on the reward screen.
- He warns them about the fog. It's true, like everything he says.
- When he's gone, the mage realises she asked three questions and never asked his name.
- In act 2, the mage can bring it up at Talk: "He was right. I hate that."
- **He uses stand-in pictures for now:** dark panels that say what each picture should show. He has no talk face
  yet, just the name THE STRANGER.

### Art I'd like from you

You said to ask, so here is what would make these scenes fit. The prompts are written the same way as your
earlier pictures.

1. **The stranger's three pictures:** `stranger-steps`, `stranger-help`, `stranger-gone`. Prompts are at the end of
   `docs/look/cutscenes/prompts.txt`. Save them in `docs/look/cutscenes/` and run `python tools/mkcutscenes.py`.
   They replace the stand-ins on their own.
2. **His talk sheet:** twelve faces in one 4 x 3 image. The prompt is in `docs/look/portrait-prompts.md`, section
   10. Save it as `docs/look/portraits/stranger-talk.webp`, then I'll hook it up.
3. **A picture for the ember's voice:** `ember-carry`, the blade glowing alone in the dark beside his open hand.
   Same prompts file. Until then, the ember speaks over your opening picture of the blade.

The camp scenes don't need pictures, because the camp is drawn in the game.

### Choices I made that you haven't seen

- **His look:** a gentle man in his fifties, grey robes, a paper lantern on a pole, a little bell at his wrist. The
  lantern and bell tie him to the healer's lantern and bells, as plan 12 suggests.
- **His gift is a Rising Ash,** the item that stands a fallen ally back up. That fits a man who keeps embers.
- **He only comes once,** the first time the Shell Beast falls.

### Check

- [ ] Is it fine that everyone comes along now, with two on the stage?
- [ ] Does the stranger sound kind and polite, with nothing to hint he's the villain yet?
- [ ] Is the gift right?
- [ ] Do the art prompts describe him the way you picture him?


<a id="v0.49.0"></a>
## v0.49.0

## v0.49.0 · The camp finished, and the ember's voice (2026-12-06)

You said: "continue building from the plan · yeah its act based not area based for restarting · camp between acts
yeah good · the others shouldnt even be at camp until they join · lets finish camp and go to next step planned".

(v0.48.0 went to the other session's work at the same time, so this is v0.49.0.)

### Nobody comes before they join

- Before, a new run brought everyone you had ever met. The duelist could walk act 1 before he joins in act 2.
- Now a run brings only those who join before the act it starts in. Starting in act 1: just the mage (if you've
  met her). Starting in act 2: the mage. Starting in act 3: the mage and the duelist.
- The others join again in their act. The first time it's the meeting from v0.47.0. After that it's a short "again"
  stop: the fencer is waiting where the fog starts, and the archer and the singer are at the mine door.
- So the camp only seats people who have joined in this run.
- Once the area is cleared, everyone can come from the start again, picked at the Gate as before.
- A fall restarts at the furthest act reached, as you said.

### The camp between acts, finished

The plan says each camp has "a short set scene for the story, and each member has one remark about what just
happened".

- **A scene the first time each camp comes.** It plays over the fire, one box at a time, before the menu. It plays
  once, ever. Space goes on, Escape skips.
  - **After act 1** (hero and mage): the shell growing back, whether he just made a joke, and the fog past the Court.
  - **After act 2** (the duelist's first night at their fire): the soup warning, credit for the hero's cut, and the
    first of the mask answers ("Sure. Let's say the nose.").
- **Talk gives everyone a remark.** Everyone who has joined says one thing, in the order they joined. The hero
  answers last. That's the same at every rest.
  - New remarks for the duelist, the archer and the healer, each in their own voice from plan 14.
  - What they say still depends on the run: who's hurt, what you fought, gold, falls.
- **Whoever talks lifts their head.**

### Step 3: the ember's voice

The story plan's next step. "A voice from the sword as it carries him home."

- **When he falls,** the opening's picture of the blade comes up, dark, and the ember says one line. Its words
  are warm and centred with no name and no box.
- **When a run starts,** once it has spoken, it says one line before the map.
- **It wakes a little each time** it carries him home, and once for each clear:
  - At first, one word. The very first is "Up." He answers once, "...Who's there?", and never again.
  - After 3: corrections, like an old habit. The first is "Elbow. Your elbow's out." He says "..." and that's all.
    He knows the voice now. He just goes quiet.
  - After 6: it knows things and doesn't know why. "You always drop your left. ...How do I know that?"
  - After 10: it teases like family, and counts his falls.
  - The last stage ("You got tall.") waits for the twist in area 3.
- Each line comes once before any comes again. It starts at the beginning for every save, including yours.

### Fixed along the way

- **The save turned some numbers into "true".** That would have lost which act you'd reached, and the ember's
  count. They now save as they are.
- The end screen said "The Shell Beast is down." when the area was cleared. It now says the area is cleared.
- The end screen shows the run's own party, not whoever is picked at the Gate.

### Choices I made that you haven't seen

- **The "again" stops** when someone rejoins after a restart, instead of the first meeting playing again.
- **The ember speaks over your picture of the blade,** darkened. A picture of its own could come later.
- **When it wakes:** 1, 3, 6 and 10 times home. Faster or slower is one line in `js/ember.js`.
- **No scene after act 3:** clearing the area ends the run, so the camp scenes are after acts 1 and 2.

### Check

- [ ] Do the two camp scenes sound like them? Any line that's off?
- [ ] Do the duelist, archer and healer remarks sound like them?
- [ ] Is the ember's voice the right size and colour on screen?
- [ ] Does it wake at the right speed?
- [ ] Do the "again" stops work for you, or should a member who joined once stay for good?


<a id="v0.48.0"></a>
## v0.48.0

## v0.48.0 · Item and Swap for everyone, and the pouch (2026-12-06)

You said: "each char should have attack, skills, item, swap commands! i'm wondering if we should have a limit break too"

(The story session was building at the same time and took v0.49.0, so the game's corner says v0.49.0. Both builds
are in it.)

### What changed

#### The same commands for everyone
- Every fighter's list now starts **Attack, Skills, Item, Swap**. The archer's **Lore** sits under Skills. After
  those come the ultimate, Brace and Analyze (and Auto once it's unlocked).
- **Swap is always there.** It's greyed out while no one is on the bench, and the line at the bottom says why.

#### Items (the pouch)
Fights had no items before, so this adds a small pouch of four:

| Item | What it does |
|---|---|
| Potion | Heals 35% of max HP |
| Focus Draught | Gives 3 Focus |
| Clearwater | Clears poison, blind, sleep and other bad statuses |
| Rising Ash | Brings a fallen ally back with 30% of max HP |

- **Using one:** pick Item, then the bottle, then who it's for. It starts on whoever is hurt most, and Rising Ash
  only aims at the fallen. The slab at the top right says what it will do ("heals 147", "back up with 126 HP").
- **No press, and quick:** it lands by itself and pushes the user's next turn back less than most moves.
- **The throw:** each fighter swings their free hand back and throws the bottle up and forward. The hero throws with
  his near hand (the sword hand) so the throw can be seen. The bottle turns over as it arcs, then bursts on the
  target in its own colour (rose, gold, blue, ember) with a ring, motes and the number.
- **The list:** each row has a small bottle icon in its colour and how many are left. A bottle that can't help anyone
  right now is greyed out, and the bottom line says why ("No one has fallen", "None left. Fights drop more").
- **Getting more:**
  - You start with 3 Potions and one each of the others.
  - After a run's fight: a normal fight has a 35% chance of one, an elite gives one plus a 35% chance of another, a
    boss gives two. Potions come most.
  - What dropped is named next to the gold on the reward screen.
  - At most 5 of each. The pouch stays between runs.
  - Practice fights use the pouch but don't refill it.
- **Auto-battle** uses them sparingly: Rising Ash on the fallen, a Potion on someone under 30%, Clearwater on someone
  with bad statuses, and a Focus Draught only when that fighter has none.

### Pictures
- `docs/look/items/item-menu.png`: the Item list.
- `docs/look/items/aim-potion.png`: aiming a Potion at the archer.
- `docs/look/items/potion.gif`, `draught.gif`, `clear.gif`, `ash.gif`: the hero throwing each one to the archer. (The
  filming tool can't lay her down first, so in `ash.gif` she's standing. In the game, Rising Ash only goes to the
  fallen.)

### Checklist
1. Is the command order right (Attack, Skills, Item, Swap, then the ultimate, Brace, Analyze)?
2. Are the four items right, and is 35% / 3 Focus / 30% the right size?
3. Is the drop rate right? Should there be a way to buy them in town too?
4. Does the throw read on everyone?

### How it was checked
- Headless: each item on a hurt, poisoned archer: Potion 100 → 247 HP, Focus Draught 0 → 3, Clearwater cleared
  the poison, Rising Ash brought her back at 126 HP. Rising Ash on someone standing is refused.
- In the real game page with saves off: the command list, the Item list with greyed rows, aiming a Potion ("heals
  147"), the throw landing (+147 over her, HP 120 → 267), and Rising Ash aimed at a fallen archer.
- Fixed along the way: the hero's sword trail tried to draw for the throw (an error), the bottom line said "Press as
  each blow lands" during a throw, and the hero's first throw used his far hand, which stayed hidden behind him.
- `node tools/check.js` passes, and the auto-battle still wins its test fights.


<a id="v0.47.0"></a>
## v0.47.0

## v0.47.0 · Area 1 in three acts, and a better walk (2026-12-06)

You said: "thats good just make the walk more natural - i wanna start on the plan building we made after".

### The walk

- In the camp scenes the hero used his running legs at walking speed, so he looked like he was jogging on the spot.
- Now he takes real steps. One foot stays planted while the other swings through, and his body bobs a little.
- He carries the pot in front of him with both hands. It sways a bit as he walks.
- He speeds up and slows down instead of starting and stopping at full speed.
- His paths curve round the fire instead of turning at sharp corners.
- Both films are made again: `docs/look/campscene/first-campfire.mp4` and `first-night.mp4`.

### Area 1 is three acts now

This is step 1 of the story plan's build order (plan 12, section 12).

- **Act 1, the Road.** The same as before: Cliff Road, the shrine where the mage joins, the Shell Beast.
- **Act 2, Mistpine Hollow.** The duelist joins on the second stop. The boss is at the Frozen Mere.
- **Act 3, Hollowdeep.** The archer and the healer join together on the second stop. The boss is at the Lantern
  Abbey.
- **Beating an act's boss** gives "ACT 1 CLEARED" (or 2) and its reward. Then you go to camp. Then the next act's
  map starts.
- **Beating act 3's boss** clears the area and ends the run, like beating the Shell Beast did before.
- The map's banner says which act you're in, and so does the fight's top bar.

### The camp between acts

- It's a rest stop with two choices: **Sleep** (everyone heals in full) and **Talk**.
- Everyone in the party sits at the fire now: the duelist, the archer and the healer have places too.
- The first-night scene still plays the first time you rest with the mage.

### Stand-ins (until their monsters are drawn)

- Acts 2 and 3 have no monsters of their own yet. Drawing each act's enemies, elite and boss comes later (plan steps
  5 and 6), and you approve each one first.
- Until then, their fights use Duskwings, Tuskers and the golem in bigger groups.
- Their bosses are groups too, named "Act 2 boss (stand-in)" and "Act 3 boss (stand-in)".
- The meetings are short stand-in events:
  - **A Fencer in the Mist:** help the duelist fight, or shout a warning.
  - **Two at the Mine Door:** charge in beside the archer and the healer, or hold the path behind them.
  - The real scenes (the rival's duel, the mine, the Abbey) come with steps 5 and 6.

### Choices I made that you haven't seen

- **A fall restarts at the furthest act you reached,** not at act 1. With acts this long, starting over every time
  felt harsh. Once the area is cleared, runs start at act 1 again. One switch turns this off (`ACT_CHECKPOINT` in
  `js/acts.js`).
- **The duelist, archer and healer open in the roster** once you've met them in a run, not only after clearing the
  area.
- **The camp between acts has no Train,** only Sleep and Talk. It should feel like a night off.
- **Talk at the camp is still the mage and the hero only.** The others sit there but have nothing to say yet. Their
  lines and bond talks start in area 2, as you said.

### Check

- [ ] Does the walk look natural now? Watch the hero carry the pot in both films.
- [ ] Is restarting at the furthest act right, or should a fall go back to act 1?
- [ ] Does the camp between acts feel like a break? Should it have a scene?
- [ ] Are acts 2 and 3 too long or too short with the stand-in fights?
- [ ] Do the two meeting events read well enough to hold until the real scenes?


<a id="v0.46.0"></a>
## v0.46.0

## v0.46.0 · The archer's Lore menu, and a look of its own for each lore move (2026-12-06)

You said: "Make sure the archer has a special menu for learned moves! The animations don't have to be super different
but different enough"

### What changed

#### Her own Lore menu
- **Lore is always on her command list**, with how many she knows ("2 / 4") in green, so it can be found before she
  has learned anything.
- **The Lore menu looks different from Skills:**
  - a green edge in place of the ember one;
  - a tab beside it with the eye of her Study, LORE, and "2 of 4 learned".
- **Every lore there is gets a row**, learned or not:
  - **A learned move** shows its name, the monster she took it from (TUSKER, DUSKWING, GOLEM, SHELL BEAST) in green,
    and its press. The line at the bottom starts "From the Tusker." and then says what it does.
  - **A move not learned yet** shows "? ? ?" and the eye. The bottom line says how to get it: "Study a Duskwing,
    then watch what it does", or "From a monster not met yet" if you haven't met that monster.

#### Each lore move has its own stance and its own effect
Each is still a bow shot, but you can tell them apart at a glance:
- **Gore Shot (Tusker):** she drops into a low charging crouch, then lunges into the shot. Dust kicks up behind her,
  the arrow tears out the back of every enemy, and the screen shakes.
- **Wingbeat (Duskwing):** she hops and aims high. On the loose she flings her arms out like wings. Green motes, a
  burst of wind at her bow, and a gust that shoves every enemy.
- **Stoneskin (Golem):** a wide, planted stance with the bow aimed down. She shoots an arrow into the ground at her
  ally's feet, and rings of stone climb up around them.
- **Shell Ward (Shell Beast):** she points the bow straight up and shoots. Arrows fall on each hero, and a blue shell
  closes over each one.

### Pictures
- `docs/look/lore/lore-menu.png`: the Lore menu in the real game, 2 of 4 learned, Gore Shot picked.
- `docs/look/lore/goreShot.gif`, `wingbeat.gif`, `stoneskin.gif`, `shellWard.gif`: each move from start to finish.

### Checklist
1. Does the Lore menu feel like hers, set apart from Skills? Is the green right?
2. Is it useful to see the locked "? ? ?" rows and how to get them, or would you rather only see what she knows?
3. Are the four moves different enough? Is one too close to her normal shots?

### How it was checked
- Each new pose on a pose sheet, zoomed in. Fixed: Gore Shot's and Stoneskin's bows went into the floor (her hands
  are higher now).
- Filmed each move frame by frame.
- The real game page, with saves off: the Lore menu with 2 of 4 learned, a learned row, a locked row for a monster
  met and one not met. Fixed: the monster names ran into the press labels (they sit after the move name now), the tab
  cut off its count, and the Golem showed as "SPARRING GOLEM" (each lore now has a short monster name).
- `node tools/check.js` passes, and the auto-battle still wins every test fight.


<a id="v0.45.0"></a>
## v0.45.0

## v0.45.0 · Talk at the campfire (2026-12-06)

You said "keep building" after the animated campfire. Area 2, where that scene belongs, isn't built yet. So this
does the next step of the story plan's build order instead (plan 12, section 12, step 2): "camp scenes and remarks
for act 1, to prove the voices in the game." Bonds still wait for area 2.

### What's new

- **The first night.** The first time you rest with the mage at the fire, a short scene plays before the REST menu.
  It's animated like the first campfire, about a minute long.
  - She has named one of the Duskwings Pip. The one that bit her doesn't get a name.
  - She asks how long he has been climbing. He counts: "Since this morning." on your first run, "Third time up." on
    your third, and so on.
  - He tastes his soup, likes it, gets up and brings it round the front of the fire to her. He pours it into her
    cup.
  - She is a terrible liar about it. He goes back, sits down and starts stirring again.
  - She writes in her book: "Note. Do not let him cook." He heard that.
  - This is where the soup joke starts. It pays off at area 2's first campfire ("Give me the spoon").
  - **Space** goes to the next line. **Escape** skips the scene. It plays once, ever.
- **Talk at every rest.** When the mage is at the fire, REST has a third choice: **Talk**. She says one thing, he
  answers with one thing, and you're back at the menu. It's free, and Talk goes away once used.
  - What they say comes from the run so far: someone badly hurt, tuskers or Duskwings or the stone golem beaten,
    lots of gold, lots of boons, earlier falls. If nothing fits, she wonders about the wound and he says
    "Sleep. Then up."
  - Nobody says the same thing twice in one run.
  - Whoever is talking looks up: she lifts her head from her book, he looks across at her.
- **No mouths** (from the campfire pass, game-wide): the duelist, the archer and the healer have no mouth pixel now.

### Files

- `js/campnight.js`: the first-night scene, built on the campfire scene's code (`js/campscene.js`).
- `js/camptalk.js`: plays the scene at the rest, and the Talk remarks (`CAMP_REMARKS`, easy to add to).
- Small hooks in `js/run.js` (the rest stop, its menu, keys), `js/main.js` (drawing, Escape) and `js/camp.js`
  (the speaker looks up).
- Film: `docs/look/campscene/first-night.mp4`. Live: `tools/campscene.html?scene=night`.

### Choices I made that you haven't seen

- **Where it plays:** the first rest with her. On the first run's map that's the rest right after the shrine.
- **The lines** (stand-in names HIM and THE GIRL). The voices follow plan 14: his lines four words or fewer, hers
  longer, with questions, "Okay, so" now and then.
- **Talk order:** she speaks first, he answers. With only the two of them, Talk only shows when she's there.
- **It doesn't stop the rest.** Talk costs nothing and you can still heal or train after.

### What it can't do yet

- **No sound** in the scene.
- **The rest camp only seats the hero and the mage.** The duelist, archer and healer don't sit at a rest yet, so they
  have no remarks. They join in acts 2 and 3, which aren't built.
- **No scenes between acts,** because acts aren't built yet (plan 12, step 1).

### Check

- [ ] Does the first night feel like them? Is the soup bit funny?
- [ ] Is a minute too long for a scene in a run? (Space speeds through it.)
- [ ] Are the Talk remarks the right length, and do they sound like each of them?
- [ ] Should Talk stay once per rest, or always be there?
- [ ] Any remark that sounds wrong? Say which.


<a id="v0.44.0"></a>
## v0.44.0

## v0.44.0 · The archer studies monsters (2026-12-06)

You said: "continue building the plan". Plan 13's next step was step 4: the archer's Study and lore (section 3c,
from your answer "I want the archer to be like Kimahri from FFX/blue mage maybe and she studies the creatures to
learn moves from them").

### What changed

#### Study (her new skill, 1 Focus)
- She watches one enemy down the arrow, then lets fly. It's a hold-and-release like her other shots.
- **A clean release studies that enemy for the rest of the fight.** An eye icon in her green shows on it (hover
  it, or use Analyze; it's in the glossary as "Studied").
- A good or missed release is just a weak arrow, and studies nothing.
- She has it from the start, so she now carries five skills.

#### Lore: moves she learns by watching
- Every monster has one move she can learn. She learns it if a **studied** enemy **uses its lore move while she is
  standing in the fight**. If she's on the bench or down, she doesn't see it.
- She keeps it only if the fight is won. Then, under VICTORY, it shows as **LORE: (name)**, with a line from her.
- Each one is her own version, done with her bow:

  | Monster | She has to see | She learns | What it does |
  |---|---|---|---|
  | Tusker | Gore | **Gore Shot** (3 Focus) | Down on one knee, one heavy arrow through every enemy |
  | Duskwing | Rake | **Wingbeat** (2 Focus) | A wind shot at all of them. In time, their turns are pushed back |
  | Sparring Golem (elite) | Haymaker | **Stoneskin** (2 Focus) | An arrow planted at an ally's feet. In time, Protect on them |
  | Shell Beast (boss) | Plate up | **Shell Ward** (3 Focus) | An arrow at the sky that comes down as a ward over the whole party |

  - The Shell Beast's lore can only be learned in its fight, so it's worth planning for.
  - Her lines: "Huh. That's how it does that." · "All that flapping. Fine. I get it." · "It doesn't dodge. It
    doesn't need to." · "Close up and wait. I can do that."
- **A Lore row in her fight menu**, under Skills, once she knows any. Lore moves spend Focus like skills.
- **The Archive:** each monster's page has an "Archer lore" line: the move and what she watched, or "? ? ?".
- **Auto-battle** knows all of it. It studies an enemy whose lore she doesn't have yet and that will live a while,
  and it uses the lore moves.
- What she has learned is saved.

#### Also in this build
- The duelist's sword inspection (from v0.43.0) now has two glints, as you asked: one runs along the blade when he
  tips it to the light, and a sparkle pops beside his eye on the first nod.

### Choices I made (say if you want them different)
1. **What she has to see:** each monster's most common move (Gore, Rake, Haymaker). The plan's first picks (Charge,
   Flurry, Ground pound) were so rare that in test fights she almost never saw them. The Shell Beast's is Plate up.
2. **She learns only from what she sees used**, not just from studying. That was the plan's rule, and you didn't
   change it.
3. **Hollowmaw and Barbtail** aren't in the game yet, so their lore (Hollow Cry, Barb Shot) waits for them.
4. **Carrying lore:** she carries up to four, and there are only four so far, so she carries all of them. Picking
   them at the Gate comes once there are more than four.
5. Lore moves reuse her existing poses for now (the kneeling shot, the low shot, the sky shot). They have no new
   animations or effects of their own yet.

### Pictures
- `docs/look/lore/lore-row.jpg`: her Lore row in a fight.
- `docs/look/lore/victory-lore.jpg`: LORE: STONESKIN under VICTORY, with her line.
- `docs/look/lore/archive-lore.jpg`: the golem's Archive page with its lore.
- `docs/look/idles/duelist-inspect.gif`: the duelist's inspection with the glints.

### Checklist
1. Does Study feel worth a turn? Is the "studied" eye icon clear?
2. Is learning by seeing the move used fun, or annoying?
3. Do the four lore moves feel like hers? Should any be stronger or cheaper?
4. Is the victory moment enough, or should lore get a bigger moment?

### How it was checked
- **Test fights without a screen**, 12 each with the whole party on auto:
  - She studied in nearly every fight.
  - She learned Stoneskin in 5 of 12 golem fights and Shell Ward in 9 of 12 Shell Beast fights.
  - In the pack, the party killed the tusker before it could gore, so nothing was learned there. That's the trade
    the plan wants.
- **Each move with clean presses:** Stoneskin gave Protect, Shell Ward warded both fighters, Gore Shot and Wingbeat
  hit every enemy, and Study marked its target.
- **The real game page:** the Lore row, using a lore move, the Studied icon, the victory moment and the Archive line.
  No errors. Saves were off, and nothing was written.
- `node tools/check.js` passes. The auto-battle still wins every test fight.


<a id="v0.43.0"></a>
## v0.43.0

## v0.43.0 · Three new idle moments (2026-12-06)

You said: "I want the duelist to check his sword by inspecting it and nodding like "yeah, thats good" for his idle /
for the archer, I want her to like pick up an arrow and ready her bow as an idle / mage, drops her book and looks
scared and quickly picks it back up"

### What changed
Each is a new moment inside the idle the fighter already had, so it comes round about once a round.

- **Duelist (about 3.5 s, once every 20 s):** you then said: "i wanted him to inspect by like pulling it across his
  body horizontally like a full inspection of each part". He brings the rapier up level at his chest and lays it over
  his flat far hand. Then he draws it back across his body so it slides over that hand under his eyes, from the guard
  to the point, with his head down, following it. He stops twice on the way, once to tip the blade to the light.
  Then he looks up and takes a beat. He gives one slow, full nod, then a smaller one ("yeah, that's good"), and drops
  back to guard. You then said "make the nod more natural!", so the nod now moves his whole body. His shoulders lead,
  his head follows with a small tip, his knees give a little on the first nod, and his sword hand dips with him.
  Then you said "maybe add a shine next to his eye or on the blade itself", so there are two now. When he tips the
  blade to the light, a small four-point glint runs along it from the guard to the point. On the first nod, a
  sparkle pops beside his eye.
- **Archer (about 4 s, once every 19 s):**
  1. She glances back and reaches to her quiver.
  2. She pulls an arrow out and swings it forward onto the string.
  3. She moves into her battle stance and draws to half, holding it on a mark for a beat.
  4. She eases off, lowers the bow and slides the arrow back into the quiver.
- **Mage (about 2.5 s, once every 16 s):**
  1. The book slips from her hands, turning as it falls, bounces once and lands flat on the floor in front of her.
  2. Her hands jump up to her chest and shake a little. She faces you with a startled face: raised brows, wide
     eyes, a small open mouth and a bead of sweat.
  3. She drops into a quick crouch, grabs the book and pulls it up into a tight hug, head bowed with relief.
- On their turn and when bracing, they still hold still.

### Pictures
- `docs/look/idles/duelist-inspect.gif`, `archer-arrow.gif`, `mage-drop.gif`: each new moment at 30 frames a second.

### Checklist
1. Duelist: does the pull across his body read as looking over each part? Too slow, too fast?
2. Archer: does pulling the arrow read, or is the arrow too hard to see behind her?
3. Mage: is the scared face cute enough? Should the book fall open instead of landing flat?
4. Are these too often or too rare?

### How it was checked
- Filmed each moment frame by frame (`tools/mkstrip.py`).
- Duelist: the first version raised the blade upright before his face. You wanted it pulled across his body, so it
  works that way now. The blade sits at chest height so it doesn't cross his face.
- Duelist's nod: a deep head tip blurred his face at this pixel size. The head now tips one small step, and his
  shoulders and knees carry the rest.
- Fixed: the archer's arrow was hidden behind her head when she lifted it.
- Fixed: the mage's raised hands covered her scared face, and the open book stood up on the floor like a sign. Her
  hands sit at her chest now, and the book lies flat on its side.
- `node tools/check.js` passes.


<a id="v0.42.0"></a>
## v0.42.0

## v0.42.0 · Weapons with their own shapes, livelier idles (2026-12-06)

You said: "id like the duelist mage and archer to have a bit better idle animations, and i want weapons to be more
than just a recolor!"

### What changed

#### Every weapon has a shape of its own
Each weapon now has its own outline and parts that stand out from it, not just new colours. Every weapon still keeps
its owner's length, so the animations and where blows land are unchanged.

- **Swords (hero):**
  - Hidebound Sword: a falchion with hide wrapped round its base.
  - Quill Sabre: a curved sabre, a knuckle guard and a feather tassel.
  - Tuskblade: curved like a tusk, with tusk prongs at the guard.
  - Talon Rapier: a thin blade in a swept basket hilt.
  - Ashen Blade: a sawtooth back.
  - Runebreaker: a war hammer.
  - Heartbrand: a leaf blade with a heart guard.
  - Emberfall: a wavy flame blade with a winged guard.
  - Dawnsplitter: a forked tip and a sun disc at the guard.
  - Rimefang: ice spikes along its back and at the guard.
  - Tidecleaver: a square cleaver with a fin and waves on it.
- **Rapiers (duelist):** each has its own blade (straight, needle, a thick estoc, a curved sabre, a broad base that
  narrows, wavy, a blade of light) and its own guard: boar tusks, a feather plume, three claws, a scallop shell, a
  square rune plate, ice crystals, a knuckle bow, ivory spikes, a heart, a sunburst. The guards are drawn a size up
  so his glove doesn't hide them.
- **Grimoires (mage):**
  - **Shut** (how she holds it standing by), each has its own shape: a thick almanac with a buckled strap, a
    stone slab with a chain, a scallop shell, ice shards at the corners, a tall folio with a lightning clasp, a
    wave curling off one corner, star points, a gold heart lock, a crest with red wings, a quill sticking out.
  - **Open:** each has its own page colour (grey stone, blue frost, dark starry pages with light ink, and so on)
    and a wider cover edge, and what hangs off it still shows: ribbons, shells, a chain, wings, star points.
- **Bows (archer):** feather fletching at the tips, tusk curls, hooked talons, shell plates, feathered wings along
  the limbs, blades jutting from the grip, a crest with tassels, a heart-shaped grip, a sun ring with rays.
- **Lanterns (healer):** each has its own head: a crescent moon, a stone frame, a nautilus spiral, a crown of icicles,
  feather plumes over a censer, a bar of bells, an anchor, a heart-shaped glass, a sun ring.

#### Livelier idles
Each idle now has small moments that suit the character, eased in and out at 30 frames a second, with real steps
(no sliding feet). Breathing stays at 10 a second.
- **Duelist** (about 15 s round): he draws a slow circle with his point; a fencer's salute (hilt to his chin, blade
  straight up, chin raised, then a snap down to guard); he steps back onto his back foot and leans away, bored,
  twirling the rapier in his fingers, then steps back in; the small bow; two fingers to his mask.
- **Mage** (about 13 s): she peeks into the book; a happy bob, two little dips with her head tipping one way and then
  the other; she tucks her hair behind her ear, her head tilted into her hand; she hugs the book tight, looking down
  at it.
- **Archer** (about 14 s): she sights along the bow; she tests the string, drawing it a hair and letting it hum; she
  drops to a knee to read the ground, the bow laid across her knee, then rises over a few frames; she rolls her bow
  shoulder; a look up at the sky.
- On their turn and when bracing, they still hold still.

### Pictures
- `docs/look/weapons/shapes-hero.png`, `shapes-duelist.png`, `shapes-mage.png` (open), `shapes-mage-shut.png`,
  `shapes-archer.png`, `shapes-healer.png`: every weapon, zoomed in (order: nothing worn, then the list in the game's
  order). The `-full.png` files are the whole sheets with names.
- `docs/look/idles/duelist-idle.gif`, `mage-idle.gif`, `archer-idle.gif`: one full round of each idle.

### Checklist
1. Do the weapons look like different weapons now? Which shapes do you like, and which should change?
2. Do the idles feel alive without being busy? Too often, too slow?
3. The duelist's salute and twirl, the mage's hair tuck, the archer's kneel: keep them all?

### How it was checked
- Rendered every weapon on its owner and read the sheets zoomed in. Fixed: rapier guards hidden by his glove (drawn a
  size up now), all open books looking alike (page colours), the Crest Grimoire's wings and the Starfall's star point
  crossing her face (moved to the book's far side), the Primer's quill poking her chin.
- Filmed each idle frame by frame (`tools/strip.html` now takes `&party=` to film fighters standing by). Fixed: the
  archer's bow going into the floor when she kneels (it's laid level now), the duelist's twirl clipped by the floor
  (his hand rises for it). His point is kept above the floor in every idle moment.
- The hero's sword parts are drawn from a hook in `js/gc/hunter.js`: one line, also added as a patch to
  `tools/gcbundle.py` so a rebuild keeps it. (Rebuilding the whole file now would pull in many unrelated Gravecaller
  changes, so I didn't.)
- The real game page: a fight with the new weapons worn, no errors. Saves were off during the test.
- `node tools/check.js` passes.


<a id="v0.41.0-campfire-scene"></a>
## v0.41.0-campfire-scene

## The first campfire of area 2, animated · a first look (2026-12-06)

You said: "i think the campfire scenes could be animated too or have art made! can you animate that scene to see
how it'd look?"

Then, on the first cut: "talk faces are okay, in fact id like you to remove the dot for a mouth for each character
too, looks better i think" and "i wanted the animation to include movement too like him bringing the soup etc if you
can!"

This is the scene from the writing guide (plan 14, section 8), acted out at the night camp the game already has.
It is a look, not part of the game yet. The version number is the same.

### What changed in this pass

- **No mouths.** The duelist, the archer and the healer each had a one-pixel mouth. It's gone everywhere, in fights
  and menus too, not only here. The hero and the mage never had one.
- **People walk now.** The healer walks in. The duelist crosses from his practice spot to the fire. The hero gets up
  with the pot and serves. He walks round the front of the fire to the archer, then over to the healer with the spoon.
- **He serves the soup.** He pours a ladle into the duelist's cup, then the archer's. Each of them picks a tin cup up
  off the ground and holds it out. The cup shows full after the pour, and they drink from it later.
- **The spoon hand-off.** He walks the ladle over, she steps down to meet him, he holds it out handle first, she
  takes it.
- **The pot is copper.** Black iron vanished against his black coat.
- **The kettle and the fish on sticks are gone** in this scene, so the pot is the only cooking.

### Where to see it

- **The film:** `docs/look/campscene/first-campfire.mp4` (full size) and `first-campfire.gif` (small).
- **Live:** open `tools/campscene.html` in a browser. Space goes to the next line, R starts over, P stops and goes.
- To film it again after a change: `python tools/mkscene.py docs/look/campscene/first-campfire`

### What happens in it

About 75 seconds, 16 lines, nobody named.

1. It fades up on the camp. The hero sits on his log stirring the pot. The mage reads. The duelist practises with
   his back to the fire. The archer squats on her heels. The healer walks in with her lantern staff.
2. **"Sit. All of you. You too."** The healer raps her staff, sweeps a hand across them, then points at the archer.
   The duelist salutes, walks over with his blade on his shoulder, gives her his half bow and sits by the fire.
3. **"I am sitting."** The archer doesn't move. **"Sit like you mean it."** She looks at the sky and drops onto the
   ground. The healer nods and kneels.
4. The mage asks her question. Everyone answers in their own way.
5. **"What about you?"** The hero stops stirring. For his "..." he gives the pot one more slow turn. The camera
   leans in on him.
6. He gets up with the pot, turns to the duelist and pours. **"Soup's ready."** The duelist tastes it. **"Huh."**
7. The hero walks round the front of the fire to the archer and pours for her.
8. The mage laughs. The healer gets up. **"Give me the spoon."** He carries it over, she steps down to meet him and
   takes it. It fades out.

### Choices I made that you haven't seen

- **Where everyone sits:** hero and duelist on the left; archer at the back on the right, mage in front of her,
  healer standing at the end.
- **Who gets soup:** the duelist and the archer only. The mage keeps reading, and the healer takes the spoon instead.
- **His route:** round the front of the fire, never behind it, so the flames don't hide him.
- **The healer meets him halfway** for the spoon. That way he isn't hidden behind the others when she takes it.
- **Lines show in the cutscene slab** with your talk faces, on the side of the fire that person is on.
- **Names are stand-ins:** HIM, THE GIRL, THE DUELIST, THE ARCHER, THE HEALER.
- **The duelist keeps his mask on** at camp.

### What it can't do yet

- **No sound.**
- **Faces on the small sprites don't change.** The talk faces carry the mood.
- **He walks with the pot at his side, not in front of him.** His rig swings one arm while he walks.
- **It only plays on the tool page.** Putting scenes like this into a run is a separate job.

### Check

- [ ] Does it look better without the mouth pixel, in fights too?
- [ ] Does the walking read: the healer coming in, the duelist crossing over, the hero going round?
- [ ] Is the serving easy to follow: he pours, the cup is full, they drink?
- [ ] Is the spoon hand-off clear?
- [ ] Is the pace right, or should lines stay up for less time?
- [ ] Does each person move like themselves? Say who is off.


<a id="v0.41.0"></a>
## v0.41.0

## v0.41.0 · Levels, moves you earn, and ten weapons each (2026-12-06)

You said: "yeah lets get the whole leveling system built and swords and items for all chars, at least 10 designs
(who knows which they'll be yet but i do want them built)"

### What changed

#### Levels (plan 13, section 2)
- **Experience from every fight won in a run.** A normal fight gives 15, an elite 60, a boss 160. The bench gets
  half. A full run is worth about 400, so roughly two or three levels early on. Levels stay between runs, fallen
  runs included. The highest level is 40.
- **Someone who joins later doesn't start from nothing.** Until they earn experience of their own, they sit one level
  under the hero, with the stats they would have grown.
- **Fire Emblem rolls.** Every level rolls each of the seven stats on its own, using that fighter's growth table
  (plan 13). At least two always go up.
- **Superstar Saga bonus.** After the rolls you pick a stat with Up/Down and press Space. A strip of numbers runs
  under a marker (+1, +2 or +3 rises), and you press again to stop it. The bright +3 slot is the prize. The Generous
  and Assist timing settings make it more forgiving.
- **The level-up show** plays after the victory press, on the fight's own screen, one fighter at a time:
  - the camera zooms onto them and the screen dims around them;
  - their stats rise one row at a time, each with a tick, in their own number style (hero ember, mage pink,
    duelist violet, and so on);
  - **how well it rolled sets the show:**

    | Stats up | Word | The show |
    |---|---|---|
    | 2–3 | LEVEL UP | a short chime |
    | 4–5 | GOOD! | a brighter chime, a warm flash, a small shake |
    | 6 | GREAT! | gold light on them, they do their victory again, a bigger flash |
    | 7 | PERFECT! | a fanfare, a white flash, the word shimmers, a hard shake |

  - each fighter has two lines per tier in their own voice. The duelist shrugs off a small one, the mage wants a
    bigger book, the archer says as little as possible, the healer makes everyone sit;
  - **a bench member** is drawn big on the left doing their victory, under FROM THE BENCH.
- Then the reward screen opens as before, and the run already uses the new numbers (more max HP is added to their
  current HP too).

#### Moves you earn (plan 13, section 3)
- Everyone starts with a small kit and learns the rest by level:

  | Who | Starts with | Learns |
  |---|---|---|
  | Hero | Quick Slash, Rising Ember | Cinder Wheel 3, Heartfire 5, Searing Brand 8, Twin Embers when the Shell Beast falls |
  | Mage | Frost Lance, Tidemend | Stone Ward 2, Tailwind 4, Storm Lattice 6 |
  | Duelist | Remise, Tierce, Coup | Rend 2, Expose 4, Feint 6, Estoc 8, Waltz 10 |
  | Archer | Pinning Shot, Gale Shot | Heartseeker 3, Arrow Rain 5 |
  | Healer | Mending Light, Vigil | Blessing 3, Benediction 5, Dazzle 7 |

- A level that teaches something shows NEW SKILL: ... over the slab.
- A new skill goes straight into an empty place in their loadout, unless you put one down there on purpose.
- **The Gate's Arts screen** shows locked skills as "? ? ?" with what unlocks them ("Level 5", "Beat the Shell
  Beast"). What a locked skill does stays hidden until it's learned.
- The Gate, the Party screen and the Arts list show each fighter's level and a bar to the next.

#### Ten weapons for every fighter, each with its own look
- **34 new weapons:** the hero now has 11 swords, and the mage, duelist, archer and healer have 10 each, from Common
  to Mythic.
- **Every weapon looks like itself** on the fighter, in fights, the camp, victory poses and the town. The look is
  drawn from numbers on the rig, so no animation changed:
  - **Swords:** the blade outline, steel, core, guard and grip colours.
  - **Rapiers:** length, width, steel, guard shape (cup, bar, swept, ring, shell), a ribbon, a core line, a curve.
  - **Grimoires:** cover colour, trim, corners, emblem (gem, eye, star, rune, moon), a strap, a feather, the size.
  - **Bows:** the wood, the tips, wraps, plates, a rune, a charm, how far they bend.
  - **Lanterns:** the staff wood, brass, glass colour, the cage (round, tall, bell, star, hex), the crook (hook, ring,
    spiral, fork), bells and charms.
  - Rarity shows on the weapon: Rare and up get a trim, Epic a glow, Legendary a glow that moves, and Mythic its own
    little effect (embers, motes or stars).
- **The forge shows the weapon in its owner's hands.** In Craft, Temper and Break Down, and when choosing a weapon at
  the Gate, the owner does their victory with it each time you move to a new piece, in a light of its rarity.
- **Blueprints:** the four new Commons are known from the start. The rest are blueprints to find on runs, like
  everything else.

#### Fixed along the way
- **Victory poses never started inside a fight.** Their start time kept moving forward each frame, so the pose kept
  restarting. They play now.
- **The duelist's loadout reset every time the game loaded.** The save forgot which version of his moves it was.
  It's kept now.

### Pictures
- `docs/look/weapons/swords.png`, `mage.png`, `duelist.png`, `archer.png`, `healer.png`: every weapon on its owner.
- `docs/look/levels/`: the wheel, a new skill, a perfect level, a bench level, the forge preview, the Gate pick and
  locked skills, taken in the real game.

### Checklist
1. Does a level-up feel good? Is the show too long once you've seen it (Space skips each part)?
2. Do the tier words feel earned? Is PERFECT rare enough? (All seven going up is rare for everyone.)
3. Is the bonus wheel easy to read? Too fast or too slow?
4. Are the unlock levels right? Heartfire is at 5 now, not 12 as in the first draft of plan 13.
5. Which weapon designs do you like, and which should go? You said you'd decide which to keep later.
6. Does the forge preview (owner doing their victory with it) show the weapon well enough?

### Not built yet (plan 13)
- The archer's Study and lore.
- Mythic weapons rewriting a move.
- Bond events and pair moves (from area 2's first campfire).
- Bosses teaching moves and second ultimates from blueprints.

### How it was checked
- In the real game page: won a run fight with the hero at level 4 and the mage at 1. The show ran in full: rolls,
  the pick, the wheel (landed +3 STR), NEW SKILL: HEARTFIRE, the mage's level, then the reward screen with HERO
  610/610 and STR 39.
- Forced a perfect roll and a bench member to see PERFECT! and FROM THE BENCH. The PERFECT word covered the last stat
  row, so it sits lower now.
- Checked Craft with every blueprint known, Temper, the Gate's weapon pick, the Arts screen with locked skills, and
  the Gate's level bar. No errors.
- Saves were switched off during the tests. The test save my first run left in the preview browser has been removed.
- `node tools/check.js` passes, with new checks: every weapon has a look, every fighter has at least ten weapons,
  every learned move exists, and every fighter starts with at least one skill.


<a id="v0.40.0"></a>
## v0.40.0

## v0.40.0 · Living fields, an FFX swirl for bosses, no rogue slash (2026-12-06)

You said: "theres a rogue slash appearing at the very end, and i think boss transition doesnt need the slash but an
entirely different transition like the ffx blur. can we try to make the enviornments you made with as much love as the
chars and boon icons? oh and the campfire! shading, moving parts, etc!"

### What changed
- **The rogue slash is gone.** At the end of the way into a fight, a thin hot line was drawn down the seam of the dark
  doors before they parted. Coming after all the fire, it looked like a stray slash. Now the doors simply part, their
  edges burning. Spark streaks are also capped in length, so a late spark can't stretch into a line either.
- **Bosses: an FFX-style swirl, no slash.**
  - The two heartbeats and the darkening stay.
  - Then the old screen twists into a spinning blur of copies round the middle, faster and brighter, until it burns
    out to white.
  - The boss's field comes out of the flash, the last of the swirl flung outward, and the camera is close on the boss
    as it roars.
- **Every field moves now** (`js/fields-anim.js`), the way the camp does:
  - **Cliff Road:** mist drifting between the ridges, lantern flames, grass in the wind, birds over the valley, the
    wound breathing.
  - **Drowned Court:** red light glittering on the sea, the tide lapping over the court's edge, drizzle, rings in the
    pools, lantern flames, lightning far out in the storm.
  - **Wayside Shrine:** the cloth strips fluttering on the prayer cords, the stone lanterns and the doorway candle
    burning, incense smoke curling up, frost glinting, leaves blowing across.
  - **Mistpine Hollow:** dust turning in the light shafts, the shafts brightening and fading, mist drifting low,
    needles falling.
  - **Frozen Mere:** snow falling (near and far flakes), snow wisps blown over the ice, stars twinkling, the moon's
    streak shimmering, glints on the frozen fall.
  - **Lantern Abbey:** every little lantern flickering on its own, candles in the niches, coloured light falling from
    the windows with dust in it, moths round the lanterns.
  - **Hollowdeep Mine:** the lamp swinging on its chain (its light swings with it, so the fighters' lighting moves),
    the crystals breathing, water dripping from the roof and splashing, dust in the lamp light.
  - **Ashfall Steppe:** real heat shimmer over the ground, smoke drifting, the cracks breathing light, soft glows
    rising, ash falling.
  - **Torn Sky:** the torn clouds turning into the wound, the rift flaring, rays wheeling out of it, broken stones
    rising toward it.
- **More shading and detail:**
  - Every field now has contact shadow where the floor meets what's behind it, shadows under what stands on the floor,
    its lights' colour laid into the ground (lantern warmth, the abbey's coloured windows, the mine's teal), and shade
    toward the camera.
  - New details in each field: moss and weathering on the shrine, an offering box and incense burner, mushrooms and
    roots in the forest with a softer, uneven floor, frozen bubbles in the ice, cracks, missing tiles and a fallen
    chandelier in the abbey, puddles holding the crystal light in the mine, bones and a burnt wheel on the steppe,
    flowers and broken pillars on the Torn Sky.
  - The shrine's frost is a soft rime now, not specks.

### Pictures
- `docs/look/fields/all-fields.jpg`: all nine painted fields.
- `docs/look/fields/shrine-moving.gif`, `tidecourt-moving.gif`, `mine-moving.gif`, `mere-moving.gif`: four fields in
  motion.
- `docs/look/intro/boss-swirl.gif`: the boss's new way in.

### Checklist
1. Is the rogue slash gone for you?
2. Does the boss swirl feel like FFX? Too long, too bright?
3. Which fields have enough life, and which need more love?

### How it was checked
- Filmed the end of the fight opening frame by frame and found the seam line. It's gone now.
- Filmed the boss swirl frame by frame. The way out of the flash was milky and slow at first, so it's quicker now.
- Filmed every field still and in motion. Fixed blown-out light pools in the forest and ice-blue cracks in the abbey.
- Real game page: every field through Options → Field, plus the boss opening, with no errors. Frame cost is 4.5–5.4 ms
  for most fields and 7.8 ms for the Torn Sky (a 60 fps frame has 16 ms).
- `node tools/check.js` passes.


<a id="v0.39.1"></a>
## v0.39.1

## v0.39.1 · Clean bars round the picture (2026-12-06)

You said: "what is the weird orange stuff in the screenshots".

### What changed
- When the window isn't 16:9, the game shows dark bars above and below (or at the sides). Nothing cleared those bars.
  So the opening's cuts and fire, which are drawn across the whole window, left old embers there for good.
- Now the bars are cleared to dark every frame, on every screen (`clearBars` in main.js).

### Checklist
1. In a window that isn't 16:9, are the bars plain dark after a fight's opening?

### How it was checked
- Real game page in a tall window: played the boss opening, then took a screenshot. The bars stay dark, with no errors.
- `node tools/check.js` passes.


<a id="v0.39.0"></a>
## v0.39.0

## v0.39.0 · All ten fields, and fire on the slash (2026-12-06)

You said: "go ahead and build all the designs! maybe the slash could also match the burnt edges? maybe add some sparks or
fire to it".

### What changed
- **The seven designed fields are built** (`js/fields2.js`), each as its plan describes:
  - **The Wayside Shrine:** a gold sunset, a stone shrine with a dark doorway and a candle glow, prayer cords hung with
    cloth strips, stone lanterns, worn steps, frost where she fought, and a carved ring on the plaza.
  - **Mistpine Hollow:** pine trunks fading back into dawn mist, dark trunks framing the clearing, shafts of light
    slanting down to pools on the needles, ferns, a fallen mossy log, a stone marker.
  - **The Frozen Mere:** a moonlit lake in a bowl of snow peaks, the moon's streak in the ice, cracks, a frozen
    waterfall, a wrecked boat, dead reeds, snow drifts, and the wound behind thin cloud.
  - **The Lantern Abbey:** a roofless hall at night, tall windows of coloured glass (some panes gone), strings of small
    lanterns, candle niches, a bell in a broken arch, a worn tiled floor, a torn rug and rubble.
  - **Hollowdeep Mine:** a cavern with no sky, a timber-framed tunnel with the track running into it, one hanging lamp,
    teal crystal veins lighting the walls, a tipped cart, a winch.
  - **The Ashfall Steppe:** a red-black sky with the wound huge overhead, black peaks caught red, smoke, charred trees,
    a burnt watchtower, glowing cracks in black ash, and a low haze of heat.
  - **The Torn Sky:** the wound filling the sky white-gold, clouds pulled into it, floating islands rim-lit by it,
    chains hanging into nothing, a broken stair, and a pale platform whose front edge drops into open sky.
- **Where they're used:**
  - Area 1's elites now fight at the Wayside Shrine.
  - The others wait for their areas.
  - Until then, **Options → Field** lets you play any practice fight in any of the ten fields. "Usual" picks the field
    that fits the fight.
- **The slash now burns like its edges:**
  - Each stroke runs down the same ragged line the pieces burn along.
  - The cut catches fire as one sheet of the hero's own fire, hottest behind the blade and wispy at the top. As the
    pieces fall, each one carries its burning edge with it.
  - Short spark streaks fly off the blade's tip and fall away.
  - The boss's great slash gets the same, bigger and burning longer.

### Pictures
- `docs/look/fields/all-fields.jpg`: all nine painted fields side by side (the Yard is the old court).
- `docs/look/fields/shrine.png`, `mistpine.png`, `mere.png`, `abbey.png`, `mine.png`, `steppe.png`, `tornsky.png`.
- `docs/look/intro/fire-slash.gif`: the way into a fight, with the burning cuts.
- `docs/look/intro/boss-fire-slash.gif`: the boss's burning slash.

### Checklist
1. Which fields feel right, and which need work? Try them through Options → Field.
2. Is the slash fire the right amount, or too much over the picture?
3. The sparks: your fire rule says no specks, so they are short streaks with motion, few, and only off the blade's tip.
   Keep them?

### How it was checked
- Filmed every field with a party and enemies on it. Fixed a washed-out forest, speckled light shafts, too-regular
  peaks, busy abbey tiles, faint crystals, specks on the ash, and a blown-out Torn Sky.
- Filmed both openings frame by frame. The first fire was too thin and the boss's burned too white, and both were fixed.
- Real game page: stepped through all ten fields with Options → Field, played both openings, no errors. The boss
  opening runs at about 3 ms a frame.
- `node tools/check.js` passes.


<a id="v0.38.0"></a>
## v0.38.0

## v0.38.0 · Party formation and the swap (2026-12-06)

You said: "id like the position of allies be roughly like this, with the other two members out off screen but when we
switch, they run in while the one switching out runs off screen if possible".

### What changed
- **The formation from your sketch.** The hero stands at the front in the middle. One ally stands behind him and up,
  the other behind him and down.
  - The lower ally stands a little nearer the hero than the upper one. Further back, the party panel hid them.
  - The whole party stands a bit further right than before, so the command menu doesn't cover the upper ally.
- **The other two wait off screen.** Everyone who has joined comes along. The two in the Gate's party start on the
  field, and the rest wait on the bench.
- **Swap, like FFX.** On a party turn the menu has **Swap**:
  1. Pick who comes in. Each name shows their HP.
  2. Pick who goes out.
  3. The one leaving turns and runs off to the left. The one coming in runs in from the left and stops in the empty
     spot.
- **What it costs:**
  - Swapping out the one whose turn it is hands the turn to the newcomer, after their run (about a second).
  - Swapping out anyone else costs no turn, and you keep choosing.
  - The fallen can't come in. The hero can't be swapped out.
- **HP carries over.** In a run, the bench keeps its HP between fights. The order on the field is kept for the next
  fight.
- **Camera.** In wide fights the camera now pulls out a little, so the lower ally stays clear of the party panel even
  then.

### Pictures
- `docs/look/party/swap.gif`: the duelist runs off, and the healer runs in and takes her turn.

### Checklist
1. Is the formation close to your sketch? The lower ally stands nearer than in the drawing so the panel doesn't hide
   them.
2. Do the runs read as running, not sliding? Is the speed right?
3. Should swapping someone who isn't acting really cost nothing? FFX works that way, but it can be used every turn.
4. Auto-battle doesn't swap yet. Should it, for example to bring in the healer when HP is low?

### How it was checked
- Played in the real game page: Swap with the one acting (the newcomer gets the turn) and with someone else (no turn
  used). No errors.
- Auto-battled the golem, the tuskers, the Duskwing pack and the Shell Beast, and checked every frame: the lower ally
  is out from under the panel almost all the time, and no enemy goes off the right edge.
- `node tools/check.js` passes.


<a id="v0.37.0"></a>
## v0.37.0

## v0.37.0 · Burnt edges on the cuts (2026-12-06)

You said: "i think we can add a border to the sides that were cut maybe? like it looks weird to be simple no border after
getting cut! so maybe a burnt edge or something".

### What changed
- **Ragged cuts.** The cut lines are no longer ruler-straight. Each one wavers like burnt paper, and the pieces on both
  sides share the same edge, so they fit back together.
- **Burnt cut sides.** Each cut side of each piece now has:
  - a scorched brown fade into the picture;
  - a charred black band;
  - an ember rim that glows hot as the stroke passes, then cools to dull red and dark as the pieces fall.
  It's one continuous glowing edge, with no sparks or specks (your fire rule).
- **Both openings:** the three cuts into an ordinary fight, and the boss's one great slash (wider and burning longer).
- **No early seams:** the picture stays whole until every cut is through, so a cut doesn't show before its stroke.

### Pictures
- `docs/look/intro/burnt-edges.gif`: the way into a fight, at half speed so the edges can be seen.
- `docs/look/intro/boss-burnt-slash.png`: the boss's slash, the halves parting with burnt edges.

### Checklist
1. Do the burnt edges look right, at full speed?
2. Too much char, or too little glow?

### How it was checked
- Filmed frame by frame, both openings. A faint dashed seam showed early where the last cut would go. Fixed by keeping
  the picture whole until all three cuts are through.
- `node tools/check.js` passes.


<a id="v0.36.0"></a>
## v0.36.0

## v0.36.0 · Fields: the Cliff Road and the Drowned Court (2026-12-06)

You said: "can we also get various backgrounds suited for various fields? the shell monster being in town is a bit weird
no? take inspiration from octopath, ff, other jrpgs (turn based especially) for environment design and design 10 or so
different environments for current and future plans".

### What changed
- **Ten fields designed** in `docs/plan/done/11-fields.md`, with the rules every field keeps. Inspired by FF IV–VI and
  Dragon Quest (a backdrop for each kind of ground), FFX (a boss fought where it lives) and Octopath (lit, layered,
  depth-blurred dioramas).
- **Two new fields built:**
  - **The Cliff Road** (area 1's fights): a ledge path at dusk, with endless peaks and mist behind you, a rock face,
    a rope fence on the drop, two lanterns and a cairn. The wound burns in the sky.
  - **The Drowned Court** (the Shell Beast): an old stone court at the foot of the sea cliffs, half under the tide, with
    broken columns in the sea, a stormy sky with a red break, and wet flagstones with pools.
- **The old court is now the Yard,** used only for lessons, spars and the golem. The Shell Beast no longer fights in
  "town".
- **The wound in the sky** shows in every outdoor field. It's the goal of the climb, and it will grow area by area.
- The run's map screens sit over the Cliff Road. The boss banner reads "AREA 1 · THE DROWNED COURT".

### Pictures
- `docs/look/fields/cliff.png`: a fight on the Cliff Road.
- `docs/look/fields/tidecourt.png`: the Shell Beast in the Drowned Court.

### Checklist
1. Do the two new fields feel like real places on the climb?
2. Is the Shell Beast's home right: a tide-drowned court at the cliff's foot?
3. Which of the eight designed fields should come next? I'd build the Wayside Shrine, for area 1's elites.

### Choices I made without you
- **Which field a fight gets:** a boss → the Drowned Court; a lesson, the golem or a spar → the Yard; everything else in
  area 1 → the Cliff Road. A fight can also name its own field.
- **The wound in every outdoor field.**
- **Still pictures for now.** Moving foam and drifting mist are on the list.

### How it was checked
- Filmed both fields with the full party, and the Shell Beast in its court. The first try had a flat rock face and the
  wound hidden behind the fight name, so I gave the rock chunky lit layers and moved the wound.
- In the game page: the Shell Beast → the Drowned Court, the golem and lessons → the Yard, the pack → the Cliff Road, the
  run map → the Cliff Road. No errors.
- `node tools/check.js` passes.


<a id="v0.35.0"></a>
## v0.35.0

## v0.35.0 · A boss's own way in (2026-12-06)

You said: "i want the boss fight to have a special transition if possible! can we try? check out how other games like ffx
and clair 33 do their transitions".

### What I found
- **FFX:** ordinary fights open with the screen shattering and the pieces flying off. Before a boss there's only a
  slight blur, and the fight takes place right where the cutscene was. The boss feels like part of the story, not
  a random encounter.
- **Expedition 33:** I couldn't find a frame-by-frame account. Reviewers describe the move into battle as dreamlike,
  almost liquid, with petals, glows and sparks hanging in the air. I took its slow, dreamlike change of mood, and left
  out the floating sparks, because you've turned down specks before.

### What changed
A boss fight now opens differently from every other fight (about 4.5 s, then the name banner):
1. **The build (0–1.1 s):** the screen you came from slowly pushes in, blurs and darkens from the edges, with an ember
   tint. It pulses on **two heartbeats**.
2. **One great slash (1.1 s):** a single huge white-hot stroke from corner to corner, with a deep boom. The two halves
   part and fall away into the dark. (Ordinary fights get three quick cuts.)
3. **The reveal (1.6 s):** the dark opens **close on the boss**. The Shell Beast rears up, opens its jaws and roars,
   and the ground shakes.
4. **The pull-back (3.1–4.5 s):** the camera draws back to the whole field. Its **name banner** comes in, then the
   HUD. The first turn waits a further second so the banner has its moment.

More details:
- It applies to any enemy marked as a boss. A boss with roar poses uses them (`BOSS_ROAR` in main.js). A boss without
  them gets the camera and a heavy thud.
- **Motion: Reduced:** the same short fade as other fights.

### Pictures
- `docs/look/intro/boss-way-in.gif`: from the town into the Shell Beast fight, with the HUD, at full speed (6 s).

### Checklist
1. Reach the Shell Beast. Does the way in feel special and grand?
2. Is 4.5 s (plus the banner) right for a fight you see once a run, or too long?
3. Are the two heartbeats and the boom loud enough?

### Choices I made without you
- **One huge slash for a boss** (against three quick cuts for others). It's a single heavy blow.
- **Showing the boss's own roar**, from the poses it already uses at half health.
- **No skip.** It's once a run. If it ever drags, Space could cut it short.

### How it was checked
- Filmed frame by frame. The first try framed the boss too low, so its rearing head left the picture, and the dark
  before the reveal was too long. Both were fixed and filmed again.
- Run in the game page: no errors, and the first turn comes at 5.5 s.
- `node tools/check.js` passes.
- **Not checked:** the sounds, and how it feels by hand.

### Sources
- TV Tropes, "Fight Woosh": https://tvtropes.org/pmwiki/pmwiki.php/Main/FightWoosh
- Point'n Think review of Expedition 33: https://www.pointnthink.fr/en/clair-obscur-expedition-33-a-canvas-of-fading-lives/


<a id="v0.34.1"></a>
## v0.34.1

## v0.34.1 · Smoother screen changes (2026-12-06)

You said: "there should be a natural pause after starting like 1s then the master's text comes out! any other small
things to make transitions natural? what about transitioning from end fight to cutscene or back to map etc?"

### What changed
- **The master waits.** In a Yard lesson his box slides in about 0.7 s after the HUD has settled, and his words start
  1 s after it. A key pressed before then does nothing.
- **Every screen change now closes before it opens.** Before, the old screen vanished into black at once, and then
  the new one opened. Now two dark doors with ember edges slide in over the old screen and meet along the slanted seam
  (0.3 s), then part on the new one. This covers:
  - the end of a fight → the reward, the map, a cutscene, the end of the run, the Yard or the street;
  - a cutscene → the town or the map;
  - the town ↔ the run.
  Going into a fight keeps its own sword-cut opening from v0.34.0.
- **A breath before the first turn.** After a fight's opening, the first turn waits 0.35 s more instead of starting the
  moment the HUD lands.
- **Cutscene panels cross-fade.** The old picture stays under the new one as it fades up. Before, it snapped to black.

### What I looked at and left alone
- **Music** already fades between songs, and turns on a bar line in a boss's phase change.
- **The VICTORY text** already waits 0.9 s after the last blow, while the victory poses play.
- **Motion: Reduced** still changes screens with a plain cut.

### Pictures
- `docs/look/intro/lesson-and-leaving.jpg`: top row, a lesson start (no text at 1.6 s and 2.4 s, typing at 2.75 s). Then a won
  fight, with the doors closing on VICTORY and opening on the Yard.
- `docs/look/intro/cutscene-crossfade.png`: the first intro panel melting into the second.

### Checklist
1. Start the first lesson. Does the master's pause feel natural?
2. Win a run fight and press Space. Do the doors closing on VICTORY feel right?
3. Watch the intro cutscene. Are the panel cross-fades better than the black?

### How it was checked
- Each one was run in the game page and captured frame by frame (pictures above).
- `node tools/check.js` passes.
- **Not checked:** how it feels by hand, and the sounds (a whoosh as the doors close, then the usual swish as they open).


<a id="v0.34.0"></a>
## v0.34.0

## v0.34.0 · The way into a fight (2026-12-06)

You said: "something I noticed is we need a transition into fighting maybe? It's small but suddenly jumping to a fight
is rough and not smooth".

### What changed
Before, the fight just appeared, and the first turn began at once. Now, every time a fight starts:
1. **Three sword strokes** cut the screen you were on, one after another, white-hot with ember edges (0.2 s).
2. **The pieces fall away** into the dark, drifting apart and dimming (to 0.6 s).
3. **The dark splits open** on the stage, along the same slanted cut the menus use.
4. **The camera sweeps out**, from close on the foes to the whole field (to 1.6 s).
5. **The HUD slides in** at the end, and then the first turn comes. Nobody acts during the opening.

More details:
- The whole opening is 1.6 s and runs on the fight clock, so Options pauses it like the rest of the fight.
- It plays for run fights, practice fights and Yard lessons.
- **Motion: Reduced:** no cuts or camera sweep, just a 0.4 s fade from black.
- A boss's name banner now comes in as the opening ends, so the two don't overlap.
- **From the intro cutscene into the Yard** (you asked): the cutscene's last panel is what gets cut. The master's box
  slides in with the HUD, and his words only start typing once the opening is over. A Space press during the
  opening can't skip one of his lines.

### Pictures
- `docs/look/intro/into-a-fight.gif`: from the town street into the tusker pack fight, at full speed.
- `docs/look/intro/from-cutscene.jpg`: frames from the real game, from the intro cutscene's last line into the first
  lesson (0 to 2.6 s).

### Checklist
1. Play the intro cutscene into the Yard. Then start a run fight from the map. Does it feel smooth now?
2. Is 1.6 s right, or too long once you've seen it many times?
3. The Shell Beast: does its name banner come in at a good moment?
4. With Motion: Reduced, is the plain fade fine?

### Choices I made without you
- **Sword cuts, not FF's swirl or shatter.** They match the game's slanted, sword-cut look and its hero.
- **Same opening for every fight.** Bosses could get a bigger one later.
- **No full-screen white flash**, to keep to the flash reduction we planned.

### How it was checked
- Filmed frame by frame (every 0.05 s) from the town into a fight. The first strokes were too thin and the pieces barely
  fell before going dark, so I made the strokes bolder and the fall bigger.
- Shell Beast filmed: the banner shows after the opening.
- Started fights in the game page, with full and reduced motion: no errors, and the first turn waits 1.6 s (0.4 s reduced).
- `node tools/check.js` passes. The tests start their fights straight away, so no balance numbers changed.
- The cutscene into the Yard was played in the game page and captured frame by frame.
- **Not checked:** how it feels by hand, and the sounds (three whooshes, a crack, then the opening's swish).


<a id="v0.33.0"></a>
## v0.33.0

## v0.33.0 · Remapping, Assist timing, Auto-battle, enemy move names, gamepad (2026-12-06)

You said:
- "Remapping 100%";
- "since its a roguelike in the end, you lose vs bosses";
- "auto battle can be unlocked later on once you have the full party - develop AI for that too. and when new moves
  are made, develop it for those. have them analyze the whole situation.";
- "timing help can be adjusted for players who need it but they lose perfects? or whats a good balance there?";
- "find more things!"

### What changed
- **Key remapping.** Options → Controls lists every action with its key.
  - Enter, then press a key, to move an action there. Backspace puts one row back to its usual key. "Put every key
    back" resets them all.
  - Actions: Attack/block/confirm, Dodge/back, the eight spell keys (Q W E R A S D F), Glossary, Options, Fullscreen.
  - A key does one thing. Giving it to a new action takes it off the old one.
  - The usual keys still work until another action takes them.
  - Enter, Esc, Backspace, Tab and the arrows can't be moved, so you can always work a menu.
  - The letters drawn on runes and key strings show your keys.
  - Saved with the other settings.
- **Assist timing.** It is a fourth step after Generous in Options → Timing windows.
  - Presses count as **in time** much further from the landing: 0.28 s early, 0.22 s late. Generous is 0.22 s and
    0.13 s.
  - **Perfects aren't taken away. They just aren't made easier.** The clean band stays the size it is in Generous.
  - A good press already earns less: no Focus, no Heat, half a block. So Assist keeps you alive and moving, but the
    rewards still come from real timing.
  - My answer to your question: removing perfects would punish the players who need help, and they would never
    feel the best part of the game. Keeping the perfect band at Generous size means they can still land them
    sometimes, and they get better at it.
- **Auto-battle.**
  - It opens once the whole roster has joined: an **Auto** row at the bottom of the command menu. Tab stops it.
    "AUTO" shows at the top right while it is on.
  - The party picks its own moves. **You still make every press.**
  - It scores every move on every target from the whole fight (`js/auto.js`):
    - who is hurt or down, and how hard the enemies acting before this hero's next turn can hit (the turn order);
    - each enemy's health, threat, weaknesses, Plate and shell plates, Evasion, Marks and statuses;
    - the hero's own Focus, Heat, Echoes, Steady, Resonance and statuses (Blind, Silence, Weakened);
    - what each move does besides damage: Haste, pushing a turn back, Sunder, wards, blessings, heals, raises,
      cleansing, bleeding, Burn, Echo twists, Marks built and spent.
  - Focus is a cost, so a big move must be worth more than the basic attack it replaces. It saves ultimates for
    targets worth them, and finishes the last enemy with the cheapest move that will do it.
- **Boss losses end the run.** That is already how it works. I've saved it as a rule, and there's no retry.
- **Enemy move names.** As an enemy winds up, its move's name shows on a small plate under the turn strip, like FF's
  "enemy uses X". You can see what's coming and learn each move. Great moves keep their big banner.
- **Gamepad.** Most pads work as they are:
  - A: attack, block, confirm. B: dodge, back.
  - X = Q, Y = W, LB = E, RB = R, LT = A, RT = S, left stick press = D, right stick press = F.
  - Back = Glossary, Start = Options.
  - D-pad or left stick = arrows.
  - It is read every 4 ms. If presses feel late, Timing offset in Options covers it.

### Pictures
- `docs/look/party/controls.png`: Controls, with Attack moved to U and Q moved to I.
- `docs/look/party/auto-battle.gif`: auto-battle with the duelist and healer. The AUTO mark, the duskwing's "RAKE"
  plate, then the party's choices.

### Checklist
1. Options → Controls: move Attack to another key and play a fight with it. Do the rune letters follow?
2. Try Assist. Does it feel like help without making perfects free?
3. Unlock the roster, pick Auto in a fight and watch for a few turns:
   - Does it heal at the right time?
   - Does it use the mage's Sunder on the Shell Beast?
   - Does the duelist build Marks and spend them?
4. Do the enemy move names help, or are they in the way?
5. If you have a controller, try a fight with it.

### Choices I made without you
- **Assist keeps the perfect band at Generous size.** Your question had another option: Assist loses perfects. I chose
  this one for the reasons above.
- **Auto-battle picks only.** It never presses for you.
- **Auto stays on** until you press Tab, across turns and fights.
- **Unlock = every roster member joined** (`autoOpen()`: mage, duelist, archer, healer).
- **Gamepad layout.** The spell keys on shoulder and trigger buttons are my guess at what's comfortable. The runes
  still show keyboard letters.
- **The F key** is both the F spell key and Fullscreen, as before. Fullscreen is ignored during keyed moments.

### Balance
- No numbers changed for players on Strict, Normal or Generous.
- Auto-battle against the old test bot (16 fights each, at 30% / 60% / 90% clean presses):

  | Fight | Old bot won | Auto won | Auto's fights were |
  |---|---|---|---|
  | Golem, whole party | 16, 16, 16 | 16, 16, 16 | ~20% shorter |
  | Pack, whole party | 16, 16, 16 | 16, 16, 16 | ~20% shorter |
  | Shell Beast, whole party | 16, 16, 16 | 16, 16, 16 | ~10% shorter |
  | Golem, hero alone | 14, 16, 16 | 12, 16, 16 | ~6% shorter |
  | Shell Beast, hero + mage | 0, 16, 16 | 1, 15, 16 | ~20% shorter |

  It is built for the whole party, where it is as safe and quicker. Alone at poor timing it is a little worse, because
  it spends Focus to end fights faster.
- With the whole party it now spends Marks (Coup, Rend, Expose), Sunders plates with Storm Lattice and Frost Lance,
  and raises with Vigil.

### How it was checked
- `node tools/check.js` passes. It now loads `js/auto.js` and checks two things:
  - every choice gets a real number;
  - the whole party wins the golem, the pack and the Shell Beast on auto at 60% timing (12 of 12 each).
- 9 scenario tests for the AI all pass:
  - a silenced mage attacks;
  - the healer raises the fallen;
  - the healer mends the one at 10%;
  - the mage Sunders plates;
  - the duelist spends 5 Marks and builds from none;
  - no ultimate on a nearly dead foe;
  - the hero sweeps a pack;
  - a low enemy gets finished.
- The 25 status tests still pass.
- Assist grading: a press 0.25 s early is a miss on Generous and good on Assist. 0.09 s is clean on both.
- Remapping was driven with real key events:
  - Dodge moved to L, then put back.
  - Attack moved to I, which took I off Q.
  - Saved to local storage.
- Filmed auto-battle and the Controls screen. While checking I found and fixed:
  - the AUTO mark sat on the fight name;
  - Controls text ran into the panel's slanted edge;
  - a name clash (`PAD`) with the film tool.
- **Not checked:**
  - a real gamepad (there isn't one here);
  - Fullscreen and mute-in-background by hand (still from v0.32.0);
  - Assist with a person. The test bot aims inside whatever window it gets, so it can't show the difference.


<a id="v0.32.0"></a>
## v0.32.0

## v0.32.0 · What other JRPGs have: the small things (2026-12-06)

You said:
- "the stronger the move the stronger the chance" (Burn);
- "Go through and study UI from other jrpgs and such ... see if theres anything needed that we're missing, even small
  things. even combat system related!"

The full study is in `docs/plan/done/10-ui-and-combat-audit.md`. It lists what we already match, the small things built
here, bigger ideas, and questions for you.

### What changed
- **Burn chance scales with the move.**
  - Each hit's chance is multiplied by how strong the hit is (its STR and MAG scaling together).
  - Plain hits are ×1, Rising Ember's big hit ×2.6, Heartfire ×3 (the most).
  - Weak hits like Cinder Wheel's first spin are a little under ×1. The lowest is ×0.5.
  - Hovering Heat shows the chance for a plain hit.
- **The menu remembers each character's last command and skill.** Before, the cursor carried over from whoever acted
  last.
- **The hint line says why you can't pick something:**
  - "Needs 2 Focus (you have 0). Clean presses and clean blocks earn it."
  - "Silenced: no spells or songs right now."
  - "Unmasked: no new Marks right now."
  - "Needs 2 Resonance."
- **Volume levels.**
  - Sound and Music step from Off through 10% to 100% in Options. M and N still mute.
  - The healer's chimes now follow the Sound volume too.
- **Mute in background** (Options, on by default): the game goes quiet while you're in another tab or window.
- **Fullscreen:** F, or the new Options row.
- **Low health warning:** under 25% HP, a party member's name pulses red.
- **Options** has 14 rows now, so the panel is taller and the rows a little tighter.

### Pictures
- `docs/look/party/options-v0320.png`: the new Options.

### Checklist
1. Read the "Bigger ones" and "Design questions" in the audit doc and say which you want: gamepad, key remapping,
   showing the enemy's move name, retrying bosses, auto-battle, a KO mark.
2. Does the red pulse on low health catch your eye without being annoying?
3. Does F for fullscreen get in the way anywhere?

### Choices I made without you
- Low health means under 25%.
- Mute in background is on by default.
- Burn's strength factor stays between ×0.5 and ×3.

### Balance (Burn scaled by strength, 30 fights each, at 30% / 60% / 90% clean)

| Fight | v0.31.2 | Now |
|---|---|---|
| Golem, hero alone | 24, 30, 30 won · 54/32/22 s | 25, 30, 30 won · 54/32/22 s |
| Shell Beast, hero + mage | 2, 29, 30 won · 244/195/127 s | 2, 29, 30 won · 242/196/126 s |

- 27% of his hits in time burned (was 22%).
- Burn was 5% of all damage dealt.

### How it was checked
- `node tools/check.js` passes, and every script passes the syntax check.
- In the browser, by script:
  - the hero's menu row is kept when the mage acts, and both come back;
  - the reasons show for no Focus and for Silence;
  - Sound steps 100% → 90% → … → Off → 10%;
  - the Options rows are all there.
- Filmed Options.
- **Not checked:**
  - fullscreen and background mute by hand (a headless browser has neither);
  - the low-health pulse on film.


<a id="v0.31.2"></a>
## v0.31.2

## v0.31.2 · The hero's hits can Burn (2026-12-06)

You said: "Maybe hero can apply burn at a chance, increased by heat?"

### What changed
- **The hero's hits can set the enemy on fire.**
  - Each hit that lands in time (clean or good) has a chance to Burn.
  - The chance is 10%, plus 3% for each point of Heat: 10% with no Heat, 25% at half, 40% at full.
  - The roll happens before that hit adds its own Heat.
  - Luck is evened out like crits, so he won't go long without a burn, or burn on every hit.
  - His burn does 23 a turn per stack (a quarter of his STR, times 3), for 3 turns. It stacks up to 3.
- **Hover notes.** Hovering his Heat gauge now shows the current chance, e.g. "Heat 3/5 · 28% Burn chance". The solo
  panel's Heat gauge had no hover note before; now it does.
- **Glossary.**
  - The Heat page explains the Burn chance.
  - The Burn page adds "Armor doesn't block it."
- **`tools/check.js` now loads the glossary.** A typo in it broke the page during this build, and the check didn't see
  it.

### Pictures
- `docs/look/party/heat-burn-tip.png`: the Heat hover note with the chance.

### Checklist
1. Does the burn feel like it comes often enough at full Heat, or too often at none?
2. Should only clean presses be able to Burn?

### Choices I made without you
- The numbers: 10% base, +3% per Heat point.
- Good presses can Burn too, not only clean ones.
- Only the enemy he aims at can burn. Moves that hit every enemy don't burn the others.

### Balance (30 fights each, at 30% / 60% / 90% clean)

| Fight | Before | After |
|---|---|---|
| Pack, hero alone | 13, 29, 30 won · 53/42/26 s | 13, 29, 30 won · 53/42/26 s |
| Golem, hero alone | 23, 30, 30 won · 57/34/23 s | 24, 30, 30 won · 54/32/22 s |
| Shell Beast, hero + mage | 3, 29, 30 won · 244/214/130 s | 2, 29, 30 won · 244/195/127 s |

- Against the golem at 60% clean, 22% of his hits in time burned.
- Burn was 4% of all damage dealt.
- The effect is small and makes long fights a little shorter.

### How it was checked
- `node tools/check.js` passes. It now includes the glossary.
- The 25 status rule tests still pass.
- Burns were counted by Heat level in 30 golem fights.
- Filmed:
  - a hit at full Heat setting the golem burning (the BURN word, then the icon);
  - the Heat hover note.


<a id="v0.31.1"></a>
## v0.31.1

## v0.31.1 · Plain words in the glossary (2026-12-05)

You said: "poison is a bit cryptic. things should be written in a way that even an elementary/middle schooler can
understand the descriptions without much trouble. be straightforward".

### What changed
- **Every glossary page and hover note is rewritten**, all 41.
  - Short sentences and everyday words.
  - Plain phrases replace writerly ones: "at the start of each of its turns" instead of "as each of its turns begins",
    "Regen removes it" instead of "cancels it", "50% more" instead of "half again as much", "25% HP" instead of "a
    quarter of its health".
  - The game's own terms stay as they are: clean, good, Focus, crit, physical, magic, HP.
- **Poison:**
  - The hover note says "Takes damage each turn, based on max HP."
  - The page adds "Armor doesn't block it. Regen removes it."
  - Regen says "Heals each turn, based on max HP."

### Checklist
1. Read a few pages (Poison, Blind, Echoes, Finishers). Is anything still hard to follow?

### Choices I made without you
- I kept "physical" and "magic" rather than inventing simpler words for them.
- Where a page used to say "a third less" (Protect, Shell), it now just says "less", like Weakened and Vulnerable.

### Balance
No numbers changed.

### How it was checked
- `node tools/check.js` passes.
- Filmed the Poison glossary page and hover note.


<a id="v0.31.0"></a>
## v0.31.0

## v0.31.0 · The common statuses, ready for use (2026-12-05)

You said:
- "yeah lets have that sort of tooltip" (the damage per turn on Bleeding's hover note);
- "go look up status effects in other games like ff, dragon quest, etc and get the most common effects and put them in
  this game and in the glossary so we can use them in the future".

### What I looked at
Final Fantasy, Dragon Quest and Expedition 33 share a core set of statuses:
- Poison, Burn, Sleep, Paralysis or Stun, Freeze, Blind (Dazzle in DQ), Silence (Fizzle);
- Confusion, attack down, defence down (Sap), Doom;
- Regen, Protect, Shell, and getting back up once (Reraise, Auto-Life).

All of them are in the game now. I left out the gimmick ones (Toad, Mini, Petrify, Berserk, Charm, Reflect) for
later, along with a few others.

### What changed
- **Bleeding's hover note shows the damage per turn**, e.g. "Bleeding · 3 turns left · 40 a turn". Poison, Burn and Regen
  do the same.
- **15 statuses, usable by either side.** Nothing uses them yet. They are ready for enemies, spells, gear and boons.

  | Status | What it does |
  |---|---|
  | Poison | Loses 5% of its max HP as each of its turns begins. Regen and Poison cancel each other. |
  | Burn | Fire damage each turn, set by whoever lit it. A new burn adds to the old one, up to three. |
  | Sleep | Loses its turns and can't guard. A blow that lands wakes it (ticks don't). |
  | Stun | Loses its next turn and can't guard. |
  | Frozen | Loses its turns and can't guard. A physical blow shatters it for 1.5×. Spells don't break it. |
  | Blind | A blind party member's physical blow lands only on a clean press. A blind enemy's physical blows are stopped by any guard in time. |
  | Silence | No spells or songs. The basic attack still works, and an enemy uses a move that isn't a spell. |
  | Confused | Half its turns (luck evened out), it hurts itself and loses the turn. |
  | Weakened | Deals 30% less. |
  | Vulnerable | Takes 30% more. |
  | Doom | Falls when the count reaches zero. Revive still saves it. Bosses can't be doomed. |
  | Regen | Heals 6% of max HP each turn. |
  | Protect | Takes a third less physical damage. |
  | Shell | Takes a third less magic damage. |
  | Revive | Once: when it falls, it gets back up with a quarter of its HP and its harmful effects cleared. |

- **They fit the timing game.**
  - An enemy's blow that carries a status only lays it if you take the blow in full. A block or dodge in time stops it.
  - A party member's blow lays one on a press in time.
  - Mends that cleanse now clear every harmful effect.
- **What you see.**
  - A word when one is laid (only the first time, not on every refresh).
  - Numbers for each tick.
  - ASLEEP, FROZEN, STUNNED or SILENCED when a turn is lost.
  - SHATTER, AWAKE, DOOM or REVIVED when one ends.
- **New icons**, one light from the upper left like the others (`docs/look/party/status-icons-all.png`, all 26).
- **Crowded rows.**
  - When a row runs out of room it shows "+N", and hovering it names the rest.
  - The party panel has room for about two icons before the health numbers.
  - An enemy's row moves left rather than run off the screen.
  - With many effects, Analyze lists one line each, with its time left.
- **Glossary.** Effects now split into two tabs, Harmful and Helpful, so each list fits. Battle gets an "Effects from
  blows" page.
- **Frost Lance's water Echo** says CHILLED instead of FROZEN. It only pushes the turn back, and Frozen is now the
  status.

### Pictures
- `docs/look/party/status-icons-all.png`: every icon at 8×.
- `docs/look/party/fx-icons.png`: statuses on both sides, with "+N".
- `docs/look/party/fx-tip.png`: the "+2 more" note.
- `docs/look/party/fx-analyze.png`: Analyze, compact.
- `docs/look/party/glossary-harmful.png`, `docs/look/party/glossary-helpful.png`.

### Checklist
1. Are the icons clear at game size? Doom (skull), Stun (bolt) and Shell (violet shield) are the ones I'm least sure of.
2. Is anything common missing that you want early?
3. Do the timing rules feel right: guard to stop them, press in time to lay them?

### Choices I made without you
- **The set.** Toad, Mini, Petrify, Berserk, Charm and Reflect are left out for now.
- **The numbers.**
  - Poison 5% of max HP, Regen 6%.
  - Burn ¼ of the burner's better of STR and MAG, stacking ×3.
  - Weakened and Vulnerable 30%; Protect and Shell a third.
  - Frozen shatters for 1.5×. Revive brings back 25%.
  - Doom counts 3. Most last 3 turns; Stun 1, Frozen 2.
- **Decisive rules, no dice**, except Confused, which uses evened-out luck like crits.
- **Silence leaves the basic attack**, so a silenced mage can still do something.
- **Blind uses timing instead of a miss chance.** A blind party member must press clean. A blind enemy is stopped by
  any guard in time.
- **Statuses that change what a fighter does** (Weakened, Blind, Silence, Confused) count its actions. The others
  count its turns.
- **Bosses can't be doomed.** Kits can list other immunities (`immune: [...]`).

### Balance
- No move or enemy uses them yet, so fights are unchanged.
- Pack with the duelist at 30/60/90% clean: 10/30, 30/30, 30/30.
- Shell Beast with the duelist: 0/30, 15/30, 30/30.
- No presses judged differently.

### How it was checked
- `node tools/check.js` passes.
- 25 rule tests in Node all pass. They cover:
  - each tick, stacking and cancelling;
  - lost turns;
  - waking and shattering;
  - the damage multipliers;
  - Doom falling and boss immunity;
  - Revive once;
  - Silence in the menu;
  - Confused at about half;
  - no guard while asleep;
  - a clean guard stopping an inflict;
  - both sides of Blind.
- Filmed:
  - the hero laying Sleep on the golem (one SLEEP word, ASLEEP on its turn, and only the first hit's word);
  - the icon rows, the "+N" note, compact Analyze, and both new glossary tabs.
- Found and fixed while checking:
  - Burn did 1 damage when an enemy with no MAG lit it;
  - rows ran off the screen;
  - Analyze ran into the party panel.
- **Not checked:** by hand, and with any real move using them (none does yet).


<a id="v0.30.6"></a>
## v0.30.6

## v0.30.6 · Bleeding says what it means (2026-12-05)

You asked: "'the deeper the wound' means what exactly".

### What changed
- **Glossary › Effects › Bleeding** now says what was meant:
  - The blow that caused the wound sets how much each tick hurts, so a stronger blow leaves a worse wound.
  - A new wound starts the count again and keeps whichever tick is bigger.
- **Glossary › Characters › Duelist › Finishers:** Rend's wound hurts more for each Mark spent, and lasts a turn longer
  for each golden one.

### What the game does (unchanged)
- Rend's tick: a share of the duelist's STR, times the Marks spent (golden ones count double), at 70% on a good press.
- 3 turns, plus 1 for each golden Mark.
- A tick goes through Plate and DEF.

### Checklist
1. Does the Bleeding page read plainly now?

### Choices I made without you
None.

### Balance
No numbers changed.

### How it was checked
- `node tools/check.js` passes.
- The rule was read from the code before rewriting the text.


<a id="v0.30.5"></a>
## v0.30.5

## v0.30.5 · Anyone can bleed (2026-12-05)

You said: "enemies will def be able to apply bleeding later".

### What changed
- **Bleeding works on the party.** In the glossary it was already a general effect; now the game backs that up.
  - A bleeding party member shows the blood drop and its turns in the party panel, with the same hover note.
  - It ticks as their turn begins, through any defence, exactly like an enemy's.
  - If the last party member standing bleeds out, the fight is lost. Before, this would have hung the fight.
  - What the party bleeds no longer counts as damage dealt in the fight's stats.
- No enemy gives Bleeding yet. When one does, it only needs to set `target.bleed = { n, dmg, by }`.

### Checklist
Nothing to try by hand yet: no enemy bleeds the party.

### Choices I made without you
None.

### Balance
No numbers changed.

### How it was checked
- `node tools/check.js` passes.
- In the browser, by script:
  - A bleeding hero shows the drop with 2 turns.
  - Their turn ticks it (520 to 515 HP, 1 turn left) without adding to damage dealt.
  - The last hero standing bleeding out ends the fight as lost.


<a id="v0.30.4"></a>
## v0.30.4

## v0.30.4 · The glossary in tabs (2026-12-05)

You said: "some effects can be applied by enemies or other characters, so I want things to be general in the glossary
unless it's obvious for the character it'll only be them applying it, in that case there should be a separate tab for
characters and their specific effects too".

### What changed
- **Three tabs.** Switch with Left/Right, Q/E or Tab, or click a tab's name.
  - **Effects:** buffs and debuffs anyone could give or take. None of them names who gives it.
    - Harmful: Bleeding, Exposed, Slow.
    - Helpful: Haste, Braced, Ward, Ice ward, Blessed, Keen.
    - Defences: Evasion, Plate.
  - **Characters:** what only one party member has, a section each.
    - Hero: Heat.
    - Mage: Echoes, Sunder.
    - Duelist: Marks (golden ones included), Evasion pinned, Finishers (what Coup, Rend and Expose do with Marks),
      Unmasked.
    - Archer: Steady.
    - Healer: Resonance (and the Warm Lantern's glow).
  - **Battle:** Clean and good, Critical hits, Focus, Stagger and Broken, and a new Elements page.
- **General wording.** For example, Bleeding no longer says "Rend turns the duelist's Marks into wounds". It now says
  the target takes damage as each of its next few turns begins. What Rend does with Marks is under Duelist ›
  Finishers.
- **The party's gauges have hover notes.** Heat, Echoes, Steady and Resonance show their name, count and short line.
  G over a gauge opens its page under Characters, as Marks already did.
- G over any icon still opens the right tab at that entry.

### Pictures
- `docs/look/party/glossary.png`: Characters.
- `docs/look/party/glossary-effects.png`: Effects.
- `docs/look/party/glossary-battle.png`: Battle.

### Checklist
1. Is anything in Effects still too tied to one character, or anything in Characters that others may get later?
2. Are the tab names right (Effects / Characters / Battle)?
3. Do the character pages read plainly, especially Echoes and Finishers?

### Choices I made without you
- The general tab is called **Effects**, with three headings: Harmful, Helpful, Defences.
- **Effects:** Keen, Exposed, Bleeding, Blessed and the wards. Others could give these later.
- **Characters:** Evasion pinned and Unmasked. Pinned only comes from Marks, and Unmasked is his mask.
- Added a **Finishers** page, so Coup, Rend and Expose are explained in one place.
- Added an **Elements** page under Battle.
- Each character gauge has its own small icon in the list:
  - an ember for Heat;
  - a blue diamond for Echoes;
  - green and amber diamonds for Steady and Resonance.

### Balance
No numbers changed.

### How it was checked
- `node tools/check.js` passes.
- In the browser, by script:
  - Tab, Right, Left and E move between tabs.
  - Up wraps within a tab.
  - Clicking a tab name and clicking a row both select.
  - Opening at `steady` lands on Characters.
  - The party panel registers the hover notes for Heat, Marks, Steady and Resonance.
- Filmed each tab.
- **Not checked:** the Echoes note with the mage in a full party panel (same code path as the others).


<a id="v0.30.3"></a>
## v0.30.3

## v0.30.3 · a glossary, and short hover notes (2026-12-05)

You said: "some of those effects are so long, lets have a glossary/encyclopedia the player can reference to see
full descriptions of each while enemies and player tooltips etc have digestable sizes that don't feel cryptic and
AI written but straight to the point".

### What changed

#### Short hover notes
A hover note is now three things: the name, how long it has left, and a few plain words. For example, "Bleeding ·
3 turns left · Takes damage each turn." A small "G: more" sits in the corner.

| Effect | Note |
|---|---|
| Evasion | Can dodge physical hits. |
| Evasion pinned | No evasion left. Every hit lands. |
| Exposed | Can't dodge. |
| Bleeding | Takes damage each turn. |
| Marks | Lower its evasion. Finishers spend them. |
| Plate | Cuts physical damage. |
| Braced | Takes less damage until next turn. |
| Ward / Ice ward | Blocks damage until it breaks. / Blocks damage, then shatters back. |
| Blessed | Deals more damage. |
| Keen | Better crits. |
| Unmasked | Bigger crits. Can't lay Marks. |
| Haste / Slow | Acts more often. / Acts less often. |

The Analyze panel uses the same short lines.

#### The glossary
- **Opening it:**
  - press **G** in a fight, in town or between a run's fights;
  - or Options, then Glossary;
  - G while a hover note is showing opens it at that entry.
- **While it's open:** the fight waits.
- **Getting around:** arrows or a click choose; G, Esc or Shift close it.
- **The list**, down the left:
  - enemy effects;
  - party effects;
  - effects on either side;
  - battle rules (clean and good presses, Focus, stagger and Broken, critical hits).
- **The right side:** the chosen entry's icon and name, its short line, then the full explanation in plain sentences.
- **Adding more:** every entry lives in one file, `js/glossary.js`. A new effect gets one line there, and its icon,
  hover note and page all come from it.

### Pictures
- `docs/look/party/tooltip-short.png`: a short hover note.
- `docs/look/party/glossary.png`: the glossary open at Bleeding.

### Checklist
1. **Hover notes:** do they read straight to the point now, not cryptic?
2. **Glossary text:** is it right, and in a voice you like? Change any wording you want in `js/glossary.js`.
3. **Missing entries:** what else should it cover? For example each character's gauge (Heat, Steady, Resonance,
   Echoes), elements, or the archer's and healer's effects.

### Choices I made without you
- G opens it. It isn't used in a fight except by keyed moves, and G does nothing while those want their keys.
- Which entries are in it, and their wording.
- The fight waits while the glossary is open.

### Balance
No numbers changed.

### How it was checked
- `node tools/check.js` passes, and the changed scripts pass the syntax check.
- In the game in a browser:
  - the short hover note;
  - G over it opening the glossary at that entry;
  - the list and the entry page.
- Every page that loads `main.js` now loads `glossary.js` too.
- Film option `&gloss=id` opens the glossary at that entry.
- **Not checked:** how it feels by hand.


<a id="v0.30.2"></a>
## v0.30.2

## v0.30.2 · the party's buffs and debuffs as icons; the duelist's Marks beside his Focus (2026-12-05)

You said: "allies also need buffs and debuffs and make sure duelist marks are next to his focus", and "We don't need
specific numbers, just takes damage at the end of its next X turns. damage can scale so saying specific numbers
might be hard?"

### What changed

#### Party icons
In the party panel, each member's buffs and debuffs are icons after their name, with turns left. Hover any icon for
its note.

| Icon | Means |
|---|---|
| Steel shield | Braced |
| Stone shell (ice blue for an ice ward) | Ward |
| Gold star | Blessed |
| Violet crosshair | Keen (Expose's crit boost) |
| White half-mask with the violet line | Unmasked |
| Blue hourglass / gold chevrons | Slow / Haste (as on enemies) |

- The words "BRACED", "HASTE 2", "SLOW 1" and "BLESS 2" are gone. DOWN stays a word.
- With the hero alone, the same icons sit in the small slab above his panel (it used to say HASTE or SLOW).

#### The duelist's Marks beside his Focus
- His row now has a Marks gauge right of his Focus, where the archer's Steady and the healer's Resonance sit:
  - one diamond for each Mark he can lay;
  - lit violet for each Mark on the enemy carrying the most, gold for golden ones;
  - all of them flashing when the set is full.
- Hover it for the note.

#### Notes without numbers
- Bleed now says it "takes damage as each of its next 3 turns begins, through any defence". No damage figure, since
  damage scales.
- Evasion's note no longer gives a percentage either. Analyze still lists the enemy's EVA stat.
- Turn counts stay, as you described.

#### The hint line
The hint at the bottom ("Attack: Q as the needle crosses...") ran over the party panel's gauges. It now sits right
of the panel, and a long hint wraps onto a second line.

### Pictures
- `docs/look/party/party-icons.png`: the party panel with icons, the duelist's Marks beside his Focus, and the
  wrapped hint.
- `docs/look/party/party-icons-hover.png`: the note over his Marks gauge.

### Checklist
1. **Party icons:** do they read at a glance?
2. **Marks gauge:** is it where you meant ("next to his focus")?
3. **Bleed timing:** it ticks as the enemy's turn begins (as it has since v0.28.0). You wrote "at the end of its next
   X turns". Should it tick at the end of the turn instead?

### Choices I made without you
- The new icon designs.
- The Marks gauge counts the enemy carrying the most Marks.
- Bleed's note follows when it really ticks (as each turn begins), not "the end".

### Balance
No numbers changed.

### How it was checked
- `node tools/check.js` passes, and the changed scripts pass the syntax check.
- The party panel was filmed with every party status on and a hover note showing.
- **Not checked:** how it feels by hand.


<a id="v0.30.1"></a>
## v0.30.1

## v0.30.1 · clean strings never miss; buffs and debuffs as icons; Analyze (2026-12-05)

You said: "a perfect press string will never miss unless its scripted/a high evasion enemy (like the ones for the
fencer to specialize in)", and "having a lot of text on enemies wouldn't be good so for buffs and debuffs, lets use
icons, there can be an analyze button that lets you view enemies specifically and see their current buffs debuffs
more easily, but hovering over icons is enough too".

### What changed

#### A clean string never misses
- If every press of a move so far is clean, its blows can't miss an ordinary enemy.
- Only the evasive kind (their own EVA 30% or more, the enemies the duelist is for) can slip a clean string.
- A fight's script can also make a blow miss on purpose, for a story moment.
- Any press that isn't clean still faces the enemy's evasion, halved if that press itself was clean.

#### Icons instead of text on enemies
Under each enemy's gauges, after the duelist's Marks, a row of small icons, each with its turns left:

| Icon | Means |
|---|---|
| White feather | It has evasion |
| Grey feather crossed in violet | The Marks have taken all its evasion ("pinned") |
| Cracked violet shield | Exposed |
| Red drop | Bleeding |
| Blue hourglass | Slow |
| Gold chevrons | Haste |

- The "EVA n%" and "EXPOSED" words are gone.
- BROKEN stays as a word: it is the stagger callout, and the evasion icon hides while it shows.
- Bosses get the same row, Marks included, under their long bar.

#### Hovering
Hover the mouse over any icon, a Mark, or a Plate badge to see its name and what it does, with the numbers.

#### Analyze
- **Where:** a new command at the bottom of the menu. It costs no turn.
- **Controls:** pick an enemy with the arrows or a click; Space or Shift goes back.
- **The panel:** it opens at the top left so it doesn't cover the enemies. It shows the enemy's:
  - health, stagger and when it acts;
  - stats (STR, DEF, RES, SPD, and EVA and Plate if it has them);
  - weak points and resistances found so far;
  - every Mark, buff and debuff, with an icon and what it does.

### Pictures
- `docs/look/party/status-icons.png`: the icons over the Tusker and the Duskwings, the mouse over a Duskwing's
  evasion feather.
- `docs/look/party/analyze-panel.png`: Analyze on a Duskwing with 3 Marks.

### Checklist
1. **Icons:** do they read at a glance, and are the hover notes clear?
2. **Analyze:** does it show what you want to know? Anything missing?
3. **Gauges:** should BROKEN become an icon too, or stay a word?

### Choices I made without you
- The "evasive" line is 30% EVA.
- The icon designs.
- Analyze sits last in the menu and the panel opens at the top left.
- Only enemies get icons for now. The party's own Haste, Slow and Bless are still words in its panel. Say if those
  should become icons too.

### Balance
- Golem with evasion set high, 20 fights at 60% clean presses: how often the party's blows missed.

  | Golem's EVA | Area 1 party | With the duelist |
  |---|---|---|
  | 15% | 10 of 295 (was 18) | 1 of 727 (was 7) |
  | 40% | 53 of 325 | 15 of 744 |
  | 70% | 103 of 368 | 27 of 740 |

  At 40% and 70%, clean strings still face evasion, as asked, so those counts barely changed.
- The Tusker and Duskwings and Shell Beast results from v0.30.0 stand.

### How it was checked
- `node tools/check.js` passes, and every changed script passes the syntax check.
- In the game in a browser: the icons on three enemies and a boss, the hover note, and Analyze, with arrow keys and
  back.
- Film options added:
  - `&statuses=1` puts some buffs and debuffs on the enemies;
  - `&menu=analyze&aim=N` opens Analyze on enemy N;
  - `&tip=Title` puts the mouse over that icon.
- **Not checked:** how it feels by hand.


<a id="v0.30.0"></a>
## v0.30.0

## v0.30.0 · the duelist breaks guard: Evasion, and Marks on pressure points (2026-12-05)

You said: "the marks can be thought of piercing his enemy's weakness and exploiting weak points, but also making
them become less evasive because the hits are causing them to become less evasive cause their pressure points are
being hit? can we code that in and add evasion as a stat but for most enemies its negligible? and player chars dont
have it".

The idea: the mage answers armour (she breaks plates), and the duelist answers evasion (he finds the opening).

### What changed

#### Evasion (EVA), a new stat
- **Who has it:** enemies only. The party never has it.
- **What it does:** it's the chance, in %, that a party member's physical blow misses.
  - Blows that always land: spells that are mostly magic, heals, and the duelist's own cuts (he's the one who
    finds the opening).
  - A clean press halves the chance.
  - A broken (staggered) enemy has none.
- **Luck is evened out, as with crits:** no long runs of misses, and no long runs of lucky hits either.
- **On a miss:**
  - the enemy steps back out of the blow, with "MISS" over it and a whoosh;
  - no damage, no crit, and no stagger.
- **On screen:** under an enemy's gauges you see "EVA n%" if it has any. The text turns violet once his Marks start
  wearing it down.

#### Marks hit pressure points
- Each Mark on an enemy takes 20% of its evasion away (a golden Mark counts as two).
- A full set leaves it none. So he lays the Marks, and the whole party can land their hits.

#### Expose leaves it Exposed
- Spending Marks with Expose leaves the enemy **Exposed** for its next 2 turns: no evasion at all, even though the
  Marks are gone. Its gauge reads "EXPOSED", blinking violet.
- He still gets his crit boost from Expose, as before.
- Coup and Rend spend the Marks without this, so the evasion comes back.

#### Rend no longer breaks plates
Breaking plates is the mage's job now. Each golden Mark makes Rend's bleed last one turn longer instead.

#### Who has evasion now
| Enemy | EVA |
|---|---|
| Duskwing (a flier) | 15% |
| Sparring Golem, Tusker, Shell Beast | none |

The area 2 enemies, and the boss that asks all three equally, can lean on it more.

### Pictures
- `docs/look/party/gif/evasion-miss.gif`: the hero against a golem with 100% evasion (a filming option), his swings
  missing.
- `docs/look/party/evasion-marks.png`: one evasive golem's gauge, in three frames:
  - 60% at the start;
  - 0% once the duelist's Marks are on it;
  - EXPOSED after Expose.

### Checklist
1. **Readability:** do "MISS" and the step back read clearly? Is "EVA n%" under the gauges easy to follow?
2. **The rules:** a clean press halves evasion, and each Mark takes 20% of it away. Do those feel right?
3. **Rend:** is a longer bleed a good reward for golden Marks, now that it doesn't break plates?

### Choices I made without you
- Which blows can miss:
  - only physical ones (strength outweighs magic in the blow);
  - the duelist's own cuts never miss.
- The numbers: 20% per Mark, halved on a clean press, Exposed for 2 turns, Duskwing 15%.
- The bot now picks Expose more often against an evasive enemy.
- Archer arrows that miss still fly to the target. Only the hit, the number and the stagger are skipped.

### Balance (bot pressing cleanly 30% / 60% / 90% of the time)
- **Tusker and Duskwings, area 1 party:** 10/30, 29/30, 30/30 (with no evasion: 14/30, 29/30, 30/30).
- **With the duelist:** 11/30, 30/30, 30/30 (before: 10/30, 30/30, 30/30).
- **Shell Beast with the duelist:** 0/30, 15/30, 30/30 (v0.29.2: 0/30, 18/30, 30/30). Rend no longer breaks
  plates. Within the noise of this test.
- **Golem with evasion set high, 20 fights at 60% clean presses:** how often the party's blows missed.

  | Golem's EVA | Area 1 party | With the duelist |
  |---|---|---|
  | 40% | 53 of 325 | 15 of 744 |
  | 70% | 103 of 368 | 27 of 740 |

### How it was checked
- `node tools/check.js` passes, and every changed script passes the syntax check.
- Misses counted in bot fights (above).
- Filmed:
  - the hero's misses;
  - the "EVA n%" readout dropping as Marks go on, and "EXPOSED".
- Two filming options added to `tools/film.html`:
  - `&eva=N` gives every enemy N% evasion;
  - `&gilt=1` makes every sweep golden.
- **Not checked:** how it feels by hand.


<a id="v0.29.4"></a>
## v0.29.4

## v0.29.4 · Coup's wait at 0.75 s (2026-12-05)

You said: "try .75s" (after v0.29.3 added 1.5 s before Coup's burst).

### What changed
- The extra wait before Coup's burst is now 0.75 s, so the burst comes 1.41 s after the thrust lands (v0.29.3:
  2.16 s, v0.29.2: 0.66 s).
- He still stands with the cuts hanging, raises the blade slowly (now 0.4 s), then flicks, and everything bursts as
  the flick ends. He blinks home half a second later.
- The camera stays in close through the wait and pulls back after the burst, as in v0.29.3.

### GIF
`docs/look/party/gif/duelist-coup-flurry.gif` (remade, all five Marks golden).

### Checklist
1. Is 0.75 s the right wait?

### Balance
No damage changed (not re-run).

### How it was checked
- `node tools/check.js` passes.
- Filmed frame by frame: the wait, the raise, the flick and burst, and the camera pulling back.
- **Not checked:** how it feels by hand.


<a id="v0.29.3"></a>
## v0.29.3

## v0.29.3 · Coup's burst waits (2026-12-05)

You said: "i want that delayed slash to wait about 1.5s more seconds to really give it that dramatic feel".

### What changed
- **Coup's ending waits 1.5 s longer.**
  - After the thrust through and the skid, he stands still with every cut hanging over the enemy.
  - Then he raises the blade slowly (half a second) and flicks it across his body. Everything bursts as the flick
    ends, as before.
  - The burst now comes 2.16 s after the thrust lands (was 0.66 s). He blinks home half a second after it.
- **The camera stays in for the wait.** Before, it pulled back wide after the thrust and left him at the edge of
  the screen. Now it stays dark and close, drifts across to frame him and the enemy together, and creeps slowly in.
  It pulls back only after the burst.

### GIF
`docs/look/party/gif/duelist-coup-flurry.gif` (remade, all five Marks golden).

### Checklist
1. Does the wait feel dramatic, or does it drag? Say if it should be shorter or longer.
2. Is the slow raise before the flick right, or should he hold dead still until a sudden flick?

### Choices I made without you
- He stands still for the wait, then raises the blade slowly over its last half second.
- The camera creeps in during the wait.

### Balance
No damage changed. Only Coup's turn is 1.5 s longer, so the v0.29.2 results stand (not re-run).

### How it was checked
- `node tools/check.js` passes, and every changed script passes the syntax check.
- Filmed frame by frame: the wait, the slow raise, the flick and burst, and the camera pulling back after.
- **Not checked:** how it feels by hand.


<a id="v0.29.2"></a>
## v0.29.2

## v0.29.2 · the duelist, more dramatic, and golden Marks in gold (2026-12-05)

You said: "those are so much better and give him so much character - can we make them even a bit more dramatic and
fun", and "change colors of the animation based on how many oranges if it makes sense". I took "oranges" to mean the
golden Marks.

### What changed

#### Building Marks
- **Pirouettes speed up as he turns.** Each turn is quicker than the one before, the way a skater pulls in.
- **The axel goes higher and turns more:** a crouch, five flips in the air (it used to be two turns), and an
  upright landing on one leg.
- **Every builder ends on a flourish.** He whirls the blade overhead, then salutes. A glint and a "ting" mark the
  moment.
- **Sound and camera:**
  - a skate hiss under each glide;
  - the camera knocks in on each blink pass, harder on the spin cut, hardest on the axel landing.

#### The blink flurries
- **More passes, getting faster.** Coup has 7 (was 5), Rend 6 (was 4), Expose 6 (was 4). The gap between passes
  shrinks as the flurry goes on.
- **Coup's ending is bigger.** As the flick finishes and every cut bursts, you get:
  - a white flash, then a wash of violet (gold if most Marks are golden);
  - a wide ring along the floor and a second ring round the burst;
  - the camera knocked in hard, a glint off the blade and a heavier shake.
- **His skid** now hisses like a skate.

#### Colour by golden Marks
The share of golden Marks sets the flurry's colour. With 2 of 5 golden, the first 2 in 5 passes burn gold
(vanish, appear and hanging cut) and the rest stay violet. For Rend, the gold passes are gold-red. With all five
golden, the whole flurry is gold.

These also follow the share:
- the swirl round him while you press the keys;
- Coup's burst.

### GIFs (`docs/look/party/gif/`, remade)
- `duelist-skater-builders.gif`: Remise and Tierce.
- `duelist-coup-flurry.gif`: all five Marks golden, so you can see the gold.
- `duelist-rend-flurry.gif` and `duelist-expose-flurry.gif`: a normal mix, mostly violet.

### Checklist
1. **Builders:** do the speeding spins, the higher axel and the flourish make them more fun? Does the flourish
   make the builders too long?
2. **Flurries:** 7 passes for Coup: exciting, or too long?
3. **Coup's burst:** big enough now? Too bright?
4. **Gold:** does the gold share read? Lay a few golden Marks (press in the middle of the window), then spend them.

### Choices I made without you
- "Oranges" read as golden Marks.
- Gold passes come first in the flurry, then violet.
- Coup's wash of colour turns gold only when at least half the Marks are golden.
- How many passes each flurry has, and the flourish at the end of every builder.

### Balance (bot pressing cleanly 30% / 60% / 90% of the time)
The damage over each flurry is split so the totals stay close to before.
- **Tusker and Duskwings with the duelist:** 10/30, 30/30, 30/30 (same as v0.29.0).
- **Shell Beast with the duelist:** 0/30, 18/30, 30/30 (v0.29.0: 0/30, 21/30, 30/30). Within the noise of this
  test.

### How it was checked
- `node tools/check.js` passes (every move's timing rules included), and every script passes the syntax check.
- I filmed these frame by frame:
  - the builders;
  - Coup with a normal mix of Marks, then with all golden (new film option `&gilt=1`);
  - the burst.
- **Not checked:** how it feels by hand, and the sounds (I can't hear them).


<a id="v0.29.1"></a>
## v0.29.1

## v0.29.1 · the duelist, matched to your reference sheets (2026-12-05)

You said: "those look so good, here are some references to further enhance those" (four sheets: skating moves,
the blink flurry, effects, idle and victory). Then: "i want the move to have him dash through and then kind of like
stop himself, and then flick the sword and when the sword flick finishes, it times with the explosion of the
omnislash particles", and "flick the sword across the body".

### What changed

#### Poses, from the skating sheet
| Pose | Before | Now, as on the sheet |
|---|---|---|
| Arabesque (the glide) | Deep crouch, chest low | Up on a straight standing leg, the back leg out level behind, arms spread wide both ways |
| Pirouette | Arms out, both feet down | Up on one toe, the other foot drawn up to the knee, arms out wide |
| Axel | Both legs hanging | The front knee tucked up, the blade held upright before the chest |
| Landing | Deep crouch | Upright on one leg, the back leg out behind, arms wide |
| Sit spin | Dagger back | Both blades forward, parallel |
| Ballestra | Far arm curled up | Far arm out straight behind, the dagger back |
| Flourish (new) | | Standing tall, the blade whirled overhead, a hand on his hip |

The rig can now lift the front foot too, for the tucked knee.

#### Effects, from the effects and flurry sheets
- **Hanging cuts:** long thin diamonds, needle-fine at both ends with a white core. They shatter into small diamond
  shards and gold flecks.
- **Vanish:** a four-point star, diamond shards and speed streaks running back from where he stood.
- **Appear:** a small star with shards drawn in.
- **Spin ring:** it breaks into shards as he comes out of the spin.
- **Glide trail:** small ice spikes thrown up along the floor (was a flat streak).
- **The charge:** ribbons of violet swirl round him while you press the keys.
- **Coup's burst:** rays, shards and chunks of rock thrown out of the enemy.

#### Coup's ending, as you described
1. The thrust goes through and he carries on past.
2. He digs in and skids to a stop, leaning back, the front heel ahead, the free arm out. Frost and dust come up
   along the floor.
3. He straightens and brings the blade up before him.
4. He flicks it across his body, to point down behind him. The burst of every hanging cut lands on the frame the
   flick finishes. Both the raise and the flick hold the arm straight, the blade carrying on the arm's line (you:
   "the arm brought out further than awkwardly curved at the elbow").
5. He blinks home.

#### Idle and victory, from the idle sheet
- **Idle:** now and then he puts two fingers to the mask and sets it straight.
- **Victory:** the salute, a pirouette, the blade whirled overhead, and a skater's finish: up on the front foot, the
  back foot crossed behind on its toe, the dagger hand flung high, chin up.

#### Fixes
- The spin ring, glide trail and leap dust were drawn about 17 pixels too high. They used the row he stands on at
  home, not the row he is drawn on while attacking.
- The slow-motion contact is dimmed further.

### GIFs (`docs/look/party/gif/`, remade)
`duelist-coup-flurry.gif`, `duelist-skater-builders.gif`, `duelist-rend-flurry.gif`, `duelist-expose-flurry.gif`.

### Checklist
1. **Coup's ending:** does the skid read as him stopping himself? Is the flick across the body crisp, and does the
   burst feel locked to it?
2. **Glide and pirouette:** closer to the sheet?
3. **Victory:** win a fight. Does the skater's finish suit him?

### Choices I made without you
- How long the skid and the flick take (the burst comes 0.66 s after the thrust lands).
- Which idle and victory poses from the sheet to use. The bow and the look over the shoulder are left out for now.

### Balance
No numbers changed, so the v0.29.0 results stand (not re-run). With the duelist: Tusker and Duskwings 10/30, 30/30, 30/30; Shell Beast 0/30, 21/30, 30/30.

### How it was checked
- `node tools/check.js` passes, and every script passes the syntax check.
- The new poses were drawn on a pose sheet beside the reference.
- Remise, Coup (thrust, skid, flick and burst) and the effects were filmed frame by frame.
- **Not checked:** the victory on screen (my contact-sheet tool doesn't draw it), and how it feels by hand.


<a id="v0.29.0"></a>
## v0.29.0

## v0.29.0 · the duelist: a fencer on ice, and blink flurries (2026-12-05)

You said: "i want his swings to be inherently different from the hero, so maybe more of a fencer? but stylish,
like a fencer mixed with an ice figure skater where they do spins and such", and "for the spending marks, i want
it to be more epic as in like, omnislash type style move if possible! teleporting and slashing at high speeds etc.
this character should be 'style, the character' and not a lamer."

### What changed

#### Building Marks: a fencer on ice
The hero hews in big arcs. The duelist now glides, spins and thrusts, the whole body in one line:

| Move | What his body does | What it leaves |
|---|---|---|
| **Glissade** | Slides in low, then out along the blade on one leg, the other raised high behind him (a skater's arabesque), the far arm swept back. | A bright streak along the floor behind him, frost flecks. |
| **Pirouette** | Up on his toes, chin up, arms out, turning (he flips to face the other way and back, 4–7 times), arms pulled in to turn faster, then out of it in one flat cut. | A ring of light round his waist as he turns, sparkles. |
| **Sit spin** | Down on one heel, the other leg out straight, spinning low, then up into the cut. | A low ring. |
| **Ballestra** | A skimming hop in, then down into the deepest lunge, the far arm curled up behind him the fencer's way. | The needle of light through the enemy. |
| **Axel** | Crouches, jumps and turns twice in the air with the blade held close, and lands cutting on one foot, the back leg swept up, arms flung wide. | Dust both ways, a ring, frost thrown up, a downward shake. |

| Move | Now |
|---|---|
| **Passata** | Glissade, pirouette, ballestra, axel (the axel lays the Mark). |
| **Remise** | A long glissade, then a long pirouette (3½ turns). |
| **Tierce** | Ballestra, sit spin, axel (the needle bar's moving mark is unchanged). |

The press timing is the same as before.

#### Spending Marks: blink flurries
After the key string, he vanishes and cuts through the enemy from every side. Each blink leaves violet shards where
he was and a flash where he comes out, and his afterimages trail between them. Each pass leaves its cut hanging in
the air across the enemy.

| Move | The flurry | The finish |
|---|---|---|
| **Coup** | Five passes: through from the front, back through from behind, straight down from above, up from under it, and down through on the slant. The cuts build into a star. | He blinks back before it, draws back, and the slow-motion thrust goes clean through. He ends behind it with his back to it, flicks the blade down, and every hanging cut bursts at once. Then he blinks home. |
| **Rend** | Four slanting passes in red, high to low, crossing into two X's. | He pirouettes in front of it, the X's tear open, and the spinning cut lands in slow motion. |
| **Expose** | He blinks to each side and sets the point in: before it, behind it, from above, before it again. A star where each goes in. | A hop and the deepest lunge into the middle, in slow motion. |

- The damage is split over the flurry. Most of it is still in the last blow, which takes the Marks, so the
  totals are close to before.
- He blinks home at the end instead of walking through the enemy. If the mask goes back on, he does that once home.
- The slow-motion contact was washing the screen white: its lights are now dimmed while the slow motion is on.

#### For the art: reference prompts
`docs/look/duelist/reference-prompts.md` has four prompts for reference sheets:
1. a fencer-meets-figure-skater move sheet;
2. an 8-panel blink-flurry sequence;
3. an effects sheet (hanging cut lines, vanish and appear shards, a spin ring, a glide trail);
4. a showman idle and victory sheet.

The poses here are my own first pass. Once a sheet arrives I'll match it.

### GIFs (`docs/look/party/gif/`)
- `duelist-skater-builders.gif`: Remise and Tierce.
- `duelist-coup-flurry.gif`, `duelist-rend-flurry.gif`, `duelist-expose-flurry.gif`.

### Checklist
1. **Remise and Tierce:** does it read as a fencer on ice? Is the pirouette's flipping convincing as a spin, or does
   it need a front/back view drawn?
2. **Coup:** does the flurry feel like an omnislash? Too long or too short? The flick with his back turned: stylish
   enough?
3. **Rend and Expose:** different enough from Coup and from each other?
4. **The flash at the slow-motion contact:** better now?

### Choices I made without you
- Which spin or jump goes in which move, and how many turns.
- Spins are drawn by flipping him to face the other way and back (he has no front or back view yet).
- Feint, Estoc and Blade Waltz (the Arts he can swap in) are unchanged for now.
- The flurry's shape for each move (5 passes for Coup, 4 for Rend and Expose).
- Blinking home at the end.

### Balance (bot pressing cleanly 30% / 60% / 90% of the time)
- **Tusker and Duskwings with the duelist:** 10/30, 30/30, 30/30 (same as v0.28.2).
- **Shell Beast with the duelist:** 0/30, 21/30, 30/30 (v0.28.2: 0/30, 17/30, 30/30).

### How it was checked
- `node tools/check.js` passes (every move's timing rules included), and every script passes the syntax check.
- The new poses were drawn on a pose sheet:
  - the arabesque leg was hidden under the coat tails, so it is now drawn over them;
  - the pirouette's arms-out pose was stiff, so it now leans back with the chin up and the far arm high.
- Passata, Remise, Tierce, Coup, Rend and Expose were filmed frame by frame.
  - Fixed after filming: a stray sword blur on each blink, the white-out flash, and Expose's wind-up leaving the
    slow motion's frame.
- **Not checked:** how it feels by hand.


<a id="v0.28.2"></a>
## v0.28.2

## v0.28.2 · whole-body cuts, and the mask at home (2026-12-05)

You said: "i want him to take his mask off AFTER he gets back, so he can take a few seconds to play his
animation ... swing his arm off to the side and then put the mask on from that, and then taking it on can be the
same but reverse", and "i dont like the poke poke style, make his attacks be cool and flashy even when apply
marks, like put his whole body into it".

### What changed

#### No more pokes: four whole-body cuts
The thrusts are gone from his Mark builders. They are made from four new cuts, each with its own arc and a trace
on the ground:

| Cut | What his body does | What it leaves |
|---|---|---|
| **Pirouette** | Turns on his front foot, low, the blade sweeping round flat at waist height. | A flat ring and dust at his feet. |
| **Rising crescent** | Crouches, then cuts up and leaves the ground with the blade over his head. | Sparks thrown upward off the blade. |
| **Flèche** | Throws his whole weight forward, back leg straight, chest low, the point far out. | A long needle of light through the enemy and a jolt. |
| **Leaping cut** | Crouches, jumps high with the blade up behind him, and comes down on the enemy. | Dust both ways where he lands, a ring and a downward shake. |

Each cut has three strong poses (gather, strike, follow-through), and his hips, lean, head and feet all move.

| Move | The cuts |
|---|---|
| **Passata** (basic) | Pirouette, rising crescent, flèche, then the leaping cut (only the leap lays a Mark, as before). |
| **Remise** (2 Marks) | Flèche, then pirouette. |
| **Tierce** (3 Marks) | Rising crescent, pirouette, leaping cut. The needle bar's moving mark is unchanged. |

Same timing windows and damage as before, so it should press the same.

#### The mask, at home
- **Off:** after the move that lays the fifth Mark, he walks home first. Then his hand goes to his face, pulls the
  mask away and swings it out to his side, holding it there a moment before lowering it. The ring of light, sparks
  and "CRIT DMG +40%" come at the moment he pulls it off. It takes about 2 seconds.
- **On:** the same in reverse. When a finisher spends the last Marks while he is unmasked, he walks home, swings
  his arm out to the side with the mask in hand, brings it up across to his face and sets it on. The violet glint
  and "MASK ON" come as it touches.
- The mask is drawn in his hand while he holds it.

### GIFs (`docs/look/party/gif/`)
- `duelist-marks-build-and-spend.gif` (remade): Remise and Tierce with the new cuts, the mask coming off at home,
  the golem countered, then Coup and the mask going back on at home.
- `duelist-mask-off-on.gif` (remade): close on him at home, off then on.

### Checklist
1. **Passata, Remise, Tierce:** do the cuts feel like he's putting his body into it? Are any too slow or too floaty
   (the leap especially)?
2. **Mask off at home:** is about 2 seconds the right length, or should it be snappier?
3. **Mask on:** does the arm swinging out, then up to the face, read as the reverse?

### Choices I made without you
- Which cuts go in which move, and the order (Tierce ends on the leap as its big one).
- Feint, Estoc and Waltz (the swap-in Arts) and the finishers' strikes are unchanged. Say if those should get the
  same treatment.
- Both mask moves take about 2 seconds after he is home.

### Balance (bot pressing cleanly 30% / 60% / 90% of the time)
- **Tusker and Duskwings with the duelist:** 10/30, 30/30, 30/30 (same as v0.28.1).
- **Shell Beast with the duelist:** 0/30, 17/30, 30/30 (v0.28.1: 0/30, 20/30, 30/30). Within the noise of this
  test; no numbers were changed.

### How it was checked
- `node tools/check.js` passes, and every script passes the syntax check.
- Passata was filmed frame by frame: the pirouette, the rise into the air, the flèche and the leap all read, and
  the blade stays above the floor.
- The mask off and on were filmed at home frame by frame: hand to face, pull, swing out, hold, lower; and in
  reverse.
- **Not checked:** how it feels by hand.


<a id="v0.28.1"></a>
## v0.28.1

## v0.28.1 · the duelist's finishers: charge-up, then slow motion (2026-12-05)

You said: "some sort of response when pressing the key correctly", "make the keys a bit easier to read", "make
their animations look epic with slow-mo/tasteful visual effects", "a gif of creating and consuming marks", "a
mask off/mask on transition gif", "I don't want it to say the damage formula", and "i want the chargeup to be
at the start, so maybe the camera zooms into him ... he takes a pose, and then we do the charge up (gotta press
the buttons within 5s or something)".

### What changed

#### All three finishers charge up first
- **Coup, Rend and Expose all work the same way now.** You press all the keys at the start; then the strike plays
  out with nothing to press. (In v0.28.0, Rend and Expose were timed presses.)
- **The charge-up:**
  1. He draws the blade back along his cheek where he stands.
  2. The camera closes in on him and the stage dims.
  3. The keys come up over him.
  4. Light gathers on him as you press, and grows with each right key.
- **Time:** 2 seconds plus about a third of a second per key, at most 5 seconds. That is 3.1 seconds for 3 keys,
  4.2 for 6 and 4.9 for 8. (It was 2 to 3.6.)

#### A response on every right key
- **Sound:** a bright tick, one note higher each key up the string. The last key adds a chord. A wrong key buzzes.
- **On the key:** it flashes white, a square of light opens around it, and four sparks jump off its corners.
- **On him:** a flare at the blade (gold while your presses are on golden Marks), and the light on him grows.
  The last key bursts in a ring.
- **Easier to read:** the keys are spaced further apart (24 pixels instead of 19).

#### The strike, in slow motion
Once the keys are in, he goes in, and as he strikes:
1. **The slow motion starts:** the clock slows to under a third, the camera pushes in, and the stage darkens.
2. **The Marks are drawn in:** each one lights where it sits over the enemy, then flies down to the point he will
   strike. A ring closes on that point and a light grows there.
3. **The clock comes back up into the blow, then holds a moment on contact:**
   - a short white flash, then the Marks' colour (gold if any were golden) washes over the stage;
   - a ring for the Marks, sparks, and a shake.
4. **Then each move has its own finish:**

| Move | Its finish |
|---|---|
| **Coup** | The point goes clean through and out the far side, with a gold thread beside it for golden Marks. |
| **Rend** | The second cut crosses the first, both burning red, and red runs off the cross. |
| **Expose** | The guard cracks open in lines from the point, and the light of each Mark flies back into him. |

- Only when there are Marks to spend. With "reduced motion" set, the camera stays still.

#### Mask off, mask on
- **Off:** five Marks, then he flicks it off. **The "wacha!" word is gone** (you meant the motion should feel that way). In its place the flick has more snap: a ring of light out from his face, sparks spinning off the mask, a faint violet flash and a small jolt. "CRIT DMG +40%" still shows.
- **On (new):** when a finisher spends the last of his Marks while he is unmasked, his free hand brings the mask
  up and sets it on his face before he walks home. A soft violet glint, a low chime and "MASK ON".
- If his 3 turns run out first, it still just goes back on, as before.

#### No damage formulas
- The move card in the menu no longer shows "75% STR, then 90% STR". It keeps the tags (speed, element, target)
  and what the move does.
- Notes with numbers were reworded in plain words for every character. For example, "Heals 220% MAG" is now "A
  strong heal", and "+35% each" is now "harder for each".
- The menu's damage estimate for the aimed enemy is still there. Say if that should go too.

### GIFs (`docs/look/party/gif/`)
- `duelist-marks-build-and-spend.gif`, at real speed:
  1. Remise lays 2 Marks.
  2. Tierce lays 3 more (the mark moves on the bar), and he unmasks.
  3. The golem attacks and is countered.
  4. Coup: the charge-up, the key string, the slow-motion strike, and the mask going back on.
- `duelist-mask-off-on.gif`: the mask coming off, then going back on.

### Checklist
1. **Coup, Rend or Expose with Marks on the enemy:**
   - Does the zoom and stance make the charge-up feel like a moment?
   - Is the time fair? Is the response on each key enough?
2. **The slow-motion strike:** epic, but not too long? Is the flash too bright?
3. **Mask on:** does his hand setting it back read clearly?
4. **The menu card without the scaling:** is anything missing that you'd want to know?

### Choices I made without you
- Rend and Expose became key strings, so every finisher works the way you described.
- The string's time (2 seconds plus a third of a second per key, at most 5).
- The slow motion: the clock slows to 0.3 for about a second of real time, then speeds back into the blow and
  holds for a moment on contact.
- The key sounds (a rising pentatonic run).

### Balance (bot pressing cleanly 30% / 60% / 90% of the time)
- **Tusker and Duskwings with the duelist:** 10/30, 30/30, 30/30.
- **Shell Beast with the duelist:** 0/30, 20/30, 30/30.
- The same as v0.28.0. The longer time only matters to someone pressing slowly.

### How it was checked
- `node tools/check.js` passes, and every script passes the syntax check.
- Coup and Rend were filmed in real time, frame by frame:
  - the slow motion, the zoom, the Marks flying in and the hit all show;
  - the zoom was too weak at first, so I raised it;
  - the flash was too strong at first, so I softened it.
- The mask off and on were filmed.
- **Not checked:** how it feels by hand, and the key sounds (I can't hear them).


<a id="v0.28.0"></a>
## v0.28.0

## v0.28.0 · the duelist builds Marks, then spends them (2026-12-05)

You said: "once an enemy reaches max marks ... the mask comes out and he gains a crit damage", "a single target
focused character", "HOW he uses the marks can be the difference maker", "2 mark application moves, one that
gives 2 marks, one that gives 3 marks", and for spending, "the Auron idea of you have a string of buttons and you
gotta press them all in the right order ... If you can't press them all in the right order within the time
limit, it deals reduced damage."

### What changed

#### A bug fixed first
- **Q did nothing by hand on his sweep** in v0.27.1 and v0.27.2. The game only listened for Q on keyed moves and
  spells. The bot presses straight into the fight, so my tests never noticed. It works now.

#### Building Marks: three sweeps
All three use the needle bar. A clean Q lays a Mark, and the gold core lays a golden one (worth 2). A good press
hits but lays nothing.

| Move | Focus | Marks | How it plays |
|---|---|---|---|
| **Passata** (basic) | 0 | 1 | Four thrusts. Only the last lays a Mark, so the gold core shows on that one only. |
| **Remise** | 1 | 2 | Two slow swings. The gold core is wide (55% of the clean window). |
| **Tierce** | 2 | 3 | Three quick swings, and **the mark moves**: left, then right, then near the middle. Narrow gold core (30%). |

- The marks still to come show as dim notches on the bar, so you can glance ahead.
- **Answering "the space for the golden mark can change based on the move":** yes. Each move sets its own core
  size, and Tierce also moves where on the bar you must press.

#### Spending Marks: three ways
| Move | Focus | What the Marks become |
|---|---|---|
| **Coup** | 2 | **A key string.** He stands en garde while a row of Q/W/E/R keys shows over him, with a draining bar under them. Press them in order. The last key sends him in for the thrust at once. The string has 3 keys, plus 1 for every 2 Marks spent (up to 8), and about a third of a second per key. A wrong key flashes red and costs only time. If time runs out, the thrust still lands, at 50% of a full string plus up to 30% more for the keys you got. +35% damage per Mark (golden counts 2). A full string on 4+ Marks is a sure crit. |
| **Rend** | 2 | **Bleed.** A cut across and a cut back. The enemy bleeds as each of its next 3 turns comes, through any armour (a drop and the turns left show under its bars). **Each golden Mark breaks one shell plate.** |
| **Expose** | 1 | **Crits.** CRIT +8% per Mark and CDMG +15% per golden Mark, for his next 2 attacks. |

#### The mask
- **Five Marks on one enemy:** he takes the mask off ("wacha!", then "CRIT DMG +40%"). While unmasked his crits
  hit 40% harder, and his builders are locked.
- **The mask goes back on** as soon as no enemy carries his Marks ("MASK ON"), or after 3 of his turns at most.
- So the loop is: build to five, unmask, then spend the Marks while the crit damage is up.

#### Single target
- Crescent Veil (his sweep through every enemy) is out of his list for now, as you said.
- His kit is Remise, Tierce, Coup, Rend and Expose. In the Arts list he can swap in Feint, Estoc or Blade Waltz,
  carrying 5 at a time.
- A loadout saved before this version is reset to the new five.
- The skill menu labels the kind of press: **SWEEP** or **KEYS**.

Pictures in `docs/look/party/`:
- `14-coup-key-string.png`
- `15-tierce-moving-mark.png`
- `16-rend-bleed.png`
- `17-duelist-skills.png`

### Checklist
1. **Spar with the duelist** (Yard, or 1–4 on the practice map). Q should work on his attack now.
2. **Tierce:** can you follow the mark as it jumps? Is it too fast? Remise should feel like the calm one.
3. **Coup's string:** is the time fair? Too many keys at 5 Marks? Should a wrong key cost more (end the string,
   or take time off)?
4. **Unmask, then spend:** does the crit damage boost feel worth building toward? Does the mask coming back
   when the Marks are spent feel right?
5. **Rend on the Shell Beast** with golden Marks: plates breaking, and the Bleed through its armour.

### Choices I made without you
- Passata lays only one Mark (on its last thrust), so the two new moves are where Marks really come from.
- All the numbers: core sizes, Tierce's three places, Coup's key count and time, the Bleed and Expose amounts,
  and +40% CDMG unmasked.
- A wrong key in the string costs only time.
- The unmasked limit is 3 turns, as I proposed.
- Feint, Estoc and Waltz also count as builders, so they are locked while he is unmasked.

### Balance (bot pressing cleanly 30% / 60% / 90% of the time)
- **Tusker and Duskwings with the duelist:** 11/30, 30/30, 30/30 (v0.27.2: 17/30, 30/30, 30/30). These come from
  different test fights, so the low end is about the same.
- **Shell Beast with the duelist:** 0/30, 20/30, 30/30 (v0.27.2: 0/24, 13/24, 24/24). Rend's plate-breaking and
  Bleed help there.
- At 90% he unmasks about 3 times in the Shell Beast fight. A full string on 5 Marks with 2 golden hit the
  practice golem for 674 as a sure crit.

### How it was checked
- `node tools/check.js` passes (every move's timing rules included), and every script passes the syntax check.
- Coup, Tierce and Rend were filmed frame by frame:
  - the key string fills gold and stays where it is while he dashes in;
  - Tierce's three marks sit where they should;
  - the Bleed drop counts 3 → 2 with its tick number.
- **Not checked:** how it all feels by hand, and Expose on film (it ran in the bot fights without trouble).


<a id="v0.27.2"></a>
## v0.27.2

## v0.27.2 · the icons redrawn with care, golden Marks (2026-12-05)

You said: "could they be lined up a bit better/evenly? the boons look a bit sloppy - please make sure they are
as cared about as the character art", and for the duelist: "make him apply marks on the q press, and if you
land it in a certain small, perfecto zone, you get a golden mark instead of a normal purple mark? that way the
'E out' isnt needed".

### What changed

#### The boon icons, drawn like the characters
- **One light, the same for all 61.** The light comes from the upper left, as in the character art (the
  sprite library's rules).
  - Each colour is a short ramp of five tones. Shadows lean toward plum and lights toward cream.
  - Every part gets a lit edge on its upper left and a shaded edge on its lower right.
  - Fire makes its own light, so it is left as drawn.
- **Outlines in colour, never black.** Each outline is the darkest tone of the part it borders, a little
  lighter on the lit side. Each icon also casts a small shadow down and to the right.
- **Lined up evenly.** Each icon is centred on its tile by its own edges, so none sits in a corner.
- **Redrawn:** 29 of them, with solid two- and three-pixel shapes instead of one-pixel lines, and at the
  same size as the rest. They come from shared parts, so the swords and diamonds match across icons:
  - one sword shape for Keen Edge, Riposte, Riposte Primer, Glass Edge and Patient Blade;
  - the duelist's diamond for Flourish, Executioner, Gilded Edge and Golden Hour;
  - also new: the dice, coins, scythe, wall, tuning fork, notes, feather, gauntlet, bow, kindling, the slash
    and drop, the shards, the hourglass and the price tag.
- **The tiles** are a little bigger (23 pixels), lit along the top and left, with the gold or ember cut along
  the bottom. They line up in an even grid in the run panel, five to a row.
- Pictures: `docs/look/boons/1-all-icons.png` (every icon at 5×) and `2-shop.png` (in the game).

#### The duelist: golden Marks, no E
- The sweep stays: the needle swings faster each time, and you press Q as it crosses the middle. Four thrusts;
  the last is heavier.
- **What each press lays on the enemy:**

  | Press | Result |
  |---|---|
  | In the gold core | a **golden Mark** (a gold burst, a chime, "PERFECT") |
  | In the violet band | a **purple Mark** |
  | Good, outside the band | a hit, but no Mark |
  | Miss | the string ends |

- The bands are coloured by what you'd get, and are drawn at the needle's real speed.
- **A golden Mark counts as two** when a finisher such as Coup spends them.
- **No E, nothing banked and nothing lost.** Marks go onto the enemy as you land them.
- **Above the bar:** the enemy's five Mark places, gold first, then purple, then empty.
- **When the enemy carries all five Marks,** he takes his mask off as that move ends ("wacha!"). He then fights
  unmasked for his next turns, with his Mark-building moves locked, as before.
- **His two boons changed to fit:**
  - **Gilded Edge** (was Hedge): the gold core is half again as wide.
  - **Golden Hour** (was All In): golden Marks count as three instead of two.
- Pictures: `docs/look/party/12-duelist-sweep.png` and `13-duelist-golden-mark.png`.
- "As many as you can within a time frame" is saved for a later, stronger move, as you said.

### Checklist
1. **The icons** (`1-all-icons.png`). Say which still look off. In the game, do they line up evenly in the
   shop rows and the run panel?
2. **Spar with the duelist.** Can you see the gold core well enough to aim for it? Does a golden Mark feel
   like a reward (burst, chime, "PERFECT")? Does filling all five Marks and unmasking happen at a good pace?

### Choices I made without you
- The core is the middle 40% of the clean window. A golden Mark counts as 2. Good presses lay no Mark.
- **The unmasking now comes from filling the enemy with Marks.** The finish that used to trigger it is gone.
- Four thrusts instead of six, a little stronger each (0.72 STR, the last 1.25), so he deals about what he
  did before.
- The ramps and the redrawn icons.

### Balance (bot pressing cleanly 30% / 60% / 90% of the time)
- **Tusker and Duskwings with the duelist:** 17/30, 30/30, 30/30 (before this change: 18/30, 30/30, 30/30).
- **Shell Beast with the duelist:** 0/24, 13/24, 24/24. Hard without the mage, as before.
- **He unmasks** about once a fight.

### How it was checked
- `node tools/check.js` passes, and every script passes the syntax check.
- Every icon was looked at in a sheet at 4× to 8× size, and the shop was screenshotted.
- The sweep was filmed frame by frame.
- **Not checked:** how it feels by hand.


<a id="v0.27.1"></a>
## v0.27.1

## v0.27.1 · boon icons, 17 more boons, the duelist's sweep (2026-12-05)

You said: "add even more boons, also design a small little icon for each too fitting to the game artstyle"
and, for the duelist, "like tidus? where the mark goes back and forth and you gotta time it in the center,
but it gets faster and faster? or maybe as many as you can get within a time frame?"

### What changed

#### An icon for every boon (61 in all)
- **Style:** 15 × 15 pixel pictures drawn the same way as the map's stop icons. They use a warm palette with
  a dark ink line round each shape and sit on a charcoal slab. The slab's bottom edge is **gold** for a boon
  and **ember** for a rare one.
- **Character colours:** boons for one character use that character's colour (violet duelist, moss archer,
  amber healer, blue mage). The rest stay in the hero's warm colours.
- **Where they show:** on the boon choice rows (reward, treasure, shop) next to the name. The description now
  wraps onto two lines instead of running off the row.
- **The run panel** shows your boons as a grid of icons (five to a row, up to 15) instead of a list of names.
  Holding one twice shows x2.
- Pictures:
  - `docs/look/boons/1-all-icons.png` (every icon, with its name);
  - `2-shop.png` and `3-reward.png` (the icons in the game).

#### 17 more boons

**For everyone**

| Boon | Tier | What it does |
|---|---|---|
| Blood Price | 1 | A crit restores 3% of your health, once an action. |
| Rattling Guard | 1 | Perfect blocks stagger the attacker twice as much. |
| Barbed Guard | 1 | A blow you block in time cuts the one who struck for a quarter of it. |
| Tailwind | 1 | Any Haste you earn lasts one action longer. |
| Layered Wards | 1 | Every ward is a third stronger. |
| Patient Blade | 1 | After a Brace, your next action deals 40% more. |
| Ember Tithe | 1 | A quarter more gold from fights and chests. |
| Pilgrim's Purse | 1 | Boons in shops cost a fifth less. |
| Grief into Fire | 2 | When a hero falls, the others gain 2 Focus and deal 20% more for the rest of the fight (party only). |
| Mercy Stroke | 2 | Blows on an enemy below a quarter of its health deal 40% more. |
| Loaded Dice | 2 | A dare: everyone gets CRIT +12%, but blows that don't crit deal 10% less. |

**For one character**

| Boon | Tier | For | What it does |
|---|---|---|---|
| Wildfire | 1 | hero | A blow that gets through knocks off half as much Heat. |
| Wellspring | 1 | mage | Starts each fight holding an Echo of water. |
| Calm Breath | 1 | archer | A missed release halves her Steady instead of losing it all. |
| Well-worn Mask | 1 | duelist | Puts his mask back on a turn sooner. |
| Harmony | 2 | healer | A song answered all clean gives every hero 1 Focus. |

#### The duelist's string is now a sweep, like Tidus
- A needle swings back and forth across a bar above him. **Press Q as it crosses the middle.** Each crossing
  is one thrust, and **each swing is faster than the last** (half a second at first, under a third of a
  second by the sixth).
- The bright band in the middle is the clean window and the dim band the good one. Both are drawn at the
  needle's speed, so they show the real timing. The good band is wider on the side the needle comes from,
  because the game allows an early press more slack than a late one.
- Where each Q stopped the needle flashes a moment: white for clean, lilac for good, red for a miss.
- **Unchanged:** E beside the bar from the fourth thrust (FINISH, safe), a miss loses the banked Marks, six
  thrusts at most, and unmasking after a finish.
- Picture: `docs/look/party/12-duelist-sweep.png`.

### Checklist
1. **Look at every icon** in `docs/look/boons/1-all-icons.png`. Say which don't read, or which you'd draw differently.
2. **On a run:** are the icons in the shop and reward rows big enough? Is the icon grid in the run panel
   better than the list of names? (You lose the names there; they still show where boons are offered.)
3. **Spar with the duelist.** Can you follow the needle? Does it speed up enough, or too much? Is the clean band
   wide enough to hit by eye?

### Choices I made without you
- The look of every icon and of the slab, and the switch from names to an icon grid in the run panel.
- The 17 boons' names and numbers.
- **Of your two duelist ideas:** I built the sweep that gets faster for his Mark building. That keeps your
  Q-then-E press-your-luck exactly as it was; the sweep just replaces the frame that used to close on the key.
  I kept "as many as you can within a time frame" for his **unmasked** move (see the chat): he'd spend his
  Marks in a burst, one strike for each press in the centre before time runs out.

### Balance
- **Duelist:** the bot (pressing cleanly 30% / 60% of the time) wins 18/30 and 30/30, the same as before the sweep.
- **New boons, with the duelist and healer** (5 of 16 won at 30% clean with no boon): Grief into Fire and
  Tailwind 7, Blood Price, Barbed Guard and Mercy Stroke 6.

### How it was checked
- `node tools/check.js` passes, and every script passes the syntax check.
- The icons were checked in a sheet at 5× size. The shop and reward screens were screenshotted. The sweep was
  filmed frame by frame.
- **Not checked:** how the needle feels by hand.


<a id="v0.27.0"></a>
## v0.27.0

## v0.27.0 · victory poses, the duelist's gamble, the healer's songs, 14 new boons (2026-12-05)

Double-click `index.html`. Quickest way in: **Town → The Yard → Spar: with the Duelist / with the Healer**.

### What changed

#### Victory poses
- Each of the five has a motion that ends in a pose, played when a fight is won (a quarter second apart, so
  they don't all move at once):
  - **Hero:** a low sweep up over his head, then the blade laid back over his shoulder.
  - **Mage:** she throws the book up, catches it and hugs it, with a hand up by her face.
  - **Duelist:** a flourish and a salute, then the point flicked down and a hand on his hip.
  - **Archer:** she looses an arrow at the sky, then lowers the bow along her leg.
  - **Healer:** one toll of the bell, the lantern lifted high, then held close.
- **The Party screen** no longer has the standing portraits. Your party plays its victory motions there at
  twice the size, each time you open it; someone who has just joined does theirs at once.
- Pictures: `docs/look/party/8-victory-poses.png`, `11-victory-in-fight.png`, `7-party-screen.png`.

#### The duelist: Passata, his press-your-luck string (his basic attack)
- **Q on each thrust**, up to **six**. Each clean thrust banks a Mark (the diamonds under him; "n / 6" counts
  the thrusts).
- From the **fourth thrust**, an **E: FINISH** key appears beside the Q:
  - **E** cashes out safely: a heavier finishing thrust, more for every banked Mark, and the Marks are laid
    on the enemy. Pressed in its window it can't miss.
  - **Q** keeps going, but the window shrinks: the 4th is 90% of normal, the 5th 80%, the 6th 70%.
- **Missing a key** breaks the string and loses every banked Mark ("n MARKS LOST").
- **Reaching the sixth thrust** in time is the best result: the strongest finish and one bonus Mark.
- **The cap**, so a good player can't run away with a boss:
  - six thrusts at most;
  - +15% to the finish per banked Mark;
  - an enemy carries five Marks at most;
  - the windows tighten as you go.

  A perfect string is worth about twice a safe one, not ten times.
- **After a finish he takes the mask off**: a "wacha!" with a sparkle. For three turns he is **unmasked**:
  - Feint, Estoc and Passata are locked (the menu marks them "UNMASKED");
  - his basic attack is a plain chain with no Marks.

  That plain chain is a **stand-in** until you pick his unmasked press style (see the chat).
- Picture: `docs/look/party/9-duelist-string.png` (Q, Q + E FINISH, the finish, the unmasking).

#### The healer: call and answer, on real bells
- **Every move of hers is a song:**
  - her bell plays a short rhythm (LISTEN, the bells above her light one by one);
  - a two-beat count-in (READY);
  - you **ring the rhythm back from memory** (ANSWER, Space or the left button on each note).
- Each move has several rhythms and picks one at random, so you have to listen each time.
- **The bells are tubular bells from the music library**, each note at its own pitch. A clean answer adds a
  glockenspiel an octave up. If the samples can't load, the old synthesised bell plays instead.
- **She is support now.** Clean answers build **Resonance**, and her heals cost it:

  | Move | Cost |
  |---|---|
  | Mending Light | 2 Resonance |
  | Benediction | 4 Resonance |
  | Vigil | 5 Resonance |
  | Lantern's Blessing | 2 Focus |
  | Dazzle | 2 Focus |

  - Her basic, **Lantern Song**, is a light attack that builds Resonance.
  - She no longer mends someone every turn for free (that comes back only with the Warm Lantern boon).
  - The menu shows the cost as amber diamonds with "NEED n".
- Picture: `docs/look/party/10-healer-song.png`.

#### Also
- The healer's hood is up and the archer's hair is redrawn (both in v0.26.1).
- Tidebreak spreads its blows at random over the party (v0.26.1).

#### Boons (14 new, 45 in all)

Ideas taken from Expedition 33's Pictos, Dead Cells, Slay the Spire and Darkest Dungeon. The names, numbers
and how each works with the presses are ours.

**About how you play (offered with any party)**

| Boon | Tier | What it does | Where the idea came from |
|---|---|---|---|
| Unbroken Rhythm | 2 | Every clean press in a row, by anyone, adds 2% to every blow the party lands, up to 20%. A miss, or a blow that gets through, ends it. A **RHYTHM n +x%** count shows at the top while it runs. | clean-defence stacks (Pictos), combo meters |
| Second Wind | 2 | Once a fight, each hero lives through the blow that would fell them, with 1 health. | Pictos' last-stand saves, Darkest Dungeon's death's door |
| Shell of Will | 1 | Brace also wards a tenth of your health until your next turn. | Slay the Spire's block |
| Riposte Primer | 2 | After a counter, the one who countered deals 30% more with their next action. | Pictos' perfect-parry rewards |
| Glass Edge | 2 | A dare: the party deals 30% more, but every timing window is a fifth narrower. | Darkest Dungeon's quirks, Spire's curses-for-power |
| Shatterpoint | 2 | Breaking an enemy gives whoever broke it 2 Focus and doubles the Marks on it. | Pictos' break effects |
| Opening Bell | 1 | Each hero's first attack of a fight deals 25% more. | Pictos and Spire openers |
| Reaper's Due | 1 | Felling an enemy gives 1 Focus and restores 5% of your health. | Dead Cells' kill triggers |
| Back to the Wall | 2 | Below a third of their health, a hero deals 35% more. | low-health risk builds (Pictos, Dead Cells) |
| Covering Call | 1 | When one hero counters, everyone else gains 1 Focus (only offered with a party). | Darkest Dungeon's party synergies |

**For one character (offered only while they're in the party)**

| Boon | Tier | For | What it does |
|---|---|---|---|
| Banked Fire | 1 | hero | Starts each fight with 2 Heat. |
| Hedge | 1 | duelist | Finishing his string early with E keeps 1 more Mark. |
| All In | 2 | duelist | Reaching the sixth thrust lays 2 more Marks, and the finish lands a fifth harder. |
| Perfect Pitch | 1 | healer | A song answered with every note clean gives 1 more Resonance. |

- **Warm Lantern** (healer) is reworded to what it does now: "Each of her turns, her lantern mends whoever
  is lowest, more for each Resonance she holds."

### Checklist

1. **Win a fight.** Do the five victory motions read as each person? Is anyone's pose dorky?
2. **Gate → Party.** Do you like the party doing their victory motions there instead of standing still?
3. **Spar with the duelist.** Is Q, Q, Q, then the "Q or E" choice clear? Does pushing to six feel tense?
   Does a lost string hurt enough? Is the unmasking cute?
4. **Spar with the healer.** Can you follow the bells? Is the count-in long enough? Are the bells loud
   enough over the music?
5. A healer fight: does she feel like support now, or too weak? (Heals have to be built up to.)
6. Boons on a run: do Unbroken Rhythm's count and Glass Edge's narrower windows feel good, or just stressful?

### Choices I made without you

- Every victory motion and pose, and the Party screen layout (twice the size, standing on the floor of the box).
- The duelist's string: six thrusts, E from the fourth, windows of 90/80/70%, +15% per Mark, one bonus Mark
  for reaching six, unmasked for 3 turns. The basic attack while unmasked is a stand-in.
- The healer's rhythms (2 to 5 notes depending on the move), the notes they ring, the count-in, the costs in
  Resonance, and making Lantern Song her basic attack.
- Every new boon's name, number and tier.

### Balance (the bot presses cleanly at 30% / 60% of the time; Tusker and Duskwings, 20 to 30 fights)

- **Duelist (with the hero):** won 18/30 at 30% clean, 30/30 at 60%. The bot cashes out half the time.
- **Healer:** 23/30 and 30/30, but fights last longer (95 s vs 71 s with the duelist).
- **Trios:** mage + healer 15/30 and 30/30; archer + healer 22/30 and 30/30.
- **Boons, with the duelist and healer** (8 of 20 won at 30% clean with no boon):
  - Second Wind: 14 of 20 (the strongest);
  - Back to the Wall: 11;
  - Unbroken Rhythm, Reaper's Due, Glass Edge: 10 each.

  The bot can't feel Glass Edge's narrow windows, so that boon is harder by hand than this shows.
- **Shell Beast with the mage:** 1/16 at 30% clean, 15/16 at 60%, 16/16 at 90%. Still hard.

### Not built yet

- **The duelist's unmasked press style.** Waiting on your pick (see the chat).
- **The tutorial** for his string, with zoom-ins and freeze frames.
- **FFX-style swapping** ("everyone can be swapped"). Next.
- **The archer and healer's own area**, where they join together. Later.
- **Ultimates.** You said to review them once every character's press type is settled.

### How it was checked

- `node tools/check.js` passes. Every new boon was run in bot fights and seen to fire: the streak reaching 13,
  Second Wind saving heroes, All In filling Marks to the cap.
- The string, the songs and the victory poses were filmed and checked frame by frame.
- **Not checked:** the bell sound. It can't be heard in a test run, so the volume and the bells' timing
  against the music are untested.


<a id="v0.26.1"></a>
## v0.26.1

## v0.26.1 · your first answers on the party (2026-12-05)

- **Tidebreak is spread over the party.** It crashes down where it reared and throws a ball of brine at each
  of you standing (at least two), each at someone picked at random: with the hero and the mage the split is
  1 and 1, or 2 and 0. A red mark on the floor shows who each is coming for; each is guarded by that person.
  It no longer leaps across the court. Each ball is a little over half the old single blow (two on one person
  is about the old hit). Bot, with the mage, 16 fights: 1 won at 30% clean, 15 at 60%, 16 at 90%.
- Tail wheels: already +10% per whole plate (no change). Wisp Bolts still break no plates.
- **The healer has her hood up.** **The archer's hair** is redrawn in sharper, separate locks.
- **The duelist unmasked** is drawn in every pose (`docs/look/party/3-duelist-unmasked-poses.png`); the game
  can show either face, ready for a mask stance once his presses are settled.
- Pictures you asked for: `4-searing-brand.png`, `5-twin-embers.png` (hero's new moves), `6-gate.png`
  (the Gate now: no portraits) and `7-party-screen.png` (where the portraits show).

Waiting on you: the press types for the duelist and the healer, and the FFX-style swapping (see the chat).


<a id="v0.26.0"></a>
## v0.26.0

## v0.26.0 · three new party members, loadouts, companion gear, more boons (2026-12-05)

Double-click `index.html`. The quickest way to meet the new three: **Town → The Yard → Spar: with the
Duelist / Archer / Healer** (the last three rows). Each is a practice fight with that character at your side.

You said: "continue even past the boss - after you finish start developing boons, different skills and
ultimates, the overall equipment too and any quality of life it's missing. and new characters. can go ahead
and develop all three planned characters and give moves". This build is that. Nothing here has had your eye
yet, so the list of choices I made without you is long (bottom of this page).

Pictures: `docs/look/party/1-party.png` (the four companions close up) and `2-<who>-poses.png` (every pose).

### What changed

#### Three new characters

Each has a basic attack, four or five skills, an ultimate, a gauge of their own, their own colour of
effects, damage-number style, cut-in portrait and Gate portrait.

- **The Duelist** (violet, 440 health). Fights with a rapier; per-hit presses like the hero, but quicker and
  lighter. Clean cuts leave **Marks** on an enemy (violet diamonds under its bars). **Coup** spends them: more
  damage for each Mark. Skills: Feint (1), Coup (2), Blade Waltz (3), Crescent Veil (3). Ultimate: Last Curtain.
- **The Archer** (moss green, 420 health). **Hold and release**: hold the key as she draws, let go as the
  arrowhead flares. Shots in time build **Steady** (green diamonds by her name), each point adding to her next
  shots and her crit chance; a missed release drops it. Skills: Pinning Shot (1), Gale Shot (2),
  Heartseeker (3), Arrow Rain (3). Ultimate: Falling Star.
- **The Healer** (amber, 460 health). Carries a lantern staff. Her presses are **bell tolls on the beat**:
  each toll in time adds **Resonance**, and Resonance makes her mends bigger. Her lantern also mends the party
  a little every turn. Skills: Mending Light (2), Benediction (3, everyone), Lantern's Blessing (2, a ward),
  Dazzle (2, her one attack skill), Vigil (4, raises the fallen). Ultimate: Daybreak.

#### Party picking

- **Gate → Party**: choose up to two companions from the mage and the new three. The hero always goes.
- Fights with three heroes have tougher enemies than fights with two (more health and strength), tuned so a
  trio wins about as often as a pair.

#### Skills and ultimates (loadouts)

- **Gate → Arts**: the hero and the duelist now have more skills than slots. Pick four.
- New: **Searing Brand** (hero, 2 Focus, the second cut shoves the enemy down the turn order), **Twin Embers**
  (hero's second ultimate: two heavy cuts instead of the long chain), **Estoc** (duelist: cuts through part of
  the Shell Beast's plates and leaves a Mark).

#### Equipment

- Every party member has their own three slots. **Gate → Outfitting** switches whose gear you are looking at.
- Eight new weapons, two for each companion: Feathered Primer and Runed Grimoire (mage), Tusk-hilt Foil and
  Talon Estoc (duelist), Hidebound Bow and Tusk Recurve (archer), Dusk Lantern and Runed Lantern (healer).
  A new weapon goes straight to its owner when crafted. Armour and charms fit anyone.
- A companion who joins mid-run comes in with the gear they wear at the Gate.

#### Boons (16 new)

- For everyone: Campfire Tales, Trail Bread, Thick Hide, Marching Song.
- For how you play: Deep Breath (Brace heals), Hammer Wrist (counters stagger more), Opening Gambit (first
  clean blow on each enemy crits), Hot Streak (a crit gives Focus), Slipstream (a dodge gives Haste), Stone
  Guard (perfect blocks heal).
- For one companion, offered only when they are in the party: Flourish and Executioner (duelist), Held Breath
  and True Flight (archer), Evensong and Warm Lantern (healer).

#### Quality of life

- The Yard lists three spar fights and says what each companion's presses are.
- Hint lines under the prompt for the archer's hold and the healer's tolls.
- The reward screen and run panel list every party member's health.

### Checklist

1. **Yard → Spar: with the Duelist.** Does he look right standing next to the hero? Do Feint → Coup read as
   "set up, then finish"? Are the violet Marks under the enemy easy to see?
2. **Spar: with the Archer.** Is hold-and-release comfortable? Is it clear when to let go (the arrowhead flares)? Does the
   arrow leave the bow and land where it should?
3. **Spar: with the Healer.** Do the bell tolls feel like a beat? Is it clear who got healed and by how much?
4. Each one's ultimate (fill Focus to 6): Last Curtain, Falling Star, Daybreak. Modest enough for a first
   ultimate, grand enough to be worth it?
5. **Gate → Party**: pick two, set out. Does the Gate still read well with the longer list of rows?
6. **Gate → Arts**: swap Searing Brand or Twin Embers in for the hero and try them.
7. **Gate → Outfitting**, then the Forge: craft a companion weapon and check it lands on the right person.
8. A run with a trio: is it too hard, too easy, too long? With the healer, fights are safe but slow.
9. The Shell Beast with the duelist or archer and no mage: is it fair? (Estoc is meant to be the duelist's
   answer to the plates.)

### Choices I made without you

Say which to keep, change or throw out.

**Characters**
- The duelist uses look A of the two drafts from v0.25.0. You never picked between A and B.
- The archer and the healer are women, drawn from the drafts in `docs/look/portrait-prompts.md` §7. Their
  faces, hair, clothes and colours are mine and unapproved.
- Colours: duelist violet, archer moss green, healer amber. Hero stays ember red, mage stays blue.
- The healer is **not** a charging caster like the mage; she presses on the beat. The archer holds and
  releases. I wanted each of the five to feel different in the hands.
- The three gauges (Marks, Steady, Resonance) and every number on every move.

**Structure**
- The three new characters are open to pick as soon as area 1 is cleared. That is a stand-in: your plan has
  each area introduce one member and teach them (area 2 the duelist). No story scenes for them exist yet.
- The Yard spars are open from the start, so you can try them without clearing anything.
- Party is the hero plus up to two. Enemy scaling for three heroes is my tuning.
- Only the hero and the duelist have alternates to choose in Arts so far (three new moves in all). The mage,
  archer and healer have fixed kits.

**Equipment and boons**
- The eight weapon names, their stats and what they cost in materials.
- Every new boon's numbers.
- At the Gate, the party portraits are hidden when the row list is long (they did not fit). They show in
  Party and Arts.

**Balance, from the bot (it presses cleanly 30% of the time)**
- Tusker and Duskwings, wins out of 30: hero alone 14, with mage 21, duelist 21, archer 20, healer 24.
- Trios: mage + duelist 17, archer + healer 23, mage + healer 22.
- Shell Beast: every companion can win it at 60% clean presses. Without the mage or the healer it is not
  winnable by a 30% player, which is as intended for a boss whose answer is the mage.
- The healer makes fights long. I left it; you may want her mends smaller or her damage higher.

**Not built**
- Burdens (harder-run options), area 2, and any story for the new three.
- Still waiting from v0.25.0: your verdict on the Shell Beast fight.

### How it was checked

- `node tools/check.js` passes (the old fights' numbers are unchanged).
- Every move of the three was filmed and looked at frame by frame; Gate, Party, Arts, Forge, Yard and reward
  screens were screenshotted.
- I could not play it by hand. Feel of the presses, sound levels and anything that only shows in motion are
  unchecked.


<a id="v0.25.0"></a>
## v0.25.0

## v0.25.0 · the Shell Beast, area 1's boss (2026-12-05)

Double-click `index.html`. In a practice fight press **4** for the Shell Beast (with whoever is in your
party), or play a run to its end: the boss at the top of the map is now the Shell Beast, not the Golem and
Tusker stand-in.

You said: "id like you to plan out and start building the rest of what we have planned and just keep going".
This is the first piece: the boss whose moves you approved, built as a fight. Films of three moments are in
`docs/look/boss1/fight/`.

### What changed

- **The Shell Beast is the boss of area 1,** with its own theme (Plates Close, and The Shell Breaks from half
  health). It drops its own parts (Shell Scale, Tide Plate, Brine Heart) and the Shell Beast Crest.
- **Four plates.** Each whole plate takes 30 off the physical half of every blow, 120 with all four. A clean
  cut of the hero's chain does about 100 before that, so he scratches it until the shell is opened. The fire
  half of his blows still gets through. The plates show on its body and as four pips under its health.
- **Sunder.** Frost Lance breaks 2 plates when every key was clean, 1 otherwise. Storm Lattice breaks 1, only
  when every key was clean. Wisp Bolts break none. Shards fly off the shell and a tag says how many broke.
- **Plate up.** With two or more plates broken it spends a turn growing them all back (never twice running).
- **Two acts.** Act 1: Shear, Snapjaw, both tail wheels, Brine shot. From 60% health: Maelstrom joins, and
  Tidebreak comes every few turns.
- **Tidebreak is the stagger check.** On one turn it rears up where it stands and holds there. Its next turn
  is marked red on the turn strip. Fill its stagger before then and it crashes down and loses the turn. If you
  don't, it throws itself across the court onto one of you, and the floor cracks.
- **Deepwake, once, at half health.** Its plates lift open for the whole move and stay open until its next
  turn, so every blow bites as if the shell were gone. Then they slam shut.
- **The tail wheels hit 10% harder for each whole plate,** so breaking plates takes the sting out of them.
- **A boss bar.** Its name, health (with a mark at half), stagger and four plates sit in one long bar under the
  turn strip, with the Plate it has now at the right.
- **It is announced.** Its name crosses the stage as the fight opens, and DEEPWAKE as that move begins.
- **The Archive shows more.** Each monster's page now lists its six elements: weak, resists, plain, or `?`
  for one you haven't tried on it yet. A plated monster's page shows its plates and that Sunder breaks them. A
  long move list (the boss has ten) sits in two columns, and the met and felled tally moved up beside the name.
- **Its own sounds:** a roar, a hiss before each bite, its jaws clapping shut, its plates grinding, its weight
  landing.
- **The brine ball's water** (the wisps, the spit, the splash on him) is drawn in the beast's dark tones, like
  the ball.

### Choices I made where you hadn't answered (say and I'll change them)

- Tidebreak hits one of you, not the whole party.
- The open plates after Deepwake are a window to punish it.
- The tail wheels hit harder with more plates whole.
- Tidebreak rears up at home and leaps the whole way, instead of walking over first. It had to hold the pose
  between turns, and holding it out in the middle of the court moved it about when its target changed.
- Numbers: 9000 health (14400 with the mage in the party, as every enemy scales), STR 30, stagger 60, weak to
  storm.

### Check

- [ ] Does it feel like a boss: long enough, dangerous enough? (The bot wins 51 of 60 at 60% clean presses
      in about 3.5 minutes of fight time, before menu time. At 30% clean it wins 10 of 60.)
- [ ] With the plates up, does the hero feel held off without feeling useless?
- [ ] Is breaking plates with the Lance satisfying? Should Wisp Bolts break one too?
- [ ] Tidebreak: is one round enough time to break it? Is the red mark on the strip clear?
- [ ] Deepwake's open plates: do you notice the window?
- [ ] Do the new sounds fit it?
- [ ] The boss bar: is it readable, and in the right place?
- [ ] The Archive: after a fight, does the Shell Beast's page show what you learned of its elements?

### For your eye: the duelist

First look drafts of area 2's new member are in `docs/look/duelist/` (two looks, masked and unmasked, five
poses). Nothing is built on them. The questions are in that folder's README.

### Not done, not checked

- I could not play it by hand: everything was checked by the press bot and by films of bot fights.
- The towering pose reaches the blurred band at the top of the screen.
- When the party falls while it is reared up, it stays reared up on the DEFEATED screen for a moment.
- No camera move for Deepwake or the boss's entrance (only the name banners).
- The new parts aren't used by any recipe yet.
- A hero fighting it alone (no mage) can still win by breaking it with stagger; that fight wasn't tuned.
- Plate on an ordinary enemy isn't built: it has no design yet and would change fights you already approved.
- The Brine jet stays in the code and isn't used.
- `node tools/check.js` passes (37 moves, no press judged differently); the older fights' numbers are unchanged.


<a id="v0.24.1"></a>
## v0.24.1

## v0.24.1 · the campfire at a rest (2026-12-05)

Double-click `index.html`, start a run and stop at a rest. Or open `tools/camp.html` to watch the camp alone
(`tools/camp.html?ui=1` shows it with the rest screen over it).

You said: "id love if we could have an animated scene where the current played characters in the party and
resting around a campfire in a sort of relaxed, evening, scene with the fire nice and cozy, lighting them up",
then "its nice, fix hero's eyes, and make it more more more cozy, lots of detail, this one is a bit boring".

### What changed

- **A rest stop is a camp at night.** Behind the REST title and its two choices, whoever is in your party sits
  round a fire under the stars. The fire lights everyone pixel by pixel: warm on the side facing it, cool
  moonlight on the far edge. Its light flickers.
- **The hero** sits on a log with his forearms on his knees and rubs his hands now and then. His sword is set down
  against the log. Every so often he glances across at the mage. His eyes are fixed: his head no longer tips
  (that dropped a row of his face), and his irises are a deeper red so the firelight doesn't smear them.
- **The mage** sits with her grimoire open on her lap, turns a page now and then, and looks up from it.
- **The camp:** a tent with its door open and bedding inside, a lantern on a pole, a candle in a jar by her books,
  a kettle steaming at the fire, two fish roasting on sticks, a firewood stack and a chopping block with a hatchet,
  bedrolls, mugs, her satchel, a path worn from the tent, wildflowers, ferns, mushrooms, fireflies, smoke, stars
  that twinkle, a crescent moon and pines behind.
- **The fire is calmer** (you: "its cozy, fire could be a little calmer"). Its light breathes slowly instead of
  jittering, the flames move at about half the speed and sway less, the embers glow and fade more slowly, and
  fewer sparks lift off.
- The camp is only seen at a rest; there are no changes to fights or the map.

### Check

- [ ] Do the hero's eyes read right now?
- [ ] Cozy enough? Is anything too busy, or still too bare?
- [ ] Does the fire's light on the two of them feel warm?
- [ ] Is the fire calm enough now, or too still?
- [ ] Do the hero and the mage read as sitting and relaxed?
- [ ] Anything you'd want added (a third seat ready for the duelist, food, music from someone)?


<a id="v0.24.0"></a>
## v0.24.0

## v0.24.0 · songs for the map's stops, and the choir in tune (2026-12-05)

Double-click `index.html`, or listen to them all on `tools/music.html` (new group: THE MAP).

You said: "the wound opens choir sounds a little flat tho", then "could use a map theme too/shop theme/etc. when
going through non-fights on the area map", and "more piano could be good for calmer themes".

### What changed

- **The choir is in tune.** Measured note by note, the choir recordings were up to 37 cents flat (a third of
  a half step). Each is now corrected, and they play within 3 cents. That's every song with the choir: The Wound
  Opens, Cinderfall and the placeholder bosses' phase 2s.
- **The map keeps "The Road Out"**, its marching main theme. Stopping somewhere now changes the music:
  - **Rest · "Embers Low"**: solo piano by the fire in 3/4, the cello taking the tune the second time round.
  - **Event · "Something on the Road"**: a quiet piano ostinato, a shakuhachi calling, a temple bell; the piano
    finds the ember motif and the last chord turns hopeful before it loops.
  - **Shop · "A Wayside Stall"**: bouncing piano, a clarinet selling, a bassoon haggling, a woodblock.
  - **Treasure · "Something Bright"**: a short jingle when a chest opens, then quiet while you choose.
- A fight's rewards and the map itself keep the road music.

### Check

- [ ] The Wound Opens: does the choir sound right now?
- [ ] Rest: is the piano the right kind of calm?
- [ ] Event: mysterious enough, or too quiet?
- [ ] Shop: cheerful without being silly?
- [ ] Treasure: is the jingle too long or too short?
- [ ] Moving between the map and a stop: do the crossfades feel smooth?


<a id="v0.23.1"></a>
## v0.23.1

## v0.23.1 · the name in the Crowned logo (2026-12-05)

Double-click `index.html`.

Shown three looks for FALLEMBER (`docs/look/logo/compare.png`), you chose: "A · Crowned".

**The title only.** Nothing else changed.

### What changed

- The block letters are gone. The name is now engraved roman capitals in gold, with a fine rule beneath and a
  small ember star at its middle. It's drawn as pixels at the game's own size, so it stays crisp.
- It fades in with the picture as before, settles a few pixels, then breathes slowly.
- Made by `tools/mklogo.py` (all three looks, and the chosen one into `js/logo-data.js`). To rename the game,
  change `NAME` there and run it again.
  Picture: `docs/look/v0.23.1-title-crowned.jpg`.

### Check

- [ ] Does it sit right over the party? Size, height, brightness.
- [ ] The ember star: keep, or make it glint now and then?


<a id="v0.23.0"></a>
## v0.23.0

## v0.23.0 · a Final Fantasy-style score, and the name on the title (2026-12-05)

Double-click `index.html`. To hear every song on its own, double-click `tools/music.html`.

You asked: "same music phisolophy but make it more final fantasy esque? study ff music, especially games like
FFX, FF14, FF16, FF9, FF7 (and the remakes) and design music in that sort of way. i like the first light,
that's a good way to keep the vibe." And: "id like the games name to be put across once we come up with it
maybe.. Fallember".

**Sound and the title only.** Fights are unchanged. `node tools/check.js` runs as before.

### What changed

- **The study and the plan:** `docs/plan/09-music.md`. It covers what each of the five scores does, what
  hyuugame takes from them, and the song list. The biggest idea is Final Fantasy's: **one main theme,
  everywhere.** First Light's flute tune is now the game's main theme. Its first four notes (falling 3 2 1,
  then down to 5) are the *ember motif*, and every new song uses it.
- **Six new songs**, all new melodies (nothing copied from Final Fantasy, including its victory fanfare):

| Where | Song | What to listen for |
|---|---|---|
| Town | **Lanternfall** | A lilting 6/8 on oboe and clarinet over plucked strings (FFIX's towns). The motif answers in the second half |
| Run map | **The Road Out** | First Light's whole tune as a march on horns, then strings (FF's world maps play the main theme) |
| Fights | **Steel and Cinder** | Starts hard: a blow, the basses run up, brass stabs. Brass melody in C minor opening on the motif; the bridge sings First Light's swell over the drive |
| Boss | **The Wound Opens** | Organ, choir, low brass, taiko (FFX's temple bosses). The boss's own restless motif; then the choir sings the ember motif against it |
| Boss, phase 2 | **Cinderfall** | When an enemy falls or the boss side is down to half, a two-bar rise and phase 2 lands a half step higher and faster (FFXIV). The last bar turns to major: the party's answer |
| A won fight | **Embers Rise** | Its own fanfare: the motif climbing, then ♭VI ♭VII I, the harp falling away |
| A lost fight | **Ashes** | One piano, the motif slowly in minor, ending unresolved (FFX's way with grief) |

- **First Light** is unchanged. It now also plays under the intro scene, so the opening flows on the main theme.
- Fight songs start at once and cut what was playing. The win and loss songs play once. The next songs load
  ahead, so a fight never starts in silence.
- `tools/music.html?check` now also flags any bar whose notes don't add up to a full bar.
- **The name:** **FALLEMBER** in the game's own sliced lettering across the sky, above the party. It fades in
  with the picture. It's a draft: change `GAME_NAME` in `js/core.js` to rename it.
  Picture: `docs/look/v0.23.0-title-fallember.jpg`.

### Check

- [ ] The title: does FALLEMBER sit right, and do you want the name? Too big, too small, another colour?
- [ ] Walk the street, start a run, fight, win, lose once: does each song fit its place?
- [ ] Do the songs feel Final Fantasy enough, and still like First Light's world?
- [ ] The boss: does the switch to phase 2 land, and is "an enemy falls or half health" the right moment?
- [ ] The intro scene now has First Light under it. Keep, or quiet?
- [ ] Levels: is the music right under the sound effects (Options: Music, or N)?

### Not done, not checked

- I listened by measuring, not by ear: all bars add up, nothing clips (loudest 0.62 of 1, in the boss's phase
  2), and in the game every screen switches to its song in under a second, the boss's rise included, with no errors.
- The double-click way is untested here (the browser pane can't open local files). It loads the same way as the server.
- The game folder is still about 37 MB bigger than before v0.22.0 (the recordings).
- Elites use the fight song. Events, rests and shops use the road song.


<a id="v0.22.0"></a>
## v0.22.0

## v0.22.0 · Gravecaller's music engine, and a first song (2026-12-05)

Double-click `index.html`. To hear the songs on their own, double-click `tools/music.html`.

You asked: "can i get the music making tool from gravecaller put into this game too?"

**Sound only.** Fights are unchanged. `node tools/check.js` runs as before.

### What changed

- **The engine.** `js/score.js` is Gravecaller's score engine: songs are written note by note and played
  on recorded instruments (strings, harp, piano, woodwinds, brass, choir, drums, 54 in all) in a hall, with
  swells, fades and a little human timing. The only change is how it loads the recordings. Gravecaller
  needed its local server; here they are packed into scripts (`music/packs/`), so it works from a
  double-click. Each instrument loads the first time a song needs it.
- **The listening page.** `tools/music.html` plays every song in `js/songs/`, lights up the section that is
  playing, and `tools/music.html?check` measures each section's level (a peak near 1 would be too loud).
- **A first song for the title: "First Light".** I wrote this one for hyuugame; Gravecaller's songs belong to
  its own story, so I left them there. Classic fantasy: a harp prelude with glockenspiel, the theme on flute
  over strings, then violins and horns take it higher with a timpani swell and come home. About a minute,
  then it loops back to the flute (the prelude plays once).
- **Where music plays.** Only the title for now. Leaving the title fades it out. The town, the run's map and
  fights are quiet until they get songs (one line each in `Music.pick`, `js/music.js`).
- **A Music switch** of its own, apart from Sound: a new row in Options, and the **N** key.

### Check

- [ ] On the title, press any key (browsers allow no sound before one). Does "First Light" fit the picture,
      and is it at the right level under the menu sounds?
- [ ] N switches the music off and on. The Options row says the same.
- [ ] Going on from the title fades the song out. Should it carry on into the intro scene or the street?
- [ ] `tools/music.html`: PLAY works from a double-click.

### Not done, not checked

- In the browser pane I checked it served from the local server: the song loads, plays, N stops it, it
  fades out leaving the title, no errors, and the levels are well under clipping (loudest 0.30). The pane
  can't open a double-clicked file, so the double-click way is untested. It uses only script tags, which
  work the same both ways.
- The game folder is about 37 MB bigger: the recordings (17 MB) and their packed copies (20 MB).
- No songs for the town, the map, fights or bosses yet. The engine can do a boss's second phase with a
  rising transition, as in Gravecaller.


<a id="v0.21.2"></a>
## v0.21.2

## v0.21.2 · the golem turns round to go home too (2026-12-05)

Double-click `index.html`.

Asked whether the golem should turn round as the Tusker now does, you said: "Yes, the golem too".

**Looks only.** `node tools/check.js` prints the same thing, line for line, as before v0.21.0. Each attack
still ends when it did.

### What changed

- After the Haymaker, the Overhead smash and the One-two and the hammer, the golem used to bound home
  backward, facing you. Now it pushes itself upright, swings round as it sets off, bounds home with its
  back to you, and swings round again as it arrives.
- Its feet stride the way it is facing, both ways. Dust and a thud on each footfall, as on the way over.
- The Ground pound is thrown from where it stands, so nothing changed there.
- Enemy look "old": the flat golem has no depth to turn in, so it flips in one frame instead.

### Check

- [ ] A Haymaker: does the turn read as a turn, and does the golem look right from behind?
- [ ] The run home is quick (it has to be home when the attack ends, as before). Too scurrying for
      something that heavy? If so, the fix is to let its attacks end a little later, which changes fights.
- [ ] Everything on the v0.21.1 and v0.21.0 lists, if you haven't yet.

### Not done, not checked

- I have not looked at the trip home with several enemies on the floor, only that nothing breaks.

### Films

`docs/look/gif/v0.21.0/golem-*.gif` and `docs/look/gif/moves/counter-golem-*.gif`, filmed again.


<a id="v0.21.1"></a>
## v0.21.1

## v0.21.1 · the Tusker turns round to trot home (2026-12-05)

Double-click `index.html`.

You: "make the tusker turn around to trot home".

**Looks only.** `node tools/check.js` prints the same thing, line for line, as before v0.21.0. Each attack
still ends when it did, so the Tusker is home and facing you again in the same time as before.

### What changed

- After every attack (Gore, Charge, Rear and stamp, Frenzy) the Tusker used to back away, facing you.
  Now it wheels round as it moves off, trots home with its back to you, and wheels round again as it
  arrives.
- Its legs stride the way it is facing, both ways.
- Enemy look "old": the flat Tusker has no depth to turn in, so it flips in one frame instead.
- Also since the v0.21.0 notes: the wyvern is approved as the Duskwing, and `js/duskwing3.js` is deleted.

### Check

- [ ] A Tusker's Gore: does the turn read as a turn? It is quick (six frames out, five back), because
      the attack has to end when it always did. Say if it looks like a flip.
- [ ] Does it look right with its back to you? This is the first time you see it from that side.
- [ ] Charge: it skids past, then turns. Is the skid still clear?
- [ ] Two Tuskers: one trotting home while the other waits. Anything odd where they pass?

### Not done, not checked

- The golem still bounded home backward in this build. It turns round from v0.21.2.
- I have not looked at the trip home with several enemies on the floor, only that nothing breaks.

### Films

`docs/look/gif/v0.21.0/tusker-*.gif` and `docs/look/gif/moves/counter-tusker-*.gif`, filmed again.


<a id="v0.21.0"></a>
## v0.21.0

## v0.21.0 · the wyvern, and enemies that move with their whole bodies (2026-12-05)

Double-click `index.html`.

You: "continue with the wyvern dev, make it use its whole body, same with all other enemies so they
arent flashing into attacks but actually using physical movement".

**Looks only. Every blow lands when it did, hits as hard as it did, and is judged as it was.**
`node tools/check.js` prints the same thing, line for line, as before the change.

### Why they flashed

Three things, found by stepping the attacks one frame at a time (`tools/strip.html`, new):

1. **A wind-up was one pose, held still** (the golem's fist cocked for half a second; the Tusker's head
   down for a third), **and the strike was a jump to the next pose in two frames.**
2. **After a blow you didn't block, the follow-through was skipped.** The picture freezes on contact,
   and the time lost was made up in a tenth of a second, so the enemy jumped from the blow straight
   into its next wind-up. It is now made up over everything that follows.
3. **Several blows never reached him.** The gore's tusks ended 25 pixels short and above his head, the
   ram went over him, the stamp came down 50 pixels in front of him, the golem's fists stopped short.

### What changed

**The Duskwing is the wyvern now** (`js/wyvern.js`; the feathered one is still there for the old look).
- It flies over on real wingbeats, brakes with its wings thrown wide, and keeps beating while it hangs
  in front of you. It no longer hangs frozen with its wings straight up.
- Rake: it strikes off the top of an upstroke, feet first. It pushes off him and the bite comes out
  of that. Flurry: it turns right round in the air and the tail comes after. Dive: its wings are swept
  back, not gone.
- You, of the first Flurry film: "the 2nd gif doesnt show the body actually hitting the player tho".
  Only a stretched foot and the tail's tip reached him. Now it drops onto him, feet on his shoulders
  and its body over him, and the tail blade cuts across his head and shoulders.
- You: "what is that thing under the tail". It was the tail's swing trail, drawn where the tail wasn't.
  The tail leaves no line now.
- The wrists fold as a wing rises and the skin bellies as it comes down, whatever the wing is doing.
  The tail and neck trail the body. The tail lies along the floor instead of going through it.
- The wings no longer sweep down round the body like a cloak.

**The Tusker**
- It can sink back onto its haunches and drive off them: its body moves over feet that stay put.
- Gore: head down, a hoof scraped, sunk back, then the hind legs throw it forward and the tusks go
  into him; the head rips up afterward.
- Charge: sinks back, springs, and gallops (hind pair, front pair) faster all the way across. The ram
  hits him with its head down, then the head comes up. It skids.
- Rear and stamp: sinks first, heaves up, paws the air, totters forward, and falls on him.
- Frenzy: the second hook comes out of the first one's recoil.

**The Sparring Golem**
- It doesn't slide over any more. It comes in heavy bounds: each foot stays where it lands, then both
  are off the floor. Dust and a thud on each footfall.
- Its trunk turns at the waist. A punch: the fist swings down and back, up behind its head while it
  leans away, then hips and trunk first and the arm over after. The weight carries on and it has to
  push itself upright.
- One-two: the second punch is now an uppercut that comes out of the first one's follow-through.
- Smash and pound: fists swung down and back first, heaved up, then down with the whole trunk.

### Check

- [ ] A fight with a Duskwing. Does the wyvern read as flying into its strikes? Anything still snap?
- [ ] Take a Rake without blocking: is the bite after it a movement, not a jump?
- [ ] A Tusker's Gore and Charge: do the tusks and the ram meet him?
- [ ] Rear and stamp: does it come down on him, and is the lean forward too far?
- [ ] The golem's run: heavy enough? Its legs stretch a long way on each bound; say if that looks wrong.
- [ ] The golem's uppercut (second punch of the one-two): keep it, or go back to a second haymaker?
- [ ] The guard timing should feel exactly as before. Say if any wind-up is now harder to read.
- [ ] Settings, enemy look "old": the flat enemies use the same new motion (the old Duskwing has
      stand-in poses only).

### Not done, not checked

- **The wyvern is approved as the game's Duskwing** (you, 2026-12-05, after the films: "Yes, keep it").
  `js/duskwing3.js` (the draft it grew from) is deleted, at your word; `js/wyvern.js` holds all of it.
- The enemies' swing smears are the same flat slabs as before.
- The Tusker still backs away facing you; it doesn't turn round to trot home.
- The Tusker's feet are not perfectly planted while it trots (they weren't before either).
- With enemies in a pack, I checked that nothing breaks, not how every attack looks beside the others.

### Films

`docs/look/gif/v0.21.0/`: each attack, taken without blocking, on the real stage.
`docs/look/gif/moves/counter-*.gif`: each attack blocked and countered, filmed again.

### Tools

- `python tools/mkstrip.py OUT.png "fight=showTusker&emove=gore&bot=0&from=0.6&to=1.8&box=200,205,210,95" 1.6 10`
  the fighters alone, one frame each 1/30 s, a tick on the floor every 10 pixels, the landing in red.
- `tools/film.html`: `&dw=1` films the feathered Duskwing.


<a id="v0.20.1"></a>
## v0.20.1

## v0.20.1 · optional lessons with rewards, his sword sheathed in town, your cutscene pictures (2026-12-05)

Double-click `index.html`.

### What changed

**The lessons are split up** (you: "maybe don't make it required, but you get rewards for doing each of
the tutorials? of course the first one is required"):

| Lesson | Teaches | When | Reward, the first time |
|---|---|---|---|
| The first lesson | cutting on the beat, blocking | after the intro, required (no skip) | none |
| The counter | a perfect string for a counter, dodging | the Yard, any time | 15 embers, 2 Runed Stone |
| Focus and Heat | spending Focus on a skill, building Heat | the Yard | 15 embers, 1 Ember Shard |
| Breaking | filling the stagger gauge, then finishing it | the Yard | 25 embers, 1 Iron Band |

- **The reward needs every lesson in it passed.** If the master lets one go after three misses, you finish
  the lesson but get no reward, and can come back for it.
- **The Yard lists them at the top,** each marked **reward** (still to earn) or **learned**. The panel
  beside it says what it teaches and what it gives.
- **At the end of each lesson** the fight waits. The master says a last line and the reward is shown in
  gold. Space leaves. Escape stops an optional lesson at any time.
- **After the first lesson,** the master's scene now also says there's more to learn in the Yard, and
  that he'll make it worth your while.

**His sword is sheathed in town** (you: "it can honestly be sheathed while hes still or moving not in
combat"):
- On the street, standing or running, the sword is in a black scabbard with a line of gold trim at his
  left hip. The hilt points forward and the tip trails behind and down.
- He no longer swings it up onto his shoulder when he stands still.
- In fights nothing changed: the sword is drawn as before.

**Your cutscene pictures are in.** All five (intro-wound, intro-ember, intro-yard, shrine,
shrine-together) are in `docs/look/cutscenes/` and the game. They replace the dark stand-ins.

### Check

- [ ] On a fresh save: the intro with your pictures, then the first lesson (Escape doesn't skip it), then
      the master's scene, then the street.
- [ ] In the Yard: each optional lesson, passed cleanly, gives its reward once (embers in the corner, the
      items in the Storehouse); a second time says the reward was already given.
- [ ] On the street: he stands and runs with the sword sheathed, from both sides.
- [ ] In a fight: the sword is in his hand as before.


<a id="v0.20.0"></a>
## v0.20.0

## v0.20.0 · lessons with the master (2026-12-05)

Double-click `index.html`. You said: "Need a tutorial, should be this guy having some sort of goal ... and
maybe him learning the way of the blade. A tutorial fight explaining the hero's systems for combat". This
is plan 08's step 3 (`docs/plan/done/08-cutscenes-and-tutorial.md`).

### What changed

- **A sparring fight in the Yard,** the hero alone against the Sparring Golem, with the master teaching
  one thing at a time. His lines are in a slab at the top left with his face. While he speaks, the fight
  waits between turns; **Space** goes on once you've read it.
- **The eight lessons:**
  1. **Cuts:** Attack, and press as each of the three cuts lands. (The timing ring is shown on his cuts.)
  2. **Block:** Space as the golem's fist lands.
  3. **Counter:** block all three blows of its one-two-and-hammer perfectly.
  4. **Dodge:** Shift as the ground pound's wave reaches you.
  5. **Focus:** spend it on a skill (Quick Slash).
  6. **Heat:** build it to two embers.
  7. **Break:** fill its stagger gauge.
  8. **Finish it.**
- **While a lesson wants you to act, you get every turn; while it wants the golem to swing, it gets every
  turn,** with the attack that lesson is about. Nothing else attacks you.
- **What to do** is in gold at the foot of his slab. A miss gets a line from him and another go. After
  three misses he lets it go ("Close enough. The road will teach you the rest."). Heat and Break let go
  after a few turns.
- **Neither of you can fall before the last lesson.** The golem can't drop below a quarter of its health
  until he says "Now finish it".
- **When it starts:** after the intro, the first time you play. After the win, a short scene with the
  master: the wound will still be there; when you fall, the ember brings you home, and you climb again.
  Then the street.
- **Escape skips the lessons.** They're also in the Yard any time: **Lessons with the master**, the top
  row.

### Check

- [ ] A fresh save: title, intro, then the lessons, then the master's scene, then the street.
- [ ] Space doesn't skip ahead while his line is still typing (it finishes the line first), and never
      eats a press in the middle of an attack.
- [ ] Each lesson: do it right once, and do it wrong (he answers, and you get another go).
- [ ] Escape in the lessons goes to the street (or back to the Yard, if you started them there).
- [ ] The Yard's top row starts them again.

### Bot runs (`node tools/check.js`)

At 30%, 60% and 90% clean, the bot finishes all eight lessons every time, in about 80, 52 and 41
seconds of fighting. The bot never dodges on purpose, so lesson 4 is mostly let go there; that's
expected.


<a id="v0.19.0"></a>
## v0.19.0

## v0.19.0 · cutscenes, with your pictures (2026-12-05)

Double-click `index.html`. You said: "maybe a cutscene? with a pixel art piece i can generate, can be
displayed when meeting her?" and asked for a tutorial with a far-off goal and the way of the blade. The
plan is `docs/plan/done/08-cutscenes-and-tutorial.md`. This version builds its first two steps: cutscenes,
played in two places.

### What changed

- **Cutscenes.** A few panels, each one full-screen picture between black bars. Under each, one to three
  lines in a slab, with the speaker's talk face and name. The text types out.
  - **Space** (or a click) shows the rest of the line, then the next line, then the next panel.
  - **Escape** skips the whole cutscene.
- **The intro** plays the first time you leave the title: the wound in the sky, the ember in his sword
  (it carries him home when he falls), and the sparring master sending him to the Yard.
- **The shrine** plays before the event's choice (meeting her). After its fight, a short scene of the two
  of them together, then the reward.
- **Your pictures:** until one exists, its panel is a dark stand-in showing its name and what it should
  show. The lines are a first draft; tell me what to change.

### Making the pictures

1. Generate the five pictures with the prompts in plan 08, section 4: `intro-wound`, `intro-ember`,
   `intro-yard`, `shrine`, `shrine-together`.
2. Save them in `docs/look/cutscenes/` with those names (`.png`, `.webp` or `.jpg`, roughly 16:9).
3. Run `python tools/mkcutscenes.py`. It brings them to 640 x 360 in pixel-art colours, writes
   `js/cutscenes-data.js`, and puts previews in `docs/look/cutscenes/preview/`.

No code changes are needed.

### Check

- [ ] A fresh save (or a new browser profile): leaving the title plays the intro once, then the street.
      Leaving the title again doesn't replay it.
- [ ] The text types, Space finishes a line, then moves on; Escape skips to the street.
- [ ] The scripted run: the shrine's scene plays before its choice; the together scene after its fight.
- [ ] The names and faces sit clear of each other in the slab.

### Next (plan 08 step 3)

- **The tutorial in the Yard:** the master's lessons against the Sparring Golem, one at a time, with the
  fight held between them; replayable from the Yard.


<a id="v0.18.0"></a>
## v0.18.0

## v0.18.0 · the scripted first run, and meeting the mage on the road (2026-12-05)

Double-click `index.html`. You said: "i think i want the first few areas to be scripted like you'll always
take a certain random event (getting the mage), some certain fights to teach you how magic works", and to
carry on with the plan. The plan is `docs/plan/done/07-the-scripted-opening.md` (with a list of what the game
is still missing). This version builds its first two steps.

### What changed

- **The first run of Area 1 is set by hand,** until you've cleared the area once. After that its maps
  are random, as before. Its stops, in order:
  1. a Tusker, alone;
  2. two Duskwings;
  3. **the shrine** (a new event);
  4. a rest;
  5. Tusker and Duskwing (this becomes the armoured "shell" fight once that enemy is drawn);
  6. two Tuskers, or a shop;
  7. the Sparring Golem (elite);
  8. the boss (still the stand-in).
- **Events exist now.**
  - A new map stop, a sealed scroll, with its own line in the legend.
  - Its screen has a few lines of scene, the picture, and two to four choices.
  - Each choice says what it does, under it in gold.
- **Meeting the mage.** At the shrine, Duskwings are diving at a girl holding them off with her book.
  You either:
  - **step in beside her:** she joins at once and fights the Duskwings with you; or
  - **draw them off her:** you fight them alone, and she joins after.

  Either way she's with you from then on, every run. The Hearth's line about her now says she's the
  girl from the shrine.
- **If he falls before the shrine,** the next run is the scripted one again, and she's still to be met.
  After he's met her, the shrine's stop becomes treasure.
- **An existing save** keeps the mage (if you'd done a run) and counts the area as cleared (if you'd
  cleared it), so nothing is taken away.

### Next (plan 07)

- **Step 3: the armoured shell enemy.** I'll draw it and show it to you before it goes in.
- Its fight: his cuts barely scratch it, then her magic blows the shell off.

### Checklist

1. Does the first run's order feel right for learning?
2. Are the shrine's lines and choices right for meeting her?

Pictures: the scripted map, and the shrine's screen (sent with this version).


<a id="v0.17.2"></a>
## v0.17.2

## v0.17.2 · party fights harder for weaker players (2026-12-05)

Double-click `index.html`. You said "Yes, tune party fights", after the balance pass found that with the
mage beside him a weak player won every fight with most of their health left.

### What changed

When the mage fights beside the hero, the enemies now have:
- **1.6 times their health** (was 1.8), so fights don't drag;
- **1.9 times their strength** (new). With two of you to aim at, each of you took only half the blows,
  so the blows that land now hurt more.

Playing alone, nothing changed.

### The bot fights (40 each), the party

| | Weak (30% clean) | Middling (60%) | Strong (90%) |
|---|---|---|---|
| Sparring Golem | won 38/40, about 58% health left (was 40/40, 75%) | 40/40, 84% | 40/40, 99% |
| Two Tuskers | 33/40, 60% (was 40/40, 74%) | 40/40, 82% | 40/40, 98% |
| Tusker and Duskwings | 27/40, 40% (was 40/40, 64%) | 40/40, 76% | 40/40, 96% |

- For comparison, the hero alone at 30% clean wins about 2 in 3 against the golem or the tuskers, with
  a fifth of his health left, and about 1 in 3 against the pack.
- So the party is still kinder than fighting alone, as it should be with two of you, but it can lose
  now.
- Strong players notice almost nothing, and fights are a few seconds shorter at every level.
- The Sparring Golem stays the gentlest: one enemy, and her heals and wards cover most of what it does.

I tried enemy speed as another lever; strength did the job more evenly, so speed is left as it was.

### Checklist

1. With the mage, does the pack (Tusker and Duskwings) feel dangerous now, and the golem still fair?
2. Is losing a party fight now and then at low skill the right amount of challenge?


<a id="v0.17.1"></a>
## v0.17.1

## v0.17.1 · the balance pass (2026-12-05)

Double-click `index.html`. You said "Yes, balance pass": step 4 of plan 06, so that neither character is
clearly the better one and their own mechanics matter.

### What the bot fights showed

30 fights for each line, at three skill levels (the share of presses clean), against each fight.

| | Weak (30%) | Middling (60%) | Strong (90%) |
|---|---|---|---|
| Hero's share of the party's damage | 40-51% | 44-54% | 46-55% |
| Hero's Heat on average (of 10) | about 1.5 | about 3-4 | about 5 |
| Echo twists a fight (before this version) | under 0.5 | under 1 | under 1 |

- **Hero and mage are even.**
  - Each deals about half the party's damage.
  - She does a little more against the golem, which is weak to her storm.
  - He does a little more against the pack.
  - She also heals and wards, so nothing needed changing between them.
- **Heat works as a reward.** Weak players rarely hold any, and strong ones sit around half to full.
  Solo, full Heat makes a strong player about 10% faster against the golem.
- **Echoes hardly came up.**
  - She only gets 4 to 9 turns a fight and casts 2 or 3 spells, so a spell rarely got to follow its
    partner.
  - Even a bot planning for Echoes used under one twist a fight.

### What changed

- **Wisp Bolts leave a water Echo** when all three motes form in time (the motes linger like dew).
  - Her basic attack now sets up her two attack twists: a Frost Lance that freezes, or a Storm Lattice
    that arcs to every enemy.
  - It also still earns her Focus.
- **The bots plan for Echoes**: most of the time the mage bot casts a spell whose partner Echo she holds.
- After: **1 to 1.5 twists a fight**, and the damage split is still even.

### Found, not changed

**Party fights are much easier than solo ones for a weak player.**
- At 30% clean, the hero alone wins about 2 fights in 3 with a fifth of his health left.
- With the mage, the party wins every time with about 70% health left.
- Enemies have 1.8 times their health against a party, but their attacks are split between two
  targets, and she heals and wards.
- This was so before this plan too. Tuning it touches the run's fights, and the other session is working
  on `run.js` right now, so I left it for you to decide.

### Also in this version (from the other session)

The rest of the portrait work:
- the game opens on a title screen, and any key goes to the street;
- the party's full-body art stands on the street at the Gate;
- the Hearth and the homecoming show the inn scene behind the text;
- a run's end shows the party's fallen poses, and an area cleared shows their victory poses;
- the mage's ponytail, ribbons and rose are as you approved them.

### Checklist

1. Does the Wisp Bolts water Echo make planning her turns more fun?
2. Should party fights be harder (tougher enemies when she's with him)?

Film: `docs/look/gif/moves/mage-1-wisp-bolts.gif` (the water Echo appearing after the bolts).


<a id="v0.17.0"></a>
## v0.17.0

## v0.17.0 · the mage's Echoes (2026-12-05)

Double-click `index.html`. You said "Yes, build Echoes": step 3 of plan 06 (`docs/plan/done/06-own-focus-and-styles.md`),
her own mechanic, after Lune's stains in Expedition 33.

### What changed

**Echoes.** When she casts a spell with every key in time (clean or good), it leaves an Echo of its
element:
- Frost Lance leaves frost.
- Storm Lattice leaves storm.
- Tidemend leaves water.
- Stone Ward leaves earth.
- Tailwind leaves wind.

She holds up to 4; a fifth pushes out the oldest.

You see them in two places:
- **Round her book:** small gems of light in each element's colours, circling her. The ones behind her
  are dimmer. A new one flares in with a ring.
- **On her row of the party panel:** four diamonds after her Focus, in the elements' colours.

**Twists.** Each spell takes one Echo of its partner element as it starts, if she has one, for a twist:

| Spell | Takes | Twist |
|---|---|---|
| Frost Lance | water | the target is FROZEN: its next turn comes half a turn later |
| Storm Lattice | water | the net arcs to every other enemy, at half damage |
| Tidemend | earth | the one healed also gets a small stone ward |
| Stone Ward | frost | the stones are ice: whoever breaks the ward is hit back by the shards |
| Tailwind | storm | the hasted one also gets +1 Focus |
| Spiral Weave | every Echo | each Echo doubles its own element's strand |

- An Echo a spell has taken circles in close and flickers white until that spell goes off, then bursts
  (the same rule as the hero's sword fire).
- The diamond blinks white on the panel while its spell is going off.
- **Menu:** each spell's card says what Echo it leaves and what its partner Echo would add, with
  "(ready)" when she has one.

So she plays a turn or two ahead. For example, Tidemend leaves water, and that water makes the next
Frost Lance freeze its target, or the next Storm Lattice hit everyone.

Bot fights are as before (the bots don't plan for Echoes). A scripted test checked each twist: the
freeze, the arc to both other enemies, the stone ward on the one healed, +1 Focus, the ice stones, the
doubled strands, and a fifth Echo pushing out the oldest. The engine checks pass.

### Also in this version (from the other session)

The user's generated portraits are in: talk faces on the Hearth's lines, party faces in the turn strip,
ultimate cut-ins, a title screen, the mage redrawn closer to her portraits.

### Checklist

1. Can you see her Echoes round her in a fight, and tell the elements apart?
2. Do the twists feel worth planning for?
3. Is any twist too strong? Storm Lattice arcing to weak-to-storm Duskwings breaks them both.

Films (each spell with its partner Echo): `docs/look/gif/moves/mage-*-echo.gif`.


<a id="v0.16.5"></a>
## v0.16.5

## v0.16.5 · the Heat embers burn fiercer as Heat builds (2026-12-05)

Double-click `index.html`. You said: "as the heat builds, i want the animation of the heat tickers to get
ever so slightly more ferociously flamey".

### What changed

The Heat embers on the gauge now burn harder the more Heat he has, step by step:

- **Low Heat:** each lit ember has a small tongue of flame, a pixel or two, flickering slowly.
- **Middle Heat:** the tongues grow taller, flicker faster, and sway from side to side.
- **High Heat (from 4 embers):** a second, thinner tongue licks up beside each one.
- **Full Heat:** the tongues are at their tallest and fastest, the embers flash brighter, and they glow
  red round their feet.

How Heat is earned and what it does are unchanged.

### Checklist

1. Is the build-up noticeable but still "ever so slightly", or should full Heat be wilder?


<a id="v0.16.4"></a>
## v0.16.4

## v0.16.4 · Heat is a reward for playing well, never spent (2026-12-05)

Double-click `index.html`. You said: "i dont think heat needs to be spent, it should be a reward for strong
gameplay ... lets just have heat be gained as before with perfect guards and button presses, but maybe its
too easy to gain so lets break it into like 2 sections per, so you need to 'gain 10' heat to get the full
5, and getting hit loses '4' total heat".

### What changed

- **Nothing spends Heat any more.** Heartfire and Last Ember are back to plain moves. Heat just stays,
  as long as you keep playing well.
- **Gained in halves.**
  - Every clean press of his attacks (any of them) adds half an ember.
  - Every perfect block adds half an ember.
  - So the full 5 embers take 10 clean presses or blocks.
  - On the gauge, a half ember is lit at its foot only.
- **Losing it.** A blow that gets through knocks off two whole embers (4 halves).
- **What it gives.**
  - Each half adds 2% to his damage, +20% at full.
  - The fire along his sword and on his cuts grows with it.
  - Heartfire's thrust also burns bigger with more Heat: a longer streak and a jet of fire along the
    blade. It still uses nothing up.
- **Focus is as before:** clean presses in the basic attack, perfect blocks and Brace earn it; skills
  spend it.

Bot fights: a strong player beats the golem in 22.4 s (25 s before Heat existed); a weak player is hardly
changed. The engine checks pass.

### Checklist

1. Is 10 the right number of clean presses for the full 5 embers?
2. Does losing two embers to one hit feel fair?
3. Can you read the half embers on the gauge?

Films: `docs/look/gif/moves/hero-1-three-cuts.gif` (Heat building in halves) and
`hero-4-heartfire-full-heat.gif` (full Heat).


<a id="v0.16.3"></a>
## v0.16.3

## v0.16.3 · Focus from patience, Heat from aggression (2026-12-05)

Double-click `index.html`. You asked what the difference between Focus and Heat was, then chose to split
where they come from: "yeah split them that way".

### The two now

| | Focus | Heat (the hero only) |
|---|---|---|
| What it does | pays for skills and ultimates | makes his attacks stronger (+3% a point) and his sword burn |
| Earned by | clean presses in the basic attack, perfect blocks, Brace | **only** clean presses in his gainer skills: Quick Slash +2, Rising Ember +1 a press, Cinder Wheel +1 a press |
| Spent / lost | spent on skills and ultimates | spent all at once by Heartfire or Last Ember (+15% a point); a blow taken knocks off 2 |

Three Cuts and perfect blocks no longer give Heat; they give Focus, as before.

### His turn as a loop

1. Build Focus safely: Three Cuts, perfect blocks, Brace.
2. Spend Focus on a gainer skill to stoke Heat. Quick Slash is the cheap one: 1 Focus for 2 Heat, and
   Haste besides.
3. Cash the Heat in with Heartfire or Last Ember, with the sword ablaze. If you get hit before then, you
   lose 2.

Bot fights: a strong player beats the golem in about 22.5 s (25 s before Heat existed, 21 s in v0.16.2),
so Heat now rewards planning more than simply playing clean.

### Checklist

1. Is the build-up (Quick Slash or Rising Ember, then Heartfire) fun to plan?
2. Is Heat too slow to build now?

Films: `docs/look/gif/moves/hero-1-three-cuts.gif` (Focus, no Heat), `hero-2-quick-slash.gif` (+2 Heat).


<a id="v0.16.2"></a>
## v0.16.2

## v0.16.2 · Heat: gainers and spenders, and Heartfire lined up with his blade (2026-12-05)

Double-click `index.html`. You said:
- "the ability isnt lined up with where he attacks";
- "the fire on the sword should go away AFTER the character attacks";
- "some moves should be gainers, some should be spenders for heat, right?"

### What changed

- **Gainers and spenders.** His moves now each have a role:

| Move | Heat |
|---|---|
| Three Cuts | +1 for each clean cut (up to 3) |
| Quick Slash | +2 if clean: the cheap way to stoke it |
| Rising Ember | +1 for each clean press |
| Cinder Wheel | +1 for each clean press |
| Heartfire | **spends** all of it: +15% a point |
| Last Ember | **spends** all of it: +15% a point |
| A perfect block | +1 |

  Spenders no longer earn Heat from their own presses.
- **The fire stays on the sword through the big attack.** Heat a move spends now stays on the blade (and
  lit on the gauge) through the whole move, so Heartfire is charged and thrust with the sword fully
  ablaze. It goes as the last blow lands, in one burst of fire where the blade strikes.
- **Heartfire lined up with the thrust.** Its streak, its flare and the Heat's fire used to be placed by
  the enemy (its chest height, a fixed distance in front), so they floated above his low lunge. Now they
  run along his actual blade: from its root, out past its point and through the enemy. Spent Heat
  becomes a jet of fire along that line.

The bot fights are as in v0.16.1. The engine checks pass.

### For the mage's Echoes (next)

The same rule will hold: what a spell uses up stays visible round her until that spell has gone off.

### Checklist

1. Does Heartfire's thrust now look like it goes where his blade goes?
2. Does Quick Slash feel like a good way to stoke Heat before Heartfire?

Films: `docs/look/gif/moves/hero-4-heartfire-full-heat.gif` (5 Heat) and `hero-4-heartfire.gif` (none).


<a id="v0.16.1"></a>
## v0.16.1

## v0.16.1 · the hero's Heat (2026-12-05)

Double-click `index.html`. You said "Yes, build Heat": step 2 of plan 06 (`docs/plan/done/06-own-focus-and-styles.md`),
his own build-and-spend gauge, after Gustave's Overcharge in Expedition 33.

### What changed

- **Heat, up to 5.** It shows twice:
  - in the slab at the bottom left, on a new HEAT row of deep red embers (on his row of the party panel,
    after his Focus);
  - on the sword itself: fire along the blade, more of it alight and taller the more Heat he has.
- **Building it:**
  - +1 for every press of his that lands clean (his Three Cuts, skills and ultimate cuts);
  - +1 for every perfect block.
  - Each point gained flares on the blade.
- **Losing it:** a blow that gets through knocks off 2. A grey puff comes off the blade.
- **What it does:**
  - each point adds 3% to all his damage;
  - his cuts' fire burns taller with it.
- **Spending it:**
  - Heartfire and Last Ember take all his Heat as they start, adding 15% to that move for each point
    taken (+75% at 5).
  - The fire leaves the blade and comes down round his feet.
  - Heartfire's thrust grows with it: longer, a bigger flare, and fire out the far side.
  - Their menu text says what the Heat would add now.

**Balance.** The plan said +6% a point and +25% spent. In the bot fights that made a strong player beat
the golem 28% faster, because Heat rewards exactly what a strong player does. At +3% and +15% it is about
17% faster for a strong player, and barely changes anything for a weak one. Step 4 of the plan tunes the
rest.

### Checklist

1. Can you see your Heat on the blade in the middle of a fight, without looking at the gauge?
2. Does saving up for Heartfire feel worth it?
3. Is losing 2 for a blow taken too harsh, or too soft?

Films: `docs/look/gif/moves/hero-4-heartfire-full-heat.gif` (5 Heat spent) beside `hero-4-heartfire.gif`
(none), and `hero-1-three-cuts.gif` (Heat building).


<a id="v0.16.0"></a>
## v0.16.0

## v0.16.0 · each character has their own Focus (2026-12-05)

Double-click `index.html`. You said: "i dont want the characters to share focus but each have their own
individual playstyle", and then "Yes, start building" on plan 06 (`docs/plan/done/06-own-focus-and-styles.md`).
This is its first step.

### What changed

- **Focus is no longer shared.** The hero and the mage each have their own, up to 8, starting at 2. Their
  skills, spells and ultimates spend only their own.
- **Whoever earns it keeps it:**
  - a clean press in your own basic attack (his Three Cuts, her Wisp Bolts): +1 to you;
  - a perfect block: +1 to whoever blocked;
  - Brace: +2 to the hero;
  - gear and boons that give Focus give it to whoever triggered them.
- **The party panel** (bottom left) now has a row of Focus embers under each name. When you pick a move,
  the embers it would spend blink on that character's row only.
- On his own (no party) nothing looks different.

What it does to a fight, from the bot fights: with her own pool the mage casts more often (about 1.8
spells a fight instead of 1.0 for a strong player), and the hero no longer drains Focus she needs. Win
rates are unchanged. The fine balance comes in step 4.

### Next

Step 2 of the plan: the hero's **Heat**.

### Checklist

1. Is the new panel readable: whose Focus is whose, and what a move will spend?
2. Does the mage now feel like she has her own rhythm of earning and spending?


<a id="v0.15.8"></a>
## v0.15.8

## v0.15.8 · Storm Lattice: build the net, then drop it (2026-12-05)

Double-click `index.html`. You said: "the lattice timing is a bit weird, i think a set for the build of the
lattice and a press to execute".

### What changed

- **The build:** Q A W S come up together over her and are pressed in a quick even run, a fifth of a
  second apart. Each one draws a node of the net over the enemy.
- **The drop:** a second and a half later E comes up alone. Pressing it closes the net, and it drops on
  the enemy half a second later.
- The spell is a little quicker than v0.15.7 (the net drops at 3.46 s from the start of the cast, was
  3.64). Damage is unchanged; a missed key still leaves a node out of the net.

### Checklist

1. Does the build run feel good at that speed, or should the four keys be further apart?
2. Does E feel like the trigger, or should the drop come even sooner after it?

Film: `docs/look/gif/moves/mage-3-storm-lattice.gif` (and `-one-missed`, `-failed`).


<a id="v0.15.7"></a>
## v0.15.7

## v0.15.7 · a second to get ready between sets of keys (2026-12-05)

Double-click `index.html`. You said: "after a pair appears and is pressed, or any set, the next one should
appear a second or so later so the player can prepare (at least for these starting moves) instead of
like queuing up next to it".

### What changed

- **No more key waiting beside the current one.** Once a set is pressed (or missed), it shows how it
  went for a moment and fades. The next set comes up about a second later, on its own, and every key in it
  has its own closing square.
- To make room for that second, the keys come in fewer, bigger sets:

| Ability | Sets | Timing change |
|---|---|---|
| Last Ember | the two charge keys; then, a second later, **all five cut keys at once**, each square closing on its own cut | He holds the charged blade up while the cut keys come up, then dashes. The cuts land 0.7 s later than before (the whole ultimate is 0.7 s longer) |
| Storm Lattice | Q A; then, a second later, W S E | The net drops 1.2 s later (3.64 s from the start of the cast) |
| Frost Lance | E W Q as one set, evenly spaced | none |
| Stone Ward | W R Q as one set of big keys, slow | none |
| Tidemend, Tailwind, Spiral Weave | one set each, as before | none |

- Last Ember's camera stays on him until he dashes, so he and his keys are never off the edge.

Damage and timing windows are unchanged. The engine checks pass.

### Checklist

1. Is a second the right rest, or should it be longer or shorter?
2. Last Ember: do five keys at once with their own squares read well, or would two sets (2 cuts, then 3)
   be better?
3. Does the 0.7 s hold before his dash feel like a wind-up, or like a stall?

Films: `docs/look/gif/moves/hero-5-last-ember.gif`, and `mage-2-frost-lance`, `mage-3-storm-lattice`,
`mage-4-tidemend`, `mage-5-stone-ward`, `mage-6-tailwind`.


<a id="v0.15.6"></a>
## v0.15.6

## v0.15.6 · every key shows its own timing square (2026-12-05)

Double-click `index.html`. You said: "both keys should show the square for timing but just have a
different amount of time to get to the perfect position - so that players can mentally prep".

### What changed

- **Every key that's waiting has its own closing square**, not only the one due next. In a pair (Last
  Ember's charge keys, Storm Lattice, Tailwind, Tidemend) both squares close at once, the later key's
  square bigger because it has further to go. The key on deck beside them has one too.
- All squares close at the same speed, so the gap between their sizes is the gap in time between the
  presses.
- The key due next has the bright gold square (white in the last moment); the others are a softer gold,
  and the one on deck dimmer still.
- Spiral Weave: all five keys have a small square each, so the arc closes key by key round her.
- The squares are drawn under the keys, so a big square never covers the key beside it.

### Checklist

1. Can you see the rhythm of a pair from the two squares before pressing the first?
2. Is Spiral Weave with five squares readable, or too busy?

Films: `docs/look/gif/moves/hero-5-last-ember.gif`, `mage-3-storm-lattice.gif`, `mage-7-spiral-weave.gif`.


<a id="v0.15.5"></a>
## v0.15.5

## v0.15.5 · the next key shows its build-up early (2026-12-05)

Double-click `index.html`. You said: "the build up should show for the next one while the first plays so
players know the timing".

### What changed

- **The next key waits beside the current one.** While you press one key (or pair), the next one is
  already up to its right, dimmer, with its own frame closing in on it. Once the current key is pressed
  (or missed), it clears and the next slides across into its place, frame still closing.
- **Every frame closes at the same speed**, starting just over half a second before its moment. Before,
  a key that came up late closed faster than one that came up early. Now the frame's size always says
  how long is left, so you can read the rhythm of the next key while still on the current one.
- This applies to every move with keys over the head: Last Ember's cuts, and all her spells. Spiral
  Weave's five keys are already all up at once, so it looks the same.

Nothing about the timing windows or damage changed.

### Checklist

1. Can you read the next key's timing from its dim frame while pressing the current one?
2. Is the slide across quick enough, or does it get in the way?

Films: `docs/look/gif/moves/hero-5-last-ember.gif` and `docs/look/gif/moves/mage-2-frost-lance.gif`.


<a id="v0.15.4"></a>
## v0.15.4

## v0.15.4 · Last Ember burns weaker after a fumbled charge (2026-12-05)

Double-click `index.html`. You asked for a "didnt succeed" version of the first two keys of Last Ember,
"where it has the fire but much weaker".

### What changed

How well the two charge keys went now shows in the fire all through the rest of the ultimate, not only in
the damage. Both clean: exactly as before. A good key counts six tenths; a missed key nothing.

| Moment | Both keys clean | Both keys missed |
|---|---|---|
| The charge | the blade heats up its whole length, embers pour in | the blade only glows dimly, a few embers |
| The peak | a tall pillar of fire, a wide ring, the screen shakes | a thin flicker of a pillar, a small dull ring, grey sparks off the blade |
| Each cut | a full sheet of fire off the blade | the fire still comes off the blade, about a third as tall, and dies sooner |
| The finish | the big crack, fire along the seams, shards, a flash | a small crack, low flames that hardly spread, a faint flash |

Damage is unchanged from v0.15.3 (both missed: the cuts at 85%).

### Checklist

1. Is the missed version weak enough, or too weak (does it still feel like an ultimate)?
2. Should one missed key look halfway, as now, or nearer the full version?

Films: `docs/look/gif/moves/hero-5-last-ember.gif` (both clean) and
`docs/look/gif/moves/hero-5-last-ember-charge-missed.gif` (both missed).


<a id="v0.15.3"></a>
## v0.15.3

## v0.15.3 · every ability's keys in its own rhythm, by the one pressing them (2026-12-05)

Double-click `index.html`. You said: "i want it to appear sometimes with multiple - i want each abilities
qte to feel unique", then "the qte appearing at the attack is better then the row, like for last ember two
buttons can be at the initial charge but the rest can be while attacking and actually buttons near him, i
don't want the row". You chose extra charge keys that power Last Ember, and keys of their own for the
other spells.

### What changed

**No more key row.** The ultimates' row of keys along the bottom bar is gone. Every key comes up by the
one pressing it, over their head. The bar keeps a short label (CHARGE, CUT 2 / 5, FROST 1 / 5) and the
hits and damage so far.

**Each ability's keys have their own rhythm.** When several come up together they sit side by side and pop
in one after another. The key due next has the closing frame. A group clears just before the next one
comes up.

| Ability | Keys | How they come |
|---|---|---|
| Last Ember | 2 charge + 5 cuts | **Two charge keys** come up together by him as he raises the blade, pressed 0.24 s apart. Each flares on the blade and lifts fire round his feet. Then each cut's key comes up by him as he cuts |
| Frost Lance | E W Q | **Steady:** one at a time, evenly spaced (unchanged) |
| Tidemend | R E | **Ripple:** R comes up, E wells up just after it, a step lower, then a quick double tap 0.2 s apart |
| Tailwind | Q W | **Flick:** both come up at the same moment, pressed as one fast roll 0.2 s apart |
| Storm Lattice | Q A W S E | **Chain lightning:** Q and A burst up together, then W and S, then E alone to strike |
| Stone Ward | W R Q | **Stamps:** one big key at a time, half a second apart |
| Spiral Weave | five keys | **The weave:** all five come up one after another in an arc round her, pressed in order round it |

**Last Ember's charge keys set its power.** Both clean: the cuts land at full power, exactly as before. A
good key counts six tenths. With both missed the cuts land at 85%. So the ultimate is never stronger than it
was, only weaker when the charge is fumbled.

Timing changes (seconds from the start of the cast): Tidemend's keys 0.92 and 1.12 (were 0.74, 1.14);
Tailwind's 0.96 and 1.16; Storm Lattice's 0.74/0.94, 1.34/1.54, 1.98, its net dropping at 2.44 (was 2.64);
Stone Ward's 0.74, 1.24, 1.74, its stones at 2.12 (was 1.92). Each spell still lands at least 0.2 s after
its last key, so the last piece of each spell is always fully built.

The engine checks pass: every move follows the move rules, and the bot fights and replays are as before.
Pressing the pairs 0.2 s apart is judged correctly every time.

### Checklist

1. Do the pairs (Tidemend, Tailwind, Storm Lattice) feel fast but fair, or too tight?
2. Are the two charge keys in Last Ember readable while the camera pushes in?
3. Does each spell now feel different in the hands?
4. Is the arc of five round her readable, or too busy?

Films: `docs/look/gif/moves/hero-5-last-ember.gif` and `docs/look/gif/moves/mage-*.gif`.


<a id="v0.15.2"></a>
## v0.15.2

## v0.15.2 · all her spells built a piece per key (2026-12-05)

Double-click `index.html`. You chose to give her other spells the Frost Lance treatment (v0.14.8): each
key builds one visible piece of the spell where it will land, a missed key's piece is never built, and
the spell goes off as big as what was built.

(Another session built v0.15.1 at the same time: the key prompts now show one at a time. This build sits
on top of it.)

### What each key builds

| Spell | Keys | Pieces | What goes off |
|---|---|---|---|
| **Tidemend** | R E | 1: a pool of water spinning round their feet · 2: a slate-blue rain cloud in the air over them | rain falls from the cloud into the pool, ripples run out, healing sparks rise. No cloud: no rain, the pool surges up round them instead. No pool: a single small ripple. Nothing: a short drizzle |
| **Stone Ward** | W R Q | 1: stones burst out of the floor round each of the party and circle low · 2: the tablets rise · 3: the gold ring binds them | what was built stays round them as the ward (stones, tablets, ring), knocked away as it's used up. Nothing built: a puff of dust (the ward still holds) |
| **Tailwind** | Q W | 1: a ring of wind and leaves round their feet · 2: a curl of wind winding up them | the curl winds up into the tornado (narrower without the ring). Ring only: it flares out in a gust. Nothing: a little gust |
| **Storm Lattice** | Q A W S E | one node of the net each (as before) | a missed node is never made now (a grey puff, then gone; before, it hung there grey). The pillar is as big as the net built, a fifth per node. Nothing: one sputtering bolt |
| **Wisp Bolts** | Space ×3 | one wisp each (as before) | a missed wisp's throw is now only a short grey sliver with a small puff |
| **Frost Lance** | E W Q | shaft, barbs, head (v0.14.8) | unchanged |

- Clean and good presses build the same piece. The difference shows in the damage, as before.
- Damage, healing, ward amounts and Haste are unchanged; this only changes how the spells look.
- Spiral Weave (her ultimate) is unchanged: a missed key still gives a grey strand.

### Numbers (`node tools/check.js`)

All 26 moves pass the timing rules. Presses are judged as meant, replays match, and the fight results
are unchanged.

### What to know

- I checked every spell with each key missed in turn, in stills (the sheets below). Not played by hand.
- The rain cloud is new art: slate-blue puffs shaded as one body, lit along the tops of the puffs.

### Checklist

1. Can you tell which piece you missed from what you see?
2. **Tidemend's cloud:** does it look like a rain cloud? Too high or low over them?
3. **Stone Ward:** do the stones alone (tablets missed) still read as a ward?
4. **Tailwind:** is the ring of wind at their feet visible enough on the first key?
5. Should Spiral Weave also leave out a missed strand instead of a grey one?

Sheets (each row a case: clean first, then a key missed in turn, then all missed):
- `docs/look/v0152-tidemend-pieces.png`
- `docs/look/v0152-stoneward-pieces.png`
- `docs/look/v0152-tailwind-pieces.png`
- `docs/look/v0152-storm-pieces.png`
- `docs/look/v0152-wisp-pieces.png`
- films: `docs/look/gif/moves/mage-*.gif`


<a id="v0.15.1"></a>
## v0.15.1

## v0.15.1 · key prompts one at a time (2026-12-05)

Double-click `index.html`. You said: "in some cases, two or more buttons can appear at the same time to
press, like in rapid succession just make sure they're slightly delayed".

(This shipped inside v0.15.2, which another session built on top of it.)

### What changed

The mage's spell keys over her head (Frost Lance, Tidemend, Stone Ward, Tailwind, Storm Lattice) used to
stack: each key appeared 0.55 s before its beat, or as soon as the beat before had landed, and a used key
stayed up 0.3 s more. With beats 0.36 to 0.40 s apart, two or three keys sat on top of each other.

Now:
- **One key at a time.** The next key appears only once the one before it has been pressed (or missed),
  and a tenth of a second after that.
- A used key clears just before the next appears. Its word (CLEAN, GOOD, MISS) still shows for its full
  time, out to the side, clear of the next key's closing frame.
- At normal timing windows each key is up by the time its early press window opens.

Nothing else changed: the hero's moves and the ultimates' key rows were already one lit key at a time.

### Checklist

1. With the gap between keys, is there still enough warning before each beat?
2. Is the tenth of a second the right pause, or should it be longer?

Close-up check of Storm Lattice's five keys, frame by frame: one key at a time throughout.


<a id="v0.15.0"></a>
## v0.15.0

## v0.15.0 · the hero's moves from your reference sheets, with sword fire (2026-12-05)

Double-click `index.html`. You sent six reference sheets of the hero's moves (the Ember Swordsman zip), then
asked for "actual flame curved with the sword and not a weird line" with three pictures of a sword trailing
fire. You also said the slices should not go "anywhere a sword wouldnt normally go", then "rule of cool here
applies ... just make it NOT unnatural", and that the current Last Ember "feels chonkier".

### What changed

**His poses (the Gravecaller look, the default in Options)**, from your sheets:

| Move | Now |
|---|---|
| Standing by | a deep wide stance, both hands together low, the blade long in front pointing down at them |
| Dash | flat out, hands up at his chest, the blade trailed back |
| Three Cuts | 1: from both hands high over his head, over the top and down through them. 2: from the point down in front of his feet, up the front and on over his head. 3: down on his back knee with the blade over his head, then one long low lunging cut |
| Quick Slash | its own cut now: one hand, cocked back over his shoulder, a short fast cut down through them that sweeps on across him |
| Rising Ember | the uppercut carries on over his head; the slam ends down on one knee with the blade driven into the floor |
| Heartfire | sunk into a wide crouch with the blade drawn back to his hip, point on them, then the longest lunge he has. The charge ring and flames now gather under him where he stands at the enemy, not back where he started |
| Cinder Wheel | the first cut skims the floor out in front of him at knee height |
| Guard | leaning right back behind the blade held up in front, his free hand down behind him |
| Brace | the blade planted upright in front of him, both hands on the pommel |
| Hurt, kneel | head thrown back with an arm out; down on one knee with the sword planted at his side and a hand on the floor |

Every cut comes at the enemy over the top or up the front. None swings round behind his back or out at
the camera on the way in, and none starts with the blade under the floor. Wind-ups are pulled far back and
follow-throughs carry on past the enemy, so the swings stay big.

**Sword fire on every cut.** Each cut leaves a sheet of fire in the exact area the blade sweeps: white-hot
right behind the blade, cooling through gold, orange and red, streaked along the swing, with ragged flame
licking off past the tip, charring away at the old end. Heavier cuts burn taller and longer. The pale
crescent that used to appear on a clean press is gone for this look (the fire replaces it).

**Last Ember is unchanged** from v0.14.3: its poses, flurry and big crescent fire are as they were.

Damage, timing, reach and Focus are all unchanged; the engine checks and bot fights come out the same.

### Not done

- **The "Old" hero look in Options has none of the new poses.** It gets the sword fire. That fire was
  not filmed with it.
- Heartfire's thrust and Last Ember's last blow have no blade trail; they keep their own effects.

### Checklist

1. Does each cut feel big enough now, or does any still look too tidy?
2. Is the fire the right size at the game's own distance, or too much over the enemy?
3. Does Cinder Wheel's low sweep read well (it passes in front of his feet)?
4. Should the Old look get the new poses too, or be dropped?

Films (left: v0.14.3, right: v0.15.0, close up): `docs/look/gif/moves-compare/hero-*.gif`.
The full-screen films are in `docs/look/gif/moves/`.


<a id="v0.14.9"></a>
## v0.14.9

## v0.14.9 · the ice burst matches the lance (2026-12-05)

Double-click `index.html`. You said: "The bigger it is the bigger the ice explosion should be".

### What changed

The ice that bursts up round the enemy is now sized by how much of the lance was built (a third for each
of shaft, barbs and head), not by how cleanly the keys were pressed:

| Lance built | Ice burst |
|---|---|
| all three pieces | the full burst: the big middle cluster with the lance's crystal leaning out of it, clusters either side, frost mist, flying diamonds, a strong shake |
| two pieces | about two-thirds as wide and tall, fewer clusters and shards |
| one piece | a small cluster |
| nothing (the sliver) | a ring of frost and a couple of stubs |

The damage is unchanged; this only changes how it looks.

### Checklist

1. Is the step from two pieces to all three big enough? Should the full burst be bigger still?

Picture: `docs/look/v0149-ice-burst-by-pieces.png` (left to right: 3, 2, 1, 0 pieces)


<a id="v0.14.8"></a>
## v0.14.8

## v0.14.8 · Frost Lance built a piece per key (2026-12-05)

Double-click `index.html`. You said: "instead of it growing each time, its like each button press gives
you a chunk of it being built, like the base spear, the point stuff on the handle and then the last
charge is the head of the spear, if any are missed, that section doesnt get built".

### What changed

The lance no longer grows. It's built at full size, one piece per key:

| Key | Piece |
|---|---|
| 1st (E) | the shaft: the core crystal, its two splinters, and frost streaming off the tail |
| 2nd (W) | the barbs along the shaft |
| 3rd (Q) | the head |

- Each piece grows out from where it starts over a fifth of a second, with a flare of light at its
  growing end.
- **A missed key's piece is never built.** She throws what's there: barbs and a head with no shaft, a
  shaft and head with no barbs, or a headless shaft. If all three are missed, nothing is built, and she
  throws only a little sliver of ice.
- Clean and good presses build the same piece; the difference shows in the damage, as before.
- The throw speed and the impact are unchanged. The ice on the enemy is still smaller after misses.

### Checklist

1. Does building it piece by piece feel right?
2. Do the missing pieces read clearly (for example, a headless shaft when the last key is missed)?
3. Should a good press (not clean) build its piece any differently?

Pictures:
- `docs/look/v0148-lance-built.png` (each key's piece forming)
- `docs/look/v0148-lance-missed-pieces.png` (shaft missed, barbs missed, head missed, all missed)
- `docs/look/v0148-frost-lance-close.gif`, `docs/look/v0148-frost-lance-head-missed.gif`


<a id="v0.14.7"></a>
## v0.14.7

## v0.14.7 · a better-looking ice lance (2026-12-05)

Double-click `index.html`. You said: "its looking good speed wise but make the icicle itself more
aesthetically pleasing".

The speed and the step-a-key growth from v0.14.6 are unchanged. Up close, the old lance read as a fish:
a thin core with a row of broad flat crystals along it like fins, a needle of a point, a blob at the
tail, and evenly spaced stripes like scales.

### What changed

The lance is now built as a spear of ice, from back to front:
- **frost streaming off the tail** in thin flickering wisps;
- **a shaft** of a slim core crystal with two thin splinters bundled along it, tapering to a point at
  the tail;
- **narrow barbs**, two or three a side, swept back from just behind the head, longest at the front,
  half tucked behind it;
- **the head:** one broad faceted blade over the front half, the widest and brightest part, with a glint
  at its point.

It is the same size and grows the same way. A missed key still makes a shorter lance, and the fizzle is
still a little icicle.

### Checklist

1. Is it pleasing now? What still bothers you about it?
2. Should the head be broader or sharper, or the barbs longer?

Pictures:
- `docs/look/v0147-lance-held.png` (close-up, held over her book)
- `docs/look/v0147-lance-steps.png` (growing, held, in flight)
- `docs/look/v0147-frost-lance-close.gif`


<a id="v0.14.6"></a>
## v0.14.6

## v0.14.6 · Frost Lance grows a step a key, and a slower throw (2026-12-05)

Double-click `index.html`. You said: "the throw is a bit fast, and it grows from nothing to that size too
quick, make it grow in each step/press in a more balanced way".

### What changed

- **The lance grows a step with each key.** It appears at the first key, a third of its size, and each
  key adds a third, easing in over a fifth of a second. How much a key adds depends on the press: clean
  adds a full third, good most of one, and missed only a sliver. So you watch it build as you press E, W
  and Q.
- It's **held over her book at its full size, pointed at the enemy**, while she draws back.
- **The throw is slower:** a quarter of a second in the air (it was 0.16 s), starting slow and speeding
  up. It flies at the size you built; it no longer grows on the way.
- The hit lands about a quarter of a second later than before to make room (the spell takes 0.24 s
  longer). Her throw pose is now at the moment it leaves the book.
- One key missed gives a shorter lance; all missed gives a little icicle.

### Numbers

All moves pass the timing rules, presses are judged as meant, and replays match. The fight results are
the same within noise.

### Checklist

1. Does the growth feel balanced across the three keys?
2. Is the throw's speed right now, or still too fast or too slow?
3. While it's held at full size, does it sit well over her and the hero?

Films:
- `docs/look/v0146-frost-lance-close.gif`
- `docs/look/v0146-frost-lance-steps.png` (stills: each key, held, thrown, hit)
- `docs/look/gif/moves/mage-2-frost-lance*.gif`


<a id="v0.14.5"></a>
## v0.14.5

## v0.14.5 · Frost Lance: a jagged lance and real ice (2026-12-05)

Double-click `index.html`. You said: "give the lance some oomph to it like a jagged icicle design more
akin to the refernce, and make the ice that appears on the enemy more complicated that some triangles".

### What changed

Both are now built from one **crystal**: a long faceted prism, narrow at the root, widest at its neck,
then a long point. Each crystal has:
- a dark rim;
- a pale face toward the sky with a white edge line, and a deeper face in shadow;
- a white ridge down the middle;
- planes of light running across it inside (each crystal spaced its own way);
- a white point.

- **The lance** is a long core crystal pointed at both ends, about a quarter longer than before, with a
  row of chunky crystals branching off both sides, each pointing forward and out (longest near the
  front), and a few short shards raked back off its tail. A glint at its point. It reads as a jagged
  spine of ice, like your sheet. It grows on her book the same way as she charges.
- **The ice on the enemy** is clusters instead of single triangles. Each cluster has a tall crystal and
  two or three more fanning out from its root at their own angles, and each crystal bursts up on its own
  moment. The biggest cluster is in the middle, with the lance's own crystal standing out of it, leaning
  back toward her. Diamonds of ice are thrown up and tumble back down. It is about a fifth taller than
  before.
- The shards no longer fall through the floor as streaks below the enemy.
- Misses still shrink it as in v0.14.4: one key missed gives a smaller lance and fewer clusters; all
  missed gives a little icicle and a couple of stubs.

### What to know

- Effects only; the fight checks are unchanged.
- I checked it in close-up stills and films. Not played by hand.

### Checklist

1. Does the lance have the oomph you wanted? Bigger still?
2. Do the crystals on the enemy read as ice now? Too busy, or should there be more?
3. Should Spiral Weave's frost strand and her counter use the new crystals too? (They still use the
   older, simpler ice.)

Films:
- `docs/look/v0145-frost-lance-close.gif` (close-up)
- `docs/look/v0145-frost-lance-3ways.png` (clean, one missed, all missed)
- `docs/look/gif/moves/mage-2-frost-lance*.gif`


<a id="v0.14.4"></a>
## v0.14.4

## v0.14.4 · a missed charge makes a smaller spell (2026-12-04)

Double-click `index.html`. You said: "ah right if theres a miss it just doesnt go off full power so the
full animation wouldnt play", then "scale them but also make tailwind not have that weird side effect
after the tornado effect".

Until now, a missed key made her spell weaker in numbers, but it still went off almost as big as a clean
one. Now **how big each spell goes off depends on how well you charged it.** If most keys are missed,
it fizzles.

### How it's measured

Each key counts: clean 1, good 0.8, missed 0, averaged over the spell's keys.
- Every key clean: the full spell, as in v0.14.3.
- Every key good: a little smaller.
- Some keys missed: smaller again.
- Under 0.3 (most or all keys missed): it fizzles.

The damage, healing and ward amounts are unchanged; this is only how it looks.

| Spell | Clean | Some missed | Fizzled |
|---|---|---|---|
| **Frost Lance** | big spear, a field of ice spikes, frost mist | the spear and the field shrink; the charge swirl round the book grows less with each miss | a thin icicle breaks on it: a couple of stubs of ice, no mist |
| **Storm Lattice** | full net, clouds, a wide pillar of lightning | gaps in the net, fewer clouds, a thinner pillar, fewer forks | no clouds, no pillar: one thin crooked bolt sputters down |
| **Tidemend** | wide rain column from the top of the screen | narrower, fewer drops, fewer ripples | a short drizzle from just above them |
| **Stone Ward** | four tablets circle each of the party | three tablets, then two | one tablet each, a few stones |
| **Tailwind** | full tornado | shorter and narrower | a small gust of wind round their feet |

- **Tailwind:** the wind streaks that shot off sideways after the tornado, and the dust with them, are
  gone. The tornado now just unwinds upward.
- Wisp Bolts and Spiral Weave already showed each miss on its own wisp or strand (grey and weak), so
  they are unchanged.

### What I chose without asking you

- Where the fizzle starts (under 0.3, so a two-key spell with one miss is "half" and still goes off).
- That every key good is a little smaller than every key clean, not the same.
- Stone Ward's ward amount was already lower after misses; now its tablets show it.

### Numbers (`node tools/check.js`)

Unchanged: effects never touch the fight. All won, presses judged as meant, replays match.

### Tools

- `tools/mkgif.py` now opens the game straight from disk. Through the dev server, Chrome sometimes lost
  a script and the film came back empty; now every film worked the first time.
- `tools/mkmoves.py` films her moves, each spell three ways (clean, one key missed, all missed).
- `tools/film.html` `&mfail=all` (or `&mfail=0,2`) makes her miss those keys.

### Checklist

1. **Fizzles:** do they read as a failed spell? Too small to notice (Tidemend's drizzle is faint)?
2. **One key missed:** is the difference from a clean cast big enough to feel?
3. **Tailwind:** is it right without the streaks now?
4. Should every key good look as big as every key clean?

Films, in `docs/look/gif/moves/`, three for each spell:
- `mage-2-frost-lance.gif`, `...-one-missed.gif`, `...-failed.gif`
- likewise `mage-3-storm-lattice`, `mage-4-tidemend`, `mage-5-stone-ward`, `mage-6-tailwind`


<a id="v0.14.3"></a>
## v0.14.3

## v0.14.3 · her spells after your sheet, and a smaller ultimate (2026-12-04)

Double-click `index.html`. You sent the spell sheet (three stages each for Frost Lance, Storm Lattice,
Tidemend, Stone Ward, Tailwind and Wisp Bolts) and said: "i want the ult changed to something else not
so grand yet as this is just the beginning versions of these chars".

So **her six spells now follow the sheet's three stages: the charge, the cast, and the hit.** Her
ultimate, Confluence, is replaced by **Spiral Weave**, which is smaller. Her look is the one you
approved; only the effects come from the sheet.

### What changed

| Spell | Charge (your keys) | Cast | Hit |
|---|---|---|---|
| **Wisp Bolts** | a cyan wisp forms over the book on each press, and a dotted trail joins them as they circle | thrown one at a time as comets | a white burst on the enemy |
| **Frost Lance** | ice swirls round the book | a long ice spear flies straight | ice crystals burst up under the enemy, with a frost ring and mist |
| **Storm Lattice** | the net is built node by node over the enemy, into a five-point star bigger than it | the net pulls in | a lightning pillar comes down through it |
| **Tidemend** | water swirls round her | a column of rain falls on the ally | a ring at their feet and rising green-white motes as they heal |
| **Stone Ward** | rocks break out of the ground round the party | stone tablets rise | the tablets circle whoever is warded, fewer as the ward is used up |
| **Tailwind** | a ring of wind at the ally's feet | a small tornado with ribbons round them | wind streaks as they get their quick turn |
| **Spiral Weave** (new ultimate) | five keys, each spins one element round the book | the five strands twist down one beam to one enemy | a knot of white light where they meet |

- **Spiral Weave in numbers:** 6 Focus, as Confluence was. Five keys over both rows instead of six.
  It hits **one** enemy, not all of them, and it heals no one. Each strand is 80% MAG with its own
  element, so weaknesses count per strand, and the knot is 200% MAG: 600% at full power.
- The other spells' keys, costs and damage are as in v0.14.2.
- Cinder Wheel (the hero's skill that hits every enemy) is unchanged.

### What I chose without asking you

- **What the new ultimate is.** You asked for something less grand. I kept her five elements, which
  are what she is about, but put them into one beam at one enemy instead of a storm on everyone. It
  can grow into the big one later.
- **Where the sheet and my build differ:** the sheet's character isn't her, so I took only the effects.
  Effects stay pixel art with outlines; nothing pops in or strobes (the effects library's rules).

### Numbers (`node tools/check.js`)

- Him alone: golem at 30% skill won 42/60, unchanged.
- With the party: golem at 30% in 68 s; pack at 90% in 36 s. All won. The party is still easy; that is
  still open.
- Every move passes the timing rules. Presses judged as meant: all. Replays match.

### What to know

- Each spell was filmed and checked frame by frame against your sheet. Not played by hand. Sounds not
  heard.

### Checklist

1. **Do the spells now look as grand as your sheet?** Which one still feels small?
2. **Spiral Weave:** is it the right size for her first ultimate, too small, or still too big?
3. **Storm Lattice's star and pillar:** too much on screen, or right?
4. **Stone Ward's tablets** circling the warded: do they read as a shield?
5. Still open from before: is the party too easy, and does Wisp Bolts need a cue for its three presses?

Pictures:
- `docs/look/v0143-spells-sheet.png` (every spell in three stages, laid out like your sheet)
- `docs/look/v0143-spiralweave.gif`
- `docs/look/v0143-stormlattice.gif`


<a id="v0.14.2"></a>
## v0.14.2

## v0.14.2 · the mage presses while she charges (2026-12-04)

Double-click `index.html`. You said: "for mages, maybe its better to press the buttons for the charge
up itself? in some cases? cause it feels weird to press the qtes for individual hits unless its like a
battlemage".

So now **every press of hers builds the spell, and nothing of hers asks for a press as it hits.** Once
the charge is done, the spell goes off by itself. How well each part lands comes from how you pressed
while it charged. The hero still presses on each cut: he's the fighter.

### What changed

| Move | Before | Now |
|---|---|---|
| **Wisp Bolts** (her basic) | Space as each of three bolts hit | Space three times as she draws three motes out of the book (bright when clean, dim when good, a grey puff when missed). The motes circle her hand, then she throws them one after another. Each bolt hits as well as its mote was made. A missed mote no longer ends the attack; its bolt flies weak and grey. |
| **Frost Lance, Tidemend, Stone Ward, Tailwind, Storm Lattice** | the last key was the hit | All the keys charge it (ice grows on the book, water gathers, the net builds a node a key). A beat after the last key, it goes off by itself. |
| **Confluence** (ultimate) | each key was one element hitting | Six keys, all charge. Each of the first five wakes one page into its element as you press it (a grey page if missed). The sixth binds them, and a white heart starts to form. Then it plays out by itself: the five fall on every enemy one after another, and then the heart comes down. |

- The keys, their order, the costs and full-power damage are the same as v0.14.1.
- Each spell now takes about 0.4 s longer (the release beat after the last key).
- The ultimate's key row now says FROST / STORM / WATER / EARTH / WIND / BIND as you charge, then
  RELEASE and ALL FIVE while it plays out.
- During Confluence's release, each element shows only WEAK! or RESISTED over an enemy, not a number:
  five numbers on three enemies piled up. Its damage still adds to the total in the corner, and the
  finale shows its full numbers.
- A move's card now reads "3 keys to charge, then 240% MAG".

### What I chose without asking you

- **All her moves work this way**, not only some. You said "in some cases". I went with all of hers
  because she isn't a battlemage, and per-hit presses stay the hero's way. If a battlemage joins later,
  they can keep per-hit presses.
- Wisp Bolts' three motes keep the old rhythm (a press about every third of a second).

### Numbers (`node tools/check.js`)

- Him alone: unchanged.
- With the party, poor play now does a little better, because a missed mote no longer stops her bolts:
  - golem at 30%: 69 s, was 77;
  - pack at 30%: 60/60 won, was 59/60.
- Every move passes the timing rules. Presses judged as meant: all. Replays match.

### What to know

- Played through the real menu with real key presses, by a script:
  - Wisp Bolts (three Space presses, then three bolts that landed by themselves);
  - Frost Lance (E W Q, then the lance);
  - Confluence (six keys, then six hits on their own).
  - No errors.
- Not played by hand. Sounds not heard (each mote has a rising chime as your cue).

### Checklist

1. **Does pressing during the charge feel better** than pressing on the hits?
2. **Wisp Bolts:** can you feel the three motes' rhythm without a prompt? Should it show a cue like the
   runes?
3. **The release beat after the last key:** too long, too short, or right?
4. **Confluence:** does waking the five pages and then watching them fall feel like her ultimate?
5. Should every one of her moves work this way, or did you want some to keep per-hit presses?

Films:
- `docs/look/v0142-wispbolts.gif`
- `v0142-frostlance.gif`
- `v0142-confluence.gif`


<a id="v0.14.1"></a>
## v0.14.1

## v0.14.1 · the mage is an elemental mage (2026-12-04)

Double-click `index.html`. You said: "I was thinking more that she would be an elemental mage rather
than light mage". Her look is unchanged (you approved it). Her magic is now all elements: frost, storm,
water, earth and wind. Fire stays the hero's.

### What changed

The keys, costs and numbers are the same as v0.14.0. Only the elements, names and effects changed.

| Was (light) | Now | Element | Keys | What it looks like now |
|---|---|---|---|---|
| Mend | **Tidemend** | water | R E | A lens of spray over the one she heals, and rain falling through it, with ripples at their feet. Heal numbers are blue. |
| Lumen Ward | **Stone Ward** | earth | W R Q | The floor cracks and six stones tear up round each of you and circle at chest height. Each blow knocks one spinning away (WARDED, in sandstone colours). When the ward is used up, the rest drop and tumble. |
| Quicken | **Tailwind** | wind | Q W | A green curl of wind flies to them and winds up round them from their feet. |
| Wishfall (ultimate) | **Confluence** (ultimate) | all five | 6 keys over both rows | See below. |

Frost Lance, Storm Lattice and Wisp Bolts are as they were.

#### Confluence, her ultimate

- She throws the grimoire up. Five pages tear loose and fly out over the enemies. Each becomes an
  element where it hangs: a diamond of ice, a crackling ball of lightning, a drop of water, a rock,
  and a little whirl of wind.
- Five keys, a new order each time. Each one looses one element on **every enemy**, in the same order
  every time:
  1. frost: shards and frost up out of the floor;
  2. storm: lightning straight down;
  3. water: a splash;
  4. earth: the rock bursts into chips and dust;
  5. wind: a green cut across them.
- The key row names the element coming ("FROST 1 / 6", "STORM 2 / 6").
- **Weaknesses count for each blow.** Frost does double to a tusker; storm does double to the golem and
  the duskwings, and frost does half to them. WEAK! or RESISTED shows over each enemy. What she finds
  out about each enemy is recorded for later, like her spells' results.
- Last key: all five swing in round a white heart and come down at once. Each enemy gets a column banded
  in the five colours, then rain falls on the party and heals them (80% MAG each).

### What I chose without asking you

- **Kept her a healer and support.** The heal, ward and Haste stay, but each now has an element. Say if
  you'd rather she had more attack spells instead.
- **No fire for her**, because fire is the hero's. Her five are frost, storm, water, earth and wind.
- **Wisp Bolts, her basic attack, has no element.** It could become one element per bolt (say frost,
  storm, then wind). I left it, because that would change how hard it hits weak enemies.
- No enemy is weak or resistant to water, earth or wind yet.
- The town's line about her now says a spell book "stirring with frost and rain and wind" (it still
  said a staff).

### Numbers (`node tools/check.js`)

- Him alone: the same as v0.14.0.
- With the party: all fights still won at every skill level (pack 59/60 at 30%). The party is still
  much easier than him alone. Not tuned.
- Presses judged as meant: all. Replays match.

### What to know

- Played through the real menu with real key presses, by a script:
  - Stone Ward: all clean, a 108 ward on each.
  - Confluence: all six clean, every enemy hit, the party healed. It found the tusker weak to frost,
    the duskwings weak to storm and resisting frost, and the rest normal.
  - Tailwind: Haste for 2.
  - No errors.
- Not played by hand. Sounds not heard.

### Checklist

1. **Is this the elemental mage you meant?** Is the element set right (frost, storm, water, earth,
   wind, no fire)?
2. **Confluence:** can you tell the five elements apart as they hang and as they hit? Does the finale
   land?
3. **Tidemend's rain, Stone Ward's stones, Tailwind's gust:** do they read as their elements at game
   size?
4. Should Wisp Bolts become elemental too?
5. Should she trade some support for more attack spells (an earth or wind attack, say)?
6. The party is too easy (open since v0.13.0).

Films:
- `docs/look/v0141-confluence.gif`
- `v0141-stoneward.gif`
- `v0141-tidemend.gif`
- `v0141-tailwind.gif`


<a id="v0.14.0"></a>
## v0.14.0

## v0.14.0 · the party's abilities (2026-12-04)

Double-click `index.html`. You said: "I think she looks fine as is! Can you create their abilities now?".
Her look is now approved and unchanged. This build gives both of them new abilities. **For you to judge.**

The mage joins after your first run (as before). Her new spells are under **Skills**, and her ultimate
has its own row, like his.

### What's new

#### The mage

| Ability | Keys | Focus | What it does |
|---|---|---|---|
| **Lumen Ward** (new) | W R Q | 3 | A shell of light over the **whole party**. Each shell takes enemy damage (100% of her MAG, about 105) until it is used up or her next turn comes. |
| **Quicken** (new) | Q W | 2 | **Haste** on one of the party, or herself: 2 actions if every key is clean, 1 otherwise. Quick. |
| **Wishfall** (new, her first **ultimate**) | 7 keys over both rows, a new order each time | 6 | A cutscene like Last Ember. She throws the grimoire up, and its pages tear loose and hang over the enemies as stars. Each key drops a star on **every enemy**. The last key pulls the whole sky down on them, and the light left over heals the party (80% MAG each). |

Her old spells (Wisp Bolts, Frost Lance, Mend, Storm Lattice) are unchanged. She now has five skills
and an ultimate.

- **Lumen Ward:** she spreads her arms and the book floats open before her chest. A dome of light
  rises over each of you and stays there, faint, until it is used up or her next turn comes. A blow on
  it flares where it struck and shows WARDED and the amount. Used up, the dome breaks and falls.
- **Quicken:** a flick of her free hand throws a mote of gold at the one she chose. HASTE and a ring
  at their feet.
- **Wishfall:** rose bars close in and the banner reads WISHFALL. The keys stand in a row in the
  bottom bar, as in his ultimate, but from both rows. "STAR 3 / 7" counts them. A missed key still drops
  its star, dim and grey.

#### The hero

| Ability | Keys | Focus | What it does |
|---|---|---|---|
| **Cinder Wheel** (new) | 2 presses | 3 | A low sweep round him (Gravecaller's Crescent Reap spin), then the rising cut. Each one sends fire along the floor through **every enemy**: a wave of flame at their feet, then a column of fire under each. |

On one enemy it does about half a Rising Ember. On three it does more than Heartfire does to one. He
always steps up to the nearest enemy for it, whichever one you aim at.

### Aiming

- A move on every enemy (Cinder Wheel, Wishfall) marks all of them while you aim. The panel says
  "Every enemy" and shows what it does to the one under the cursor ("clean X-Y each").
- Lumen Ward marks the whole party. The panel says "The whole party".
- Shift as you choose a spell still casts it blind (+25%). The ultimates can't be cast blind.

### What I chose without asking you

- **Which abilities.** The plan says each hero has four to six skills and earns ultimates. So: two
  support spells and an ultimate for her, one crowd skill for him. Her role is healer and support.
- **All of them are open from the start.** The plan wants skills to arrive over time, from levels or
  the forge. That isn't built yet.
- The names, the key sequences (Lumen Ward is always W-R-Q, Quicken always Q-W), the costs and the
  numbers.
- Her ultimate's light is warm gold and white, with rose in the bars and banner.
- Each star's number over each enemy is small and brief, so eighteen of them don't pile up. The sky's
  last blow shows full size.

### Numbers (`node tools/check.js`)

- Bots playing him alone now sometimes pick Cinder Wheel, so his solo results moved a little:
  - golem: 42/60 won at 30% (38 before);
  - pack: 25/60 (21 before);
  - other skill levels within about a second of v0.13.2.
- With the party, all fights are still won at every skill level (pack 59/60 at 30%). **The party is
  still much easier than him alone.** I haven't tuned that, because you haven't said.
- Presses judged as meant: all. Replays match.

### What to know

- Played through the real menu with real key presses, by a script: Lumen Ward (all clean, a 108 ward on
  each), Wishfall (all seven clean, all three enemies hit, both heroes healed), Cinder Wheel (both
  clean, three enemies hit, two duskwings killed). No errors.
- Not played by hand. Sounds not heard.

### Checklist

1. **Are these the abilities you meant?** Or did you mean something else by "their abilities" (for
   example a skill tree, or abilities unlocked as you go)?
2. **Wishfall:** does it feel like her ultimate? Are the stars readable? Is the sky falling big enough?
3. **Lumen Ward:** can you see the domes during the enemies' turns? Too faint, or too much?
4. **Quicken:** worth 2 Focus? Does Haste on the hero feel good?
5. **Cinder Wheel:** does the fire reaching each enemy read? Is it strong enough on packs, and weak
   enough on the golem?
6. The party is too easy (open since v0.13.0): should enemies hit harder when she's with you?

Pictures:
- `docs/look/v0140-mage-poses.png`: her new poses (Lumen Ward, Quicken, and Wishfall's call, stars,
  pull and fall).

Films:
- `v0140-wishfall.gif`
- `v0140-lumenward.gif`
- `v0140-quicken.gif`
- `v0140-cinderwheel.gif`


<a id="v0.13.2"></a>
## v0.13.2

## v0.13.2 · the mage's ponytail and grimoire (2026-12-04)

Double-click `index.html`. You said: "id like her to have a ponytail but also using a grimoire!".
**Still a draft, for you to approve.**

Only her look changed. Her moves, spells and keys are as in v0.13.0, and every fight's numbers are the
same (`node tools/check.js` gives v0.13.1's results exactly).

### What changed

- **A ponytail:** her bob is now a long high ponytail tied at the back with the pink flower and a
  short pink ribbon. It swings behind her as she moves and flies back when she lunges. Her side locks
  and bangs stay.
- **A grimoire instead of the staff:** a rose-plum book with gold corners, a clasp and a pink ribbon
  marker.
  - **Standing by,** she hugs it shut to her chest. Every seven seconds or so she peeks inside: it
    opens a little, its pages glow, and it shuts again.
  - **On her turn,** it is open in her hand, held out.
  - **Casting,** it lets go of her hand and floats up open before her. On each key a page turns over and
    her free hand sweeps through the rune. Her spells come off its pages: the bolts, the ice lance
    growing, the runes, the light gathering for Mend.
  - **Mend** raises it open over her head; **Storm Lattice** throws it up high, then down at the enemy.
  - **Guarding,** she holds it up open before her and her ward rises from it.
  - **Hurt,** it is knocked from her hands; **down,** it lies shut on the ground before her.
- Everything else from v0.13.1 stays: honey-brown hair, the open face, the cream robe with bell sleeves,
  the rose sash and bow, the periwinkle skirt, rose numbers.

### What I chose without asking you

- The book's colours (rose-plum with gold, to go with her sash).
- That it floats while she casts, rather than staying in her hand the whole time.
- The book is at hip height in her hand when it is open and held, so it never covers her face.

### What to know

- Looked at as pose sheets and films; not played by hand.

### Checklist

1. **The ponytail:** right length and height?
2. **The grimoire:** does it read as a spell book at game size? Floating while she casts: right?
3. Her standing-by loop (hugging the book, peeking inside): cute enough, or too much?
4. Everything in `v0.13.0.md`'s checklist still stands (spells, blind casts, guarding for her, Mend,
   and whether the party is too easy).

Pictures: `docs/look/v0132-mage.png` (her poses beside the hero). Films: `docs/look/v0132-idle.gif`
(standing by beside the hero), `v0132-frostlance.gif`, `v0132-mend.gif`.


<a id="v0.13.1"></a>
## v0.13.1

## v0.13.1 · the mage, softer (2026-12-04)

Double-click `index.html`. You said of v0.13.0's mage: "i was thinking more like yuna design from
ffx? less dark and more cute?". She is redrawn in that spirit: a gentle summoner-healer, light and
soft. She is her own design, not Yuna's outfit. **Still a draft, for you to approve.**

Only her look changed. Her moves, spells and effects are as in v0.13.0, and every fight's numbers
are the same (`node tools/check.js` gives v0.13.0's results exactly). How to meet her and how spells
work: see `v0.13.0.md`.

### Her new look

| | v0.13.0 | v0.13.1 |
|---|---|---|
| Hair | black with a violet sheen, high ponytail | warm honey-brown soft bob with side bangs and soft locks, a pink flower pinned at the back, two long white ribbons trailing from it |
| Face | small, one eye under the bangs | rounder and open, both eyes showing (blue), a touch of blush |
| Clothes | dark slate coat, silver-edged mantle | cream-white robe with wide bell sleeves edged in gold, gold collar trim |
| Her one loud colour | glacier teal sash | rose-pink sash tied in a big bow at the back, with long tails |
| Below | leggings and boots | long soft periwinkle skirt with a gold hem, little brown boots |
| Staff | dark wood, silver crescent | pale wood, gold crescent, the same floating crystal |
| Damage numbers | cold white and teal | white to rose with a plum line |

The ribbons and the sash's tails swing as she moves, like the old ponytail did.

### What I chose without asking you

- Pink as her one loud colour, with a periwinkle skirt (Yuna's colours are white and blue, so this
  keeps her her own).
- Her spells still glow cold aqua (frost lance, wisps, the ward), and the storm stays violet. Say if
  you want her magic warmer to match her.

### What to know

- Looked at as pose sheets and films; not played by hand.

### Checklist

1. **Her look:** approve, or say what is wrong (hair, face, the robe and sleeves, the pink, the skirt,
   the staff).
2. Is she cute enough, or too much now next to the hero?
3. Her numbers in rose: right for her?
4. Everything in `v0.13.0.md`'s checklist still stands (spells, blind casts, guarding for her, Mend,
   and whether the party is too easy).

Pictures: `docs/look/v0131-mage.png` (her poses beside the hero). Films: `docs/look/v0131-frostlance.gif`,
`docs/look/v0131-mend.gif`.


<a id="v0.13.0"></a>
## v0.13.0

## v0.13.0 · magic and the first mage (2026-12-04)

Double-click `index.html`. You approved the keepers ("theyre good keep building"), so this is the
plan's next step: **step 6, magic with the first mage**, built as the plan decided (spells are key
sequences you learn, shown one key at a time, with a blind cast for mastery). **She is a first
draft, for you to approve or reject.**

Solo fights are untouched: `node tools/check.js` gives v0.12.0's solo results exactly.

### How to meet her

- She **joins after your first run ends** (win or fall). When you come home, the Hearth tells of a
  traveller by the fire, and "The mage joins the party" is under NEW IN TOWN.
- If you have already finished a run on this save, she is with you straight away: in every run and
  in practice fights (1 2 3 in a fight, or the Yard).

### Who she is

A caster with low health and defence, high Magic and Resistance. Black hair with a violet sheen in a
high ponytail, long bangs over one eye; a dark slate coat with a silver-edged mantle; one big block
of glacier teal (the sash, with its teal in the collar and cuffs); a staff taller than she is with a
silver crescent holding a floating crystal of cold light. Her ponytail and sash tails swing as she
moves. Her damage numbers are cold white-and-teal.

| Move | Keys | What it does |
|---|---|---|
| **Wisp Bolts** (attack) | Space × 3, like his cuts | Three motes of cold light. Clean presses earn Focus |
| **Frost Lance** (2 Focus) | **E W Q** | Ice grows on her crystal and is thrown through one enemy. 240% MAG, frost |
| **Mend** (2 Focus) | **R E** | Heals one of the party (you aim at the party). 180% MAG, quick |
| **Storm Lattice** (4 Focus) | **Q A W S E** | A net of lightning built a node per key over the enemy, then dropped. 420% MAG, storm, heavy, pushes its turn back |

### How a spell is cast

- Choose it and a target as usual. Then **only the next key is shown**, over her head, a moment
  before its beat, with a frame closing on it. Press it as the frame closes.
- Every key in time: full power. A wrong or late key weakens the spell; it never stops it.
- Each key you press throws its rune into the air, and rings a note. Each key has its own note, so
  a spell's sequence is a little tune.
- **Blind cast:** hold **Shift** while you press Space on the target. No keys are shown at all, only
  the frame on each beat. Cast from memory it is **+25%**, and every key in time counts as clean.
  (In the menu, Shift on a spell no longer steps back; Backspace or Escape still do.)

### Two heroes in a fight

- The panel at the bottom left has a line for each, with the shared Focus under them. A small ember
  marks whose turn it is.
- **Each enemy attack goes for one of them.** A red arrow appears over that hero, the line in the
  panel is marked red, and the prompt says who: "It goes for the mage". You block or dodge for that
  hero the same way.
- She blocks on a ward of cold light. Block a whole string perfectly while it goes for her and she
  counters: the slow motion, then she throws a lance back.
- **Elements:** Tuskers are weak to frost; the golem and Duskwings are weak to storm; Duskwings resist
  frost. You learn it by trying: the aiming panel says "FROST: ?" until you have hit that monster with
  frost, then "WEAK TO FROST", "RESISTS FROST" or "NO EFFECT". "WEAK!" or "RESISTED" shows on the hit.
  A weakness also fills stagger twice as fast. (The hero's fire is unchanged against all of them.)
- With two heroes the enemies have 1.8 times their health.
- In a run her health carries from fight to fight. Rest and the shop's Mend heal both. Whoever falls
  in a fight that is still won gets up with a tenth of their health; the run ends only when both fall.

### What I chose without asking you

1. **Everything about her look,** from the plan's "a ranged caster". No name yet (she is "Mage").
2. **When she joins:** the plan says "after the first story milestone"; with no story yet, I used
   the end of your first run.
3. **Her four moves and their key sequences** (Frost Lance's E-W-Q is the plan's own example).
4. **The rolling reveal and the blind cast** (the plan's recommended pair). Fading help is not built.
5. **Which monsters are weak to what,** keeping fire out of it so his fights did not change.
6. **Enemies x1.8 health with her,** and fallen party members getting up after a won fight.
7. **She has no ultimate and no gear yet.** Gear is still his alone.
8. Magic still has no Plate to go through: no enemy has Plate yet.

### What to know

- **The party is easier than him alone, by a lot.** The bots (same skill) win almost every fight even
  at 30% clean presses (alone he wins 38 of 60 against the golem at 30%). Fights take about a third
  longer. Tell me whether you want enemies to hit harder with two heroes, have more health, or leave
  it while the party is new.
- **Checked by script, not by hand.** In the browser: the menu to Mend aimed at the hero and cast with
  real key presses (he went from 200 to 385); a blind Storm Lattice with Shift held, cast with Q A W S
  E (every key clean); a bot played a whole party fight in the live page; a solo fight still works.
  No errors, and the save was not touched. I did not hear the new sounds.
- Pictures: `docs/look/v0130-mage.png` (her poses beside the hero), `v0130-menu.png`. Films:
  `v0130-frostlance.gif`, `v0130-storm.gif`, `v0130-mend.gif`, `v0130-counter.gif`.

### Checklist

1. **Her look:** approve, or say what is wrong (face, hair, coat, the teal, the staff).
2. Cast Frost Lance a few times. Can you read each key in time as it comes up? Is the frame closing
   on it enough to know when to press?
3. Cast it blind (Shift held as you press Space on the target) once you know E W Q. Does it feel worth
   learning?
4. Storm Lattice reaches A and S. Is five keys with the A S D F row fair?
5. Let an enemy go for her, and block for her. Is it clear who it is going for?
6. Mend someone. Is aiming at the party clear?
7. Does a fight with two feel too easy? (See above.)
8. Do the effects read: the lance growing and flying, frost out of the floor, the storm net, the
   mend's light? Anything too bright or too small?


<a id="v0.12.0"></a>
## v0.12.0

## v0.12.0 · the keepers (2026-12-04)

Double-click `index.html`. You said "draw them and i'll approve but actually id prefer working on the
plan as decided". The plan's step 5 is "the street, the other buildings and their keepers"; the
buildings came in v0.11.0, and this build adds the keepers. **They are first drafts, for you to
approve or reject one by one.**

Fights are untouched (`node tools/check.js` gives v0.11.0's results exactly).

### Who stands where

| Keeper | Place | Looks | What they do, over and over |
|---|---|---|---|
| The smith | the Forge, at the anvil | a big bald man with goggles pushed up on his head (the forge glints in the lenses), a full dark beard, sleeves rolled up, a heavy riveted leather apron | rests the sledge on his shoulder, then raises it behind his head and strikes the bar on the anvil three times (the bar flashes white; you hear a quiet ring if you are near), wipes his brow, glances at the street |
| The gatekeeper | the Gate, beside the arch | a tall woman of the watch in a wide-brimmed iron hat, a mail mantle over the Gate's teal and gold, a long charcoal cloak, an auburn braid, and a halberd taller than she is with the Gate's pennon | stands her post, looks along the street, lifts the halberd and sets it down again |
| The sparring master | the Yard, beside the arch | a lean old fighter: white topknot, long drooping moustache, a scar through one brow, a sleeveless dark jacket, a wide ochre sash, wrapped wrists, wide trousers, a long wooden practice sword | leans on the practice sword with both hands, swings it up onto his shoulder, strokes his moustache, plants it again |
| The scholar | the Archive, by the door | a slight figure in a long ink-violet robe with the hood down, grey hair to the shoulders, round spectacles, a heavy open book with a gold ribbon | reads, turns a page, looks up at the street, pushes the spectacles up |
| The charm-maker | the stall, at the counter's end | a woman of the road: black hair in many thin beaded braids, a plum headscarf, a gold-coin shawl, bangles, a long dark-teal skirt with an embroidered hem | holds a charm up to the light (it glints), turns it, lowers it, offers another to whoever passes |

- A keeper only stands there while the place is open, so the scholar appears when the Archive opens
  and the charm-maker when the stall does.
- The hero walks round them as he walks round the well, and passes in front of or behind them.
- Each keeper's colours are their own; each has one bright thing (the goggles and the hot iron, the
  halberd's edge and pennon, the white hair, the pages, the charm's stone).

### How they are drawn

The same way as the hero (the sprite library's rule for side characters: "the same rasteriser, ramps
and outline as the hero"):

- a hand-drawn head and body in pixel maps, in the three-quarter view, with the head turning toward
  the camera or along the street for a glance;
- the hero's standing legs, or a robe or skirt drawn the same way;
- arms, hands and what they hold drawn in code round them;
- a coloured outline, lit by the street's lamps like him, with a shadow;
- twelve pictures a second; the body moves as one: chest, shoulders and head in the same frame.

A sheet of all five is in `tools/keepers.html` (`?k=smith&t=0,2.95&z=6` for one, larger).

### What I chose without asking you

1. **Everything about how they look,** from the plan's job titles alone. None has a name.
2. **The smith works the anvil outside the Forge,** where the anvil already stood.
3. **No keeper speaks yet,** and nobody stands at the Hearth or the Storehouse (the plan gives the
   Storehouse no keeper, and the Hearth is "the party and people saved").
4. **The armourer is not drawn:** the Tannery is still dark.
5. **A quiet ring for the anvil,** heard only when the hero is near and walking.

### What to know

- **Checked by script, not by hand.** In the browser, with all five places open: they appear when
  their places open, the hero runs round them, a street frame takes under a millisecond, Space still
  enters the Forge, no errors, and the save was not touched. I did not hear the anvil's ring.
- Looked at as pictures and a film of the smith; the others' loops were checked frame by frame on
  the sheet, not filmed.
- The charm-maker's raised hand sits close to her face; say if it reads as a blob.

### Checklist

For each keeper: **approve, or say what is wrong.**

1. The smith.
2. The gatekeeper.
3. The sparring master.
4. The scholar.
5. The charm-maker.
6. Do they make the street feel lived in, or is it busier than you want?

Pictures: `docs/look/v0120-keepers.png` (all five at four moments, beside the hero),
`docs/look/v0120-forge.png`, `v0120-yard-archive.png`, `v0120-stall-gate.png`. Film:
`docs/look/v0120-smith.gif`.


<a id="v0.11.0"></a>
## v0.11.0

## v0.11.0 · the town's other doors (2026-12-04)

Double-click `index.html`. You said "Lets continue with the plan"; this is the rest of step 5 in the
plan's order (`docs/plan/done/04-crits-items-crafting-town.md`, sections 8 and 10): "the other buildings
and their keepers, the Hearth's story lines". The buildings and the lines are built. **The keepers are
not drawn**: see "What I chose" below.

Fights are untouched (`node tools/check.js` gives v0.10.1's results exactly).

### Places now open by what you do

| Place | Opens | What it does |
|---|---|---|
| The Hearth | from the start | The fire: every line of the tale heard so far, and the road's tally |
| The Charm-maker's Stall | the first time an elite falls | Charms are made here. Three parts trade up into one |
| The Archive | the first time the area is cleared | A page for every monster met |
| The Tannery | stays dark | Its armourer is met in an event, and events are not built |

- A place that opens **lights up on the street**: the Archive's door stands open on its shelves, the
  stall's cloth comes off and charms hang under the awning, the Hearth has its windows lit and smoke
  from the chimney.
- At a dark place, Space says what it is waiting for ("The charm-maker comes when an elite has fallen").
- An elite counts even if he falls later in the same run: it is something known, not something carried.

### Coming home

After the run's last screen he walks in through the Gate to a **homecoming** screen, when there is
anything to show:

- **By the fire:** one or two lines of the tale. Each line is said once.
- **New in town:** a place that opened, blueprints learned, a relic, monsters newly written into the
  Archive.

Space goes on to the street. If nothing is new and the fire has nothing to say, he goes straight to
the street as before.

### The stall

- **Craft:** the four charms, as at the Forge. Once the stall is open the Forge lists swords and armor
  only. Tempering and breaking down stay at the Forge.
- **Trade up:** three parts of one monster for one of its next grade (Bristle Hide to Hooked Tusk,
  Hooked Tusk to Boar-king's Ivory, and the same for the Duskwing and the Golem). It costs no embers.
  Nothing trades into Heartstone or First Flame. The screen shows which pieces use what you would get.

### The Archive

One page for each kind of monster, written the first time he fights it: health, stats, stagger, its
moves and how many blows each has, and its three drops. A drop shows as "? ? ?" until it has dropped
once. It counts how many fights it was met in and how many fell.

### The list (Tab)

All eight places are on it now. Dark ones are dimmed and say what they wait for.

### What I chose without asking you

1. **No keeper is drawn.** The plan gives each place a person (smith, charm-maker, scholar, armourer,
   gatekeeper, sparring master). People are yours to approve one at a time, and you have not given me
   one yet, so the doors open and the lines speak of them, but nobody stands there.
2. **The Hearth's lines are mine, and they are placeholders.** Eight lines, written on the plan's
   sketch of the world (the ember in the sword that carries him home, the cliff road). No one is named.
   They are in one table, `HEARTH_LINES` in `js/town.js`. The eight:
   - "The town at the foot of the cliff road is nearly empty. Two fires are lit: the forge, and this one."
   - "He fell on the road. The ember in his sword carried him home, as it will each time."
   - "A golem lies broken on the cliff road. Word of it came down ahead of him, and a charm-maker with
     it: the stall by the Gate is open."
   - "A blueprint came home in the pack. The smith read it twice, and kept it."
   - "Something old came home whole. No one in town can say who made it."
   - "The road is open as far as the first rise. A scholar came down it to count what lives there: the
     Archive is lit."
   - "Three times the road has sent him back. Each time he knows its fiends a little better."
   - "The first rise is his now. The road goes on above it."
3. **The Hearth is lit now.** In v0.10.0 I left it dark because its lines were not written.
4. **The Archive shows no weaknesses.** The plan's bestiary lists "weaknesses found", but monsters
   have none yet (they come with magic).
5. **Trading up is free,** as the plan words it.
6. **The Tannery stays dark and the smith keeps making armor.** I did not invent another way to open it.
7. **The Archive opens on the first clear,** since the boss is still a stand-in.

### What to know

- **Checked by script, not by hand.** In the browser I drove it with scripted keys and the game's own
  functions: Space at each dark door, the Hearth, a run with a faked elite win and a fall (the stall
  opened and lit, the homecoming showed it), the stall's craft list and three trades (the third
  refused for want of parts), a faked boss win (the Archive opened, its pages filled), and two more
  homecomings. No errors, and the save was not touched. Nobody has played a real run into it.
- **Your save is kept.** If you had already cleared the area, the Archive is open at once. The stall
  waits for your next elite: elites were not counted before this build.
- The Hearth's screen is mostly empty until lines gather.
- `tools/check.js` now lists the six trades and checks each one.

### Checklist

1. Do the three places light up clearly enough when they open?
2. Is the homecoming screen welcome after a run, or one screen too many?
3. The Hearth's lines: the right tone? Rewrite any, or tell me the world and I will.
4. Trading up: is three for one right, and should it cost embers?
5. The Archive: what else should a page show?
6. Is the first elite the right moment for the stall, and the first clear for the Archive?
7. **The keepers.** Give me one to start with (a note or a picture). If you would rather I propose
   one, say so and I will draw the smith for you to judge.

Pictures: `docs/look/v0110-*.png`.


<a id="v0.10.1"></a>
## v0.10.1

## v0.10.1 · the street is no longer a straight line (2026-12-04)

Double-click `index.html`. You said: "add more variety to the layout so its not a straight line".

Fights are untouched (`node tools/check.js` gives v0.10.0's results exactly).

### What changed

- **The ground is on four levels,** joined by three flights of stone steps:

  | Stretch | Level | What stands there |
  |---|---|---|
  | The left end | lowest | the Yard, the Archive |
  | Up 7 steps | upper terrace | the Storehouse, the plaza, the Hearth |
  | Down 7 steps | lower street | the Forge, the Tannery, the Charm-maker's stall |
  | Up 10 steps | highest | the Gate |

  The cliff wall, the trees, the lamps and every building sit at the height of their own terrace.
- **The house fronts no longer stand in a row.** The Archive, the Forge and the stall stand out into
  the street (the stall furthest). The Hearth stands back behind a plaza.
- **A plaza with a well** lies before the Hearth: two rings of small stones set into the paving, and a
  roofed well in the middle.
- **He can move toward and away from the camera** as well as along the street, so he can cut corners,
  walk up to a house front, go round the well on either side, or pass behind it (the well hides him).
- He climbs steps one at a time, not in a jump.

### Keys

- Arrows or WASD: run, in all four directions.
- **Space enters.** Up and W used to enter too; now they move him away from the camera.
- A click runs him to that spot on the ground. A click on a building runs him to its door and goes in.
- Tab, Esc, O and Shift are as before.

### What I chose without asking you

1. **Which stretches are high and which low,** and how many steps. The Gate is the highest point.
2. **Which buildings stand forward** (the Archive, the Forge, the stall).
3. **The plaza and the well,** and where they are.
4. **Free movement in depth,** and Up no longer entering a place.
5. **He starts on the plaza** between the Hearth and the steps down, not on the steps.
6. The street is the same length and the places are in the same order.

### What to know

- **It is still one street.** It does not branch: there are no side alleys or second streets. Say so
  if that is what you meant.
- **Steps are drawn as long stone slabs running back from the camera.** From this side the upright
  face of a step cannot be seen, so each step shows as a pale strip with a dark corner under its edge.
- **Checked by script, not by hand.** In the browser I drove it with scripted keys and clicks: all four
  directions, the stops at the house fronts and at the front of the picture, sliding round the well,
  a click on the ground, a click on the Gate from the Tannery (he ran up the steps and went in), Space
  at the Forge, W not entering, Tab and Esc. No errors, and the save was not touched. Nobody has held
  the keys by hand.
- He is still drawn only from the front and sides, so running away from the camera he stays side-on.

### Checklist

1. Is this the variety you meant, or did you want the street to branch or turn?
2. Do the steps read as steps?
3. Are the levels right: too flat, too steep, or in the wrong places?
4. Do the plaza and the well belong there?
5. Does moving up and down the street feel right, or should he stay on one line?
6. Is Space alone for entering fine?

Pictures: `docs/look/v0101-*.png`. Films: `docs/look/v0101-street.gif` (round the well and down to the
Forge), `docs/look/v0101-gate-steps.gif` (up to the Gate and back).


<a id="v0.10.0"></a>
## v0.10.0

## v0.10.0 · the street (2026-12-04)

Double-click `index.html`. You said "keep continuing with building"; this is the next step in the
plan's order (`docs/plan/done/04-crits-items-crafting-town.md`, section 8): the town drawn as "one side-view
street at sunset, in the fight stage's style", walked with the fight's own sprite.

Fights are untouched (`node tools/check.js` gives v0.9.0's results exactly).

### The street

The game now opens on the street, not on a list. It is about two and a half screens wide and scrolls
with the hero. From left to right:

| Place | State | What is drawn |
|---|---|---|
| The Yard | open | the town wall, an arch through it to the court, straw dummies, the court's banner |
| The Archive | dark | tall dark stone, a narrow door, ivy |
| The Storehouse | open | a timber barn with its doors thrown open, crates and sacks |
| The Hearth | dark | the inn: stone below, plaster and timber above, shuttered |
| The Forge | open | stone, a wide open front with the fire lit, the anvil, a smoking chimney |
| The Tannery | dark | a small plaster house, shut, drying frames beside it |
| The Charm-maker's stall | dark | posts, a faded awning, the counter covered over |
| The Gate | open | two towers, the portcullis drawn up, the road out |

- **Open places are lit:** lanterns by the door, a warm doorway. Space goes in, to the same screens as
  v0.9.0.
- **Dark places have no keeper yet** (the plan: "a building is a dark doorway until its keeper arrives,
  then it lights up"). Standing at one shows its name and "dark: no keeper yet".
- The sky, sun, mountains and sea are the fight stage's, and slide slowly behind the houses.
- The street stays on screen behind every town screen, dimmed.

### The hero on the street

- **He runs.** The rig borrowed from Gravecaller has a real gait which the fights never used: each foot
  is planted and then swung to where it will land, the hips turn with the stride. His scarf streams
  behind him and the sword trails low.
- **Standing, he is at ease,** turned a step toward the camera. After about two seconds the sword goes
  up onto his shoulder.
- End to end takes about 11 seconds. He starts between the Hearth and the Forge. After a run he comes
  home just inside the Gate.

### Keys

- Arrows or A and D: run. Space (or Up): enter the place he stands at.
- Tab: the old list of places, for getting somewhere at once. Tab or Shift comes back.
- The mouse: click the street to run there; click a building to run to its door and go in.
- Esc or O: options. Inside a place, Shift or Esc steps back out to the street.

### What I chose without asking you

1. **The order of the places and how each one looks.** The plan names them and nothing more.
2. **He runs; he does not walk.** His drawn leg frames are a run, and a walk at that pace looked like
   running in slow motion.
3. **The sword stays in his hand in town.** No sheath is drawn.
4. **He goes in from where he stands.** He does not walk up to the door, because his head and jacket
   are only drawn from the front and side, never from behind.
5. **The Hearth is dark.** The plan opens it from the start, but its story lines are not written.
6. **No keepers and no townsfolk.** The street is empty of people. Characters are yours to approve
   one at a time, so I drew none.
7. **The Yard is the old duelling court,** seen through the arch.

### What to know

- **Checked by script, not by hand.** In the browser I drove it with scripted key presses: ran, stopped
  at doors, entered open places, was refused at a dark one, used the list, clicked the Gate from afar,
  set out, fell, came home, and went to a practice fight and back. No errors, and the save was not
  touched. Nobody has held the keys by hand, and I did not hear the footsteps.
- **The front of the picture is plain.** Below the hero there is only paving and some grass.
- **Gear still does not change how he looks.**
- A new tool films the street: `python tools/mkstreet.py OUT.gif "x=760&film=1:2.4,0:2&crop=110,96,420,256"`.

### Checklist

1. Does the street look like the same world as the fight stage?
2. Is the run right for a town? Should he be slower, faster, or walk?
3. The sword in his hand in town: fine, or should it be put away?
4. Is the street the right length, and the places in a good order?
5. Do the dark places read as "not open yet"?
6. Which buildings are good, and which should be redrawn?
7. Who are the keepers? Give me one to start with (a note or a picture) and I will draw that one first.

Pictures: `docs/look/v0100-*.png`. Film: `docs/look/v0100-street.gif`.


<a id="v0.9.0"></a>
## v0.9.0

## v0.9.0 · the town, and crafted gear (2026-12-04)

Double-click `index.html`. You said "continue building"; this is the next step in the plan's order
(`docs/plan/done/04-crits-items-crafting-town.md`, section 10, step 4): the town as a menu, with the Gate,
the Forge and the Storehouse, and gear crafted from what a run brings home.

A fight with no gear on plays exactly as in v0.8.6 (`node tools/check.js` gives the same fights).

### The game now opens in town

A list stands in for the street until it is drawn (the plan's own suggestion). Four places:

- **The Gate.** Choose the sword, armor and charm he sets out in, and Set out. The panel shows his
  health and stats; while you look at a piece it shows what wearing it would change ("STR 30 > 44").
  What he wears stays as it is for the whole run.
- **The Forge.** Craft, Temper, Break down.
  - *Craft* lists all eighteen pieces that can be made. The ones with no blueprint yet show as
    "? ? ?" with their rarity and kind, so you can see what is still out there.
  - A recipe is a blueprint, materials and embers. What you lack is in red.
  - A piece made for an empty slot is put straight on.
- **The Storehouse.** Every material by monster, the gear you own, the blueprints found.
- **The Yard.** The three practice fights, moved here from the 1 2 3 keys. T leaves a practice fight.

A run ends back in town ("Return to town" where "Begin a new run" was).

Keys: arrows and Space, Shift or Esc to step back, O for options. The mouse works too.

### Gear

- **Three slots.** The sword is the hero's own kind of weapon. Armor and charms will fit anyone.
- **21 pieces:** 8 swords, 6 armors, 4 charms, and 3 relics.
- **Common pieces** (5) give stats only, and the smith knows them from the start.
- **Rare and better** each carry one special effect, and need a blueprint. For example:
  - Tuskblade (Rare sword): counters stagger half again as much.
  - Windrunner Leathers (Rare armor): a dodge in time gives Haste.
  - Duskfeather Charm (Rare): Swift moves set your next turn back x0.5, not x0.6.
  - Runebound Mail (Epic armor): a perfect block restores 2% of your health.
  - Heartbrand (Legendary sword): a critical hit gives 1 Focus, once an action.
  - Mirror Mail (Legendary armor): a counter also gives back what the blows you blocked would have done.
  - Emberfall (Mythic sword): every clean press on a broken enemy is a critical hit.
- **Tempering:** +1 to +5 with more of the piece's most plentiful material and embers. About 8% more
  of its stats a step, and at +5 its special effect improves once.
- **Breaking down** returns half the materials. It asks twice.
- **No random rolls.** A piece is always the same; the luck is in finding the materials.

`node tools/check.js` lists every piece with its stats at +0 and +5 and what it costs.

### Blueprints and relics

- **Blueprints** drop as the plan says: 1% from a normal enemy, 15% from an elite, always from the
  boss while any is left to find. Rare ones from normal enemies, Rare and Epic from elites, the rarest
  from the boss. A cleared run finds about 1.25 of the 13.
- **Relics** are finished Legendary pieces found whole, about 1 in 40 elite kills and treasure stops.
  Three exist: Dawnsplitter (your first clean blow on each enemy is a critical hit), Old King's Mantle
  (Brace restores 8% of your health), Gambler's Die (a clean press of a skill gives 1 Focus, a missed
  press loses 1).
- Both ride home in the pack like any item. After a fall, one of them can be the one item you carry.

### On a run

- The pack screen (I on the map) shows what he wears and each piece's effect, under what is in the pack.
- Health restored by a piece shows as a pale gold "+16" over him.

### What I chose without asking you

1. **The smith makes all three kinds for now.** The plan gives armor to an armourer and charms to a
   charm-maker, who arrive with events. Those are not built, so the Forge makes everything.
2. **The Yard is open from the start.** The plan opens it after an event.
3. **Blueprints are items in the pack,** lost with the rest on a fall unless chosen.
4. **Names, numbers and effects of the pieces are mine,** built from the plan's examples. Change any.
5. **Tempering costs half of what I first worked out.** A Rare piece costs 80 embers to make and 180
   more to bring to +5; a run brings home about 100.
6. **A run's map now depends on how many runs you have made,** so two runs are never the same map.

### What to know

- **Gear outgrows the one area there is.** With bot players at three levels of skill, against the golem:

  | Set | 30% clean presses | 60% | 90% |
  |---|---|---|---|
  | No gear | wins 38 of 60, 59 s | 60 of 60, 36 s | 60 of 60, 24 s |
  | Common set | 58 of 60, 53 s | 60 of 60, 31 s | 60 of 60, 21 s |
  | Rare set | 60 of 60, 40 s | 60 of 60, 24 s | 60 of 60, 16 s |
  | Epic set at +5 | 60 of 60, 28 s | 60 of 60, 18 s | 60 of 60, 12 s |

  The plan's numbers treat a Common set as the start of a run, and Rare and Epic as gear for a second
  area. Until there is one, Rare gear makes area 1 easy.
- **Gear does not change how the hero looks yet.** The plan wants it to.
- **Practice fights are fought without gear.**
- **Not checked by hand:** I played one run's first fight in gear in the browser, and drove the rest
  (crafting, tempering, wearing, a fall, carrying a relic home, the Yard) through the game's own
  functions. Every gear effect was tested in the engine. No one has played a whole run in gear.
- **Your save is kept.** Embers and materials from v0.8.x are still at home.

### Checklist

1. Does opening in town feel right, or should the game open straight on a run?
2. Is the Gate clear: what he wears, what changing it does?
3. Is the Forge clear: what you can make, what you lack, what is still to find?
4. Are the special effects the kind you want? Any you would cut or change?
5. Blueprints: is 1 or 2 a cleared run the right pace? Should a fall still lose them?
6. Should the smith make everything, or should armor and charms wait for their keepers?
7. Tempering: is +5 with a better effect worth chasing?

Pictures: `docs/look/v090-*.png`.


<a id="v0.8.6"></a>
## v0.8.6

## v0.8.6 · numbers with a style, a closer camera, enemies that flinch (2026-12-04)

Double-click `index.html`. The fights play exactly as in v0.8.5: nothing here changes damage,
timing or reach (`node tools/check.js` gives the same fights as before).

You asked: "numbers can be more stylized, and ill want each char to have their own kind of persona
style/color", "fix the other word stuff, all of it", "fix 6-8", "fix 9-14", "more reaction from the
enemy when they get hit, some sort of recoil animation", and "make the moves more expressive from
the enemies too. the bird flapping its wings should be more expressive like actual wings".

### Numbers and words

- **Each fighter's damage is in its own lettering** (`js/nums.js`):
  - the hero: embers, leaning forward, pale gold at the top and burning at the foot, a sword-cut
    drawn under a clean hit;
  - the golem: upright cut stone, cold grey;
  - the Tusker: ivory running to rust, leaning back;
  - the Duskwing: thin, leaning hard, violet with red at the foot.
  A new fighter needs one entry in `NUM_STYLE`.
- **Your attacks now say how the press was timed** (item 11): CLEAN, GOOD or MISS beside the number,
  CRIT on a critical hit. A good press is smaller and paler, a miss is small and grey.
- **Numbers start at the point of contact and jump to a place over the fighter's head**, above its
  name and health. They stay with the fighter when it moves and when the camera moves, later ones
  push earlier ones up, and nothing leaves the screen (items 1, 2, 3, 6).
- **BREAK! stands beside the number of the blow that broke it**, not on top of it.
- **One PERFECT for the whole string**, counting up: PERFECT, PERFECT x2, PERFECT x3 (item 4).
- **Last Ember:** the CLEAN! word sits clear of the frame that closes on the fifth key (item 5).

### The counter (items 6 to 8)

- COUNTER! comes in across the top as the slow motion starts, flashes on the hit, and is gone
  before the interface comes back. It used to stay up over the turn strip after the menu had opened.
- The whole interface gets out of the way during the counter: the turn strip and title slide up,
  the health panel, hint and key row slide down, the names over the enemies go.
- The counter's number follows the enemy. The fire along the cut dies sooner.

### The camera (item 10)

- A fight opens on the whole stage, then the camera comes in to one and a half times closer and
  stays there. The fighters were about 40 pixels tall on a 360 pixel screen; they are 60 now.
- While the command menu is open the camera stands so the hero is clear of the menu (item 14).
  When a move starts it eases over to the two fighters involved, and follows an enemy that walks
  over to the hero.
- A heavy blow that lands punches the camera in a little.
- In a fight too wide to fit that close (the pack), the camera comes in only as far as fits.
- Options → Motion: reduced keeps one fixed framing.

### Names and health over the enemies (item 9)

- They follow the enemy when it walks or flies over, a little behind, so they glide.

### Enemies react when hit

- Each monster has its own hurt pose, snapped into on contact, held through the freeze, eased out:
  - the golem is knocked back on its heels with its arms thrown up and its head turned away;
  - the Tusker's head whips up and its front hooves leave the floor;
  - the Duskwing is thrown belly-up with its wings flung open.
  A blow from above (the slam, a downward cut) drives each one down instead.
- How far into the pose depends on the press: clean and heavy is the full pose, a miss is a twitch.
- They are thrown back a third further. Grit flies off the golem, feathers off the Duskwing.

### Enemy moves

- **The Duskwing's wings beat like wings.** A fast downstroke with the wing held wide, then the
  wrist folds and the wing comes back up slower and half shut, and snaps open at the top. The body
  is driven up by each downstroke and sinks between them; the tail goes against it; low to the
  floor it blows the dust out to both sides. It was an even swing of 42 degrees, drawn 12 times a
  second; it is now 106 degrees, drawn 24 times a second.
- **Every attack pose is pushed further**, with the timing of every blow unchanged:
  - the golem rolls from foot to foot with its arms swinging, winds its haymaker further back,
    and throws its weight after the fist; the second punch of the one-two comes from the other arm;
  - the Tusker bounds over with its head pumping, drops its whole front and draws back before the
    hook, and the hook lifts its front hooves off the floor; ears, tail and bristles go with it;
  - the Duskwing stoops forward to cross the floor, rears up further before it rakes, and flares
    its wings wider when it lands the dive.

### Effects (items 12, 13)

- **Ground pound:** the floor heaves. Slabs of paving are thrown up one after another along the
  line, uneven in size and spacing, with a glowing seam under each, chips and dust. It was a row
  of one-pixel ticks.
- **Floor cracks** after Rising Ember and Last Ember cool in steps and are gone in about a second.
  They used to turn black and stay into the next turn.

### Checklist

1. Do the numbers have enough style? Is the hero's the right feel for him?
2. Are the three monsters' numbers different enough from each other at a glance?
3. Is the camera close enough, too close, or does it move too much between menu and move?
4. Do the hurt poses read at speed? Should any monster be thrown further?
5. Does the Duskwing's wingbeat look like a bird now?
6. Is any enemy attack harder to read now that its poses are bigger?
7. Is the ground pound's wave clear enough to block?

### The gifs

All sixteen in `docs/look/gif/moves/` were filmed again from this build
(`docs/look/gif/moves/index.html`).


<a id="v0.8.5"></a>
## v0.8.5

## v0.8.5 · a gif of every move, and three labels that overlapped (2026-12-04)

Double-click `index.html`. Play is as in v0.8.4.

### What is new

You asked for "a gif of an ingame content of each move being used and counters from each of the
enemies' patterns".

- **Sixteen gifs** in `docs/look/gif/moves/`. Open `docs/look/gif/moves/index.html` to see them all on
  one page (tick "double size" for the size the game is played at).
  - The hero's six commands against the Sparring Golem: Three cuts, Quick Slash, Rising Ember,
    Heartfire, Last Ember, Brace. Each opens on the command menu, picks the move and the target,
    then plays it with clean presses.
  - A counter to each of the ten enemy attacks: the golem's four, the Tusker's three, the
    Duskwing's three. The enemy goes first, every blow is blocked perfectly, the hero counters.
  - They are the whole game screen at its own 640×360 pixels, 30 frames a second, with the slow
    motion of a counter kept. No sound (a gif has none).
- `python tools/mkmoves.py` films them all again (about four minutes). It needs the preview server
  and ffmpeg.

Filming the whole screen showed three places where words ran into each other. Fixed in the game:

- The golem practice fight's title ran under the turn strip. The fight is now named "The Sparring
  Golem" (it was "Training: the Sparring Golem").
- The target slab covered the end of the note under the turn strip ("same next turn, the one after
  later"). The slab now sits 14 pixels lower.
- As the target slab slid in, the enemy's name crossed "acts next" for a moment. Its right-hand text
  now slides in with it.

### Not filmed

- Rear and stamp: the Tusker does not use it (it is kept in the move list for later).
- Good presses, missed presses, dodges and blows taken. Say if you want those too.
- The Tusker and Duskwing were filmed one at a time, not as the pack.

### Checklist

1. Do the gifs show each move the way you want it shown (menu first, whole screen)?
2. Is 640×360 the right size, or do you want them at 1280×720 (about three times the file size)?
3. In the game: press 1 on the map for the golem fight. Is its title clear of the turn strip?
4. Choose Rising Ember or Heartfire and look at the target slab: can you read the whole note under
   the turn strip?


<a id="v0.8.4"></a>
## v0.8.4

## v0.8.4 · Plate put away until the mage (2026-12-04)

Double-click `index.html`. Play is as in v0.8.2, with the spread from v0.8.3.

### What changed

You said: "i think that plate is good, and it should be something introduced later, after the mage
gets made".

- **No enemy has Plate now.** The Sparring Golem is back to 2,400 health and takes the same damage
  it did before v0.8.3.
- **Plate is still in the game's rules,** ready for later: the stat, the mark beside the stagger
  gauge, the line on the target slab, and a break knocking it loose. Giving an enemy Plate is one
  number (`plate: 30` in its stats).
- **The spread stays:** every blow lands for 6% less to 6% more than its middle value, and the
  target slab shows the range ("clean 327-368" for three cuts on the golem).
- **Defence that scales with later areas stays** (nothing to see until there is a second area).

### What the checks say (`node tools/check.js`)

- Golem fight: 59 s, 36 s and 24 s for bots with 30%, 60% and 90% clean presses, as before v0.8.3.
- The same seed and presses still give the same fight.

### Checklist

1. Does the spread feel right at 6% each way?
2. Is the range on the target slab ("clean 327-368") better than a single number, or too busy?
3. Do the fights feel the same length as in v0.8.2?

### For when the mage is made

- Plate 30 on the golem was tuned with 1,800 health (`docs/changelog.md#v0.8.3`).
- Picture of how it looked: `docs/look/ui/v0.8.3-plate.png`.


<a id="v0.8.3"></a>
## v0.8.3

## v0.8.3 · a spread on every blow, Plate, and defence that scales (2026-12-04)

Double-click `index.html`. Play is as in v0.8.2. This build changes how damage is worked out.
The research behind it is in `docs/plan/done/05-damage-formulas.md`.

### What is new

You asked to "research damage formulas ... to apply accurate scale", and then: "id like a random
spread and build it".

- **Every blow has a small spread.** Each one lands for 6% less to 6% more than its middle value. A
  cut that did 78 on a Tusker now does 73 to 83. The same goes for enemy blows and counters.
  - A clean press is still ×1.5, so a clean press always beats a good one.
  - The target slab now shows the range: "clean 237-278".
- **Plate.** The Sparring Golem has Plate 30: 30 comes off the physical part of every blow, after
  timing and crits.
  - Light blows lose the most. Quick Slash does about 47 where it did 77.
  - Heavy blows barely notice. Heartfire does about 389 where it did 419.
  - A missed press nearly glances off: about 3.
  - **Breaking the golem knocks its Plate loose** until it gets up. A broken golem takes ×1.5 and has
    no Plate: a clean chain goes from about 256 to about 519.
  - Magic goes through Plate. The hero has little magic yet; a mage will.
  - It is shown as a small steel plate with its number beside the stagger gauge, and on its own line
    of the target slab.
- **The golem has 1,800 health** (it had 2,400), so the fight is about as long as before for most
  players and a little shorter for clean play.
- **Defence is ready to scale.** The 100 in the formula now belongs to the fight. It is 100 in this
  area, so nothing else changes today. When a second area multiplies the monsters' numbers, it grows
  with them.

Picture: `docs/look/ui/v0.8.3-plate.png`.

### What the checks say (`node tools/check.js`)

| Golem fight | Before | Now |
|---|---|---|
| Bot with 30% clean presses | won 40 of 60, 58 s | won 38 of 60, 59 s |
| Bot with 60% clean presses | 36 s | 33 s |
| Bot with 90% clean presses | 24 s | 20 s |

- Tusker and Duskwing fights are the same length as before (within a second).
- The same seed and presses still give the same fight.

### Checklist

1. Does the spread feel right at 6% each way, or do you want it wider (Pokémon's is 15% wide)?
2. Against the golem, do you find yourself choosing Heartfire and Rising Ember over Quick Slash?
3. Is it clear that breaking the golem removes its Plate? Does the break feel like the moment to
   unload?
4. Is the plate mark easy to see and to understand?
5. Is the range ("clean 237-278") better than a single number, or too busy?
6. Is "Plate" the right name?

### Not in this build

- Plate on hero gear (there is no gear yet).
- A second area, so the scaling of defence cannot be seen in play.
- A sound or spark of its own when a blow is mostly stopped by Plate.


<a id="v0.8.2"></a>
## v0.8.2

## v0.8.2 · the turn order moves when you choose (2026-12-04)

Double-click `index.html`. Play is as in v0.8.1. This build changes how the turn strip shows a choice.

### What is new

You asked: "I want there to be an animation showing the change in portrait order vs just the arrow,
and maybe it can flash to show the new turn spot? So it's obvious!"

- **The portraits move.** When you highlight a move that changes the order, every card slides to its
  new place in about a quarter of a second. The enemy cards shuffle along; your next turn's card hops
  over them.
- **The new spot flashes.** As your card lands it goes white twice and a frame of light bursts out
  from it. After that its edges keep a slow glow.
- **It flashes whenever the spot is first shown or changes,** including when the menu opens, so you
  always see where your next turn is.
- The arrow and the line of words under the strip are still there.
- The cards also slide when the order changes mid-turn, for example when Quick Slash gives Haste.
- With Motion set to Reduced in the options, the cards jump to their places and nothing flashes.

Pictures: `docs/look/gif/ui-turn-order-moves.gif` and `docs/look/ui/v0.8.2-turn-order-moves.png`
(Attack highlighted, then Last Ember).

### Checklist

1. Is it obvious now where your next turn goes?
2. Is a quarter of a second the right speed for the slide, or should it be slower?
3. Is the flash enough, or too much when you move through the menu quickly?
4. Do you still want the arrow, now that the cards move?

### Checked by me

- Filmed the pack fight going from Attack to Last Ember: the hero's card moves from the fifth place
  to the seventh over two Duskwing turns, and flashes on landing.
- Live game: the same move, and back again; no errors.
- **Not checked by hand:** how it feels when moving through the menu at speed.


<a id="v0.8.1"></a>
## v0.8.1

## v0.8.1 · enemies drop items, and the pack comes home (2026-12-04)

Double-click `index.html`. Fights are as in v0.8.0. This build adds what they leave behind.

### What is new

You asked: "enemies have chances to drop items that are used for crafting ... Then the player, if they
complete a run, can use those items in the main hub town", with five rarities, Mythic "super rare
drops from bosses".

- **Every monster drops its own parts,** in three grades:
  - Tusker: Bristle Hide, Hooked Tusk, Boar-king's Ivory.
  - Duskwing: Dusk Feather, Hooked Talon, Red Crest Plume.
  - Golem: Runed Stone, Iron Band, Rune Core.
- **The chances, per enemy defeated:**

| Drop | Normal enemy | Elite | Boss |
|---|---|---|---|
| Common part | 70% | always, two | none |
| Rare part | 15% | 60% | always |
| Epic part | 2% | 20% | 50% |
| Heartstone (Legendary) | none | 3% | 15% |
| First Flame (Mythic) | none | none | 2% |
| Boss Trophy (Epic) | none | none | always |

- **Playing well raises them:**
  - an enemy that goes down while broken: its rare and epic chances are doubled;
  - each counter landed on it: +5% to its rare chance;
  - a fight won without losing health: every enemy is rolled a second time.
- **Embers** are the currency kept between runs. Every kill gives a few (3 to 5; an elite 12 to 16;
  the boss 40).
- **Treasure** also gives one or two essences (Ember Shard, Frost Bloom, Storm Glass, Light Mote).
- **The reward screen shows what dropped,** each item with its gems and its rarity's colour.
- **The pack.** Press I on the map to see what you carry and what is at home.
- **When a run ends:**
  - area cleared: the whole pack and the embers come home;
  - a fall: the embers come home, and you choose one item to carry back. The rest is lost.
- **Home is saved in the browser,** beside your settings. Nothing spends it yet: the forge comes with
  the town.

Pictures in `docs/look/ui/`: `v0.8.1-drops.png`, `v0.8.1-pack.png`, `v0.8.1-fallen-choose.png` and
`v0.8.1-cleared.png`.

### A decision I made for you

You wrote that items come home "if they complete a run". I built the softer rule I suggested: a fall
still brings home the embers and one item. To make a fall bring home nothing, say so; it is one number
(`FALL_KEEPS` in `js/items.js`).

### Checklist

1. Do drops come often enough to feel like something, and rarely enough that a rare one matters?
2. Do the bonuses for a break, a counter and an untouched fight change how you play?
3. A fall keeps the embers and one item. Right, or too kind?
4. Can you tell the five rarities apart by colour and gems? Rare and Epic are close.
5. Is the pack screen enough until the town is built?

### Checked by me

- `node tools/check.js`: over 100,000 kills each, the shares match the table (Tusker: common 70%, rare
  15%, epic 2.1%; while broken, rare 30% and epic 4.1%; an untouched fight nearly doubles the haul).
- Live game: a won fight put a Hooked Tusk and a Bristle Hide in the pack with 4 embers; the pack
  screen opened and closed; after a fall, the item I chose and the embers were at home. No errors.
- A test page never writes the save.
- **Not built yet:** blueprints, relics (finished pieces found whole) and the Courier. They come with
  crafting.
- **Not checked by hand:** a whole run played through to the boss.


<a id="v0.8.0"></a>
## v0.8.0

## v0.8.0 · stats, crits, and moves that cost speed (2026-12-04)

Double-click `index.html`. This build changes how fights are worked out, so every number is new.

### What is new

You asked for numbers that scale, formulas on STR and MAG with hybrids, crits ("even for a base 1.25x
multiplier"), and moves with a speed cost ("a fast slash which could even have a side effect of
speeding you up").

- **Eight stats.** HP, STR, MAG, DEF, RES, SPD, CRIT and crit damage. The hero starts at 520 HP,
  STR 30, MAG 14, DEF 20, RES 12, SPD 24, CRIT 5%, crit damage ×1.25. The run's left panel shows them.
- **Every blow has its own formula.** The menu shows it on a card above the highlighted move:
  - Three cuts: 100% STR, 100% STR, 160% STR.
  - Rising Ember: 125% STR + 30% MAG, then 210% STR + 50% MAG. Fire.
  - Heartfire: 360% STR + 120% MAG. Fire.
  - Last Ember: 80% STR + 40% MAG four times, then 260% STR + 120% MAG. Fire.
  - The STR half is cut by the enemy's DEF and the MAG half by its RES.
- **Crits.**
  - Chance: your CRIT, plus 10% on a clean press. A missed press never crits.
  - A crit multiplies the blow by 1.25 plus your crit damage.
  - A counter always crits. Enemies never crit.
  - The luck is evened out: the chance is low just after a crit and climbs until the next.
  - A crit shows as a white number a size larger, with a cross-cut and a sharper sound.
- **Speed classes are real now.** Brace is Quick, the three cuts Normal, Rising Ember Heavy, Heartfire
  and Last Ember Crushing. A heavy move gives the enemies more turns.
- **Quick Slash (new skill, 1 Focus).** One light cut, Swift. Pressed in time it gives Haste: two
  actions on a clean press, one on a good one. Under Haste your wait after an action is 30% shorter.
- **Rising Ember's slam pushes the enemy's next turn back** when pressed in time (half its wait on a
  clean press, a quarter on a good one).
- **The golem's ground pound slows you** for two actions if you take it in full. A block or a dodge in
  time avoids it.
- **Boons are in the new numbers,** and four are new: Keen Edge (CRIT +6%), Fleet Foot (SPD +2), Banked
  Coals (MAG +8) and Deep Cut (crits deal 35% more). Whetstone is now STR +4.

Pictures in `docs/look/ui/`: `v0.8.0-move-card.png`, `v0.8.0-crit.png`, `v0.8.0-quick-slash-haste.png`
and `v0.8.0-run-stats.png`.

### Checklist

1. Do the bigger numbers feel better than the old ones? Is 520 health and hits of 100 to 500 the right
   size, or should it be larger still?
2. Does a crit feel different enough from a clean press, without drowning it out?
3. Quick Slash into a heavy move: is Haste worth 1 Focus?
4. Heartfire and Last Ember now cost almost two turns. Too much, or right for what they do?
5. Is the card above the menu readable in the time you have, or is it in the way?
6. Does being slowed by the ground pound feel fair?

### Checked by me

- `node tools/check.js` (new, replaces the scratch scripts):
  - each enemy takes as many clean chains as before (Tusker 2.8, Duskwing 1.3, golem 6.9);
  - each enemy blow takes the same share of health as before (gore 15%, charge 20%);
  - over 200,000 blows the share of crits is exactly the chance asked for, and at CRIT 15% the
    longest run without one is 17 blows (plain dice: about 60);
  - bot fights: no press judged differently from what the bot meant, and replays repeat.
- Fights are a little shorter for a skilled bot (22 to 26 s at 90% clean) and the same for a weak one.
- Live game: version v0.8.0, a Quick Slash gave Haste 2 and the right damage, no errors.
- **Not checked by hand:** how crits, Haste and the new sounds feel at full speed.
- **In the engine but not used yet:** elemental weakness and resistance (×1.5 and ×0.5). No enemy has
  either until magic comes in.

### Differences from the design in `docs/plan/done/04`

- Skill scalings are a little higher than the table there, so each skill is worth what it was next
  to a chain.
- The evened-out luck uses a running tally, not a count of blows. It keeps the average exact when
  clean and good presses are mixed, which the first version did not.


<a id="v0.7.4"></a>
## v0.7.4

## v0.7.4 · the turn order shows what a move costs (2026-12-04)

Double-click `index.html`. Play is unchanged: moves cost the same time as before. This build only
shows it.

### What is new

You asked: "design UI which would show the turn order changing based on the ability used", after
"a heavy, strong move will cost more 'speed' than a, well, fast slash".

- **Every move in the menu has a speed cost:** five ticks at the left of its row. More ticks lit means
  a longer wait before you act again. Brace is Quick (2), the three cuts Normal (3), Rising Ember and
  Heartfire Heavy (4), Last Ember Crushing (5).
- **As you highlight a move, the turn strip shows the order it would give:**
  - your next turn's card is lit and raised, and slides to its new place;
  - an arrow under the strip runs from where a normal move would put it to where this one does;
  - the enemy turns a slow move gives away blink red;
  - a line under the strip says it in words: "CRUSHING · 1 enemy turn before your next".
- Today's delays are close together (×0.75 to ×1.5), so many choices land in the same slot. The line
  then says so: "same next turn, the one after later". The planned speed classes (×0.6 to ×1.8) will
  move the card much more.

Pictures: `docs/look/ui/v0.7.4-turn-preview.png` (Attack, Brace and Last Ember highlighted) and
`docs/look/gif/ui-turn-preview.gif`.

### Checklist

1. Can you tell at a glance what a move will cost you in turns?
2. Is the arrow under the strip clear, or would you rather see a ghost of the old position?
3. Are five ticks on each row readable, or too small?

### Checked by me

- Filmed four choices in the pack fight: Attack, Heartfire, Brace and Last Ember. The strip matches
  the engine's own forecast.
- **Not checked:** the slide of the card at full speed by hand. No engine file changed in this build.

### Also in this turn (design only, nothing built)

`docs/plan/done/04-crits-items-crafting-town.md`: crits, ability formulas on STR and MAG, spells as learned
sequences, five rarities, monster drops, crafting, and the hub town.


<a id="v0.7.3"></a>
## v0.7.3

## v0.7.3 · the run's map, as a real map (2026-12-04)

Double-click `index.html`. Play is unchanged.

### What is new

You asked: "Make the map look more detailed like a real map with paths, more detailed icons for each
different event and a legend to show what they are".

- **A sheet of parchment** inside the map's slab: torn, darker toward its edges, folded in four. The
  land follows the climb of a run:
  - **the sea** along the foot, where a run starts: a shoreline in ink, a dotted line off it, and waves;
  - **forest and hills** through the middle;
  - **a river** winding down from the mountains to the sea;
  - **mountains** thickening toward the top, where the boss waits;
  - **a compass rose** (north in red), and **the area's name** on a red ribbon.

  The land never covers a road, a stop or the legend. It is drawn once per run and kept, so the map
  costs about 1.5 ms a frame.
- **Paths:** the stops are joined by winding roads in dashed sepia ink, each with its own bend. Over
  them:
  - the route you have walked, in red ink;
  - the roads still open to you through the chosen stop, in ember;
  - the road to the stop you have picked, burning like a fuse toward it.
- **New icons**, each a small picture on a parchment disc ringed in ink:
  - **Fight:** crossed swords;
  - **Elite:** a horned skull with red eyes;
  - **Rest:** a campfire on crossed logs;
  - **Shop:** a merchant's sack with a coin, and coins spilled;
  - **Treasure:** a gold-banded chest;
  - **Boss:** a crowned, horned skull, larger.

  How each stop looks by state:
  - stops you can go to now have a breathing ember ring;
  - ones you have passed through are drained of colour and struck out with a red ink cross;
  - ones you can no longer reach fade.
- **Where you stand:** a red pennant on a pin.
- **A legend** on the map: a cartouche at the bottom left with each icon, its name and what it gives.
- **The side panel** shows the stop you have picked (NEXT: its icon, name and what it does) where
  the small key used to be.

Pictures in `docs/look/map`: `v0.7.3-map-start`, `-map-midrun` and `-legend` (enlarged).

### Checklist

1. Does it read as a real map? Is anything too busy or too faint?
2. Can you tell every icon apart at a glance, without the legend?
3. Is the route you walked (red) clear against the roads still open (ember)?
4. Does the legend take too much room, or should it say more?

### Checked by me

- Two maps drawn: the start of a run, and a run three stops in.
- The real game: the map, choosing between stops. No console errors, about 1.5 ms a frame.
- Play is unchanged. The stops moved right and the rows closer together, on screen only.
- **Not checked:** every seed's land. Different runs get different coasts, rivers, forests and
  mountains, and I only looked at two.


<a id="v0.7.2"></a>
## v0.7.2

## v0.7.2 · interface polish, from a study of JRPG menus (2026-12-04)

Double-click `index.html`. Play is unchanged.

### What is new

You asked: "go study other jrpg uis like ff or others and polish this one even further, menus and
everything". I studied Persona 5 and Metaphor, Expedition 33, Final Fantasy (VII Remake, X, XVI),
Octopath, Sea of Stars, Chained Echoes, Legend of Dragoon, Slay the Spire and Hades.

Much of what they do well we already had:

- trailing health bars;
- the hold on hits;
- a wind-up sound for every attack;
- the turn strip previewing your choice;
- greyed-out skills you can't afford.

This build adds what was missing.

#### Motion (Persona's rule: every screen has its own entrance; most motion is 0.1 to 0.3 s)

- **The command menu slashes in** from the hero's side in about 0.12 s, its rows following two frames
  apart.
- **The chosen row pushes out** with a small overshoot, the sword trail sweeps in under it, and embers
  drift up off its edge.
- **The run screens:**
  - the title slab slashes in from the right, then the choices are dealt in four frames apart;
  - the side panel slides in when you come back from a fight;
  - the map slides in.
- **Between the map and a fight, and back:** the screen goes dark behind one hot slash, which opens in
  about half a second, with a slash sound.
- **A fight's opening:** the hero's slab rises in, then the turn strip drops in.
- **Gold counts up and health drains or fills** on the run's side panel. A boon you just gained
  flashes once.
- **Feedback:**
  - big damage numbers pop in from a size up;
  - COUNTER! slashes in from the right.

#### Information (Octopath, FF and Triangle Strategy show the target; Persona shows cost)

- **Aiming shows a target slab** at the top right:
  - the enemy's name, health and stagger;
  - **when it acts** (in red when it acts next);
  - **what your move would do with clean presses** ("up to 28"). That part of its health blinks.
- **A move you can't afford** says how much it needs (NEED 6) in red. Choosing it buzzes, and the row
  shakes.
- **Red means only "can't":** shop prices you can't pay are red, and their rows are dimmed.
- **Rarity by count as well as colour:** one dim gem for a boon, two bright ones for a rare one. A rare
  reward catches the light as it lands.
- **The map plans ahead** (Slay the Spire): every node still reachable through the chosen one lights
  up, and the rest dims. The path to the chosen node runs like a fuse, and where you stand pulses.
- **After a fight:** clean presses, perfect blocks, counters, your best hit, and the damage you took
  (or "untouched").
- **Key prompts are drawn as key caps** (SPACE, ESC, ARROWS).

#### Sounds and options

- New sounds: a lower one for going back, a dull buzz for a refusal, coins on a reward, the slash.
  Moving in a menu varies its pitch a little.
- **Options → Motion: Reduced** makes menus appear at once, drops the slash, and calms the camera
  shake. (Metaphor's designers said that very stylish menus need this.)

Pictures: `docs/look/ui/v0.7.2-*.png` and `docs/look/gif/ui-fight-opens.gif` (a fight opening:
the slash, the menu, the hero's slab and the turn strip).

### Checklist

1. Do the menus feel snappier and more alive? Is any motion too slow or too much?
2. Does the target slab help you choose? Is "up to N" useful?
3. Does the map's reachable-path lighting help you plan?
4. Is the slash between the map and fights good, or does it get old by the tenth fight?
5. Try Options → Motion: Reduced. Is it calm enough?

### Checked by me

- 180 bot fights: 0 judging differences, and replays repeat. The new tally after a fight changes
  nothing in play.
- Every screen drawn: map, reward with the tally, shop with one you can't afford, the menu, aiming,
  options.
- The real game: map → slash → fight → menu → a refused ultimate (NEED 6, buzz) → options. No console
  errors. I checked the slash halfway through by freezing the clock.
- **Not checked:** how the motion feels at full speed by hand, and the new sounds by ear.


<a id="v0.7.1"></a>
## v0.7.1

## v0.7.1 · hyuugame's own interface (2026-12-04)

Double-click `index.html`. Play is unchanged; only the interface is new.

### What is new

You asked: "can we make the ui inherently diff from gravecaller?", then "make it its own thing", then
"keep building". The old interface was Gravecaller's own window kit with gold in place of blue. It is
replaced everywhere: the fight screen, the command menu, options, the run's map, rewards, the shop,
rests and the end of a run.

- **No windows.** A panel is a slab of charcoal with one edge sliced on a slant, as by the hero's sword.
  - The cut edge glows in the colours of his sword's fire trail and sheds a few embers.
  - The other edges fade into the dark.
  - On the map, the two panels meet in one thin slash through the screen.
- **Only the hero's colours:** charcoal, ember, his crimson scarf, cream. All the blue is gone, text
  included.
- **New title lettering:** tall capitals with cut corners, thick uprights and thin crossbars, warm from
  below. Big titles are **sliced** (VICTORY, DEFEATED, COUNTER!, AREA 1, the run screens): a hot line
  runs through the word, and its lower half is knocked aside. Damage numbers and skill names use the
  new letters too.
- **The choice:** the chosen row lights up, and the sword's fire trail sweeps under it.
- **Bars are blades** that taper to a point:
  - the hero's health is pale gold;
  - an enemy's is scarf red, with an ember stagger blade under it.
- **Focus is a row of embers.**
- **The turn order:** slanted cards, the one acting now with a hot edge.
- The reward, shop and rest screens drop the big window: a title slab, then each choice on its own
  slab over the stage.

Screens in `docs/look/ui`: `v0.7.1-map`, `-reward`, `-shop`, `-fight-menu`, `-options`.

### Checklist

1. Does it feel like its own game now, not Gravecaller?
2. Is everything easy to read: rows, small text and the HUD over the bright stage?
3. Is the sliced title lettering too much, or should more of the game use it?
4. Do the ember Focus pips read as clearly as the old gems?

### Checked by me

- Every screen drawn headless:
  - map, reward, shop, the run's end;
  - a fight with the command menu, the skills list and the options open.
- The real game in the browser: the map, then a fight, then options open and shut, then an attack.
  No console errors.
- Play is unchanged: no engine file was touched.
- **Not changed yet:** the small text is still the shared font. The look of the ultimate's
  cutscene (its crimson bars) and of the QWER key caps is unchanged, apart from the new letters.


<a id="v0.7.0"></a>
## v0.7.0

## v0.7.0 · the run (2026-12-04)

Double-click `index.html`. The game now opens on the run's map. Fights play as in v0.6.3.

### What is new

You asked for "a roguelike function with normal fights, elites, etc." and chose a branching map, boons
plus gold, and a run that ends when you fall.

#### The map

- An area is 8 rows. You start at the bottom and pick one of the nodes your path leads to, up to the
  boss at the top. The whole map is seen from the start. Far nodes are faded, and a key is on the left.
- Node kinds:
  - **Fight:** normal enemies (one or two early, up to three later).
  - **Elite:** the golem, alone or with a Duskwing. Never on the first row.
  - **Shop**, **Rest**, and a row of **Treasure** in the middle.
  - A rest always comes just before the **Boss**.
- **The boss is a stand-in** (the golem and a Tusker together) until your first boss is designed.
- Arrow keys or the mouse to choose; Space or a click to go.

#### Rewards

- A won fight gives 10 to 16 gold and a choice of three boons, or nothing. An elite gives 30 to 38 gold
  and rarer boons. Treasure gives gold and rare boons.
- Boons last for the run:

  | Boon | Effect |
  |---|---|
  | Whetstone | Your three cuts deal +1 each |
  | Steady Stance | A good block lets a quarter through, not half |
  | Kindling | Start fights with 2 more Focus |
  | Iron Lungs | +12 max health, and heal 12 |
  | Light Step | A dodge in time gives 1 Focus |
  | Field Dressing | Heal 6 after each won fight |
  | Riposte (rare) | Counters deal 8 more |
  | Breaker (rare) | Stagger fills a third faster |
  | Crushing Blows (rare) | Broken enemies take double |
  | Ember Heart (rare) | Skills and the ultimate +3 per blow |
  | Last Light (rare) | Last Ember costs 1 less Focus |

- **Shop:** three boons (35 gold, rare ones 60) and Mend 15 health (20 gold).
- **Rest:** heal 35% of max health, or train (learn one boon).
- Health carries from fight to fight. **Falling ends the run.** Space starts a new one.

#### Enemies

- The golem is now the elite. The Tusker is trimmed to three attacks (gore, frenzy, charge). The
  Duskwing keeps three (rake, flurry, dive).
- New normal enemies come next. I'll show you their looks first.

Screens in `docs/look/run`: `map`, `reward`, `elite-reward`, `shop`, `rest`, `over`, `won`.

### Checklist

1. Play one whole run. Does picking a route feel like a real choice?
2. Are the boons worth choosing between? Any that are always or never picked?
3. Is the gold about right: one shop buy every two or three fights?
4. Is rest-or-train a fair choice?
5. **Fight length (still open):** a good player wins a fight in about 26 to 31 s; the plan said 60 to
   90 s. A whole run is about 6 or 7 fights. Raise enemy health, or keep fights short?

### Checked by me

- 360 bot fights: 0 judging differences, and replays repeat.
- 90 whole runs played by the bot, 30 at each skill:

  | Bot skill | Runs cleared | Average fight |
  |---|---|---|
  | 0.4 (weak) | 9 of 30 | 27 s |
  | 0.6 (good) | 28 of 30 | 26 s |
  | 0.8 (strong) | 30 of 30 | 20 s |

  Weak runs fall mostly to the three-enemy fight late on.
- In the browser: map → a Tusker fight (played by the bot) → +14 gold → took Whetstone → back on the
  map → a rest → the next fight with health and Whetstone carried. No console errors.
- **Not checked:** a whole run by hand, and how the map reads at a glance.


<a id="v0.6.3"></a>
## v0.6.3

## v0.6.3 · heavier hits, and the stagger gauge (2026-12-04)

Double-click `index.html`. Everything else is as in v0.6.2.

### What is new

You asked to "make hits more natural and feel heavier, keep building".

#### Heavier hits

Every blow now has a weight, from its damage, whether it is a burst or a thrust, and (for enemies) the
monster's mass. Everything about the hit grows with it:

- **The hold on contact.** A clean heavy cut freezes both fighters for about 0.15 s, a light one for about
  0.09 s; good presses hold less.
- **Knockback that looks natural.** The target is thrown back harder and comes back more slowly, like a
  heavy body on a spring:
  - a rising cut lifts it a little;
  - a falling cut drives it down into its knees;
  - its feet skid with dust on heavy hits.
- **The striker rebounds** off the impact by a few pixels after the hold.
- **The camera judders along the line of the blow**, heavy and low, instead of jittering at random. Heavy
  falling blows also drop it a little, and it punches in slightly more.
- **A low thud** sounds under every heavy hit, as well as the slash.
- **Hits on the hero** get the same:
  - a blow that lands holds, then throws him back, further for heavier blows, with dust at his heels;
  - a good block drives him back through his heels;
  - the Golem pushes hardest.

#### The stagger gauge (from the plan, section 3)

- Each enemy has an amber gauge under its health bar (golem 46, Tusker 28, Duskwing 16). It fills from:
  - your clean hits (by their damage) and good hits (less);
  - each perfect block of its attacks;
  - counters (by their damage).
- **Full, it breaks:**
  - BREAK!, a crack and a burst of amber;
  - BROKEN over its name;
  - it slumps forward, head hanging, swaying, with stars circling its head;
  - while broken it takes **1.5 times damage**, counters included.
- **It loses its next turn** (DAZED) and stays broken through it, so you always get at least one turn on
  it. It gets up at the start of the turn after, with the gauge empty, and acts.

GIFs in `docs/look/gif`:

- `hits-heavy.gif`: the basic chain landing on a Tusker.
- `hits-taken.gif`: the golem's string, with blocks and hits taken (the bot blocks badly on purpose).
- `golem-break.gif`: a break, bonus hits while it is dazed, and it getting up.

### Checklist

1. Do the hits feel heavier? Is any hold too long, or any knockback too much?
2. Is the hero's knockback when hit right?
3. Does breaking an enemy feel like a reward? Too easy to fill, or too slow?
4. **Fight length:** with counters and breaks, fights are shorter. A good player (bot at 0.6) now wins in
   about 31 to 36 s; the plan says 60 to 90 s. Raise enemy health, or keep them short?

### Checked by me

- Every move meets the timing rule. 360 bot fights: 0 judging differences, and replays repeat.
- Traced the breaks in the engine. The golem breaks around 7 s, the hero gets a turn on it (bonus hits of
  12, 16 and 27), it loses its turn, then it gets up and acts.
- In the real game in the browser, a bot played Two Tuskers in real time: both broke, both fell while
  broken, no console errors.
- Fixed while checking:
  - the new camera judder broke the very first frames of a fight (the camera's place came out as not a
    number before anything had shaken);
  - the BROKEN tag covered the golem's head.
- **Not checked:** how the weight feels by hand, and the thud by ear.


<a id="v0.6.2"></a>
## v0.6.2

## v0.6.2 · the counter throws them off balance first (2026-12-04)

Double-click `index.html`. Everything else is as in v0.6.1.

### What is new

You asked for the counter to be "like throwing the enemy off balance and hitting it, like give it some
prep", and to research Expedition 33's counters.

**What I could find:**

- In Expedition 33, parrying every blow of an enemy's combo gives an automatic counterattack, on top of
  the damage avoided and the AP gained.
- Counters after jump-dodges don't interrupt the enemy's combo.
- I found no detailed description of the counter's animation, so the beats below are my own design,
  following the usual parry, stagger and punish pattern.

**The counter now comes in three beats:**

1. **Break.** The last perfect block shoves the attack aside. The enemy reels back off balance: knocked
   back, rocked back on its heels, head flung up, wobbling, its attack frozen where it was turned. A
   flier is knocked up as well. The heavy golem moves least.
2. **Prep, in slow motion** (about a quarter speed, about a second of real time):
   - he shoves the blade out, sets his feet back, draws the blade to his hip and coils;
   - embers gather at his feet and a ring of fire closes in on him;
   - a glint runs along the blade at the end.
3. **Strike.** Time snaps back to full speed:
   - he lunges across and cuts down through the enemy with an ember smear;
   - on contact everything freezes for a moment (a hit-stop) while the camera punches in further;
   - then the enemy is flung back with a flare, a star and sparks;
   - the fire trail stays along the cut, and COUNTER! and the damage appear.

   He steps back to his place as it eases out.

- The whole counter lasts about 1.7 s of real time. The camera zooms in for the prep and punches in on
  the hit; the stage darkens.
- Sounds follow the beats: the block's ring and a falling swell, a charge as the embers gather, the
  glint, then the whoosh, the hit, the crack and the fire.

GIFs in `docs/look/gif`, filmed in real time:

- `golem-string-counter.gif`;
- `tusker-string-counter.gif`;
- `duskwing-string-counter.gif`.

### Checklist

1. Does the enemy read as thrown off balance? Too much, too little?
2. Is the prep the right length (about a second)?
3. Does the hit land hard enough (the freeze, the punch-in, the fling)?
4. Should every counter look the same, or should longer strings get a bigger counter?

### Checked by me

- 360 bot fights: 0 judging differences, and replays repeat. Only the view and the clock changed.
- In the real game in the browser, with real Space presses:
  - the first Tusker's Gore was blocked perfectly, and the counter lasted 1.68 s of real time;
  - presses during it landed within 2 ms of the right fight time;
  - the second Tusker's Gore, right after, was blocked perfectly as normal;
  - no console errors.
- Watched the counter frame by frame on the Tusker, the golem and the Duskwing.
- **Not checked:** how it feels by hand, and the sound by ear.

Sources: [Automaton: dodges, parries, jumps and Gradient Counters](https://automaton-media.com/en/tips/clair-obscur-expedition-33-how-to-get-the-hang-of-dodges-parries-jumps-and-gradient-counters/),
[Sportskeeda: how to parry, dodge and jump](https://www.sportskeeda.com/esports/how-parry-dodge-jump-clair-obscur-expedition-33),
[Maxroll combat guide](https://maxroll.gg/clair-obscur-expedition-33/guides/combat-guide).


<a id="v0.6.1"></a>
## v0.6.1

## v0.6.1 · the counter in slow motion (2026-12-04)

Double-click `index.html`. Everything else is as in v0.6.0.

### What is new

You asked to "give the full counter a cool slow mo effect and zoom in". When the last blow of a string
is blocked perfectly:

- **Slow motion.** The fight slows to about a fifth of its speed. He steps in and cuts back slowed, and the
  fire trail, sparks and the enemy's recoil all play out slowly. Then it eases back to full speed. About
  1.8 s of real time from the block to full speed.
- **Zoom.** The camera snaps in on the two of them (1.7 times) and pulls back out as the speed returns.
- **The stage darkens** behind them, deepest at the edges, while it is slowed.
- **Sound.** A low swell falls away as time slows; the riposte's sounds come as the cut lands.
- Health bars and names over the enemies hide while the camera is in; damage numbers follow the zoom.
- Key presses stay exact: a press during the slow motion is placed on the slowed clock (checked to within
  a millisecond), and the next attack after it is judged as normal.

GIFs in `docs/look/gif`, now full frame and filmed in real time, so they show the slow motion as you
would see it:

- `golem-string-counter.gif`;
- `tusker-string-counter.gif`;
- `duskwing-string-counter.gif`.

### Checklist

1. Is the slow motion the right length? Too slow, or not slow enough?
2. Is the zoom too close, or not close enough?
3. Too dark?

### Checked by me

- 360 bot fights: 0 judging differences, and replays repeat. The engine is unchanged; only the clock
  that drives it slows.
- In the real game in the browser, with real Space presses:
  - the first Tusker's Gore was blocked perfectly and countered, in slow motion lasting 1.76 s of real time;
  - presses made during it landed within 1 ms of the right fight time;
  - the second Tusker's Gore, right after, was blocked perfectly as normal;
  - no console errors.
- Watched the counter frame by frame in real time.
- **Not checked:** how it feels by hand, and the sound by ear.


<a id="v0.6.0"></a>
## v0.6.0

## v0.6.0 · blocking, and the counter (2026-12-04)

Double-click `index.html`. The hero's side is as in v0.5.9.

### What is new

You asked for blocks against the enemies' attacks:

- "a perfect block deflects all damage";
- "a perfect string of perfect blocks will be a counter attack";
- all on one button, with "no timing square";
- the player learns when to press from facing the enemy;
- the attacks need wind-ups so you have a chance to respond.

#### Blocking

- **Space blocks every enemy blow.** The timing windows are the same as for attacking.
  - **Perfect block:** no damage. The blow is turned aside, the attacker is knocked back a little, and
    PERFECT shows. It also gives 1 Focus, as clean guards did before.
  - **Good block** (a bit early or late): half damage.
  - **Too early, too late or no press:** the whole blow.
- **Counter.** Block every blow of an attack perfectly, and when the last one is turned aside he steps in
  and cuts back, leaving a trail of fire, and COUNTER! goes across the screen.
  - The counter does 12 damage, plus 4 for each blow of the string after the first. A three-blow
    string blocked perfectly is worth 20.
  - One blow blocked less than perfectly, and there is no counter.
- **Nothing tells you when to press.** I took out:
  - the red marks on the floor;
  - the blue flash before special attacks;
  - the practice mode's closing ring on enemy attacks.

  What is left is each attack's wind-up and its sound.
- **Shift still dodges.** A dodge in time takes no damage, but it never counts toward a counter and gives
  no Focus: the safe choice. (Tell me if you would rather drop it.)
- The old counter (a clean guard of a blue-flash attack) is gone; the counter now comes only from a
  whole string.

#### The enemies' attacks

Each enemy has one new three-blow string. Some strings hold the last wind-up a beat longer than the
rhythm before it, to catch a press made by counting. Every wind-up is now held for half a second or more
before the first blow.

- **Sparring Golem**
  - Haymaker: draws its fist right back and holds it.
  - Overhead smash: raises both fists, then holds them higher before it brings them down.
  - Ground pound: a wave runs along the floor; block as it reaches you.
  - **New, One-two and the hammer:** two punches, then both fists raised and held, and the hammer
    comes late.
- **Tusker**
  - Gore: head down, held, then the hook.
  - Charge: blocked now, not dodged.
  - Rear and stamp: rears, holds, crashes down.
  - **New, Frenzy:** two quick hooks, then it rears up and holds a long moment before it stamps.
- **Duskwing**
  - Rake: two rakes in an uneven beat.
  - Dive: blocked now.
  - **New, Flurry:** two quick rakes, then it draws back and hangs there before the third.

The hint along the bottom during an enemy's turn now reads: "Space: block · block every blow perfectly to
counter · Shift: dodge".

### GIFs (in `docs/look/gif`)

The bot defends in these, and its presses are drawn on the film (the SPACE key, and how each was
judged). In the game you see none of that, only the enemy.

- `golem-string-counter.gif`, `tusker-string-counter.gif`, `duskwing-string-counter.gif`: each new string
  blocked perfectly, ending in the counter.
- `golem-attacks.gif`, `tusker-attacks.gif`, `duskwing-attacks.gif`: every attack of each enemy in turn,
  defended by a bot that is good but not perfect, so some blocks are good, some blows get through, and
  some are dodged.

### Checklist

1. Can you learn each attack's timing from its wind-up? Which one is unfair, and which too easy?
2. Do the delayed last blows feel like a fair trick?
3. Does the counter feel like enough of a reward? Bigger, or with more to it?
4. Is the perfect window right? It is the clean window from Options (0.07 s either side on Normal).
5. Keep Shift dodge, or drop it?

### Checked by me

- Every move meets the timing rule.
- 360 bot fights: 0 judging differences, and replays repeat. Skilled play now ends fights sooner,
  because counters do real damage.
- Direct tests against the engine, on the Tusker's Frenzy:
  - all perfect blocks: no damage, a counter for 20;
  - a one-blow attack blocked perfectly: a counter for 12;
  - one good block in the string: no counter;
  - perfect dodges: no damage, no counter;
  - good blocks: half damage;
  - no presses: the whole damage;
  - a press made on the rhythm into the delayed blow: that blow lands.
- In the real game in the browser, with real Space presses timed to the blows: two Gores and a Frenzy all
  blocked perfectly, each ended in COUNTER!, no damage taken, no console errors.
- **Not checked:** how it feels to learn the attacks by hand, and the balance of the fights beyond the bot
  numbers.


<a id="v0.5.9"></a>
## v0.5.9

## v0.5.9 · Last Ember on Q W E R (2026-12-04)

Double-click `index.html`. Everything else is as in v0.5.8.

### What is new

You asked for the ultimate to be pressing "QWER buttons in a certain order that appears on screen".
Now:

- **Each of Last Ember's five presses wants a key: Q, W, E or R.** The order is new every time you use
  it, and the same key never comes twice in a row.
- **The whole order is on screen from the start.** A row of five keys stands in the bottom bar while he
  charges, so you can read it ahead.
- **Pressing:**
  - the key that comes next is lit, with a frame closing on it as its cut comes. It goes down when
    pressed;
  - the right key in time hits as before. Clean or good is judged by timing, as with Space;
  - the wrong key (Space included) counts as a miss, with "WRONG KEY" shown;
  - keys already played stay in the row: gold for a hit, grey with a red cross for a miss.
- **R and restart.** While Last Ember plays, and for a second after, R is a game key. Otherwise R still
  restarts the fight.
- Everything else (Attack, the skills, guarding and dodging) still uses Space and Shift.

GIFs in `docs/look/gif`, now full frame so the row of keys shows. The bot's presses are drawn in the top
bar:

- `hero-last-ember.gif`: played well;
- `hero-last-ember-misses.gif`: played badly, with wrong keys and misses.

### Checklist

1. Is this the kind of key order you meant? Is a fresh order every time right, or should the order be
   fixed so it can be learned?
2. Is there enough time to read the order during the charge? The cuts are 0.3 s apart.
3. Are the keys big enough and easy to tell apart? Is it clear which one comes next?
4. Should wrong keys count as misses, as now, or be forgiven?

### Checked by me

- 360 bot fights: 0 judging differences, and replays repeat. The bot presses the right letter, or a
  wrong one when it means to.
- Direct tests against the engine:
  - 45 different orders in 50 fights;
  - never the same key twice running;
  - Space or a wrong letter in time counts as wrong;
  - the right letter in time is clean, and a little late is good;
  - the same seed gives the same order.
- In the real game in the browser:
  - Last Ember played from a real turn, with real key presses: order R W R Q W;
  - the first R hit and did not restart the fight;
  - a deliberate wrong key at cut 3 was judged wrong;
  - no console errors.
- **Not checked:** how it feels with your own hands at full speed.


<a id="v0.5.8"></a>
## v0.5.8

## v0.5.8 · the fire as the sword's trail (2026-12-04)

Double-click `index.html`. Everything else is as in v0.5.7.

### What is new

You asked for the fire to be "more a trail of the sword". The wispy fire stays, but each timed cut now
leaves it the way a blade would leave a streak:

- **Drawn as the blade goes.** The fire follows the swing along the cut (over about 0.07 s) instead of
  lighting the whole crescent at once.
- **Shaped like a trail:**
  - thin and faint where the swing began;
  - thick, white-hot and tallest where the sword ends.
- **Burns back toward the sword.** The start of the trail burns out first and the end last, so as it
  dies the trail shrinks back along the cut toward the blade, like a comet's tail.
- The wisps, the blade's wind and the soft tips are as in v0.5.7.

GIFs in `docs/look/gif`:

- `last-ember-cuts.gif` (the cuts, close up);
- `hero-last-ember.gif` and `hero-last-ember-misses.gif`.

### Checklist

1. Does it read as the sword's trail now?
2. Is the start of the trail too faint, or does it burn out too fast?
3. Does the trail form at the right speed?

### Checked by me

- 360 bot fights: 0 judging differences, and replays repeat.
- The game loads as v0.5.8 with no console errors.
- Watched all five cuts frame by frame.
- Timed in the browser: still about 2 ms per burning cut.
- **Not checked:** how it feels at full speed with your own presses.


<a id="v0.5.7"></a>
## v0.5.7

## v0.5.7 · wispy fire (2026-12-04)

Double-click `index.html`. Everything else is as in v0.5.6.

### What is new

You asked for the fire to be "more wispy". It is still one coherent flame, but now:

- **A thinner burning crescent.** The band of fire along each timed cut is about a third thinner, and less
  of it is white-hot.
- **Wisps:**
  - about one column in three runs on as a long, thin wisp, and the rest die into a low body;
  - the wisps sway as they rise, and the sway travels up them, so they curl;
  - the blade's wind blows them back harder than before;
  - cold gaps rise through the thin parts, so the tips break off and float free;
  - each wisp changes at its own moment, about four times a second, so they never all jump at once.
- **Soft tips.** The two outer colours (the red and the dark red rim) are now see-through, so a wisp's tip
  fades out instead of ending hard.
- **The same everywhere.** The floor fires after the finisher, the Rising Ember slam and the Heartfire
  charge are wispy too. The floor fires were made taller to make up for it.
- It still runs quickly: about 2 ms a frame for each burning cut.

GIFs in `docs/look/gif`:

- `last-ember-cuts.gif` (the cuts, close up);
- `hero-last-ember.gif` and `hero-last-ember-misses.gif`;
- `hero-rising-ember.gif` and `hero-heartfire.gif`.

### Checklist

1. Wispy enough now, or too thin? Has it lost the coherent flame you wanted?
2. Do the wisps blow back too far, or not far enough?
3. Are the floor fires (finisher, slam, charge) right?
4. Does the game stay smooth during the cuts?

### Checked by me

- 360 bot fights: 0 judging differences, and replays repeat.
- The game loads as v0.5.7 with no console errors.
- Watched the cuts, a close-up of the wisps, the finisher, the slam and the charge, frame by frame.
- Timed in the browser: 2.0 ms per burning cut (it was 3.3 ms before I moved the sway's sines out of the
  per-cell loop).
- **Not checked:** how it feels at full speed with your own presses.


<a id="v0.5.6"></a>
## v0.5.6

## v0.5.6 · one coherent flame (2026-12-04)

Double-click `index.html`. Everything else is as in v0.5.5.

### What is new

- **Last Ember's timed cuts burn as one wall of fire.** v0.5.5's separate tongues read as "weird pips
  of ember". You asked for one coherent flame, like the fire round Yamamoto's blade in *Bleach*.
  Now:
  - as the blade passes, the whole crescent catches fire behind it, as one body;
  - flames rise off the top of that body and break into licking tongues of different heights, which
    flicker and lean back with the blade's wind;
  - the ends of the cut burn out first and the middle last; the fire shrinks as it dies;
  - colours run white-hot at the heart, through gold and orange, to a dark red rim;
  - a clean cut burns higher (about 1.5 times his height) than a good one. A missed cut stays cold.
- **The same fire everywhere:** the floor fires of the finisher, the Rising Ember slam and the Heartfire
  charge are now drawn the same way, as one body each instead of small flames.
- The fire is drawn behind the fighters, so it never hides them.
- It is made to run quickly: each burning cut costs under 2 ms a frame.

GIFs in `docs/look/gif`:

- `last-ember-cuts.gif`: the cuts, close up;
- `hero-last-ember.gif` and `hero-last-ember-misses.gif`;
- `hero-rising-ember.gif` and `hero-heartfire.gif`.

### Checklist

1. Is this the coherent flame you meant? Too big, too solid, or not wild enough at the top?
2. Should the fire lean back harder with the blade's wind, or rise straighter?
3. Do the floor fires (finisher, slam, charge) match?
4. Does the game stay smooth during the cuts on your machine?

### Checked by me

- 360 bot fights: 0 judging differences, and replays repeat.
- The game loads as v0.5.6 with no console errors. The ultimate plays through on the film page with no
  errors.
- Watched the cuts, the finisher and Rising Ember frame by frame.
- Timed in the browser: a burning cut went from 4.8 ms to 1.8 ms a frame after the speed-up.
- **Not checked:** how it feels at full speed with your own presses.


<a id="v0.5.5"></a>
## v0.5.5

## v0.5.5 · fire blown off the crescent every which way (2026-12-04)

Double-click `index.html`. Everything else is as in v0.5.4.

### What is new

- **Last Ember's timed cuts: the crescent stays, and fire comes off it in tongues.** The user's answers:
  - the crescent plus fire;
  - each piece burns out "like how a fire would normally burn and random dissipate in different
    directions as if blown by the wind of the blade";
  - about 1.5 times the hero's height;
  - work from their sketch and reference picture.

  Now:
  - as the blade passes each point of the crescent, a tongue of fire comes away from it, from the edge
    and further in;
  - **direction:** each tongue goes its own way, mostly thrown back off the cut and out from it, but
    scattered: some rise, some curl down, and each bends as it goes;
  - **length:** some flick out short and are gone in a quarter of a second; others stream on for most of
    a second and burn away slowly. The longest reach about one and a half times his height;
  - they are drawn as one fire, Gravecaller's Eclipse fire in his colours. Each tongue thins, loses its
    rim and breaks into flat bands at the end.
- A clean cut throws more tongues, and longer ones, than a good one. A missed cut stays cold.
- The torch trials (fire left only where the blade had been) are gone; the user turned that direction
  down before it was finished.

GIFs: `docs/look/gif/last-ember-cuts.gif` (the cuts, close up), `hero-last-ember.gif`,
`hero-last-ember-misses.gif`.

### Checklist

1. Is this the fire you drew? Too many tongues, or too few?
2. Is the mix of short and long right?

### Checked by me

- 360 bot fights: 0 judging differences, and replays repeat.
- The game loads as v0.5.5 with no console errors, and Last Ember plays from the menu.
- Watched the cuts frame by frame.
- **Not checked:** how it feels at full speed.


<a id="v0.5.4"></a>
## v0.5.4

## v0.5.4 · fire as whole bodies, the way Gravecaller's Eclipse burns (2026-12-04)

Double-click `index.html`. Everything else is as in v0.5.3.

### What is new

The user drew the effect and sent a reference picture of a sheet of fire streaming off a swung blade:
"look at how the fire is generated in eclipse from gravecaller ... not these small little vectors of
flame, but entire bodies that look real ... like wind ... the fire dissipates like stratus clouds".

- **All fire is now drawn the way Gravecaller's Eclipse is** (its `JobFX.fire` and `drawFires`), in his
  ember colours (`skPuffs` in `js/skillfx.js`):
  - many puffs overlap, each a teardrop round at its front and drawn out into a curling point behind;
  - they are drawn together as one body, pass by pass: a dark red rim, the orange body, a gold heart
    in the young ones, a few bright streaks along the flow, and a white-hot root;
  - old puffs lose their rim and thin out into flat bands with gaps between them, like stratus cloud.
- **Last Ember's timed cuts:** fire now pours off the length of the blade, not only its edge, as it
  sweeps.
  - **The sheet:** it is blown back along the cut the way the blade came, out from it and upward with
    the heat. It stretches into long strands and thins away.
  - **Behind the bodies:** it is drawn behind the fighters, as in the reference picture, so the hero and
    the enemy stay readable.
  - **Clean or good:** a clean cut throws a fuller, longer sheet than a good one. A missed cut stays
    cold.
- **The other fires** (Last Ember's finish and its call, the charge at his feet, Rising Ember's slam)
  are now rising bodies of the same fire, not rows of small flames.

GIFs (in `docs/look/gif`):
- `last-ember-cuts.gif`: the four cuts, close up;
- `hero-last-ember.gif`: the whole ultimate;
- `hero-last-ember-misses.gif`: played badly, to compare;
- `hero-rising-ember.gif` and `hero-heartfire.gif`.

### Checklist

1. The fire off the slashes: closer to the reference? Too much, or not enough?
2. Does it thin out the way you meant ("like stratus clouds")?
3. The other fires (the finish, the slam, the charge): do they fit now?

### Checked by me

- 360 bot fights: 0 judging differences, and replays repeat.
- The game loads as v0.5.4 with no console errors, and Last Ember plays from the menu.
- Watched the cuts, the finish and the call frame by frame.
- **Not checked:** how it feels at full speed, and whether the frame rate holds on a slower computer
  (the sheet draws a few hundred puffs at its fullest).


<a id="v0.5.3"></a>
## v0.5.3

## v0.5.3 · Last Ember's slashes leave a trail of fire (2026-12-04)

Double-click `index.html`. Everything else is as in v0.5.2.

### What is new

- **A fire trail blown off each slash.** v0.5.2's small upright flames were the wrong idea. The user
  wanted "a flame that dissipates from the path of the blade, like he slashes up and the flame appears
  as if its angled with the slash and blown back like wind, tongues of flame wisping away in the wind".
  Now, on each timed cut of Last Ember:
  - as the blade's leading end passes each point of the crescent, a tongue of flame streams out from
    it, lying along the cut and pointing back the way the blade came, bent outward like fire on a
    swung torch;
  - it grows in a blink, clings to the path for a moment, then is blown off along its own line: it
    drifts back, curls, rises a little as heat does, thins, and tears away from its root;
  - what tears off breaks into small wisps that drift on, with thin curls of smoke.
- **One fire, the Gravecaller way:** the tongues are drawn together, with a dark body, a bright edge
  hotter toward the tips and a dark outline, 12 frames a second.
- **Clean or good:** a clean cut leaves a fuller trail, with longer tongues, than a good one. A missed cut
  stays cold.

GIFs: `docs/look/gif/last-ember-cuts.gif` (the four cuts, close up), `hero-last-ember.gif`,
`hero-last-ember-misses.gif`.

### Checklist

1. Does the trail read as fire blown off the blade's path?
2. Is it too thick or too long? Should it hang on longer before it blows away?

### Checked by me

- 360 bot fights: 0 judging differences, and replays repeat.
- The game loads as v0.5.3 with no console errors, and Last Ember plays from the menu.
- Watched the cuts frame by frame, close up.
- **Not checked:** how it feels at full speed with your own presses.


<a id="v0.5.2"></a>
## v0.5.2

## v0.5.2 · Last Ember's slashes catch fire (2026-12-04)

Double-click `index.html`. Everything else is as in v0.5.1.

### What is new

- **Flames along the slashes.** The user asked for "flames along them wisping off as they slash if the
  attack is correctly timed".
  - **Timed cut:** each of Last Ember's first four cuts sweeps its crescent of fire, and small loose
    flames catch all along it as the blade's leading edge passes.
  - **The flames:** each burns for a moment, lifts, and drifts back off the line of the cut. Then a lick
    breaks from its tip and floats away, and a thin curl of smoke follows.
  - **Clean or good:** a clean cut throws off more flames, and taller ones, than a good one.
  - **Missed cut:** stays cold: no crescent, no flames.
- The flames are the same Gravecaller-style flames as the finish (`skFlames` in `js/skillfx.js`, now
  shared by both).

GIFs: `docs/look/gif/last-ember-cuts.gif` (the four cuts, close up), `hero-last-ember.gif` (the
whole ultimate), `hero-last-ember-misses.gif` (played badly, to compare).

### Checklist

1. Do the flames along the slashes read as wisping off? Too many, or too few?
2. Is the difference between a timed cut and a missed one strong enough now?

### Checked by me

- 360 bot fights: 0 judging differences, and replays repeat.
- The game loads as v0.5.2 with no console errors, and Last Ember plays from the menu.
- Watched the four cuts frame by frame.
- **Not checked:** how it feels at full speed with your own presses.


<a id="v0.5.1"></a>
## v0.5.1

## v0.5.1 · Gravecaller's fire, and enemies that take a hit (2026-12-04)

Double-click `index.html`. Everything else is as in v0.5.0.

### What is new

- **Fire the Gravecaller way.** The user said the fire at the end of Last Ember should look "less
  weird, like give it wispy effects that fit the general art style of the game, take a look at
  gravecaller". The flames are now drawn as Gravecaller's loose flames, in its ember colours:
  - each one shoots up, lifts off the floor as it burns, sways and leans on its own beat, and dies
    down, burning away from the bottom;
  - a dark body inside a bright edge that gets hotter toward the tip, with a dark outline, drawn 12 times
    a second;
  - flames that overlap burn as one fire, and a big one has a smaller tongue licking beside it;
  - near the end, a lick breaks off the tip and floats up on its own, and a thin curl of smoke follows.

  Last Ember's finish now burns where the blade went in, then catches along the seams on both sides.
  The same flames are used for Rising Ember's slam, the charge at his feet, and the call.
- **Recoil.** A struck enemy holds still through the freeze on contact, then:
  - it is thrown back and comes back more slowly;
  - it rocks back about its feet and settles past upright once;
  - its head (the Duskwing's wings) is flung with it, and its knees give a little.

  Heavy blows, the slam, the thrust and Last Ember's finish throw it further. The golem barely rocks,
  the Duskwing is thrown up as well as back, and tails, manes and moss trail the knock.

GIFs: `docs/look/gif/hero-last-ember.gif`, `hero-rising-ember.gif`, `hero-chain.gif`,
`enemy-recoil.gif`, `golem-recoil.gif`.

### Checklist

1. The fire: does it fit now? Is it wispy enough, or too busy?
2. Recoil: natural? Too much or too little on any of the three?

### Checked by me

- 360 bot fights: 0 judging differences, and replays repeat (the recoil only changes how things look).
- The game loads as v0.5.1 with no console errors, and a turn plays.
- Watched frame by frame: Last Ember's finish, and the chain hitting the Tusker.
- **Not checked:**
  - the Duskwing's and the golem's recoil, other than in the GIFs;
  - how it feels at full speed.


<a id="v0.5.0"></a>
## v0.5.0

## v0.5.0 · the hero's full kit, his eyes, a battle stance, and livelier enemies (2026-12-04)

Double-click `index.html`. Controls are as before. The menu now reads Attack, Skills, Last Ember, Brace.

### What is new

- **Eyes.** Two in his turned view, one side-on and two from the front: a dark lash over a red iris.
- **A battle stance.** Standing by, he no longer rests the sword on his shoulder. He is on guard:
  - knees bent, turned toward the camera, the blade held forward at the hip;
  - he breathes with his whole body and rocks his weight;
  - the point weaves at the enemy, and every few seconds he resets his grip.
- **The full kit:**
  - **Three Cuts** (basic, Attack): as before.
  - **Rising Ember** (skill, 2 Focus, two presses): an uppercut that throws a column of fire up through
    the enemy, then a plunging slam. Fire rises along cracks in the floor and stone flies up.
  - **Heartfire** (skill, 3 Focus, hold and let go): flames gather at his feet and a ring closes in
    while you hold. Let go as the blade flares and he runs it through, throwing rings of fire along
    the thrust.
  - **Last Ember** (ultimate, 6 Focus). His first; more ultimates will come with progression. It plays
    as a cutscene:
    1. Black bars close in, the stage goes dark, the name slides across, and the camera pushes in while
       he raises the blade and charges it. Fire bursts up round him when it is full.
    2. He crosses in a blink and cuts five times. A big SPACE key in the bottom bar has a frame that
       closes on it as each cut comes. Press as each cut lands.
    3. A cut in time hits harder and lands as a crescent of fire. Each one is also left hanging in the
       air across the enemy.
    4. A missed cut still lands, but weak and dull grey, and the combo goes on.
    5. The fifth is a leap and a slam. In time, it sets off every hanging cut and splits the screen top
       to bottom, and the floor cracks and burns. Missed, only dust goes up.
    6. The hits and the damage are counted in the corner.
- **Effects taken from Gravecaller, in his ember colours:** crossed needles of light, tongues of
  flame standing on the floor, thrown shards, cracks running over the floor, rings along a thrust, a
  turning sigil under the enemy before the last blow, and embers drifting through the dark.
- **Livelier enemies:**
  - Their loose parts trail every move and swing past when it stops: the Tusker's tail, bristles, mane
    and ears, the Duskwing's tail fan and crest, and the golem's moss and heavy upper body.
  - Standing by, they breathe with the whole body and rock their weight.
  - The Tusker tosses its head and snorts steam, and scrapes the floor with a hoof.
  - The Duskwing bobs, sways and snaps at the air.
  - The golem rolls its shoulders and sheds grit.

### GIFs (in `docs/look/gif`)

The skill GIFs show the button presses: the SPACE key goes down at each press, HOLD with a bar while
it is held, and how each press was judged.

- `hero-last-ember.gif`: the ultimate played well.
- `hero-last-ember-misses.gif`: played badly (two hits), to compare.
- `hero-chain.gif`, `hero-rising-ember.gif`, `hero-heartfire.gif`.
- `hero-stance.gif`: close up, his eyes and the battle stance.
- `enemies-idle.gif` (Tusker and two Duskwings) and `golem-idle.gif`: standing by.

### Checklist

1. Last Ember: does it feel like a cutscene? Is the charge too long or too short (about one second)?
2. Are the five prompts clear enough? Is the difference between a hit and a miss obvious?
3. Is 6 Focus right for the ultimate? The bot reaches it about once every one or two fights, because
   it spends Focus on skills first.
4. The eyes and the battle stance: better? Is the blade at the hip right, or should it be held higher?
5. The enemies: still stiff? Which one most?
6. Any effect that is too much, especially the flash and the screen split.

### Checked by me

- Every move meets the timing rule (a blow's first key starts at least 0.16 s after the last landing).
- 360 bot fights: 0 judging differences, and replays repeat.
- The game loads as v0.5.0 with no console errors. Last Ember played in the real game from the menu,
  left unpressed, in both hero looks: every cut landed as a miss, and the combo ran to the end.
- Watched frame by frame:
  - all four moves;
  - Last Ember played well and played badly;
  - the stance;
  - the Tusker's idle.
- Fixed while checking:
  - the first flash whited out the whole frame;
  - enemy names, health bars and the HP plate stayed in place when the cutscene zoomed in;
  - Brace was raising dash dust.
- **Not checked:**
  - how it feels at full speed with your own presses;
  - sound for the new effects (ignite, crack, the final boom): written, but not heard.


<a id="v0.4.1"></a>
## v0.4.1

## v0.4.1 · our own hero the Gravecaller way, and everyone turned toward the camera (2026-12-04)

Double-click `index.html`. Controls and fights are as before. In Options (Esc), "Hero look" and
"Enemy look" still switch between Gravecaller and Old.

### What is new

- **Designed the Gravecaller way from now on.** People are hand-drawn head, torso and leg maps in
  Gravecaller's five views, moved by its rig, with arms, cloth and weapon drawn in code. Monsters are
  sculpted by its sculptor. The characters themselves are ours.
- **The hero is his own man again.** He still moves on the hunter's rig, but the drawing is his own:
  - his own head maps: fluffy silver hair, bangs over one eye, a hard brow;
  - his own torso: a short black jacket with gold trim and buttons, a red scarf at the throat, a
    brown belt;
  - boots with red cuffs;
  - his scarf, long and torn, is his cape (no coat tails);
  - no pauldron, two bare hands;
  - his own straight blade with an ember core.
- **Turned toward the camera at rest, like Octopath.** Standing by, the hero turns a step toward the
  camera (Gravecaller's south-east view), and so does his guard, dodge and hurt. The monsters stand
  about 30 degrees round toward you. Each turns side-on to the other side to attack, so wind-ups read
  as clearly as before, and turns back afterwards.
- **The enemies have more life standing by.** On top of their old idles:
  - the whole body slowly drifts round and back;
  - the head looks about on its own, turning in depth;
  - the chest swells with each breath.

  The Duskwing's head snaps between angles like a bird's. Aim at an enemy and it turns its head to
  stare at the hero.

GIFs, filmed on the real stage at 30 frames a second:
- `docs/look/gif/hero-gc-chain.gif`: the hero turned to the camera, then the chain side-on;
- `docs/look/gif/stage-idle.gif`: the pack fight, everyone turned toward you between attacks.

### Checklist

1. Does the hero read as his own character now, with the hunter only as the reference?
2. Turned toward the camera: does it feel like Octopath? Is 30 degrees for the monsters too much or too
   little?
3. Do the enemies still feel still? Which one most?
4. Turning side-on to attack and back: does it help the wind-ups, or is it distracting?
5. Hero size (about 38 pixels): still fine?

### Checked by me

- 360 bot fights: 0 judging differences, and replays repeat.
- The game loads as v0.4.1 with no console errors, and a full turn plays.
- I watched these frame by frame:
  - the hero's poses (pose sheet) and his chain on the stage;
  - the pack fight's idles and attacks.
- Fixed while checking:
  - the turned ready stance pointed the blade into the floor;
  - the scarf was so wide it covered his body in lunges.
- **Not checked:**
  - Heartfire, Ash Flurry and Brace in motion (only as still poses);
  - the hero's back views (he never faces away yet, so they still use the hunter's maps);
  - how it all feels at full speed.


<a id="v0.4.0"></a>
## v0.4.0

## v0.4.0 · trying the Gravecaller look (2026-12-04)

Double-click `index.html`. It opens on Two Tuskers; keys 1, 2, 3 switch fights. Controls are as before.
Fights play exactly as in v0.3.x: only the drawings changed.

**Compare the looks in Options (Esc):** "Hero look" and "Enemy look" each switch between
**Gravecaller** (the new default) and **Old**. The change shows at once.

### What is new

- **The hero is built on Gravecaller's hunter.** Gravecaller's own code is copied in unchanged:
  - its 3D rig, which chases each pose so nothing snaps;
  - its IK arms and legs, and the coat tails, scarf and hair swinging on their own;
  - its hand-drawn head, torso and legs, with the arms and sword drawn from the rig;
  - its attack poses.

  He wears the hero's colours: silver hair, a black coat with gold trim and red lining, a red scarf,
  and a black blade with an ember core. His moves use Gravecaller's poses:
  - **Basic chain:** the rising cut, the backhand, then Heavy Cut.
  - **Rising Ember:** Rising Fang, then Gravebreaker's leap and slam.
  - **Heartfire:** Vital Thrust.
  - **Ash Flurry:** the katana's flurry of cuts.

  Standing by, he rests the sword on his shoulder and taps it, as the hunter does.
- **He is the hunter's size, about 38 pixels tall** (the old drawing was 54). Next to the monsters he
  is now much smaller.
- **The enemies are sculpted the Gravecaller way.** Each body is rounded masses with real depth, lit
  from the upper left, creased where parts pass behind each other, with fur, feathers and moss
  strand by strand. They are still our designs, on their old skeletons, so every wind-up looks the same.
  - **Tusker:** hump, hooked tusks, a bristle ridge and a shaggy mane.
  - **Duskwing:** feather blades on both wings, a red ruff and a hooked beak.
  - **Golem:** stone masses, an iron band, a glowing rune and moss.
- GIFs filmed on the real stage at 30 frames a second, in `docs/look/gif/`:
  - hero: `hero-gc-chain`, `hero-gc-skills`
  - monsters: `tusker-gc`, `duskwing-gc`, `golem-gc`

### Checklist

1. Hero: is this the look you wanted? Does he still feel stiff anywhere?
2. Hero size: is 38 pixels right, or should he be bigger? (Bigger means redrawing the hunter's maps
   larger, not scaling them up.)
3. Do the Gravecaller attack poses fit our moves? Note any that look wrong for what the move is.
4. Enemies: does the sculpted look work here? Which of the three is closest, and which is furthest off?
5. Can you still read every enemy wind-up as easily as before?
6. Anything that flickers, pops or is drawn in front of the wrong thing?

### Checked by me

- 900 bot fights: 0 judging differences, and replays repeat. Every move's data passes its checks.
- The game loads as v0.4.0 with no console errors. A full turn played. Both Options switches change
  the looks back and forth.
- I filmed and watched frame by frame:
  - the hero's chain and Rising Ember;
  - every Tusker, Duskwing and golem move.
- Fixed while checking:
  - the sculpted golem was nearly black on the lit stage, so its stone is lighter now;
  - the Tusker's tusks were too small to read.
- **Not checked:**
  - Heartfire, Ash Flurry, Brace and the hero's guard, dodge and hurt in the new look (only on the
    pose sheet);
  - how anything feels at full speed.


<a id="v0.3.1"></a>
## v0.3.1

## v0.3.1 · the hero moves the Gravecaller way (2026-12-04)

Double-click `index.html` (it opens on Two Tuskers; keys 1, 2, 3 switch fights). Controls are as in
v0.3.0. Only the hero's look changed; fights play exactly as before.

### What is new

- **His cape, his scarf's tail and a lock of his hair now move on their own.** They are simulated
  cloth, so they trail behind him when he dashes in, whip round with each cut, and swing on and
  settle after he stops. Standing still they hang and ripple a little.
- **His chest bends from the waist** instead of tilting as one block: the shoulders and head ride
  forward into a cut and arch back on a wind-up.
- **His elbows bend naturally**, found from where the hand is, instead of being guessed.
- GIFs of the moves, filmed on the real stage at 30 frames a second: `docs/look/gif/`
  (hero chain, Tusker moves, Duskwing moves).

### Checklist

1. Does the hero still look stiff next to Gravecaller's hunter? If so, where: body, arms, head, cape?
2. Watch the cape on the dash in, the three cuts, and the walk back: does it trail and settle
   believably, or does it flap too much?
3. Does anything look wrong for a frame (cape poking through his body, a bent arm snapping)?
4. Tusker and Duskwing GIFs: do you approve their looks? (Still first drafts.)
5. Skills (Rising Ember's leap, Heartfire, Ash Flurry): does the cape help sell them?

### Checked by me

- 1,800 bot fights, three fights and three skill levels: 0 judging differences; replays repeat.
- The game loads as v0.3.1 with no console errors; the cloth runs on the hero in the real game.
- The basic chain was filmed at 30 fps and looked at frame by frame. Fixed while checking: the cape
  folded into a blob when pressed against his back, so each cloth link can now bend only so far.
- **Not checked:** the skills and enemy turns frame by frame with the new cloth (only in passing in
  the monster GIFs), and how it feels at full speed in a real browser window.


<a id="v0.3.0"></a>
## v0.3.0

## v0.3.0 · milestone 2: choices (2026-12-04)

Double-click `index.html`. It opens on **Two Tuskers**. Keys 1, 2, 3 switch between the three fights
(1 the training golem, 2 Two Tuskers, 3 Tusker and Duskwings), and so does the Fight row in Esc options.
Winning moves on to the next fight; losing gives Try Again.

### Controls

| On your turn | Keys | Mouse |
|---|---|---|
| Move in the menu | Arrows or WASD | click a row |
| Choose | Space (or Enter, J, Z) | left click |
| Back | Shift, Esc or Backspace | right click |
| Choose a target | Left and right | click an enemy, then click again |

During a move: **press** Space or left click as each blow lands. For Heartfire, **hold** it down while
the blade charges and **let go** as it flares. On an enemy's turn: Space guards, Shift or right click dodges.

### What is new

- **The menu:** Attack, Skills, Brace. Then a gold arrow picks the target.
- **Focus:** the gems under your health. Clean presses in Attack and clean guards or dodges earn one
  each. Brace earns two. Skills spend them.
- **Three skills,** one of each kind of input:

  | Skill | Focus | Input | What happens |
  |---|---|---|---|
  | Rising Ember | 2 | press | An uppercut that carries him into the air, then a plunging slam with a ring of fire |
  | Heartfire | 3 | hold | Blade drawn back to the hip, embers spiral into it. Let go on the flare: a thrust and a streak of fire |
  | Ash Flurry | 4 | rhythm | Four quick cuts with uneven gaps, then a heavy finisher |

- **Brace:** no attack. He plants himself and glows gold: half damage until his next turn, plus 2 Focus,
  and his next turn comes sooner.
- **The turn strip** along the top: the next eight turns, by speed. While a choice is highlighted, it
  shows where the hero's next turn would land: heavy skills push it back, Brace pulls it forward.
- **Two new enemies** (first drafts, waiting for your look approval):
  - **Tusker**, a bristle-backed boar fiend. Gore (head down, then the tusks hook up): guard. Charge (it
    stamps twice, a red mark appears, it runs at you): dodge. Rear and stamp (it rears up with a blue
    flash): a clean guard counters.
  - **Duskwing**, a carrion fiend on ragged black wings. Rake (two talon strikes in an uneven beat):
    guard both. Dive (it climbs, folds into a dart, a red mark appears, it drops): dodge.
- **Life:** everyone idles. The hero shifts his weight, his blade drifts, and now and then he spins it
  in his hand. On his turn he drops into a ready stance. Tuskers breathe, toss their heads, sniff the
  floor, stamp, swish their tails, and their bristles ripple and rise when you aim at one. Duskwings cock
  their heads like birds, stretch and shake their wings, shed feathers, and open their beaks at you when
  targeted. The golem breathes and sways.
- The hero stands further right, so the menu no longer covers him.

### Checklist

1. Is the menu quick to use with keys, and with the mouse?
2. Does the turn strip make it clear who acts next, and do you notice it shifting as you move through skills?
3. Heartfire: can you feel when to let go from the flare and the sound, without the practice ring?
4. Ash Flurry: can you follow the uneven rhythm by eye and ear?
5. Rising Ember: does the leap and slam feel heavy?
6. Can you tell all five new enemy attacks apart by their wind-ups?
7. Do the Tusker and the Duskwing look right for this game? (Their looks are not approved yet.)
8. Do the idles make the stage feel alive, or is anything too busy?
9. Fights take 40 to 55 seconds; the plan says 60 to 90. Too short, or right?

### Checked by me

- 1,800 bot fights (three fights, three skill levels): 0 judging differences. Replays repeat. Every
  move meets its data rules. No console errors.
- Bot results, normal windows: the 30% bot wins the golem 55% of the time, the Tuskers 42%, the pack
  24%. The 60% bot wins 95 to 100%. The 90% bot always wins.
- Every new move, the skills and the idles were filmed on the real stage and looked at.
- The menu, targeting, Focus costs, hold and release, Brace, and moving on after a win were driven
  through the game's own handlers.
- **Not checked:** how anything feels at full speed, and the sound (all new sounds synthesised, none
  listened to).


<a id="v0.2.1"></a>
## v0.2.1

## v0.2.1 · slicker attacks (2026-12-04)

Same fight as v0.2.0: double-click `index.html`. Only the look of the attacks changed. Damage, timing and
the moment every blow lands are exactly as before (the bot and replay checks give the same numbers).

### What changed

- **Smears.** Every fast swing draws the path its blade swept, the way a sprite artist draws one in-between:
  white-hot at the leading edge, ember, then crimson with a torn trailing end. It holds through the freeze on
  contact, then clears behind the blade. The golem's fists smear in pale stone grit. The counter cut smears in blue.
- **The dash.** He holds a crouch for a beat, then bursts off with dust, leaves crimson afterimages, and skids to a
  stop in front of the golem. The trip home leaves afterimages too.
- **The heavy third cut** now has its own wind-up: he sinks onto his back foot with the blade drawn back behind his
  shoulders and keeps coiling until the swing, instead of holding the sword straight up.
- **A clean press** still shows its own bright arc over the smear, so clean and good cuts look different.
- Lower hit flash on the golem (it was going white), and a thinner counter arc.

### Checklist

1. Attack. Does the dash feel like a burst, and do the afterimages look like speed rather than clutter?
2. Watch the three cuts. Does each one read as one fast stroke, not a jump between two poses?
3. Press cleanly, then late. Can you tell the two apart by the arc on top of the smear?
4. The heavy third cut: does the coil before it make you want to press, and is it still easy to time?
5. Guard the blue-flash smash cleanly. Does the counter cut look sharp?
6. Anything that now looks too busy or too bright?

### Checked by me

- Every cut, the dash, the golem's strikes and the counter filmed at 30 frames a second on the real stage.
- 1,800 bot fights: 0 judging differences, the same wins and lengths as v0.2.0. Replays repeat. No console errors.
- Not checked: how it feels at full speed, and the sound (unchanged, still never listened to).


<a id="v0.2.0"></a>
## v0.2.0

## v0.2.0 · milestone 1: the first exchange (checkpoint)

Built 2026-12-04. **This is the checkpoint:** play one fight and say whether the presses feel good.
The hero (look approved 2026-12-04) fights a sparring golem on the stand-in stage.

### How to run

Double-click `index.html` (Chrome or Edge). No server or install is needed.

### Controls

- **Your turn:** Space or left click starts the hero's three cuts. Press again as each cut lands.
- **The golem's turn:** Space or left click **guards**. Shift or right click **dodges**.
- **Esc**: options (timing windows, timing offset, practice ring, sound, depth blur)
- **P**: practice ring · **M**: sound · **R**: restart the fight

### The golem's three attacks

| Wind-up you see | What to press | Clean | Good |
|---|---|---|---|
| One fist cocked far back, then a haymaker | Guard as it lands | No damage | Half damage |
| Both fists raised, a **blue flash** and a chime, then a smash | Guard as it lands | **Counter**: no damage and a free cut back | Half damage |
| One fist raised, a **red mark** under the hero, a pound and a shock wave along the floor | Dodge as the wave arrives | No damage | No damage |

The wrong key, or no key, takes the full hit. The first three turns show each attack once on its own.

### Playtest checklist (about 10 minutes)

1. Win one fight. Did it feel fair, and how long did it take?
2. Your cuts: do the three landings still feel like clear moments to press on, now with the real hero?
3. Guard the haymaker. Can you read when its fist will land from the wind-up and the low grinding sound?
4. Guard the blue-flash smash cleanly. Does the counter feel like a reward?
5. Dodge the ground pound. Is the moment to press clear from the red mark and the shock wave?
6. Turn on the practice ring (P). If your presses are steadily early or late, change the timing offset
   in the options by about that much. Then try the three timing windows: which one feels right?
7. Lose once on purpose. Does Try Again put you straight back into the fight?
8. Watch the hero stand, cut, guard, hop and get hit. Anything that looks wrong or stiff?

### What was checked, and what wasn't

Checked by tools:
- The press bot: 1,800 golem fights across the three window sizes. Every press was judged exactly as
  the bot meant it (0 differences), the same seed always gives the same fight, and nothing was written
  to the save.
- Balance with the normal windows: pressing 30% of blows cleanly wins about half the fights, with about
  15 health left; 60% wins 97% of them; 90% wins all of them in about 29 s with almost no damage.
- The beat strips (`tools/beats.html`): all five moves meet their data rules; the hero's chain is 2.02 s.
- Filming the fight on the real stage (`tools/film.html`): every attack, guard, counter and dodge was
  looked at frame by frame. Victory, defeat and Try Again were run in the browser with no errors.

Not checked, because only you can judge it:
- How the presses feel at full speed, and whether the windows are right.
- Sound: all of it is synthesised and none of it has been listened to.

### Known and deliberate

- No menu, skills or Focus yet (milestone 2). The action key always starts the basic chain.
- The stage is still a stand-in. The golem is a training enemy made for this milestone.
- Damage numbers show the timing by size and colour, with no words.


<a id="v0.1.0"></a>
## v0.1.0

## v0.1.0 · milestone 0: the timing test

Built 2026-12-03. Not a checkpoint: this build proves the engine before the hero exists. The fighter
is a plain stand-in and the enemy is a training post that never attacks.

### How to run

Double-click `index.html` (Chrome or Edge). No server or install is needed.

### Controls

- **Space** or **left click**: start the attack, then press again as each of the three cuts lands
- **Esc**: options (timing windows, timing offset, practice ring, sound, depth blur)
- **P**: practice ring on or off · **M**: sound · **R**: reset the fight

### Playtest checklist (about 5 minutes)

1. Start an attack and press on each cut. Do the three landings feel like clear moments to press on?
2. Miss the first press on purpose. The chain should end there and the stand-in should stumble back.
3. Does a well-timed press feel different from a sloppy one (bigger slash, freeze, shake, brighter sound)?
4. Turn on the practice ring (P). It shows how many milliseconds early (−) or late (+) each press was.
   If your presses are steadily late by the same amount, raise the timing offset in the options by
   about that much and try again.
5. Try the three timing windows in the options. Which one feels fair?
6. Listen with sound on: can you tell the three wind-ups apart by ear?

### What was checked, and what wasn't

Checked by tools:
- The press bot (`tools/bot.html`): 600 fights per window size. Every press was judged exactly as the
  bot meant it (0 differences), the same seed always gives the same fight, and the tests wrote nothing
  to the save.
- The beat strips (`tools/beats.html`): the move meets its data rules and is 2.02 s long.
- Real keys and clicks in the browser: attacks start, presses register, the options window works.

Not checked, because only you can judge it:
- How the presses feel at full speed, and whether the starting windows (clean ±0.07 s) are right.
- Sound: it is synthesised and was never listened to.

### Known and deliberate

- The stage is a stand-in so fights have somewhere to happen. Its place in the world is yours to decide.
- Damage numbers show the timing by size and colour. There are no words such as "perfect".


# Reports


<a id="foe-check"></a>
## foe-check

## Foe check, 2026-12-10 (v0.87.2)

Is every enemy where it should be for its act? Numbers only; nothing in the game was changed.
Made with `node tools/foecheck.js 12` (add `MOVES=1` to list every move's blows). Elite and boss win rates are quoted from `node tools/area1bal.js 10` and `node tools/area2bal.js 10`.

**How to read it**
- Each act is checked at its usual level (area 1: 3, 5, 7; area 2: 9, 11, 13) with the party that act brings: act 1 hero + mage; act 2 + duelist; act 3 and area 2 hero, mage, duelist on the field, archer and healer on the bench. Everyone wears only their base gear. No boons, bonds, Kindle or pair moves.
- Enemies are built the way a run builds them: the act's foe scale on normal fights, the encounter's own scale on elites and bosses, the party bonus to enemy HP and STR, and moves learned in later acts.
- **Hit %** = one blow as a share of that fighter's max HP. "Full" = not blocked, "good" = a good block (half). A perfect block takes nothing. The mage has the least HP, so every hit takes about 1.4x as much of her HP as of the hero's.
- **Actions to kill** = party turns to bring it down alone, at 60% perfect presses (auto-battle). For elites and bosses: turns to win the fight.
- **Groups**: 12 fights per skill level (40/60/80% perfect presses). Each cell: fights won, party HP lost (share of everyone's HP, bench too), **rounds** (party turns ÷ fighters on the field, so 1 round = everyone acted once).
- The engine threw no errors. All 228 game scripts loaded.

### Area 1, act 1: The Road (level 3, no foe scale)

| Foe | where | HP | STR | Biggest hit on hero: full / good | Biggest hit on mage | Worst move on mage (all blows) | Actions to kill |
|---|---|---|---|---|---|---|---|
| Tusker | early/late | 1920 | 61 | **39%** / 20% Uproot | 55% | 91% Rampage | 3.9 |
| Duskwing | early/late | 928 | 53 | 25% / 13% Dive | 35% | 51% Flurry | 1.8 |
| Shellback | early/late | 1440 | 53 | 32% / 16% Shell Slam | 44% | 51% Claw Flurry | 4.1 |
| Rockjaw | early/late | 1840 | 57 | 33% / 17% Burrow | 46% | 58% Head Butt | 3.7 |
| Sackhead | early/late | 2080 | 63 | 35% / 18% Millstone Fling | 49% | 55% Grindstone | 4.8 |
| Quarry Ox | early/late | 3040 | 72 | 28% / 14% Splitter | 39% | 71% Hammer Throw | 5.2 |
| Millstone Man | early/late | 2400 | 65 | 28% / 14% Back Drop | 39% | 43% Seesaw | 4.1 |
| Road Ogre | elite | 6080 | 152 | 164% / 82% Batting Practice (a grab) | 227% | 391% Nail Driver | 10.5 to win |
| Road Ogre, first run | elite, x0.55 HP | 3344 | 91 | 98% / 49% Batting Practice | 136% | 234% Nail Driver | 7.2 to win |
| Shell Beast | boss | 16000 | 76 | 66% / 33% Deepwake | 91% | 186% Deepwake | 29.6 to win |
| Quickscale | drops in, 1 in 25 | 16 | 2 | no damage (it runs) | - | - | 2.5 |

| Group | pool | 40% | 60% | 80% |
|---|---|---|---|---|
| A Tusker | early, story | 12/12 · 8% · 2.7 | 12/12 · 3% · 2.0 | 12/12 · 1% · 1.8 |
| Two Duskwings | early, story, shrine | 12/12 · 10% · 2.0 | 12/12 · 4% · 1.6 | 12/12 · 3% · 1.4 |
| Two Shellbacks | early | 12/12 · 20% · 4.5 | 12/12 · 9% · 3.5 | 12/12 · 4% · 3.0 |
| A Rockjaw | early | 12/12 · 7% · 2.6 | 12/12 · 3% · 1.8 | 12/12 · 2% · 1.5 |
| Shellback and Duskwing | early | 12/12 · 14% · 3.6 | 12/12 · 6% · 2.8 | 12/12 · 2% · 2.1 |
| A Sackhead | early | 12/12 · 11% · 2.8 | 12/12 · 5% · 2.4 | 12/12 · 0% · 1.8 |
| Sackhead and Duskwing | early | 12/12 · 18% · 3.4 | 12/12 · 11% · 3.0 | 12/12 · 3% · 2.6 |
| A Quarry Ox | early | 12/12 · 13% · 3.7 | 12/12 · 6% · 2.6 | 12/12 · 1% · 2.2 |
| The Millstone Man | early | 12/12 · 6% · 3.1 | 12/12 · 3% · 2.0 | 12/12 · 1% · 1.7 |
| Two Tuskers | late, story | 12/12 · 23% · 4.7 | 12/12 · 7% · 3.6 | 12/12 · 6% · 3.1 |
| Tusker and Duskwing | late, story | 12/12 · 24% · 3.7 | 12/12 · 9% · 2.9 | 12/12 · 3% · 2.3 |
| Tusker and two Duskwings | late | 12/12 · 28% · 4.5 | 12/12 · 16% · 3.6 | 12/12 · 9% · 2.8 |
| Rockjaw and Tusker | late | 12/12 · 23% · 4.9 | 12/12 · 12% · 3.9 | 12/12 · 7% · 3.2 |
| Two Shellbacks and a Duskwing | late | 12/12 · 30% · 4.8 | 12/12 · 18% · 4.0 | 12/12 · 7% · 3.2 |
| Rockjaw and two Shellbacks | late | 11/12 · 44% · 6.0 | 12/12 · 19% · 4.6 | 12/12 · 7% · 3.6 |
| The Quarry | late | 12/12 · 33% · 6.0 | 12/12 · 15% · 4.5 | 12/12 · 10% · 3.8 |
| Quarry Ox and Shellback | late | 12/12 · 31% · 5.8 | 12/12 · 15% · 4.8 | 12/12 · 6% · 3.5 |
| Sackhead and Tusker | late | 12/12 · 31% · 5.3 | 12/12 · 12% · 3.8 | 12/12 · 5% · 3.1 |
| Millstone Man and Duskwing | late | 12/12 · 10% · 3.6 | 12/12 · 4% · 2.4 | 12/12 · 3% · 1.8 |
| The Mill | late | 12/12 · 22% · 5.3 | 12/12 · 10% · 4.0 | 12/12 · 8% · 3.4 |

Elite and boss wins (area1bal, 40/60/80%): Road Ogre 5/10, 9/10, 10/10. Shell Beast 6/10, 10/10, 10/10.

### Area 1, act 2: Mistpine Hollow (level 5, foes x1.1 HP and STR)

| Foe | where | HP | STR | Biggest hit on hero: full / good | Biggest hit on mage | Worst move on mage | Actions to kill |
|---|---|---|---|---|---|---|---|
| Fogfang | early/late | 1265 | 84 | 31% / 15% Lunge | 45% | 86% Fog Fangs | 2.8 |
| Mire Stalker | early/late | 2090 | 99 | **51%** / 26% Spear Lunge | 75% | 100% Talon Kicks | 4.2 |
| Duskwing (learned Mist Dive) | early/late | 1595 | 92 | **39%** / 20% Dive | 57% | 90% Mist Dive | 3.3 |
| Shellback (learned Bounce) | early | 2475 | 92 | **49%** / 25% Shell Slam | 72% | 90% Bounce | 5.9 |
| Tusker (learned Feint) | late | **3300** | 104 | **60%** / 30% Uproot | 87% | 146% Rampage | 6.5 |
| White Stag | elite | 15000 | 139 | 69% / 35% Rut Charge | 101% | 228% The Hollow Herd | 20.8 to win |
| Frozen Bearer | boss | 31500 | 168 | 77% / 39% Glacier Fall | 113% | 417% Thaw (12 blows) | 54.2 to win |
| The Hunter | drops in, 1 in 4 on later visits | 5225 | 104 | 50% / 25% Skyfall | 73% | 99% Talon Rake | 8.4 |

| Group | pool | 40% | 60% | 80% |
|---|---|---|---|---|
| Fogfang pack | early | 12/12 · 29% · 3.2 | 12/12 · 10% · 2.2 | 12/12 · 6% · 1.9 |
| Mire Stalker and Duskwing | early | 12/12 · 18% · 2.8 | 12/12 · 9% · 2.2 | 12/12 · 5% · 1.8 |
| Two Fogfangs and a Shellback | early | 12/12 · 31% · 4.3 | 12/12 · 9% · 3.0 | 12/12 · 4% · 2.8 |
| A Mire Stalker | early | 12/12 · 7% · 1.7 | 12/12 · 2% · 1.4 | 12/12 · 0% · 1.1 |
| Mire Stalker and two Fogfangs | late | 12/12 · 32% · 3.3 | 12/12 · 15% · 2.6 | 12/12 · 7% · 2.1 |
| Two Mire Stalkers | late | 12/12 · 21% · 2.9 | 12/12 · 8% · 2.3 | 12/12 · 5% · 1.9 |
| Tusker and two Fogfangs | late | 12/12 · 43% · 4.2 | 12/12 · 14% · 3.1 | 12/12 · 8% · 2.5 |
| Mire Stalker, Fogfang and Duskwing | late | 12/12 · 30% · 3.6 | 12/12 · 11% · 2.4 | 12/12 · 8% · 2.1 |
| In the mist (duelist's event) | event | 12/12 · 11% · 2.4 | 12/12 · 4% · 1.8 | 12/12 · 3% · 1.6 |
| Stalker and two Fogfangs + Hunter | Hunter drops in | 12/12 · 53% · 5.9 | 12/12 · 22% · 4.0 | 12/12 · 8% · 2.8 |

Elite and boss wins (area1bal): White Stag 4/10, 10/10, 10/10. Frozen Bearer 0/10, 8/10, 10/10. Rival duel (act 2 event, hero alone, level 4) 0/10, 4/10, 10/10.

### Area 1, act 3: Hollowdeep (level 7, foes x1.1 HP and STR)

| Foe | where | HP | STR | Biggest hit on hero: full / good | Biggest hit on mage | Worst move on mage | Actions to kill |
|---|---|---|---|---|---|---|---|
| Lantern Moth | early/late | 1760 | 96 | 43% / 22% Lantern Drop | 61% | 105% Wing Buffet | 4.1 |
| Rockjaw (learned Deep Burrow) | early/late | 3163 | 98 | 48% / 24% Burrow | 68% | 89% Deep Burrow | 5.7 |
| Mine Crawler | early/late | 2888 | 96 | 43% / 22% Drop Bite | 62% | 88% Fang Flurry | 4.0 |
| Tusker (learned Feint, Trample) | early/late | 3300 | 106 | 57% / 29% Uproot | 82% | 137% Rampage | 5.7 |
| Fogfang (learned Sleep Howl) | late | 1265 | 86 | 29% / 15% Lunge | 42% | 81% Fog Fangs | 2.9 |
| Thing on the Roof | elite | 9500 | 174 | 69% / 35% Roof Fall | 99% | 198% Frenzy | 15.9 to win |
| Bell Wardens (Quick / Tall) | elite | 6000 / 8500 | 128 / 180 | 26% Ring Out / 81% Great Toll | 36% / 116% | 149% / 374% Full Peal | 18.3 to win |
| The Stranger (+3 lanterns, 375 HP each) | boss | 60000 | 336 | 115% / 58% Vault | 165% | 443% on duelist, What the Light Keeps | 64.1 to win |
| The Hunter | drops in | 5225 | 104 | 47% / 24% Skyfall | 67% | 91% Talon Rake | 9.2 |

| Group | pool | 40% | 60% | 80% |
|---|---|---|---|---|
| Lantern Moth and Rockjaw | early | 12/12 · 6% · 3.4 | 12/12 · 2% · 2.4 | 12/12 · 2% · 2.1 |
| Two Mine Crawlers | early | 12/12 · 12% · 4.1 | 12/12 · 3% · 2.6 | 12/12 · 2% · 2.1 |
| Mine Crawler and Tusker | early | 12/12 · 10% · 4.3 | 12/12 · 4% · 3.0 | 12/12 · 2% · 2.6 |
| Two Lantern Moths | early | 12/12 · 6% · 3.0 | 12/12 · 1% · 2.0 | 12/12 · 1% · 1.8 |
| Moth and two Crawlers | late | 12/12 · 25% · 4.7 | 12/12 · 5% · 3.1 | 12/12 · 3% · 2.5 |
| Moth, Fogfang and Tusker | late | 12/12 · 28% · 4.7 | 12/12 · 8% · 3.1 | 12/12 · 3% · 2.4 |
| Two Moths and a Rockjaw | late | 12/12 · 21% · 4.5 | 12/12 · 5% · 3.2 | 12/12 · 2% · 2.3 |
| Crawler, Rockjaw and Fogfang | late | 12/12 · 22% · 4.7 | 12/12 · 7% · 3.4 | 12/12 · 2% · 2.4 |
| At the mine door (event) | event | 12/12 · 7% · 4.4 | 12/12 · 4% · 3.6 | 12/12 · 1% · 3.0 |
| Moth and two Crawlers + Hunter | Hunter drops in | 11/12 · 38% · 6.4 | 12/12 · 16% · 4.4 | 12/12 · 6% · 3.5 |

Elite and boss wins (area1bal): Thing on the Roof 5/10, 10/10, 10/10. Bell Wardens 6/10, 10/10, 10/10. Stranger 0/10, 4/10, 8/10 (all five joined: 0/10, 6/10, 10/10).

### Area 2, act 1: The Ash Flats (level 9, no foe scale)

| Foe | where | HP | STR | Biggest hit on hero: full / good | Biggest hit on mage | Worst move on mage | Actions to kill |
|---|---|---|---|---|---|---|---|
| Ash Jackal | early/late | 1950 | 110 | 30% / 15% Ash Double | 46% | 75% Fire Wheel | 4.1 |
| Cinder Beetle (shell burns melee hitters) | early/late | 4625 | 128 | 52% / 26% Brand Toss | 78% | 113% Blowout | 7.3 |
| Ashwalker | early/late | **6000** | 168 | 49% / 25% Ash Curtain | 74% | 107% Herder's Hook | **8.6** |
| The Ember Smith | elite | 20500 | 255 | 108% / 54% Draw the Blade | 162% | 391% Masterwork | 27.2 to win |
| The Rival, round two (hero alone) | boss | 9000 | 76 | 45% / 23% Starfall Waltz | - | 123% on hero, Heaven's Applause | 7.8 to win (5/12 won) |
| The Hunter | drops in | 4750 | 96 | 39% / 20% Skyfall | 58% | 80% Talon Rake | 5.8 |

| Group | pool | 40% | 60% | 80% |
|---|---|---|---|---|
| Two Ash Jackals | early | 12/12 · 10% · 2.8 | 12/12 · 3% · 2.4 | 12/12 · 1% · 1.8 |
| A Cinder Beetle | early | 12/12 · 20% · 2.8 | 12/12 · 17% · 2.4 | 12/12 · 7% · 2.1 |
| Jackal and Beetle | early | 9/12 · 44% · 3.8 | 12/12 · **31%** · 3.2 | 12/12 · 16% · 2.4 |
| Jackal pack | early, late | 12/12 · 26% · 4.1 | 12/12 · 10% · 3.0 | 12/12 · 3% · 2.4 |
| An Ashwalker | early | 12/12 · 5% · 3.6 | 12/12 · 3% · 2.9 | 12/12 · 0% · 2.3 |
| Two Cinder Beetles | late | 10/12 · 48% · 5.3 | 12/12 · **42%** · 4.5 | 12/12 · **33%** · 3.5 |
| Ashwalker and Jackal | late | 11/12 · 28% · 5.3 | 12/12 · 7% · 3.6 | 12/12 · 3% · 2.6 |
| Beetle and two Jackals | late | 7/12 · 64% · 4.6 | 12/12 · **37%** · 3.8 | 12/12 · 23% · 3.1 |
| Two Beetles + Hunter | Hunter drops in | 9/12 · 58% · 6.4 | 11/12 · 44% · 4.5 | 12/12 · 29% · 3.9 |

Elite and boss wins (area2bal): Ember Smith 5/10, 10/10, 10/10. Rival round two 0/10, **1/10**, 10/10.

### Area 2, act 2: The Storm Ridge (level 11, foes x1.3 HP and STR)

| Foe | where | HP | STR | Biggest hit on hero: full / good | Biggest hit on mage | Worst move on mage | Actions to kill |
|---|---|---|---|---|---|---|---|
| Storm Kite | early/late | 2665 | 142 | 57% / 28% Lightning Drop | 84% | 124% Lightning Drop | 4.4 |
| Thunder Ram | early/late | 5688 | 165 | 89% / 45% Thunder Charge | 131% | 135% Horn Hooks | 8.3 |
| Ash Jackal | early/late | 2535 | 142 | 37% / 19% Ash Double | 55% | 90% Fire Wheel | 4.3 |
| Thunder Ram, elite pair | elite, x2.6 HP | 11375 | 235 | 127% / 63% Thunder Charge | 187% | 192% Horn Hooks | 24.7 to win |
| Hunter's Nest: Hunter / Kites | boss, x2.4 HP | 11400 / 4920 | 162 / 189 | 62% Skyfall / 76% Lightning Drop | 92% / 112% | 125% / 165% | 21.9 to win |
| The Hunter | drops in | 6175 | 125 | 48% / 24% Skyfall | 71% | 96% Talon Rake | 6.8 |

| Group | pool | 40% | 60% | 80% |
|---|---|---|---|---|
| Two Storm Kites | early | 12/12 · 13% · 3.1 | 12/12 · 5% · 2.7 | 12/12 · 3% · 1.9 |
| A Thunder Ram | early | 12/12 · 3% · 3.3 | 12/12 · **1%** · 2.8 | 12/12 · 0% · 2.1 |
| Kite and Ram | early | 12/12 · 19% · 5.0 | 12/12 · 9% · 3.8 | 12/12 · 3% · 3.2 |
| Ram and Jackal | early | 12/12 · 20% · 4.9 | 12/12 · 6% · 3.6 | 12/12 · 3% · 2.6 |
| Three Storm Kites | late | 12/12 · 30% · 5.0 | 12/12 · 9% · 3.1 | 12/12 · 4% · 2.9 |
| Two Thunder Rams | late | 12/12 · 14% · 6.2 | 12/12 · **5%** · 5.0 | 12/12 · 2% · 3.9 |
| Ram, Kite and Jackal | late | 10/12 · 44% · 5.5 | 12/12 · 17% · 4.4 | 12/12 · 4% · 3.5 |
| Three Kites + Hunter | Hunter drops in | 12/12 · 33% · 6.4 | 12/12 · 15% · 4.3 | 12/12 · 5% · 3.3 |

Elite and boss wins (area2bal): two Thunder Rams 5/10, 10/10, 10/10. Hunter's Nest 6/10, 10/10, 10/10.

### Area 2, act 3: The Ember Hills (level 13, foes x1.55 HP, x1.5 STR)

| Foe | where | HP | STR | Biggest hit on hero: full / good | Biggest hit on mage | Worst move on mage | Actions to kill |
|---|---|---|---|---|---|---|---|
| Ember Whelp | early/late | 6783 | 200 | 102% / 51% Ember Fall | 151% | 198% Ember Fall | 8.8 |
| Storm Kite | early/late | 3178 | 165 | 62% / 31% Lightning Drop | 92% | 136% Lightning Drop | 4.5 |
| Ash Jackal | early/late | 3023 | 165 | 41% / 20% Ash Double | 61% | 100% Fire Wheel | 4.8 |
| Thunder Ram | late | 6783 | 191 | 98% / 49% Thunder Charge | 144% | 148% Horn Hooks | 8.9 |
| Ember Whelp, elite three | elite, x1.35 HP | **5908** | **168** | 86% / 43% Ember Fall | 127% | 166% Ember Fall | 19.0 to win |
| Ember Whelp, "Dragon" three | boss, x2.2 HP | 9625 | **186** | 95% / 47% Ember Fall | 140% | 184% Ember Fall | 25.2 to win |
| The Hunter | drops in | 7363 | 145 | 53% / 26% Skyfall | 78% | 106% Talon Rake | 8.8 |

| Group | pool | 40% | 60% | 80% |
|---|---|---|---|---|
| An Ember Whelp | early | 12/12 · 8% · 3.4 | 12/12 · 4% · 2.9 | 12/12 · 0% · 2.2 |
| Whelp and Kite | early | 12/12 · 27% · 5.1 | 12/12 · 13% · 3.7 | 12/12 · 2% · 3.1 |
| Whelp and Jackal | early | 10/12 · 32% · 4.7 | 12/12 · 9% · 3.6 | 12/12 · 4% · 2.9 |
| Two Ember Whelps | late | 10/12 · 43% · 6.0 | 12/12 · 16% · 5.0 | 12/12 · 7% · 3.9 |
| Whelp, Ram and Kite | late | 10/12 · 54% · 7.3 | 12/12 · 18% · 5.8 | 12/12 · 5% · 4.7 |
| Whelp and two Jackals | late | 7/12 · 59% · 5.4 | 12/12 · 22% · 4.4 | 12/12 · 6% · 3.3 |
| Two Whelps + Hunter | Hunter drops in | **2/12** · 66% · 5.5 | 12/12 · **36%** · 6.9 | 12/12 · 11% · 5.3 |

Elite and boss wins (area2bal): three Ember Whelps 4/10, 10/10, 10/10. Dragon stand-in 0/10, 8/10, 10/10.

### Outliers

1. **Hollowdeep (area 1 act 3) is easier than the acts before it.** Late fights cost 5-8% of the party's HP at 60% (Mistpine late: 8-15%, The Road late: 4-19%), and 40% players win every one. Suggest Hollowdeep's foe scale go from x1.1 HP / x1.1 STR to **x1.3 HP / x1.5 STR**, then check again.
2. **Cinder Beetle fights cost far more than the rest of the Ash Flats.** At 60%: Two Cinder Beetles 42% HP lost, Beetle and two Jackals 37%, Jackal and Beetle 31%. The act's other fights cost 3-10%. Better timing barely helps: Two Cinder Beetles still costs 33% at 80%. The cost comes mostly from Burn off its hot shell, which hits anyone who strikes it up close, not from its blows. It also has 4625 HP, 2.4x a Jackal's. Suggest Beetle HP **1850 → 1450** (kit), or a weaker shell Burn, or putting Two Cinder Beetles in the late pool only as Beetle and Jackal.
3. **The Storm Ridge (area 2 act 2) is easier than the act before it.** At 60%, early fights cost 1-9% (Ash Flats: 3-31%) and late fights 5-17% (Ash Flats: 7-42%). A lone Thunder Ram costs 1%, and two cost 5%, even though its Thunder Charge would take 89% of the hero unblocked. The bot blocks it, so the big hit almost never lands. Suggest Storm Ridge's foe scale STR **x1.3 → x1.5**, or a harder-to-read Thunder Charge.
4. **The Ember Hills elite and boss whelps are weaker than its common whelps.** An encounter's own scale replaces the act's foe scale; it doesn't stack on top. So each elite whelp has 5908 HP / 168 STR, against 6783 / 200 for a common whelp. The "Dragon" whelps have 9625 HP but only 186 STR. The elite counts as harder only because there are three. Suggest the elite scale go from x1.35 HP / x1.25 STR to **x1.7 / x1.6**, and the boss STR from **x1.4 to x1.7**, then check with area2bal. The Storm Ridge elite and boss are fine: they sit above their commons.
5. **Single blows over a third of a fighter's HP in area 1.** In act 1, Tusker Uproot takes 39% of the hero (peers 25-35%) and Sackhead Millstone Fling 35%. In act 2, Tusker Uproot takes 60%, Mire Stalker Spear Lunge 51%, Shellback Shell Slam 49% and Duskwing Dive 39%. The act's own Fogfang takes 31%. On the mage, every act 1 foe's biggest blow takes 35-55%. Act 2 jumps because a three-fighter party gives enemies x2.9 STR instead of x1.9, while the hero's HP only goes 550 → 610. Group HP costs in act 2 still look normal (8-15%). If one-hit size matters, suggest these blow strengths: Uproot **1.5 → 1.3** (39% → 34% in act 1), Spear Lunge **1.35 → 1.0** (→ 38%), Shell Slam **1.4 → 1.0** (→ 35%).
6. **The Tusker in Mistpine Hollow stands apart from its act-mates.** It has 3300 HP and takes 6.5 actions to kill; the others have 1265-2475 HP and take 2.8-5.9 actions. It also hits hardest (Rampage: 146% of the mage over 2 blows). It is only in one late fight. Suggest leaving it as that act's heavy hitter, or giving that fight a Tusker at x0.8 HP.
7. **The Ashwalker is the toughest common foe in the Ash Flats.** It has 6000 HP and takes 8.6 actions, against 4.1 for a Jackal and 7.3 for a Beetle. It costs little HP, though (3% alone, 7% with a Jackal). It is a long fight more than a dangerous one. Suggest HP **x0.85** if fights with it feel slow.
8. **The Hunter dropping in is a big jump.** She joins about 1 fight in 4 on later visits to an act and replaces the group's third foe. In Mistpine she has 5225 HP, more than any common foe there, and takes 8.4 actions to kill. That fight's HP cost goes from 15% to 22% at 60%. In the Ember Hills, Two Whelps + Hunter is won only **2/12 at 40%** and costs 36% at 60%, the most of any common fight in area 2 except the beetle fights. Suggest she drops in at **x0.7 HP**.
9. **Boss win rates (from area1bal/area2bal).** Most bosses are won 8-10 times out of 10 at 60%. Three are not: the Rival round two **1/10** (hero alone), the Stranger **4/10** (6/10 with all five joined), and the act 2 Rival duel 4/10. No new sims were run for these.
10. **Fight length is fine everywhere.** No common fight runs over 8 rounds at 60%. The longest is Whelp, Ram and Kite at 5.8 rounds (17 party turns), then Two Whelps + Hunter at 6.9.

**Stand-ins and placeholders**
- The Hunter's Nest (Storm Ridge boss) and the Dragon (Ember Hills boss) are stand-ins: scaled kites and Hunter, and three scaled whelps.
- The elites of the Storm Ridge and the Ember Hills are scaled common foes, not elites of their own.
- The Ashwalker and the Millstone Man have stand-in names.
- The Ash Jackal and Cinder Beetle second kits went in as placeholders (plan 34).

**Not counted here:** gear beyond base gear, boons, bonds, Kindle and pair moves. All of these favour the party, so real runs should go somewhat easier than this.


<a id="pair-moves-check"></a>
## pair-moves-check

## Pair moves: what each beat must show (v0.70.8 check)

Times are seconds from the start of the scene. Each line says what must be on screen, then what must NOT be.

### Every pair move

- Each fighter holds their own weapon the whole time: hero's sword, mage's book, duelist's rapier (and dagger),
  archer's bow, healer's lantern. The only exception is when the move hands a weapon over.
- A weapon that has been handed over shows only on whoever has it. Nothing of it stays on the one who gave it away:
  no blade, no fire, no glow, no swing trail, no charge embers, no Heat.
- Every effect sits on what makes it: his fire on his blade, her light on her book/bow/lantern, a key's flare on
  whoever's key it is.
- Effects stop when their cause stops. Blade fire goes out after the finisher. No cut marks without a cut.
- Hits land where the blade, arrow or bolt actually reaches. No sparks on an enemy nothing touched.
- The third member is hidden. Nobody shows twice or stands off the stage.
- A portrait cut-in shows the fighter as they are at that moment (sword in hand only if he has it).

### Firestorm (hero + mage), the Stormfield

| Time | Must show | Must NOT show |
|---|---|---|
| 4.0 pose | Sword and book up together; an arc jumps from book to blade. FIRE / STORM title. | |
| 5.2 lift | Fire grows on his blade only; embers drawn in; ring at his feet. | Fire anywhere but his blade. |
| 6.6 her moment | Her book lights; motes circle it; static round her; clouds gather. | |
| 7.2-7.9 her keys | A knot of static on each enemy, one per key. | A key flare on his sword (it's her key). |
| 8.45-10.0 bounces | Chain from her book to enemy 1, 2, 3; camera on each. | A chain starting anywhere but her book / the last enemy. |
| 10.12 rise | Bolt goes up from the last enemy into the clouds. | |
| 11.25 strike | Huge bolt from the clouds into his blade tip; fire and lightning twist on the blade. | Bolt landing beside the blade. |
| 12.5 / 12.85 | Flash on his blade; he swings it to his side with a flame arc. | |
| 13.75-15.95 dashes | Dark screen; lightning shows him; a crescent left on each enemy he cuts; long flash after the 4th. | Crescents on an enemy he didn't pass. |
| 17.1-18.0 sky | He goes up through the cloud deck; calm night sky and wound above; her last key at her book. | Him cut off at the top. |
| 18.62 slam | Down through the clouds; fire and lightning explode on them together; a bolt on each enemy. | Fire left on his blade after the scene. |

### Crossfire (hero + duelist), the Glass Lake

| Time | Must show | Must NOT show |
|---|---|---|
| 4.1 pose | Duelist masked, salutes; hero raises his sword. | |
| 5.3-8.0 tag team | Duelist blinks behind an enemy, thrust, a Mark appears; hero runs in from the front and cuts. His blade heats each round. | A Mark with no thrust. |
| 9.1-10.3 mask | Duelist vaults back, mask comes off, every Mark lights. | Mask on after this point. |
| 10.6-11.9 tornado | Hero spins a fire tornado among the enemies, three presses. | |
| 12.25-12.88 throw | Hero throws from among the enemies; split screen: hero among enemies on one side, duelist on the other. | Hero back by the duelist before the throw. |
| 12.88-18.4 sword away | Hero's hands empty. | Any blade, fire, glow, trail, cut-in sword on him. |
| 13.28-13.55 catch | Duelist catches it in his far hand, salute, wink, sparkle. Rapier still in his other hand. | |
| 13.95 | Hero leaps back beside the duelist. | |
| 14.05-14.8 key string | Duelist spins the burning sword; key fire rises round the duelist. | Key fire round the hero. |
| 14.95-17.25 flurry | Twelve blinks: sword cuts leave fire crescents, rapier cuts leave violet thrusts, taking turns; they hang. | Cuts with no blade there. |
| 17.55-18.4 return | Hero runs in and leaps; split screen; duelist throws the sword up; hero catches it in the air. Hero cut-in after the catch. | Sword in both hands at once. |
| 18.72 slam | His fire and every Mark go off together. | |

### Sunfall (hero + archer), the Cloud Sea

| Time | Must show | Must NOT show |
|---|---|---|
| 4.1 pose | Her bow up over her head with a gold glint; his sword up with an ember flare. | |
| 5.6 / 6.7 shots | Light gathers on her arrowhead while she draws; a gold arrow flies and pins an enemy. | Gathering light on his sword. |
| 7.75-8.95 cuts | Three cuts through the pinned enemies; each lights the arrow in it and it bursts. | A burst on an enemy with no arrow. |
| 9.95-11.45 up | She shoots straight up; he leaps after it with fire on his blade; he cuts it at the top. | |
| 11.45-13.8 burst | A hundred burning arrows; the view from straight above as they fall. | |
| 13.95-15.8 rain | Arrows hit them all and burn in the ground; he drops through, knocking arrows in; lands. | |
| 16.05-16.75 back | Over the far one, one dash through all to her side, a burning line. | |
| 16.75-18.05 blade on arrow | His fire flows along her drawn arrow onto the arrowhead. | Fire on her bow but not the arrow. |
| 18.4-19.08 firebird | The arrow flies as a firebird, him on its back, down into them; his cut, a burning crescent. | |

### Dawnbreak (hero + healer), the Flower Field

| Time | Must show | Must NOT show |
|---|---|---|
| 4.1 pose | Her lantern up, light opening out; his sword up. | |
| 4.95-11.2 songs | He fights them the whole time; she sings three songs; each ends with a ribbon of light from her lantern to his sword: fire, then fire and light, then full fire-light blade. Flowers light in a spiral; sky lightens each song. | Light ribbon missing his blade. |
| 11.2-14.1 sun | He comes back to her, sword up; her four notes bring the sun up behind him; a beam goes up off his sword; petals swirl round the beam. | Beam not on his sword. |
| 14.2-15.7 silhouette | Everyone dark shapes against the sun. | |
| 15.6 beam | He swings down; the beam comes down with the sword and goes across the field as one wave, petals round it. | |
| 16.05-18.4 chase | He runs after it, four cuts with a shorter, hotter fire-light blade. | |
| 19.2 heal | Petals come down over them; the party heals. | |

### What the check found and fixed (v0.70.8)

Filmed every move at 0.35 s steps and held each frame to the tables above.

- All four: the flare at the pose sat where the weapon was before the raise. It now sits on the raised sword tip,
  bow and lantern.
- All four: a partner's key flared on the hero's sword, or as a ring on the ground where he started. Partner keys
  now make only their sound; each move draws its own answer on the partner.
- Firestorm: he did not raise his sword at the pose. He does now.
- Firestorm: the cuts hanging in the air were broken up and read as sparks. They are solid lines now, with an inner
  line.
- Crossfire: passed after the v0.70.8 throw work (empty hands, fire round the duelist on his keys).
- Sunfall: his blade was not on her arrow, and he stood in its path. He stands facing her and lays the blade along it.
- Dawnbreak: when the enemies fell early the end card covered the heal, and the heal never played. The heal now
  plays first.
- Dawnbreak: her line "That's three. Come back." sat on the key prompts. When a key is coming, lines go under the
  speaker's feet.


<a id="plan36"></a>
## plan36

## Plan 36: area 1 balance, measured (2026-12-10)

Tools: tools/autorun.html (full first runs from an empty save, auto-battle choices, a set share of clean presses,
careful map routing) and tools/area1bal.js (each elite and boss at its act's level, 20 fights). Seeds are the same
for the same tag index, so rows can be compared; 33 runs still swing about 10 points either way (two 60% sets of
the same values gave 45% and 61%), so the 60% rows after the change use 66 runs.

Targets (the user, 2026-12-10, replacing the plan's table): area 1 cleared on a first run by about 10-15% at 40%
clean, about 40% at 60%, 65-75% at 80%.

### Full first runs

| Clean presses | Before | After | Where runs end, after |
|---|---|---|---|
| 40% | 0/33 (0%) | 0/33 (0%) | Shell Beast 15, Road Ogre 8, White Stag 4, Frozen Bearer 4, normal fights 2 |
| 60% | 15/33 (45%); 20/33 (61%) with step 2 only | 26/66 (39%) | Stranger 19, Frozen Bearer 10, White Stag 6, Road Ogre 2, Shell Beast 1, Wardens 1, normal 1 |
| 80% | 33/33 (100%) | 33/33 (100%) | none |

Fight by fight inside the 60% runs, after (66 runs): Road Ogre 64/66, Shell Beast 63/64, White Stag 39/45,
Frozen Bearer 46/56, Thing on the Roof 26/26, Bell Wardens 26/27, Stranger 26/45. Before (33 runs): Bearer 25/30,
Stranger 15/25.

At 80% the party leaves the Bearer with 85% of its health on average (lowest 57%) and the Stranger with 66%
(lowest 18%; was 70% and 31%). At 40% the runs end in act 1 (Shell Beast 9/24, Road Ogre 24/32), before and after.

Normal fights that end with the party above 90% health (before → after): 40% 20% / 15-21% (acts 1-2); 60% 32 / 42 /
43% → 32 / 37-39 / 32-47% (acts 1 / 2 / 3); 80% 77 / 73 / 84% → 78 / 74 / 81%.

First shop: on the first run's story map the act 1 shop is reached with 43-61 gold (40% runs, which are hurt and
choose it), so a 35-gold boon or a 20-gold mend is affordable there. The fresh playtest's "16 gold" was not seen in
99 runs. No gold or price change.

### Fight table at the act's level (tools/area1bal.js, 20 fights each, won at 40 / 60 / 80%)

| Fight | Before | After |
|---|---|---|
| Road Ogre (elite 1, lv 3) | 10 / 18 / 20 | unchanged |
| Shell Beast (boss 1, lv 3) | 11 / 20 / 20 | unchanged |
| Rival duel (lv 4) | 0 / 7 / 19 | unchanged |
| White Stag (elite 2, lv 5) | 10 / 20 / 20 | unchanged |
| Frozen Bearer (boss 2, lv 5) | 2 / 19 / 20 | 1 / 17 / 20 |
| Thing on the Roof (elite 3, lv 7) | 10 / 20 / 20 | unchanged |
| Bell Wardens (elite 3, lv 7) | 12 / 20 / 20 | unchanged |
| Stranger (boss 3, lv 7) | 0 / 11 / 19 | 0 / 6 / 18 |
| Stranger, five joined | 3 / 18 / 20 | 0 / 13 / 20 |

(The table has no boons, relics or gear; in a run the party is a level or two higher and carries them, which is
why the bosses fall more often in the runs than here.)

### Changed

- [ ] Acts 2 and 3, normal fights: health and strength x1.1 (ACTS[2].foeScale, ACTS[3].foeScale in js/acts.js;
      run.js applies it to 'fight' stops only, so elites, bosses and area 2 are untouched).
- [ ] Frozen Bearer: health 11,800 to 12,600, strength 54 to 58, magic 40 to 43 (js/foes/bearer2-moves.js).
      13,400 / 61 / 45 was tried: 60% runs cleared 22/66 (33%), too hard.
- [ ] The Stranger: health 20,000 to 24,000, strength 100 to 116, magic 110 to 128 (js/foes/stranger2-moves.js).
- Left: act 1 (normal fights, the Road Ogre's first-run ease, the Shell Beast). Act 1 already ends every 40% run
  that fails and almost none of the 60% or 80% ones; raising it would only push 40% further from its target.

### What the targets need that numbers can't give

- **80%: 100% before and after.** The 80% press bot guards almost every blow; making the Stranger 20% stronger
  moved its loss rate at 80% from 1/20 to 2/20 while 60% fell from 11/20 to 6/20. Any foe change big enough to
  take 80% down to 70% would take 60% down to about 10%.
- **40%: 0% before and after.** The 40% bot loses the Shell Beast 15 times in 33 and never beats the Bearer in a
  run; reaching 10-15% would need act 1 and both later bosses far easier, which would lift 60% well past 40%.
- The bot is an auto-battle AI with a fixed share of clean presses; people at "80%" make more choice mistakes and
  fewer perfect guards, so the human spread may be flatter than this. A real 80% playtest would say more than
  more bot runs.


- Three Pots (beta page only): new card design, 18 new card paintings and a new card back.
- Fixed there: on the Long Night's pick screen the chosen special dropped down the screen; on the deck screen the large card is drawn over the heading.
