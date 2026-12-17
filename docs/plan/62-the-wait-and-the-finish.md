# Plan 62: the wait and the finish, for every animation

2026-12-17. The user sent a second study of Ash's sword (E:\hyuugame\docs\reference\ash-sword-motion-claude.md and
ash-sword-motion.html) and asked for what it teaches to be used to polish every animation in the game and make each one
more satisfying. Their favourite is the revised Heartfire.

Plans 60 and 61 gave everyone the rework's *timing* (real time into a hit, 60 drawings a second) and *order* (feet, hips,
chest, hands, the point last). Both were mostly done with shared tools that re-time and re-order poses that already
existed. This plan is about the poses themselves, one move at a time: what the body shows while it waits, what is left
to happen after the hit, and how the move ends.

## Where it stands (2026-12-17)
Steps 1-8 are built, uncommitted, waiting on the user's eye. Write-ups: docs/anim-pass/plan62-writeups.md. Verdict lines:
docs/open-verdicts.md. Before/after: tools/compare.html, the **Plan 62** group.
- Step 1: the Crossfire rework is in js/pairduel.js (the plan-61 version kept inside it for `?kit=61`).
- Step 2: tools/motion62.html (+ motion62.js, lead62.js, `node tools/motion62-run.js`) measures every move the party plays
  from pose keys; docs/anim-pass/motion-62-start.csv is plan 61's game, motion-62.csv is now. compare.html has frame by
  frame, the tip dot and path, effects off and the four beat buttons.
- Steps 3-6: js/anim62-ash.js, js/anim62-simon.js, js/anim62-party.js (Tess, Celestia, Sophie), js/anim62-pairs.js (the
  nine pair moves and the three enemy pair moves; there are three, not four).
- Step 7, the 26 weapon foes: js/anim62-foes.js (shared tools and a guard that stops the page if any hit time moves),
  js/anim62-foes-a.js (rival, Stranger, Ash Pilgrim), -b.js (Smith, Thunder Knight, Lancer, Storm Dancer), -c.js (Ash
  Walkers, Bell Wardens and the road's working people). The meter now reads enemy blows, follows each foe's weapon point
  (tools/lead62.js) and reads the people's hips from the body. 185 moves, fails by check 53/116/67/32/102 → 17/37/33/15/2 (after the sword-jump fix)
  (docs/anim-pass/motion-62-foes-start.csv and motion-62-foes.csv).
- Step 8, the bosses: js/anim62-boss-a.js (area bosses), -b.js (Sable, Ink Master, Six-Shot, Collector), -c.js
  (Shrouded Man, Saint, One Wing; Nobody and the Master left as they are). 235 moves, fails by check
  119/119/114/78/121 → 68/50/73/54/42; passing all five 2 → 76 of 178 with hits (docs/anim-pass/motion-62-bosses-start.csv
  and motion-62-bosses.csv). Sable's blades turn through straight down too (js/foes/sable.js saTurn, 12°).
- Step 9, the beasts (after plan 63, the user: "looks right, keep building"): js/anim62-beasts-a.js (area 1: golem,
  boar, Duskwing, Stag, Hunter, Shellback, Rockjaw, Fogfang, Stalker, Moth, Crawler, Jackal, Beetle) and -b.js (area 2:
  Kite, Ram, Whelp, the Thing on the Roof, Coal Toad, Strider, Cairn, Drake, Ash Mother, Hoard Keeper, Hush Owl, Cloud
  Eel), with each beast's leading point and hips in tools/lead62-beasts-a.js and -b.js. 179 moves: fails
  20/103/29/58/64 -> 18/40/21/33/18, passing all five 51 -> 113, none worse. Tables motion-62-beasts(-start).csv. The
  Swarm and the Stranger's lamp are left as they are. Test bot: both areas, no errors; check.js 20 the same.
- Step 10, not attacks (the user: "Go on to step 10"): js/anim62-react.js (the party's guard, block, dodge, hurt, plan
  63's flinch and thrown, the knock-out and a new get-up; view.js plays the last two) and js/anim62-life.js (entrances and
  falls for the golem, kite, Ash Walkers and Rod-Bearer, by a helper). Measured by tools/motion62.html &react=1: 45
  reactions, fails 21/3/18/10 -> 2/4/2/5. Simon's rapier turns through straight down instead of flipping (duelist.js
  duelTurn). Ash runs on a Swap (view.js runPose). Victories, the campfire and enemy hit reactions measured clean. Story
  scenes not measured.
- Step 11, the whole game (the user: "Go on"): every move measured again, before plans 62-63 against now: 732 moves,
  fails 263/419/265/220/379 -> 144/160/144/146/87, moves passing every check 180 -> 433 (docs/anim-pass/
  motion-62-all-start.csv, motion-62-all.csv). Eight moves newly fail a check: five of Tess's shots share one draw path
  (left), Shell Ward (left), Simon's Crossfire half (a different move since step 1), the Hunter's Reckoning (fixed).
  An enemy's sway was zeroed on every blow (view.js recoil tilt, fixed). The review page of every move is in
  tools/compare.html ("Every move: ..."). Bot: 14 runs, no errors, game cleared. **Plan 62 is built.**
- The meter doesn't follow a song's beats (Celestia's calls), so some of her readings are false stills.
- The rival's and the Knight's swords jumped from front to back in one frame when the blade passed straight down near
  the floor. Fixed (the user said "fix"): js/cast.js castFloorTurn turns the blade through (shortening, pointing at us),
  used by rival.js rvAng and thknight.js tnRig behind ANIM62; the rival's resting point-down poses are set just outside
  the turn (end of js/anim62-foes-c.js) so they look as before. Jumps 34 → 4 (blinks, and Golden Wheel's fastest whip).
- Open for the user: Crossfire's low landing, now vs a higher chest and clearer bent knee (compare clip, `&cfknee=1`);
  Simon's Blade Waltz overhead opening; a fix for Simon's blade flipping under the floor (js/duelist.js duelAng, not made).

## What the study adds

Heartfire's hit is at 1.60 s in both versions and the gather is 0.85 s in both. What changed is the drawings at each end
of that time.

1. **The wait has to show something.** Old: he was already crouched at the draw, so 0.85 s passed between two nearly
   equal poses (the tip moved about 1 unit). New: he starts tall with the point high, and over the same 0.85 s sinks and
   pulls back (the tip drops 28 units, the hips go from height 13 to 7 and from 3 forward to 9 back). The start pose of
   a wait is chosen to be far from its end pose: different height, different side, different direction.
2. **A long wait against a short release.** The release went from 0.085 s to 0.14 s, still a sixth of the wait. The
   coil ends exactly where the release begins, with no dead gap.
3. **The hit is not the end of the reach.** Old: the tip was at its furthest on the hit frame (50.7) and stopped. New:
   it is at 48.0 on the hit and carries to 52.3 after. The front foot has already landed (18, and stays 18), the chest
   has turned, the hands carry on, the hips drop and the back heel lifts.
4. **Each move has its own tip path.** Heartfire draws back and goes out flat. Three Cuts goes over his head in a curve
   (0.05 s before the hit the old point was still behind him at -16.8; the new one is already over at +23.5).
   Gravebreaker goes up and comes down. Two moves that trace the same line feel like the same move.
5. **An ending has a bottom.** Gravebreaker: feet down (hips 10), sink (4), a small rise (6), then home. The lead foot
   stays on 16 through all three. The player sees the lowest pose before he leaves.
6. **A passed object leaves a hand and arrives in a hand.** Crossfire: the sword's flight starts and ends on the drawn
   blade at the grip, and the one who catches it gives under it (Simon reaches, dips, then lifts).
7. **Effects let the body be seen.** The trail follows the real tip; old trails don't pile up over the current cut; the
   closing flash opens from its middle so the pose after it is visible.

## The seven checks

Every animation in the game is put through these, measured first and then judged by eye.

| # | Check | How it is measured | Usual fix |
|---|---|---|---|
| 1 | The wait shows something | any stretch of 0.3 s or more before a hit where the leading point (tip, fist, horn, casting hand) and the hips both barely move | change the pose at the start of the wait; never the time |
| 2 | Long wait, short release | release 0.10 to 0.18 s (snaps listed below stay); no still gap between the end of the wait and the release | start the release where the coil ends |
| 3 | Travel left after the hit | the leading point's movement in the 0.15 s after a hit; flagged when it is under 2 units | pull the contact pose back a little and add a carry pose |
| 4 | Its own path | the tip's path drawn for every move of one fighter on one sheet; flagged when two match, or when it reverses or jumps between two drawings | curve for a cut, flat line for a thrust, up and down for a slam |
| 5 | The ending has a bottom | after the last hit: a change in height or a held low pose before going home; the foot carrying the weight stays put | touch, sink, small rise, then home |
| 6 | Hands meet objects | thrown, caught and passed things: distance from the object to the drawn hand on the drawings each side of release and catch | fly from hand to hand; the catcher gives |
| 7 | The body is seen through the effects | the finish looked at with effects off, then on | trail on the real tip; shorter-lived trails; flashes that open from the middle |

## What carries over and what changes per fighter

The checks are the same for everyone. How each one passes them depends on who it is (the temperaments from plan 61).

| Who | The wait | The carry and ending |
|---|---|---|
| Ash (ash) | sinks and pulls back from a tall start | point travels on, hips drop, back heel up |
| Simon (quick) | small and fast: a glide back on the blade edge, the point drawn in | the point flicks past and he glides out of it; no heavy sink |
| Tess | the draw is the wait: bow arm rises, string comes to the face over the whole time | release stays a snap; bow arm drifts up, string hand flung back |
| Sophie | the charge is the wait: grimoire and free hand move apart or rise as the spell builds; hips and shoulders show it (her legs are whole drawings) | hand follows the spell out, then she settles back |
| Celestia | staff lifts with the song, weight to the back foot | the toll carries the staff down through, knees give |
| Heavy foes and bosses | slow, large change in height; the wait can be long | they have to catch their own momentum: long sink, slow rise |
| Quick foes | short, sharp gather | decisive stop, tiny rebound |
| Flying and floating | they squeeze smaller and drift back | they overshoot, drift and settle; nothing plants |
| Beasts | the head, horn, claw or tail is the "tip"; the haunches are the hips | body follows through past the target line, haunches sink |
| The Master | stays calm with small swings (his own rule); his wait is stillness on purpose and his weight is in the crater and aftershocks | check 5 applies to the ground, not to him |

## Left as they are

- Tess's releases and other snaps listed in plan 60.
- Last Ember and Twin Embers.
- Simon's teleport cuts.
- Fake-outs and tells whose stillness is the point (each one named in the ledger as an exception, not skipped silently).
- All play: hit times, press and guard windows, hit counts, damage, costs, targets, slow motion.

## Order

Everything goes behind one switch (`ANIM62`); `?kit=old` shows the version before this plan. After each step:
`tools/cuecheck.js`, `tools/check.js 20`, no console errors, the step's moves added to `tools/compare.html`, and a line
in docs/open-verdicts.md.

1. **Bring Crossfire's rework over from E:.** The solo sword rework is in this copy; the Crossfire one (the passes from
   hand to hand, Simon's catch, the twelve cuts, the X that opens from the middle) is not. E: is on an older build, so
   it is merged by hand into js/pairduel.js, pairmoves.js, pairscene.js and hero-gc.js, keeping plans 60 and 61.
2. **The measuring page.** One tool that plays every move of every fighter with a fixed anchor, samples the leading
   point and the hips every 0.01 s, and writes checks 1 to 5 to docs/anim-pass/motion-62.csv. Each art names its own
   leading point. tools/compare.html gets what the study's page has: a dot on the tip, the path line, effects on/off, a
   step of one hundredth of a second, and Draw / Gather / Contact / Carry buttons.
3. **Ash, the rest of him.** The study covers Three Cuts, Heartfire and Gravebreaker. His other moves, ten more
   finishers, ultimates, guard, hurt, items and idle get the seven checks with Heartfire as the bar. The study's open
   question is shown side by side: his low Crossfire landing with a higher chest and a clearer bent knee.
4. **Simon.**
5. **Tess, Celestia, Sophie.**
6. **The nine other pair moves** (checks 6 and 7 most of all), then the four enemy pair moves.
7. **Sword and weapon foes:** the rival, the Stranger, Ash Pilgrim, Thorn Knight, Lancer, Smith, Storm Dancer, Bell
   Wardens, Ash Walkers and the other people.
8. **Bosses,** area 1 then area 2, then the eight secret bosses (two helpers, one file group each).
9. **Beasts and the remaining common foes** (the list plan 61 left as "per-move weight poses still to do").
10. **Everything that isn't an attack:** entrances, falls, hurt and guard poses, dodges, victory, level-up, items, the
    party counter, and the figures in camp, town and story scenes.
11. **Whole-game pass:** the measuring page over everything again, a human-like run of both areas, and one review page
    with every move old against new.

The ledger counts 84 party moves, 72 boss moves, 145 elite moves and 472 common-foe moves. Step 2 says how many of them
fail which check, and the later steps are sized from that.

## Each move's write-up

Before / after / why it feels different / two moments to compare / what is still unsure, as the study asks.
