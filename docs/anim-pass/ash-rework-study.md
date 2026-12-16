# Why Ash's rework moves better (study, 2026-12-16)

The rework was made in the E:\hyuugame copy (its films and side-by-side page are in
`E:\hyuugame\docs\look\ash-motion\rework\`). It was brought into this copy on 2026-12-16.
Nine game files were changed (`hero-gc.js`, `moves.js`, `view.js`, `herofin.js`, `plus/hero.js`,
`plus/hero2.js`, `arts.js`, `animgen.js`, `skillfx.js`). After the move, `tools/check.js 20` and
`tools/cuecheck.js` match the baseline: 0 presses judged differently, 1478 cue frames, 0 faults.
Plan 59's own weight tweaks to `hero-gc.js` were dropped in favour of the rework. The rolling Heartfire wave in
`skillfx.js` was kept.

The rework's gains come in this order of importance: timing, how the body moves within one stroke, how the rig
follows the keys, and only then the poses themselves.

## 1. The swing is allowed to happen (timing)

Before, almost every cut reached its contact pose in **0.045 s** (`[0, 'cutA', 0.045, 'in']`). At 30 frames a
second that is one or two drawings, so the sword jumped from the wind-up to the hit: a pose flash.
The rework gives the stroke time to travel:

| Key | Before | Rework |
|---|---|---|
| Three Cuts, cuts 1-2 | 0.045 | 0.135 |
| Three Cuts, cut 3 | 0.045 | 0.16 (coil starts at -0.16, not -0.05) |
| Quick Slash | 0.045 | 0.105 |
| Rising Ember rise / slam | 0.045 / 0.045 | 0.135 / 0.175 |
| Heartfire thrust | 0.045 | 0.14 (coil starts at -0.14) |
| Cinder Wheel cuts | 0.045 | 0.15 / 0.14 |

The hit time does not move, so press timing is unchanged (cuecheck agrees). Only the approach starts earlier. The
eye now sees the blade travel the arc that the smear draws.

## 2. The body moves in order, not all at once (`ashStroke`)

Before, every joint went from pose A to pose B on one shared curve. In the rework's stroke each part runs on its
own clock, so the force travels up from the floor to the point:

- front foot: arrives first (`t * 1.55`), so the weight has somewhere to land
- hips and back leg: next (`t * 1.26`)
- chest, twist and head: on the plain curve
- hands: later (`t^1.42`)
- blade angle: last (`t^2`), so the point whips through at the end

This is the "overlapping action" rule from the sprite guide, applied inside a single stroke. It is the main
reason the cuts feel heavy.
A high cut also bows the hands out and up (`sin` arc) so the sword clears his head, instead of passing in a
straight line through it. A thrust has no change in pitch, so it gets no arc and stays on its line.

## 3. The rig stops lagging behind the keys

The keys already ease into each pose. The rig then chased that target again with its own smoothing
(`1 - exp(-32 dt)`), so the hands arrived late and the fire led the sword. During his attacks the rework sets
`rig.snap`, so the body follows the keys exactly while the scarf and hair still swing. Attacks are also drawn at
**60** frames a second (was 30), with the smear sampled from the real stroke path (`smear.sample`), so the trail
matches the swing.

## 4. He stays planted

- **No push-back:** the hit no longer knocks him back (`kick`), and a clean hit no longer slides him (`glide`). The
  pose decides where his weight is, and a shove would undo it.
- **Strike distance:** he now strikes from 43 px (`strikeReach`), the true length of his fully stretched arm and
  blade, so the drawn thrust actually reaches the target.
- **Moving feet:** when his stance widens or closes, the foot that moves lifts on the way (`ashBlend`). It no
  longer skates.
- **Running home:** he leaves with a small hop.

## 5. Weight: big hip travel from back foot to front foot

Every pose is written in one form: `ashPose([hips fwd, hip height, chest lean], [lead foot, rear foot, lifts],
[hand], [blade yaw, pitch], twist, free hand)`. The crouch comes from hip height and the head lean from chest
lean, so the parts can't contradict each other.

Each wind-up puts the hips back over the rear foot, and each cut throws them out over the front knee:

| Move | Hips forward: wind-up → cut, before | Rework |
|---|---|---|
| Three Cuts, cut 1 | -3 → 6 (9) | -6 → 7 (13) |
| Three Cuts, cut 3 | -3 → 10 | -7 → 9 (16), after a coil |
| Heartfire | coil -4 → thrust | coil -9 → thrust 9 → 12 (21) |

The shoulders wind and unwind as well. Twist goes from +0.95 to -0.48 on cut 1, where before it went from 0.4 to
-0.2, so the chest turns about twice as far as it did.
Each follow-through ends on the far side of his body and becomes the start of the next wind-up, so the three cuts
chain like a figure eight. The free hand stays off the hilt on one-handed moves and swings out to balance him.

Heartfire is the clearest case:

- **Draw:** he stands tall and sights down the edge.
- **Coil:** he sinks, hips back over the rear foot (-9).
- **Thrust:** he drives through to hips +9, then +12, chest leading, free arm thrown back, rear heel lifting.

## 6. Smaller touches

- **Idle:** he breathes from the hips (`sth`) and shifts his weight slowly side to side, instead of only bobbing
  his arms.
- **Rising Ember:** has real height in the air (7 / 25 / 32).
- **Searing Brand:** has its own cross of cuts (`brand*`).
- **Blazing Rush and Wildfire Relay:** two moves built by the beat generator. They now reuse his hand-keyed poses
  (`poses: [...]`) while still following their own path.

## What the kit zip still gives

The rework covers Ash's body better than the kit did: it is working code in our own rig. Plan 59's
weight measurements say the same as section 5, only more weakly. The kit is still useful for:

- **Separate clocks for effects:** an effect such as the Heartfire wave runs on its own time while he holds the
  pose.
- **The coverage ledger** (`tools/animledger.js`) and the before/after method for everyone else.
- **Ideas for enemies and effects.**

## Rules to carry to the other fighters

1. A contact key needs about 0.1–0.18 s of approach. Never 0.045.
2. Inside a stroke, the order is foot → hips → chest → hands → point.
3. While a fighter attacks, follow the keys exactly (no second round of smoothing). Draw at 60 frames a second, and
   sample the smear from the real path.
4. On a hit, shove neither the target nor the attacker, and strike from the true length of the stretched arm.
5. Wind-ups put the hips over the rear foot, and cuts put them over the front knee (13–20 units of travel). The
   shoulders unwind about 1.4 radians.
6. Each follow-through is the next wind-up. Lift any foot that moves.

## Everything that changed, as a full list (2026-12-16)

### Timing
1. **Hit keys get time:** every hit key's approach went from 0.045-0.06 s to 0.085-0.175 s: regular moves, newer moves
   (`plus/hero.js`) and all eleven finishers. Hit times did not move.
2. **Wind-ups start earlier:** they start earlier to make room (Three Cuts' coil -0.05 → -0.16, Heartfire's -0.05 → -0.14).
3. **No coasting into the hit:** `'lin'` hits became `'in'` (Blazing Rush's passes), so he speeds up into the hit
   instead of drifting into it.
4. **Longer follow-throughs:** they got a little longer too (0.06 → 0.105 s).

### Keys
5. **A load key before every finisher hit** (`fnHcLoad`, `fnQsLoad`, ... eleven in all): a deeper wind-up right
   before the swing. That is the anticipation beat.
6. **A landing key after the big ones** (`fnHcE`, `fnHfE`, `fnPsE`, ...): "give the landing its own key so it can
   absorb the blow before recovery".
7. **The two-turn reset is a 0-length key:** Phoenix Spiral's unwinding of two turns became a key with no length, so
   at 60 frames a second it is never drawn.

### How a key is played
8. **`ashStroke`, one stroke in order:** inside one stroke, each part runs on its own clock. The front foot comes
   first, then the hips and back leg, then the chest, twist and head, then the hands, and the blade angle last.
9. **An arc for high cuts:** the hands bow up and out so the sword clears his head. A thrust keeps its line.
10. **`ashBlend`, feet lift:** a foot that travels more than 4 units lifts on the way.
11. **A hop home:** leaving the target, he goes home with a small hop.
12. **Blade clearance on low sweeps:** low sweeps that come round the near side get a lift in blade angle, so the
    blade doesn't cut through his own wrist on screen.

### Drawing
13. **The rig follows the keys exactly during attacks** (`rig.snap`), with no second round of smoothing. The scarf
    and hair stay loose.
14. **60 frames a second for attacks** (`hz: 60`), up from 30.
15. **The smear is sampled from the real stroke** (`smear.sample`), and the edge path in `view.js` uses the stroke
    curve too.
16. **Thrown finishers smear on the throw** (`fin.D.throw`).

### Staying planted
17. **No push-back on a hit, and no slide on a clean hit.**
18. **True strike distance:** he strikes from 43 px, his real fully stretched arm and blade, so poses don't need a
    shove to reach.

### Poses
19. **One way to write every pose (`ashPose`):** hips, feet, hand, blade, twist and free hand. The crouch comes from
    hip height, and the head lean from chest lean. Nothing contradicts.
20. **Big hip travel:** hips go back over the rear foot in wind-ups and forward over the front knee at contact
    (13-21 units, was about 9).
21. **Big shoulder turn:** about twice the twist (about 1.4 rad).
22. **Swings chain:** each follow-through ends on the other side of the body and is the next wind-up (a figure eight).
23. **The free hand works:** it counterbalances, flung back or braking, instead of resting on the hilt.
24. **His own poses, not borrowed ones:** the borrowed Gravecaller pose sets (`AP.*`, made for a camera looking down)
    were replaced by Ash's own side-on poses. Every finisher, Phoenix Spiral, Blazing Rush and Sunbreaker now use
    them, so all his moves share one body language.
25. **He faces the enemy more:** Sunbreaker went from face 0.6 to 0.2, so he stays side-on to the enemy instead of
    turning to us.
26. **Real height in jumps:** air 7 / 25 / 32 on Rising Ember. Gravebreaker hangs the sword behind his shoulders at
    the top for a beat, then lands on one knee and stays down.
27. **Idle comes from the hips:** he breathes and shifts his weight.
28. **Fewer moves look the same:** Searing Brand got its own diagonal cross instead of borrowing Three Cuts.
29. **Generated moves reuse his poses:** generator moves (`animgen` `poses: [...]`) use his hand-made poses on their
    own path.

### Effects
30. **Fire speeds up with the swing:** an effect can grow faster at the start (`accelerate`), so the fire keeps
    pace with a stroke that speeds up.

## Taking it forward

| Lesson | Where it goes next | How |
|---|---|---|
| 1-4 (hit timing) | 534 hit keys in the game still approach in under 0.08 s: party moves (95), the rest of `moves.js` (48), mage (30), rival (28+22), Sable (22), pair moves, elites, common foes | Add a ledger check ("hit key under 0.08 s"), then fix one family at a time, re-running cuecheck each time. Fast spell flicks can stay if they read as a flick, which only a film can tell |
| 8-12, 13-15 (stroke order, follow the keys, 60 frames a second, true smear) | `view.js` turns these on for the hero only (`who === 'hero'`) | Make them settings on each fighter's art (`stroke`, `snap`, `hz`) so any rig can switch them on. Then give each fighter their own order: archer feet → hips → draw arm → release; duelist toe → hips → point (a glide); enemies whole body → limb → weapon |
| 17-18 (planted) | every party member and physical foe | Push-back only on the one who is hit, never the attacker; set each art's real reach |
| 19-21 (one pose form, hip travel, twist) | duelist, archer, Simon, weapon humanoids, bosses | A pose helper per rig (like `ashPose`), so weight is written as hips over a foot; measure hip travel and twist against Ash's |
| 5-6 (load key, landing key) | every finisher, ultimate and boss heavy blow | Wind-up → load → hit → follow → land. Matches the boss rules (grand moves, crater aftershocks for the Master) |
| 22-23 (chaining, free hand) | multi-hit strings for everyone | The follow-through of hit N is the wind-up of hit N+1; the free limb counterbalances |
| 24-25, 28 (own poses, side-on) | anyone still on borrowed `AP.*` sets (24 places) | Replace them with that fighter's own side-on poses |
| 30 (effects keep pace) | enemy and party effects timed to a swing | Use `accelerate` where an effect starts with a stroke |
| method | everything | Before and after side by side, at half speed, all moves in one page (like Compare-Ash.html), checks unchanged |

## The sword itself (old pose numbers against the rework's)

| Swing | Wind-up, old → new | Contact, old → new | Follow-through, new |
|---|---|---|---|
| Three Cuts 1 | straight up over his head (pitch 2.75) → **over the right shoulder, diagonal** (yaw -1.15, pitch 1.78) | hands at hip height, blade tipped down (u56, pitch -0.3) → **arms out at chest height, blade level** (f30 u76, pitch -0.04) | continues low across the body (yaw -1.52, pitch -0.52) |
| Three Cuts 2 | point down in front (yaw 0.6) → **blade low behind him** (yaw -2.54) | already high, an uppercut (u90, pitch 0.9) → **level sweep** (u64, pitch 0.17) | rises high (pitch 1.38) |
| Three Cuts 3 | overhead → overhead, then a deeper coil (pitch 3.03) | blade near the floor (u40) → **chest height** (u81, pitch -0.23) | low in front |
| Quick Slash | cocked up by the shoulder (pitch 2.1) → **under the guard, blade low behind** (yaw -2.98, hand u51) | → arms out, level (f35 u60) | hand flung up and across |
| Heartfire | blade at the hip → **sighting down the edge** (hands up by the face, u86), then the hilt pulled back | a thrust: angle unchanged the whole way, only the hand travels (-8 → 35) | — |

Rules:

1. **The contact pose is the same for every cut:** the blade is level and on the enemy (yaw about 0, pitch within about
   ±0.25), with the arms stretched out at chest height. Old contacts were often already past the enemy, pointing at
   the floor or the sky. A cut's direction (down, across, up) is shown in its wind-up and follow-through, not in the
   hit.
2. **Wind-ups are loaded diagonally:** behind the shoulder or behind the hip, not straight overhead. Only the heavy
   third cut goes straight up.
3. **Swings alternate sides:** high right → low across → low behind → level → high → overhead. Each follow-through is
   the next wind-up.
4. **The point comes last:** the blade angle moves on `t^2`, the hands on `t^1.42` and the body earlier, so the point
   whips through and is fastest at contact (`'in'`). The follow-through brakes (`'out'`).
5. **The blade's world angle is kept apart from the shoulder turn:** `bYaw = yaw - twist`, and in a stroke the yaw is
   corrected to the blade's own clock. The shoulders unwinding no longer drag the sword off its line.
6. **The arc grows with the angle swept:** the hands bow out by up to 7 and up by up to 12 when the pitch changes a
   lot. A thrust (no pitch change) stays dead on its line.
7. **The off hand sits on the pommel, placed from the blade's angle,** so two-handed grips line up. One-handed moves
   give it its own place to balance him.
8. **Low sweeps past the near side get extra blade pitch,** so the blade clears the wrist on screen.
9. **The trail and slash fire are drawn from the real stroke:** the trail samples are spread evenly along the blade's
   turn (`sqrt(i/14)` through the `t^2` clock).
10. **One swing lasts 0.135 s at 60 drawings a second, about 8 drawings,** inside the "five drawings per swing" rule.
