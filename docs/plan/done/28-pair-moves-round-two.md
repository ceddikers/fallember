# 28 · Pair moves, round two: the six pairs without the hero (2026-12-08, third draft)

You said first: "start the talks and have some of the same level of cinematic for pair skill for the other members
too". Then: "go through a 'WOW moment' for each, starting from 0 for all of them". Then, about the second draft (the
giant ice copy, the writing arrow, the whale, the turned arrows, the held snow, the giant bow): "these new ideas are
much worse honestly, i want something that involves a lot of action like what we had, less funny more cool and
awesome".

So this draft starts over again, at the level of Firestorm, Crossfire, Sunfall and Dawnbreak: both fighters moving and
hitting the whole time, their two elements meeting, one huge WOW moment, and a finish that lands hard. No jokes in the
scenes. Camera moves only where they make the action bigger.

Nothing here is built yet. Each one gets built, filmed frame by frame and shown to you before the next.

---

## What all six share

Everything from plan 26 still holds: the pop, the two-colour slab wipe and the glass shatter, the pose and two lines,
each fighter's moment, the all-out attack together, the finish card, the way back. On top of that:

- **20 to 25 seconds**, always moving: hits every half second or faster, with fewer, bigger hits around the WOW.
- **The same presses in every pair move.** One key at a time from Q W E R A S D F, never the same twice in a row. No
  holds. Keys at least 0.25 s apart. Her keys show over her, his over him. **The keys are the same every time you use
  the move** (built v0.70.9).
- **Stretches you just watch** between key runs, each as good as the key before it.
- **It works on one enemy.** Every path that goes from enemy to enemy wraps round to the same one. Every move is
  filmed on the Sparring Golem as well as a pack.
- **Effects at Sable's level.** Fire is one body (skBlaze). Every hit gets its own trail, impact and sparks. The light
  engine lights every scene.
- **Black flash impact frames** only on the WOW and the last hit.
- **Whole-body motion.** Every cut is a full swing in the plane toward the enemy, every landing has weight, nothing
  pops between poses.

**Pair colours** (the slabs, the title letters, the finish card):

| Pair | First colour | Second colour |
|---|---|---|
| Mage + duelist | frost blue | violet |
| Mage + archer | storm white | green |
| Mage + healer | deep water blue | gold |
| Duelist + archer | violet | green |
| Duelist + healer | violet | bell gold |
| Archer + healer | green | lantern amber |

---

## 1. Rime Spiral (mage + duelist)

**The idea:** she raises a spiral ramp of ice that winds up into the sky round the enemies. He skates it at full speed,
lap after lap, cutting every enemy on every lap, higher each time.

**WOW: the spiral.** A corkscrew of ice as tall as the screen, wound round the enemies, her wind holding them up in the
middle. He races up it, so fast he's a violet streak, and each lap leaves a ring of cuts. At the top he jumps off into
the sky and the whole spiral shatters under him.

**Area: a frozen sea at night**, cracked ice plates, snow blowing sideways, the aurora overhead.

**Lines:** MAGE: "Ready?" DUELIST: "Build it."
**Pose:** she slams her book open and frost explodes out across the ice. He drops into a low skating stance, rapier back.
**Title:** RIME (frost blue) SPIRAL (violet).

| Time | Beat | Presses | What you see |
|---|---|---|---|
| 0 to 4.1 | The pop, the wipe, the pose | | |
| 4.5 to 6.6 | **Freeze** | 3, hers | Each key: a wave of frost blasts out from her across the field and freezes an enemy's feet into the ice, with a burst of ice spikes round it. |
| 6.8 to 9.4 | **Open up** | 5, his | He skates in. Each key: a full cut through a frozen enemy and out the other side, a long violet trail on the ice behind him. A Mark on each. The ice round their feet cracks. |
| 9.8 | **The ramp** | 1, hers | She thrusts both hands up. The ice under the enemies bursts up into a ramp that winds round them, up and up. Her wind lifts the enemies off the ground into the middle. |
| 10.2 to 13.8 | **WOW: up the spiral** | 4, his, one per lap | The camera pulls back to see the whole spiral against the aurora. He hits the ramp at full speed and goes up it, lap after lap, a violet streak. Every lap he cuts across the middle through every enemy: a ring of violet cuts at that height, hanging. Each key is a lap. Between keys, ice spray off his skates, and the spiral ringing as he passes. |
| 14.2 | **The jump** | | At the top he leaps straight up off the end of the ramp and spins, high over everything. Black flash. |
| 14.5 | **Shatter** | 1, hers | She closes her book hard. The whole spiral shatters at once into thousands of shards, all hanging in the air. |
| 14.8 to 17.2 | **Down through it** | 5, his | He comes down through the shards in blinks: each key, he blinks from one big shard to the next, cutting an enemy each time. The hits you watch come between keys, the shards spinning as he passes. |
| 17.6 | **Together** | 1, hers, then 1, his | Her key: every shard turns and points at the enemies. His key: he lands in the middle, drives his rapier into the ice, and every shard comes down at once. Every Mark goes off. Black flash. |
| 18.0 to 19.4 | **After** | | Ice dust settles. He stands up out of the crouch and flicks frost off his blade. She lowers her book. |
| 21 | Finish card | | |

**Also does:** every enemy hit is Frozen for a turn (it can't dodge), and every Mark is spent.

**With one enemy:** the spiral winds round the one enemy and every lap cuts through it.

**Poses to draw:** mage: the book slam, both hands thrust up, closing the book hard. Duelist: low skating stance,
skating hard up a slope (a lean into the curve), the spinning jump (more frames than his axel), the blink cut, landing
with the rapier driven into the ice.

**Effects:**
- `rsFrost`: the frost wave across the field, with spikes bursting up round each enemy.
- `rsTrail`: his violet trail on the ice and on the ramp, fading from the tail.
- `rsRamp`: the spiral of ice, drawn in rings with a lit top edge, frost smoke falling off it, built up from the bottom.
- `rsLift`: her wind round the enemies in the middle, snow turning in it.
- `rsRing`: each lap's ring of violet cuts, hanging.
- `rsShards`: the shattered spiral, thousands of shards hanging, then turning and falling.
- `rsBlink`: his blink between shards, violet with frost motes.
- Light: cold blue from the ice, green and violet from the aurora, violet from each cut.

---

## 2. Thunderline (mage + archer)

**The idea:** every arrow the archer lands is a lightning rod. The mage's storm finds them.

**WOW: the bolt down the arrow.** The archer shoots one arrow straight up into the storm. A bolt of lightning as wide as
a tree comes down the arrow's path, hits the ground in the middle of the enemies, and jumps from arrow to arrow
through every one of them in a web of lightning.

**Area: a ridge in a storm**, black clouds low and rolling, rain sideways, the grass flattened, lightning in the
distance.

**Lines:** ARCHER: "Mark them." MAGE: "Light them."
**Pose:** the mage raises her book over her head and the clouds above it start to turn. The archer draws, rain
running off her bow.
**Title:** THUNDER (storm white) LINE (green).

| Time | Beat | Presses | What you see |
|---|---|---|---|
| 0 to 4.1 | The pop, the wipe, the pose | | |
| 4.5 to 7.0 | **Rods** | 5, the archer's | Fast shots, one per key, into the enemies. Each arrow stays in, and a spark crawls up and down it. With one enemy, five arrows in it. |
| 7.4 to 9.6 | **First strikes** | 4, the mage's | Each key: a bolt cracks down out of the clouds onto one of the arrows and through the enemy, the arrow glowing white after. The rain lights up for a frame with each one. |
| 10.0 | **Up** | 1, the archer's | She leans back and shoots straight up into the clouds. |
| 10.2 to 10.8 | **The storm gathers** | | The clouds pull together over the arrow's path and glow from inside. Every arrow in the enemies hums. The grass stands up. |
| 11.0 | **WOW: the bolt** | 1, the mage's | A bolt as wide as a tree comes straight down the arrow's path into the middle of the enemies. The screen goes white, then black flash. It jumps from arrow to arrow through every enemy, a web of lightning across the field, holding for a whole second, crackling. |
| 12.2 to 15.0 | **In the storm** | 5, taking turns | Archer key: she runs and shoots, a new arrow into an enemy, and lightning jumps to it at once from the web. Mage key: she pulls a bolt sideways out of the web and whips it through the enemies. The hits you watch are the web snapping between arrows. |
| 15.4 | **Charge** | 1, the archer's | She nocks her last arrow and holds it up. The web pulls into her arrowhead and it blazes white. |
| 15.8 | **Together** | 1, the mage's | She lets go. The arrow goes through every enemy as a straight line of lightning, the mage's last bolt coming down on the line behind it. Every arrow in them bursts. Black flash. |
| 16.2 to 18.0 | **After** | | Smoke off the enemies. The rain goes on. Small sparks crawl over the grass and die. The mage lowers her book, the archer's bowstring still humming. |
| 21 | Finish card | | |

**Also does:** every enemy hit is Shocked (its next move is slower).

**With one enemy:** all the arrows go into it and the web is drawn as arcs round it.

**Poses to draw:** mage: book over her head, pulling a bolt sideways (two frames), lowering the book. Archer: running
and shooting, leaning back to shoot straight up, holding the last arrow up.

**Effects:**
- `tlRod`: an arrow in an enemy with sparks crawling on it, white once struck.
- `tlBolt`: a lightning bolt, jagged, with branches, white with a pale blue edge, drawn fresh each frame.
- `tlGreat`: the great bolt down the arrow's path, as wide as a tree, with a burst where it lands.
- `tlWeb`: lightning from arrow to arrow, jumping and redrawn each frame.
- `tlRain`: sideways rain that lights white for a frame with each strike.
- `tlCloud`: clouds turning over the field, glowing from inside.
- Light: dark storm, every strike lighting the whole field for a frame.

**The talk:** her third talk with the mage is about names (the arrow that hits the word). For this move its last lines
would change to her arrows and the mage's storm. I'll write them to match when it's built.

---

## 3. Tide Hymn (mage + healer)

**The idea:** the mage's water and the healer's song together. The water fights, the song lights it.

**WOW: the cathedral of water.** On the healer's long note, columns of water burst up in a ring round the whole field,
as tall as the sky, with arches of water between them, and the healer's light pours through them like stained glass.
Then every column comes crashing in on the enemies.

**Area: a sunken temple at night**, broken pillars standing in shallow black water, moonlight from above.

**Lines:** HEALER: "Sing with me." MAGE: "Loud as you want."
**Pose:** back to back in the water. The healer raises her lantern and the water round them lights gold. The mage opens
her book and the water rises round her ankles in rings.
**Title:** TIDE (water blue) HYMN (gold).

| Time | Beat | Presses | What you see |
|---|---|---|---|
| 0 to 4.1 | The pop, the wipe, the pose | | |
| 4.5 to 7.3 | **Lashes** | 6, taking turns | Mage key: a whip of water lashes up out of the shallows and cracks across an enemy. Healer key: a note, and the next lash glows gold and rings. The lashes come faster as they go. |
| 7.7 | **The rise** | 1, the mage's | The water drains away from round the enemies and piles up round the edge of the field. |
| 8.0 | **The note** | 1, the healer's | She sings one long note. |
| 8.2 to 11.4 | **WOW: the cathedral** | | Columns of water burst up all round the field, one after another, as tall as the sky, arches of water joining them at the top. Her light pours through the water like stained glass, gold and blue, throwing coloured light over everything. The enemies are lifted up in the middle on a column of their own. Low camera looking up. Black flash as the last column rises. |
| 11.8 to 14.4 | **Inside** | 4, taking turns | Mage key: a column bends and slams down through the middle like a fist. Healer key: a note rings through the water and every column flashes gold, a hit on every enemy. Between keys the water roars round them. |
| 14.8 | **Break** | 1, the mage's | Every arch cracks. |
| 15.1 | **Together** | 1, the healer's | Her last note. Every column falls in at once, and the whole cathedral crashes down onto the enemies in one wave, lit gold from inside. Black flash. |
| 15.5 to 17.4 | **The wash** | | The water floods out across the field, and where it reaches the party it's light, not water: it heals. It settles back into shallows, gold fading out of it. |
| 17.8 to 19.0 | **After** | | Drops falling from the broken pillars. The healer lowers her lantern, the mage closes her book. |
| 21 | Finish card | | |

**Also does:** heals the whole party and clears one harmful effect from each.

**With one enemy:** the columns ring the one enemy and every lash and fist hits it.

**Poses to draw:** mage: whip-casting (an arm swung like a lash, three frames), both arms pulling water up, the fist
pose. Healer: lantern up singing, the long note (head back), the last note.

**Effects:**
- `thLash`: a whip of water with spray and a crack of foam where it hits.
- `thColumn`: a column of water, its surface moving, foam at the base, rising.
- `thArch`: arches of water between columns.
- `thGlass`: her light through the water, coloured patches moving over the floor and fighters like stained glass.
- `thFist`: a column bending and slamming down.
- `thCrash`: the cathedral falling, a wall of water lit from inside.
- `thWash`: the heal: water turning to light as it reaches the party.
- Light: moonlight from above, gold from her, blue from the water.

---

## 4. Arrowstep (duelist + archer)

**The idea:** every arrow she shoots, he can step to. Wherever her arrow is, he's there a blink later, blade first.

**WOW: one blink per arrow, all at once.** She fires a fan of a dozen arrows. He blinks to every arrowhead in mid-flight,
one after another so fast that a dozen of him hang in the air at once, each on its own arrow, blade drawn. Then all
twelve cut at the same moment.

**Area: a canyon at sunset**, red rock walls, a river far below, wind howling down it.

**Lines:** ARCHER: "Keep up." DUELIST: "Lead the way."
**Pose:** she nocks three arrows at once. He touches his mask and lowers his blade.
**Title:** ARROW (violet) STEP (green).

| Time | Beat | Presses | What you see |
|---|---|---|---|
| 0 to 4.1 | The pop, the wipe, the pose | | |
| 4.5 to 7.5 | **Step** | 6, taking turns | Archer key: an arrow flies at an enemy. Duelist key: he blinks to the arrow's head just before it lands and cuts through the enemy with it, arrow and blade hitting together. A Mark on each. Each one is faster than the last. |
| 7.9 to 9.9 | **Off the walls** | 4, hers | She shoots at the canyon walls. Each key: he blinks to the arrow in the rock, kicks off the wall, and comes down through an enemy. The camera follows him wall to wall. |
| 10.3 | **The fan** | 1, hers | She nocks a dozen arrows at once and fires them in a fan across the whole field. |
| 10.5 to 12.4 | **WOW: a dozen of him** | 1, his | Slow motion. He blinks onto the first arrow, then the next, then the next, faster and faster, leaving himself behind on each, until there's a duelist standing on every arrow in the fan, a dozen of him hanging over the field, blades drawn, cloaks flying. His key: all twelve cut at once. Black flash. |
| 12.8 to 15.2 | **All of him** | 5, taking turns | Back to speed. Archer key: she shoots, and the nearest of him blinks to that arrow and cuts. Duelist key: three of him cut through one enemy from three sides. The copies vanish one by one as they're used. The hits you watch come between keys. |
| 15.6 | **The spin** | 1, his | The last of him jumps high over the enemies and spins, blade out, a wheel of violet. |
| 16.0 | **Together** | 1, hers | She shoots straight through the middle of his spin. His blades wrap round the arrow, and the two go through every enemy as one drill of violet and green. Every Mark goes off. Black flash. |
| 16.4 to 18.2 | **After** | | He lands beside her, back to back. She has another arrow nocked. He flicks his blade clean. |
| 21 | Finish card | | |

**Also does:** spends every Mark on the field; every hit that spends one is a crit.

**With one enemy:** every arrow is shot at it, and the dozen copies ring it.

**Poses to draw:** archer: nocking three, the twelve-arrow fan (both arms wide), running shot. Duelist: the blink-in cut
(blade first), the wall kick, standing on an arrow (crouched, blade drawn), the spinning wheel, back to back.

**Effects:**
- `asArrow`: her arrows with green streaks.
- `asBlink`: his blink, a violet tear from where he was to the arrowhead.
- `asCopy`: him held on an arrow, a little see-through, flickering.
- `asCut`: a violet cut with green sparks where it meets the arrow.
- `asWall`: the kick off the rock, dust and chips.
- `asDrill`: the spin round the arrow, violet blades round a green core, a corkscrew trail.
- Light: low red sun, violet from each blink.

---

## 5. Great Bell (duelist + healer)

**The idea:** she rings, he skates. Every note she rings, he goes faster, until her last note brings a bell of light
down out of the sky.

**WOW: the bell comes down.** A bell of gold light as big as a house drops out of the sky over the enemies and slams
down round them, trapping them. He skates circles round it, cutting it ringing. Then he hits it with everything, and
the toll blasts out across the whole field.

**Area: a frozen courtyard at night** inside old abbey walls, a broken bell tower with no bell, snow falling.

**Lines:** HEALER: "Keep time." DUELIST: "Set it."
**Pose:** she rings her hand bell once, and a ring of gold goes out across the ice. He pushes off backwards and spins once.
**Title:** GREAT (violet) BELL (gold).

| Time | Beat | Presses | What you see |
|---|---|---|---|
| 0 to 4.1 | The pop, the wipe, the pose | | |
| 4.5 to 8.1 | **On the beat** | 8, taking turns, faster each pair | Healer key: she rings, and a gold ring of sound goes out across the ice. Duelist key: he skates through an enemy on that ring, a long cut. Each pair is quicker than the last, and he's faster each time. |
| 8.5 | **Up** | 1, the healer's | She raises her bell high. |
| 8.8 to 10.4 | **WOW: the bell** | | A bell of gold light, as big as a house, forms high in the empty bell tower, then drops. It slams down over the enemies with a sound that shakes the whole scene, the ice cracking out from it in a star. Black flash. |
| 10.6 to 13.6 | **Round it** | 6, his | He skates round the bell in a tight circle, faster and faster. Each key: a cut across the bell, and it rings, a gold shockwave that hits everything inside. The rings stack up. |
| 14.0 | **The last ring** | 1, the healer's | She rings her hand bell once, loudest. The great bell glows white. |
| 14.4 | **Together** | 1, his | He leaps, spins, and drives his rapier into the bell with everything. The bell tolls, and the toll blasts out in a huge ring of gold across the whole field, shattering the ice, then the bell itself shatters into light. Black flash. |
| 14.8 to 16.6 | **The echo** | | The toll keeps going: three more rings go out, quieter each time, a hit on every enemy each. Gold snow falls. |
| 17.0 to 18.4 | **After** | | He lands and slides to a stop beside her. The courtyard is quiet. She lowers her bell. |
| 21 | Finish card | | |

**Also does:** heals the party a little, and every enemy hit loses its next turn's buffs.

**With one enemy:** the bell comes down over the one enemy.

**Poses to draw:** healer: ringing (three frames), the bell raised high, the loudest ring. Duelist: push off backwards,
the tight circle lean, the cut across the bell, the leap and drive into the bell.

**Effects:**
- `gbRing`: a gold ring of sound across the ice.
- `gbBell`: the great bell of light, with a lit rim and light moving inside it, forming, dropping, glowing white.
- `gbCrack`: the ice cracking out from it in a star.
- `gbToll`: the huge toll ring, gold, shattering the ice as it passes.
- `gbShatter`: the bell breaking into light.
- `gbSnow`: snow, gold after the toll.
- Light: cold night, gold from the bell lighting the whole courtyard.

---

## 6. Night Hunt (archer + healer)

**The idea:** the field goes black. The healer's lantern is the only light, and wherever its light lands, the archer
shoots.

**WOW: the lantern goes up.** The healer throws her light high into the air. For one second it lights the whole field
like day, and the archer is right there in the air over the enemies, bow drawn. Everything slows. She fires a dozen
arrows before the light comes back down.

**Area: a forest at night under the wound**, black trees, the wound's red glow through the branches, mist on the ground.

**Lines:** ARCHER: "Light it." HEALER: "Find them."
**Pose:** the healer lifts her lantern and the light goes out round everything but her. The archer steps back into the
dark and is gone.
**Title:** NIGHT (green) HUNT (amber).

| Time | Beat | Presses | What you see |
|---|---|---|---|
| 0 to 4.1 | The pop, the wipe, the pose | | |
| 4.4 | **Dark** | | Everything goes black except her lantern's pool of light, and the wound's red through the trees. |
| 4.8 to 8.4 | **The hunt** | 6, taking turns | Healer key: she swings her lantern toward an enemy and its light lands on it. Archer key: an arrow comes out of the dark into the lit enemy. You never see the archer, only the arrow's green streak lit for a moment as it crosses the light. Faster each time. |
| 8.8 to 10.6 | **Moving** | 3, the archer's | Arrows from three different places in the dark, each from somewhere new, each lit as it crosses the light. A glimpse of her in the treetops on one. |
| 11.0 | **Up** | 1, the healer's | She throws her light straight up. |
| 11.2 to 13.2 | **WOW: daylight** | 1, the archer's | The light bursts high over the field and lights everything like noon. The archer is in the air right over the enemies, upside down, bow drawn. Everything slows almost to a stop. Her key: she fires a dozen arrows one after another in that one second, turning in the air, each into a different enemy. Black flash on the first. |
| 13.6 | **Down** | | The light comes back down toward the healer. The dark comes back. |
| 14.0 to 15.6 | **The marks** | 2, one each | Every arrow left in the enemies glows amber in the dark. Healer key: she catches the light and every arrow flares. Archer key: she lands behind the healer and nocks. |
| 16.0 | **Together** | 2, one each, close | Healer key: she holds the lantern out. Archer key: she shoots through its light, and the arrow comes out burning amber and goes through every enemy, every arrow in them bursting into light. Black flash. |
| 16.4 to 18.4 | **After** | | The light comes back to the field slowly, the mist glowing. They stand back to back, the lantern held up between them. |
| 21 | Finish card | | |

**Also does:** every enemy hit is Blinded for a turn.

**With one enemy:** the lantern always finds the one enemy, and all twelve arrows go into it.

**Poses to draw:** healer: lantern swing (two frames), the throw up, the catch, holding it out. Archer: in the treetops
(crouched), upside down in the air with the bow drawn, the turning shots (three frames), landing behind the healer.

**Effects:**
- `nhDark`: the dark over everything, with the lantern's pool cut out of it and the wound's red through the trees.
- `nhPool`: the lantern's light on the ground and an enemy, swinging.
- `nhStreak`: an arrow lit only where it crosses the light.
- `nhDay`: the light high over the field, everything lit like noon, long shadows straight down.
- `nhGlow`: arrows in the enemies glowing amber in the dark.
- `nhBurn`: the last arrow, burning amber through the light.
- Light: black, amber from the lantern, red from the wound; then noon for one second.

---

## Build order

One at a time, each filmed and shown before the next:

1. **Arrowstep** (duelist + archer). His blinks and her arrows are already drawn, so the WOW is the new part. **Built v0.71.0** (js/pairstep.js).
2. **Rime Spiral** (mage + duelist). **Built v0.71.1** (js/pairrime.js), new end v0.71.2, remade whole v0.71.3, diamond and dash end v0.71.4.
3. **Night Hunt** (archer + healer). **Built v0.72.0** (js/pairnight.js), **remade v0.74.0**: no more arrow after arrow. The healer
   pours her light into the archer's bow, and the archer fires it as one great beam through the dark.
4. **Thunderline** (mage + archer). **Built v0.73.0** (js/pairthunder.js), **remade v0.74.0**: the archer catches the mage's
   lightning in her bow and carries it: blinks, a pillar, a whip, and a wall of bolts off a line along the ground.
5. **Great Bell** (duelist + healer). **Built v0.75.0** (js/pairbell.js, the Bell Yard): on her rings he skates through them;
   a bell of gold light forms in the empty belfry, drops over them, he cuts it ringing, then drives his blade into its crown.
6. **Tide Hymn** (mage + healer). **Built v0.76.0** (js/pairtide.js, the Sunken Temple): lashes of water while she sings;
   a cathedral of water columns and arches rises round them with stained-glass light, fists of water, then it crashes in.

For each one: its field, the poses above (drawn and checked frame by frame), the scene with its own effects file like
js/pairarcher.js, its line in PAIR_MOVES, the auto-battle taught, one enemy checked, GIFs of the whole scene.

**Things to decide:**
- [ ] The six moves and their WOW moments: the spiral, the bolt down the arrow, the cathedral of water, a dozen of him,
      the bell, daylight.
- [ ] Rime Spiral and Thunderline don't follow their pairs' third talks (the mirrors, the names). Change those talks'
      last lines to match, or keep the talks and change the moves?
- [ ] The build order.
- [ ] Should pair moves without the hero count against plan 27's "one pair move a round" rule the same way?
