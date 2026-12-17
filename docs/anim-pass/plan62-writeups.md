# Plan 62: what changed, move by move

Plan: docs/plan/62-the-wait-and-the-finish.md. Every change is behind `ANIM62`; `?kit=61` shows the game as plan 61 left it.
To see a move: open tools/compare.html, pick it from the **Plan 62** group, tick **Frame by frame** (and **Effects off** to
see the body), then step with the arrow keys or jump with **Draw / Gather / Contact / Carry**. Left is before, right is now.

The numbers come from tools/motion62-run.js (all of them: docs/anim-pass/motion-62.csv, and as plan 61 left it:
docs/anim-pass/motion-62-start.csv). The seven checks, in short:
1 the wait shows something (nothing still for 0.3 s before a hit); 2 the release into a hit takes 0.10-0.18 s and starts
the moment the wind-up arrives (no still gap); 3 the point travels on after the hit; 4 each move has its own point path,
with no sudden jumps or turn-backs; 5 the ending has a low point before he stands; 6 a passed object leaves a hand and
arrives in one; 7 the body can be seen through the effects.

**The whole party, plan 61 → now** (122 measured tracks: every solo and pair move of the five): tracks failing check 1
64 → 47, check 2 77 → 29, check 3 46 → 14, check 4 68 → 58, check 5 83 → 30; tracks passing all seven 14 → 40. What is
left is mostly named exceptions (listed per move below) and the same-path check on Tess's shots.

Nothing here changes when a hit lands, the press windows, hit counts, damage, costs or targets. `tools/check.js 20`
gives the same results as before (replays identical, presses judged the same) and `tools/cuecheck.js` finds 0 faults.

## Ash (step 3) — js/anim62-ash.js

**Left as they are:** Three Cuts, Heartfire and Gravebreaker (the study's own moves; Heartfire is the bar and passes all
seven), Last Ember and Twin Embers (plan says leave them), the Furnace and the locked-blades struggle (scripted scenes).

**Quick Slash**
- Before: the wind-up arrived early and stood still 0.055 s; the cut went in in 0.105 s; then the point flew straight back
  up over his shoulder (a bounce: 45 units back the way it came).
- Now: the wind-up fills its time and the cut takes 0.13 s. After the hit the point carries on down past the enemy with the
  chest and both hands after it, he sinks through it (4 lower), then stands.
- Why it feels different: the cut goes *through* instead of rebounding off.
- Compare: 0.46 s (the wind-up) and 0.52 s (just after the hit).
- Unsure: the new follow-through ends lower than the old one; it may look heavier than "quick".

**Rising Ember** — both wind-ups had a still gap (0.065 and 0.045 s); now each runs straight into its stroke.
Compare 0.46 s and 1.08 s. Unsure: nothing much; the change is small.

**Cinder Wheel**
- Before: the two low wind-ups held still (0.05, 0.08 s), and he came down from the rising cut straight to standing.
- Now: the wind-ups run into the cuts; he lands on bent knees (4 lower) before he stands.
- Compare: 1.10 s (the second wind-up) and 1.45 s (the landing).

**Searing Brand**
- Before: small gaps before both cuts (0.03, 0.01 s); the rising second cut swung back up behind his head and he went home
  from up there.
- Now: no gaps; after the rising cut the point keeps rising in front of him, then comes down as he sinks (3 lower) and he
  stands.
- Compare: 0.94 s (after the second cut) and 1.2 s (the low point).

**Blazing Rush** — the flick's wind-up held still 0.085 s; now it fills the turn and the flick takes 0.14 s. A low settle
(5 lower) before he stands. The two blinks through the enemy stay at 0.085 s on purpose: they are the move.
Compare 1.6 s and 2.1 s.

**Phoenix Spiral** — the circling cuts went in in 0.06 s; now 0.10 s each (the wind-ups shorter to make room).
Unsure: the point's path still jumps a few times as he circles behind the enemy (check 4). I think it is the turn, not a
fault, but it is the move to look at most closely.

**Sunbreaker**
- Before: the lift held still 0.075 s before the plant; after the tear he stood tall, then went home with no low point.
- Now: the lift rises all the way into the plant. The tear's weight goes down after it, he stays a little lower while the
  wall rolls out, then sinks below standing (hips 6, standing is 9) before he rises home.
- Compare: 0.55 s and 2.7 s.

**Backdraft** — crouched with the fire coming in, he held still 0.28 s, then wound up; now the whole breath in is the
wind-up. He lands on bent knees after the blast. Compare 0.9 s and 1.9 s.

**Wildfire Relay** — the two passes went in in 0.075 s from wind-ups that held; the leap's top snapped in on one frame.
Now each runs into the next (0.10 s passes). Compare 0.5 s and 1.5 s.

**Hearthguard** — the leap snapped up in 0.045 s and both wind-ups held (0.11, 0.058 s); now they run through.
Unsure: the point still moves very fast around the plunge (1.0 s) and the tear (1.5 s); it reads as a fast sweep to me.

**Item** (everyone's) — the bottle flicked up in 0.06 s from a pose held 0.04 s; now the swing back runs into a 0.10 s
flick and the hand gives a little after the throw. (Not in compare: the film page can't play an item.)

**Finishers** — Crescent Reap (Cinder Wheel's) ends a little lower. Oathbreaker (Three Cuts') still ends tall on his toes
on purpose (that is the move). Before a finisher there is a short held pose (0.32-0.35 s on Sunbreaker's and Wildfire's):
it is the finisher's charge-up, so it is named as an exception.

**The study's open question: Crossfire's low landing.** Compare group "Crossfire landing: now vs higher chest, bent knee".
Both sides are the new Crossfire; the right one has the chest higher (lean 6 instead of 12), the hips 2 higher, the lead
foot further out and the back knee low. Step to about 19.1 s. Your pick: keep the left (now) or take the right.

## Simon (step 4) — js/anim62-simon.js

Simon stays quick: his wait is a short glide back with the point drawn in; after the hit the point flicks on and he glides
out of it, with a light knee at the end (2-3 px), never a heavy sink. Left alone: the teleport cuts (Coup, Rend, Expose,
Death Spiral, Last Curtain), pair moves, Lock Horns.

Failures over his 22 tracks, before → now: check 2 18→8, check 4 15→13, check 5 17→7. Everything still failing is a move
left alone or a named exception.

- **Passata** (masked and unmasked): the glide wind-up held 0.11 s, a 0.03 s gap on the ballestra, and the axel landing
  froze 0.12 s then the point rose back to level. Now: the glide back sinks and draws the point in, 0.12 s release; the axel
  lands, the point flicks on down through the cut and the knee gives before the flourish. Carry on the last hit 3.7 → 9.1.
  Compare 0.40 s and 2.06-2.28 s.
- **Passata (first string)**: the fleche and passata sotto get their wind-ups' full time; the dive carries into the floor
  and the low pose is seen. Compare 1.72-1.84 s.
- **Remise**: a still 0.21 s hold, and the same point path as Passata and Waltz. Now its own wind-up: the point drawn in
  high by his cheek, then brought down into line (0.13 s release). The spin cut's knee gives before the flourish.
  Compare 0.50 s and 1.46-1.56 s.
- **Tierce**: the ballestra's gap closed (0.12 s release); ends with Passata's axel landing.
- **Feint**: the true thrust 0.12 s; carries further under, the low pose seen. Unsure: whether a 2 px sink under the
  already-deep passata sotto reads as "light".
- **Blade Waltz**: a new opening. As he sinks, the blade is lifted round over his head and brought down into the glide
  thrust on "ONE" (0.15 s release). The landing behind now flows into the release. **The most visible change: judge it by
  eye** (compare "Simon: Blade Waltz, the opening").
- **Crescent Veil**: the rising cut's wind-up uses its held time; the hop lands on a bent knee before he settles.
- **Estoc**: the draw used to run between two nearly equal poses; now it starts taller with the point further out, he
  sinks and draws the point back, then a 0.13 s thrust that sends the hips past and down. Compare 0.44 s and 0.66 s.
- **Arabesque**: the blade is raised behind his shoulder over the 0.11 s it used to be held still. (The camel spin still
  measures as still: its turns are drawn mirrored by the screen, not by the pose.)
- **Fleche**: the stop digs in deeper. Unsure: the low point only just passes.

**Not fixed, a suggestion:** when Simon's blade swings down past the floor (the rising cut, a spin's wind-up) the drawing
keeps the point off the floor by flipping it from behind him to in front in one picture (`duelAng` in js/duelist.js).
Shortening the blade there instead would remove those flips. It changes his drawing everywhere, so it is left for a yes.

## Tess, Celestia, Sophie (step 5) — js/anim62-party.js

Failures over their solo moves (before → now; checks 1 / 2 / 3 / 4 / 5), with the meter following Tess's bow hand,
Sophie's casting hand and Celestia's staff head:
- Tess: 25 / 3 / 18 / 13 / 21 → 14 / 3 / 1 / 16 / 11
- Sophie: 7 / 14 / 13 / 11 / 14 → 3 / 3 / 2 / 4 / 1
- Celestia: 10 / 10 / 5 / 9 / 10 → 9 / 3 / 1 / 7 / 1 (her songs: the meter doesn't yet follow a song's beats, so some
  of her "still" readings are false; her helper's song-aware measure passes Lantern Toll)

**Celestia.** Every toll of the lantern was a 0.04-0.06 s snap, then the staff stopped dead, and the endings had no low
point. Now each toll: the staff lifts over 0.2 s with her weight going back, strikes in 0.11 s, then carries down through
with the knees giving and the weight going forward, on every beat. The send, raise, Dazzle and Daybreak finishes each have
their own wind-up, contact, carry and low pose, and she sinks a little before going home.
- Compare (Lantern Toll): the first answer (the staff used to snap and freeze; now it rises, strikes, tips down on bent
  knees) and the send at the end (it swings over, carries forward and dips).
- Lantern Comet: the calls are softer, she gets a ready pose, and the last beat is a conductor's gesture.
- Left: Lullaby's slow rocks stay slow (it is a lullaby). Unsure: Sanctuary (still 0.31 s near-still, a small low point).

**Sophie.** She now gathers low and close and rises into the first press. As a spell builds the book rises and her hands
move apart and up, each element its own way (frost forward, earth low, wind up, storm up and back); each press lands in
0.11 s and her hand follows the spell out with a small dip of the hips. Each finish has its own wind-up, contact, carry and
low pose; the ending is a small curtsy-like bob before home. She stays light: face, book and ribbons read as before.
Storm Lattice's long hold now creeps upward in three steps instead of standing still.
- Compare (Frost Lance): the first press (the hand sat still about 0.35 s; now it rises out of the gather) and the lance's
  release (a three-step push, then the knees give).
- Left: Wisp Bolts' second throw (a flurry), Spiral Weave's strands (a volley), Chain Spark's flings (a burst).
  Unsure: Riptide still ends high.

**Tess.** The bow used to be up and level for the whole draw, so only the string hand moved, nothing carried on after the
loose, and there was no low point. Now she takes the arrow with the bow low and tipped; the draw starts from there (bow
lower, bow arm bent, hips forward) and rises to level as the string comes back; a long draw creeps instead of freezing.
The release stays a 0.04 s snap (plan 62 leaves her releases alone). After the loose the bow arm drifts up and the string
hand is flung back, then a knee dip before home.
- Compare (Bow Shot): 0.3-0.8 s (the bow rises from low as the string comes back) and 0.9-1.0 s (the follow-through).
- Unsure: about 15 of her shots still trace the same line into the shot (check 4): they all end in the same hold and
  release; the real difference is the draw, earlier than the meter looks. Left: Rime Coffin's breath and Snare Line's
  rope whirl (the bow hand stays still while the rest moves), Heartseeker's long kneeling aim, Hawk Dive's hang in the
  air. Shots from a deep crouch or kneel (Gore Shot, Pop Fly, Stoneskin, Mist Veil): the shot itself is the low point.

## Pair moves (step 6) — js/anim62-pairs.js

Crossfire is step 1; Last Ember and Twin Embers stay as they are. Failures over the nine pair moves and their partners
(before → now; checks 1 / 2 / 3 / 4 / 5): 11 / 10 / 5 / 5 / 9 → 9 / 3 / 4 / 5 / 3. The three enemy pair moves aren't
read by the meter (see the plan); they were judged on film.

**Firestorm.** Before: Ash held the sword up still for about a second before Sophie's bolt landed in it, and didn't move
when it did; at the top of his jump he hung still 0.68 s, then coiled in 0.16 s; no low point after the strike. Now the
sword goes on up while he sinks under it, he drives up onto his toes as the bolt lands, its weight presses him down, then
he lifts (the same reach, give, lift as Simon's catch in Crossfire). The coil fills the whole hang, the drop takes 0.13 s,
and he lands 4 lower before hopping home. Sophie's bring-downs come down in 0.11 s instead of 0.08.
Compare 11.25-11.36 s (the catch) and 18.62-19.05 s (the landing). Unsure: the bolt's flash covers him about 0.3 s after
the catch and the camera is in the sky for most of the sink, so the give may be hard to see.

**Sunfall.** Before: he stood at ready 0.8 s while she shot, small gaps before his first two cuts, went up the leap in one
pose, held still 1.1 s behind her last arrow, and his landing snapped in 0.05 s. Now he leans into the dash over her second
shot, tucks all the way up the leap, sinks low behind her last arrow while she draws (her draw fills the wait), and the
landing takes 0.12 s with a low point. Compare 7.0 s and 17.9 s. Unsure: a 0.42 s still is left at the start of the aim.

**Dawnbreak.** Before: a 0.45 s still before his first swing; the sword held up still about a second while the sun rose,
then swung back in 0.1 s; no low point on his last cut; Celestia stood still 0.66 s before her heal. Now he draws the sword
back as he runs in, sinks under the beam (which stays upright), swings it back over his head in 0.3 s and down in 0.13 s;
the last cut carries down to a low point; Celestia lifts the lantern through the whole wait and comes down through her
knees. Compare 15.3 s and 15.75 s.

**Celestia's tolls in pair moves** (Dawnbreak, Great Bell, Night Hunt, Tide Hymn): they lifted in 0.08 s and struck in
0.08 s after a still hold; now the lift starts as the last toll ends and the strike takes 0.11 s, as in her own songs.
That is the only change in Great Bell and Night Hunt.

**Arrowstep.** Simon's waits between steps (0.3-0.55 s at ready, then a 0.08 s wind-up) now fill with the wind-up; the fan
cut comes straight off the last blink; the wall dives and the fan cut carry further down; the ballestra uses his carried
follow-through. Tess's turn shots draw over the whole turn. Compare 5.6 s and 12.5 s.

**Rime Spiral.** Sophie's casts held still 0.3-0.8 s, then cast in 0.08 s; now she gathers low over the whole wait and
casts in 0.11 s, and comes down off the ice pillar onto bent knees. Compare 8.6 s and 12.8 s. Unsure: her hand still
arrives about 0.5 s early in two waits.

**Thunderline.** Sophie's calls rise into the bolt (she held the book up 0.22 s then slammed in 0.08 s); her last
bring-down has a low point; Tess raises the bow through the wait and her lightning swings sweep in 0.12-0.18 s with no gap.
Compare 4.6 s and 8.6 s.

**Tide Hymn.** Each whip winds up straight into a 0.11 s crack (it held, then cracked in 0.08 s); Sophie sinks after
shutting the book. Compare 4.9 s and 5.3 s.

**Enemy pairs.** Tickbird: the Tusker's head follows the bird in and it dips under the bird's weight as the feet touch
(it used to crouch before the bird arrived). Bank Shot and Wedge and Wheel: the Sackhead's catch of his wheel takes 0.12 s
(it snapped in 0.02 s) and the wheel's weight carries his hands and hips down before he hooks it on his back. Unsure: the
compare clips' times for these three are estimates and may need nudging.

**Left on purpose:** the title-card stills (Arrowstep 0.8 s, Great Bell 0.35 s, Tide Hymn 0.4 s) where the names burn in;
Firestorm's four dash passes (blinks, like Blazing Rush); Dawnbreak's flurry and Sunfall's rain hops (no room for longer);
Sunfall's 1 s still is the shot from above; Tess in Thunderline is mid-air between two blinks.
**Not done:** Night Hunt's own moments (the arrow out of the quiver, the light thrown back to the lantern) for check 6;
check 7 was looked at only for Firestorm's catch, Dawnbreak's beam and Sunfall's aim.

## Sword and weapon foes (step 7) — js/anim62-foes.js, -a.js, -b.js, -c.js

The meter now reads the enemies (it skipped every enemy blow before, because all of them are blows the party guards).
Each weapon foe leads with what it strikes with (tools/lead62.js: sword and lance points, hammer faces, bell mouths, the
Stranger's lantern, the Dancer's fan tip), and the people among them have their hips read from their body (how far the
hips drop), not from the middle of the drawing, which a raised weapon moves. A strike made of two keys (speeding up, then
carrying on evenly into the hit) is now read as one release; that changes one party reading, Simon's Fleche (0.1 → 0.24 s),
left as it is.

All 26 weapon-carrying foes, 185 moves. Failures by check (1 / 2 / 3 / 4 / 5), plan 61 → now:
53 / 116 / 67 / 32 / 102 → 17 / 37 / 33 / 15 / 2. Moves with hits that pass all five: 10 → 89 of 150 (after the sword-jump
fix below; before it, 24 fails on check 4 and 82 passing all five).
Tables: docs/anim-pass/motion-62-foes-start.csv (plan 61) and motion-62-foes.csv (now).
Clips: tools/compare.html, Plan 62 group (Rival:, Ash Pilgrim:, Stranger:, Smith:, Knight:, Lancer:, Dancer:, Foe:).

### The rival, the Stranger and the Ash Pilgrim — js/anim62-foes-a.js

Fails by check for the three of them (40 moves measured): check 1 (still wait) 22 → 3, check 2 (wait, then a short
release) 32 → 9, check 3 (going on past the hit) 27 → 11, check 4 (jumps and turn-backs) 18 → 14, check 5 (a low point
at the end) 31 → 1. Every fail left is named below, under the move it belongs to.

All changes are in `js/anim62-foes-a.js`. Hit times, guard windows, hit counts, damage, targets, plans, slow motion and
all the old poses are as they were. `?kit=61` shows the old version. Times below are seconds from the start of the move.

How each one should feel: the rival and the Stranger are quick (a short gather, a sharp stop, a small rise after). The
Ash Pilgrim is heavy (slow to rise, slow to sink, the sword's weight pulling him down).

#### The rival

**Lightning Cross** (rvFlash)
- Before: he crouched for each pass and then held still about 0.3 s. The final flick took 0.04 s, then he stood up.
- Now: the crouch keeps creeping in until each pass. The flick takes 0.10 s and carries on down past his side, and his
  knees give before he blinks home.
- Why it feels different: the passes now come out of a crouch that is still moving, and the flick has weight behind it.
- Compare: 0.35 (was still, now still gathering), 2.03 (the low point after the flick).
- Unsure: the two passes are still 0.05 s on purpose (they are blinks). That is why checks 2 and 4 still fail here.

**Crescent Fang** (rvWave)
- Before: each of the three throws had its wind-up done early, then held 0.2-0.35 s, then thrown in 0.05 s.
- Now: each wind-up runs straight into a throw of 0.11-0.12 s.
- Why it feels different: the throws come out of the gather instead of starting from a stop.
- Compare: 1.0 and 3.2.
- Unsure: the meter can't read this move (its hits are when the fire reaches them), so it shows no fails before or after.

**Skylark** (rvLeap)
- Before: the flip landed and the cut went in in 0.06 s. The step before the moonsault cut was done early and waited.
- Now: the flip comes straight down into a 0.12 s cut that carries on forward. The step runs into a 0.10 s cut.
- Why it feels different: the cut is part of the landing, not added after it.
- Compare: 1.0 and 1.62.
- Unsure: the sword flips from one side of him to the other in one frame while it trails on the floor (1.53). That
  comes from the rival's drawing rule that keeps the blade above the floor (`rvAng` in rival.js), which I couldn't
  touch. Same in Golden Wheel, Three-Star Cut, Your Move, Kingfisher, Comet Tail, Twin Suns and Sunbreak (most of the
  check 4 fails left).

**Half Moon** (rvFeint)
- Before: the opening didn't quite match Lightning Cross's, and the plunge's wind-up held 0.27 s before a 0.05 s drop.
- Now: the opening gathers exactly as Lightning Cross's does now, so the fake still matches it frame for frame. The
  plunge runs into a 0.12 s drop, and he sinks onto the blade.
- Why it feels different: the fake still works, and the real blow lands with his weight on it.
- Compare: 0.5 (should look the same as Lightning Cross at 0.5), 2.12 (the sink).
- Unsure: nothing.

**Heartstopper** (rvKiss)
- Before: he leaned in for the wink and held still 0.45 s. The three thrusts went in at 0.04-0.05 s from stops.
- Now: he keeps leaning in through the wink. Each thrust takes 0.11-0.12 s. The second draws back a little and drives in
  again. After the last one he goes low before standing.
- Why it feels different: the lean builds to the thrust, and the last one ends in a real stop.
- Compare: 1.0 (leaning, not frozen), 2.46 (the low point).
- Unsure: the first hit is the flick with his free hand, so the sword point (what the meter follows) doesn't move on
  after it. Check 3 fails for that reason only.

**Sunbreak** (rvLine)
- Before: he stood still about 0.8 s, sword in the floor, while the fire ran to them. Then the backhand came after a
  0.24 s hold.
- Now: he leans back and wrenches at the sword all the while the fire runs. The backhand out of it takes 0.12 s, and he
  settles low.
- Why it feels different: you can see him straining to pull the sword out, so the backhand looks like it bursts free.
- Compare: 2.2 (was still, now pulling), 3.32 (the low settle).
- Unsure: the sword flipping from side to side on the floor (see Skylark).

**Spark Snap** (rvCounter)
- Before: his hand went up and held 0.4 s, then snapped in 0.03 s.
- Now: the hand rises over the whole wait, snaps in 0.11 s and flicks on. He dips a little with the wink.
- Compare: 0.3 and 0.89.
- Unsure: the bolt from the sky is what hits, not his sword, so the sword point hardly moves after (check 3). That's
  expected.

**Starfall Waltz** (rvUlt)
- Before: the finale held still 0.35 s in the air, then dropped in 0.05 s, and he stood straight up after.
- Now: he keeps gathering the whole time he hangs over them, drops in 0.14 s, and sinks under the cut. The landing cut at
  3.7 carries on forward.
- Compare: 5.3 (hanging, gathering), 5.73 (the low point).
- Unsure: the five cuts from every side are blinks and stay 0.05 s (checks 2 and 4).

**Golden Wheel** (rvWheel), **Three-Star Cut** (rvStar), **Your Move** (rv2Yours), **Twin Suns** (rv2Twin)
- Before: each wind-up was done early and held 0.1-0.35 s, then each cut went in at 0.045-0.06 s. The last cut stopped
  dead, and he stood up from it.
- Now: every wind-up runs into a cut of 0.10-0.12 s. The last cut carries on, and he sinks under it before he rises.
  Three-Star's overhead is now a rise onto his toes instead of a held breath.
- Why it feels different: the strings flow from one cut to the next instead of stop, snap, stop.
- Compare: Golden Wheel 2.3 and 5.53; Three-Star 2.6 and 2.99; Your Move 1.3 and 1.61; Twin Suns 1.1 and 3.74.
- Unsure: Your Move's finish is still held a beat too long on purpose (it's the joke). Twin Suns' two ember hits
  (1.9, 2.9) are the ember's, not his sword's, so check 3 fails there. Golden Wheel and Twin Suns open with nearly the
  same path into the first cut (check 4).

**Sunfall** (rvSun)
- Before: the drop came after a 0.16 s hold, took 0.06 s, and stopped dead.
- Now: it takes 0.12 s, the blade goes on, and he sinks under it.
- Compare: 2.7 and 2.99.

**Comet Tail** (rv2Comet)
- Before: the rise held 0.11 s first. The heel drop went in at 0.07 s, and the point at the end held 0.22 s first.
- Now: each runs into a 0.10-0.11 s strike. The heel drop's landing carries on, and he dips as the trail arrives.
- Compare: 1.5 and 2.99.
- Unsure: the last hit is the comet trail reaching them while he points, so his sword doesn't move on (check 3). The
  sword flipping from side to side on the floor (see Skylark) is check 4.

**Kingfisher** (rv2King)
- Before: the two scabbard hits went in at 0.04 s. The cut after the catch went in at 0.05 s.
- Now: the scabbard hits take 0.10 s each. The wind-up for the cut starts the moment he catches the sword, and the cut
  (0.10 s) takes him down into his knees.
- Compare: 0.85 and 2.36.
- Check 6: the catch is at 2.02, and the falling sword aims at where his hand really is at that moment. I didn't move the
  catch key, so the sword still lands in his hand.
- Unsure: the sword flip on the floor near 0.76 (see Skylark).

**Thunder Road** (rv2Road)
- Before / Now: only the end changed. He goes down low behind them before he sheathes, instead of straight up.
- Compare: 2.85.
- Unsure: the first hit is the bolt running up the line, and the ride in is a blink. Both stay as they were (checks 2, 3).

**Birdcage** (rv2Cage)
- Before: between the bars stepping in, he leaned on the pommel and held still 0.37 s. His hand then waited on the hilt.
- Now: his weight shifts further onto the pommel over each whole step. The hand goes to the hilt later so it doesn't wait.
  The last cut takes 0.11 s, and he settles low.
- Compare: 1.3 and 3.68.
- Unsure: the 2.5 hit is a bar, not his sword (check 3).

**Heaven's Applause** (rv2Applause)
- Before / Now: only the bow changed. It goes deeper as the bolt comes down.
- Unsure: all of this move's fails stay, and they're meant to. The cuts from every side are blinks, he goes up off
  screen, and the still bow before the bolt (0.57 s at 6.6-7.15) is the joke.

**Not changed**: Ember's Cut (rvEmber). The ember does all of it, and his body doesn't strike.

#### The Ash Pilgrim

**Shoulder Drop** (pgDrop) and **The Long Road** (pgRoad)
- Before: the slab hit the ground and stopped dead.
- Now: it slides on along the ground a little under its own weight, and he sinks with it.
- Compare: pgDrop 1.6 and 1.75; pgRoad 4.1 and 4.25.

**Millwheel** (pgMill)
- Before: after the first sweep he held still and then hauled the back sweep in 0.24 s. The last sweep ended standing.
- Now: the first sweep carries round, and he sinks to haul it back in 0.16 s. The last sweep's weight takes him down.
- Compare: 1.85 and 2.9.

**Yoke Spin** (pgYoke)
- Before / Now: only the stop changed. He stops the spin with his knees, deep.
- Compare: 2.68.
- Unsure: hits 2 and 3 land mid-spin at an even speed (releases 0.25 and 0.21), so check 2 still fails. That's the spin.

**Grave Marker** (pgGrave)
- Before / Now: the haul runs straight into the rip (0.12 s instead of a 0.04 s hold, then 0.10 s).
- Check 6: the throw and the grab are untouched (the grab key stays 0.38 s before the second hit, which is when the
  thrown sword is taken back into his hands).
- Unsure: the first hit is the thrown sword landing, so checks 2 and 3 fail there. That's expected.

**Ember Grind** (pgGrind)
- Before: after the up-cut the sword came back across his neck, and he walked home standing tall.
- Now: his knees take the sword's weight as it comes down onto his neck.
- Compare: 2.59.

**Shake Off** (pgShake)
- Before: he stood on the planted sword still 0.56 s.
- Now: he keeps leaning his weight onto it over the wait.
- Compare: 1.0.
- Unsure: the three hits land inside a steady shudder (0.2 s each), so check 2 still fails. It's a shake, not a blow.

**Dirty Thunder** (pgThunder)
- Before: the sword was held up high and still before the bolt. After each bolt the blade stopped dead, and he ended
  standing.
- Now: the sword gets to its highest point just as the bolt strikes. The shock sinks him, and he brings it straight
  down. Between bolts he comes up off the grip and leans in again for each. The last bolt drives him lowest.
- Compare: 1.5 and 3.04.

#### The Stranger

**Verse, The Last Hymn, Procession, The Vigil** (vgVerse, vgHymn, vgProcess, vgVigil)
- Before: he held the lantern still for 0.7-1.0 s before the first note. Each note was then a 0.3 s drift. After the song
  he stood straight up.
- Now: the lantern is taken back over the whole wait and beaten toward them on each note in 0.12 s, swinging on after
  it. He bends over it a little before he stands. Each song moves it its own way: Verse swings it forward, the Hymn
  pushes it out at them (up on his toes first), Procession lets it down with each lantern (reaching up into the dark
  first), and the Vigil lifts it on each note as their lanterns go up.
- Why it feels different: each note has a beat you can see, and the songs look different from each other.
- Compare: Verse 1.2 and 1.75; Hymn 1.8 and 2.45; Procession 1.9 and 2.55; Vigil 4.8 and 5.45.

**What the Light Keeps** (vgUlt)
- Before: he held the lantern still 1.1 s while the souls rose into the rafters. The small lanterns drifted down. The
  great ones held 0.5 s and then came in at 0.08 s.
- Now: the lantern rises and swings back through that whole time. The small lanterns are swept down one by one in
  0.12 s. Each great one is called with his arm over the whole wait, and his hand carries on after. He sinks over
  the lantern as he shuts it.
- Compare: 4.2 and 10.0.

**Window Light, Keeping, A Kindness** (vgWindow, vgKeep, vgKind)
- Before: he tipped the lantern and held it 0.5 s (Window). He held still 1.1 s while the ember was drawn out (Keeping).
  His hand waited on their shoulder 0.4 s (Kindness).
- Now: the tip, the draw and the reach each run over the whole wait into a 0.12 s finish, and he bends after.
- Compare: Window 2.2 and 2.6; Keeping 2.5 and 3.4; Kindness 2.9 and 3.4.
- Unsure: Kindness's first hit is the heal pouring in on its own, with nothing to strike, so checks 2-4 fail there.

**Lights Out, Wick, Vault** (vgDark, vgWick, vgVault)
- Before: each swing's wind-up held 0.3 s before a 0.06 s blow.
- Now: each wind-up runs into a 0.12 s blow, and the staff carries on lower. Wick's flame keeps being drawn out until
  the first crack starts.
- Compare: Lights Out 2.0 and 2.4; Wick 1.9 and 3.1; Vault 1.9 and 2.1.
- Unsure: in Lights Out he walks through the dark before the first swing, and the game places him there (0.56 s at
  1.2-1.75 looks still to the meter). In Wick the crack is the whip in his free hand, so the lantern doesn't carry on
  after (check 3). Check 4 there is a near-copy of a path the meter flags.

**Not changed**: Censer (vgCenser). The whirl is all effects, and it has no measured hits. All Souls (vgDesp): it is posed
by the game itself and its hits are re-timed while it runs, so nothing in this file can move it safely. It fails all
five checks, the same as before.

### The Smith, the Storm Dancer, the Thunder Knight and the Lancer — js/anim62-foes-b.js

Code: js/anim62-foes-b.js. Behind `ANIM62`; `?kit=61` shows them as plan 61 left them. Hits, guard windows, hit counts,
damage, targets, the moves' own plans and slow motion are unchanged (the hit guard in js/anim62-foes.js reports nothing).

**Fails by check, plan 61 → now** (38 measured tracks, the four foes): check 1 19 → 5, check 2 31 → 12, check 3 20 → 10,
check 4 8 → 6, check 5 26 → 0. Tracks passing all five: 0 → 19. What is left is listed at the end, with the reason
for each. Check 6 (the Thrown Fan) was read in the code. Check 7 (effects hiding the body) was not judged by eye.

How the four move now:
- **The Smith is heavy.** After a big blow he takes the hammer's weight: he sinks lower than the blow, then rises slowly.
- **The Storm Dancer is quick.** Each cut takes 0.10 to 0.12 s, starting the moment the wind-up arrives, and her knees give a little after it.
- **The Thunder Knight moves like Ash in armour.** At each of his thunder moves he flashes, then waits while you count to the thunder. During that count he now keeps sinking and drawing the sword back; before, he stood like a statue. The count fills whatever time the storm gives: 1.5, 1.0 or 0.5 s.
- **The Lancer is quick.** His wind-ups lead straight into the throw or thrust, and he lands his weight after it.

All times below are seconds into the move.

#### The Ember Smith

**Smith's Rhythm**
- Before: after the third strike he stood up out of it at once.
- Now: after the third strike he sinks 5 lower than the follow-through. Then he picks up the anvil and goes home on the same beat.
- Why it feels different: the big strike seems to weigh something.
- Compare: 3.3 (the strike) and 3.9 (the low point).
- Unsure: nothing much.

**Anvil Kick**
- Before: after the hammer came down on the anvil, he yanked it back while standing up.
- Now: he sinks under the hammer first (4 lower), then yanks the anvil back.
- Compare: 2.5 and 3.1.
- Unsure: the first hit is the anvil sliding into their shins. Its readings are about the anvil, not his body, so they are left.

**Horseshoes**
- Before: his throwing arm stopped dead when he let go of the shoe and stayed still while it flew. After the second shoe he stood still. Before the bat's follow-through there was a short pause.
- Now: the arm keeps rising while the shoe flies, and his body follows the second shoe. The bat's follow-through starts at once, and he sinks under it.
- Compare: 0.9 (the toss) and 1.1 (the arm still rising).
- Unsure: the meter reads the hammer, which this move doesn't use until the bat. So it finds the same path as Tongs.

**Rivet Shot**
- Before: after the last rivet he went straight home.
- Now: after the last rivet he sinks before he stands.
- The knocks stay quick taps (0.08 s). The rivets come on an even beat, and that beat leaves no room for a longer swing.

**Spark Shower**
- Before: after the strike he leaned back to watch and stood still for 0.65 s while the sparks fell.
- Now: his head and the hammer follow the sparks down the row. At the end he bends right down to the anvil to pick it up.
- Compare: 1.9 and 2.4.
- Unsure: the "hits" are sparks landing, not his blow, so the meter's after-hit and path readings mean little here.

**Bellows Kick**
- Before: with his back to them he braced and stood still between the three flames.
- Now: each flame rocks him back a little, and he digs in again for the next one. He bends right down for the bellows at the end.
- Compare: 1.9 and 2.1.
- Unsure: the rock is small. It is the flames that strike, not him.

**Casting**
- Before: the hammer went up and paused at the top. After the smash he stood up at once.
- Now: the hammer comes straight down in 0.12 s, and he sinks under the smash before he shoulders the hammer.
- Compare: 2.6 and 3.15.
- Unsure: the pour takes 0.3 s. That is the speed of tipping a heavy ladle, so it stays.

**Tongs**
- Before: his lunge got there early, and he held the open tongs at their weapon for 0.22 s.
- Now: the reach goes out over the whole wait, and the last of it closes the jaws (0.12 s). He hauls back with his hips lower.
- Compare: 1.3 and 1.8.
- Unsure: nothing much.

**Draw the Blade**
- Before: after throwing the broken blade away, he stood up and left.
- Now: he stoops (7 lower) before he shoulders the hammer.
- Compare: 3.5 and 4.3.
- Unsure: whether a stoop suits him there, or whether he should stand tall in anger.

**Slag Wave**
- Before: his knee came up and held still for 0.1 s before the kick.
- Now: the kick goes straight from the top of the knee (0.12 s).
- The hits are the slag wave reaching them, so the meter's readings for them are about the slag.

**Masterwork**
- Before: each ring's strike sat on the blade. With his back to them he stood still for 0.3 s. The cut came from the coil in 0.08 s. The second and third sweeps stopped where they cut.
- Now: the hammer comes up off the blade after each strike, ready for the next tap. While his back is turned he sinks and the blade tips back. The cut takes 0.12 s. Each sweep carries on past the one it cut. After the last sweep he sinks under the blade's weight before it cools.
- Compare: 5.3 (the turn) and 7.15 (after the last sweep).
- Unsure: the turn is meant to happen in slow motion. The sinking during it may change how that moment reads.

#### The Thunder Knight

**Thunder Cleave**
- Before: at the flash the sword went straight up and stayed still through the whole count (up to 1.1 s).
- Now: through the count he sinks 4 and the sword tips back behind his head, so the swing comes from further back. When the swing starts and how long it takes are unchanged.
- Why it feels different: the count is now visible as tension building. It no longer reads as a pause.
- Compare: 1.0 (the flash) and 2.3 (just before the swing).
- Unsure: the stillness may have been helping players count. The sword is still up the whole time and the swing starts at the same moment, but it is worth a look at the near and overhead storms too.

**Banner Strike**
- Before: he stood bent over the planted pole through the whole count, then stepped back at the last moment.
- Now: he steps back as soon as the pole is planted. Through the count he braces, looks up and lifts his sword hand. When the bolt jumps across, he flinches further back.
- Compare: 1.3 and 2.4.
- Unsure: nothing much.

**Iron Sweep**
- Before: between the first heave and the downward cut he held the sword straight up for 0.47 s.
- Now: he sinks under it and the sword tips further back. After the last heave the sword comes over and down in front of him, and he sinks with it before he stands.
- Compare: 2.2 and 3.8.
- Unsure: the point still skids along the floor for a frame or two as the dragged sword swings under him. That comes from the code that stops the point at the floor, not from the poses.

**Gauntlet**
- Before: there was a small pause before the grab.
- Now: no pause. As the shock runs into them, his weight goes down onto their arm.

**Sky Splitter**
- Before: the levelled sword was held still through the whole count (up to 1.65 s).
- Now: he sinks back behind the sword and draws it in close, like a cue drawn back, while the light runs up the blade. The bolt kicks the sword back (0.10 s), the point rides up, and the run in fills the time to the cut.
- Compare: 1.0 and 2.6.
- Unsure: the draw-in is 14 pixels over the long count. At an overhead storm the same draw-in happens in a quarter of the time.

**Visor Glare**
- Before: he bowed his head and stood still, then waited a little more.
- Now: he sinks and draws the sword back while the slit dims. His head snaps up into the glare and is thrown back by it, then bows again lower before he stands.
- Compare: 0.5 and 1.05.

**Twice-Struck**
- Before: the sword was raised over his shoulder and held still through the count. After the second cut he went home from up there.
- Now: through the count the sword goes further back and he sinks. After the second cut the sword comes over and down in front of him, and he sinks with it.
- Compare: 1.5 and 3.0.
- Unsure: the point skids along the floor for a frame, as in Iron Sweep.

**Rolling Peal** (ending only)
- At a near storm the thunders land while he is still pointing, so more poses there would make him jump. Only the ending changed: after the last thunder the sword dips and he sinks before he stands.

#### The Scaled Lancer

**Breath Lance**
- Before: he held still between the three bursts of fire.
- Now: between bursts he draws breath (the lance drawn back a little), and he pushes each burst out. After the last one he sags, spent, before he stands.
- Compare: 1.6 and 2.5.

**Fire Line**
- Before: the wind-up held still before he scored the ground. Then he froze in the scoring pose for 1.25 s while the line ran.
- Now: the wind-up goes straight into the score. He sinks onto the lance, his head follows the line along the row, and then he rises.
- Compare: 1.3 and 2.6.
- Unsure: the hits are the line flaring under them, not his blow. The meter reads them as a slow release.

**Skewer Toss**
- Before: the lance was drawn back and then held still.
- Now: the draw fills the wait. When he slams them down behind him, his hips go right down under the throw.
- Compare: 1.1 and 2.0.

**Pin**
- Before: the spear was held up still for 0.26 s, then thrown in 0.08 s.
- Now: the draw back fills the wait and the throw takes 0.12 s.

#### The Storm Dancer

**Opening Step**
- Before: the baton was raised and held, then came down in two jerks with a pause between. The fan then snapped open in 0.04 s.
- Now: she coils (the baton further back, a little lower), and it comes down in one 0.12 s stroke and carries on down. The fan snaps open in 0.12 s, and she gives at the knee before she spins away.
- Compare: 0.95 and 1.2.

**Thrown Fan**
- Before: after the throw she stood still in her follow-through for 0.45 s while the fan flew. Her yank paused between its two pulls.
- Now: her free hand goes after the cord as the fan flies. The yank is one pull. After the catch she snaps the fan open and sinks under it.
- Check 6: the fan starts at her drawn hand and comes back to it, because the effect reads her pose.
- Compare: 1.5 and 3.0.

**Downdraft**
- Before: at the top she paused for 0.07 s, then beat down in 0.05 s.
- Now: she beats straight down in 0.12 s.

**Turn the Wind**
- Before: after each stroke the fan stopped where it struck.
- Now: each stroke carries on, and after the third her knees give before she closes the fans.
- Unsure: on the backhand stroke the far fan is the one that strikes, but the meter only watches the near one.

**Needle Wind**
- Before: she sighted along the closed fan and stood still for 0.4 s.
- Now: the fan comes down into line from above while she sights, as Simon's Remise brings his point in. The snap and the flicks take 0.10 s with no pause before them. After the last flick she sinks into the lunge.
- Compare: 0.9 and 1.25.
- Unsure: the still sighting may have been the point of the move. The fan now settles into line instead.

**Thunderclap Fans**
- Before: the swing in (0.09 s) and the clap (0.04 s) each had a pause before it.
- Now: it is one 0.24 s swing (out open, then shut on them), and she sinks into the follow-through.

**Needle Rain**
- Before: each draw back of the fan was quick and then held until the flick.
- Now: the draw back fills the time between flicks, and her knees give after the fifth.

**Kite Pass**
- Before: under the kite she swung up and hung there before each cut, and each cut took 0.06 s.
- Now: the swing up fills the time and each cut takes 0.12 s.

**Cyclone Waltz**
- Before: each wind-up arrived early and held, then the cut took 0.05 s.
- Now: each cut takes 0.12 s straight off its wind-up. The clap at the end works the same way, and she sinks into it.

**Stoop**
- Before: the dive stopped above them, then landed in 0.04 s.
- Now: it is one 0.15 s drop onto them.

**The Sky Opens**
- Before: she reached up and held still for 0.8 s before the first fan fell, and stood in each haul-down until the next fan. Before the bolt she held her aim.
- Now: she stretches higher while the first fan comes, and each haul-down carries on into her knees. Between waves, as the wind turns, she comes down low and gathers before reaching up again. Before the bolt she tightens her aim. The bolt takes 0.12 s and drives her lower before she stands.
- Compare: 4.0 and 4.5 (between waves), 9.2 and 9.7 (the bolt).
- Unsure: the gathering pose between waves was made from her numbers, not drawn and looked at.

#### Left as they are
- **Temper** (Smith): no blow, and it already moves from start to end.
- **Rust Storm** (Knight): no pose lands on the hits. His fist strikes his chest 0.3 s before each rust cloud lands.
- **Lightning Rod** (Knight), **Leaf on the Wind** (Dancer), **Refill** (Lancer): no blow.
- **The Storm Is Here** (Knight) and **Sky of Lances** (Lancer): their code writes their keys when they start, so the meter is reading keys that never play. Changing them would mean changing that code.
- **Jump, Double Jump, Burning Jump** (Lancer): the still stretch happens while he is off the top of the screen, and the 0.19 s release is his fall from up there.
- **Lance Wheel** (Lancer): the lance's spin is drawn from the clock, not from the poses, so the readings don't see it.

#### What the meter still flags, and why
- Check 1 (5): The Storm Is Here; the three jumps (still while off screen); Lance Wheel.
- Check 2 (12): things that travel after the body moves. The anvil skid (0.45 s), the flames (Bellows), the pour (0.3 s), the seam bending (0.3 s), the slag wave, and the fire line. Rivet Shot's taps (0.08 s, no room in the beat). The jumps' fall (0.19 s). The Storm Is Here, and Lance Wheel.
- Check 3 (10): the same kind of hits. Anvil, sparks, flames, pour, slag, the fan in flight, the thunder from the sky in Rolling Peal, the fire line. Also The Storm Is Here and Lance Wheel.
- Check 4 (6): Horseshoes and Tongs, and Spark Shower and Slag Wave, read the same path because the hammer is idle in all four. Iron Sweep and Twice-Struck: the point skids along the floor (the floor stop in the rig).

### The other people among the foes — js/anim62-foes-c.js

The Ash Walkers, both Bell Wardens, and the road's working people: the Rod-Bearer, the Gleaner, the Sackhead, the Quarry
Ox, the Miller, the Road Ogre, the Netter, the Sawyers, the Keg-Runner, the Lamplighter, the Brazier, the Stilt-walker, the
Hollow Mail, the Doorman, the Tamer and the Ash Painter. 100 moves measured. Failures by check (1 / 2 / 3 / 4 / 5), before →
now: 12 / 51 / 20 / 6 / 45 → 9 / 16 / 12 / 4 / 1.

These are common foes with short moves, so the pass is the clear faults only, and most of it is the same four fixes:

- **The release.** Most of their blows were a snap: 0.03 to 0.08 s from the wind-up to the hit, often after a still
  pause of 0.1 to 0.45 s. Now the wind-up runs on until the release starts, and the release takes 0.10 to 0.14 s.
- **A low point at the end.** After the last hit they used to go straight home from the height they hit at. Now the first
  pose of the way home is 3 to 4 lower (the Ogre 4), then they rise. The feet stay where they are.
- **The carry.** Where the weapon stopped dead on the hit, the pose after it now carries the strike on a little the way
  it was going.
- **The coil.** Where a pose was held still before a hit, it now keeps drawing back and sinking until the release.

How to look: tools/compare.html, the Plan 62 group, the "Foe:" clips. The left side is plan 61, the right is now.

##### Moves changed

**Ash Walker: Strike the Match.** Before: the coil arrived and held 0.21 s, then the drag-under and the cut. No low point
after. Now the coil runs right into the drag-under (0.14 s to the hit) and she sinks 3 lower before shouldering the glaive.
Compare 1.3 s (the coil) and 2.1 s (the sink). Unsure: nothing much.

**Ash Walker: Windmill, Ditch Leap, Ash Curtain, Herder's Hook.** Same kind of change: the wind-up runs into the blow (the
kick and the rip of Ditch Leap went from 0.07 and 0.05 s to 0.11), and a low point after the last blow. Compare the
second blow of each and 0.5 s after it.

**Ash Walker: Come By.** Before: she stood still 0.55 s calling the beast and 0.28 s sitting before the first pass. Now
she draws the glaive back while she calls and while she sits. Compare 0.4-0.75 s and 1.7-2.0 s. Unsure: whether the call
should stay still as a tell; it reads as waiting now, not frozen.

**Rod-Bearer: Call Down.** Before: the rod held up, then a 0.03 s zap down. Now the rod comes down in 0.1 s and he sinks
after the bolt. Compare 1.5 s and 2.0 s.

**Rod-Bearer: Wire Whip, Golf Swing.** The crack, the jolt and the swing each take 0.11 s instead of 0.03-0.05, with no
pause before; he settles low after. Compare the hits (1.2 / 1.7 s and 1.0 s).

**Rod-Bearer: Ground Fault.** Before: between strikes he held the bow 0.45 s and then stabbed down in 0.05 s. Now the bow
goes on down the whole time and the stab takes 0.12 s. Compare 1.4-1.8 s. Unsure: the rod's end stays in the ground the
whole move, so the meter still calls it a still wait (check 1). That is on purpose.

**Gleaner: Snatch the Stray, the jab in Hand Off.** The grab and the jab take 0.1 s instead of 0.04-0.05. **Pick and
Throw:** a low point after the last throw.

**Tall Bell Warden: Great Toll, Pendulum, Full Peal, Shelter.** A low point after the last blow in each (Pendulum's swings
also lost a 0.06 s pause at the end of each swing). Compare the last hit and 0.5 s after it.

**Quick Bell Warden: Ring Out.** It opened with the same strike as Bell Patter (check 4). Now its first bell comes from up
over her shoulder. Compare the first 0.95 s of both moves. Also 0.1 s releases and a low point.

**Quick Bell Warden: Bell Patter.** Releases 0.1 s with no pauses; the second and fourth taps now carry on past the hit.
Unsure: the second and fourth taps are quick doubles (0.06-0.08 s); left as snaps.

**Quick Bell Warden: Wrong Note.** Before: between notes she stood still for half a second, then sang out in 0.08 s and
stopped dead. Now she draws back through the whole beat, sings out in 0.12 s, and the bell swings on past the note.
Compare 2.0-2.7 s. **Last Peal:** the releases take 0.12 s with no pause.

**Sackhead: Millstone Fling** (low point), **Grindstone** (the whips take 0.1 s and the wind-up runs into them).

**Quarry Ox: Butt End** (0.1 s jab, no pause, low point), **Hammer Throw** and **Quarry Drive** (low point after).

**Miller: Back Drop** (the landing carries on, low point), **Seesaw** (the jab runs straight out of the cock, carries on,
low point).

**Road Ogre: Nail Driver.** Before: the club went up and held there 0.12-0.18 s before each blow. Now it keeps rising
until it comes down, and after the third blow he sinks 4 lower before prying the club out. Compare 2.9-3.2 s.
**Wide Swing** and **Batting Practice:** a long sink after (4 lower); the swat's wind-up runs into it.

**Netter: Haul, Gig** (no pause before the drive and the heave), **Cast** (low point after the pull).

**Sawyers: Crosscut, Timber.** No pause before each pull (Crosscut's first pull had 0.17 s still).

**Keg-Runner: Three on the Floor** (low point), **Fire in the Hole** (the ride carries on into them, low point).

**Lamplighter: Snuff** (the rap carries on, low point). **House Rules:** before, each sweep of the pole took 0.2-0.3 s and
stopped dead; now 0.14 s and the pole carries on past each of them. Compare 2.4 s and 2.86 s. Unsure: the meter still
reads a still wait because he turns round in place (his hands and hips barely move while his body turns).
**Light the Way:** the touch held still 0.6 s; now he bends on into it while the light gathers, and the lift carries on.

**Brazier: Hot Coal, Fire Walk** (0.1 s releases, no pause, low point after the walk), **Pour, Offering** (low point after;
the Offering's first gift handed on in 0.14 s instead of 0.22).

**Stilt-walker: Stride, Hot Feet, Iron Shoe, Pole Dance.** No pause before the stamps; Hot Feet's last stamp and the Pole
Dance stab carry on; Iron Shoe's whirl was held still 0.38 s and now keeps turning; a low point after each (his hips here
are his height on the stilts).

**Hollow Mail: Last Order.** The last cut took 0.2 s over three keys; now 0.17.

**Doorman: Slam, Knock Knock, Backdraft** (a low point after), **Doorstep** (no pause before each bump).

**Tamer: Lash** (the second lash takes 0.12 s, carries on; low point), **Fire Whip** (low point), **Whip Dance** (0.1 s cuts).

**Ash Painter: Three Dots** (no pause before each jab, low point), **Burning Line, Thrown Cloth, Crossed Out** (low point).

##### Left as they are, and why
- Hits where what lands is thrown, rolled, poured or fired, so the body's release came earlier: Quarry Drive, Flour Sack,
  Cast, Boomerang Club, Yo-Yo Roll, Burning Line, Circle, Springboard (a fall onto them), Pogo (a fall), Pour, Offering.
- Spins and sweeps where the second and third hits come in the middle of one swing: Hammer Throw, Wide Swing.
- Full Peal's first two hits: the bell rings at the end of a long pull. Bell Patter's quick doubles.
- Seesaw's second hit (the lever lies on the floor and he is thrown up off it); Batting Practice's first hit (a grab, it
  holds on); Pole Dance's kick (the meter follows his pole, not the leg that kicks).
- Deliberate stills: Three on the Floor (hands over his ears while the kegs go off), Thrown Cloth (watching it land),
  Crossed Out (looking up while the sky is crossed out), Backdraft (braced against the blast).
- Whip Dance: one reversal of the whip, which turns back on itself on purpose.
- Crosscut's low point: two people on one saw, so there is no one hip height to measure.
- Everything else in these foes already passed.

## Bosses (step 8) — js/anim62-boss-a.js, -b.js, -c.js

Every boss: the area bosses (the Shell Beast, the Frozen Bearer, the Nest Mother, the Black Sun, the Master), the road and
secret bosses (Sable, the Ink Master, Six-Shot, the Collector; the Dealer has no moves of his own), and the Shrouded Man,
the Saint, the One Wing and Nobody. Each leads with what it strikes with (tools/lead62-boss-a.js, -b.js, -c.js).

235 moves, 178 with hits. Failures by check (1 / 2 / 3 / 4 / 5), plan 61 → now:
119 / 119 / 114 / 78 / 121 → 68 / 50 / 73 / 54 / 42. Moves with hits that pass all five: 2 → 76 of 178.

| Group | Before | Now | Passing all five |
|---|---|---|---|
| Area bosses (56 with hits) | 22 / 44 / 24 / 19 / 37 | 13 / 19 / 23 / 16 / 15 | 0 → 18 |
| Sable, Ink Master, Six-Shot, Collector (71) | 49 / 41 / 45 / 30 / 55 | 10 / 2 / 10 / 9 / 8 | 2 → 55 |
| Shrouded Man, Saint, One Wing (17) | 16 / 10 / 13 / 0 / 12 | 13 / 5 / 8 / 0 / 2 | 0 → 3 |
| Nobody, four forms (34), left as he is | 32 / 24 / 32 / 29 / 17 | the same | 0 |

Two of them are left as they were on purpose: the Master (small, calm moves are his rule) and Nobody (his moves are written
when they start, by how many fighters you have, and his stillness is the point of him). Most of what still fails is one of
those two, Six-Shot's gun moves (their keys are written by their plans), or a hold where the effects do the work.

Sable's blades now turn through straight down like the rival's (js/foes/sable.js saTurn, a narrower turn of 12° either
side, because she rests with her blades low); every pose of hers that sat in that turn is set just outside it, so held
poses look as they did (the end of js/anim62-boss-c.js).

Tables: docs/anim-pass/motion-62-bosses-start.csv (plan 61) and motion-62-bosses.csv (now).
Clips: tools/compare.html, Plan 62 group (Shell Beast:, Bearer:, Nest Mother:, Black Sun:, Sable:, Ink Master:, Six-Shot:,
Collector:, Shrouded Man:, Saint:, One Wing:).

### The sword jumps (fixed between steps 7 and 8)

The rival's and the Thunder Knight's blades could jump from in front of them to behind them in one frame when the point
went down past the floor: the old rule laid the blade flat on whichever side it was nearer, and flipped it the moment it
passed straight down. Now, near straight down, the blade is drawn at its real angle and shortened so the point stays on
the floor (js/cast.js castFloorTurn; js/foes/rival.js, rival2-fx.js, thknight.js). It turns through over a few frames.
The rival's 34 resting poses that sat in that turn were set just outside it, so they look as before. Jumps in their moves:
34 → 4 (three are his teleport blinks, one is Golden Wheel's fastest whip). Clips: "Rival: Skylark, the blade turns
through", "Rival: Three-Star Cut, the blade turns through", "Knight: Twice-Struck, the point turning along the floor".
Simon's blade (duelAng) has the same flip and is still open.

### The area bosses — js/anim62-boss-a.js

The Shell Beast, the Frozen Bearer, the Nest Mother (the Hunter at her nest), the Black Sun and the Master, put through
the seven checks. All changes are in `js/anim62-boss-a.js`; the meter's leading points are in `tools/lead62-boss-a.js`.
Hit times, guard windows, hit counts, damage, targets, plans, slow motion and every old pose are as they were (new
poses all have new names ending in `62...`). `?kit=61` shows the old version. Times below are seconds from the start of
the move.

#### What the meter follows

| Boss | Leading point | Hips | Lead check (median gap to the drawing / mirrored) |
|---|---|---|---|
| Shell Beast | the point of its beak | the hind hips (haunches) | 0.4 / 8.8 px |
| Frozen Bearer | the sword's point | his hips | 0.6 / 38 px |
| Nest Mother | the near front foot's talons (her own `edge`) | her hips | 0.3 / 0.6 px |
| Black Sun | his mouth (his own `edge`) | his chest (a serpent has no hips) | 0.5 / 3.3 px |
| The Master | his sword's point | how far his knees bend | 0.5 / 14 px |

Before this step the Shell Beast's `edge()` gave two fixed points, so the meter saw its beak never move after a hit
(check 3 failed on every move). The Bearer and the Master had no point at all, so the meter used the front edge of the
drawing. The hips are not turned with the body: a boss turning round to walk home is not a sink.

The Nest Mother's talons are only her striker in Pounce, Carry Off and the landings. In Tail Hammer, Storm Breath, the
Strafing Runs and The Storm Comes Down the striker is the tail, the beak or her whole body, and the talons just hang or
stay planted. Those check 3 and check 4 fails are the meter following the wrong part (named below).

#### Totals

75 moves measured (56 with hits). Fails by check (1 / 2 / 3 / 4 / 5), plan 61 → now:
**22 / 44 / 24 / 19 / 37 → 13 / 19 / 23 / 16 / 15**, 0 page errors.
Moves that pass all five checks went from 0 to 18. Of the fails left, the Master's moves (left on purpose, below) are
5 / 10 / 8 / 4 / 10; the rest are named under their move or in the last section.

| Boss | Fails by check before | Now |
|---|---|---|
| Shell Beast | 1 / 7 / 0 / 3 / 4 | 0 / 2 / 0 / 3 / 0 |
| Frozen Bearer | 6 / 10 / 3 / 1 / 10 | 3 / 3 / 2 / 1 / 1 |
| Nest Mother | 2 / 8 / 9 / 8 / 3 | 0 / 0 / 9 / 5 / 0 |
| Black Sun | 8 / 9 / 4 / 3 / 10 | 5 / 4 / 4 / 3 / 4 |
| The Master | 5 / 10 / 8 / 4 / 10 | 5 / 10 / 8 / 4 / 10 (left alone) |

How each one should feel: the bosses are heavy. The wait can be long, the release takes 0.12-0.16 s, and after the last
blow they catch their own weight: a long sink, then a slow rise home. The Shell Beast and the Nest Mother are beasts (the
head or claws lead, the haunches sink). The Black Sun's chest is what drops. The Master stays still on purpose.

#### The Shell Beast

**Shear, Snapjaw** (sbShear, sbSnap)
- Before: the head was coiled back and then thrown at them in 0.20-0.24 s, slow enough that it looked pushed, not thrown.
  Snapjaw's first bite started 0.03 s after the coil stopped.
- Now: the coil keeps going until 0.14-0.16 s before the bite, then the bite goes in. No stop between them.
- Why it feels different: the bite is faster than the coil, so it snaps.
- Compare: Shear 2.3 and 2.5; Snapjaw 3.35 and 3.55.
- Unsure: nothing.

**Tail wheel** (sbWheel)
- Before: the last push of the spin took 0.24 s; after the wheel it stood at the same height it hit at.
- Now: the push takes 0.16 s; after the wheel it stays down low on its haunches before it walks home.
- Compare: 2.2 and 3.0.
- Unsure: check 4 still fails: the beak (what the meter follows) whips round with the spin just before the hit. The tail
  is the striker here; the head going round is the spin itself.

**Tail wheel (back)** (sbWheelR)
- Before: it held its coil still for 0.33 s before the wheel.
- Now: it keeps sinking into the coil the whole wait (lower, the tail wound further).
- Compare: 2.3 and 2.8.
- Unsure: check 4, the same head whip as Tail wheel.

**Pounce** (sbPounce)
- Before: the landing took 0.08 s. Now 0.10 s: the flight runs straight into it.
- Compare: 0.7 and 0.86. Unsure: nothing.

**Shell Pound** (sbPound)
- Before: the first and third rear-ups came down in 0.20 and 0.24 s. After the smash it rose as soon as it landed.
- Now: they come down in 0.14 s. After the smash it presses its chest further down before it rears up.
- Compare: 4.0 and 4.7.
- Unsure: check 4: the head is flung up and back right after the third blow (4.1). That is the planned bounce into the
  smash, so it stays.

**Brine shot** (sbBrine)
- Before: after the shot it started to rise straight away.
- Now: it sinks on lower over its front feet first, then goes home.
- Compare: 3.6 and 4.0.
- Unsure: check 2 still fails (0.24 s). The hit is when the brine lands; the body's throw is 0.42 s before that and
  takes 0.12 s, which is right.

**Call the Tide, Deepwake** (sbCall, sbDeep2)
- Before: after the swell went through them (Call) or after it rode the wave down onto them (Deepwake) it got up at once.
- Now: it sinks onto its haunches and then rises home.
- Compare: Call 5.3 and 5.8; Deepwake 7.2 and 7.8.
- Unsure: nothing.

#### The Frozen Bearer

**Glacier Fall** (fgFall)
- Before: the giant held its tip over its toes, then fell in 0.26 s.
- Now: it leans out over its toes for longer and falls in 0.18 s.
- Why it feels different: the tipping point lasts longer and the fall is quicker, so it reads as a tower going over.
- Compare: 2.6 and 3.0.
- Unsure: check 4: the sword's point bounces back up when it hits the floor (the jolt). That bounce is the impact, so it
  stays.

**Mere Breaker** (fgBreak)
- Before: after the last wave he stood straight up. Now: he sinks into the stamp first, then stands.
- Compare: 3.4 and 3.7. Unsure: nothing.

**Frost Crown, Coffin, The Ember Wakes, Boiling Point, Dead Calm, Steam Cut, The Last Form** (the endings)
- Before: after the last blow he went straight back to standing (or rose, under the ice).
- Now: he settles lower first, then rises. Under the ice the low point also cancels his float for a moment.
- Compare: Crown 3.7 and 4.2; Coffin 2.75 and 3.25; Ember Wakes 5.0 and 5.6; Boiling Point 3.9 and 4.4; Dead Calm 3.9
  and 4.5; Steam Cut 3.4 and 3.9; Last Form 5.0 and 5.6.
- Unsure: Frost Crown's check 2 (0.25 s) and Coffin's checks 2 and 3 stay. Crown's hits are when each icicle lands; the
  throws are 0.25-0.42 s before that. Coffin's hit is a long breath (0.5 s), with no strike to carry on.

**The Mere Gives Way** (fgGive)
- Before: kneeling with the sword in the ice, he looked up and held still about 0.5 s while the slabs came.
- Now: he rises a little to look up at the falling ice, then follows it down and braces lower over the whole wait.
- Compare: 4.3 and 5.1.
- Unsure: check 1 still fails (0.39 s, was 0.5). The sword point is in the ice and only his body can move; a longer
  lean into it made the wait stiller, not livelier, so I kept the smaller change. The end now has a low point.

**Silt Lunge** (fgLunge)
- Before: flying flat through the water, he held the swim pose 0.22 s and thrust in 0.08 s.
- Now: the glide runs on, and the thrust takes 0.12 s.
- Compare: 1.5 and 1.85. Unsure: nothing.

**Dead Calm** (fgCalm)
- Before: out of the water he coiled, stopped 0.07 s, and cut in 0.05 s.
- Now: the coil runs straight into a 0.12 s cut.
- Compare: 2.4 and 2.6.
- Unsure: check 1 stays: he is gone in the water (not drawn) from 1.3 s until he comes out, so the 1 s of stillness is
  never seen.

**Anchor** (fgAnchor)
- Before: he hung at the top, then held the dive pose 0.36 s as he fell, then landed in 0.06 s.
- Now: he straightens into the point the whole way down and lands in 0.14 s.
- Compare: 2.5 and 2.85. Unsure: nothing.

**Steam Cut** (fgSteam)
- Before: each of the two cuts came 0.2-0.24 s after the coil stopped, and went in in 0.06 s.
- Now: the coil runs on into a 0.12 s cut, both times.
- Compare: 2.6 and 3.3. Unsure: nothing.

**Thaw** (fgThaw)
- Before: the three crossing cuts went in in 0.05 s from a still run, and the first two stopped dead on the hit.
- Now: each takes 0.12 s, and the first two carry on past them.
- Compare: 8.3 and 8.55.
- Unsure: the shared carry tool turned the sword the wrong way round here (the point flicked back), so the two follow-through
  poses are made by hand: the blade keeps sweeping the way it cut. Now it passes all five checks.

**Boiling Point** (fgBoil)
- Before: he knelt and waited 0.3 s, then twisted the sword without moving his body.
- Now: the twist starts as his knee lands, and he leans his weight onto the sword as he twists.
- Compare: 1.8 and 2.6. Unsure: nothing.

**The Last Form** (fgForm)
- Before: each of the four cuts went in in 0.06 s after a held coil.
- Now: each takes 0.12 s, set off as the coil ends.
- Compare: 2.2 and 3.0. Unsure: these are his fastest cuts; 0.12 s may look a little slower than the dashes around them.

#### The Nest Mother

**Pounce** (hnPounce)
- Before: the talons stopped dead on the hit; the beak strike took 0.08 s; she sprang away without crouching.
- Now: the talons rake on past the hit, the beak takes 0.11 s, and she crouches low before she springs away.
- Compare: 1.0 and 1.8.
- Unsure: check 4 says the talons' path into the first hit is like the Strafing Runs' (where the talons just hang). The
  meter follows the talons in every move, so this is the meter, not the pounce.

**Wing Smash** (hnWing)
- Before: she went home at the height of the sweep. Now: she settles lower first.
- Compare: 1.4 and 1.8.
- Unsure: check 3: the talons stay planted during the sweep (the wing is the striker). That is right.

**Storm Breath** (hnBreath)
- Before: the head went into the breath in 0.20 s, and she stood straight up after it.
- Now: 0.16 s, and she sinks as the breath ends.
- Compare: 1.5 and 2.8.
- Unsure: check 3: the talons don't move in a breath.

**Carry Off** (hnCarry)
- Before: the throw took 0.20 s. Now 0.15 s.
- Compare: 1.85 and 2.0.
- Unsure: check 4: the talons' path matches the Strafing Runs' (see Pounce).

**Strafing Run (both)** (hnStrafe, hnStrafe2)
- Before: she turned into the breath over 0.4 s from the glide.
- Now: she drifts on the glide longer and turns into the breath in 0.16 s.
- Compare: 1.1 and 1.3.
- Unsure: checks 3 and 4: the talons are tucked up in a breath from the air.

**Eye of the Storm** (hnFunnel)
- Before: she held each bank still before a rake (0.3 s), stopped 0.14 s, then raked. The stoop's landing flared and
  slammed in 0.02 s.
- Now: she tips forward and pulls her wings in over the whole bank, rakes in 0.14 s, flares 0.12 s before the landing and
  slams in 0.12 s, then sinks low.
- Compare: 2.3 and 5.5.
- Unsure: check 3 on the landing: the talons stay planted on whoever she lands on.

**Reckoning** (hnReck)
- Before: the drop snapped down in 0.02 s.
- Now: the drop, the flare and the strike take 0.14 s together, and she sinks after.
- Compare: 2.0 and 2.5.
- Unsure: the flare swings the talons forward and back just before the hit (check 4, one turn-back), and check 3 is the
  talons planted on landing.

**The Storm Comes Down** (hnStorm)
- Before: she hung still at the top for 0.4 s before the first yank, and each yank took 0.08 s.
- Now: she keeps climbing until the first yank, and each yank takes 0.10 s.
- Compare: 1.2 and 1.6.
- Unsure: check 3: the yank is in her wings and body; the talons stay tucked.

#### The Black Sun

**Black Fangs** (blkFangs)
- Before: the rearing fall onto them took 0.20 s. Now 0.15 s.
- Compare: 3.35 and 3.55. Unsure: nothing.

**Cinder Breath** (blkBreath)
- Before: each pulse 0.08 s, and he stood straight up as the breath ran out.
- Now: each pulse 0.10 s, and his chest sinks as the breath ends.
- Compare: 2.05 and 3.5. Unsure: nothing.

**Dead Men's Swords** (blkSwords)
- Before: while the last four swords climbed, he held still 0.8 s, then dropped them in 0.20 s, and stayed up.
- Now: he coils back further the whole time they climb, drops them in 0.15 s, and sinks under them.
- Compare: 4.3 and 5.5. Unsure: nothing.

**Devour** (blkDevour)
- Before: he held 0.4 s before the first mouthful. Now he leans in the whole wait, and sinks after the last.
- Compare: 1.3 and 3.7. Unsure: nothing.

**Playing Dead** (blkAnswer)
- Before: the strike up off the floor took 0.04 s. Now 0.12 s, and he sinks after.
- Compare: 0.85 and 1.45. Unsure: nothing.

**Molten Heart** (blkHeart)
- Before: between the two pairs of beats he held still about 0.7 s, and the second beat of each pair waited 0.1 s.
- Now: his chest swells through the pause, the second beat follows straight on, and he sinks after the last.
- Compare: 1.5 and 3.0.
- Unsure: check 4 counts each beat as a turn-back (the chest throbs out and back). A heartbeat does that, so it stays.

**Ember Clash** (blkClash)
- Before: he stood up straight after the last push. Now: a low point after it.
- Compare: 7.5 and 8.0.
- Unsure: everything else about the clash is left (see below).

#### Left as they are, and why

**The Master: every move** (mtTap, mtSweep, mtBehind, mtTired, mtFlick, mtFoot, mtBasics, mtFive, mtForm, myGone,
myLine, mySpear, mySteps, myPoint, myArrows, mySwords, myFollow, myFive, myPass)
- His rule: calm, small swings, stillness on purpose, and the weight shown in the ground (the crater and the aftershocks),
  not in his body. So:
- Check 1 (the still waits, 0.3-0.5 s): standing still with the sword up before a tap is the point of him.
- Check 2 (0.04-0.07 s releases): the tap is a flick of the wrists. Slowing it would make it a swing.
- Check 3 (the point stops on the hit): he touches them and stops; they go flying.
- Check 4 (Tap and Behind You trace the same path; One Line and Ten Steps too): they are the same tap and the same draw
  cut, on purpose, by a man who does one thing well.
- Check 5 (no low point): his weight goes into the floor, not into his knees.
- The Point's 0.9 s "release" is a slow draw that ends as the cut lands far away; it is not a strike of his body.

**Moves the meter can't read (no hit the body plays)**: Plate up, Tidebreak (rising), Tidebreak (the brine falls on them
on its own), The Sea Goes Out (the water's hits), Right Itself; Nest Toss, Draw the Storm, The Marked One, Reckoning (the
miss); Takes the Sky, He was awake, Burning Wheel.

**Moves on their own clock** (left as the rule says): Black Coil, Black Comet, The Sun Comes Down. They still fail
checks 1, 2, 3 and 5 (and The Sun Comes Down 4).

**Reflection Cut** (fgMirror): the body's chop is played from its own keys in js/foes/bearer2-fx.js (fb2Feint) at a time
the plan picks, so the move's keys the meter reads never play. It still fails checks 1, 2, 3 and 5 on paper.

**Maelstrom** (sbSpin): a steady spin; the hit comes in the middle of it, so there is no release to lengthen (check 2).

**Hundred-Year Flame** (blkFlame): the fire stays on one of them for three pulses, then turns to the next. Holding the
stream on each fighter is what it does. It fails all five checks.

**Ember Clash's pushes** (blkClash): a pushing contest timed to the presses: he leans on the fire for 1 s while the hero
comes over, and each push sways him back and forth evenly. Checks 1, 2 and 3 stay.

**Last Flight** (hnLast): the final stoop lands with the talons planted on them (check 3, 1.1).

**Tail Hammer** (hnTail): the tail is the striker; the talons stay planted (checks 3 and 4).

#### Outside these files

- The Shell Beast's `edge()` (js/shellbeast.js) is two fixed points. Anything else that reads it (trails, the old meter)
  sees a beak that never moves. tools/lead62-boss-a.js works out the real beak point from its rig; the art's own `edge`
  could do the same.
- The tail wheels' striker is the tail club (sb2ClubAt in js/foes/sb2-fx.js). The meter can only follow one point per
  art, so those two moves are read by the beak.

### Sable, the Ink Master, Six-Shot, the Collector — js/anim62-boss-b.js

Sable, the Ink Master, Six-Shot, the Dealer and the Collector, put through the seven checks. All changes are in
`js/anim62-boss-b.js`; the meter's leading points are in `tools/lead62-boss-b.js`. Hit times, guard and press windows, hit
counts, damage, costs, targets, slow motion, plans and every old pose are as they were. New poses all have new names with
`62` in them. `?kit=61` shows the old version. Times below are seconds from the start of the move.

#### What the meter follows

| Boss | Leading point | Lead check (median gap to the drawing / mirrored, worst) |
|---|---|---|
| Sable | the point of her near blade (her own `edge`) | 0.3 / 16.9 px, worst 0.7 |
| Ink Master | the tip of the brush | 0.5 / 19.8 px, worst 3.0 |
| Six-Shot | the gun's muzzle | 0.4 / 3.2 px, worst 13.6 |
| Collector | the head of whatever he holds; for the meteor hammer the far hand on the rope, for the whip the hand | 0.5 / 0.7 px, worst 0.7 |

Hips for all four: how low the hips sit (`drop`, less any jump) and how far the body leans.

Six-Shot's worst gap (13.6) is a pose where the gun is in its holster and the muzzle point is drawn under his coat. The
Collector's mirrored gap is small only because his weapon rack sits behind him and fills that side.

**The Dealer has no moves.** He is passive (he deals cards; the hits come from the cards' effects), and he has no resting
pose for the meter to draw. He is not measured and nothing of his is changed.

#### Totals

84 moves measured (71 with hits). Fails by check (1 / 2 / 3 / 4 / 5), plan 61 → now:
**49 / 41 / 45 / 31 / 55 → 10 / 2 / 10 / 9 / 8**, 0 page errors, the hit-time guard quiet.
Moves with hits that pass all five checks: 2 → 55.

| Boss | Moves (with hits) | Fails by check before | Now | Passing all five |
|---|---|---|---|---|
| Sable | 19 (17) | 17 / 15 / 17 / 12 / 16 | 1 / 1 / 1 / 0 / 1 | 0 → 16 |
| Ink Master | 9 (4) | 3 / 2 / 1 / 0 / 4 | 0 / 0 / 0 / 0 / 0 | 0 → 4 |
| Six-Shot | 16 (11) | 7 / 3 / 7 / 3 / 8 | 7 / 1 / 7 / 3 / 7 | 1 → 4 |
| Collector | 40 (39) | 22 / 21 / 20 / 16 / 27 | 2 / 0 / 2 / 6 / 0 | 1 → 31 |

Every fail left is named in the last section. Sable's one is Void Return; Six-Shot's are the gun moves whose keys are
written by their plans.

How each one should feel: Sable is quick and sure of herself, with two blades; she moves like a dancer and the near blade
always goes round behind her, never through the floor. The Ink Master is calm: she moves slowly and lets the brush
and the painted animals do the work. Six-Shot is fast and loose; the gun snaps up and the rest of him follows. The
Collector is heavy: an old soldier with nine weapons, every swing from the hips, and after the last one he stays low a
moment before he walks back.

#### Sable

One fault ran through most of her moves. Her blades are lifted so their points never go into the floor (`saAng` in
`js/foes/sable.js`). When the near blade swung past straight down with her hand low, the point jumped from in front of
her to behind her (or back) in one drawing. Her moves are now drawn so the near blade goes round over the top, up
behind her, or stays in front. The real fix is in her drawing code (see "Needs outside my files").

**Twin Fang** (saFang, and saFang2, the same cuts in the other order)
- Before: she stood in her ready pose 0.37 s before skipping in. On the far blade's rising backhand the near blade went
  forward through the floor and jumped to the other side. Both cuts stopped dead on the hit, and she stood up straight after.
- Now: she gathers low with both points drawn in before the skip. On the backhand the near blade goes up behind her.
  Each cut carries on a little: the hand goes on forward and she sinks. After the second cut she settles low before she
  skips home.
- Why it feels different: the cuts follow through, and the near blade stays behind her the whole time.
- Compare: 1.3 and 1.65 (the backhand and what follows it).
- Unsure: the gather is small. It may want to be deeper.

**Second Hand** (saRewind)
- Before: the same faults as Twin Fang. Its opening cut was Twin Fang's cut, drawn the same way.
- Now: its own opening, from higher over her head. The backhand goes up behind her as in Twin Fang. The later quick cuts
  carry on.
- Compare: 0.8 and 1.2.
- Unsure: the cuts at 2.4 and 2.72 are 0.3 s apart, so each carry is short.

**Delayed Hour** (saDelay)
- Before: the opening cut was Twin Fang's again. Her calls after it (one hand out, the hit landing later) held one pose.
- Now: the opening is a flat cut from behind her shoulder. The calls keep the near blade low in front, where the cut left
  it. Between two calls she draws the hand back across her before it goes out again.
- Compare: 2.0 and 2.4.
- Unsure: nothing.

**Undertow** (saPull)
- Before: she held one pose 0.35 s while pulling. The cut and the open palm stopped dead.
- Now: while her far hand pulls, the near blade draws back up behind her. The cut and the palm carry on.
- Compare: 1.0 and 1.4.
- Unsure: nothing.

**Void Spear** (saSpear)
- Before: she held the raise 0.52 s, then threw, and stopped on the throw.
- Now: the raise is a slow lift onto her toes. After the spear leaves, her arm carries on down. On each rake back through
  them she pulls at it.
- Compare: 1.7 and 2.1.
- Unsure: nothing.

**Inversion** (saInvert)
- Before: the stab's wind-up went through the floor as it fell (a jump and a turn back), and the stab stopped dead.
- Now: the wind-up stays on the front side. The stab and the point down both carry on into the floor of the move.
- Compare: 1.2 and 1.5.
- Unsure: nothing.

**Crushing Weight** (saCrush)
- Before: one pose held 1.1 s through all five presses.
- Now: she presses down on each of them in turn. Each press sinks her and the hand goes on down.
- Compare: 1.9 and 2.9.
- Unsure: the five presses are 0.24 s apart, so each sink is small.

**The Other Side** (saWorld)
- Before: it used the same press as World's Seam (same path); still 0.56 s before the hit.
- Now: the press up starts from over her head, and each press down after it carries on.
- Compare: 4.3 and 5.0.
- Unsure: nothing.

**Event Horizon** (saHorizon) and **Twelve O'Clock** (saDial)
- Before: she held one pose up to 1.08 s between calls. The blade went through the floor once on the way from the cross
  to the first call. Hits stopped dead.
- Now: the calls keep the blade up behind her, where the cross left it. Each call carries on (the far hand goes on out,
  the near blade swings with her shoulders).
- Compare: Event Horizon 2.2 and 3.0; Twelve O'Clock 1.6 and 2.4.
- Unsure: Twelve O'Clock's calls are 0.2 s apart; there is not much room for a carry.

**Pendulum** (saPend)
- Before: still for 1.06 s. The calls used the same poses as Twelve O'Clock's.
- Now: the cross before it is held higher. The calls are wide sweeps of the far hand, out high and back across low, one a
  second. Each carries on the way it went. In the wait she draws further that way before she sweeps back through the
  next one.
- Compare: 1.8 and 2.8.
- Unsure: this is the one that reads closest to a real pendulum. It may want even bigger sweeps.

**Hour Lock** (saLock)
- Before: still 0.46 s before the first snap. The calls after the dash cut sent the near blade through the floor to get
  behind her. The snaps sat just past straight down and flipped.
- Now: the snaps keep the near blade on the front side. Between the snap and the pillar she lifts the hand and sinks as it
  rises. The calls keep the blade low in front. Each call and snap carries on.
- Compare: 0.6 and 1.6.
- Unsure: the longest still stretch is now 0.28 s (the check allows under 0.3). It only just passes.

**Orbit** (saOrbit)
- Before: its opening was Hour Lock's; the cuts and the palm stopped dead; 0.59 s still.
- Now: its own low wind-up. The cuts and the palm carry on, and the backhand goes up behind her.
- Compare: 1.3 and 1.7.
- Unsure: nothing.

**Gravity Well** (saWell)
- Before: she stood still 0.72 s after the throw while the well pulled them in.
- Now: after the throw her hand draws slowly back as the well pulls. The fist, the raise and the palms each carry on.
- Compare: 1.7 and 2.6.
- Unsure: nothing.

**World's Seam** (saSeam)
- Before: still 1.09 s between the presses and the stitches; nothing carried on; the same path as The Other Side.
- Now: each press carries on. After the last cleave (10.4) she sinks with it, then reaches out for the stitches. Each
  call carries on.
- Compare: 10.4 and 11.6.
- Unsure: it is a long move (15 s); I looked at it in the meter, not on screen all the way through.

#### The Ink Master

**Broad Stroke** (ikBroad)
- Before: after the stroke she rose straight back up.
- Now: after the stroke she sinks low a moment before she straightens.
- Compare: 1.96 and 2.6.
- Unsure: nothing.

**The Seal** (ikSign)
- Before: she held one pose 0.38 s while winding the block up, with a short stop just before the stamp. The stamp stopped dead.
- Now: the brush in her other hand leans back with her as she winds up. After the second stamp it swings on back as she
  leans into the block.
- Compare: 2.3 and 2.85.
- Unsure: nothing.

**The Long Scroll** (ikScroll)
- Before: she stood on the red horse in one pose for 0.69 s before the swing, and had no low point after.
- Now: on the horse she crouches lower and draws the brush back the whole way in, then rears back and swings. She
  settles low after.
- Compare: 6.7 and 7.5.
- Unsure: nothing.

**Second Coat** (ikCoat)
- Before: she held still beside them 0.62 s, and the stroke stopped for 0.12 s just before it went in.
- Now: she tries the line in the air slowly, the brush drawn along it, and goes straight into the stroke. She sinks after.
- Compare: 2.3 and 3.28.
- Unsure: nothing.

#### Six-Shot

**One Shot** (sxBlank), **Close Shave** (sxShave)
- Before: Close Shave's first shot came in 0.08 s (two drawings). In One Shot the hand stopped for 0.04 s just before the shot.
- Now: both releases take 0.11 s with no gap. The gun still snaps up; only the hand into the shot is smoothed.
- Compare: One Shot 1.7 and 2.1; Close Shave 1.2 and 1.5.
- Unsure: Six-Shot is meant to be quick. If 0.11 s feels slow, the gun snap can go back.

**Coat Tail** (sxTail)
- Before: he stood up straight after the second shot.
- Now: he sinks low a moment first.
- Compare: 2.7 and 3.2.
- Unsure: nothing.

#### The Collector

The same few faults ran through almost all his moves:
- the swing into a hit took 0.18-0.3 s (pushed, not swung) or 0.06-0.1 s (a jump). Now 0.14 s, with no stop just before it.
- most hits stopped dead (carry 0). Now the weapon goes on through.
- long waits in one pose before a hit. Now he draws the weapon back or crouches over that wait.
- no low point after the last hit. Now he stays low (4 px down) a moment before he walks back.

These four changes apply to every move below. Only what is different for each one is written out.

| Move | Before | Now | Compare |
|---|---|---|---|
| Reaping Turn (cqReap) | the swing up through them was two keys, 0.22 s | 0.17 s | 1.2 and 1.45 |
| Gate Bar (cqGate) | same path as Wrap; no low point | Wrap has its own path now; a low point | 3.35 and 3.9 |
| Swing the Post (cqPost) | first two swings stopped dead; still 0.34 s | they carry on; a wait pose | 1.5 and 2.3 |
| Mountain Wheel (cqWheel) | still 0.5 s | he draws the wheel back over the wait | 3.4 and 3.9 |
| Long Reach (cqLong) | let-go took 0.24 s | 0.14 s; the far hand follows the rope out and down | 1.5 and 1.9 |
| Wrap (cqWrap) | came in the way Gate Bar did | its own way in, the far hand higher | 1.6 and 2.0 |
| Skipping Stone (cqSkip) | far hand still 0.31 s; skips stopped dead | far hand drawn back and down as the weight swings round; each skip carries on | 0.5 and 1.6 |
| Every Knot (cqKnots) | elbow shots in 0.1 s and stopped dead; the last pull snapped back to its hit pose | 0.14 s; each carries on; the last pull holds | 1.8 and 2.2 |
| Wall Walk (cqWall) | still 0.73 s while walking up | he crouches as he walks, the hook drawn back | 0.6 and 1.3 |
| Spinning Plate (cqPlate) | still 0.4 s; the stamp stopped dead | its own way into the stamp, from higher; it carries on | 3.3 and 3.9 |
| Under the Roof (cqRoof) | still 0.74 s; slow release | crouches and draws back; its own way in | 0.8 and 1.7 |
| Downhill (cqHill) | sat still 0.44 s on the ride; one release 0.36 s | crouches lower and draws back on the ride; 0.14 s | 2.8 and 3.7 |
| Cast (cqCast) | let-go took 0.3 s | 0.14 s | 1.3 and 1.6 |
| Shears (cqShear) | still 0.59 s; first cuts stopped dead | a wait pose; they carry on | 1.1 and 1.9 |
| Threshing (cqThresh) | the spin held 0.77 s; cuts stopped dead | the spin keeps building, drawn wider; cuts carry on | 0.5 and 1.5 |
| Slingshot (cqSling) | no low point | a low point | 8.0 and 8.6 |
| Pitch (cqPitch) | still 0.45 s on the run; heave 0.2 s and stopped dead | crouches as he runs; 0.14 s; it carries on | 0.8 and 1.5 |
| Furrow (cqFurrow) | still 0.33 s | a wait pose | 1.1 and 1.6 |
| Pin (cqPin) | fork held up still 0.31 s; the first two stopped dead | the fork drawn back over his head; they carry on | 0.8 and 1.4 |
| Hay Day (cqHay) | still 0.84 s; slow release | a wait pose; the bat starts sooner | 5.8 and 6.5 |
| Long and Short (cqEnds) | still 0.3 s; first two stopped dead | a wait pose; they carry on | 0.9 and 1.7 |
| Top of the Post (cqPole) | the kicks stopped dead; same path as Firewood | they carry on | 1.7 and 2.5 |
| Leave It Standing (cqLeave) | still 0.44 s; slow release | a wait pose; 0.14 s | 1.2 and 1.8 |
| Three Pieces (cqThree) | still 0.35 s; the cuts stopped dead | a wait pose; they carry on | 2.0 and 3.4 |
| Seen It (cqAnswer) | slow release; no low point | 0.14 s; a low point | 0.8 and 1.4 |
| Firewood (cqFirew) | 0.3 s releases; the split stopped dead | 0.14 s; the axe goes on down into the log | 1.5 and 1.9 |
| Short Grip (cqShort) | the chops stopped dead; the choked axe held still | drawn back and up before the first chop; each chop carries on | 0.6 and 1.8 |
| The Tall Stone (cqStone) | still 0.65 s; slow releases; the bites stopped dead | a wait pose; 0.14 s; each bite carries on | 2.0 and 4.3 |
| Three Cracks (cqCracks) | cracks in 0.06-0.08 s, stopped dead | 0.14 s (0.12 for the last); they carry on | 1.1 and 2.5 |
| The Long Way (cqWay) | still 0.33 s | he feels the whip's weight, the hand sinking back, before he turns it over | 1.4 and 2.1 |
| Coil (cqCoil) | still 0.97 s; slow lashes; stopped dead | the lashes 0.14 s, each carries on; the run-in crouched | 2.0 and 3.3 |
| First and Second Lesson (cqFirst, cqSecond) | no low point | a low point | 1.8 and 2.4 |
| Last Lesson (cqLast) | the wooden sword turned over in 0.02 s just after the third cut | it turns over in 0.12 s; the cuts carry on | 4.1 and 4.5 |
| Borrowed Fire (cqFire) | still 0.65 s | a wait pose | 1.6 and 2.3 |
| Borrowed Step (cqGlide) | same path as Threshing; slow release | its own way in; 0.14 s | 1.8 and 2.2 |
| Borrowed Flight (cqFlight) | release 0.5 s | 0.14 s | 2.7 and 3.0 |
| Nine Rack (cqNine) | still 0.38 s before the last; one cut in 0.06 s | he draws back in the air before the last; 0.14 s; it carries on | 14.6 and 15.4 |

Unsure for the Collector: the wait poses were made by moving each weapon about a quarter to a half of the way back from
the hit (Threshing and Borrowed Flight more). They pass the meter, but I have not looked at every one on screen. Wall Walk,
Under the Roof and Coil get a slow lean into the wait instead of an eased one, which may look stiff.

#### Left as they are, and why

**Sable**
- Void Return (saReturn): it fails 1, 2, 3 and 5, but the move the game plays is built new each time (`saReturnMove` in
  `js/foes/sable-moves.js` replaces `MOVES.saReturn`), so changing its keys here would do nothing.
- Rift Fang (saRift) and Stopped Second (saStop): the hits come out of the rifts and the hanging cuts, not from her
  body. In Stopped Second time has stopped; her stillness is the point.
- Her skips in and home (0.02 s keys) stay as snaps. They are blinks.
- In some tails (after a palm or a snap, going back to her rest pose) the near blade still flips through the floor once.
  That is her drawing code, not the keys (see below).

**Ink Master**
- Tiger, Crane, Carp, Ink Rain and Nothing Wet (ikTiger, ikCrane, ikCarp, ikRain, ikBlank): the painted animals and the
  spray do the hitting. She stands and watches them; she has no body hit to measure.

**Six-Shot**
- One, Two and Three Shots, Take a Bow, Jammed (sxJam), Loose Change and High Noon (sxOne, sxTwo, sxThree, sxBow,
  sxJam, sxChange, sxNoon): their plans write the keys that play when the move starts (`a.callKeys`, in
  `js/foes/sixshot-moves.js` and `js/foes/sixshot2-moves.js`). The keys the meter reads are never played, so they are
  left alone. These are his 7 / 1 / 7 / 3 / 7 fails.
- Smoke, Two for One, Reload, the drink (sxDrink) and Fan the Hammer: no body hits to measure (smoke, coins, reloading).
  Light Fingers (sxPinch) already passed.
- The gun snaps stay snaps (the brief allows it).

**Collector**
- Coil (cqCoil, check 1, 0.57 s at 1.75-2.32): he is running a ring round them. The ring is his path (`coilRun` in
  `js/foes/collector-whip.js`); the meter only reads his pose, which is a steady run.
- Borrowed Flight (cqFlight, checks 1, 3 and 4): he throws the wooden sword like an arrow and shades his eyes to watch it
  come down. The sword hits, not him.
- The Tall Stone's shove (cqStone, check 3, the hit at 5.9): he shoves the stone with his shoulder and the far hand.
  The meter follows the axe head, which hangs in his near hand and does not hit.
- First and Second Lesson (cqFirst, cqSecond, check 4): the same cuts on purpose. They are the lessons he gives back.
- Long Reach and Cast (cqLong, cqCast, check 4): both are the meteor hammer thrown out on its rope. Long Reach's far hand
  now follows the rope out, but the throw is still the same throw, so the meter still sees one path.
- Threshing and Borrowed Flight (check 4 for Threshing): Threshing's own path is fine; it only matches Borrowed Flight,
  which is left as it is (above).
- Skipping Rope (cqJump): no measured hits. Timber (cqTimber) already passed and was left alone.
- His rest pose is put in front of every key list at play time (`cqKeys`), and `js/stage/bosses-b.js` stretches short
  strokes to 0.14 s while the game runs. Both were left alone; the numbers above are with both in place.

**The Dealer**: no moves (above).

#### Needs outside these files

1. **Sable's blade through the floor** (`saAng` in `js/foes/sable.js`). When the near blade passes straight down with her
   hand low, the point flips from in front to behind in one drawing. The rival had the same fault and now turns through
   with `castFloorTurn` (`js/cast.js`), which also shortens the blade as it points toward us. Sable's `saAng` and
   `saBlade` would need the same. Her new poses here avoid the flip; a few old tails still show it. **Done after
   this was written:** `saTurn` in js/foes/sable.js, a 12° turn, her resting poses set outside it (see the top of step 8).
2. **Six-Shot's gun moves**: to rework them, the plans that write `a.callKeys` (`js/foes/sixshot-moves.js`,
   `js/foes/sixshot2-moves.js`) would need the changes, not `MOVES`.
3. **Void Return**: `saReturnMove` (`js/foes/sable-moves.js`) builds it new each time, so its keys would need changing there.

### The Shrouded Man, the Saint, the One Wing and Nobody — js/anim62-boss-c.js

The meter follows the Shrouded Man's sword point, and the Saint's and the One Wing's near hand (the hand that moves the
blade: tools/lead62-boss-c.js). 39 moves measured, 17 with hits. Failures by check (1 / 2 / 3 / 4 / 5), before → now:
16 / 10 / 13 / 0 / 12 → 13 / 5 / 8 / 0 / 2.

The Shrouded Man and the Saint were made tall and still on purpose: he holds his sword backhand under his cloak, and her
moonblade moves when she moves a hand, without her lifting it. So this pass is light. No new wind-ups and no bigger swings:
- a long hold before a strike drifts slowly the way the strike will go;
- the striking hand carries on a little past each hit;
- after the last hit they sink 3 lower before they stand.

**Shrouded Man: Close the Hand.** Before: his open hand held still 0.8 s, then closed on each of you. Now his sword point
drifts back and he settles over the wait, and he sinks after the last. Compare 0.8 s and 3.7 s. Unsure: the meter still
reads 0.3 s of stillness, and it reads the closings themselves as stops, because his sword doesn't move when his hand
closes.

**Shrouded Man: Passes By.** The last cut set off 0.11 s after the step before it; now it goes straight on, and carries
on. Compare 3.0 s and 3.3 s.

**Shrouded Man: Star in the Hand, Between the Stars, Twice.** The held gather before each strike drifts on into it; Star
in the Hand gets a low point after. Compare 0.8 s of each.

**Saint: Look at Me, Give It Back, Five Moons, Cradle.** The long holds before the strikes drift instead of freezing.
Each pass of the blade carries on a little after it lands, and she sinks after the last one. Compare the first hit and
0.5 s after the last.

**One Wing: every move with hits.**
- The held gathers drift on into the strikes.
- Each cut, pull and shut carries on.
- No still gap before the pulls, shuts, orbit passes and oar strokes.
- A low point after the last hit.
- In Through the Cut, Come Closer and New Moon, Full Moon, the near hand also draws back and up over the longest hold.

Compare Shut the Moon at 2.2 s and 5.1 s.

#### Left as they are, and why
- **Nobody, all four forms.** His moves are laid out when each one starts, by how many of you there are, so there are no
  set keys to change. His stillness (hands in his pockets, half asleep) is the point of him.
- **Holds while the effects do the work.** Five Moons while the moons gather; Orbit, The Boat and Drop by Drop while the
  blades go round; Let Go while the pieces of the sword fly loose and hit by themselves. Moving the body more here only
  made these moves trace the same path as each other.
- **Cradle and New Moon, Full Moon:** the slow sways (0.56 s) are rocking, not strikes.
- **Twice:** between the cut and its second landing he holds still. The cut lands again by itself; that stillness is
  the joke.
- **Close the Hand:** his hand closing on you is a small move by design.

## Beasts (step 9) — js/anim62-beasts-a.js, -b.js

Two groups, area 1's and area 2's, done the way the bosses were. Each beast's leading point (horn, snout, jaws, beak,
claws) and hips (haunches, or hover height for fliers) are set in tools/lead62-beasts-a.js and -b.js, because the
meter's guess (the drawn pixel furthest forward) hopped between antlers, tails and wings. Measured with plan 63 on.

| | check 1 | check 2 | check 3 | check 4 | check 5 | all five pass |
|---|---|---|---|---|---|---|
| before (179 moves) | 20 | 103 | 29 | 58 | 64 | 51 |
| now | 18 | 40 | 21 | 33 | 18 | 113 |

No move got worse on any check. Plan 63's bigger poses still help on top of this (without them: 20/40/26/39/28).
Left as they are: moves laid out by their own plan (the Stag's sweeps, most of the Drake's, Ash Mother's, the Hoard
Keeper's and the Cloud Eel's), the Jackal's runs (the fight clock places it along its path), streams of fire, thrown
things, and the Swarm (its shapes come from its own drawing code, not poses) and the Stranger's lamp (a lantern on a
thread casting a soft spell).

### The beasts of area 1 — js/anim62-beasts-a.js
Code: js/anim62-beasts-a.js (behind `ANIM62`; `?kit=61` shows them as plan 61 left them). The meter's leading point and
hips for these beasts: tools/lead62-beasts-a.js. Hit times, guard windows, hit counts, damage, targets and the moves'
plans are the same as before. Only poses changed, and when the keys between the hits set off.

Numbers from tools/motion62-run.js with js/anim63.js on (it runs after this file). Tracks failing each check, before →
now: check 1 8 → 5, check 2 52 → 12, check 3 10 → 5, check 4 15 → 10, check 5 33 → 5. Tracks passing all five 9 → 49
(of 80). No move got worse on any check.

"Release" below means the last stretch of the swing into the hit: the checks want it to take 0.10-0.18 s and to start
the moment the wind-up gets there.

#### The golem

**Barrage**: before, the second punch set off a moment after the cock got there and took 0.20 s. Now the cock runs
straight into it and the punch takes 0.14 s. It reads as one punch thrown after the other, not two separate ones.

#### The Tusker

- **Charge**: before, the last bit of the run into the ram took 0.03 s. Now the run gets there 0.12 s before the hit and
  drives in. You see the tusks go in instead of a jump cut onto him.
- **Frenzy**: it started exactly like Gore. Now the first hook scoops up from lower, nearer the floor, and the head comes
  back down after it, ready for the next, instead of being tossed up high. The second hook sets off as the gather ends.
  It looks like a run of hooks now, not Gore with extra hits.
- **Tusk Rip**: both rips take 0.12 s (they were 0.08), and the second starts as the pull back ends. Each rip has weight
  behind it.

Left: **Rampage** (check 2): it charges right through the row; the run is the release.

#### The Duskwing

- **Flurry**: it started exactly like Rake. Now the first rake drops from higher and further back, and after it the feet
  pull back in for the second rake instead of hanging out. The two moves no longer look the same at the start.
- **Dive**: the plunge reaches the grab 0.12 s before it (it was 0.07). The talons close as it lands, not after.
- **Gale**: after each of the first two beats the wings stopped until the next began. Now each beat carries on past its
  gust, and the last stroke takes 0.14 s (it eased in over 0.3). The wings never freeze mid-air.
- **All six moves**: after the last blow it now drops on past the strike, then beats back up. Before, it went straight
  back up, so nothing in the ending showed its weight.

Left: the check 4 fails on Rake, Dive, Flurry and Snap. The meter's leading point switches between the foot and the beak
when the neck stretches or the foot swipes, which shows up as a jump. The bird itself doesn't jump.

#### The Hunter

- **Out of the Storm, Skyfall**: the stoop reaches the slam 0.12 s before it (0.08). The slam lands with the body behind
  it.
- **Talon Rake**: the first foot's follow-through is 0.02 s shorter, so the second rake takes 0.10 s (0.08).
- **Wing Buffet**: after the downstroke her wings stopped dead while the gust rolled through the row. Now they carry on
  down and through over the three gusts, and she lets go of the stroke as the last gust lands. Her wings keep moving the
  whole time the wind hits.
- **Snatch**: she hung still over them, then dropped. Now she drifts slowly down over them the whole time she hangs, and
  the drop takes 0.12 s. The slow drift is the warning; a stop read as the game pausing.
- **Storm Call**: in the pause before the second call she keeps rearing up instead of holding still. The third call
  takes 0.10 s.
- **All nine moves**: after the last blow she drops on past it, heavy, then climbs back. In Snatch that drop is the
  weight of what she is carrying.

Left: **Let Go** (check 2): her claws open when the effects drop the victim, and the hit is them landing, so there is no
swing to time. **Talon Rake** check 4: the same foot/beak switching as the Duskwing.

#### The White Stag

- **Rut Charge**: the run reaches the hook 0.12 s before it (0.08). After the fling it sinks onto its haunches.
- **Hindkick**: before, the hips got into place and held still 0.2 s while it looked back. Now they keep gathering the
  whole time, the plant runs into the kick, and the kick takes 0.12 s (it was 0.06 after a still 0.1). It comes down low
  on its hind legs after. The kick now loads up instead of firing from a stop.
- **Mist Walk**: out of the mist it held its lunge and its hook ready 0.2 s each. Now it leans on in until it goes. The
  pop out of the mist itself stays a pop.

Left: **Antler Sweep, Frost Breath, Ghost Tracks, the Hollow Herd**. They build their keys as they start (a plan), so
they can't be changed here. They are the stag's remaining fails on checks 1, 2, 3 and 5.

#### The Shellback

- **Claw Flurry**: each rake takes 0.10 s (they were 0.06-0.07), and the first two start as the claw comes up. The rakes
  look like strokes, not twitches.
- **Shell Slam**: the slam takes 0.14 s (it eased down over 0.2 from a still hitch). It pitches on forward past the hit
  and squats lower before it pulls itself up. The weight goes into the ground.
- **Shell Spin**: the second bite started a moment after the grind got there. Now it starts as it arrives (0.14 s). The
  kick into the last bite takes 0.10 s (0.06).

Left: **Shell Roll** (check 2): a roll right through them. The check 4 fails on Claw Flurry and Shell Spin are turn-backs:
claws raking back and forth, and a spinning shell. That is the move.

#### The Rockjaw

- **Head Butt**: the second and third butts take 0.12 and 0.10 s (0.06 and 0.08).
- **Grit Spray**: each fling takes 0.10 s (0.06) and starts as the paw comes back.
- **Burrow**: before, it burst up out of the floor in 0.04 s from a standstill. Now the rise under them starts sooner and
  takes 0.12 s. You see it coming up.
- **Lunge Bite**: the bite and the wrench take 0.12 s each (0.08).
- **Hammerhead**: the head comes down off the top in 0.12 s, then the smash takes 0.12 s (it whipped down in 0.07). Both
  halves of the swing can be seen.

All five pass every check now.

#### The Fogfang

- **Pack Relay (both ways), Lunge, Howl**: the leap or the dart reaches the bite 0.12 s before it (0.06-0.08).
- **Snap**: each snap takes 0.10 s (0.06) and starts as the head comes back. The first snap now comes down from a head
  held higher; before, it was Pack Relay's bite over again.
- **Fog Fangs**: it opened with Pack Relay's bite. Now its first bite from behind comes up from low under him, and each
  bite out of the mist leans on in until it goes (it held 0.2 s).

Left: Pack Relay's second and third hits are its packmates' bites (check 2): the fogfang itself is running up the field
then. Pack Relay and its mirror start the same way on purpose, the same attack from either side (check 4). **Fog Fangs**
check 1 is a meter mistake: the wolf is hidden in the mist from 3.0 to 3.2 s and the meter counts that as standing still.
It is moving the whole time.

#### The Mire Stalker

- **Talon Kicks**: the second kick takes 0.10 s (0.09).
- **Frost Gust**: each downstroke ended 0.2 s before its gust landed, and the wings eased in over those 0.2 s. Now the
  stroke runs later, the last part takes 0.14 s, and the wings carry on down past the gust while the neck throws the head
  out after it, the body leaning in behind. It squats after. The gust now looks pushed out by the wings.
- **Spear Lunge**: the leap reaches the strike 0.12 s before it (0.07).

All five pass every check now (Hide and Buffet already did).

#### The Lantern Moth

- **Wing Buffet**: the second and fourth blows take 0.10 s each (they were 0.06, after a still 0.06).
- **Sleep Dust**: each wing beat ended long before its dust landed, and the wings then rose over 0.3 s. Now the
  downstroke runs on, the lift into the dust takes 0.14 s, and it carries on up and drifts back after it. It floats the
  dust down instead of standing in the air.
- **Lantern Drop**: the fall reaches the hit 0.12 s before it (0.08).
- **Dart**: the dive into the first dart takes 0.14 s (it eased in over 0.26), and it dips on a little past him before it
  pulls up; before, it bounced straight off. The second dart starts as the first ends.
- **All four moves**: after the last blow it sinks on past it, then beats back up.

All five pass every check now.

#### The Mine Crawler

- **Ore Whip**: the club now keeps rising through the hold at the top until it comes down, and the drop takes 0.14 s (it
  was 0.20). The first crack starts as the cock ends, and the club runs on a little past it before it bounces up; before,
  it bounced straight off.
- **Fang Flurry**: each bite takes 0.10 s (0.06-0.08) and starts as the head comes back. The second and fourth bites go
  in a little further before the head pulls back; before, it sprang straight back off them.
- **Venom Spit**: after the spit its head comes down low before it lifts back up to stand.
- **Coil and Lash**: the first and last lashes take 0.14 s (they were 0.20 and 0.22), so the coil goes on longer.
- **Rush Bite**: the bite and the wrench take 0.10 s from where the rear ends, and the head stays down after the wrench.

Left: **Drop Bite** (check 3): it bites from the ceiling and holds on; the hold is the point.

#### The Ash Jackal

Left, all of it. **Cinder Trail, Coal Kick, Ash Devil and Fire Wheel** run on their own clock: the jackal is placed by
the fight clock along its path, not by the move's keys, so changing the keys wouldn't change what plays. **Ash Double**
already passes. The jackal's fails (2/2/1/1/1) are all in the own-clock moves.

#### The Cinder Beetle

- **Bellows**: after the second pour it sags right down, emptied, before it rises.
- **Slag Ball**: it settles lower as it turns back from watching the ball.
- **Brand Toss**: between the heat pulses the horn rose back a little and held. Now it keeps sinking and drawing back
  through each hold, down to the scoop. The heat builds into it.
- **Steam Whistle**: it reared up and held still 0.3 s before the first puff. Now it keeps rearing as the pressure
  builds, and the puff goes off in 0.10 s from wherever it got to. It comes down low after the last puff.
- **Blowout**: heaved up, it held still 0.5 s before the first slam. Now it keeps heaving higher until it slams. Each slam
  and vent takes 0.14 s (the vents eased out over 0.22). It sags right down after, spent.

Left: **Bellows** check 2: the pour is a stream of fire 0.3 s long, not a swing. **Slag Ball** checks 2 and 3: the
second and third hits are the ball rolling into them while the beetle watches. **Brand Toss** check 5: after the throw
it turns to glare and walks back, so there is no landing to sink into.

#### About the measuring

- The meter's leading point was wrong for several beasts, so before measuring I set it in tools/lead62-beasts-a.js: the
  stag's brow tine, the stalker's beak, the beetle's horn, the rockjaw's snout, the moth's head (or its lantern bead),
  and the crawler's fangs (or its ore club when the tail is swung up). By default the meter takes the front pixel of the
  shape, which hopped between antler tips, jaws, feelers and legs. It also got real hips for the stag, the jackal, the
  moth, the Duskwing and the Hunter; their wings and antlers were pulling the shape's middle around. The "before"
  numbers above are measured with these points, so before and now are compared the same way.
- The Duskwing's and the Hunter's leading point still switches between the foot and the beak, so their check 4 fails
  are partly that.
- Fog Fangs' check 1 fail is the mist hiding the wolf (see above).

### The beasts of area 2 — js/anim62-beasts-b.js
Code: js/anim62-beasts-b.js (behind `ANIM62`; `?kit=61` shows them as plan 61 left them). The meter's leading point and
hips for these beasts: tools/lead62-beasts-b.js. Hit times, guard windows, hit counts, damage, targets and the moves'
plans are the same as before. Only poses changed, and when the keys between the hits set off.

Numbers from tools/motion62-run.js with js/anim63.js on (it runs after this file). Tracks failing each check, before →
now: check 1 12 → 13, check 2 51 → 28, check 3 19 → 16, check 4 43 → 23, check 5 31 → 13. Tracks passing all five
35 → 57 (of 99). The one more check 1 fail is the Drake's Burn, a move with a plan that I didn't touch: the new leading
point (its jaws) shows a stillness the shape's front pixel hid. No move got worse on any check against its start
measured with the same points.

"Release" below means the last stretch of the swing into the hit: the checks want it to take 0.10-0.18 s and to start
the moment the wind-up gets there.

#### The Storm Kite

- **Wind Glide**: the dive held for 0.08 s before the swoop. Now it runs straight into the swoop. When it comes home it
  wheels round low, under the height it hangs at, and rises into place. Before, it came back down from above, so there
  was no low point.
- **Tail Lash**: the cock and the crack swapped lengths (0.08 and 0.10 s, they were 0.10 and 0.08). The crack has some
  time to land. After it, the kite drifts out under its height and rises back up.
- **Lightning Drop**: the second, smaller bolt is thrown in 0.11 s (0.07). After it, the kite falls to just under its
  place before it rises.

Left: **Gale** has a plan. Tail Lash and Lightning Drop still fail check 4; see "About the measuring".

#### The Thunder Ram

- **Head Butt**: the butt goes in over 0.10 s off the top of the rear (0.07). You see the head drive in.
- **Horn Hooks**: each hook waited 0.04-0.06 s after the coil before it swung. Now each one carries straight into the
  next. The first takes 0.13 s because it squares up to him first; the rest take 0.10. It reads as one flurry.
- **Storm Stamp**: after the big stamp it stood up at once. Now its haunches sink lower under it first, so the stamp
  has weight.
- **Point Blank**: the gallop stopped 0.11 s short of him, then rammed in 0.05 s. Now the gallop runs into the ram over
  0.16 s. No dead stop at the end of the run.

Left: **Charge** and **Ram Charge** (check 4): they are the same run on purpose (js/foes/ram2-moves.js). **Point
Blank** is a short version of it, so it shares the path too.

#### The Ember Whelp

- **Scramble**: the third rake, off the top of the heave, comes down in 0.11 s (0.08).
- **Ember Breath**: the head reached the top of the draw 0.06 s before it poured, and the gout burst out 0.06 s after.
  Now it draws up for longer, and the pour and the gout are one throw of the head (0.16 s). After the last gout it
  sinks on its haunches before it stands. (Plan 63 left this move alone because pushing it made it worse, so this
  change is kept small.)
- **Ember Fall**: after the slam it held 0.05 s and then burst up in 0.05. Now the burst takes 0.12 s.

Left: **Brand** check 2: the second blow is the brand it put on the ground going off while the whelp watches. **Fan**
has a plan.

#### The Thing on the Roof

It hangs like a weight on a rope. Its blows come at the bottom of a swing: the swing back is the wait, and now the throw
out of it takes 0.10-0.16 s. It took 0.20-0.43 s before, so it drifted into its blows.

- **Hanging Rake**: each swing back runs on longer and the claws come through in 0.16 s. After the big two-handed rake,
  as it swings back through the bottom, it hangs lower before it climbs back.
- **Snatch**: the swoop that grabs takes 0.16 s (0.26).
- **Long Sweep**: the arm swings back for longer and comes through in 0.16 s (0.40). It hangs lower on the way back.
- **Shriek**: the drops into the first and third screams take 0.16 s (0.35, 0.20), so the chest keeps swelling right
  up to them.
- **Roof Fall**: climbing the tail, it stopped dead on each hand hold for 0.16 s while the rocks fell. Now it climbs
  hand over hand without stopping.
- **Thrash**: each rake and the lunge waited 0.04-0.06 s and then snapped in 0.06-0.10 s. Now each takes 0.11 s
  straight from the coil. After the lunge, its body carries on forward behind the jaws.
- **Frenzy**: no strike waits after the last one (there were gaps of up to 0.12 s). The first arm takes 0.14 s (0.22),
  the quick ones 0.10 (0.04-0.08), the bite 0.12.
- **Climb Back**: the kick off him takes 0.12 s (0.08).
- **Spit**: after the gob it hangs lower before it settles.

Left:
- **Venom Rain** checks 2 and 4: the hits land while the gobs are still in the air, and its first gob is Spit's on
  purpose.
- **Spit** checks 2 and 4: for the same reason.
- **Snatch** check 2: the second blow is them hitting the floor after the fling.
- **Long Sweep** check 2: it is one sweep through three of them, 0.2 s apart.
- **Roof Fall** checks 2 and 4: the 0.42 s free fall from the roof is the point of the move.
- **Climb Back** check 5: the move ends up in the roof, so it can't sink after the kick.

#### The Coal Toad

- **Express**: the friend hits, not the toad, so the spit keeps its timing. But the toad stopped dead as the friend
  landed. Now its kick back runs on a little and it flattens before it peers after its friend. As the friend trots
  home it sinks down pleased with itself, then sits up. Before, it went straight back up to its rest.

Left:
- **Express** check 2: the spit is timed to the friend flying out of its mouth.
- **Belly Flop** checks 1 and 2: the toad is off the top of the screen for both. The stillness is its shadow stopping
  under somebody, which is the point. The drop is 330 px in 0.22 s.
- **Belch** and **Smokestack** have a plan.

#### The Strider

- **Ash Roll**: each roll over took a quarter of a second. Now it rolls over in 0.16 s, so each wave of ash comes off
  a heave.

Left: **Bolt** has a plan. **Long Kick** and **Neck** pass once the meter follows its hooves and nose (see "About the
measuring").

#### The Cairn

Left, both. **Skim** (checks 2, 3, 5): the bottom stone shoots out and skips into them; the hit is the stone, and the
stack has already dropped into the gap. **Bow** (checks 3, 4): the top stone falls on them at the end of the lean. The
meter followed that stone, so it "jumps" when the stone leaves. The bowed stillness after it is the point.
**Scatter** has a plan.

#### The Drake

- **Through the Hoop**: the drop out of the leap onto him took 0.06 s. Now it takes 0.12. After it lands it sinks
  deeper on its haunches before it backs off. Before, it rose at once.
- **Thrash**: the chain hung back 0.12 s before the first swing. Now the wind-up runs straight into it. After the third
  swing it sinks under its own weight before it stands.
- **Fire Breath**: changed only at the end. As the fire runs out it sinks on its haunches in the smoke, then rises.
  (Plan 63 left this move alone because pushing it made it worse.)

Left:
- **Fire Breath** checks 2 and 3: the breath is a stream of fire 0.28 s long, not a swing.
- **Spit** checks 2 and 3: the same; the spit is a 0.3 s stream.
- **Slam** check 4: it is the Finale's slam on purpose.
- **Hammer**, **Slam**, **Burn**, **Rampage** and **Finale** have a plan. Burn's check 1 and Finale's fails are theirs.

#### The Ash Mother

- **The Eyes**: between the two burns her gaze sagged and then snapped back on in 0.20 s. Now it sags for longer and
  comes back on in 0.14.

Left: everything else she does has a plan.

#### The Hoard Keeper

- **Crown**: the crown was held up high for 0.06 s before it came down. Now it keeps rising until it comes down in
  0.14 s.
- **Grasp**: after the grab the body settles low under its own weight before it walks back.

Left: **Blades**, **Call**, **Slide**, **Roll** and **Share** have a plan.

#### The Hush Owl

- **Cloak**: the wings hung wide for 0.05 s and then clapped shut in 0.10. Now they keep opening until the clap, which
  takes 0.14 s.
- **Long Step**: the leg came out and the foot went onto his chest as two snaps (0.12 s, then 0.05). Now it is one
  push of 0.17 s. The stamp from the shoulder takes 0.11 s (0.08).
- **Full Stop**: it hangs over them with its wings folding for longer, then falls on them in 0.18 s (0.22).

Left: **Cloak**, **Long Step**, **Not You** and **Full Stop** still fail check 4, and **Cloak** check 3. See "About
the measuring".

#### The Cloud Eel

- **Lash**: the head hung back for 0.06 s before the first lash. Now the draw runs into it (0.14 s). After the second
  lash it drifts down through its coils, under where it floats, and rises back into place. Before, it rose straight
  back.

Left: **Lash** check 4 (see "About the measuring"). **Coil**, **Bite**, **Hold**, **Whip**, **Live Wire**, **Rain**,
**Discharge** and **Long** have a plan.

#### About the measuring

- By default the meter takes the front pixel of the shape, and for several beasts that hopped from part to part. I set
  real leading points in tools/lead62-beasts-b.js: the ram's horn, the whelp's snout, the roof thing's claws or snout,
  the toad's lips, the strider's nose (or its back hooves when it has turned away to kick), and the drake's jaws. Real
  hips too: the kite's height, the ram's, whelp's and drake's haunches. Their wings, necks, chains and swinging bodies
  were pulling the shape's middle around. These points sit on the drawing (`&leadcheck=1`: median gap 0.4-0.5 px),
  except the roof thing's claws, which sit about 5 px off the drawn claw (the point is the hand joint, not the claw tips). It
  still follows the claws, so the checks read its motion the same way.
- With the new points, many check 4 fails went away without any change to the animation: the ram's hooks, the whelp's
  claws, the strider's kick and neck, the toad's tongue and flop, and the drake's snap and rampage. Those were the
  meter, not the motion.
- Still misleading: the kite spins, so its front pixel switches between fin, nose and tail (Tail Lash and Lightning
  Drop check 4). The Hush Owl and the Cloud Eel still use the front pixel of the shape, which jumps between wing, foot,
  head and coil, so their check 4 numbers are partly that. The Cairn's Bow follows the stone that falls off it.
- The hips I set are not the same as the shape's middle, so a few "before" check 5 numbers changed under them. I
  compared every fighter against its start measured the same way, and no move got worse on any check.

## Not attacks (step 10) — js/anim62-react.js, js/anim62-life.js

### The party's reactions — js/anim62-react.js

Measured with tools/motion62.html &react=1 (the pose alone, 60 times a second, the slide left out): docs/anim-pass/
motion-62-react-start.csv (plan 61) and motion-62-react.csv (now). 45 reactions (five fighters, nine each). Fails:
frozen pose 21 → 2, one-frame jump 3 → 4, no give at the knees 18 → 2, still moving on the last frame 10 → 5.

- **Before:** every reaction froze its pose for 0.18 to 0.37 s while the body slid back: a guard held still from the
  press to the end, a hurt held the hurt pose, a dodge held the hop all through the air. Nothing got lower when a blow
  landed. A knock-out was one straight 0.4 s slide into the kneel, and getting up was a 0.2 s blend back to standing.
- **After:** the same timings and the same slide, but the pose keeps moving and goes lower before it comes back. A block
  gives a little more after the blow and sinks; a hurt is carried on past the hurt pose, sinks, then stands; a dodge tucks
  in the air and lands low; plan 63's flinch and thrown reactions carry on and sink too. A knock-out buckles, hits the
  floor lower than the kneel and settles into it. Getting back up (a raise) pushes down first, then rises over 0.6 s.
- The in-between poses are made from each fighter's own idle and reaction poses, so nobody's look changes; angles (the
  rapier, the bow, the book) are never pushed past the pose's own.
- **Simon's rapier** flipped over in one frame (a 52 px jump) whenever it passed straight down: his hurt, flinch, thrown
  and knock-out. duelist.js now turns it through straight down, shortened so the point stays on the floor, as the
  rival's sword does (the open "blade flip" item). It also took the jumps out of three of his attacks (Blade Waltz,
  Crescent Veil, his chain); none of his moves measured worse.
- **Ash's Swap run:** his sculpted body has none of the channels the run used, so he hopped in place while he slid. He
  now runs: feet passing and lifting in turn, hips lowest when the feet are furthest apart, leaning in, arms swinging.
- Left: the counters' pops (Ash's and Sophie's riposte, there before this step); Simon's thrown reaction turns his blade
  through straight down quickly (the rival's way, not a flip).
- Checked and found clean, so not changed: the victory poses (no pops), the party at the campfire (20 s, no pops), the
  enemies' hit reactions in real fights (tools/mkjumps.py: pops in two fights 423 → 373, none from reactions but the
  counters). The story scenes' own walking and sitting were not measured.

### Entrances and falls — js/anim62-life.js

Code: js/anim62-life.js (behind ANIM62; `?kit=61` shows the game as before). It only adds new poses and new
entrances and falls. No pose that was already there is changed, and no entrance or fall that was already there is
replaced.

Before this, these foes were simply standing there when a fight opened, and when beaten they slumped into their down
pose in 0.4 seconds.

#### Sparring Golem

**Entrance (2.3 s).** It is already on the field when the fight opens, crouched low over its knees like a statue, arms
hanging to the floor, with grit falling off it. The stone grinds and shakes a little. The rune on its chest hums and
glows. It pushes itself up to full height, swings its arms forward and looks at the party. Then it lifts one foot and
stamps it down: the floor shakes, dust flies and grit drops off its shoulders. The stamp bounces it up a little, and
then it settles into its normal stance.

**Fall (2.0 s, then 0.7 s lying still).** The hit knocks it back on its heels. It rocks there for a moment, and sparks
come off the rune as the rune goes dark. Then its weight tips forward and it falls flat on its face like a statue
pushed over: slow at first, then fast. It hits hard (big shake, dust on both sides, grit thrown up), rocks back once,
settles, and the last of the grit falls on it.

#### Storm Kite

**Entrance (2.5 s).** It glides down from high up off the right edge, tilted onto one fin. Above its spot it tips its
nose up and cups its fins to brake, and a crackle of static runs along the edges. It sinks a little below its normal
height, gives one deep flap that blows dust off the floor, rises a little too high, and drifts back down into its hover.
It also flies a few pixels past its spot and drifts back onto it.

**Fall (2.1 s, then 0.6 s lying still).** The hit throws it nose up with its fins flung high and static everywhere. The
static flickers out. It loses the air and slides down sideways with one weak flap, picking up speed as it falls. It hits
the floor with a thud and a small bounce, its fins flop up once and then lie flat, and the tail lands last. It ends in
its own down pose, flat on the ground.

#### Ashwalker and Ashwalker (lit)

Both use the same entrance and fall. The lit one's blade burns the whole way in.

**Entrance (2.65 s).** It walks in out of the drifting ash (it fades in as it comes), taking long steps with the glaive
on its shoulder. It stops with its weight on its front foot. It brings the glaive down off its shoulder and knocks the
end of the pole on the ground, which puffs up ash (and a few sparks if the blade is lit). It puts a hand to the brim of
its hat and looks the party over, then swings the glaive back onto its shoulder and stands ready.

**Fall (2.2 s, then 0.6 s still).** The hit knocks its hat forward and it rocks back, then sways. The glaive comes down
and it jams the end of the pole into the ground to hold itself up. It slides down the pole onto one knee (a thud and a
puff of ash), sinks a little more, and bows its head. If the blade was lit, the fire goes out about a second after it is
down, with a hiss and a few last embers.

#### Rod Bearer

**Entrance (2.9 s).** It walks in out of the rain (it fades in as it comes), carrying the fork rod like a walking stick.
The crown of rods on its back sways with its steps, and every footstep has its own sound and a little dust. It stops and
knocks the rod's foot on the ground. It licks a finger and holds it up into the wind with its head tipped back. The
fork crackles and the crown's wire hums. It lowers its hand and stands ready.

**Fall (2.3 s, then 0.6 s still).** A jolt goes through it and sparks fly off the crown, with the fork flickering. It
jams the fork down to hold itself up, drops onto one knee (a thud and dust), sinks a little more, and its free arm hangs
as its head goes down. A last few sparks run down the rod into the ground.

#### Ember Smith (white iron) and Ember Smith (past half)

These two are the Smith himself, started at a later stage, and they are only used for filming. They are never met in a
real run, and every fight with them is a fresh fight. They now use the Smith's own entrance and fall, so they look the
same as the real Smith fight.

#### Left as they are

- **The Strider.** It already has both. Its fall is set up a different way (`Object.defineProperty(FALL, 'strider')`
  in js/foes/strider-fx.js), so a search for `FALL.strider` doesn't find it. That fall picks one of two endings: it
  lies down if it was ever made to run, and otherwise it turns and walks home.
- **The Master (master, masterBig) and Nobody's later forms (nobody2, nobody3, nobody4).** Their stillness and their
  own rules are what those fights are about, so an entrance or fall would get in the way. Each of those fights also
  has its own scenes around it.
- **The Stranger's lamps (slamp, keptlamp).** These are objects that work by the fight's rules, not foes that walk on or fall.
- **The planted rod (rbrod).** The Rod Bearer plants it during the fight. It already handles its own fall (it tips
  over and disappears, `ownFall`), so the view never plays a fall for it.
- **The Frozen Bearer's ice coffin (fbcoffin) and the Ash Mother's copy (amcopy).** These are objects too. The copy already has its own
  short fall, where it bursts apart (amState).
- **The Stranger (strangerOld too).** It has its own way of giving up the fight.
- Training dummies (puppet, post) are not real foes.

#### How it was checked

- Syntax: `new Function(...)` on the file.
- In headless Chrome, using a throwaway copy of tools/film.html and tools/strip.html with this file loaded after the
  other anim62/63 files: each entrance (`&wait=all&arrive=1`) and each fall (`&ehp=0.001`) was saved as frame sheets
  and looked at.
- mkjumps-style pop check (30 frames a second, every pose channel) on every entrance and fall, alone and with three
  foes at once: no one-frame pops. The only things it flagged were not from these entrances or falls: the hero's own
  moves, the golem's run home being cut short when the fight ended, the kite's idle roll, and a glaive angle that is
  written as -466 one frame and -105 the next, which is the same angle on screen.
- Two problems found and fixed along the way:
  - The Ashwalker's far hand was first set with `l2`. Blending away from `l2 -99` (which means a free hand) slid
    the grip down the pole for a moment and drew the pole through the floor. The far hand is now placed on the pole
    by position instead.
  - The kite's fall started from a pose that had already lost its roll (the art moves roll into bank), so it snapped
    level on the first frame. The fall now puts the roll back.

## The whole game (step 11)

Every move of every fighter measured again, the game before plans 62 and 63 (`?kit=61`) against now:
docs/anim-pass/motion-62-all-start.csv and motion-62-all.csv (`node tools/motion62-run.js out=... cap=50`; the whole
game takes about 25 minutes, so the run now takes a cap= in minutes).

| | moves | fails, checks 1-5 | pass every check |
|---|---|---|---|
| Party (pair moves included) | 122 | 64/78/46/68/83 → 38/30/14/52/21 | 14 → 47 |
| Foes, bosses, secret bosses | 610 | 199/341/219/152/296 → 106/130/130/94/66 | 166 → 386 |
| All | 732 | 263/419/265/220/379 → 144/160/144/146/87 | 180 → 433 |

Moves that now fail a check they passed before (8):
- Tess's Piercing Shot, Pop Fly, Rime Coffin, Snare Line, Tether Shot (check 4: the same path as another of her shots).
  Her shots all draw the bow the same way now, which is what drawing a bow is; left. Shell Ward's carry is 1.8 (under
  2); it is a ward, not a blow; left.
- Simon's half of Crossfire (still 0.6 s and check 3): the new Crossfire from step 1 has twelve cuts where the old had
  one, so the two rows don't measure the same thing. The still stretch is his wait during the hand-over; known since
  step 1.
- The Hunter's Reckoning (the nest boss) had lost its carry after the dive (3.4 → 0): fixed, carry 3 now
  (anim62-boss-a.js).

Found in real fights (tools/mkjumps.py) and fixed: an enemy struck while swaying (dazed, or the Hunter's idle) had its
tilt put back to 0 on the blow and snapped back after the recoil. view.js now adds the recoil to the tilt it has.
Pops: the Hunter's fight 103 → 94, the Ogre and Golem fights 373 → 364.

The review page: tools/compare.html, the "Every move: ..." groups at the end of the list (688 clips: the five party
members, the ten pair moves, every foe and boss), made by `node tools/mkreview62.js` into tools/review62-list.js. The
"Before = plan 62 only" box shows plan 62 without plan 63 on the left instead, so plan 63's change is seen alone.

The test bot (tools/humanbot) played 14 runs through both areas with no errors and cleared the game.
