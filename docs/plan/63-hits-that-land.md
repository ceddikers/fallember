# Plan 63: hits that land hard, and bigger poses

## Where it stands (2026-12-17)
Steps 0-4 and 6 are built, uncommitted, in js/anim63.js (plus small hooks in js/view.js and the `ANIM63` switch in
js/fx.js). Step 5's verdict is still open: the user said "continue working", so step 6 rolled everything out at the test
group's size; the sizes are one table (P63.T, H63.HOLD) when the verdict comes. Clips: tools/compare.html, the
**Plan 63** group (left: plan 62's game, `&kit=62`; right: now).
- What the study found (step 0), which changed the plan:
  - The hold on contact is drawn only: the pose waits, then catches up (View.warp). After a move's last blow the time is
    spread over the rest of the move, so a longer hold never moves the end of a move. The engine's own allowance for it
    (js/engine.js freezeOf) is left as it is. Between blows the catching up is now spread over the time to the next blow
    too (H63.soften), not done in a tenth of a second.
  - Blows that land on the party already shook the screen and blocks already had a braced reaction; what was missing was
    any shake under the party's own heavy blows. So 1c is only the party's blows on enemies.
  - Settings already has Reduced motion, which turns every shake down to a third. No second setting.
  - Blows by weight across the game: 1158 light, 440 medium, 305 heavy, 436 crushing-weight.
- 1a: the hold table (H63.HOLD), rapid strings (under 0.2 s apart) keep the old hold.
- 1b: the party's flinch / stagger (their hurt) / thrown poses for all five (made from each one's own hurt pose:
  push63). Enemies thrown back harder by heavier blows; a crushing blow lifts a light foe. A good block knocks the
  attacker back a little.
- 1c: a short shake under the party's heavy and crushing blows (1.5-2.5 px; 3-4 px).
- 1d: left as it was (the striker already rebounds off a blow that lands: View kick). Revisit after the verdict.
- 2a/2b: P63.move pushes a move's wind-ups and lowers its low point by temperament (heavy 1.5x and 5 px lower, a person
  1.3x and 3 px, Ash 1.25x and 3 px, quick 1.12x and 1.5 px, the weapon's angle left alone for quick ones). A pose a hit
  lands on is never pushed, nor walking, running or dashing.
- The test group: the Road Ogre (Nail Driver, Wide Swing, Batting Practice, Hammer It In), the Ash Walker (Match, Mill,
  Hook), the Storm Dancer (Step, Down, Clap, Stoop), the rival (Flash, Crescent Wave, Three-Star Cut), Ash (Heartfire,
  Sunbreaker). Measured against plan 62: no check worse on any move; low points 4 -> 9 px (Ogre), 3 -> 6 (Ash Walker,
  Ash), 2.5 -> 4 (rival), 2.2-6.4 -> 3.7-7.9 (Dancer).
- Checks: cuecheck 1478 frames, 0 faults; check.js 20 gave the same results as before plan 63, line for line.
- Step 6, the rollout: 189 moves of 30 fighters (the party but Celestia, whose moves are songs; every castRig foe and
  boss but those still on purpose: the Master, Nobody, the Saint, the Shrouded Man, the One Wing). Temperaments: Simon
  quick; Tess, Celestia, Sophie soft (1.18x, 2 px, their bow, staff and book kept at their angles); foes heavy from mass
  1.8, quick at 0.8 or less and the fencers, a person otherwise. Left out: pair moves, ultimates, scenes, songs, moves
  with no body hit, moves whose keys are written as they start, and the beasts (their drawings have their own channels:
  a pass of their own, with plan 62's step 9). Fourteen moves measured worse when pushed and were left as plan 62 had
  them (the WORSE list in js/anim63.js). 371 moves measured: fails 73/69/55/86/39 -> 62/69/54/73/30, passing all five
  159 -> 173 of 317 with hits, no move worse; low points deeper on 172 moves (3 px on the median). Tables:
  docs/anim-pass/motion-63-start.csv (plan 62) and motion-63.csv.
- Step 6, the beasts (the user said "continue working" again): their drawings have their own channels, so the body
  channels are found from each art (numbers with more than three values across its poses, but travel, turns and spins,
  effects and switches: beastChans63); the low point is their crouch where they have one ('sink' is burrowing). 29
  beasts, about 150 moves, heavy 1.4x and 4 px, others 1.25x and 2.5 px. 224 moves measured: fails 30/105/38/75/65 ->
  27/105/36/73/58, no move worse (three breath moves left as they were), low points deeper on 42 (the rest have no crouch).
  Most of their remaining fails are plan 62's, whose beast step (9) hasn't been done. Tables: motion-63-beasts(-start).csv.
  Left as they are: the Sawyers (two bodies), the swarm, the lamp, the cloud eel.
- Step 7, the whole pass: the human-like bot (tools/humanrun-drive.js average, 15 runs, seed 1) through both areas, plan
  62 against now. It found a crash: a pushed pose missing from a drawing that plays the same move (the Nest Mother's moves
  are listed on the Hunter too; one of Simon's borrowed moves). Fixed by giving every drawing that has a pose its pushed
  name too (the end of js/anim63.js). After the fix: no errors in 15 runs, the game cleared; area 1 on run 6, area 2 on
  run 15 (plan 62: 5 and 14). The runs match to run 3; the bot times some guards from the enemy's pose, which now looks
  different, so its timing moves a little. Hit times don't: check.js 20 the same line for line, cuecheck 0 faults.
- Fixed after the user saw the Ogre's Wide Swing look worse than plan 62's: weapon angles (wa, wb, ca) were pushed
  like any other number, from the standing angle, so a club or blade drawn far back (the Ogre's: -118 standing, 150-206
  drawn back) was spun 130-160 degrees more and whipped most of a circle into the hit. Weapon angles are no longer pushed;
  the body and arms reaching further carry the bigger wind-up. Every weapon move with a big draw-back was touched by this
  (Simon's, the rival's, Sable's, the Collector's among them).
- Not done: one review page of every move (step 7's second half); the clips in compare.html cover a sample.


Written 2026-12-17, after plan 62's step 8. The user asked how to make the animation more satisfying than plan 62's fixes
alone (which I put at about a 30% gain), and picked the first two of five ideas: **hits that land hard** and
**bigger poses**. Plan 62's steps 9-11 (beasts, everything that isn't an attack, the whole-game pass) wait until this
plan's test group has a verdict.

## Why

Plan 62 takes faults out: frozen waits, snapped releases, weapons stopping dead, no low point at the end. A move with no
faults looks correct, but it doesn't feel strong. Two things make 16-bit fights feel strong:

1. **The moment of the hit.** The game sees the hit when the striking part rests on the target for a few frames, the one
   who is hit is visibly thrown by it, and the screen and floor answer a heavy blow. Today:
   - The hold on contact (js/engine.js `freezeOf`) depends on the press and on the blow's weight, but it is short: a
     good press on a light blow holds 0.045 s (one or two frames), and a heavy one only 0.085 s.
   - The party has one hurt reaction for every blow (js/view.js `hurt`: one pose, pushed back 7 to 18 px).
   - The screen shakes only on the blow that wins the fight and in a few moves' own effects (the golem, the gunman,
     Sophie's spells, two boons). An ordinary heavy club blow doesn't shake anything.
   - A blocked blow looks much like a blow that lands.
2. **How far the poses go.** Plan 62's low points are 3-4 px and its wind-ups move a few pixels. Old 16-bit games push
   poses much further than real bodies go: the crouch before a big blow is deep, the reach back is long, a heavy body
   squashes before it springs and stretches when it leaps. That push is most of the punch.

## Rules that stay

- **No gameplay change.** Hit times, press and guard windows, hit counts, damage, costs, targets and slow motion stay as
  they are. `node tools/check.js 20` must give the same replay digests before and after, and tools/keytiming.js must
  still pass.
- **Everything behind one switch,** `ANIM63` in js/fx.js. `?kit=62` shows the game as plan 62 left it.
- **The one who is hit stays visible** ([[hits-on-the-model]]): effects go behind them, no splinters on the face, one
  flash colour, outline kept. **No rings over a hit** ([[no-hit-ring]]).
- **Whole-body motion** ([[physical-enemy-motion]]): bigger poses come from the body (hips, shoulders, knees), not from
  stretching the picture. The sprites are pixel art drawn from rigs: no scaling or skewing of pixels.
- **Each fighter keeps their own feel** (plan 61's temperaments): heavy foes go much further, quick ones go sharper
  rather than bigger, fliers stretch, the Master stays calm with small swings.

## Part 1: hits that land hard

**1a. A hold on contact by weight.** Four weights, from the blow's own `wt` (`blowWeight`):

| Weight | Examples | Hold on a good press (now → new) | Hold on a clean press (now → new) |
|---|---|---|---|
| light | Simon's pokes, quick taps, darts | 0.045 → 0.05 s | 0.07 → 0.08 s |
| medium | most sword cuts, claws | 0.06 → 0.08 s | 0.10 → 0.12 s |
| heavy | clubs, hammers, the Shell Beast | 0.085 → 0.11 s | 0.15 → 0.17 s |
| crushing | a boss's biggest blow, an ultimate's last hit | (as heavy) → 0.14 s | (as heavy) → 0.20 s |

Rapid strings (blows less than 0.2 s apart) keep short holds, or they stutter. The first job of step 1 is to find out
whether the hold is only drawn (js/view.js `warp`) or also moves the fight's clock (js/engine.js `tailLate`). If it moves
the clock, the longer hold has to come out of the move's own follow-through, so the move ends when it did.

**1b. Reactions by weight, for both sides.**
- *The party*, today one hurt pose: three steps. **Flinch** (light: head and shoulders snap back, feet stay).
  **Stagger** (medium: one step back, arms out). **Thrown** (heavy and crushing: pushed back further, one knee dips,
  then they recover into their stance). Each member gets their own three poses (Ash takes it with his weight, Simon
  turns with it like a skater, Sophie clutches the grimoire, Tess covers her bow, Celestia's staff takes it).
- *The enemies* already have a hurt pose and a spring push (`flinchOf`, `recoilOf`). Heavy hits push further and rock
  them longer; crushing ones lift a light foe off its feet for a moment.
- *A blocked blow* gets its own look: the one blocking slides back on planted feet, sparks where metal meets metal (or a
  dull puff for a shield or staff), and the attacker's weapon bounces back off the block instead of following through.

**1c. The screen and the floor answer heavy blows.** A short shake for heavy blows (1.5-2.5 px, 0.12-0.2 s, the way
the blow went) and for crushing ones (3-4 px). Nothing for light and medium. Dust or grit from the floor under heavy
blows that land on or near the ground; a blow from above drives a little dust out sideways. A small setting turns the
shake down or off (there is none yet).

**1d. The striker feels it too.** A heavy blow that lands bounces the striker's weapon up a little before the
follow-through, and the striker's hips dip on contact. A blocked one bounces further back.

## Part 2: bigger poses

**2a. A tool that pushes poses further.** For a move, take the wind-up, the contact and the low point after it, and
push each one further from the standing pose by a factor: hips lower, reach longer, shoulders turned further. It stops
at each body's limits (arm and leg length, the floor, the drawing's edges). New pose names only, like plan 62.

**2b. How far, by temperament:**
- **Heavy** foes and bosses (the Road Ogre, the Smith, the Shell Beast, the Bearer, the Ash Pilgrim): wind-ups go about
  1.5 times as far; the crouch before a big blow and the low point after it go 2 to 3 times as deep (8-10 px instead
  of 3-4); before a leap or a slam they squash down (wide knees, low hips) and then stretch up.
- **Quick** ones (Simon, the rival, the Storm Dancer): no bigger, but sharper. A smaller gather that snaps harder, and a
  stop that holds the pose a frame longer before the rebound.
- **Fliers**: they squeeze smaller before a dive and stretch long in it.
- **Ash**: between the two. His wind-ups reach about 1.25 times as far, his low points go 1.5 times as deep.
- **The Master**: no change to his size of movement (his rule). His weight shows in the ground: crater, dust, shake.

## Order

After each step: `node tools/cuecheck.js`, `node tools/check.js 20` (same digests), no console errors, the step's clips
in tools/compare.html (left plan 62, right plan 63), a line in docs/open-verdicts.md.

0. **Study.** Measure today's holds, reactions and shakes for every weight. Find out whether the hold moves the fight's
   clock. List every move's blows by weight, so the table in 1a lands on real moves.
1. **The switch and the hold table** (1a), with the rule for rapid strings.
2. **Reactions** (1b): the party's three steps, the enemies' heavier push, and blocks.
3. **Shake, dust and the striker's bounce** (1c, 1d), and the shake setting.
4. **The pose tool** (2a), then **the test group**: the Road Ogre (heavy), an Ash Walker (a person), the Storm Dancer
   (quick) and the rival (sword), plus Ash's Heartfire and Sunbreaker. Parts 1 and 2 together on these six.
5. **The user's verdict on the test group.** I stop here until the user has watched the clips and said how far is
   right: more, less, or as it is.
6. **Rolled out** to the rest at the chosen size: the party, then the weapon foes, the bosses, and the beasts.
7. **Whole pass**: the human-like test bot through both areas (tools/humanbot.js), and one review page of every move,
   plan 62 against plan 63.

## Open questions for the user (answered by watching step 5's clips)
- How long a hold feels good before fights start to feel slow.
- How strong the shake should be, and whether the party's own blows shake the screen too or only enemy blows on them.
- Whether the party's "thrown" reaction may put a knee on the floor.
