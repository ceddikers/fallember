# 79 · The visual pass (2026-12-24)

After watching area 4's ultimates, the user: "okay so i love the ultis, i wish the visuals were better and more smooth, the short way up is such an
interesting attack, i love it. can we make it and the others more dramatic and just even more interesting and fun? as for everything at once, i feel as
though the part where shes throwing the fighters back down onto the stage, its like... hmm.. disjointed? like they arent smoothly moving back to the
stage and are instead like teleporting and getting hit". Then: "before we build area 5 i want a full visual improvement for all the moves even something
slight that'd give it more life".

**Order:** 1. the six ultimates. 2. every other move in the game (1,147 of the enemies', 116 of the party's). 3. only then area 5.

## 1. What was wrong, measured

- **People snapped.** `node tools/jumpcheck.js` lists every frame where a fighter's speed changes all at once. In Everything at Once, Simon went 212 px
  sideways in one picture and Sophie 97. The hop out of a passing enemy's way (js/giveway.js) was still pulling at them while they were in the air.
- **They stopped in the air,** for about 0.2 s, each time somebody else landed (the freeze on a hit froze everyone), then dropped nearly straight down.
- **The hop itself** starts at 17 px in its first picture, in a standing pose. That is in nearly every fight in the game.
- **The camera sits still.** In four of the six it's one wide shot from start to end.
- **The scenery watches.** Lamps, tables, boats and the sky are there, but little of them moves with the blows.
- **The last hit is lost in white.** The biggest picture of the move can't be seen.

## 2. Rules for the ultimates

1. **One picture nobody forgets.** Each ultimate has a single huge moment that belongs to that boss and nobody else. Everything before it builds to it, and the
   screen isn't white when it comes.
2. **The camera is part of it.** It goes with them: along, up, round, close in the quiet beats, wide at least half a second before each press. Never a cut. The party and
   whoever is hit are in the picture from the wind-up until it lands.
3. **The place joins in.** What the place is made of moves with every blow, more each time.
4. **Things in front.** Something passes between us and the fight now and then (a post, a mast, a table's edge, grass), quick and dark, never over a fighter who is about to be hit.
5. **Nobody snaps.** Anyone who is thrown, lifted, carried or knocked is seen going the whole way, turns over in the air the way they were thrown, lands, and only then
   reacts. `jumpcheck` lists nobody in the party.
6. **No dead time.** A wait before a press is full of movement that is going somewhere. (No freezes to catch the player out, though.)
7. **It ends.** The place comes back by itself, bit by bit, with one small moment of character.
8. **The hits stay as they are:** how many, for whom, how hard. Timings may move a little if the picture needs it (0.45 s at least between two fighters), and the press always
   lands on the picture's contact.

## 3. The six

| Ultimate | The picture nobody forgets |
|---|---|
| **The Short Way Up** (Climber) | Their whole best run catches up with them. All the places flash by behind one last sprint, and every one of them that ran this road lands the cut together |
| **Everything at Once** (Juggler) | She catches you out of the ring by the wrist, swings you round once and lets go, and you come down turning over and land on your feet, or don't |
| **I'll Walk You In** (Pilot) | Every lantern she's lit joins up into a ship made of light, sailing in from the horizon with her at the front of it |
| **Dinner Is Served** (Host) | The guests come. Every empty chair fills with somebody made of candlelight, and when it's over they're gone |
| **Bring Them In** (Harbour Master) | The giant stands up. The whole harbour goes up with its hand, boats, pier and all, and comes down |
| **The Sky, Again** (Tailor) | The world is cut into pieces, and each piece drifts with somebody on it until it's sewn back |

**All six built 2026-12-24.** Hits, targets and damage as before. What moved: the Pilot's last wait is 3.25 to 4.1 s; the Host's first hit comes at 4.75 s (was 3.35); the Harbour
Master's last gap is 4.75 to 5.1 s, for the giant (was 1.35 to 2); the Tailor's first stitch comes 0.4 s later. The endings run 2.9 to 4.7 s after the last hit.

- **The giant's hand is always the armored one** (js/foes/hands.js, `gntDraw`; in Bring Them In `hbgMail`, js/foes/harbourmaster2.js). Its body is stone and moss. Tess gives that hand its finger back,
  so a stone hand can't be used anywhere.
- **When all of it is blocked,** the party counter's close-up lies over the start of the biggest moment for about half a second (the gong wave, the ship arriving, the hand landing, the shears jamming).
  That is shared by every enemy, so it was left alone.
- **Speed, on a real graphics card (RTX 3070)**: 86 to 99 pictures a second in all six. The first time a browser ever plays one of these there are two to four stops of 0.1 to 0.4 s
  while it builds its drawing programs; it keeps them, and the second time they are gone. Numbers taken while something else is using the computer are no good for comparing.

## 4. Everything else (after the six)

Built 2026-12-24:

- **The hop, done properly**: a crouch, a jump, a landing (js/giveway.js), and it starts from where they really are.
- **Nobody in the party snaps any more** (js/nosnap.js). 229 of the enemies' 1,151 moves moved somebody a long way in one picture: the place a fighter stands in passes
  from one thing to the next (their reaction, the hop, a rope, a chair) and the places didn't match. Now what is left of the difference dies away over a blink,
  with a hop if it is far. One rule, in View.draw, so it covers whatever comes later. `?snap=old` shows it as it was.
- **The place answers every blow** (js/stir.js): bits of that very floor hop up and go the way the blow went; feet kick some up running, stopping and landing; ash,
  petals and snow in the air are pushed along and drift back; the near grass bends away. For every move, the party's and the enemies'. `?stir=old` shows it as it was.
- **The 12 fighters still drawn 30 times a second** are drawn 60: Outrider and horse, Magistrate, Dealer, Black Sun, cloud eel, Duskwing, crawler, slamp, swarm, quickscale, roof.
- **Measured over every move** (`node tools/movecheck.js OUT --nopics`, the `m` of each move in moves.json: jumps, longest stand-still before a hit, camera, shake).
  The camera and the shake were already there in nearly all of them.

- **A held pose breathes** (js/breath.js). In 171 moves the attacker stood like a cut-out for half a second to four seconds while everything round them moved.
  Above the waist the body now sinks a pixel (two for the big ones) and comes back, quicker when their blow is near. `?breath=old` shows it as it was.
- **The others feel a blow** (js/stir.js): its wind gets to them a moment later, blows back hair, capes and Ash's scarf, and they duck behind it.
- **Moves that landed with nothing** (js/foeboost-more.js). All the enemies' moves were photographed at the moment they land. In the Stranger's second fight In, and Out,
  Sleep and the two wrong songs left only a red fighter: they have a doorway of light, a fire put out and a stave of music now. (His old moves, `sg...`, got shapes too, but nobody meets those:
  they belong to the version shelved on 2026-12-10, KITS.strangerOld.) So do the Tusker's Trample, Uproot, Dirt and
  Rampage, the Duskwing's Mist Dive, Gale and both feather moves (feathers stuck in you now), the Black Sun's Devour (each fighter's own fire), The Sea Goes Out and the Cantor's Carry.
- **Seen, one by one**: 557 enemy moves without a listed shape, photographed as they land. All but about twenty already had an effect of their own; those twenty have one now.
- **The film page missed some shapes** (Lord Haru's, the Tailor's): a few enemy files finish setting up only when the page has loaded, and films started before that. The game was right all along;
  tools/film.html waits now.
- **Cost**: the twelve at 60 pictures a second are as fast as before within what can be measured (js/foes, 90 pictures each, old against new).
  Slow single pictures of 200 ms and more show up only in the test browser without a graphics card, not in a real one (worst 37 ms there).
- The test pages (`tools/playroad.html` and the rest) keep their own lists of scripts: all of this is in them too.
