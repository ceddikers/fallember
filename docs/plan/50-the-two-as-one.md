# Plan 50. The two of them as one (first ideas)

2026-12-13, the user: "my goal is for them to have a fusion boss later, so lets start thinking of their fused model and moveset after doing
this". The Saint is in the game, so it has started: looks first. No name yet: that's the user's.

## 1. How you get to it

The user: "i want it to be an interaction where if you've done both of the events in the same run, you have a chance to get the fusion event.
getting one of the events boosts the chances for the second one, and the third one is guaranteed after that."

Built 2026-12-13 (`js/twonight.js`), waiting for a verdict.

- **The first:** the Shrouded Man at a road stop in area 2's act 2 or 3, or the Saint in act 3. The first time ever is certain, then about half
  of runs. He can turn up in the Ember Hills now too: his scene and fight are played there at night.
- **The second:** once one of them is done, the other is there 90% of the time at the next road stop late enough in the act.
- **The third:** both done in one run, and the fusion is certain. It gets a stop of its own, a full moon: when the map opens, the view goes to
  the end of the road and the moon comes up there, after the last camps and before the last boss. Every path crosses it. They have just rested,
  and everyone is healed after it, won or lost.
- "Done" is any ending except turning back: fought and won, fought and lost, held, or slept.
- Measured over 2,400 pretend runs: the moon came up every time both were met. Once both are known, that is 29% of runs walked at random and
  43% for someone who goes for road stops. A first save that has met neither: 48% and 66%.

## 2. The body

Round one (`snF`) used her first look, which the user didn't like. Round two, 2026-12-13, drawn from both finished bodies: kinds `tfA`,
`tfB`, `tfC` in `tools/twoone-concept.js` (an `s` on the end is full power), sheet `docs/look/foes/one-wing/fusion-looks-2.png`.

- **A, the Eclipse:** one person. His cloak, steel hand and sword; her coat, bare hand and face; black and white hair; one rose eye and one
  under her gold band. Her crescent and his folded wing close round them into a full moon. At full power it opens.
- **B, Back to Back:** both of them, joined at the back in one cloak. Whoever faces you is the one you fight.
- **C, the Two Wings:** half again as tall. One wing of night, one whose feathers are moonblades. His sword hangs in its five pieces round the
  head. Her hands are together and his arm reaches for you.

**Picked 2026-12-13: A for the first half, and it opens into C for the second** ("A base C 2nd form yeah").

Built 2026-12-13: `js/foes/asone.js` (both bodies), `asone-fuse.js` (the fusion as its entrance, 13.6 s, and the change at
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
| **New Moon, Full Moon** | both, once at 38% | Half the world is moon and half is night. Everyone is hit when the line crosses them. Then the sky turns over. |
| **The Longest Night** | both, once at 20% | Its ultimate, about twenty seconds. They split and cut in turns, eight times, then throw everyone into the sky. Four passes through the air, three more with the two of them crossing. The sword is put together in front of the moon and swung at everyone, and they fall through three banks of cloud. Last, the sword comes down on the road and splits in half. |
| **Not Yet** | either | The one still standing brings the other back. |

Drawing: `asone-acts.js` (first form, the two bars, icons), `asone-acts2.js` (second form) and `asone-last.js` (the ultimate).
Balance at level 16 (160 fights each, 2026-12-13): 9% won at 70% timing, 42% at 80%, 90% at 90%. Health 25000, strength 130, magic 119. Both of them attack together every
fourth turn in the first form and every third in the second.

## 5. The scene

Built 2026-12-13, waiting for a verdict: *One Long Night* (working name), `js/scene-twonight.js`. Look at it with `tools/twonight.html`
(`&go=fight|back`, `&map=1` for the map), play it with `tools/playroad.html?event=twonight`.

- They walk up into the hills at night and it's raining. The rain stops on its way down and hangs there, each drop where the fight's hang.
- The moon comes up from behind the hills, and two people are standing in front of it, back to back. They never look round. No hands, no faces:
  the fight's opening is where they become one.
- Remade 2026-12-13 (the user: "the dialogue is a a little disjointed for the event can we remake that"). One thread now: the party works out who it
  is, asks what they want, and hears it. She can get everyone to sleep, he can stop the morning, and it only starts once everyone is asleep at the
  same time. The party are the last ones up. Every line answers the one before it. Her first answer goes by how each of them was left in this run.
- **Stop them** or **Walk on.** Losing costs nothing but the fight: they all sleep for two days.
- Met before: other lines after a win, a loss, or walking on.

## 6. What it gives

- The first win: 2 Heartstones and **Half a Moon**, a charm for anyone (your ultimate fills 20% of everyone else's ring). After that, 3 Heartstones.
- One of three boons nobody else has: **Back to Back** (two fighters in a row on the same enemy: the second deals 35% more), **Half Each** (a hit
  for more than 20% of someone's HP is shared with whoever has the most), **Finish My Sentence** (pair moves use half of each ring).
- Songs, `js/songs/boss-asone.js`: "Back to Back" (his real tune and her real tune, four bars each, then both at once), then "One" from the change at half health (written again 2026-12-14, plan 09 section 7).
- The mage explains the two health bars at the first turn (`twoSides` in `js/coach.js`).
