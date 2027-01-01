# Plans: the index

Each plan is a design written with the user before it was built. Code comments point to them by number ("plan 25 §3.2").
Finished plans live in `done/` with the same numbers; they record why things were made the way they are.
What changed in each build, and the playtest notes, are in `docs/changelog.md`. What's waiting on the user is in
`docs/open-verdicts.md`. Every new enemy goes through `docs/enemy-checklist.md`.

Sorted 2026-12-11. Status is as of that day.

## Always in use
| Plan | What it is |
|---|---|
| 00-design-philosophy | What the user wants the game to be. Read first |
| 12-story | The story, cast and big fights (draft 5), still being written |
| 14-writing-style | How every line is written, with the AI-tell rules |
| 09-music | The score, written Final Fantasy's way; First Light in every song |

## Open
| Plan | Status |
|---|---|
| 79-visual-pass | Before area 5: the six area 4 ultimates made bigger and smoother, then a touch on every move in the game. Built 2026-12-24, verdict pending (tools/bestmoves.html) |
| 30-enemy-audit | The five questions for every foe, now part of docs/enemy-checklist.md. Most fixes built; a few may be open |
| 33-new-moves | The VFX generator and twenty moves. Only the hero's four are in the game; sixteen are designed and filmed |
| 38-greatsword-elite | The Ash Pilgrim. Built, in act 3 and approved 2026-12-12; his sounds are unheard |
| 39-nest-boss-kit | The Nest boss's boss-level kit. Built 2026-12-11, waiting on the user's verdict |
| 44-three-road-bosses | The Ink Master, Six-Shot and the Collector: three optional road bosses, designed in full 2026-12-12. The Ink Master is built and approved (steps 1 to 7); Six-Shot's body and moves are approved and the rest of him are approved (steps 8 to 14); the Collector's body is approved (step 15), the rest of him is plan 45 |
| 45-collector-nine-weapons | The Collector: eight weapons with their own rule, moves and ultimate, picked three at a time; Nine Rack; the wooden sword. Approved 2026-12-12; the halberd (step 16) is accepted; the other weapons and the wooden sword (steps 17 to 24) are approved; Nine Rack (step 25) was made bigger on request and waits on a verdict; steps 26 to 28 (the scene, his theme, balance) were built 2026-12-13 and wait on a verdict |
| 46-twelve-common-enemies | Twelve new common enemies so every act has at least five of its own. All twelve built and approved 2026-12-13, and every act's win rates measured again (docs/changelog.md#all-acts-balance-2026-12-13). Finished. |
| 47-one-wing | An optional boss for the Storm Ridge: a sword in five pieces that becomes a wing halfway through. 2026-12-13: the user picked two looks from round two, as two bosses. Its setting, scene, music and rewards still stand for plan 48 |
| 48-the-shrouded-man | The first of the two: his sword hangs open in five pieces, what you do shuts it, and he goes for whoever shut it; the wing at 60%. Built and approved; in the game as "A Clear Night" on the Storm Ridge, that scene and its rewards waiting for a verdict |
| 49-the-saint | The second of the two: a blindfolded woman who stands inside a moon-shaped blade. Look B picked; her body, entrance, fall, first four moves and the halo she lends built 2026-12-13; both accepted; her second half remade on the user's notes (eyes open, six moves, The Full Moon), approved. In the game 2026-12-13: "Lights Out" in the Ember Hills, its scene, two songs and rewards, verdict pending |
| 50-the-two-as-one | The boss the two of them become, for a run where both were met. Built and in the game 2026-12-13; how you meet it waits for a verdict |
| 52-area-3 | Area 3's frame: the top, the rival's sword, the twist, three talks with the sister, the true last fight. Written 2026-12-15 from the user's four picks; the rest I picked, verdict pending. Step 1 built: area 3 opens with stand-ins. Step 2 built 2026-12-20: the three places (js/fields-top.js), verdict pending. Plans 53 (enemies) and 54 (the run) follow |
| 54-area-3-enemies | Area 3's fifteen common enemies, nine elites and three bosses (plan 52, step 3). Written 2026-12-19 on "write the plan and make sure the rival fight here is epic and awesome and fun and super anime". Duel 3 is designed in full (the bridge that gives and takes ground, blade locks, the fall through the clouds, two swords, One Cut); the hands and the Stranger's second fight have every move named; elites and commons have a rule and a move list each. Duel 3 built 2026-12-19 and playable as area 3 act 1's boss; act 1's eight looks picked the same day, and the falling embers, the Cinder Picker and the Glowmaw built; the other six and the act's songs built the same day (next: the hero's two swords, step 3). Four questions in its section 10; verdict pending |
| (shelved) the master's fight | Plans 53, 64 and 65. The user, 2026-12-19: "lets scrap this fight". There is no fight with the master now; area 2 opens when area 1 is cleared, area 3 when area 2 is. Plans, code, songs, tools and films are kept in docs/shelved/master-fight/ |
| 66-the-storm-drummer | An optional boss for the Ash Flats on "Design an epic secret boss and build the whole thing". The first build (a huge chained giant) was turned down: the user wanted a person in the Six-Shot and Ink Master style. Rebuilt 2026-12-19 as a festival drummer with five drums who calls lightning (js/foes/drummer-moves.js, drummer.js, drummer-fx.js, js/drumman.js); waiting on a verdict |
| 67-the-moon-reaper | Selka, the Moon Reaper: an optional boss for the Storm Ridge at night, picked from the third look sheet. Built 2026-12-19 (js/foes/reaper-moves.js, reaper.js, reaper-fx.js, js/moonmaid.js, js/songs/boss-reaper.js); waiting on a verdict |
| 51-the-secret-boss | The hardest boss in the game, for area 3: a stranger who fights with their hands in their pockets and stops holding back over four forms. Designed 2026-12-13 and begun the same day: look A picked, all three last forms used as three weapon shapes; step 1 (the body in form 1) built, verdict pending **Every step is built (2026-12-15); verdicts are pending.** |
| 56-three-more-secret-bosses | One more optional boss for each area: the Dealer (area 1 act 1, the pot and the Showdown), the Outrider (area 2 act 1, a rider and her horse as two targets, the gait) and the Magistrate (area 3 act 2, a law each round that binds both sides). Designed in full 2026-12-15; the user said build it. Step 0 decided ("C A B"). The Dealer: body (step 1) approved 2026-12-20; the pot, the Showdown and his plain moves (step 2) accepted 2026-12-21; two cards, face down and Full House (step 3) accepted 2026-12-21; his road event, THE TABLE (step 4), built 2026-12-21 and in the game, verdict pending. The Outrider: body approved, riding moves (step 8) approved 2026-12-20; knocked off her horse (step 9) approved 2026-12-20; the Rope, the Long Ride and the Vault (step 10) approved 2026-12-20; her road event (step 11) approved 2026-12-20; her rewards (step 12) built 2026-12-20, sabre's shape picked; her songs, lesson and balance (step 13) built the same day; waiting on a play verdict. The Magistrate: body (step 14) approved 2026-12-20; laws, Sentence and moves (step 15) built the same day, as were Objection, more laws at once and Final Ruling (step 16); his road event, his room, the fine and the book (step 17) built 2026-12-20; his rewards (step 18) and songs, balance and lesson (step 19) built, play verdict pending; left: the Dealer's steps 5 and 6, then step 20. |
| 57-hero-finishers | One more hit, in slow motion, on the end of each of the hero's attacks when every press is clean. Built 2026-12-15 for eleven moves, waiting on the user's verdict |
| 58-clean-payoffs | A moment of their own for Simon, Sophie, Tess and Celestia when every press of a move is clean, and clearer builder/spender words in Simon's skill menus. Written and started 2026-12-16 at the user's request |
| 62-the-wait-and-the-finish | From the second sword study (2026-12-17): seven checks for every animation (the wait shows something, travel left after the hit, an ending with a bottom, its own tip path, hands meet objects, the body seen through effects). Steps 1-8 built 2026-12-17 (Ash, Simon, Tess, Celestia, Sophie, pair moves, the 26 weapon foes, the bosses), uncommitted, waiting on the user's eye; steps 9 (the beasts) and 10 (not attacks: reactions, knock-outs, entrances and falls) built after plan 63; step 11 (whole pass: every move measured again, 180 -> 433 of 732 pass every check; review page of every move in tools/compare.html) done. All built, uncommitted |
| 63-hits-that-land | Written 2026-12-17 after plan 62's step 8, from the user's pick of two ideas: hits that land hard (a hold on contact by weight, the party's three hurt reactions, blocks of their own, a shake and dust under heavy blows) and bigger poses (a tool that pushes wind-ups and low points further, by temperament). Steps 0-4 built 2026-12-17 in js/anim63.js on the test group (Road Ogre, Ash Walker, Storm Dancer, rival, Ash's Heartfire and Sunbreaker), then rolled out to 189 moves (step 6, the user said "continue working"); uncommitted; then the beasts and a whole-game bot pass (no errors); the user said the sizes look right ("looks right, keep building") |
| 68-three-pots | Three Pots, the Dealer's card game: three pots, four suits, a knack on every plain card, house rules for each town player, cards dropped by elites and bosses, campfire and town tables, a shop. Written 2026-12-21 for another session to build. A beta the user has played is in tools/threepots.html with its song in js/songs/cards.js; since 2026-12-24 it is in the game too: at the Dealer's table on the road, at campfires and in town (js/cards.js). His shop was built 2026-12-24, and twelve more cards for it the same day. Also that day deck costs were taken out and the opponents made harder (last three sections), verdict pending |
| 80-three-pots-mana | Mana for Three Pots: 4 on your first turn, 1 more each turn, four turns. Which amounts make the best games (7,143 of them), the prices, the opponents. Built 2026-12-24, verdict pending. Drawing cards (deal 5, draw 1) built 2026-12-25, verdict pending |
| 69-the-sister-and-the-master | From the truth at the top to the goodbye: his sister's body and three spars, the three talks, and the master's fight planned again from scratch with one idea and a hard stop after his body. Written 2026-12-22 on the user's ask; her look is picked (long hair, docs/look/sister/4-soft.png), and her body and seven moves are built but not in the game yet. All seven moves were made again on 2026-12-23: the first is liked ("looks great"), and so are First Light and its yawn; First Light (now thirteen presses in sections, with a daytime climax after the sunrise) and Off the Roof (now she comes from the star) were made once more on the user's notes and wait on a verdict. The first spar is built as a practice fight (tools/spar.html, step 3), verdict pending. All spoken lines wait for the dialogue rewrite running in another session |
| 71-area-4 | Area 4's frame: up through the wound to the other side, a drained sea and a harbour town made ready for people who never came. His sister walks with the party; three rules, three bosses, 24 enemies, 17 scenes, the true last fight and the ending. Written 2026-12-23 on "if area 4 isnt planned yet, do that first"; the four decisions in its section 13 settled overnight by Claude (plan 75). All three acts built 2026-12-24, verdict pending; the ending has moved to plan 78 |
| 72-the-far-secret-bosses | Three more optional bosses, one for each act of area 4: the Climber (plays by the party's rules, and you pick their boons), the Juggler (what is in the air is the next attack) and the Tailor (cuts pieces off your side of the screen and wears them). Every move designed 2026-12-23. Three looks drawn for each (docs/look/foes/area4/); B, B and B taken from "go build more". The Juggler's whole fight is built 2026-12-23, with five more moves the same day ("yeah thats great") and a new ultimate ("yeah thats great, continue building"); her meeting, songs and rewards are built too, and she turns up in area 3's last act until area 4 exists. The Climber is finished too: the whole fight, the ultimate, the meeting, songs and rewards, in area 4's first act since 2026-12-24 (the Juggler is in its second). The Tailor is finished too, 2026-12-24, in its third: fight, ultimate, workroom, songs and The Uncut Book. All verdicts pending. Not built: cloaks lined with night sky, the needle at the Gate, the notebook page |
| 74-the-blossom-lord | (His place, better visuals, how he's met and his rewards built, verdict pending; he is in the real game. Left: songs, the ten-block duel, the day-count sign.) An optional boss for area 3 act 1: a polite swordsman with a dead cherry tree, whose blade comes apart into petals. No new mechanics, on the user's word: the plan is all in attacks that are fun to block. Named Lord Haru. Every move designed, look C (The Long Watch, straw hat) picked 2026-12-23, his body, the five plain attacks ("looks fun so far"), "Fall." and the four petal attacks built and "Bloom.", the tree and seven attacks with sword and petals together (the draw without a wait: "much better"; practice page tools/blossom.html, verdict pending). Next: his place, then One of You, Please His ultimate, "Thank You for Coming", built 2026-12-23, verdict pending. |
| 75-area-4-enemies | Area 4's 24 enemies (15 common, 9 elites, each elite with a finisher) and its three act bosses, move by move, and why the boats stopped. Written and built 2026-12-24 while the user slept; every choice is Claude's. How to build one: 75-build-notes.md |
| 76-area-5 | Area 5, the crossing, planned in full on the user's ask ("completely planned out"): a boat you name and fit out, three acts at sea, scenes, events, gear, boons, songs, build order. Written 2026-12-24, four decisions in its section 15. Built 2026-12-24, verdict pending (tools/area5.html) |
| 77-area-5-enemies | Every enemy, elite, boss and secret boss of area 5, move by move. Written and built 2026-12-24, verdict pending. How to build one: 77-build-notes.md |
| 78-area-6 | Area 6, the far shore and the end, planned in full 2026-12-24 on "Plan area 6": one long sunrise in three acts (the fleet, the beach, the dunes), friends who come alongside, footprints, all five on the stage at once, the last fight with the Stranger, the ending scene by scene, what comes after it, events, gear, boons, songs, build order. The ending and its four story choices approved 2026-12-25. Events remember who you've helped: built 2026-12-25. All five on the stage at once: built, played and turned down the same day, so act 3 is three on the stage and whoever swaps in comes in with a hit (a test fight of that is built, tools/comein.html, verdict pending). Nothing of the area itself yet |
| 81-area-6-enemies | Every enemy, elite, boss and secret boss of area 6, move by move, with the last fight in four parts (section 6). Only a plan, 2026-12-24 |
| 82-area-5-acts-2-and-3 | Area 5's acts 2 and 3 again, serious: the Small Hours (Odile, Brack, Otto, Nell, Gunnar, Hester), three new elites, seven new common enemies, the rival's fourth duel without his fire, new scenes, gear and songs. Replaces plans 76 and 77 for those two acts. Written and built 2026-12-25 overnight, verdict pending (tools/area5.html) |
| 83-area-6-again | Area 6 again, to match: Hester and Gunnar, the Three at the Gate, new commons and elites, the scenes that change. Replaces plan 81's sections 1 to 5 and parts of 78. Written 2026-12-25. Hester's fight (section 5), the Three at the Gate (section 8), the Champion, Gunnar, the Smuggler, the last spar, the ten enemies each of all three acts, and the gear, boons and songs (section 11, 2026-12-28) are built |
| 84-area-6-designs | Every area 6 enemy as a picture. Wins over plan 83 on looks and powers. The user, 2026-12-25: "can we just get everything", so all 37 are being built |
| 85-area-6-build | For whoever builds one of area 6's enemies: the bar, the files, the shared kit (js/foes/a6-kit.js), the checks, and each fight in detail. Started 2026-12-25 |
| 86-arena | The Arena: load a run you've finished and take it through a tournament of super bosses. Six of them, one for each area cleared, and each ends with a boss that's entirely new. Two more with ten new fighters come after them (added 2026-12-27). How it works, prizes, the place in town, and the order to build it. Written and reviewed 2026-12-26. All of it is built since 2026-12-28 (what's in: docs/changelog.md) |
| 87-arena-stone-fire-sky | The Arena's first three tournaments, fight by fight and move by move (fifteen fights) |
| 88-arena-salt-glass-last | The other three (fifteen fights), and one more new boss in reserve |
| 89-pair-moves-storm | The ten pair moves staged again after the Naruto Storm team ultimates, on a new toolkit (js/pairkit.js), and then one full team move. Started 2026-12-26 |
| 90-areas-1-to-3-again | The fights of areas 1 to 3 again, at the level of the Arena ("give those fights the same love"): bodies, hits, the place and one moment for each enemy. Rules unchanged. Weakest first; the table in the file says which are done. Started 2026-12-28 |
| 91-every-move-again-ash | Level cap 50, and every attack, skill and ultimate looked at again, one fighter at a time. Ash built 2026-12-28, his two big ultimates rebuilt 2026-12-29. Each also gets four endgame moves at levels 33, 38, 43 and 48. Started 2026-12-28 |
| 91-every-move-again-simon | The same for Simon: every move drawn again, an extra hit on each, four endgame moves. Built and checked 2026-12-29, not seen by the user yet |
| 91-every-move-again-tess | The same for Tess, and a monster that turns up for one hit after each move she learned. Built and checked 2026-12-29, not seen by the user yet |
| 91-every-move-again-celestia | The same for Celestia. Built and checked 2026-12-29, not seen by the user yet |
| 92-campaign-balance | Codex's look at the whole road, area 1 to level 50: 2,440 fights before and after, XP for swapped and benched fighters, drops, three opening attacks. Built and online 2026-12-28 |
| 93-endgame-tests | What came after it: the first Stranger's words, the final Stranger getting stuck, XP for beating area 6 again, the CRIT wheel. Built and online 2026-12-28 |
| 104-scenes-that-breathe | Small reactions in every cutscene and road event: people listen, notice and answer; the speaker's portrait breathes; told lines happen to the people in them. Built 2026-12-30, not seen by the user yet |
| 106-items-every-fight | Every fight starts with 2 of each item; boons and equipment for items; fourteen other new boons. Online since 2026-12-31, no verdict yet |
| 107-enemy-journal | The Glossary's Enemies tab: areas, portrait cards by type, a page for each enemy met. Built 2026-12-31, verdict pending |
| 105-study-moves-areas-3-to-6 | Eight new study moves for Tess, two from each of areas 3 to 6. Built, verdict pending (2026-12-30) |
| 103-runaways | A rare runaway for each of areas 2 to 6 and the charms made from them, eleven more road events for area 6, and unlocked boons turning up in every area. Built 2026-12-29, not seen by the user yet |
| 100-every-move-again-sophie | Sophie's attack, skills and ultimates again, and four new moves at levels 33, 38, 43 and 48. Built 2026-12-28, checked in full fights 2026-12-29, waiting for approval |

## Done (in done/)
| Plan | What it was |
|---|---|
| 01-first-plan | The first plan for the game (2026-12-03) |
| 04-crits-items-crafting-town | Stats, crits, items, crafting, the hub town (with the 02 and 03 drafts folded in) |
| 05-damage-formulas | Damage and armor formulas |
| 06-own-focus-and-styles | Each fighter's own Focus and way to play |
| 07-the-scripted-opening | The scripted opening |
| 08-cutscenes-and-tutorial | Cutscenes, the hero's goal, the tutorial |
| 10-ui-and-combat-audit | What other JRPGs have that we were missing |
| 11-fields | The fields fights happen on |
| 13-weapon-looks-levels-moves | Weapon looks, levels, moves you earn |
| 15-limits | Kindle, the powered-up state |
| 16-monsters | Monsters per act (with its build brief and progress notes folded in) |
| 17-new-moves | Three new moves per fighter (with its build brief folded in) |
| 18-finish-area-1 | The rest of area 1: the Stranger, the rival duel, the Hunter |
| 19-weapon-foes | Foes that carry weapons |
| 20-act-events | Road events |
| 21-the-shade | Sable, the optional boss |
| 22-boss-remakes | The Frozen Bearer and the Stranger rebuilt |
| 23-elite-remakes | The White Stag and the Bell Wardens rebuilt |
| 26-pair-scenes | Pair moves as scenes |
| 28-pair-moves-round-two | The six pair moves without the hero |
| 29-archer-lore | The archer's lore, round two |
| 31-shell-beast-remake | The Shell Beast remade |
| 32-move-study | How other games build moves (the study behind 33) |
| 34-audit-fixes | Fixes from the whole-game audit |
| 35-boons | Signature boons and relics |
| 36-area-1-stronger | Area 1 balance, measured |
| 37-boons-you-feel | Boons you can feel |
| 24-area-2 | Area 2's frame (moved here 2026-12-15: all of area 2 is built) |
| 25-area-2-enemies | Area 2's foes, move by move |
| 27-area-2-the-rest | Area 2's run, story, events, bonds and rewards |
