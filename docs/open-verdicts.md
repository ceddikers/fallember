# Waiting on the user

Things built or written that the user hasn't given a verdict on yet. When a verdict comes, write it into the build's
section of docs/changelog.md (or the plan it belongs to) and take the line out of here. Gathered 2026-12-11.

## Interface
- **Press timing, clean / good / miss, the flash on enemy hits**, built 2026-12-13 (changelog #press-feedback-2026-12-13): clips in docs/look/feedback. Four new sounds unheard.
- The archer's, healer's and duelist's presses: each move has its own shape (changelog, #mage-keys). With the mage too: living shapes, a last flourish when every press is clean, misses that go wrong in their own way. The mage's are approved (2026-12-13).
- **The second spin for a PERFECT level**, built 2026-12-13 (changelog #perfect-second-spin-2026-12-13): film shown, no word on its look yet.
- **Risk it's two sounds** (the harder wheel coming up, a 0) are unheard. It, the campfire's Skills tile and the swap on the NEW SKILL card were approved 2026-12-13 (changelog #campfire-skills-2026-12-13).
- **The level-up screen's six new sounds** are unheard. The screen and its wheel were approved 2026-12-13 ("looks amazing wow very satisfying").
- **Focus by the command list**, built 2026-12-13. The burn into a fight was approved the same day; its sound (introBurn) is unheard.

## Area 1
- **The Shell Beast's hits and the Cinder Reliquary**, fixed 2026-12-13 (changelog #shell-beast-hits-2026-12-13): waves and the boss drawn behind the party, the relic's fire half a second after the hit.

## Area 2 foes and bosses
- **The Saint (plan 49):** look B built (docs/look/foes/saint/): her entrance, Moonwheel, Cradle, Your Shadow, Still Water, her fall. How she moves is accepted ("Yes, build the halo"). Her halo is accepted ("Yes, build her 2nd half"). Her second half: "overall its a cool boss", but a cooler change, a more cinematic Full Moon and more moon attacks were asked for. Remade and approved ("yeah thats great"). Her hits after a clean-up: accepted ("Yes, start on that"). **Lights Out**, how you meet her (plan 49, section 6), built and in the game 2026-12-13. How you meet her is accepted ("Yes, start the fusion"). Her rewards and the difficulty haven't come up since. Her two songs and all her sounds are unheard.
- **The hit mark (2026-12-13):** asked for "a bit more subtle but effective": the fighter's body flashes red, with a small spark (js/pressfeel.js, `hurtT` in js/view.js). Films in docs/look/hitmark/.
- **The fusion (plan 50):** look picked: A, opening into C. Scenes accepted 2026-12-13. Waiting for a verdict: its ten attacks (two of them split apart and join again) and the two-bar rule. Sounds unheard. Still to answer: its name and the moves' names, and its own stop before the last boss.
- **The secret boss (plan 51), designed 2026-12-13:** the user said "begin plan 51". Look A, the Traveller, is picked. All three last forms are in, as three weapon shapes (plan 51, section 7). Waiting: **the false win and Interest (the five eyes over his name)**, films 32 and 33 and picture 34 (redone 2026-12-13: he grabs the bar and throws it, a smoother hand, the eyes top left), sounds unheard (Pebble, Stepping Stones and One Leg were answered with "keep going"); their body in form 1 (step 1, films in docs/look/foes/secret-boss/: entrance, stroll, missed presses, hit, fall; sounds unheard); **Mine** (the user: "if you dont perfect your timing he counters?"): anything less than a perfect press is caught and he does the rest of your move to you, block it all perfectly and you get it back (films 6 to 8), **he does your move for real** from form 2, approved on Three Cuts, Frost Lance and Loose; **the blade drawn from his coat, the silent endings and the shine on them** (films 18 to 21, Passata added); how Mine grows in forms 2 to 4, and All of It in form 4 (plan 51, sections 3 and 7); how they talk (going on with bored and few words); whether they wait for area 3 or go in area 2 for now. His stolen moves with the coat draw are approved ("yeah thats the move") and now cover every damaging party move (films 22-24: Phoenix Spiral, Storm Lattice, Coup). **Stroll**, the first linked combo, was answered with "keep going". **Pebble, Stepping Stones, One Leg** (films 27-30): verdict pending; sounds unheard.
- **The sounds of area 2's last six elites:** the Ash Mother, Ash Painter, Cloud Eel, Thunder Knight, Hoard Keeper and
  Scaled Lancer. Looks and moves approved 2026-12-13 ("everything is great"); sounds unheard.
- **Area 2's last two scenes, rewards and balance, built 2026-12-13:** Ash, Her ground, eight keepsakes, the steppe weapons' effects, three
  armors, three charms, two bottles, three lore shots, the archer's notes. Films shown 2026-12-13, no verdict yet. The wording is
  mine; the new sounds are unheard; the numbers are from the autopilot, not from play.
- **The Nest boss's new kit (plan 39):** Storm Charge, Storm Breath, Carry Off, Strafing Run, Eye of the Storm, and the
  remade Reckoning and Last Flight. Films in docs/look/foes/nest/.
- **The Black Sun's whole fight, built 2026-12-12:** the body and first four attacks are approved ("keep going"). New: Black Coil, Devour, Takes the Sky, Black Comet, Burning Wheel, Playing Dead, Molten Heart, Ember Clash, The Sun Comes Down, three stages, entrance and death (js/foes/blacksun2.js). His ultimate, The Sun Comes Down, was rebuilt the same day as an eclipse (js/foes/blacksun-sun.js): six flares, two on each fighter, then the landing with a pillar of fire under each; every flare blocked perfectly takes a twelfth off the landing. Ember Clash's fire was redrawn after the user couldn't read it: his black, theirs gold. The same day it became a scene, as the user asked: his breath leaves first, and only as it bears down does the hero swing and throw fire back (js/foes/blacksun-clash.js). If the hero is down it is aimed at someone else, and he gets up with a fifth of his health and steps in front of them. If he is on the bench he runs in, covers them and takes their place while they get away. Losing it now takes 90% of his max HP, or 45% with the last press in time. **The Ember Clash scene is approved (2026-12-12, "it looks so good").** Open: the hero still can't be swapped to the bench (fightSwap, v0.38.0 rule). He is act 3's boss in index.html, on the Ember Hills. GIFs in docs/look/foes/dragon/. Verdict pending on the rest of it; sounds not heard; his song was written 2026-12-13 (js/songs/boss-blacksun.js, four parts that follow the fight) and is approved ("keep the song"). The scene is approved; **the bigger win (a second cut, then a leap and a giant sword of fire brought down on him, and the sky lit; the interface stays away until it is over) is approved too (2026-12-12, "Yes, keep it")**.
- **The Storm Dancer (act 2 elite), round 3:** the closed fan, the rope haul, the spin, Kite Pass, Waltz.
- **The Ash Pilgrim's sounds (plan 38):** his look, moves, entrance and fall were approved 2026-12-12; his sounds are unheard.
- **The Brazier Bearer's sounds (area 2 act 3):** its look and moves were approved 2026-12-12 and it is in act 3's fights; its sounds are unheard.
- **Burning places and the Ember Hills field:** the whelp's Tail Brand.
- **The Brood Tamer and her drake (act 3 elite):** the moves were approved 2026-12-12 ("a bit more smooth/naturalness polish and its good!"; the polish is done). Still to check in play: the sounds (unheard) and how hard they are.
- **Storm Ridge (plan 27 step 6):** the Catcher, the Lamp, Static, one swap a turn, the backdrop.
- **The Herder look for the Ashwalker:** plan 27 also lists four story questions.
- **Area 2 songs:** written but not heard yet (plan 09).

## New common enemies (plan 46)
- **The Keg Runner's sounds** are unheard. He was approved 2026-12-13.
- **The Swarm's sounds** are unheard. It was approved 2026-12-13.
- **The Lamplighter's sounds** are unheard. He was approved 2026-12-13.
- **The Coal Toad's sounds** are unheard. It was approved 2026-12-13.
- **The Stilt Walker** (act 3, plan 46): sounds are unheard. Approved 2026-12-13, with the redone walk.
- **The Hollow Mail** (act 3, plan 46): built 2026-12-13, kept ("polish a bit then move on"). The smoother version was shown the same day; sounds are unheard.
- **The Cairn** (act 2, plan 46): built from look A, approved 2026-12-13. Seven stones at most, not eight. Sounds are unheard.
- **The Strider** (act 1, plan 46): approved 2026-12-13. The ride with the Ashwalker (Come By) is one move, not a riding state as the plan first had it. Sounds are unheard.
- **The Doorman** (act 1, plan 46): approved 2026-12-13 after the clipping fixes. Only his sounds are unheard.
- **The Hush Owl's, the Eel-Netter's and the Sawyers' sounds** are unheard. All three were approved 2026-12-13.
- Mistpine's three looks were approved to build from on 2026-12-13. The other nine designs have no drawings yet.

## Road bosses (plan 44)
- **The Collector's bigger Nine Rack (plan 45, step 25, remade 2026-12-13).** Film: docs/look/collector/nine-rack.gif. His weapons are
  approved. All his sounds are unheard.
- **The Collector's road event and how hard he is (plan 45, steps 26 to 28, built 2026-12-13).** Play him: tools/playroad.html?event=collector.
  Films: docs/look/collector/the-toll-1.gif and the-toll-2.gif. His theme is unheard (docs/look/foes/road-bosses/collector-theme.mp3).
  His voice (polite and curious), the changed Caught You and Shut the Door, and gear coming back when he's beaten are calls I made.
- **The Sixer's shape:** three drawn (tools/fence.html?bows=1). A, short iron limbs with the cylinder at the grip, is in the game.
- **Six-Shot's sounds and theme** have not been listened to (docs/look/foes/road-bosses/six-shot-theme.mp3).
- **The Ink Master's sounds** have not been listened to. Her difficulty and theme were approved 2026-12-12.
- **Plan 44 section 1's calls:** where each one lives, how hard they are, and one gun in the world.

## The Shrouded Man (plan 48)
- **His body, moves and The Last Star are approved** (2026-12-13, after the glass breaking: "yeah thats it, puttem in").
- **A Clear Night, built the same day, waits for a verdict:** the scene on the Storm Ridge and its three choices, the place, the Five-Piece Sword,
  his three boons and the Road Star (names are stand-ins), the stars in the sky that keep score, and how hard he is after "bump up damage numbers
  cause its an optional boss". Play him: tools/playroad.html?event=nightman.
- **Unheard:** his sounds and both songs ("A Clear Night", "One Wing"; tools/music.html).
- **The Saint** (third on the same sheet) is her own boss, later, and needs a new sheet that sets her further apart from him.

## Party and gear
- **More time to read the keys** (Sophie's spells, ultimates, pair moves; the first ball sets out 0.75 s later): how it feels.
- **The naming screen, and the introductions** when Sophie, Simon, Tess and Celestia join.
- **The ten steppe weapon shapes** (js/weapons-ash.js; pictures in docs/look/weapons/). Their effects are wired in after the verdict.
- **Pair moves:** Night Hunt, Thunderline, Great Bell, Tide Hymn (Rime Spiral and Sunfall are approved).
- **Ultimate charge modes picked at the Gate (v0.62.0).**
- **Plan 33's moves:** the hero's four are in the game; the other sixteen are designed and filmed but not added.
- **Plan 37's boons:** their names and balance.

## Game-wide changes from 2026-12-11
- **Enemy target marks:** the next fighter to be hit gets the big arrow, and later ones get small numbered arrows. Nothing shows when the hit lands.
- **Whole-party moves stay in one spot and turn toward each fighter.** The White Stag's Antler Sweep and the Ash Pilgrim's The Long Road walk from fighter to fighter instead.
- **Enemies walk to the fighter they picked first (`foeRow`).**

## Older builds still marked unapproved in the notes
- The Shell Beast's tide, all the entrances and falls, the Tusker's grudge, the Rockjaw's soft back and the Ox's routine (enemy fixes, 2026-12-09).
- The UI polish of v0.83.0.
- The Stranger remade, All Souls, the fire homecoming (v0.88.0).
- The campfire scene's look; the party's idles; the weapon silhouettes (v0.42.0).
