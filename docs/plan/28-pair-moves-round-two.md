# 28 · Pair moves, round two: the six pairs without the hero (2026-12-08)

You said: "start the talks and have some of the same level of cinematic for pair skill for the other members too,
create just the idea and plan for the rest of the pairings in terms of animation and scenes of the animation and plans
for vfx etc".

The talks are built (v0.70.5, js/bonds.js). This page is the plan for the six moves. Nothing here is built yet. Each
one gets built, filmed frame by frame and shown to you before the next, the way Sunfall and Dawnbreak were.

The moves come from plan 27 section 6 (names, areas, the pair's running thing). What's new here: each scene is now at
Sunfall's level, with its own camera trick, a beat sheet with times, the poses each fighter needs, and every effect
listed.

---

## What all six share

Everything from plan 26 still holds: the pop, the two-colour slab wipe and the glass shatter, the pose and two lines,
each fighter's moment, the all-out attack together, the finish card, the way back. On top of that, from what you said
about Firestorm, Crossfire, Sunfall and Dawnbreak:

- **20 to 25 seconds**, with room for close-ups, a wide shot, a slow build, then the hit.
- **The same presses in every pair move.** One key at a time from Q W E R A S D F, picked at random, never the same
  twice in a row. No holds. Keys at least 0.25 s apart. Her keys show over her, his over him. (This replaces plan 27's
  line about each fighter keeping their own press style inside pair moves.)
- **Long stretches you just watch.** Like the arrow hops and the fight inside the wave: quick hits that need no press,
  each as good as the key before it.
- **One camera trick of its own per move,** the way Sunfall looks down from above the arrows and Dawnbreak goes inside
  the wave. No two moves share one.
- **It works on one enemy.** Every path, hop and effect that goes from enemy to enemy wraps round to the same one, and
  every move is filmed on the Sparring Golem as well as a pack.
- **Effects at Sable's level.** Fire is one body (skBlaze). Every hit gets its own trail, impact and sparks. The light
  engine lights every scene.
- **Black flash impact frames** only on the one or two biggest hits.
- **Lines call back to the third talk.** The two lines at the pose are from it.

**Pair colours** (the slabs, the title letters, the finish card):

| Pair | First colour | Second colour |
|---|---|---|
| Mage + duelist | frost blue | mask violet |
| Mage + archer | ink black and wind white | her green |
| Mage + healer | water blue | moon silver and her gold |
| Duelist + archer | violet | green and stage gold |
| Duelist + healer | violet | bell gold |
| Archer + healer | green | lantern amber |

---

## 1. Hall of Masks (mage + duelist)

**Their thing:** she wants to know what's under the mask. **The move:** she makes mirrors, he comes out of every one.
**Camera trick: through the looking glass.** The camera goes into a mirror. On the other side everything is flipped
left to right and tinted cold, and there are duelists in every direction.

**Area: the Mirror Hall.** A long hall of ice at night. Tall panes of ice stand in rows like mirrors. Half the roof is
gone and green-violet light ripples through the gap. The floor is black ice that shows everything upside down, a little
blurred. Frost hangs in the air.

**Lines:** MAGE: "So what is under there?" DUELIST: "Watch closely."
**Pose:** she holds her book open and frost runes turn round her. He raises his blade to his mask in a salute.
**Title:** HALL OF (frost blue) MASKS (violet).

| Time | Beat | Presses | What you see |
|---|---|---|---|
| 0 to 4.1 | The pop, the wipe, the pose | | |
| 4.6, 5.6, 6.6 | **Her mirrors** | 3, hers | Each key drops a seed of frost by an enemy. Ice grows out of it in a branching rush, flattens into a tall pane, and polishes from the bottom up. The pane shows the stage behind it, flipped, and a masked duelist standing in it who isn't really there. With one enemy, the three panes stand round it in a triangle |
| 7.6 to 12.4 | **Out of every mirror** | 6, his | Each key: he steps into a pane (it ripples like water), comes out of another one with a cut, and leaves a Mark. Between keys his reflections in all the panes copy him, a beat late. The camera swings round the triangle |
| 12.8 | **Through the glass** | | He steps into the middle pane, and the camera follows him in. The screen ripples outward and flips |
| 13.0 to 16.6 | **Inside the mirror** | 3, hers, spaced out | Flipped, cold blue, the panes repeat into the distance in both directions like two mirrors facing each other. Dozens of duelists in the copies cut at the same time (hits you watch). Her keys hold the mirrors steady: on each one a ring of frost runs round the frame of the world |
| 16.8 | **Cracks** | 1, his | His last cut inside. A crack shoots across the screen itself, then more from that point |
| 17.6 | **Shatter** | 1, hers | Her last key. The screen breaks like a mirror (the transition's glass, but every shard shows the mirror world) and falls away to show the real hall. Every pane breaks at the same moment. Black flash |
| 17.8 to 19.6 | **Shards** | | The shards rain down on every enemy (hits you watch), each catching the light as it turns. He lands in the middle and lifts his mask a little, too little to see |
| 21.5 | Finish card | | |

**Also does:** he is unmasked for his next turn (his crits hit harder).

**Poses to draw:** duelist: step into a pane (lean in, half gone), come out of one (blade first), the salute,
the mask lift at the end. Mage: book raised to cast frost, both hands pushing a pane up, the hold (feet planted,
leaning back).

**Effects:**
- `hmSeed`: a frost seed with ice branching out of it, growing fast then slowing.
- `hmPane`: a pane of ice with a frost edge, a light sweep up its face, and inside it a live flipped copy of the
  stage under a blue wash. One of his reflections stands in each pane.
- `hmRipple`: rings across the pane where he goes in or comes out, with a slight colour split at the edge.
- `hmBlink`: his streak from pane to pane, violet with frost motes, fading from the tail.
- `hmCorridor`: inside the mirror, copies of the scene getting smaller into the distance, both ways.
- `hmCrack`: crack lines that grow across the screen from a point, white with a blue edge.
- `hmShards`: falling shards that show bits of the mirror world, spin, glint on one edge, and break on the ground.
- Light: cold blue from the panes, a white rim on each fighter.

---

## 2. By Name (mage + archer)

**Their thing:** the mage names monsters. The archer won't say the names, until she does. **The move:** the mage
writes a name over each enemy and the archer shoots the word. **Camera trick: the sketch.** Time stops and the screen
turns into a page from the mage's book: ink lines on paper, the archer's shot drawn as a dotted line with the mage's
notes in the margin. Then it plays out for real.

**Area: the mage's page.** A sky of paper with faint ruled lines across it. Hills drawn in ink, shaded with
cross-hatching. Little sketches of monsters in the margins with names under them, some crossed out. The fighters stay
in full colour. The enemies get a thin ink outline.

**Lines:** MAGE: "That one's a Biter." ARCHER: "...Biter. Fine."
**Pose:** the mage writes a big loop in the air with one finger, leaving a line of light. The archer draws her bow.
**Title:** BY (ink and white) NAME (green), written stroke by stroke like handwriting.

| Time | Beat | Presses | What you see |
|---|---|---|---|
| 0 to 4.1 | The pop, the wipe, the pose | | |
| 4.6, 5.5, 6.4 | **The names** | 3, hers | Each key writes a name over an enemy in her round handwriting, stroke by stroke, glowing. A gust spirals up under it and lifts the enemy off the ground, with paper scraps in the wind. With one enemy, she writes three names over it, one above the other, each crossing out the last |
| 7.2 | **The sketch** | | Everything stops. The screen goes to ink on paper. A dotted line runs from the archer's bow to each word. Margin notes appear in the mage's hand ("aim HERE", an arrow, a little drawing of the archer). The archer's eyes move, and only she stays in colour |
| 8.4 | Back to colour | | The page lifts away like a sheet being turned |
| 8.8, 9.6, 10.4 | **Shooting the words** | 3, hers (the archer) | Each arrow hits a word. The word bursts into ink and confetti, and its letters scatter round the enemy and stay there, turning slowly. The enemy drops |
| 11.2 to 13.4 | **The letters gather** | | Watch: every scattered letter flies back to the archer and circles her bow, a ring of letters, faster and faster |
| 13.8 | **The mage's wind** | 1, hers (the mage) | A huge gust from behind the archer bends the grass flat and lifts the paper sky at its corners |
| 14.3 | **The shout** | 1, the archer's | She lets go and shouts the name. It shows in her own short, blocky letters, not handwriting: "BITER." The arrow takes every letter with it, a comet of words |
| 14.4 to 15.6 | **Through all of them** | | The arrow goes through each enemy. The page tears along its line, and the tear shows the real sky behind for a moment. Black flash on the last |
| 16 to 18 | **After** | | Letters drift down like leaves. The mage writes "Biter" on a fresh page, underlines it twice. The archer looks away |
| 20.5 | Finish card | | |

**Also does:** each enemy hit is marked for the archer's Study (her next Study on it is free).

**Poses to draw:** mage: writing in the air (three frames of a loop), the big push of wind with both arms. Archer:
the shout (mouth open, a rare face for her), looking away at the end.

**Effects:**
- `bnWrite`: handwriting drawn stroke by stroke, glowing, with an ink blot where each stroke starts.
- `bnGust`: a spiral of wind with paper scraps and grass.
- `bnSketch`: the whole stage drawn as ink: dark lines on paper colour, cross-hatched shade, the dotted shot path, the
  margin notes. The archer stays in colour.
- `bnInk`: ink splatter, dark with a wet shine, where an arrow hits a word.
- `bnLetters`: single letters that tumble, orbit, and fly together into the arrow's tail.
- `bnShout`: her block letters slammed onto the screen with a shake.
- `bnTear`: the page ripping along the arrow's line, a jagged white edge, the real sky behind.
- Light: warm paper light, the words lighting the enemies under them.

---

## 3. Moon Tide (mage + healer)

**Their thing:** they trade spells for songs, and talk about the other three. **The move:** her song pulls the moon
close, the mage's water keys raise the lake, and the tide goes through everything and comes back over the party as a
heal. **Camera trick: under the water.** The tide rises over the camera itself: the waterline climbs the screen and
the view goes under, with light rippling across everything and shafts of moonlight from above.

(Plan 27 called this Lantern Tide. It's Moon Tide here so that lanterns stay with Lantern Volley.)

**Area: a still lake at night.** Black water so flat it shows every star. Reeds at the edges. A huge low moon. The
two of them stand on the water, rings spreading from their feet.

**Lines:** HEALER: "He didn't eat again." MAGE: "Which he?" HEALER: "All of them."
**Pose:** back to back. The healer raises her lantern, the mage opens her book. Rings spread out from where they stand.
**Title:** MOON (silver) TIDE (water blue).

| Time | Beat | Presses | What you see |
|---|---|---|---|
| 0 to 4.1 | The pop, the wipe, the pose | | |
| 4.6, 5.1, 5.6, 6.1 | **The song** | 4, hers (the healer) | Each note sends a ring of moonlight out across the water. The moon grows a little on every note, and its reflection stretches into a bright path across the lake to the enemies |
| 6.8, 7.5, 8.2, 8.9 | **The lake rises** | 4, hers (the mage) | Each key raises a pillar of water under an enemy, lifting it, with foam at the top and spray that catches the moon. With one enemy, the pillars rise one after another under it, each higher |
| 9.6 | **Going under** | | The whole lake lifts. The waterline climbs up the screen past the camera |
| 9.8 to 13.6 | **Under the water** | 2, one each | Everything is blue and slow. Light ripples over the enemies. Moonlight comes down in shafts. Watch: the current spins the enemies, and the healer's notes come down as bubbles of light that burst on them. On the mage's key, the bubbles freeze into shards. On the healer's, a deep note rolls through and everything shakes |
| 13.8 | **Pulled back** | | The water drains away at once, the camera comes back up, and the lake pulls back from the shore, further and further, showing the lake bed |
| 14.6 | **The tide** | 1, the mage's | A wave rises far out: a real curl with a foam lip, the moon's light running along the inside of it |
| 15.1 | **Together** | 1, the healer's | Her last note. The wave comes in and goes through every enemy. Black flash |
| 15.4 to 17.5 | **Back over the party** | | The wave rolls on past the enemies and breaks over the two of them as glittering spray, silver and green. The lake goes still again. The moon shrinks back. |
| 18 to 19.5 | **After** | | The mage wrings out her ponytail. The healer is completely dry. The mage notices |
| 21 | Finish card | | |

**Also does:** heals the whole party and clears one harmful effect from each.

**Poses to draw:** healer: lantern raised high, singing (two frames), the dry smile at the end. Mage: both hands up
raising water, the wave call (book thrown open), wringing her hair.

**Effects:**
- `mtMoon`: a moon disc with shading and a soft halo that grows on each note.
- `mtPath`: the moon's reflection on the water as broken bright lines that shimmer.
- `mtRing`: rings of moonlight across the water.
- `mtPillar`: a column of water with a foam crown and falling spray.
- `mtLine`: the waterline climbing the screen, with the surface seen from just under it.
- `mtUnder`: the underwater look: a blue wash, moving rippled light, shafts from above, bubbles, the enemies drifting.
- `mtWave`: a curling wave with a foam lip, the moon's light along the curl, spray off the top.
- `mtSpray`: the heal: glittering spray falling on the party.
- Light: moon silver from above, blue from the water under everyone.

---

## 4. No Applause (duelist + archer)

**Their thing:** she is the only one who never claps. He likes her for it. **The move:** his whole show, every cut a
Mark, and from the back row she spends every Mark. At the end she claps, once. **Camera trick: the stage.** The lights
go down and one spotlight follows him. Her shots are seen from behind her in the back row, her bow huge and blurred in
front of the camera.

**Area: an open-air stage** on a cliff at dusk. Rows of empty stone seats rise on every side. One person in them: her,
in the back row. The stage floor is ice. Footlights along the front.

**Lines:** DUELIST: "Well?" ARCHER: "Your left foot."
**Pose:** a red curtain closes over the slab wipe and opens again on the stage. He bows to the empty seats. Far up the
stands, she nocks an arrow and doesn't look impressed.
**Title:** NO (violet) APPLAUSE (green), lit up like a stage sign, letter by letter.

| Time | Beat | Presses | What you see |
|---|---|---|---|
| 0 to 4.4 | The pop, the wipe, the curtain, the pose | | |
| 4.6 | **Lights down** | | Every light goes out but one spotlight on him. Dust in the beam |
| 5.0 to 10.6 | **The show** | 8, his | His whole routine on the ice: glides, spins, an axel, a spin on one blade. Each key is a cut through an enemy, and each cut leaves a Mark: a glowing violet sign over the enemy. The spotlight follows him. Each landing makes one clean sound in the silence. With one enemy, the Marks stack in a ring round it |
| 10.8 | **From the back row** | | The camera cuts to behind her. Her bow and hand fill the near side of the screen, out of focus. The stage is far below, tiny, the Marks glowing over the enemies |
| 11.2, 11.7, 12.2, 12.7 | **Her shots** | 4, hers | Each arrow flies from the back row across the empty seats and hits a Mark. The Mark bursts like a firework in violet and green. Each one is a crit |
| 13.0 to 14.4 | **Watch** | | Her last arrows go on their own (hits you watch), one into every Mark left |
| 14.8 | **The lift** | 1, his | A rising spin that lifts the enemy with him. At the top he holds his last pose in mid-air. Everything slows almost to a stop. The spotlight closes in on him |
| 15.3 | **Through it** | 1, hers | She shoots through the gap under his arm. The arrow goes through the enemy. Black flash |
| 15.5 to 17 | **The bow** | | He lands, slides, and bows deep to the empty seats. Silence |
| 17.4 | **One clap** | | Behind her, she claps once. A huge single sound. A ring goes out from her hands across the whole stage, and every light comes on at once |
| 18 to 19.5 | He looks up, delighted. She is already looking at something else | | |
| 21 | Finish card | | Her cut-in is clapping |

**Also does:** spends every Mark on the field.

**Poses to draw:** duelist: the bow to the seats, the one-blade spin, the held mid-air pose, looking up delighted.
Archer: nocking from a seat (sitting), the clap (two frames), looking away. Her bow up close: a big drawing of her
hand and bow for the shot from behind her.

**Effects:**
- `naCurtain`: a red curtain with deep folds, closing and opening.
- `naSpot`: a spotlight cone with dust turning in it; the rest of the stage in near black.
- `naFoot`: footlights coming on one at a time.
- `naMark`: a violet Mark sign that turns slowly over the enemy.
- `naPop`: a firework burst in violet and green, with falling sparks.
- `naNear`: her bow and hand drawn large and blurred in front of the camera.
- `naClap`: the ring from her hands, the lights slamming on, a flash on every seat.
- Light: one hard white spotlight, then warm stage light everywhere.

---

## 5. Plain Face (duelist + healer)

**Their thing:** she talks to him the same way with the mask on or off. **The move:** she sings, he skates the song,
and his trails on the ice turn into a picture that goes off. The mask comes off for the last bar. **Camera trick: the
crane.** The camera rises slowly from the ice to high overhead, and from up there you see that his trails have been
drawing one big picture all along.

**Area: a frozen pond behind an abbey wall.** Snow falling slowly. A bell tower over the wall. Bare trees. The ice is
smooth and dark, and the snow lies only at its edges.

**Lines:** DUELIST: "Mask on or off?" HEALER: "I can't tell the difference."
**Pose:** she rings her bell once. He laces a boot, stands, and pushes off backwards with his arms open.
**Title:** PLAIN (violet) FACE (gold).

| Time | Beat | Presses | What you see |
|---|---|---|---|
| 0 to 4.1 | The pop, the wipe, the pose | | |
| 4.6, 5.2, 5.8, 6.4 | **She sets the time** | 4, hers | Each note rings the bell. Rings of sound spread across the ice and the falling snow jumps with each one |
| 7.0 to 11.2 | **He skates the song** | 6, his, on her beat | Each key is a cut through an enemy on a long curve. His blades leave glowing lines in the ice, violet. Where his lines cross her rings they turn gold |
| 11.6 to 14.4 | **The crane** | | Watch: the camera rises slowly to look straight down. From up there his lines are one big picture on the ice (her bell, inside a flower). The picture lights up line by line, and each enemy standing on a line is hit as it lights |
| 14.6 | **The mask** | | Back down at the ice. The mask comes off. A close cut-in of his face, bare |
| 15.0 | **The last bar** | 1, hers | Her last note, the loudest. The bell tower answers |
| 15.3 | **The jump** | 1, his | A huge spinning jump on the last note, higher than anything before |
| 15.9 | **The picture goes off** | | He lands. The whole picture on the ice bursts upward as walls of light and ice, gold and violet. Black flash |
| 16.2 to 18 | **After** | | Ice dust comes down like snow. She claps for him (she always does). He is still bare-faced, and doesn't put the mask back on |
| 20.5 | Finish card | | His cut-in is mask off |

**Also does:** heals the party a little. He stays unmasked until the fight ends.

**Poses to draw:** duelist: lacing a boot, pushing off backwards, the long spin jump (more frames than his axel), landing
bare-faced. Healer: ringing the bell (three frames), clapping.

**Effects:**
- `pfBell`: rings of sound across the ice, gold, and the snow jumping.
- `pfGroove`: his blade lines in the ice, glowing violet, gold where they cross her rings.
- `pfPicture`: the whole drawing seen from above, lighting line by line.
- `pfBurst`: walls of light and ice shooting up along every line of the picture.
- `pfSnow`: slow snow with depth, near flakes big and blurred.
- Light: cold pond light, warm gold from the bell rings.

**Art to ask you for:** a cut-in of the duelist with his mask off, for the last bar and the finish card. I'll send a
ready prompt when we get there.

---

## 6. Lantern Volley (archer + healer)

**Their thing:** they argue about the wound more than anyone, and they are best friends. **The move:** she lifts
lanterns, the archer shoots through them, and the biggest lantern goes up in front of the wound and turns into a
lighthouse. **Camera trick: riding the arrow.** The camera rides right behind one arrow through three lanterns in one
long shot, the arrow changing each time it goes through one.

(Plan 27 ended this one with a rain of lit arrows. Sunfall already has the rain, so it ends with the lighthouse.)

**Area: a hillside at night under the wound.** Long grass bending in the wind. The wound is huge in the sky, red at
its edges. Their side of the hill is dark.

**Lines:** ARCHER: "Shut it." HEALER: "Not yet." BOTH: "After this."
**Pose:** back to back. The healer lifts her lantern, the archer nocks. Both look up at the wound.
**Title:** LANTERN (amber) VOLLEY (green).

| Time | Beat | Presses | What you see |
|---|---|---|---|
| 0 to 4.1 | The pop, the wipe, the pose | | |
| 4.6, 5.4, 6.2 | **The lanterns** | 3, hers (the healer) | Each key sends a paper lantern up from her lantern to float over an enemy, a warm pool of light on the ground under it. With one enemy, three lanterns stack over it |
| 7.0 | **The first shot, ridden** | 1, the archer's | The camera goes in right behind the arrow and rides it. Through the first lantern it lights, through the second it splits into three, through the third the three turn white. Then the camera pulls out to see them hit |
| 9.4, 10.0 | **Two more** | 2, the archer's | Normal camera: one through each lantern left, each one lighting and bursting on its enemy |
| 10.8 to 12.6 | **The big lantern** | 2, hers (the healer) | She raises the biggest lantern. It rises slowly into the sky in front of the wound, growing, until the warm light holds the red back. A quiet wide shot of the two of them small on the hill |
| 13.0 | **Together** | 1, the archer's | She shoots straight up into the big lantern |
| 13.3 | | 1, the healer's | The lantern bursts into a lighthouse: beams of light swing out from it |
| 13.5 to 16.0 | **The beams** | | Watch: the beams sweep across the hill and over each enemy (hits you watch), the grass lit in stripes as they pass |
| 16.2 | **All on one** | | Every beam swings onto the target at once. Black flash |
| 16.6 to 18.5 | **After** | | The lighthouse fades to a lantern again and floats away. The wound is just as big. The two of them are still arguing, quietly, walking back |
| 20.5 | Finish card | | |

**Also does:** each enemy hit is Blinded for a turn.

**Poses to draw:** healer: sending a lantern up (two frames), raising the big one with both arms. Archer: shooting
straight up, arguing while walking (both of them, a short loop).

**Effects:**
- `lvLantern`: a paper lantern with ribs, a fire inside (skBlaze, small), a glow pool under it, swaying.
- `lvRide`: the arrow seen from just behind it, the lantern rushing up to fill the screen, then through it.
- `lvLit`: the arrow lit, split, then white: each with its own trail.
- `lvBig`: the big lantern rising and growing against the wound.
- `lvBeams`: lighthouse beams with dust, sweeping, lighting the grass in stripes.
- `lvWound`: the red of the wound on the edges of everything, pushed back by the lantern's light.
- Light: lantern amber against the wound's red.

---

## Build order

One at a time, each filmed and shown before the next:

1. **No Applause** (duelist + archer). Its payoff is the clearest, and its camera trick (the spotlight and the shot
   from behind her) is simple to build, so it's a good first one.
2. **Lantern Volley** (archer + healer).
3. **Hall of Masks** (mage + duelist). The mirror reflections are the hardest effect in the list.
4. **Plain Face** (duelist + healer). Needs the mask-off cut-in.
5. **By Name** (mage + archer).
6. **Moon Tide** (mage + healer).

For each one: its pair field, the sprite poses above (drawn and checked frame by frame), the scene with its own
effects file like js/pairarcher.js, its line in PAIR_MOVES, the auto-battle taught, one enemy checked, GIFs of the
whole scene.

**Things to decide:**
- [ ] The six camera tricks (the looking glass, the sketch, under the water, the stage, the crane, riding the arrow).
- [ ] Moon Tide's new name, and Lantern Volley ending on a lighthouse instead of a rain.
- [ ] The build order.
- [ ] Should pair moves without the hero count against plan 27's "one pair move a round" rule the same way?
