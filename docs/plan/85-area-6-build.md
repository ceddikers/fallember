# 85 · Building area 6's enemies

For whoever builds one, helpers included. 2026-12-25: the user saw the 37 drawings, said "yeah sick wow" and then **"can we just get everything"**. So everybody in [84](84-area-6-designs.md) goes in.

The bar, in their words: *"remember these enemies need to be cool and epic, like the ??? or rival level effects of abilities but of course distinct and unique."* And about the finishers in area 5, which they then approved: *"last a little longer"*, *"make movements more natural (like moving along the frozen wave etc)"*, *"more satisfying climaxes"*, *"i dont want any extra help showing targets"*.

Make every choice yourself. Nobody's going to answer questions.

## 1. Read first, in this order
1. [84](84-area-6-designs.md), your enemies' rows, and **their cards** in `docs/look/foes/area6/cards/NN-id.png` (open them: that picture is the job).
2. This file, all of it.
3. [enemy-checklist.md](../enemy-checklist.md): the user's own words about enemies. It wins over everything here.
4. [77-build-notes.md](77-build-notes.md), the parts on how good it has to look, build-ups, ribbons, checks, and hits that really touch.
5. Your enemies in [83](83-area-6-again.md) or [81](81-area-6-enemies.md): timings and ideas. Where 84 disagrees about a look or a power, 84 wins.
6. One finished enemy, all its files, as the pattern. Common: `js/foes/spindle*.js` and its lines in `minutes-hooks.js`. Elite: `js/foes/marit*.js`. Boss: `js/foes/hester*.js` with `hester2-fx.js`. The Minutes' white bodies come from `js/foes/longshort.js` (`mntBody`).
7. `js/foes/a6-kit.js`: the top of it says what's in it.

## 2. What makes one of these good enough
- **The picture on the card is in the fight.** It's the climax of the big move: the same composition, moving. Get there in steps you can follow, stay on it long enough to see it, and then something else happens to it.
- **The whole picture's theirs.** The big move cuts it, tips it, empties it, floods it. Use `a6Pic` and its tools, or a painting of your own. An effect near a body in an unchanged place isn't enough, not even for a common one.
- **The body does it.** Weight first, weapon last. They travel. If they stand still it's because standing still is the frightening part, and then something about them still moves.
- **One idea a move.** If a stranger couldn't say what just happened, it's the wrong move.
- **The ordinary moves are theirs too.** No plain slash. Every move uses the power, small. A different silhouette, rhythm and exit for each.
- **Their hits leave something nobody else's do.** Its own shape (one, big, open), its own color, its own sound.
- **It changes the place for a moment, and it's put back smoothly.** Trenches fill, sand slides down, the light comes back up.

How long: a common one's ordinary moves 2 to 4 s, its big move 6 to 9 s. An elite's ordinary moves 2 to 5 s, its finisher 13 to 18 s. A boss's ultimate 14 to 22 s. The build-up is part of it: 3 to 5 s in which more and more of the picture goes wrong. Then the hits, one at a time, each from somewhere else. Then the biggest one, held back just longer than you'd like, and then what it left.

**Cheap-looking, seen and turned down before:** flat smooth shapes, even triangles, noodles all one width, closed rings, clean thick white outlines, comb edges, foggy glows, whites that bloom out. **Works:** torn strands (`hrStroke`, `hrBlade`, `hrSpray` in a5-kit.js), fields painted a pixel at a time, real material, hard thin light, big dark shapes with a lit edge.

Never use what's somebody else's: umbrellas, a moon, horses on water, molten glass, gold lightning, a throwing star, breathing fire, afterimages, puppet strings, ice, rainbow light, shadow puppets, heaviness, white paper and ink (Hester's).

## 3. Files
Each kind has its files already, empty, loaded by the game and every test page. Fill yours. **Touch no other file.**

| File | What goes in it |
|---|---|
| `KIND-moves.js` | rules and data. It runs in Node: nothing that draws, no a6-kit, no document |
| `KIND.js` | poses, the body, how it comes in (ARRIVE) and how it falls (FALL) |
| `KIND-fx.js` | effects, sounds, cameras, the big move |
| `KIND-hooks.js` | `sfkHook(...)`, FOE_WORD, EN_LIFE, its rule's icon and glossary line, what auto-battle thinks. Loaded last |

The kind and the drawing don't always have the same name:

| Drawing (`tools/area6looks/`) | Kind | Names start with |
|---|---|---|
| pendulum, hourglass, kneeler, orcas | the same | `pnd`, `hgl`, `knl`, `orc` |
| flock, wake, siren, banner, horizon | the same | `mur`, `wke`, `srn`, `bnr`, `hrz` |
| armor | `drownedarmor` | `drw` |
| gunnar, smuggler | the same | `gnr`, `smg` |
| unseen, longspear, legion, struck, sidewinder | the same | `usn`, `lgs`, `lgn`, `skk`, `sdw` |
| archer | `lastarcher` | `hla` |
| duneshand, ninefaces, swift, colossus | the same | `dnh`, `nfa`, `swt`, `clo` |
| three | `gatethree` | `ygt` |
| champion | the same | `chm` |
| fortyswords, tiger, skylark, ringdancer, sundogs | the same | `fty`, `tgr`, `lrk`, `rgd`, `sdg` |
| duel | `theduel` | `tdu` |
| shadows | `shades` | `shw` |
| ringer, thunderhead | the same | `rgr`, `tdh` |
| duskwing | `olddusk` | `odw` |
| stranger | `strangerlast` | `slz` |

**The body.** `tools/area6looks/ID.js` paints the approved figure with the same brush the game uses. Copy that code into `KIND.js` and turn its fixed numbers into pose numbers. Wire it up with `a6Art(kind, act, POSES, paint, o)`: that puts the act's light on it (gold down the back, cool in front), so don't call a5Light or a6Light yourself. That folder stays as it is. Keep the look: it's approved. Measure what a paint costs (`performance.now()` round it in the film page): under 10 ms, and use `o.hz` if you have to. A big body can be painted once in parts and moved.

**In the fight they're smaller than on the card.** The stage is 640 by 360; people are about 90 to 110 tall there and Ash is 44. Look at it at that size, in a real fight, before anything else.

## 4. The whole picture (`js/foes/a6-kit.js`)
`a6Pic(t0, life, 'back' | 'all', (C, s, t) => ...)`. `'back'` is the place before anybody's on it; `'all'` is everything on the stage. Then `a6Rows`, `a6Cols` (`soft: 40` stretches the forty lines under `y0` to make up for it; without it one line gets smeared), `a6Turn`, `a6Flip`, `a6Slide`, `a6In`, `a6Tone`, `a6Night`, `a6Field`. For anything else, draw on `C.g` in stage pixels. A big painting of your own is fine: paint it once into a canvas, at the time the fight starts (`a6Need(kind, ['fieldid'])` for a field), never in the middle of a move.
- The camera has to be all the way out (z 1) while the edges matter. Give your move its own camera (`cineCam`, or `gatherCam` for the build-up).
- `'all'` moves the fighters with the picture. Their blocks still work. Don't leave it upside down or dark for longer than it takes to be frightening, and nobody should have to press without being able to see who's hit.
- With `Settings.motion === 'reduced'`: no turning, no tipping, no bending. The move still works and still has its picture.
- In a big move the camera's out, so aim for one strong composition.

## 5. The act's rule
All three are being built at the same time as you. Call them only behind `typeof x === 'function'`.
- **Act 1, alongside.** Once a fight a friend's boat comes up and helps. Nothing for you to do.
- **Act 2, footprints.** Going for the same enemy again brings your next turn sooner (8, 16, 24%), and that's true for enemies too. `ftpK(F, u, v)`: how deep u's prints to v are, 0 to 3. `ftpWipe(F, u)`: rub u's out (nothing: everyone's).
- **Act 3, everybody's up.** Whoever swaps in comes in with a hit (`js/comein.js`). Test act 3's enemies with a bench: `&comein=1&with=mage,duelist&bench=archer,healer`.

## 6. Where they fight
The places are built (`js/fields-fleet.js`, `js/fields-lastbeach.js`, `js/fields-dunes.js`): act 1 `fleet`, act 2 `lastbeach`, act 3 `dunes`; elites are on `fleetlate`, `lastbeachlate`, `duneslate`, the last fight on `dunetop`. Useful from them: `FLEET.edge(y)` (where the deck stops), `LBEACH.top(x)` and `LBEACH.gate`, `lbWet(x, y)` and `lbDry(x, y)` (0 to 1: how wet the sand is there), `duneHill(x)`, `DUNE.wave(x, y, t)` (the wind in the grass), `FIELDS.dunes.front` draws grass in front of everybody's feet. Whoever stands in the wet is mirrored by itself.

**The camera's close between moves** (about 1.45), so what you see in a still between turns isn't the stage's own size. Your moves' cameras say how far out it is: `z: 1` is the whole 640 by 360. In act 1 the party's on the deck of their boat (x below about 330) and the enemy stands on the water. Ash is at about (268, 288), a second fighter at (203, 238), a third at (203, 340), the enemy at about (500, 288).

## 7. Numbers, first guess
Common: hp 1500 to 1900, str 74. Elite: hp 3300, str 82. Bosses: hp 44000 to 48000, str 108 to 116. Secret bosses: hp 58000 to 70000, str 110 to 125. Claude tunes them later with tools/seabal.js. A move's whole strength when nothing's blocked: a common one's ordinary move about 1.5 to 2 (all its `str` added up), its big one about 2.6; an elite's ordinary 1.8 to 2.4, its finisher about 3.4.

**Strength on the map (found out with act 2, 2026-12-27).** Every fight in js/area6.js has its own `hp, str`, and `foeScale` is never used there. Find the numbers with `ACT=18 FIND=1 node tools/seabal.js 8 "part of the name"`, then measure without FIND. `SCALE=1.9,1.8` is not what the map uses. Three fighters against one common enemy gives it two turns, three at most, so its big move comes on the second or third, not under some share of its health, and it can open with any of its ordinary ones.

**Parts to drop:** act 1 `netCork`, `raceRibbon` (common), `holedStone` (rare), `starterBell` (epic). Act 2 `greenGlass`, `oldBunting`, `motherPearl`, `beachAmber`. Act 3 `marramGrass`, `larkFeather`, `lightningGlass`, `morningSand`.

## 8. Checks, before you say it's done
Keep each command under a minute. One headless Chrome at a time for each helper. Close what you start and never close one you didn't.
1. `node --check` every file.
2. Sheets: `python tools/mkgif.py OUT.png "fight=FIGHT&emove=MOVE&from=0.4&to=3.4&crop=0,0,1280,720&every=0.1" 0.5 5`. Single moments: `python tools/filmq.py OUT.png "fight=FIGHT&with=mage,duelist&wait=1&emove=MOVE&hud=0&seed=1&skill=1&tough=20&real=0&crop=0,0,1280,720&at=t1,t2,..." SCALE COLS`. **Look at every sheet you make, say what's weakest, fix that, look again.** Three rounds at least for the big move, and look at its climax at full size (scale 1) next to the card.
3. Every move with one fighter and with three (`&with=mage,duelist`). The big one also with two, and with somebody down (`&fall=mage`).
4. The blade, horn or water is in the fighter at the moment of the blow: `node tools/hitsync.js OUT.json --group --only=ids --wide --shots=id.0,id.1`, read `s`, look at the strips.
5. `cd tools && node movecheck.js OUTDIR --only=ids --nopics --says`: tell lines, lost hits, errors. The line under a move name is one short sentence, at most 44 letters ("The orcas make a wave"), never an explanation (user, 2026-12-26).
6. Its idle, its hurt, its arrival, its fall, being aimed at.
7. Blocked clean all the way through (`&skill=1`) and not at all (`&noguard=1`): both look right, and people who are thrown come back smoothly.

Report in about ten lines: what each one does, what you changed from here and why, what you know is still weak, and the film settings (fight, move, from, to) that show its best three moves.

## 9. Rules about the folder
Other Claude sessions and Codex are editing it. Only your own files. Never `git add`, commit, stash, checkout or push. Never delete a file you didn't make. Start no helpers. OneDrive sometimes locks a file for a moment: try again. Write big files in parts. No GIFs in docs/.

---

## 10. Act 1, one by one
Change anything here for something better, as long as the power, the rule and the card stay. Timings are seconds from the start of the blow's own part; every attack has two or three of them (`jgBeat`), never the same one twice running.

**The Pendulum** (`pendulum`). Hangs from nothing by one hand, so its feet never touch anything and its shadow swings. The arc's always the same circle.
- *Rule:* it gets quicker every turn: the gaps between its hits shrink by a sixth each time, five steps. A clean block on the last hit of a move stops it dead: it hangs there, loses its next turn, and starts again from slow. Show the speed on its dial.
- Every pass opens a trench where the blade went, through water, boats and sky, and it falls shut behind it about half a second later.
- **Swing** (3, wild), **Other Hand** (it changes hands at the top: 4, the third a beat late), **Let Go** (it lets go of nothing, drops, blade first, and catches itself: 1 heavy, two waits). Big, from its fifth step: **All the Way Round.** Each swing's higher than the last, and then one doesn't come back: it goes over the top. The trench is a whole circle through the sky and the sea. It comes down through both boats and the middle of the row, and the circle falls shut behind it, one last hit, late.

**The Hourglass** (`hourglass`).
- *Rule:* everything it does, it does again on its next turn, backward: the last hit first, the same gaps the other way, on the same people, from the other side. For that turn it's upside down (standing on its hands), so you can always tell.
- **Run Through** (4), **Grain** (sand in a fan as thin as a knife: 2), **Neck** (it pulls somebody in through its waist and out the other side: 2). Big, every fifth turn: **Turned Over.** It takes hold of the bottom of the picture and turns the whole thing over (`a6Turn`). Now the sea's the ceiling, the boats hang from it, you hang from it, and it's the only one the right way up. The sea starts to run down through the middle in a rope, black and thin, faster and faster, and everything's dragged toward the hole: 3 hits as each of you goes past it, and then there's none left, it's quiet, and the picture drops back the right way up with all of you in it: 1 more, on everyone.

**The Kneeling One** (`kneeler`).
- *Rule:* on her own turns she does nothing at all, and the screen says so. Any hit on her gets one cut straight back at whoever did it, out of her reflection (it moves before she does): 0.35, 0.5 or 0.7 s after yours. If nobody touches her for two rounds she stands up: she takes half again as much until she kneels again, and it's her turn.
- **Answer** (the cut back), **Two Answers** (under half health: one at each end). Standing, big: **Five.** The sea goes flat, everything stops moving, her thumb pushes the sword out an inch. One white line right across the picture. Nothing happens. Then the sea opens along five cuts, one after another, and stays standing open, white at the edges, right through the boat, 5 hits, wild, with the gaps all different; she's back on her knees with the sword shut before the last one lands.

**The Orcas** (`orcas`). Two real ones, a big male and a female. Black and white and wet, no human expressions. One enemy, one health bar.
- *Rule:* block the wave or you're off the boat: in the water for a turn (your next turn's spent climbing back; a friend can pull you out for free on theirs).
- **The Wave** (side by side, they dive under the boat, and it goes up at one end: 2), **Tail** (1 heavy, from behind the rail), **Across** (one goes right over the deck between you: 2, wild). Big: **Through the Top.** Two fins, a long way out, turning in. The water in front of them stands up. It's the size of a hill, green, with the dawn coming through it, and they're inside it, dark, swimming down it. The boat goes up its face (tip the whole picture with it) and at the top they come out through the crest over your heads, one each way, 4 hits, and the boat falls off the back.

**The Flock** (`flock`). A few thousand real birds, each a couple of pixels, moving like one thing. Keep the count where it runs smoothly and make the shapes read.
- *Rule:* loose, it can't be hurt (a tenth). It's one shape while it attacks and until its next turn, and then it takes half again as much. A hit that gets through takes one good effect off you, and it has it now.
- **Spear** (1, thin and long, right through), **Hand** (it picks somebody up, closes and drops them: 2), **Wall** (it stands between you and it, and leans, and falls on the row: 3). Big: **One Bird.** It goes up and pulls itself together against the dawn, and it's one bird, with wings right across the sky. The lamps on the boats go out as its shadow comes over them, from the back to the front. It beats once: 2 hits. It beats again: 2 more. Then it comes down, with all of it folded into one thing, through the middle of the row, and it's ten thousand birds again on the other side.

**The Wake** (`wake`). She doesn't look round. Ever: not when she's hit, not when she falls. White hair, a long pale scarf, hands in her pockets.
- *Rule:* she isn't the hit. She walks past, and the sea's open behind her in two walls, and the hit's when they shut: after one beat, two, or a beat and a half. Pressing when she passes is too early.
- She walks off one side of the picture and comes in from the other, so she never has to turn round.
- **Past** (1), **Both Sides** (she goes by in front, then behind: 2), **Down the Middle** (between you: 3, wild). Big: **Shut.** She comes from the horizon, straight toward you, very small, and the sea's open behind her all the way back to it, two walls getting higher as she gets nearer. She walks through the middle of you and out of the picture. You can see right down it, to where the sun's coming up at the far end. It starts to shut from the far end: 1, 2, 3, nearer each time, and then where you are.

**The Siren** (`siren`, elite).
- *Rule:* you hold the block for as long as she holds the note, and let go when she does. Hold while the lines are going out from her hand; they stop when it stops. Too short or too long and the end of it gets you. (See how the archer's held shot works in js/engine.js, `input: 'hold'`, and find the smallest way to hold a guard key without touching the engine: wrap it from your own file, or if it can't be done from there, say so in your report and use press on the start and press on the end.)
- **One Note** (hold: 0.9, 1.5 or 2.3 s), **Two Voices** (two of you at once, one short, one long), **Come Here** (somebody starts walking toward her: 3, friends turn them round), **Breath** (she stops, it's completely quiet, and then: 1 heavy).
- **Finisher at 30%, HIGH WATER.** One note, going up, and the sea stands up to it: columns, thirty of them, each as thick as a house, with ships on the tops of them, right across the picture. They move like the bars of a sound. Hits come down in between: holds and short ones, from different columns. Then she closes her hand and there's no sound at all, and all of it's still up there. And then it isn't: every column at once, through the middle of the row.

**The Drowned Armor** (`drownedarmor`, elite). Four meters of it. Something small and bright swims behind the slit.
- *Rule:* it's full of sea. Every break and every heavy hit cracks a plate and it leaks: four cracks. The emptier it is, the faster and lighter it hits, and it's easier to hurt. At the fourth it kneels in the sea and fills up: that's your chance.
- **Tide In** (full: 1 heavy, the anchor over its head), **Pour** (it tips its helmet and a rope of water goes down the row: 3), **Hollow** (empty: 5 quick), **Chain** (the anchor goes past, and comes back: 2).
- **Finisher at 30%, ALL HANDS.** It throws the anchor over its shoulder a long way out, and it catches. It turns round and hauls. The chain comes up straight, and it leans until it's nearly lying down, one step, two, and out there the sea starts to lift. The bow comes up first. It's a whole ship, with lamps still lit in it under the water, and it goes over the top of you on the end of the chain with the sea falling out of it: 3 hits of falling water and rigging, a mast, and then the ship, on the row, and it stays there a moment with the sea running off it before it slides back.

**The Banner** (`banner`, elite). A knight in thin white armor with a red plume, a small black boat, ten meters of black silk with gold where the light's on it.
- *Rule:* after every move the flag's across the stage and she's behind it. You see her outline where it's pulled tight. Aim there and it's half again as much; anywhere else is cloth, and does a tenth. (Three places, one of them's her; it's shown.)
- **Through It** (the point comes through the cloth: 1, three waits), **Wrap** (it goes round somebody and pulls: 2), **Colors** (it cracks down the row like a whip: 4, wild), **Plant** (she comes down out of the sky with it: 1 heavy).
- **Finisher at 30%, NO WIND.** The wind stops. Everything in the picture that was moving stops moving. The flag comes off the pole and goes up, and opens, and goes on opening, until it's the sky, and then it comes down. Under it it's dark, and all you can see is where it's being pushed in: five hits, from outside, at different ends. Then one long cut, right across, with the dawn coming in through it, and she's standing in the cut.

**The Horizon** (`horizon`, elite). Everything on him is cut dead straight. The scabbard's empty.
- *Rule:* when he draws, he takes the line where the sea meets the sky, and the light goes with it. In the dark there's one bright line: that's where it's coming from. It's never anywhere else.
- **Low** (flat, along the row: 1), **Upright** (the line stands up, and comes across: 2), **Two Lines** (one's him and one's its reflection in the sea; the one that's still is him: 2), **Put It Back** (he slides it into the scabbard, and the light comes back, and that's the hit: 1 heavy, late).
- **Finisher at 30%, HORIZON.** He walks out until he's standing on it, very small. He bends down and picks up one end. It comes away from the sea all along its length, burning, and it's dark on both sides of it, and he's as big as the picture holding it. Four cuts, each a line right across, each at a different slope, each leaving the picture in two pieces a bit out of true. He puts the last one straight through the middle. Nothing moves. Then the sky slides off the sea.

**Gunnar** (`gunnar`, secret boss, plan 83 section 6). Both looks are in: he starts as look B (the coat on his shoulders, tall) and at half the coat goes and he's look A, bare to the waist, everything twice as big.

**The Smuggler** (`smuggler`, secret boss, plan 81 section 7.1, with 84's lantern that shines dark). All you can see in it is the rings on the water where somebody's just stepped.

---

## 11. Act 2, one by one
Pink and cream, wet sand like a mirror, the gate. Light, open and wrong. Leave the shadows long and the middle of the picture empty until something happens in it. Same freedom as in act 1.

**The Unseen** (`unseen`). There's nothing there. Footprints come, one at a time, in the wet, with the water filling them, and a glint now and then where an edge would be.
- *Rule:* you can't see them. Any hit of yours that lands throws sand up and it sticks: for their next turn there's half a swordsman there, made of nothing but grains, with the beach showing through the rest, and they take half again as much. The prints tell you when: they stop one pace short of somebody, and the hit's 0.3, 0.55 or 0.85 s after the last print.
- **Steps** (straight at you, stop: 1), **Round the Back** (the prints go past, turn: 2, the second from behind), **Along the Water** (they run through the edge of the tide, a line of kicked-up splashes: 3, wild). Big: **Nobody There.** Prints start coming in from every side at once, hundreds of them, from the sea, from the gate, over the boats, each with its own small sound, and they all stop at the same moment. The tide goes out. Quiet. Then five cuts, wild, uneven, and each one throws up a sheet of sand that for a third of a second shows one piece of them and only that: a forearm, a boot, half a face, the blade. On the last the sand's coming down over everything, and there they are, the size of the picture, mid-lunge, all grains and gaps, with a whole shadow. Then it's fallen, and nobody's there.

**The Last Archer** (`lastarcher`). On top of the dune, far off and higher than you. A bow twice their height, a cloak the color of the night that's just ended, with a few stars still in it.
- *Rule:* every arrow's a star, and there are nine. You see it pulled out of the sky, and it isn't there any more. It goes straight up, and it comes down at the end of the next fighter's turn, so there's a block to make when you'd thought you were done (find the smallest way to do it: something queued from your hooks that opens their act again; if the engine won't have it, it lands at the start of their own next turn, before the new shot). It leaves a spike of glass. Out of stars, they stand there a turn with an empty hand: half again as much.
- **One** (1 heavy, later), **Three** (three go out, come down on three places: 3, wild), **Flat** (this one doesn't go up. It goes along the beach a hand above the sand, and leaves a groove of glass: 1, very quick, two waits). Big: **The Last of Them.** They draw, and go on drawing. Every star that's left slides across the sky to the point of the arrow, dragging its light behind it. The sky's bare. The bow's bent into a circle and the hill under their heel's cracking. They let go. It goes up, one line, and there's nothing. It gets lighter. Then they come down, all at a slant, right across the picture, five hits, and each stands up out of the sand as a column of glass with the dawn in it; and the last one's the big one, straight down through the middle, and every column rings.

**The Long Spear** (`longspear`). An old guard in dark red lacquer, planted in front of the gate. They've never taken a step and they don't now, not when they're hit, not when they fall.
- *Rule:* the spear goes as far as it needs to. The hit's where the point is, not where they are: the shaft goes round things, and it's still there behind it, red and gold rings running along it. After a move it's out until their next turn: the first hit on them while it's out does half again as much and it comes rattling back.
- **Straight** (1; the waits are 0.5, 0.9, 1.5, and only the rings on the shaft tell you), **Past You** (it goes by, and bends, and comes from behind: 2), **Under** (into the sand by their feet, out between yours: 2, wild), **Thread** (in and out down the row like a needle: 3). Big: **As Far As It Needs To.** They put a second hand on it and lean. It goes past you, over the dune, gone, with the shaft still pouring through their hands, faster. Go with the point: over the sea, over all the boats, the coast small under it, and there's a beach, and three people with their backs to you. Three hits, from behind, above and below, as it threads between them, and now the shaft's in loops all round you, red lines everywhere. They turn their wrists. Every loop pulls tight: 1, on everyone. It takes a long time to slide back.

**The Legion** (`legion`). Four soldiers made of wet sand. Real spears, real rust.
- *Rule:* one health bar, four bodies. A quarter gone and one of them comes apart, and on their next turn it gets up again, unless the tide's over it when it goes (the tide's in every other round; show it, use the field's own water). Those stay down. Fewer of them, fewer hits.
- **Rank** (one after another down the line, as many as are standing), **Shields** (they shut up like a wall and walk: 1 heavy, and the next hit on them does half), **Throw** (4, wild, no two gaps the same; the spears stay in the sand, and they have to go and get them). Big: **The Beach Gets Up.** The sand in front of you rises in rows, heads, shoulders, spears, and behind those more, all the way to the far end, all wet, all with the pink light on one side. They stop. Then they run. Low camera. Four ranks, four hits, each bigger, and behind them the tide's coming in as fast as they are. It takes the back rank, and the next, and then it's a wave with soldiers in it, coming apart, and that's the last hit. When it's gone out there's nothing but spears standing in smooth sand.

**The Struck** (`struck`). A lancer who was hit by lightning once, and it never left. Black burned armor, violet light in every crack, the lance split like a fork. Violet and white with a black heart to it, never gold.
- *Rule:* where the lightning lands, a tree of glass grows out of the sand. Three at most. Every tree standing's one more hit on whatever comes next, because it jumps from one to the next, and you can see the way it'll go. Block the last hit clean and the tree it came from breaks.
- **Strike** (1, and one from each tree), **Go** (it goes itself, as lightning, tree to tree, and comes out of the last one lance first: 2), **Ground** (the fork goes into the sand and it runs under the wet to your feet: 3, wild). Big, with three trees up: **It Never Left.** It holds the lance up, and nothing comes down. It goes up: the strike from all that time ago, backward, out of the armor, into the sky, and it stays dark for a second in the holes where it was. Then the whole beach grows, a forest of glass, right out to the gate. It gets lit from inside, one tree here, one there, nearer; five hits, each from a different side; then every one of them at once, white, and one straight bolt down the middle onto the lance. All of the glass breaks.

**The Sidewinder** (`sidewinder`). A real horned viper, ten meters of it. Real scales, a real way of moving: three loops touching the ground and the rest in the air.
- *Rule:* it goes in at one place and comes out at another. Under the sand it's a ripple, and the ripple's always true. After a strike you've blocked clean it's stretched right out for a turn: half again as much. A bite that lands is poison.
- **Strike** (1, out of an S: 0.6, 1.1 or 1.5), **In and Out** (the ripple goes past you, turns: 2, the second from behind), **Over You** (it goes sideways across the row, loop after loop: 3, wild). Big: **The Dune.** It goes in and doesn't come out. The ripple goes away from you, up the beach, under the gate, and gets wider, and stops. The dune lifts its head. That whole skyline was its back. Sand comes off it in sheets, an eye opens in the hillside with the dawn in it. Four hits: the ridge comes through under you and the ground goes up and down with it; the tail, from the sea side; two fangs come down either side of the row like the posts of the gate; and it goes back into the beach through the middle of you. The dune's lying where it was. It's a different shape.

**The Dune's Hand** (`duneshand`, elite). A woman in dark red with one arm. Where the other was there's black iron sand, and it stands up in spikes the way iron filings do round a magnet.
- *Rule:* the sand's her arm, and it's one of three sizes: a hand, a wall, a hill. After a move it's out there and has to come back to her, and until it has she's got nothing: half again as much. Two good hits on her while it's out and it comes back a size smaller. Left alone it comes back a size bigger.
- **Reach** (it comes along the ground, opens, shuts: 2), **Up** (spikes, out of the beach, under one of you after another: 3, wild), **Come Here** (she turns her palm over and every blade you've got pulls you toward her: 1, then 1 heavy), **Fist** (1 heavy, three waits).
- **Finisher at 30%, THE WHOLE DUNE.** She lets her arm drop and looks at the hill. Black comes out of the white sand in streams, from the gate, from the sea, from under the boats, all of it running to her past your feet. The hill behind her's gone black. It gets up. It's fingers. It's a hand the size of a hill, right over the picture, with the dawn coming in between the fingers in long pink bars. The fingers come down one at a time, 4 hits, each from another side, and each one takes a bar of the light away. The last bar gets thin. She shuts her real hand. 1, on everyone. She's been standing still the whole time. Then it's only sand, falling, and the light's back.

**Nine Faces** (`ninefaces`, elite). Thin, all in black, nine white masks: one on, eight at the belt and the back. The body's joints are its own: it changes how it stands completely with each one.
- *Rule:* each mask's a different fighter, and it is that fighter: another stance, another weapon out of the black sleeves, another rhythm. You see it change. Block the last hit clean and that mask cracks, and it can't be that one again. How many are left is on its card.
- Six to build as bodies, and share them out over nine faces: **the Bull** (runs: 1 heavy), **the Crane** (stands on one leg: 2, a long wait between), **the Drunk** (3, no two alike), **the Butcher** (two big ones: 2), **the Child** (skips: 5 quick, light), **the Old Man** (1, and he takes far too long about it).
- **Finisher at 30%, NINE.** It takes off the one it's wearing and there's nothing under it, only black. All the masks it's got left go up round it and stay there. The body opens out like a fan, arm behind arm behind arm, all with something in them, like the statue in a temple, and it's three times your height. A mask lights up, and that one hits you, its own way, its own beat. Then the next. One for each it has left, seven at most. Then all the hands draw back at the same moment, and come together: 1 on everyone. The masks drop into the sand and lie there looking up.

**The Swift** (`swift`, elite). Barefoot, brown, two short spears, one long braid that's always a little behind her.
- *Rule:* she's so fast the hit gets here first. Then she does. Then the sound. Three beats, always in that order, and it's the first that hurts: you press when nobody's there yet. What tells you is where she isn't: she's gone from her place, and a line opens in the sand toward you. Each round the three get further apart.
- **Hit, Her, Sound** (1), **There and Back** (2, one from each side), **All of You** (3, wild, and she turns up three times afterward, one after another, late), **Standing Still** (she looks at you and doesn't move. She already has: 1).
- **Finisher at 30%, FIRST.** She scratches a line in the sand with her toe and gets down on it like a runner. All the sound goes. She's gone, and behind her the beach is open, and the sea's open, in one straight cut right to the edge of the world, standing up either side. A hit. Out at the edge the cut's coming round the other way. A hit, from behind. It comes round again, higher up the picture, and again; five, wild, quicker each time, with nobody there, and the cuts are still all standing open. Then she's there, walking, with the spears already on her back, and she sits down. And then the sound gets here, all of it at once: 1 on everyone, and everything that was standing open falls shut.

**The Colossus Nobody's Seen** (`colossus`, elite). Footprints the size of a house, coming this way. You never see it. Water and sand and birds and cloud show you where it stops.
- *Rule:* there's always one part of it down here: the foot, the hand, the knee. The tide goes round it, or the sand runs off it, and that's what you're hitting. Every turn it's another one, in another place. Broken, it goes down on one knee, and for that turn the sand's all over it: you can see the whole of it, up past the top of the picture.
- **Step** (the water runs away from a place the shape of a foot, and then it's down: 1 heavy, three waits), **Fingers** (five marks land in the sand in a row, one after another, and drag: 5 quick), **Breath** (the grass on the dune lies flat, then the sea does, then you: 2, the row), **It's Only Walking** (three steps, and it isn't looking at you: 3, wild).
- **Finisher at 30%, ONE HAND.** The birds come up off the whole beach and go round something. The waves break round two legs that aren't there. Up the beach, sand starts to go up into the air, a lot of it, and run off again, and it's running off a hand. It's the size of the beach. It comes down slowly and its shade's over everything, and it stops. Three hits, a finger each. It presses, and lifts. There's a print of a hand from one side of the picture to the other with you in the middle of it. It makes a fist, you can hear it do that. 1 on everyone. The print's there for the rest of the fight.

**The Three at the Gate** (`gatethree`, boss): plan 83 section 8. **The Champion** (`champion`, secret boss): plan 81 section 7.2.

## 12. Act 3, one by one
Gold light over the hill, long blue-green grass that never stops moving, long blue shadows, and the sea a long way down. This is the last of it. Bigger skies, fewer things in them. Test with the bench (`&comein=1`).

**The Forty Swords** (`fortyswords`). A traveler's coat, a scar over one eye. Every time they got this far they stuck their sword in the hill and went home. There are forty, and they're all still there.
- *Rule:* they pull out a different one each turn, and it tells you what's coming. Block the last hit clean and it breaks: there's one fewer on the hill. Seven kinds of sword, all different outlines: **the wide one** (1 heavy), **the thin one** (3 quick), **the hooked one** (it pulls you in: 2), **the broken one** (short; it arrives late: 1), **the pair** (2, 2), **the long one** (the row: 3, wild), **the first one** (a child's wooden one. 1. It hardly does anything, and they look at it afterward).
- Big: **All Forty.** They kneel and put a hand flat on the hill. Every sword on it comes up out of the ground, with the earth falling off them, and turns over in the air, and the points come round to you like a shoal turning. They come in lines: five hits, wild, and each lot sticks in the grass in a row behind you. The traveler's running, on the ones that are still flying, one to the next, up, and takes the last one out of the air at the top with the sun behind them, and comes down with it: 1 heavy. You're standing in the middle of thirty-nine swords and they've got the other.

**The Duel** (`theduel`). One in white, one in black. They were fighting before you got here and they aren't going to stop. They've no interest in you. You're in the way.
- *Rule:* one health bar for the two of them. Where their swords meet the picture splits, noon on one side of the line and midnight on the other, and the line's somewhere among you. If you're in the light only White can hurt you (quick, high), in the dark only Black can (slow, low). It moves every turn. Whoever's on the line gets both.
- **Through You** (they pass each other: 2, one each), **Lock** (the blades meet over somebody and lean: 1 long, 3 waits), **Round and Round** (4, wild). Big: **Noon and Midnight.** They step back, a long way, and bow to each other. They run. The blades meet, and the hill splits top to bottom: high blue noon with short shadows, and the whole night sky with a lamp in every boat on the sea. They go over each other's heads, and the halves change places with every clash (`a6In` two pictures; paint both hills once at the start): five clashes, five hits, each somewhere else. Then the blades are in one line, edge to edge, and the split lies down flat: a day sky over a midnight hill. It shuts, like a book: 1 on everyone. They're standing back to back, breathing, and then they look at each other again.

**The Tiger** (`tiger`). A real one, in long grass. Weight, shoulders, patience.
- *Rule:* you can't tell which of it is grass. The wind goes over the hill in waves and the stripes don't move with it: that's where it is, and that's where it comes from. Block it clean and it's out in the open for a turn: half again as much. Left alone for a turn, it just gets nearer, and its next move's twice as quick.
- **Out of It** (1 heavy, three waits), **Going By** (a paw on the way past, and one on the way back: 2), **Down** (it takes somebody off their feet and into the grass, and the grass shakes: 3 quick). Big: **The Hillside.** The wind drops. Every blade of grass on the hill stops where it is. The shadows between them line up, and they're stripes, from the bottom of the picture to the top. The hill breathes in. Its shoulders move, under the ground. Two eyes open near the top of it, gold, each the size of a boat. It comes down on you, all of it, the whole hillside running, stripes going past like a wood past a train: four hits, uneven; and out of the middle of it, a real tiger, right in your face. Then it's only grass, and the wind starts again.

**The Skylark** (`skylark`). A lancer with small wings on her helmet, and her spear sings: one high clear run of notes that goes up when she does.
- *Rule:* she goes higher every turn, three steps. While she's singing everybody hits harder, a tenth for every step, you as well. At the top she comes down. The higher she is the less a blade can reach her. Break her and she drops.
- **Trill** (5 quick and light, in the rhythm of the song), **Stoop** (1 heavy, longer to wait the higher she is), **Low Pass** (she cuts a line through the tops of the grass: 3, wild). Big, from the top: **Out of the Sun.** She's a dot. The song's going up and up until you can't hear it any more, and the picture's so bright there's hardly anything in it but the sun and the three of you. First her notes come down, thin lines of light like straw, 4 hits. Your shadows are getting shorter. A speck in the sun. It's got wings. 1 heavy, straight down, and the grass on the whole hill lies flat, away from it, and there's a second with nothing at all in it. Then somewhere a real lark.

**The Ring Dancer** (`ringdancer`). Two hoops of blade, both taller than she is, and she's never quite holding either of them.
- *Rule:* she rolls inside one of them and mows a line into the hill, and every move draws a bit more of it. Four bits and it joins up, and then it goes off. Block the last hit clean and that bit's got a gap in it: she'll have to go over it again. A small picture on her card shows how much is done.
- **Rolling** (2), **Both** (they go off by themselves and come back: 3, wild), **Like a Coin** (a hoop goes round and round on its edge over somebody, lower and lower, quicker and quicker, and it's flat: 5, each gap shorter than the last). Big: **Joined Up.** The camera goes up, and up, until you're looking straight down: the hill, the sea at one edge of it, the pattern cut into the grass a hundred meters across, and her, very small, on the edge of it coming round, with the last gap getting shorter. It joins. The light comes up through the cut lines (paint this once: it's its own picture). Everything inside it lifts, grass and stones and you; the arms of it go one after another round the outside, 4 hits, then the middle, 1 on everyone. Back down on the hill the cut grass comes down like snow.

**The Sun Dogs** (`sundogs`). Three pale gold hounds, long and thin, running out of the sun. While they're here there are two more suns in the sky, one each side.
- *Rule:* only one of them's real, and it's the one with a shadow. You choose which to hit (three places; it's shown): the others are only light. When the real one's hit they all run through each other and stop again. In their attacks too: only the one with the shadow hurts, and the other two go through you warm.
- **Pack** (three come, one matters: 1, at any of three times), **Round You** (2, wild), **Look at the Sun** (they sit down and look at you, all three, and it gets brighter: anybody who doesn't block's blind for a turn). Big: **Three Suns.** They run off, into it. The ring round the sun comes up, and one hound leaves each of the three suns and comes down the light with the sky behind it, at a full run, bodies stretched, all four feet off the ground: 3 hits, one from each. The suns slide together and there's one, and it's too big, and out of it comes one hound the size of the hill: 2 heavy, the paws and then all of it, straight through the three of you and away over the sea. One sun. An ordinary dog, some way off, looks round once and goes.

**Your Own Shadows** (`shades`, elite). Yours. Whoever's on the stage, flat black with a thin gold edge, and they're a bit longer than they should be.
- *Rule:* they do what you did last turn. Each of the party has one, on one health bar. You hit with a sword, it hits you with a sword, in your own rhythm, backward if you've done it twice. You heal, it heals. You brace, it braces, and you've lost nothing. So think about what you do. (Take the number of hits and the gaps from the move you used, `MOVES[id].blows`, and share one set of shadow poses for each fighter: paint the fighter's own sprite black with an edge and it's right by itself.)
- **What You Did**, for each of you, **By the Feet** (it doesn't let go of your heels, and pulls: 2), **Evening** (the light goes low and they get long, right across the picture: 3, wild, the row).
- **Finisher at 30%, NOON.** The sun climbs, you can see it go. The shadows get shorter, and shorter, and they're under your feet, and there aren't any. White light, no shadows, nobody else on the hill. It's very quiet. Then they stand up. They're taller than the hill, joined to your feet, black with the gold edge burning, and they've got what you've got in their hands. One hit from each, with your own weapon, your own way. Then all three lift them together: 2, on everyone. The sun goes over. They get down again and lie on the grass and do what you do.

**The Ringer** (`ringer`, elite). A gray man with a long wooden beam on a rope over his shoulder, the kind you ring a temple bell with. There's no bell.
- *Rule:* he hits the empty air, and for as long as it sounds there's one there, the size of a house. It's only there while it's ringing. The hits are the beats going out of it, and they slow down: 0.45, 0.65, 0.9, and quieter each time, so the last one's easy to forget. While it's ringing you can hit it: break the note (one hard hit) and he's lost his turn.
- **One** (3 beats), **Under It** (it's there over somebody, and it's dark in there: 2), **The Beam** (he just hits you with it: 1 heavy, two waits), **Two of Them** (one high and one low, each with its own beat: 4, wild).
- **Finisher at 30%, THE SKY.** He goes up the hill, sets his feet, and swings at nothing, three times, further back each time, getting the weight of it. He hits the sky. It rings. It's metal, it always has been: long bands of light run down it, there's writing cast into it higher up, and its lip's the horizon, and we're all inside. The whole picture shakes in bands from the top to the bottom with every beat, the sea jumps, the grass lies down: five, slowing down. You've started to relax. The sixth: 1 on everyone. He's put the beam back on his shoulder. A lark starts up again, a bit flat.

**The Old Duskwing** (`olddusk`, elite). The wyvern from the first act, grown old. White along its back, holes in its wings, one horn. (`js/wyvern.js` is the young one: it has to be the same animal.)
- *Rule:* it keeps the sun behind it and you never see it. You see its shadow on the grass, and the hit's when the shadow gets to you. Break it and it has to land: you can see it for a turn, and it's half again as much.
- **Over** (1), **Over and Back** (2, the second quicker), **What It Used To Do** (its old volley, in its old rhythm, one beat slower than you remember: 5), **Wings** (it stands in the air in front of the sun and beats, and the grass goes flat: 3, wild).
- **Finisher at 30%, LOW SUN.** You see it, at last. It's coming in low out of the sun with the light coming through its wings, every vein, every hole, and it's as wide as the picture. You're all standing in its shadow, with spots of light from the holes going over you. Claws, claws, tail: 3, from different sides, as it comes over, and turns, and comes over. Then it goes up the light till it's a speck, folds, and comes down: 2, the wind and then it. It's standing in front of you. It looks at Ash for a while. It knows him. It goes back up.

**The Thunderhead** (`thunderhead`, elite). Calm, barefoot, hands behind their back, and behind them a mountain of dawn cloud that does what they'd like. They never look at it.
- *Rule:* everything it does rains some of it away: four sizes. Big, it hits hard and slow. Small, quick and light. Rained out, they're standing on a hill by themselves with their hands behind their back: half again as much, until it's gathered again. Outlast it.
- **Fist** (1 heavy), **Stairs** (they walk up it, step by step, and the last step's you: 2), **Wall** (it leans on the row: 3), **Rain** (5 light, and it's smaller afterward).
- **Finisher at 30%, WEATHER.** They take one hand from behind their back, for the first time, and turn it palm up. Cloud comes in from the whole horizon, over the sea, over the hill, fast, and piles up behind them, gold on one side and dark blue on the other, right up out of the picture. It's made a fist the size of a hill. They look at their hand, and close it. First the wind, 1. Then rain, 3, sideways, wild. Then it's coming, slow the way weather's slow, and you can see the light on the knuckles, and it's a long time getting here: 1, on everyone. It opens. There's a palm, and you're all lying in it, and it's only mist, and the sun comes through. They put their hand back.

**The Stranger** (`strangerlast`, the last boss): plan 81 section 6 with plan 83 section 10. Four parts. Claude's own.

