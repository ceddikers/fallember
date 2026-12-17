# Ash’s sword animation study

**Fallember · Heartfire, Gravebreaker, Three Cuts and Crossfire · 17 December 2026**

## Prompt for Claude

Study the animation changes below. The creator particularly likes the revised **Heartfire**. Use it as the main example of how a long preparation can build anticipation and a short release can feel decisive. Use Three Cuts to understand a curved swing, Gravebreaker to understand a landing, and Crossfire to understand shared motion between two characters.

Use only this study, its companion visual guide if supplied, and the relevant project files. Leave other chats and unrelated asset work out of the analysis. Treat the original animation, the implemented revision and any new idea as three different things. The owner has no coding experience. Explain what they will see first, in ordinary language.

First, explain why Heartfire feels different even though its hit still occurs at 1.60 seconds. Then explain which principles would transfer to the requested move, which would change with the character, and why. If no new move is specified, use the first swing of Three Cuts as a worked comparison. A study request calls for an explanation. When asked to implement a change, follow the workflow and review checks below. Do not claim to have watched a clip or run the game unless you did.

## The idea in plain language

Think of a person landing after a jump. The feet meet the floor, the knees keep bending, the body reaches its lowest point, then it rises. We see the weight because different parts finish moving at different times. Ash uses that same idea across his whole movement.

The game stores a few important pictures, called **poses**, and fills in the movement between them. **Contact** is the instant the game counts the hit. **Follow-through** is what keeps moving just afterward. **Recovery** is how the character finds balance again. A **silhouette** is the shape you could still recognize if the character were filled in with one color.

The rework gets its weight from the choice of poses and the order in which parts move. It does not use a single mass setting or a physical simulation of a sword.

## 1. Heartfire is the main reference

**What to watch.** Look at the height of Ash’s belt from the start of the draw until the moment he springs forward. Watch again and follow only the tip. Finally, pause on contact and step forward a few pictures.

| Moment | Earlier animation | Reworked animation |
| --- | --- | --- |
| Draw at 0.54 s | Ash was already crouched. The tip was low and nearly level. | Ash starts taller. The tip is high enough to see it lower over time. |
| Long gather | A small change between two similar low poses occupied 0.85 s. | The same 0.85 s takes Ash down and back. The point drops and draws inward while the body visibly compresses. |
| End of gather | The coil arrived at 1.51 s. The release started at 1.515 s. | The coil finishes at 1.46 s. The release begins immediately. |
| Release | 0.085 s of movement into the hit. | 0.140 s. The new motion starts 55 milliseconds earlier and still feels quick against the long gather. |
| Contact at 1.60 s | The sword had almost reached its furthest visible position. | Ash opens up. His front foot has arrived, his chest has turned and the point has a little travel left. |
| Carry at 1.78 s | The point stayed close to its contact position. | The hands carry on, the hips lower and the rear heel rises. The lead foot keeps its place in the pose. |

**Why the eye believes it.** The original spent plenty of time preparing. The player had little change to see during that time. Giving the preparation a clear beginning and end made the release feel earned. The long movement and the short movement serve different purposes.

### Evidence from the drawings

These are samples of the drawn sword tip in the character’s own two-dimensional picture. The origin is the animation anchor at floor level. Right is positive X. Up is negative Y. Values are rounded to one decimal place. They are art coordinates, not game reach or distances in the battle scene.

| Time in Heartfire | Earlier tip (X, Y) | Revised tip (X, Y) |
| --- | --- | --- |
| 0.54 s | (23.5, −7.3) | (30.2, −41.5) |
| 1.46 s | (22.1, −6.9) | (13.0, −13.9) |
| 1.53 s | (22.3, −6.8) | (35.5, −13.6) |
| 1.60 s | (50.7, −10.9) | (48.0, −18.8) |
| 1.78 s | (50.1, −7.6) | (52.3, −16.0) |

Two useful observations follow. During the long preparation the revised tip drops about 28 art units. The earlier tip ends at almost the same height it started. At contact the new tip is actually slightly less far forward, then moves about 4.3 units farther. That last piece of motion is part of the payoff. Increasing the character’s attack range would not explain the result.

**Where to inspect.** In `js/moves.js`, find `MOVES.heartfire`. In `js/hero-gc.js`, follow `hfDraw → hfCoil → hfThrust → hfThrustF`. The hip position and height pairs in the new poses progress from (3, 13) to (−9, 7), (9, 9), then (12, 6). The lead foot’s forward mark goes from 5 in the coil to 18 at contact and stays at 18 through the carry. These are pose targets, separate from the projected tip coordinates above.

The regular press and the clean bonus are different beats. Keep Heartfire’s regular action as a press. The long preparation is an animation choice.

## 2. Three Cuts shows when the path should curve

Watch the first swing 0.05 seconds before contact. In the old drawing the point is behind Ash at X ≈ −16.8. In the new drawing it has passed over him at X ≈ +23.5. Both have the same time left. This is why comparing only the final contact pictures can miss the biggest improvement.

| Beat | Contact | Old movement into contact | Revised movement into contact | Visual intention |
| --- | --- | --- | --- | --- |
| First | 0.56 s | 0.090 s | 0.135 s | Clear the head in an arc and continue across the body. |
| Second | 0.96 s | 0.085 s | 0.135 s | Use the low end of the previous swing to set up a rising return. |
| Third | 1.48 s | 0.100 s | 0.160 s | Show the raised foot and high preparation, then settle lower to close the phrase. |

The first hit’s follow-through blend also grows from 0.060 s to 0.105 s. The target picture still sits 0.11 s after contact. This uses more of the existing interval for visible movement. A blade turning toward the viewer can look short for a moment. Check adjacent frames and the hand before judging it as a drawing error.

**Where to inspect.** `js/moves.js` contains `heroChain`. In `js/hero-gc.js`, follow `gatherA → cutA → followA`, then B, then `gatherC → coilC → cutC → followC`. The first swing and Heartfire deserve different paths. Preserve each move’s recognizable shape.

## 3. Gravebreaker gives Heartfire a second punctuation mark

This is the extra animation on the clean path. It lands at 2.32 s, 0.72 s after the regular hit. Heartfire carries the eye forward. Gravebreaker lifts the eye and drops it back to the ground.

The old load was 0.120 s before the bonus hit and the old authored follow-through ended 0.160 s after it. The rework starts the descent 0.165 s before the bonus hit, then supplies a separate partial recovery.

| Relative to the bonus hit | New pose | What the player sees |
| --- | --- | --- |
| −0.420 s | `fnHfG` | A compact preparation after the forward motion. |
| −0.235 s | `fnHfA` | Ash rises, with the hands overhead. |
| −0.165 s | `fnHfLoad` | The sword sits farther behind his head as he reaches the top. |
| 0 | `fnHfS` | Feet come down. The hip height target is still 10. |
| +0.160 s | `fnHfF` | Hips sink to 4. The point nears the ground. |
| +0.370 s | `fnHfE` | Hips rise to 6 before the shared return. |

The lead foot’s forward mark stays at 16 across those last three pictures. The body changes height around a stable support. Let the player see the lowest pose before the recovery takes over. Find the sequence and pose helper in `js/herofin.js`.

## 4. Crossfire shows how to hand motion from Ash to Simon

In the earlier pair move, the flying sword began and ended at fixed offsets. Simon caught it in his ready pose. His rapid cuts reached their key poses early. Long-lived trails accumulated over the fighters, and the final X hid Ash during much of the landing.

The revised scene uses one clock for the paths, handoffs and visible poses. Times below are seconds from the pair scene’s start. Slow motion changes viewing time.

| Scene time | What changed | What to check |
| --- | --- | --- |
| 12.88 → 13.28 | `cfPass` sends the sword to Simon’s `cfTake`. Both endpoints come from the posed blade edges near the hands, including facing and airborne displacement. | Check one frame on each side of release and catch. No duplicated or missing sword. |
| 13.28 → 13.42 → 13.71 | Simon reaches, gives under the catch in `cfYield`, then lifts into `cfShow`. | The arms stay distinguishable. His body changes after the object arrives. |
| 14.95 → 16.93 | Twelve rapid cuts use a preparation, a hit at the existing beat and a short exit. Preparation contracts with the gap between beats. | Step through the fastest pair of arrivals. The current gesture should remain visible over old trails. |
| 18.05 → 18.40 | Simon’s `cfSend` leads to Ash’s airborne `cfGrab`. | Inspect the seam in the split screen and the direction of the returning blade. |
| 18.56 → 18.72 → 18.91 → 19.19 | Ash moves through `cfCrown`, `cfFall`, `cfKnee` and `cfRecover`. The X clears from its center to reveal him. | Check the low pose with effects both off and on. The marks trigger separately at 18.76. |

**Open question.** Ash’s low Crossfire follow-through can look nearly horizontal. A higher chest and more visible bent knee are worth comparing with the current pose. This alternative has not been implemented or tested. Preserve the original for a side-by-side review.

**Where to inspect.** `js/pairduel.js` contains `CF`, `crossfirePoses`, `cfPartnerBlend`, `cfSocket`, `cfFlight` and the scene effects. `js/pairmoves.js` contains `pfSwingPath`. Check `PairScene.posAt` in `js/pairscene.js` for travel and facing. Crossfire opts in through `pair.weighted`. Other pairs have their own timing and paths.

## 5. How Ash’s animation timing works

This section is for the assistant working with the code. Explain it to the creator as “the feet settle early, the chest turns, the hands follow, and the sword finishes the picture.”

1. Find the actual move definition, generated keys, any finisher replacement and the renderer used in battle. Inspect `actionKeys` and `poseAt` in `js/moves.js`. A key describes a destination and the time used to blend into it. The start can be limited by the previous key.
2. Inspect `ashPose`, `ashBlend` and `ashStroke` in `js/hero-gc.js`. Ash’s default drawing uses a three-dimensional pose projected into pixel art. The helper sets stance, hips, lean, hand targets, chest turn and blade orientation. The other hand can follow the grip or have a separate mark.
3. For an incoming stroke, let `t` run from 0 to 1 across the existing transition. The lead foot’s forward and lift values use `smooth(1.55 × t)`. Hip shift, height, crouch and rear foot use `smooth(1.26 × t)`. Chest turn and lean use `smooth(t)`. Hand targets use `t^1.42`. The underlying blade blend uses `t²`. The smooth function clamps at 1. These are overlapping curves, never serial pauses.
4. At halfway through that transition the lead foot has completed roughly 87% of its programmed change, the hips 69%, the chest 50%, hand targets 37% and the base blade blend 25%. These describe blending amounts before extra offsets, projection and joint constraints. They do not measure body mass, actual force, or the fraction of the visible tip path already completed.
5. Ash’s blade direction compensates for the changing torso turn. A pitch-dependent arc gives the hands additional clearance on a high swing. A small pitch change, as in Heartfire’s release, gets very little extra lift. Check the projected tip in neighboring frames for sudden reversals.
6. The active Ash rig follows authored attack poses directly to avoid a second smoothing delay. Hair and scarf keep secondary motion. Inspect `ART.heroGC.live`, `View.dispTime`, `View.smearAt`, `View.bladePath` and the Heartfire effect in `js/skillfx.js`. Compare the actual displayed image with the effect, especially when a freeze or camera shift is present.
7. Simon uses different pose fields and his own `cfPartnerBlend`. Transfer the timing idea, then tune it to his own drawing. Distinguish the model moving across the scene from its local limb animation. An airborne scene path plus a second local jump can pull a catching hand away from its intended position.

## 6. Workflow for a new animation

1. **Save a baseline.** Keep the character, target, seed, success grade, camera and playback rate fixed. Record the original move in battle and in a quiet view.
2. **Describe one visible problem.** Name the exact moment and body part. For example, “The point stays at the same height for most of the long gather.” Avoid starting with an instruction as vague as “add weight.”
3. **Keep gameplay stable.** Preserve hit times, input windows, hit count, damage, costs, targeting, interruptions and return-to-control timing unless the owner asks for gameplay changes. Check where poses are shared before editing them.
4. **Sketch the important pictures.** Establish contact, then work backward to preparation and forward to the carry and recovery. Ask where the character is supported, what changes height and what moves last. Keep a distinct outline for each important beat.
5. **Choose the path.** Trace the projected tip relative to the hand and the scene. Compare a broad curve, a compact forward movement and an airborne landing by their different visual goals. Quick characters can show weight with small, fast changes. A floating character can compress its shape, drift and settle instead of planting feet.
6. **Review transitions.** Keep the support point stable while it is bearing weight. Look for sliding, a blade popping through the face, an elbow flipping sides or a handoff changing angle on a single frame. Check the live scene after any correction.
7. **Review the finish twice.** First hide the effects to see the body and trail. Then restore effects, camera, pauses and target reactions. The player should still see what happened and where the character ends up.
8. **Show evidence.** Supply matching before-and-after images at preparation, just before the hit, contact and recovery. Include one real-speed clip plus a slow comparison. Report what changed, what stayed fixed, what you verified, and one remaining weakness if present.

### A short reply format for the creator

- **Before** — What could they see, and at which moment?
- **After** — Which part moves earlier or later? Where does the tip go?
- **Why it feels different** — Explain the change with a familiar example.
- **What to watch** — Name two moments to compare side by side.
- **What remains uncertain** — Separate tested results from ideas.

### Evidence and scope

The companion file `ash-sword-motion.html` works offline and includes the original and revised drawings. This Markdown file also stands alone. The solo comparisons sample the original and revised default Ash pose definitions every 0.01 seconds and read the final point from `ART.heroGC.edge(p)`. The drawings use nominal action times and a fixed anchor. The Gravebreaker sample adds the bonus sequence at 2.32 s and holds the last authored pose in each version until the comparison ends. It does not simulate the shared return. Camera motion, live cloth history, extra display smoothing, enemy reactions and hit pauses are outside these measurements.

The Crossfire before/after baseline is the pair move immediately before its own rework, after the solo revision. The two battle captures used the same scene progression across 884 frames. The paired close-ups are pose studies with most effects removed. Neither the local sprite measurements nor the pose studies by themselves establish screen-space foot locking in every battle.
