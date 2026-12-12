# 26 · Pair scenes (2026-12-08)

You said: "i want the pair skill to pop and it creates a sort of cutscene (this is for every character) i want the third
character to disappear and then the two of them and the targeted enemies are like ported to a new area and then the two
pair skill users do a sort of pose, and then start a sort of cutscene move. i want it to be a bit longer and drawn out
so it can feel cool as it'll be a once per fight per pair kind of deal. i want each char to get their moment and then
together do an all out attack ... like persona 5 royal pair skills".

## What we take from Persona 5 Royal's Showtimes

- **Rare and free.** A Showtime pops up when it's ready, costs nothing, and can't be spammed. Ours: once per fight for
  each pair, no Focus. It still uses both of their turns.
- **The fight goes somewhere else.** A Showtime cuts away to its own stage, built around the pair. Ours: each pair has an
  area of its own, built around who they are together.
- **The two of them show who they are.** A short bit of back and forth, a pose, then the attack. Ours: two short lines
  that call back to their bond talks, then a pose.
- **A finish card.** A Showtime ends on a big still frame. Ours: both cut-ins on two slanted slabs, the move's name, and
  the damage it did.

What stays ours: the sword-cut slabs with ember edges, the fire lettering, the pixel stage, and the press styles (each
fighter keeps their own).

## How every pair scene runs

| Beat | About | What happens |
|---|---|---|
| The pop | 0 – 1.3 s | The move is picked: a hot line cuts across the screen, the name comes in with both cut-ins |
| The wipe | 1.05 – 1.8 s | Two slabs with ember edges close in on a slant and meet. Behind them, everyone who isn't in the move disappears, the stage becomes the pair's area, and the two of them and the targets stand in their places. The slabs open on the new area |
| The pose | 1.8 – 4.0 s | Close on the two of them. Two short lines, then they hit a pose together. The move's name burns in, each half in one of their fires |
| Her moment / his moment | about 3 s each | The camera is on one of them, then the other. Each does their own part with their own presses |
| Together | about 2 s | Both at once: the all-out attack |
| The finish card | 1.5 s | Both cut-ins on two slanted slabs, the name, the damage |
| The way back | 0.6 s | The slabs close, everything goes back where it was, the slabs open on the fight |

If the enemies all go down before the end, the finish card comes half a second after the last hit.

## Rules

- **Once per fight per pair.** No Focus. It uses both their turns.
- Both of the pair must be in the front three, standing, and free to act.
- It shows in the Skills menu. When it's ready on the hero's turn, a badge pops up by the command menu.
- Auto-battle saves it for a fight that's worth it (an elite, a boss, or enough health left on the field to use it all).

## Round two (v0.69.0)

You said: "these can be like 20-25s long scenes! i like the transition you did, just make it even cooler and more
animated! more vfx!", with notebook pages for Firestorm and a new hero + duelist move.

- **Scenes run 20 to 25 seconds.** Each beat gets room: a held close-up, a wide shot, a slow build, then the hit.
- **The transition, round two.** The two slabs are now in the pair's two colours, with sparks streaming off their torn
  edges. When they meet, cracks run out from the middle, and then the whole screen shatters like glass. The shards fly
  out and spin away, and the camera punches in on the new area. The way back works the same, and the third fighter
  shimmers back in.
- **Impact frames.** On the biggest hits the screen goes white with black streaks for a frame, then black with white,
  the way anime does.
- **The fighters move on their own paths.** Each scene scripts where the two of them go (dashes, jumps, blinks), and
  afterimages follow them.

## Firestorm (hero + mage), round two

From your page:

1. **The pose.** "Again?" / "Again." FIRE STORM burns in.
2. **The charge.** He lifts his sword and fire grows on it. She charges her lightning (her keys **Q A W**).
3. **The bounces.** Her static hits three times, one enemy after another. With fewer than three enemies it bounces
   back and forth. The camera follows the bolt.
4. **Into the sword.** Off the last enemy the lightning shoots up into the storm. The clouds light up, then a huge bolt
   comes down into his raised sword (press as it lands). Fire and lightning twist up the blade.
5. **The flash.** He finishes charging with a flash and swings the sword down to his side.
6. **The afterimage dash.** He blinks through each enemy with a fire and lightning cut, then back through all of them
   at once.
7. **The sky strike.** He jumps high into the storm. She presses **E** and the storm gathers on him. He comes down: a
   giant lightning strike and his fire and lightning explosion land together.
8. **The way back.** They go back to their spots, the world comes back, and the third fighter reappears.

## Crossfire (hero + duelist)

From your page: a tag team.

- **The area: the Glass Lake.** A frozen lake at night under a big pale moon. Fallen marble columns stand on the shore,
  the ice reflects the sky and the fire, and there are pines in the distance.
- **The lines.** The duelist: "Mind if I borrow it?" The hero: "Bring it back." (from their third bond talk)
- **The pose.** The duelist salutes, still masked. CROSS burns in his violet and FIRE in the hero's fire.
- **Tag team.** They take turns. The duelist blinks in and thrusts (his keys **A S D F**), leaving Marks on the enemies.
  The hero cuts (press), and his sword heats up more with each cut.
- **The unmask.** The duelist jumps back and takes off his mask, and the Marks start to glow. The hero spins up a fire
  tornado around the enemies (press).
- **The pass.** The hero jumps back out of the tornado and throws the duelist his burning sword. The duelist catches it
  and winks, with a sparkle.
- **The flurry.** The camera zooms in. The duelist presses his key string, then blinks through the enemies from every
  side with the burning sword. Every cut hangs in the air.
- **Together.** Before the duelist finishes, the hero runs and jumps back in. The duelist throws the sword up to him
  mid-jump. The hero comes down with a jump slash (press) just as every hanging cut and Mark bursts. Both explosions
  land at once.

Built in v0.69.0 (js/pairduel.js, the Glass Lake in js/pairfields.js), about 23 seconds. The keys: his A S D F and
the hero's presses take turns (each over the one pressing it), three presses for the tornado, his Q W E R string, then
the hero's strike from the air. Each of his twelve flurry cuts is as good as the key of the string it follows.

## Sunfall and Dawnbreak (built v0.70.0)

You picked **Sunfall** for the hero + archer and **Dawnbreak** for the hero + healer.

- **Sunfall** (js/pairarcher.js, the Cloud Sea in js/pairfields2.js), about 24 seconds. Her keys are holds: hold and
  let go, her charge to perfect. Two shots pin enemies; his three cuts light her arrows in them. She shoots straight up;
  he cuts it at the top of his leap and it bursts into a hundred. The camera goes over the top and looks straight down
  as they fall (drawn a pixel at a time, chunky like everything far away). He drops through the rain, three cuts
  knocking arrows into them. His press lays his burning blade along her last arrow; the stage dims; she lets go and it
  flies as a firebird through all of them.
- **Dawnbreak** (js/pairhealer.js, the Flower Field), about 23 seconds. Three phrases of three notes (her keys, on
  the beat), each answered by one of his cuts; every note lights more of a gold spiral of flowers round where he will
  stand; each phrase lightens the sky a step (night, grey, rose). The enemies' shadows stretch away from the light.
  Her last four notes; the sun comes up behind him. He holds his sword up into it (his hold) while it grows into a
  blade of light; everyone turns to black shapes with gold edges against the sun; one cut across the whole field.
  Then a storm of petals off her lantern, through them and back over the party: it heals them (on her MAG).
- Both learned in a third bond talk, like the others (js/bonds.js: the hero and the archer, the hero and the healer).

## More cinematic ideas for the hero + archer and hero + healer (round two, for you to pick)

You asked for more cinematic ones. Each has its own place, one camera trick nobody else uses, and one shot it's
built around. All about 20 to 25 seconds, like the others.

**Hero + archer** (she's blunt, competitive, and wants to shoot everything)

- **A. Eagle Eye.** *A broken clock tower over a canyon at sunset.*
  - The trick: **split screen.** The screen cuts in two on the slant. One side is her, high on the tower, aiming down
    a long shot with crosshair rings. The other side is him, down on the ground, fighting up close.
  - He cuts (presses). Every clean cut knocks an enemy into the open, and a red lock ring snaps onto it in her half.
  - The clock bell rings. The halves slam back together into one picture.
  - The shot it's built around: she fires once, and the **camera rides the arrow** in slow motion as it bends from lock
    to lock, through every enemy. He catches it at the end and drives it into the ground. Fire everywhere.

- **B. Sunfall.** *Above the clouds at dawn, on a floating ledge of rock.*
  - She shoots one arrow straight up. He leaps after it and cuts it at the top: it catches his fire and bursts into a
    hundred burning arrows.
  - The trick: **the camera looks straight down from above** the arrows, the enemies tiny below, as the rain falls.
  - He drops through the rain, knocking burning arrows into the enemies with his sword as they pass him.
  - The shot it's built around: she draws her last arrow and he lays his blade along it. It catches his fire, she
    lets go, and it flies as a **firebird** as big as the screen.

- **C. Wild Hunt.** *A moonlit forest.*
  - The trick: **a chase, filmed from the side.** The two of them sprint across the screen, trees whipping past in
    front. She runs along the branches above, shooting; he runs along the ground, cutting. Her arrows drive the
    enemies into one clearing.
  - They burst out of the trees together. She jumps high over the clearing and **hangs upside down in the air**,
    everything frozen, three arrows on the string.
  - The shot it's built around: he plants his sword and a ring of fire goes up round the clearing just as her three
    arrows come down into the middle.

**Hero + healer** (she's gentle, sings, and carries the lantern and the bell)

- **A. Dawnbreak.** *A field of white flowers at night.*
  - She sings (her rhythm keys). Every note makes the flowers glow in a spiral round him, and **the sky gets lighter one
    step at a time**, from night to grey to rose.
  - The enemies' shadows stretch long across the field as the light comes.
  - The shot it's built around: on her last note the sun comes up right behind him. His sword grows into a blade of
    light as long as the screen. One cut, shown as **black shapes against the sun**, and a storm of petals that heals
    the party.

- **B. Guardian.** *A ruined chapel with tall coloured windows.*
  - The enemies all go for her. Slow motion: he steps in front and blocks blow after blow (dodge presses), sparks
    flying.
  - The trick: **every block breaks a window**, and a beam of coloured light falls in. Each window is a different
    colour.
  - She rings her bell. The beams bend to him and form **wings of light** on his back.
  - The shot it's built around: he goes up through the roof and comes down on all of them in a column of every
    colour.

- **C. Bell and Blade.** *A great bronze bell standing in a lake that reflects the stars.*
  - A duet. She strikes the bell on the beat, and he cuts on her beats. Each cut leaves a glowing line that hums.
  - The trick: **the camera circles them the whole way round**, faster as the song speeds up.
  - The shot it's built around: on the last beat every line rings at once, a chord, and the enemies crack like glass.
    Then silence, one petal falls, and she smiles.

## Ideas for the hero + archer and hero + healer, round one (not built)

**Hero + archer.**

- **A. Meteor Shot.** She fires an arrow straight up and he jumps after it. He lands on her next arrow mid-air and rides
  it in, cutting. Her last arrow carries his fire, and it falls as a rain of burning arrows. Then he comes down through
  the middle.
- **B. Blind Spot.** He draws everything toward him, cut after cut, while she climbs to a high ledge. Each clean press
  of his marks a weak point for her. Her charged shot hits every mark at once, and he finishes the one left standing.
- **C. The Hunt.** A chase through a forest area. She shoots to drive the enemies into one spot, and he waits there. On
  her signal he cuts through all of them as her volley lands.

**Hero + healer.**

- **A. Last Light.** She rings her lantern and the light builds on his sword. Each song key of hers makes his cut
  bigger. On her last note the whole area turns to morning and he cuts through with a blade of sunlight. Her bell
  heals the party as it lands.
- **B. Guardian.** The enemies all go for her. He blocks every blow in time (dodge presses), and each block charges her
  song. When the song is full she lifts him up on a beam of light, and he comes down on all of them.
- **C. Bell and Blade.** A duet. She plays a rhythm, and he cuts on her beats. The cuts ring like bells and get louder
  each time. On the last beat every cut rings at once and the enemies shatter.

## Firestorm (hero + mage)

The area: **the Stormfield**, a plain of black basalt columns under a storm. Ember cracks run between the columns,
rain puddles show the violet sky, rock spires stand on either side, and the land burns on the far horizon. The wound
shows through the clouds.

1. **The pose.** She asks "Again?", he says "Again." (from their third bond talk). He raises his sword, she raises her
   book, and an arc jumps between them. FIRE burns in his fire and STORM in hers.
2. **Her moment.** Close on her, then a wide shot across the field. Her keys **Q A W** set a knot of static on each
   enemy. She flings her chain: from her book to every enemy, one hit each, then off the last one onto his sword. His
   charge completes.
3. **His moment.** Close on him, charged, fire and lightning. A lightning step, two cuts, a whirl, a rising cut that
   carries him up.
4. **Together.** He hangs high over the target. She presses **E**: the whole storm comes down into his sword. He
   presses his last key and plunges, and her storm comes down with him.

Built in v0.68.0. Every later pair gets its own area, lines, pose, moments and finish, on the same frame.

### v0.70.1, the user's notes

- Sunfall: "the arrow splitting could be cooler" (now a sun of arrows opening round him, then all turning down);
  "the rain going down is super epic"; "can the model for the hero not just be some rectangles" (a real sprite from
  above, built in SunFx.diverFrame); "i want him to fly with the phoenix" (he rides it, SunFx.birdAt/ride).
- Dawnbreak: he hits the enemies while she sings; each song fills his blade with more light on top of his fire
  (dbFireLight); full, he comes back for the sun charge; she swirls the petals round the beam (dbHelix); he swings
  down an Excalibur-style wave of light (dbBeam) and chases it with a shorter fire-light blade (four cuts).


### v0.70.2, the user's notes

- Every pair move takes the same presses: `keyed: 'spell'`, every input `'press'` (engine draws Q W E R A S D F,
  never the same twice running). No holds and no fixed letters anywhere. Keys in a row are at least 0.25 s apart
  (Crossfire's string moved to 14.05 / 14.3 / 14.55 / 14.8).
- Sunfall: the fall is eleven auto cuts (`sfBat`, `from` the split), hopping from burning arrow to arrow
  (`pair.hopAt`, suPerch), drawn 20 px nearer the camera so he stays in front of the foes.
- Dawnbreak: the wave is a tall wall (up to 300 px); he dashes into it (`dbInside`, DB_SKY.inside silhouettes with
  full rims) and blinks round them with auto cuts between his four keys (DB_INSIDE), out with a burst.
- One enemy: all four checked on `fight=golem`.

### v0.70.3

- Sunfall: `sfRet` auto (all, from the split) after the fall: over the far-right foe (`SU.far`), dash back to her
  (`SU.dash`, suLine fire cut), foes burn left to right at `SU.ret`. Firebird `birdAt` is a hover off the bow until
  `SU.go`, then a straight line into them; suLine trail. Finish 21.2.

### v0.70.6: camera tricks

- js/lens.js: the final shader takes a scene's tricks for one frame (`Lens.fx`, cleared once drawn): `rot` (the
  picture turned about the middle), `split` (a second camera `{x, y, z}` past a line `{nx, ny, off}`, UI pixels),
  `under` (`{k, hy}`: turned over about the floor line, which sits at `hy` of the screen, wobbling, blue, frosted
  ice above the line, caustics), `strobe` (dark except what glows) and `flash`. Past the scene's edge goes dark.
- js/pairscene.js: `m.pair.lens(q, S, V, c, t)` returns them each frame; reduced motion drops `rot`.
- Firestorm: the camera turns round him (to 43°, k^2.4) from `strike - 0.2` while `fsFunnel` pours the storm into
  the blade; the flash cuts it level. The dashes are in strobe dark from `passes[0] - 0.3`, lit by a flash at each
  pass and a flicker after; a long flash at `passes[3] + 0.32` (thunder) shows every cut. The sky strike hangs at
  `FS_HIGH` 185, over a cloud deck (`fsDeck`, over the fighters, top `fsDeckTop`) with a still night sky and a big
  wound above it (`fsAbove`, floor layer, painted once per place); both go as he dives through (`pf-dive`).
- Crossfire: slanted split screens (`cfSplit`, `cfLine`): the throw (duelist left at 3.0, hero right at 4.6) and the
  throw back up (hero above, duelist below). Under the ice for the flurry (`fl0 - 0.14` to `run - 0.05`) and for the
  slam (`slam - 0.1` to `slam + 0.21`): `CrossFx.shatter` cracks along the 12 flurry angles, then the pieces burst
  at the camera over the explosion above. The duelist's last pass ends on the stage (`AW - 44`) for the split.
  The hero's cut-in moved to the run so it doesn't cover the split.

### v0.70.7

- Taken out (the user's call): Firestorm's turning camera and its storm funnel; Crossfire's shots from under the ice
  and the shatter. The lens can still do `rot` and `under` for later moves.
- Crossfire's split screens made smoother: one zoom (3.4) on both sides with each fighter in the middle of his half,
  so neither shows twice; the second camera set where its fighter stands at the window's start (`CF_SPW[k].lock`)
  instead of following his sprite; the line slides in from the edge and back out (`cfOpen`, `cfSlide`) with the
  second picture riding on it; the main camera eases in and out instead of cutting.
- The split's stutter was the lens dropping `Lens.fx` after every drawn frame while the camera (and so `m.pair.lens`)
  is worked out less often: every other frame showed the main camera in the second half. `Lens.fx` now holds for up
  to 3 drawn frames after it was last set.

### v0.70.8

The user: the hero should throw the sword back while he is still near the enemies (or the split screen is pointless);
no sword on him while it is away; and the duelist seen using both blades, with more intricate cuts.

- The hero throws from where the tornado left him, in among them, and only leaps back beside the duelist after the
  catch (`CF_HB = str[0] - 0.1`). The first split screen now has the hero among the enemies on one side.
- The duelist holds the hero's sword in his far hand beside his rapier from the catch to the throw back
  (`m.pair.heldSword`, drawn by the duelist's art as `o.heroSword`, burning through `fsBladeFire` with `e.edge`). He
  salutes with it, spins it twice through his key string and trails it ready (`cfSwordAng`).
- The flurry takes turns: even cuts are the sword's (a big swing over or under, a fire crescent), odd cuts the
  rapier's (three quick violet thrusts, `cfThrust`, and a violet slash).
- Nothing of the sword shows on the hero while it is away: no blade, no swing trail, no Heat fire, no weapon glow,
  no charge embers. His cut-in comes after he has it back. Fire for the duelist's string keys rises round the
  duelist, the one holding the sword.

#### v0.70.8 coherence check (docs/changelog.md#pair-moves-check)

- Pose flares are placed lazily on the first drawn frame (`e.place()` in fx.js), so they sit on the raised weapon
  (`V.bladeAt`), not where it was 0.06 s before.
- `HeroFx.chargeKey` draws nothing for pair partner keys (`pairRune`, `pairFinal`) or while his blade is away;
  otherwise it uses his drawn position.
- Firestorm: a lead `ulCall`/`ready` raise at the pose; the hanging cuts are drawn pixel by pixel with an inner line.
- Sunfall: he stands at `M[0] + 35` facing her in `brDartB`, blade along her arrow.
- Engine: when a pair move's enemies are all down and a `healParty` blow is still to come, it skips to it instead
  of ending.
- Scene lines go under the speaker's feet when a press key is due within 1.6 s.

### v0.70.9

The user: "the QWERASDF is random but it should be the same every time you use the move."

- A pair move's keys are still picked at random, but from a seed made of the move's name alone (engine.js, the keyed
  block), so every use asks for the same keys in the same order. Other keyed moves still roll new keys each time.
- Plan 28 redone from scratch around one WOW moment per move.

### v0.70.10

The user: "instead of falling, can it look like hes jumping from arrow to arrow steadily getting closer to the ground
in the above camera shot? so his body gets farther and farther from the camera".

- Sunfall's shot from above: five of the hundred arrows are his (`SunFx.hops`), each placed so it is where he lands when
  he lands, a little deeper each time. He rides each a moment with his boots on it, then leaps to the next, coming up
  toward the camera a little mid-leap. He is drawn smaller the deeper he is (full size at the camera, 0.3 at the last
  arrow), with a squash as he lands, sparks off each arrow as he lands and leaves, and his arrows burning brighter.
- Plan 28 redone a third time: the user found the second draft "much worse ... i want something that involves a lot of
  action like what we had, less funny more cool and awesome".

### v0.70.11

The user, about the hops from above: "make him look like hes jumping with an animation".

- The figure from above now has poses (`SU_DIVE`): the dive, a crouch on the arrow (knees out, sword low to the side, a
  hand down, coat spread short), a tuck in mid-air (knees in, sword cocked back, coat flared) and a reach for the next
  arrow (legs under him, arms out). `SunFx.hopPose` blends them through each hop: land out of the reach into the
  crouch, hold, spring out long, pull into the tuck, reach, land. The first leap comes out of the dive; off the last
  arrow he springs out toward the ground. His boots sit on the arrow in every pose.

### v0.70.12

The user: "make him bend forward and jump, like animate the whole process".

- Two more poses from above: the wind-up (`wind`: bent right forward over his knees, head and shoulders out ahead, both
  arms swung back) and the landing (`absorb`: knees giving, wider, body dropping over them). Every pose also sets how
  far he is bent (`hb`) and his squash or stretch (`sq`).
- Four hops instead of five, so each is slow enough to read: on each arrow (`SU_RIDE` 0.2 s) he lands into `absorb`,
  rises to the crouch, bends forward into `wind`, and springs out of it into the stretch, tuck and reach.

### v0.71.0

The user: "go ahead and develop these pair skills" (plan 28, in its build order). The first: **Arrowstep**, the duelist
and the archer (js/pairstep.js), in its own place, the Red Canyon at sunset.

- Six keys in turns: she shoots, he blinks to the arrowhead just before it lands and cuts with it (a Mark each).
- Four of her keys: arrows into the canyon walls, left and right; he blinks onto each, kicks off and comes down
  through one of them.
- The WOW: her fan of twelve arrows, slowed right down. He blinks onto each in turn and leaves a copy of himself
  standing on it (drawn from his own art, washed violet, flickering). His key: all twelve cut at once, black flash.
- Five keys in turns: the copies are used up a few at a time, running in with her arrows or with him.
- His key: up into a spin, a wheel of violet, coming down onto her line. Her key: one arrow through the middle of it,
  out the far side as a violet and green drill through all of them; every Mark goes off (the engine now spends each
  enemy's Marks on a blow that hits all of them, not only the target's).
- Back to back beside her, then home.
- Not done from the plan: the river far below, her three arrows on the string at the pose, and "every hit that
  spends a Mark is a crit".

### v0.71.1

The second from plan 28: **Rime Spiral**, the mage and the duelist (js/pairrime.js), on a frozen sea at night with
the aurora overhead, ice plates, icebergs and snow blowing sideways.

- Three of her keys: frost blasts out from her book and freezes each enemy's feet (crystal columns round them).
- Five of his: long skating cuts through the frozen enemies, a Mark each, violet trails on the ice.
- Her key: the ice under them bursts up into a spiral ramp; her wind lifts the enemies into the middle. They stay up
  until the slam (a new `foeUp` hook in the pair scene lifts enemies for a move).
- The WOW: four laps up the spiral, one key each, a violet streak that leaves a ring of cuts at each height. The back
  half of the ramp draws behind the enemies and the front half in front, so he really goes round them.
- The jump off the top, black flash; her key: the whole spiral shatters into hanging shards.
- Five of his: blinks down from shard to shard, a cut each.
- Her key: the shards turn on the enemies; his: he lands, drives the rapier into the ice, everything comes down, every
  Mark goes off. The last blow freezes them for a turn.
- Engine: Marks on a partner blow now count from the partner who owns them (the duelist here, even though the mage
  starts the move). Her keys can now draw their own effects (`beatLand`), so the hero's fire no longer shows at her
  feet.
- Not done from the plan: "every enemy hit is Frozen" (only the last blow freezes), thousands of shards (dozens).

### v0.71.2

The user on Rime Spiral: "the explosion keyframe is a bit whatever, can we make it cooler with the mage actually doing
something" and "i want NEW effects used, generate NEW effects". The old end (the shards turn, he drives his rapier in,
the shards fall) is replaced, and every effect in the new end is drawn for it, none borrowed from other moves:

- Her key: a pillar of ice bursts up under her and lifts her high over the field, both arms and the book up. Every
  shard still hanging swirls in over the enemies and fuses into one great crystal, pointed at both ends, a cold light
  in its heart, rings of her wind turning in round it.
- His key: he blinks onto its top and crouches there, rapier raised.
- Her key: she pulls both arms down and the crystal comes down with them, him riding it, frost streaming up off it.
- It smashes into the ice: a ridge of broken ice shoved out along the floor, a beam of light up out of the hole,
  spires erupting in a ring out through the enemies, and a tomb of clear ice closing round each one. Every Mark goes off.
- Her key, the last: up on her pillar she snaps the book shut. A snowflake of frost spins out of it; cracks of light run
  through the tombs; every spire, every tomb and her pillar shatter at once into glassy shards. Black flash. Frozen.
  She floats down to the ice while diamond dust drifts over everything.
- New effects: rsPillar, rsHeart, rsBlink, rsQuake, rsBeam, rsSpires, rsTomb, rsSnap, rsShatter, rsGlitter. Two
  presses more (23). The scene runs to 21.7 s.

### v0.71.3

The user: "i think the entire rime spiral needs to be remade to be more flashy and exciting". Every beat is new, and
every effect is drawn for this move (the end from v0.71.2 is kept, moved earlier):

- The pose: she throws the book open and a great snowflake glyph spins out on the ice under both of them, frost racing
  out past it. A violet ribbon trails his blade as he drops into his stance.
- Three of her keys: frost lances thrown from her book. Each spears the ice at a foe's feet and bursts into a flower of
  crystal petals that holds it there.
- Five of his keys: he skates through them, carving glowing grooves in the ice, each cut a great violet crescent with
  frost growing off its back. The fifth is a spin in the middle of them all: a frost twister, one crescent through each.
- Her key: the spiral's first lap bursts up out of the ice round them, a burst of light with it, her wind lifting snow
  up the middle. Then she raises it lap by lap ahead of him, a beam from her book to where each lap rises.
- Up the spiral: a ribbon of violet behind him all the way round, after-images of him, and a ring of light cut through
  every foe at his height each lap.
- His leap off the top: a spinning star of needles round him, high over the field.
- His key: the whole spiral breaks into shards that hang there, a burst of light out of it.
- Five of his keys coming down: he blinks shard to shard, each shard popping, an X cut through a foe each time.
- Then her pillar, the great crystal, his ride down, the spires and tombs, and the book snapping shut, as in v0.71.2.
- New effects: rsGlyph, rsBladeRibbon, rsLance, rsBloom, rsStar, rsGroove, rsCrescent, rsTwister, rsRamp (remade, built
  lap by lap), rsVortex, rsNova, rsBeamTo, rsRibbon, rsEcho, rsHalo, rsStarSpin, rsXcut. Gone: rsFrost, rsCuff, rsTrail,
  rsLift, rsStreak, rsRing, rsSpinRing, rsSpikes, rsDust. 24 presses. The scene runs to 20.1 s.

### v0.71.4

The user on the remade Rime Spiral: "maybe she can build the ice diamond, and then he does a final afterimage jump
backwards and then dashes through the diamond, shattering it and doing massive damage in many small hits to everything
as the shards slice them". The end after his blinks is now:

- Her key: her pillar lifts her and every shard swirls in over them into one great diamond (higher than the old crystal).
- Her key: she snaps the book shut and the diamond locks whole: light races round its edges and down its ridges, a star
  at its heart, a ring thrown out (rsFacet).
- His key: a backflip up and away from it, a trail of violet after-images turning with him (the duelist's poses gain
  the archer's roll channel). He hangs coiled, light gathering on his point (rsCharge).
- His key: he dashes in a straight line through the diamond's heart (rsDashLine). It bursts; she flings her hand at
  them and its shards fly through every one of them (rsStorm), 16 small cuts each (rsNick), every Mark going off with
  the last, and Frozen. Her pillar breaks and she floats down.
- Gone: the ride down, the spires, the tombs (rsQuake, rsBeam, rsSpires, rsTomb). Still 24 presses; 16 more hits. The
  scene runs to 20.9 s.

### v0.72.0

Night Hunt, the archer and healer's pair move, in the Nightwood (js/pairnight.js, about 17.8 s, 3 + 3 + 6 presses):

- The wood goes black. Only her lantern's pool, its beam and the wound in the sky show through (nhDark, drawn over the
  fighters). Arrows only show where there is light.
- Three hunts: the healer swings the lantern and the beam finds a foe (nhSear); the archer looses into the lit spot,
  one, two, then three arrows, each a Blind (nhStreak, nhHit). Then three moving shots as she runs through the dark.
- WOW: the archer springs into the treetops, the healer lifts the lantern and it bursts into noon (nhDay): a sun over
  the trees, shafts through the trunks, the whole wood lit at once. From the air she looses a 12-arrow volley that glows
  amber in the light (nhVol).
- Dark again. The healer catches her fall with a light ring (nhRing, nhFlare), they land back to back, the healer
  holds the beam out on every foe (nhBeam) and the archer fires one burning arrow down it (nhBurn, one flame body);
  every lit foe bursts (nhPop), Blind on all.
- New field: the Nightwood (grooved trunks with red rims, moss, ferns, mushrooms, leaf floor, mist, fireflies).
- Fx gains drawOver: effects marked over draw after the field's front layer, so the dark covers the fighters.

### v0.73.0

Thunderline, the mage and archer's pair move, on the Storm Ridge (js/pairthunder.js, about 18.9 s, 18 presses):

- Every arrow the archer lands stays in as a lightning rod: a spark crawls up and down it (tlRods).
- Rods: five of her keys, five fast arrows into them. First strikes: four of the mage's, a forked bolt out of the clouds
  onto an arrow and down through them (tlStrike); the arrow stays white after. Each strike lights the whole field and
  the rain for a frame.
- Up: the archer shoots into the clouds. They turn over where it went and glow from inside; the grass stands up.
- WOW: the mage's key brings down a bolt as wide as a tree (tlGreat), white, then the black impact frame. It jumps arrow
  to arrow through all of them in a web of lightning for a second (tlWeb), and scorches the grass.
- In the storm, five keys in turns: the archer runs and shoots, and the web jumps to each new arrow (tlBolt); the mage
  pulls a bolt sideways out of her book and whips it through all of them (tlWhip).
- Together: the archer holds her last arrow up and the web pulls into its head (tlCharge). The mage's key: the arrow
  goes through all of them as a straight line of lightning (tlLine), her bolts coming down on the line behind it
  (tlCurtain), and every arrow in them bursts. Pushes back every enemy's next turn (Shocked).
- After: smoke off them, sparks crawling over the wet grass, the rain going on.
- New field: the Storm Ridge (rolling low cloud, the wound through a tear, far ridges under rain, long grass combed by
  the wind, far-off bolts, sideways rain that flashes white with every strike).
- Their third bond talk now ends on the idea: the archer's arrows stay in, and the mage's storm hits every one at once.

### v0.74.0

The user: the two archer moves were "just.. shooting arrows", and the presses all through the combo were hard to reach.
"Remove the presses throughout the combo and just have a small combo at the start while they charge up."

- **Every pair move now starts with a key string** (js/paircharge.js, js/engine.js `a.pc`). Five QWER keys in a slab at
  the top while the two of them charge up together, 3.2 s to press them, the same keys every time for each move. Each
  right key sends a pulse through one of them, taking turns. The scene starts a moment after the last key. No presses
  after that: every hit is graded by the string (all five: clean, at least half: good, less: miss). The auto-battle
  presses the string too.
- **Night Hunt remade** (js/pairnight.js, about 16 s). The dark stays. The archer's one arrow splits into a thread of
  light for each enemy and marks them. She kneels in front of the healer, and the lantern's light pours into her bow,
  which grows into a bow of light taller than the trees. She fires one beam as wide as a door across the whole field
  (WOW), it pushes her back on her knee with the healer bracing her, every mark bursts, then the beam breaks into a
  field of light that the healer's bell turns into falling arrows. Blind on all of them.
- **Thunderline remade** (js/pairthunder.js, about 14.5 s). The mage's bolt goes into the archer's bow and she moves as
  lightning: three blinks with a different strike on each enemy (a swing, upside down straight down, a low sweep up),
  then the zigzags she left all go off. A pillar of lightning comes down onto her bow and stays (WOW); she swings it
  through all of them like a whip. Then the mage draws a line along the ground, the archer jumps over them and shoots
  it, and a wall of bolts goes up the whole length. Shocked on all of them.
- The mage and archer's third bond talk now ends on her lightning going into the archer's bow.

### v0.74.1

The user, on the new Night Hunt: the beam "was just an idea, i want them to do a bunch of other cool stuff during it
too tho, like the others", and "i dont know why the archer is in melee range". Asked for a list; the user picked all of
it, plus a special arrow from her quiver and a buff from the healer at the start. Now about 19.8 s:

- **Start:** the archer pulls one special arrow out of her quiver and holds it up (it glints). The healer pours light
  over her: a green and amber aura that stays on her for the rest of the move.
- **Lighthouse:** in the dark, the healer's lantern turns like a lighthouse onto each enemy; each time it finds one, a
  shot from the archer far back in the dark, a line of light back to her. Each one is marked.
- **Ricochet:** one arrow bounces off a tree, through one, off a tree, through the next.
- **Mirror motes:** the healer scatters motes of light in the air; two arrows bounce mote to mote into them.
- **Bell-lit spiral:** a volley up; the healer's bell turns each arrow to light and splits it in three; they come down
  on them in a turning spiral.
- **Comet:** the healer whirls her light and flings it through them; the archer shoots into it and it bursts.
- **The gift and the beam** as before (the marks burst).
- **The cage** (the end, in place of the arrow rain): she lobs arrows into the ground all round them; the healer's light
  runs up out of each and joins them into a cage, and it snaps shut on them. Blind on all of them.
- The archer never leaves the back of the field during the hunt.

### v0.74.2

The user: "feels like there should be one more thing to climax after the cage". Picked all four ideas, so they run as
one finale after the cage (about 22 s in all):

- **The knot:** the cage crushes into one burning knot of light over them.
- **One bow, two hands:** the healer puts her hand on the archer's bow ("Together.") and they draw the special arrow.
- **The moon:** the arrow goes through the knot and carries it up over the trees, where it blooms into a huge green
  moon. The bell rings and a pillar of moonlight crashes down on them (Blind).
- **Dawn:** the healer throws her light up into the moon and it turns into a rising sun. Daylight floods the forest.

### v0.75.0: Great Bell (duelist + healer)

Built overnight from plan 28 (the user asleep, so no idea list this time). About 16 s, in the Bell Yard: a frozen
courtyard in the abbey walls at night, an empty bell tower in the middle with the moon showing through its belfry.

- **The pose:** she rings her hand bell once, a gold ring out across the ice; he spins off backwards.
- **On the beat:** four rings, each a little sooner than the last; on each he skates through one of them with a long
  cut (a flat cut, a thrust, a rising cut, a spin cut).
- **The bell (WOW):** she lifts her bell; motes of gold rise into the empty belfry and a bell of light forms there. It
  drops, growing to the size of a house, and slams down over them. The ice cracks out in a star. Black flash.
- **Round it:** he skates round the bell faster and faster, six cuts across it; each one rings it, a gold shock through
  everything inside. Her bell answers every other cut.
- **The last ring:** she rings loudest and the bell glows white.
- **Together:** he leaps over it turning and drives his rapier into its crown. The toll goes out across the whole
  field, a pillar of light, and the bell breaks into light. Black flash.
- **The echo and after:** three quieter rings, gold snow; he lands, glides back to her and skids to a stop.
- It heals the party a little (on her MAG) and strips the enemies it hits of their good statuses (new engine rule,
  `dispel`). Pair heals now show in the partner's colours (this also fixes Dawnbreak's heal showing in the hero's).

### v0.76.0: Tide Hymn (mage + healer)

Built overnight from plan 28. About 16 s, in the Sunken Temple: a drowned temple at night, broken pillars in black
shallow water, an empty rose window in the back wall with the moon behind it.

- **The pose:** back to back; her lantern lights the water gold, rings round the mage's ankles.
- **Lashes:** six whips of water out of the shallows, quicker as they go; before every other one the healer sings a
  note and that lash turns gold and rings.
- **The rise:** the mage pulls; the water swells into mounds round the edge of the field.
- **The note and the cathedral (WOW):** her long note; ten columns of water burst up one after another (the back row
  stands behind the fighters, two big ones in front at the edges), pointed arches of water join their tops, and her
  light pours through like stained glass: coloured windows in every arch, the empty rose window filled with colour,
  coloured shafts and patches over everything. The enemies are lifted on spouts of their own. Black flash.
- **Inside:** twice, a column bends down through the middle as a fist of water; twice her note rings through and every
  column flashes gold.
- **Break, together:** every arch cracks; her last note; every column falls inward and the whole thing crashes down on
  them as one dome of water lit gold. Black flash.
- **The wash:** a wave runs out across the floor, gold where it reaches the party: it heals and takes one bad status
  off each (new engine rule, `cleanseOne`).

### v0.77.2

Tide Hymn: the user said it "still needs a cool moment" and picked two from a list: the maelstrom (the cathedral pours
into a whirlpool with a turning wall round the enemies, then fires up as a geyser) and the tsunami (a wave rises
behind the pair, the mage rides its crest, the healer sings it gold, and it breaks on the enemies). The fists and the
dome crash are gone. New effects: thWhirl, thGeyser, thWave, thBeam, thBreak. js/pairscene.js: foeUp may return
{ dx, up } to move enemies sideways too.
