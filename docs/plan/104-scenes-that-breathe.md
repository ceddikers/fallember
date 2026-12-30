# 104. Scenes that breathe

The user, 2026-12-29: "I want you to take a deep dive into the cutscenes and really add life to them, like the road events, story beats, anything thats animated and add like small reactions, not too over the top, but make the scenes really breathe and feel like the situations make sense"

## What was found (2026-12-29, before)
- 112 staged scenes: `ANIM_SCENES` (91) and `ROAD_SCENES` (21), ids in `104-notes/scene-ids.txt`. Plus the portrait scenes (`js/skits.js`: road events, illustrated scripts), 30 bonds and 94 camp talks (`js/camp-acting.js`, already acted line by line).
- Measured over the first 45 s of each scene (`104-notes/before.txt`): Sophie, Simon, Tess and Celestia stand still (only breathing) 76 to 77% of the time, his sister 92% (28 s at a stretch), the rival 89% (28 s). Ash 39%.
- Facing: some people talk or listen with their back to the speaker for whole scenes (list in before.txt, "away 100%"): ashFirst (Tess), ashMask (Ash), nestGround (Simon, Ash), fiveBack (Ash, Sophie), a5Rocks (Tess), a5Turn and a4Edge (sister, rival), rivalBridge, hrCast, a5Dusting (rival). Some are on purpose (looking at the sea, keeping watch).
- Reactions there today: `friends: { hero: 'look' }` + `cueWord` on a line (one short listener move), `react: 'alert'`, and what each scene's own `pose()` does. Between those, a listener only breathes.
- While a choice is open the scene clock runs at 0.1 (`SCA.SLOW`), so everybody freezes while the player thinks.

## How scenes are built (for whoever goes on)
- Root object `CampScene` (js/campscene.js) > `Crossroads` / `DuelistScene` (js/scene-duelist.js) > `SceneA` (js/scenes-a.js) > `SceneC`, `Rv2Base`, `A4Base` (js/area4-story.js) > `A5Base`, area 6 `Base`. A scene has LINES, S (start of each line), E (its end), C (time of every letter), T (named moments), `at(i,'word')`, `lineAt(t)`, `place(kind,t)`, `pose(kind,t)`, `heroAt(t)`, `P[kind]` = where they are ({x,y,dir,on,gone}), `sounds(t)` with `cue(id, at, snd, fx)`, `drawFloor/drawBehind/drawFx`, `camera(t)`.
- Every party pose goes through `listeningPose(kind,t,p)` / `listeningHero(h,t)` in js/campscene.js: one hook reaches nearly every scene.
- Everything must be a pure function of the scene's time t (Space jumps, Shift skips, tools draw at any t).

## Tools
`node tools/scenelab/lab.js look.js OUT ids=shrineAfter,road.painter n=12 [from=3 to=20 w=420 cols=4]`: a sheet of pictures per scene in 15 to 20 s (real page, no save touched). `audit.js` in place of `look.js` measures how still everyone stands and who faces away. Few scenes per call, at most three calls at once.

## The design
**1. A shared layer, `js/alive.js`** (loaded after every scene file). It wraps the two hooks every pose goes through (`CampScene.listeningPose`, `CampScene.listeningHero`) plus `A4Base.sprite` for his sister, who skips them, so all 112 scenes gain at once. Everything is a function of the scene's time. It adds:
- **Listening:** the head goes to whoever talks, a late little answer at the end of the line, different for each person.
- **Weight:** slow shifts from foot to foot, each on their own clock.
- **Habits:** each person's own small thing, one person at a time (a slot of about 3 s belongs to one of them), never while they talk, walk, hold something or the line is sad. Sophie rocks on her toes, tucks her hair, peeks in her book. Simon sets his mask straight, taps a heel. Tess tests her string, looks behind them. Celestia turns her lantern, smooths a sleeve. Ash rubs his neck, tugs his scarf, thumbs the hilt. Rin rocks on her heels. The rival sees to his hair.
- **Talking hands:** when the scene gives a speaker nothing to do, one gesture on the word that matters, by mood.
- **Bangs:** any loud `cue()` (a thud, a screech, a crash) makes whoever stands idle flinch and look, the nearest first.
- **Choices:** life goes on at normal speed while the player thinks, although the scene is slowed.
**2. Direction, scene by scene, `js/alive/*.js`:** `Alive.direct('sceneId', [[when, who, verb, options], ...])`, `when` = a line id, or [id, 'word'], or seconds after a named moment. Who notices first, who looks where, who steps back, who catches whose eye. Facing is fixed where somebody has their back to the person they talk to for no reason.
**3. Portrait scenes** (`js/skits.js`): breathing, eyes on the speaker, the mood staying on their faces after bad news, and the event itself felt in the picture (a jolt, a gust, a splash).

## Rules
- Small. A reaction is over in about a second, nobody fidgets without end, two people never do the same thing at the same moment. In sad or quiet moments people are still: a lowered head is enough.
- Every reaction has a cause on screen. If a line could be cut and the move would still play, it's the wrong move.
- No words, timings, choices, rewards or costs change. No mouths on sprites. No marks over heads beyond the ones there. Hands that hold something keep holding it. Feet stay planted unless they step.
- Reduced motion keeps only the slow parts.
- Never more than two helpers at once (the user's rule).

## Where it stands (built 2026-12-30, online 2026-12-31, no verdict yet)
**Built and loaded by index.html**
- `js/alive.js`: the shared layer, on for all 112 staged scenes. Small automatic gestures are settled once for their whole length (`plan`), so none starts or stops dead; tall guests keep their hands to themselves; `step` has real feet for everybody (`castWalk`, `rigStep` for Ash, Rin on her walking legs); `SPOTOF` has arm places of their own for Sophie and Tess, whose sleeve or glove would cross their faces.
- `js/alive/a1.js` to `road2.js`: the direction, about 1,700 beats. Written by nine helpers, then judged and corrected scene by scene by eight others who hadn't written them.
- Portrait scenes: `js/skits.js` and `js/alive/told.js` (535 of the 728 told lines are felt).
- The speaker's portrait on the talk box (`TalkBust.life` in js/portraits.js, `guestPortrait` in js/area4-story.js) leans in, breathes and moves with the words.
- Faults of the scenes themselves, found on the way and fixed: listed in docs/changelog.md, scenes-that-breathe-2026-12-29.

- Fixed the shared kite ID. Area 2's "The Kite on the Ridge" keeps `kite` and Area 6's "Back Soon" uses `kiteBackSoon` in both the road events and the staging cues.

**Checked (2026-12-30)**
- `play.js`: all 112 scenes from start to end with every answer, the small games included. None stops, crashes or loses the layer.
- Every line of every scene and answer starts and ends when it did before (old files against new, 327 runs).
- `jumps.js`: nobody jumps except in quick moves that are meant (ducks, points, a cheer).

**Found on the way, not touched**
- With fewer than five in the party some road scenes name people who aren't there (road.flats, road.fence, road.court, road.square). They only come up from area 2 on, when everybody has joined, so nobody can see it now.

**For the next scene somebody writes:** it breathes by itself. Give it its beats in the file of its area under `js/alive/`, after `104-notes/directing.md`, and look at it with the tools in `tools/scenelab/`.
