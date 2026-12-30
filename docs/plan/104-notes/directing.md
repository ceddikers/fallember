# How to direct a scene (plan 104)

The user's words: "take a deep dive into the cutscenes and really add life to them, like the road events, story beats, anything thats animated and add like small reactions, not too over the top, but make the scenes really breathe and feel like the situations make sense".

`js/alive.js` already gives everybody breathing, weight shifts, heads that follow the speaker, a small gesture on a line nobody acted, rare habits, and flinches at loud sounds. Your job is what a machine can't know: **who reacts to what, first, and why**. You write that as a list of beats in one file under `js/alive/`.

## A beat
```js
Alive.direct('a4Dinner', [
  ['coats', 'mage', 'hug', { dur: 1.2 }],                       // on the word "coats"
  ['<what', 'duelist', 'peer'],                                  // as the line [what] starts
  ['>think', 'hero', 'face', { at: 'sister', dur: 0.8 }],       // as the line [think] ends he turns to her for 0.8 s
  [['<lock', 2.0], 'healer archer mage', 'start', { gap: 0.09 }], // 2 s into the line [lock], one after the other
]);
```
`[when, who, verb, options]`
- **when**: words out of a line (the moment they're said; prefer this), `'<id'` start of a line, `'>id'` its end, `'@name'` a named moment of the scene, a number (seconds; last resort, some scenes change length with the party), or `[any of those, seconds later]`. The words or id must be in the scene's timeline. A line without an id can be found by its words (`'<some words'`).
- **who**: hero (Ash), mage (Sophie), duelist (Simon), archer (Tess), healer (Celestia), sister (Rin), rival, or a guest's kind (guests: only head, lean, `face`, `step` and hops show, and many are drawn whole and can't be moved: check). Several with a space: each `gap` seconds after the one before (0.13 if left out). Whoever isn't in the party drops out by themselves, so the scene must still make sense without any one of them.
- **options**: `k` strength (1 is normal, 0.5 small, never above 1.3), `dur` how long it holds, `lag` seconds later, `hands: true` takes the hands even if the scene is using them (avoid), `gap`.
- For the lines of an answer to a choice, just use their words.
- Last argument of `direct`, only if needed: `{ skip: ['hero'] }` no automatic life for these people in this scene (asleep, hurt, holding a pose), `{ off: true }` nobody.

**Verbs.** Head and back: look down up nod shake tilt peer sigh breath slump tall. Body: flinch recoil duck hop start bounce laugh giggle shiver lean back brace settle tap(foot) rock scan. Free hand: wave point pointUp offer talk shrug chest mouth chin neck hair brow palm(hand over the eyes) hush hip fist cheer clap hug weapon brush yawn stretch. Standing: `face` { at: a person | 'left' | 'right', dur } (without dur until `free`), `free`, `step` { dx, dy, dur } (they stay there; keep it under 14, and don't use it if the scene walks them later).
You may add a verb of your own in your file for a special bit of business (wiping feet, passing a cup), named with your file's name first: `Alive.V.a4_wipe = { dur: 1, in: 0.2, out: 0.3, do: (b, w, u) => { b.toe(2 * w * Math.abs(Math.sin(u * 9))); b.head(8 * w); } }` (b: head lean drop rise turn side foot toe arms(w, spot, wag)). It must be a function of u only, no randomness.

## What makes it good
1. **Cause and answer.** Every beat has a cause the player sees or hears: a word, a sound, somebody else's move. If the line could be cut and the move would still play, it's the wrong move.
2. **One first, then the others.** The person it matters to most reacts first and biggest. One or two others answer smaller and later (0.2 to 0.6 s). The rest stay out of it. Never everybody the same thing at once, except a real shock.
3. **Different people, different answers.** Sophie: open, quick, all of her moves; hugs her book, bounces on her toes. Simon: vain and theatrical, then caught out; hair, hip, heel, a step out of danger. Tess: dry, watches the edges and the way behind them, small moves. Celestia: calm, slow, kind; notices who's hurting. Ash: few and plain moves, checks that everybody's there, embarrassed at praise. Rin: new to having feet and hands, looks at everything, teases her brother. The rival: proud, turns away when it gets close, but listens.
4. **Situations make sense.** They look at what is being talked about: up at the sky, down at the boot, back down the road, at the door. They back away from what's dangerous, lean in to what's quiet, turn to whoever calls them. Somebody who's just been in a fight is tired. Fix it with `face` when somebody talks to a person with their back turned for no reason (some do have a reason: keeping watch, looking at the sea, being ashamed).
5. **Small.** About 1 beat every 2 to 3 seconds of talk over the whole group, far fewer when it's sad: then one lowered head and stillness. Leave the big jokes and the acted moments of the scene alone: let them land with a beat of nothing before. Don't double what the scene already does (the `{listeners now: ...}` in the timeline, and its own poses: look at the pictures).
6. **It's a body, not a puppet.** Nobody goes off every line. No beat while they walk (it's left out by itself or looks odd). Hands that hold something keep holding it.
7. Read the scene's row in `docs/party-dialogue-and-acting.md`: it says what each scene is about and what to play. Do what it asks where a body can do it.

**Never:** change words, timings, choices, rewards, camera, or any file but your own. No marks over heads, no spotlights, no new effects or sounds, no mouths.

## The timelines
`docs/plan/104-notes/scripts/<id>.txt` (road scenes: `road_<name>.txt`): every line with its start, end, [id], who (mood), text; between them where everybody stands (`<mage@330,180` = facing left, `hero>@248,236` = facing right), sounds, named moments, and the lines after each answer. In the area 4 to 6 scenes, "answers" often belong to a choice on the next page: if an answer's lines start at 0 s, ignore them.
To understand what a scene already acts out, read its code: `grep -n "scene('a4Dinner'" js/*.js`, or for the older ones `grep -n "shrineAfter" js/*.js`; road scenes are `js/scene-<name>.js`. Read only the part you need (long lines: cut them with `cut -c1-300`).

## The tools (each under a minute; at most ONE running at a time; always with `timeout 58` and `limit=55`)
OUT is your own folder in the scratchpad.
- `timeout 58 node tools/scenelab/lab.js look.js OUT limit=55 ids=a4Dinner close=1 n=16 w=330 cols=4 [from=10 to=40] [go=answer]` pictures of the scene, evenly spaced, cropped to the people. Leave out `close=1` for the whole screen with the words on it. Look at a scene BEFORE you direct it.
- `timeout 58 node tools/scenelab/lab.js beats.js OUT limit=55 ids=a4Dinner [from= to= go=answer]` every beat as two pictures, just before and at its height, and a list of beats that are LOST (a typo in the words), OUT OF THE PICTURE (cut them) or on somebody NOT ON STAGE.
- `timeout 58 node tools/scenelab/lab.js audit.js OUT limit=55 secs=30 ids=a,b,c` who stands still and who faces away from the speaker ("away 100%").
- `timeout 58 node tools/scenelab/lab.js strip.js OUT limit=55 id=a4Dinner from=12 to=16 fps=8 [who=mage] [go=answer] [party=mage.archer]` a film strip, played through at the game's speed: how a move goes, not only how it looks at its height. `ui=1 cols=4 w=330`: the whole screen with the talk box and the portrait.
- `timeout 58 node tools/scenelab/lab.js seen.js OUT limit=55 ids=a4Dinner [go=answer]` beats nobody can see: behind the talk box or the big portrait of whoever speaks, or off the screen.
- `timeout 58 node tools/scenelab/lab.js jumps.js OUT limit=55 ids=a4Dinner [go=answer]` somebody moved much further in one frame than the scene moves them.
- `timeout 58 node tools/scenelab/lab.js never.js OUT limit=55 ids=a4Dinner` beats whose words are in no version of the scene (what is left should be return visits and lines after a small game).
- `timeout 100 node tools/scenelab/lab.js play.js OUT limit=95 secs=80 ids=a4Dinner [picks=0,1] [parties=|mage] [motion=off]` plays a scene from its start to its end with every answer, the small games in the road scenes too, and says what freezes (STUCK), crashes or loses its numbers. The seconds it prints are frames times 0.3; a cutscene's own clock moves 0.1 a frame at most, so 435 there is 145 s of scene. A long scene alone.
- `timeout 100 node tools/scenelab/lab.js hands.js OUT limit=95 per=70 jobs=road:lostGlove:8,cut:a5Quay:5,camp:x:4` the game's own loop at its own speed with real presses of Space (kind:id:act), until the game takes over again.
- Answers: `go=` takes the name in the timeline (`go=fight`) or its number (`go=0`).
Two or three scenes per call; a long scene alone. Then open the .jpg with Read. If a call runs out of time, use fewer scenes or a from/to.

## What the bodies can and can't do (learned directing all 112)
- **Ash**: his neck hardly shows, he stands in a crouch. down, peer, nod, shake, tall, scan do next to nothing on him; his back does it (own verbs ending in _bend, _rear, _nod, _ease, _stand in the files).
- **Rin** on her feet: arms at her sides whatever her hands are told, and head verbs hardly show. Use the own verbs of the files (a4_up, a4_down, a4_lean, a4_tilt, a4_wave, a4_point; a3_s..., a5a_..., a5b_...).
- **Celestia**: her robe is dark and one hand holds the staff. What shows: down, up, tilt, peer, nod, offer, point. chest, clap, mouth hardly.
- **Tess**: peer, tilt, scan, down are faint. face, step, back, shrug, a3_see show.
- **Guests**: only face, step and a few own verbs. Their hands are the scene's.
- **Sophie**: her sleeve is wide. neck, wave, cheer and pointUp have places of their own (`SPOTOF`) that keep it off her face; a new hand place needs a look first.
- One word on its own is looked for as an id first, then as a whole word (never a few letters inside another word).
