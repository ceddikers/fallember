# 28 · Pair moves, round two: the six pairs without the hero (2026-12-08, redone)

You said first: "start the talks and have some of the same level of cinematic for pair skill for the other members
too". Then, about the first draft of this page: "can we make these better and more fun? they dont need to force camera
tricks either if possible, go through a 'WOW moment' for each, starting from 0 for all of them".

So every move below is new. Each one is built around one **WOW moment**: the single picture you'd tell a friend about.
Everything before it builds up to it, and everything after it is the payoff and a small, warm joke. Camera moves are
used only where they help that moment.

The talks are built (v0.70.5, js/bonds.js), and every move still grows out of its pair's third talk, so no talk needs
rewriting. Nothing here is built yet. Each one gets built, filmed frame by frame and shown to you before the next.

---

## What all six share

Everything from plan 26 still holds: the pop, the two-colour slab wipe and the glass shatter, the pose and two lines,
each fighter's moment, the all-out attack together, the finish card, the way back. On top of that:

- **20 to 25 seconds**: a build, the WOW, the payoff, a joke.
- **The same presses in every pair move.** One key at a time from Q W E R A S D F, never the same twice in a row. No
  holds. Keys at least 0.25 s apart. Her keys show over her, his over him.
- **The keys are the same every time you use the move.** They look random, but each move always asks for the same
  keys in the same order, so you can learn it (built v0.70.9: the keys are picked from the move's name).
- **Long stretches you just watch**, each as good as the key before it.
- **It works on one enemy.** Every path that goes from enemy to enemy wraps round to the same one. Every move is
  filmed on the Sparring Golem as well as a pack.
- **Effects at Sable's level.** Fire is one body (skBlaze). Every hit gets its own trail, impact and sparks. The light
  engine lights every scene.
- **Black flash impact frames** only on the WOW and the last hit.
- **The two lines at the pose come from the third talk.**

**Pair colours** (the slabs, the title letters, the finish card):

| Pair | First colour | Second colour |
|---|---|---|
| Mage + duelist | frost blue | mask violet |
| Mage + archer | ink black | her green |
| Mage + healer | water blue | lantern gold |
| Duelist + archer | violet | green |
| Duelist + healer | violet | bell gold |
| Archer + healer | green | lantern amber |

---

## 1. Three's a Show (mage + duelist)

**From the talk:** "You have ice. Make me three." / "Why three?" / "Two isn't a show."

**The idea:** she makes ice copies of him, and they fight with him, copying every move. She gets the third one wrong.
It's huge.

**WOW: the giant.** The third copy rises out of the ice behind the enemies, ten times his size, mask and all. He looks
up at it, then at her. She shrugs. He salutes, and the giant salutes. He lunges, and the giant lunges, its ice blade
sweeping the whole field.

**Area: a frozen lake at night**, snow blowing across it, cliffs of ice round the edge.

**Lines:** DUELIST: "Make me three." MAGE: "Why three?"
**Pose:** she opens her book, frost curling up off the pages. He spins his blade and points it at her: "Go on."
**Title:** THREE'S A (frost blue) SHOW (violet).

| Time | Beat | Presses | What you see |
|---|---|---|---|
| 0 to 4.1 | The pop, the wipe, the pose | | |
| 4.6, 5.4 | **One, two** | 2, hers | Each key: frost shoots across the ice and an ice copy of him grows out of it, feet first, polishing up to the mask. It turns its head and copies his stance. |
| 6.2 to 9.8 | **Three of him** | 6, his | Each key: he cuts through an enemy, and the two copies cut with him a beat apart, from the other sides. Three cuts make a triangle round the enemy, with frost on the copies' cuts and violet on his. Between keys the copies glide, mirroring him. |
| 10.4 | **The third** | 1, hers | She casts too hard. The ice under everything groans. |
| 10.6 to 12.4 | **WOW: the giant** | | A crack opens behind the enemies and a giant ice duelist rises out of the lake, shedding water and snow, until it fills the sky. Low angle. He looks up. Cut to her, hands over her mouth. Cut back: he shrugs, and salutes. The giant salutes too. Black flash. |
| 12.8 to 15.6 | **Big and small** | 4, his | Each key: he does a move and the giant does it too, much bigger. A lunge, and its blade comes down the length of the field. A spin, and its swing throws snow off the cliffs. The two small copies go in with him. The hits you watch come between keys. |
| 16.0 | **The bow** | 1, his | All four bow at once, small, small, him, giant. |
| 16.4 | **Together** | 1, hers | Her last key. The giant's blade sweeps in one flat circle through every enemy at the height of his blade. Black flash. |
| 17.0 to 19.0 | **The mask** | | The giant cracks and falls apart. Its mask drops last, spinning, and lands at his feet face up. Inside it, scratched in the ice, is her doodle of a face with a question mark. He laughs. |
| 21 | Finish card | | |

**Also does:** one small ice copy stays by him until his next turn ends, and copies his next attack at half strength.

**With one enemy:** the copies' cuts all go round the one enemy, and the giant's sweep is aimed at it.

**Poses to draw:** duelist: pointing his blade at her, the salute, looking up, the shrug, the four-way bow, laughing
at the mask. Mage: casting too hard (leaning back, book flaring), hands over her mouth. The giant: the duelist's
sprite drawn in ice (blue-white, lit from inside, snow on its shoulders) at ten times the size, never just scaled up.

**Effects:**
- `tsGrow`: ice growing up from the feet, polishing as it goes.
- `tsCopy`: a copy's cut, frost white, a beat behind his.
- `tsCrack`: the lake splitting open behind the enemies.
- `tsGiant`: the giant rising, water and snow pouring off it, frost breath.
- `tsSweep`: the giant's blade trail, wide, with snow thrown up along it.
- `tsShatter`: the giant breaking into blocks that slide across the ice.
- Light: cold blue from the ice, the giant lit from inside.

---

## 2. In Big Letters (mage + archer)

**From the talk:** "Don't write that down." / "Already did. In big letters." / "What if I write it on them?" /
"Then I hit the word."

**The idea:** the mage's wind steers the archer's arrow, and the arrow writes the monster's name across the sky in her
round handwriting, each loop going through an enemy.

**WOW: the arrow writes.** One arrow, steered by her wind, loops and curls through the air and leaves a burning line of
writing behind it, the whole name in joined-up letters across the field, hitting an enemy on every loop. Then it
dots the i.

**Area: a high meadow in the wind**, long grass rolling in waves, clouds racing.

**Lines:** ARCHER: "Don't write that down." MAGE: "Already did."
**Pose:** the mage licks her finger and holds it up to feel the wind. The archer nocks, eyes on the mage, not the target.
**Title:** IN BIG (ink black) LETTERS (green), written as you watch, in her handwriting.

| Time | Beat | Presses | What you see |
|---|---|---|---|
| 0 to 4.1 | The pop, the wipe, the pose | | |
| 4.6, 5.3, 6.0 | **Pins** | 3, the archer's | Three quick shots, one into each enemy (with one enemy, all three into it). Each pinned arrow has a little green flag of wind tied to it. |
| 6.8 to 7.6 | **The wind** | 2, the mage's | Each key: a gust spirals up round the archer. The grass lies flat in a ring. |
| 8.0 | **The shot** | 1, the archer's | She lets go, straight up. |
| 8.2 to 13.0 | **WOW: the arrow writes** | 4, the mage's | The arrow turns at the top and comes down writing. A glowing line pours out behind it in joined-up letters: the target's name. Each of the mage's keys starts a new letter, and she draws it in the air with her finger at the same time. Each loop goes through an enemy (a hit you watch), and the flags pull the arrow toward them. The camera pulls back so you see the whole word. |
| 13.4 | **The dot** | 1, the archer's | The arrow stops at the end of the word, hangs, turns, and comes straight down for the dot on the i (or a full stop if there's no i) through the target. Black flash. |
| 13.8 to 15.4 | **Underline** | 2, the mage's | Each key: the word is underlined, a sweep of wind along the ground under every enemy. Two lines, as she always does it. |
| 15.8 | **Say it** | 1, the archer's | The archer says the name. It comes up in her own short block letters, small, under the big word. Every letter of the big word bursts at once. Black flash. |
| 16.2 to 18.5 | **After** | | Burning letters drift down over the meadow. The mage has her book open, writing. The archer pulls the book's page toward her, reads it, and pushes it back. |
| 21 | Finish card | | |

**Also does:** every enemy hit is written in the book: the archer's next Study on it costs nothing.

**With one enemy:** every loop goes back through it.

**The word:** the target's name, in capitals for the block letters and joined-up for the sky. A long name is written
faster, so the beat keeps its length.

**Poses to draw:** mage: finger up for the wind, writing in the air (three frames of a loop), writing in the book.
Archer: shooting straight up, the dot shot, saying the name (a rare face for her), reading the page.

**Effects:**
- `blFlag`: a small green wind flag fluttering from a pinned arrow.
- `blGust`: a spiral of wind with grass blades in it.
- `blWrite`: the burning line of handwriting poured out behind the arrow, fading slowly from where it began.
- `blDot`: the dot shot, a bright point with a ring.
- `blUnder`: the underline sweeps, wind along the ground.
- `blSay`: her block letters, small, with a little shake.
- `blBurst`: every letter of the word bursting into embers at once.
- Light: the writing lights the meadow as it goes.

---

## 3. Whale Song (mage + healer)

**From the talk:** "Is the fire... wet?" / "It's moving like water." / "It went round the pot! Twice!"

**The idea:** her song and the mage's water mix, by accident again, into glowing water that moves like something alive.
It grows into a whale.

**WOW: the whale.** A whale made of glowing water bursts up out of the ground behind the enemies, rolls through the night
sky over the whole field, swims round twice (like the soup), and dives straight down through them. Its song and hers
are the same tune.

**Area: a low shore at night**, a dark sea behind, the moon on the water.

**Lines:** MAGE: "Your song, my spell." HEALER: "On three."
**Pose:** back to back. The healer raises her lantern and starts to hum. The mage opens her book. They count:
"One, two..."
**Title:** WHALE (water blue) SONG (gold).

| Time | Beat | Presses | What you see |
|---|---|---|---|
| 0 to 4.1 | The pop, the wipe, the pose | | |
| 4.4 | **Too early** | | They go on "two", not "three". A splash of glowing water goes up between them. They look at each other. |
| 4.8 to 7.8 | **Puddles** | 4, taking turns | Each healer key: a note rings and a pool of glowing water spreads under an enemy. Each mage key: the pool swirls round and round the enemy, faster. A small glowing fish jumps out of each pool and back. |
| 8.2 | **Deeper** | 1, the healer's | All the pools run together under the enemies into one shining pool. The ground shakes. |
| 8.6 to 11.4 | **WOW: the whale** | | A whale of glowing water bursts up out of the pool, hurling the enemies up, so big it fills the sky. It rolls slowly overhead, water streaming off its fins, and sings: one long low note. The healer's note joins it. The mage's mouth falls open. Black flash at the burst. |
| 11.8 to 15.0 | **Round twice** | 2, one each | The whale swims round the field in a big loop (a hit on every enemy it passes), then a second loop. Mage key: it sprays a fountain from its blowhole that freezes into falling shards. Healer key: it sings again and everything shakes. |
| 15.4 | **The dive** | 1, the mage's | It turns at the top of the sky and dives straight down. |
| 15.7 | **Together** | 1, the healer's | It goes down through every enemy and into the ground, and the ground bursts up in a ring of glowing water. Black flash. |
| 16.0 to 17.6 | **Splash** | | The water comes back down over the party as glittering spray, healing everyone. Its tail comes up out of the ground once, waves, and sinks. |
| 18.0 to 19.5 | **After** | | The mage is soaked, wringing out her ponytail. The healer is completely dry. The mage notices. |
| 21 | Finish card | | |

**Also does:** heals the whole party and clears one harmful effect from each.

**With one enemy:** the whale's loops go round the one enemy, and the pools all open under it.

**Poses to draw:** healer: lantern raised, humming, singing (two frames), the dry smile. Mage: counting on her fingers,
mouth open at the whale, casting (book thrown open), wringing her ponytail. The whale: its own sprite, glowing water
with light moving inside it, fins and tail that move in big slow beats, never stiff.

**Effects:**
- `wsPool`: a pool of glowing water spreading on the ground, with ripples.
- `wsFish`: small glowing fish jumping.
- `wsWhale`: the whale, water streaming off it, light rippling through its body, a trail of drops.
- `wsSpout`: its fountain, freezing into shards.
- `wsSong`: rings of sound coming off it, gold and blue.
- `wsRing`: the ring of water bursting up after the dive.
- `wsSpray`: the heal: glittering spray falling on the party.
- Light: blue-gold from the whale, which lights the whole field as it passes over.

---

## 4. Near Miss (duelist + archer)

**From the talk:** "I'll shoot when it's right." / "Shoot at me?" / "Near you." / "...Deal. Mind the mask."

**The idea:** she shoots at him, and he turns every arrow into an enemy with his blade. Each one is a trick shot.

**WOW: the ring of arrows.** She shoots a full volley straight at him, a dozen arrows at once. He spins on one blade,
and in slow motion his rapier turns every arrow in turn, sending them out in a ring into every enemy. The last one
passes so close it takes a thread off his mask. He doesn't blink.

**Area: an empty practice yard on the ice**, straw targets round the edge, evening light.

**Lines:** ARCHER: "I'll shoot when it's right." DUELIST: "Mind the mask."
**Pose:** he takes his stance and taps his left foot. She nocks and aims at him, not the enemies.
**Title:** NEAR (violet) MISS (green).

| Time | Beat | Presses | What you see |
|---|---|---|---|
| 0 to 4.1 | The pop, the wipe, the pose | | |
| 4.6, 5.4, 6.2 | **The first ones** | 3, hers then his, for each shot | Each pair of keys: she shoots at him; he flicks the arrow with the flat of his blade and it goes into an enemy. A spark where steel meets arrow. Each one leaves a Mark. |
| 7.2 to 10.0 | **Harder** | 4, hers | Each key: a harder shot. One behind his back, one he turns twice off the blade before it goes, one he spins through and sends under his own arm, one he kicks off his skate. The hits you watch come between keys. |
| 10.4 | **Left foot** | 1, his | He lands a jump. Left foot on time. She notices; her eyebrow goes up. |
| 10.8 | **The volley** | 1, hers | She nocks a fistful of arrows and shoots them all at him. |
| 11.0 to 13.6 | **WOW: the ring** | | Time slows almost to a stop. The arrows come at him in a fan. He spins on one blade, and his rapier turns them one after another, sending them out all round him in a ring. Close-up: the last arrow passes the edge of his mask and takes a thread with it. He doesn't blink. Back to speed: every arrow hits an enemy at once. Black flash. |
| 14.0 | **The Marks** | 1, his | Every Mark on the field glows. |
| 14.4 | **Together** | 1, hers | Her last shot. He tosses the arrow up off his blade, catches it, and throws it the last stretch himself into the target. Every Mark goes off. Black flash. |
| 15.0 to 18.0 | **After** | | He bows to her. She doesn't clap. She walks over, picks the thread off the ice, and hands it back. "Left foot." He freezes. "...On time." He laughs. |
| 20.5 | Finish card | | |

**Also does:** spends every Mark on the field. Each turned arrow is a crit.

**With one enemy:** every turned arrow goes into it, and the ring closes round it.

**Poses to draw:** duelist: the flat-blade flick, a turn behind the back, the one-blade spin (more frames than his
axel), the arrow toss and throw, the bow, freezing, laughing. Archer: aiming at him, the fistful of arrows, the raised
eyebrow, handing back the thread.

**Effects:**
- `nmFlick`: the spark where his blade turns an arrow, with a short bright scratch.
- `nmTrail`: each turned arrow's trail, green until he touches it, violet after.
- `nmFan`: the volley coming at him in slow motion.
- `nmRing`: the arrows going out round him, each with its trail, like spokes.
- `nmThread`: the thread off his mask, drifting.
- `nmMark`: the Marks glowing and going off.
- Light: low evening light, long shadows across the ice.

---

## 5. Held Note (duelist + healer)

**From the talk:** "Skate while I sing. I want to see it." / "Mask on or off?" / "I can't tell the difference."

**The idea:** when she holds a note, the falling snow holds still in the air. He skates through it.

**WOW: the frozen snowfall.** She holds one long note, and every snowflake on the pond stops where it is, hanging
in the air and catching the light like a sky full of stars. He skates slowly through it, cutting, and every flake he
touches rings like a tiny bell.

**Area: a frozen pond behind an abbey wall** at dusk, snow falling, a bell tower over the wall.

**Lines:** DUELIST: "Mask on or off?" HEALER: "I can't tell the difference."
**Pose:** she rings her bell once. He laces a boot, stands, pushes off backwards with his arms open.
**Title:** HELD (violet) NOTE (gold).

| Time | Beat | Presses | What you see |
|---|---|---|---|
| 0 to 4.1 | The pop, the wipe, the pose | | |
| 4.6 to 7.6 | **The song** | 6, taking turns | Healer key: a note, and a gold ring of sound goes across the ice. Duelist key: he skates a long curve through an enemy on that note. The snow keeps falling. |
| 8.0 | **The held note** | 1, the healer's | She holds a note. |
| 8.2 to 12.6 | **WOW: the snow stops** | 3, his, spaced out | Every snowflake stops in mid-air. Everything goes quiet except her note. The flakes catch her lantern light and the dusk, a whole sky of still points. He skates through them slowly. Every flake he touches rings and lights gold, so his path through the air is drawn in rung flakes. On each of his keys he cuts through an enemy, and the flakes round it ring at once. |
| 13.0 | **The mask** | | Gliding past her, he takes off his mask and tosses it to her. She catches it without looking, still singing. |
| 13.4 | **The jump** | 1, his | A huge spinning jump through the still snow, flakes ringing all round him. |
| 14.0 | **Let go** | 1, the healer's | She lets the note go. Every rung flake falls at once, hard and fast, onto every enemy, ringing as they hit. Black flash. |
| 14.6 to 17.8 | **After** | | The snow falls normally again. He skates back to her bare-faced. She holds out the mask. He looks at it, then leaves it in her hand. She claps for him (she always does). |
| 20.5 | Finish card | | His cut-in is mask off. |

**Also does:** heals the party a little. He stays unmasked until the fight ends.

**With one enemy:** his path loops round the one enemy, and all the flakes fall on it.

**Poses to draw:** duelist: lacing a boot, pushing off backwards, the slow glide, taking the mask off and tossing it,
the long spin jump, leaving the mask with her. Healer: ringing the bell, holding the note (eyes closed), catching
without looking, holding out the mask, clapping.

**Effects:**
- `hnRing`: a gold ring of sound across the ice.
- `hnSnow`: falling snow with depth, near flakes big and soft. When held, every flake stops and catches the light.
- `hnChime`: a flake ringing: it lights gold with a small ring and a tiny flash.
- `hnPath`: his path drawn in rung flakes, fading slowly.
- `hnFall`: the rung flakes dropping all at once, gold streaks.
- Light: dusk blue, her lantern gold, the rung flakes lighting him as he passes.

**Art to ask you for:** a cut-in of the duelist with his mask off, for the finish card. I'll send a ready prompt when
we get there.

---

## 6. After This (archer + healer)

**From the talk:** "After this, we fight properly." / "Here. Shoot through my lantern." / "It'll light the arrow."

**The idea:** each lantern-lit arrow strings a line of light to an enemy. The lines join into one giant bowstring, and
the two of them draw it together.

**WOW: the giant bow.** A bowstring of light as long as the field, strung between the two of them. They pull it back
together, one on each end, arguing about where to aim, then aim the same way. One enormous arrow of light.

**Area: a hillside at night under the wound**, long grass bending in the wind, the wound red at its edges.

**Lines:** ARCHER: "Still want it shut." HEALER: "After this."
**Pose:** the healer holds her lantern out at arm's length. The archer nocks and lays the arrow through the lantern's
light.
**Title:** AFTER (green) THIS (amber).

| Time | Beat | Presses | What you see |
|---|---|---|---|
| 0 to 4.1 | The pop, the wipe, the pose | | |
| 4.6 to 8.2 | **Lit arrows** | 6, taking turns | Healer key: her lantern flares and lights the archer's arrow. Archer key: she shoots it through the light into an enemy, and a line of lantern light stays strung from the arrow back to the lantern. The lines hum. |
| 8.6 | **Tie off** | 1, the healer's | She swings the lantern round, and all the lines wind together into one string, pulling the enemies in close together. |
| 9.0 | **Grab it** | 1, the archer's | She grabs the other end. The string runs between them across the hill. |
| 9.4 to 12.2 | **WOW: the giant bow** | 2, one each | Wide shot: the two of them small on the hill, a bowstring of light the length of the field between them, bending back. Each key pulls it further. It creaks. The light is so bright the wound's red pulls back. They pull the aim toward the wound (archer) and away (healer), side to side, a short tug. Then they look at each other and aim at the enemies together. |
| 12.6 | **Together** | 2, one each, close | They let go together. One enormous arrow of light leaves the string and goes through every enemy. Black flash. |
| 13.0 to 15.0 | **The wave** | | The string snaps back and sends a wave of light rolling down the hill, laying the grass flat in a bright stripe over every enemy (hits you watch). |
| 15.4 to 18.0 | **After** | | They both fall over backwards in the grass. They lie there. The archer: "Still want it shut." The healer: "After this." They both laugh. |
| 20.5 | Finish card | | |

**Also does:** each enemy hit is Blinded for a turn.

**With one enemy:** every line goes to the one enemy, and the giant arrow goes through it.

**Poses to draw:** healer: holding the lantern out, swinging it round, pulling the string, falling backwards, laughing
(lying down). Archer: shooting through the light, grabbing the string, pulling, falling backwards, laughing. Both: the
tug (leaning, feet dug in).

**Effects:**
- `atLit`: the arrow catching the lantern's light, a warm flare along its shaft.
- `atLine`: a humming line of light from arrow to lantern, wobbling.
- `atString`: the giant string, thick and bright, bending back, small sparks along it.
- `atArrow`: the giant arrow of light, with a long trail that lights the hill.
- `atWave`: the wave rolling down the hill, grass flattening in a bright stripe.
- `atWound`: the red of the wound at the edges, pushed back by the light.
- Light: lantern amber against the wound's red.

---

## Build order

One at a time, each filmed and shown before the next:

1. **Near Miss** (duelist + archer). All its parts are things he already does (spins, jumps, Marks), so it's the
   quickest to get right.
2. **After This** (archer + healer).
3. **Held Note** (duelist + healer). Needs the mask-off cut-in.
4. **In Big Letters** (mage + archer). The joined-up writing path is new work.
5. **Three's a Show** (mage + duelist). The giant needs a big sprite of its own.
6. **Whale Song** (mage + healer). The whale is the biggest new drawing in the list.

For each one: its field, the poses above (drawn and checked frame by frame), the scene with its own effects file like
js/pairarcher.js, its line in PAIR_MOVES, the auto-battle taught, one enemy checked, GIFs of the whole scene.

**Things to decide:**
- [ ] The six WOW moments: the giant ice copy, the arrow that writes, the whale, the ring of turned arrows, the
      frozen snowfall, the giant bow.
- [ ] The build order.
- [ ] Should pair moves without the hero count against plan 27's "one pair move a round" rule the same way?
