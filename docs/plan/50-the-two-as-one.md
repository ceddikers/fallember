# Plan 50. The two of them as one (first ideas)

2026-12-13, the user: "my goal is for them to have a fusion boss later, so lets start thinking of their fused model and moveset after doing
this". The Saint is in the game, so it has started: looks first. No name yet: that's the user's.

## 1. How you get to it

The user: "i want it to be an interaction where if you've done both of the events in the same run, you have a chance to get the fusion event.
getting one of the events boosts the chances for the second one, and the third one is guaranteed after that."

- **The first:** either of them, on a road stop in area 2's acts 2 and 3. The first time ever is certain, then about half of runs.
- **The second:** once one of them is done, the other goes to 90% at the next road stops of the same run.
- **The third:** both done in one run, and the fusion is certain. A path only crosses some of the road stops, so it doesn't wait for one: it gets
  a stop of its own, a full moon on the map, after the last camp and before the last boss. Everyone has rested, and winning heals them.
- "Done" is any ending except turning back: fought and won, fought and lost, or walked past.
- He is only on the Storm Ridge (act 2) today. For this to work he has to be able to turn up in act 3 as well.
- Nothing carries over to the next run except the first meetings.

## 2. The body

Round one (`snF`) used her first look, which the user didn't like. Round two, 2026-12-13, drawn from both finished bodies: kinds `tfA`,
`tfB`, `tfC` in `tools/twoone-concept.js` (an `s` on the end is full power), sheet `docs/look/foes/one-wing/fusion-looks-2.png`.

- **A, the Eclipse:** one person. His cloak, steel hand and sword; her coat, bare hand and face; black and white hair; one rose eye and one
  under her gold band. Her crescent and his folded wing close round them into a full moon. At full power it opens.
- **B, Back to Back:** both of them, joined at the back in one cloak. Whoever faces you is the one you fight.
- **C, the Two Wings:** half again as tall. One wing of night, one whose feathers are moonblades. His sword hangs in its five pieces round the
  head. Her hands are together and his arm reaches for you.

**Picked 2026-12-13: A for the first half, and it opens into C for the second** ("A base C 2nd form yeah").

Built 2026-12-13, not in the game yet: `js/foes/asone.js` (both bodies), `asone-fuse.js` (the fusion as its entrance, 13.6 s, and the change at
half health, 9.7 s), `asone-cel.js` (the close-up of the two hands, drawn as cel-shaded ink; look at them with `node tools/celpic.js`), `asone-fx.js` (effects, sounds, the two falls), `asone-moves.js` (the rule, the moves, its AI).
"The Two as One" and "Two Wings" are working names.

## 3. The rule: two lives in one body

Built 2026-12-13 in `js/foes/asone-moves.js`.

- Two health bars, his and hers. Your hits only hurt the side turned to you, and that side makes the next attack. Then it turns round.
- Pair moves hurt both sides, and so does anything while it is staggered.
- When one side falls, you have 3 of its turns to finish the other. After that the fallen one comes back with 40% of its health (*Not Yet*). So
  you want both low before you finish either.
- At half health it opens into the second form. At 20%, once, *New Moon, Full Moon*.
- The auto-battle knows all of this (`asoAutoOn`).
- Earlier ideas dropped: the shutting sword as the clock, and the halo as bait. Two bars are enough to keep track of.

Difficulty with `node tools/area2bal.js 40 "two as one"`, level 16, 30,000 health before levels: 1 win in 40 at 70% timing, 17 in 40 at 80%,
35 in 40 at 90%. Not settled: it depends on where its stop ends up.

## 4. Moves

Built 2026-12-13, waiting for a verdict. The user asked for "a move or two where they split mid move and reform": *Half Moon* and *Let Go*.
All names are working names.

| Move | Whose | What happens |
|---|---|---|
| **Through the Cut** | his | The sword goes into a cut in the air and comes out of another, beside someone else. Her crescent comes out of the last one. |
| **Come Closer** | his | The steel hand pulls one fighter in. Sword, moon, then the wing throws them back. |
| **Shut the Moon** | hers | Two halves of a moon clap shut on someone, from a new side each time. The last time they wait first. |
| **Drop by Drop** | hers | Rain hangs in the air and light jumps from drop to drop. Then all of it flies at everyone. |
| **Half Moon** | both | They come apart, take turns cutting, and meet at one fighter from both sides. |
| **Orbit** | his, second form | The sword's pieces circle faster and faster and fly out one by one. Last, the whole sword from above. |
| **The Pendulum** | hers, second form | It hangs on a thread and swings through the party four times. Then the thread is cut. |
| **Let Go** | both, second form | It comes down and splits in two on every hit, and joins again in the air. The last time they circle everyone and close in. |
| **The Boat** | both, second form | The crescent lifts everyone into the sky. It flies past four times, then cuts the boat in two. |
| **New Moon, Full Moon** | both, once at 20% | Half the world is moon and half is night. Everyone is hit when the line crosses them. Then the sky turns over. |
| **Not Yet** | either | The one still standing brings the other back. |

Drawing: `asone-acts.js` (first form, the two bars, icons) and `asone-acts2.js` (second form). Both of them attack together every
fourth turn in the first form and every third in the second.

## 5. The scene

A road at night with the rain hanging in the air, as it did for him. They stand back to back and don't look round. He holds out the steel hand. She
takes it. After that they speak in one sentence: she starts it and he says the last word.
