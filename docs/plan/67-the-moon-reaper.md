# 67. Selka, the Moon Reaper: an optional boss

Asked for 2026-12-19: "can we try building the moon reaper", "like an entire plan for her". She is look L from the
third look sheet (docs/boss-looks-five-3.png), the set drawn after the user asked for prettier, more stylish people.
Every choice below is mine until the user rules on it. The name is a stand-in.

## 1. Who she is

A girl who walks the fields at night with a scythe taller than she is. She is the last of the reapers who used to
follow the harvest from farm to farm. There are no farms left on this road, so she reaps what grows on travellers.

- **Voice:** quiet and polite, a farm girl. She talks about the party the way a farmer talks about a field: what
  is ready, what needs another week. She is never cruel and never in a hurry. Short plain sentences.
- **Pronouns:** she/her.
- **What she wants:** one good harvest before winter. The party is the best field she has seen all year.

## 2. Her look

Kept from the sheet: silver twin-tails to her knees tied with red ribbon, a black dress with a white collar and a red
neck ribbon, a short flared skirt, long white stockings with a red band, a small sheaf of wheat at her hip, and a
crescent scythe as long as she is tall.

- Dark body. One glow: the blade's cold moon-blue. One warm accent: red ribbons and the gold wheat.
- Drawn the Six-Shot way: head and torso in pixel letters, limbs, hair, skirt and scythe in code.
- Her hair and skirt are part of every pose: they trail the way she just came from.
- Fix from the sheet: no stray line at the skirt hem.

## 3. Her rule: Sown and Reaped

The rule is on the party, not on her, so the player reads it at their own feet.

1. **Sown.** Her light attacks plant wheat on the fighter they hit. A CLEAN block plants nothing.
2. **It grows.** Wheat grows one step at the start of each of her turns: seed, then sprout, then ripe. It shows as
   wheat standing round that fighter's feet, and as an icon on them.
3. **Reaped.** Reap is one great sweep that only touches fighters with wheat. It hits harder the more grown the wheat
   is (seed +0%, sprout +40%, ripe +90%), heals her for each ripe one, and cuts the wheat away.
4. **Cut your own.** A fighter who lands a CLEAN hit on her cuts their own wheat down. Breaking her clears everyone's.

What this asks of the player: block the small cuts cleanly so nothing is planted, and when wheat is growing on
someone, have that fighter attack well before she reaps. A fighter with no wheat is never touched by Reap.

**Moonrise, at half health (once).** The sky goes dark and a full moon comes up behind her. From then on her sowing
plants a sprout, not a seed (one step from ripe), and her second song starts. She does no damage on that turn.

## 4. Her moves

Every move is a set piece with its own effect. Blows on different fighters are 0.45 s or more apart. Row moves pick
their order at random. No teleports: she walks, runs or spins to where she strikes.

| Move | What the player sees | Plants |
| --- | --- | --- |
| **Sowing Cut** | Two quick low cuts on one fighter, the blade's tip drawing a line of light in the dirt. | 1 per cut that gets through |
| **Broadcast** | She takes a handful of seed from the sheaf and throws it in an arc. Three fighters, a light hit each. | 1 each |
| **Crescent** | She runs in, plants a foot and brings the scythe up from the ground in one rising cut. One fighter, heavy. | nothing |
| **Mill Wheel** | She spins the scythe round her body and walks it along the row. Three fighters. | nothing |
| **Reap** | She drops low, the blade behind her, and sweeps the whole row. A crescent of light passes through every fighter with wheat; the wheat flies up as cut stalks. | cuts it all |
| **Moonrise** | Half health. She stands the scythe upright, the sky darkens, the moon rises behind the blade. | grows all wheat one step |
| **Harvest Moon** | After Moonrise, once every living fighter has wheat: she leaps against the moon and comes down with one cut across everyone. All wheat counts as ripe. | cuts it all |

How she picks: Reap when two or more fighters have a sprout or better, or anyone is ripe. Harvest Moon when everyone
has wheat (after Moonrise). Otherwise she sows twice for every heavy move, never the same move twice running.

## 5. Effects, sounds, entrance, fall

- **Effects (new, hers only):** the blade's trailing crescent; seed-light thrown in an arc; wheat growing in three
  steps at a fighter's feet (drawn on the floor); cut stalks flying up; the night sky and moon of Moonrise; a moon-blue
  shockline along the ground for Harvest Moon. No rings on hits.
- **Sounds:** a long steel whisper for each sweep, a dry rustle for wheat growing, a soft "tick" for a seed landing, a
  low bell for Moonrise. Impact sounds land on the blow.
- **How she is found (about 3 s):** she is already there, her back to the road, cutting at nothing. She stops, rests
  the scythe on her shoulder, and looks round.
- **How she falls (about 3 s):** the scythe slips, she sits down in the dirt, and the last of the wheat blows away. She
  is not killed.

## 6. The road stop

- **Where:** act 5, on a night field (`hillsnight`). All five fighters met. Half of all runs. A new road event
  `moonmaid`, with her own map icon once she has been fought.
- **The talk:** she asks, politely, whether they would mind being reaped. Ash and the others say what they think of
  that. She explains it does not hurt much.
- **Choices:** fight her, or walk away (a joke, like every road boss: she walks beside them for a mile judging how
  ripe each of them is).
- **Losing** ends the stop, not the run: she takes her harvest and thanks them.
- **She remembers** wins, losses and walking away, and greets the party differently next run.

## 7. What she gives

- **Sheaf of Moonwheat** (keepsake, whole party): a new rule of its own. Each attack with a CLEAN hit makes the
  next heal on that fighter 15% bigger, up to three times (15, 30, 45%), then it starts over. An icon shows how many.
- **New Moon** (relic weapon, first win): a sickle-headed staff for the healer. Every 3rd heal also clears one
  bad status. (Final effect after checking the healer's gear hooks; falls back to a hero sword if the healer has none.)
- 1 Heartstone; 1 more if she never got a Reap off on a ripe fighter; 1 more once they already own New Moon.

## 8. Music

Two songs on one tune, in the house style (Final Fantasy and Kingdom Hearts blend, First Light inside).

- **"Gleaning":** a waltz in 3/4, A minor, about 132 bpm. Solo violin and harp over low strings, light and a little
  sad. It is a dance tune because she is working, not fighting.
- **"Harvest Moon"**, from Moonrise: the same tune in 6/8 feel, B minor, faster, full strings, choir and bells.

## 9. Teaching it

- A lesson, WHEAT, from the archer the first time wheat is planted: what it is, that Reap only hits fighters with
  wheat, that a CLEAN hit on her cuts your own.
- A tell line under every move name.
- Status icons with hover text: Seed, Sprout, Ripe.
- A glossary entry.

## 10. Files

| File | What |
| --- | --- |
| js/foes/reaper-moves.js | the rule, moves, kit, test fights, status icons, glossary |
| js/foes/reaper.js | her body, poses, hair, skirt, scythe |
| js/foes/reaper-fx.js | effects, sounds, entrance, fall |
| js/moonmaid.js | the road event, prizes, map icon, memory |
| js/songs/boss-reaper.js | both songs |
| one line each | js/main.js (statuses), js/music.js, js/foetells.js, js/coach.js, index.html, tools pages |

## 11. Build order

1. The rule and moves (reaper-moves.js), checked with `node --check` and a headless fight.
2. Her body and poses (reaper.js), checked on a pose sheet beside Six-Shot.
3. Effects, sounds, entrance, fall (reaper-fx.js). Film every move, read every film, fix.
4. Road event, prizes, map icon.
5. Songs, checked with tools/songcheck.js.
6. Lesson, tell lines, wiring into the pages.
7. Balance with tools/area2bal.js: aim for a 60%-skill party winning most fights in about 130 s, like Six-Shot.
8. tools/check.js, docs/enemy-checklist.md, changelog, open verdicts.

## Status, 2026-12-19: built

Her look was approved ("Build her fight"), and the whole plan is built: rule, moves, effects, entrance, fall, road stop, prizes,
map icon, both songs, lesson and tell lines. Waiting on the user's play verdict.

**Changed from the plan while building** (balance and reading, all in js/foes/reaper-moves.js):

- A CLEAN hit on her cuts that fighter's own wheat back one step, once a move. Clearing all of it made the rule too easy.
- She Reaps when anyone is ripe, or when anyone has a sprout and she didn't sow on her last move. Never twice running.
- Moonrise also gives a seed to whoever has no wheat.
- Harvest Moon needs wheat on two fighters, not on everyone. It strikes the whole row; those without wheat take less.
- A CLEAN block of Reap or Harvest Moon stops her heal (4% of her health for each ripe fighter).
- The moon is gold, not pale: it has to stay darker than white or the bloom burns it out, and her dark shape shows against it.

**Balance** (`node tools/area2bal.js 60 "moon reaper"`, three levels over the act, as the Shrouded Man): health 14000, STR 98.
A 60% party wins 35 of 60 in about 145 s, an 80% party 58 of 60 in 118 s, a 40% party 1 of 60.

**Files:** js/foes/reaper-moves.js, reaper.js, reaper-fx.js, reaper-epic.js (the big effects, added the same day), js/moonmaid.js, js/songs/boss-reaper.js.
Try her: tools/playroad.html?event=moonmaid (&past=won|lost for her other greetings). Test fights: reaperAct, mrp2Act, mrp3Act,
mrpNightAct (the moon already up).

**Movement (2026-12-19):** a move on more than one fighter has `path` (js/foes/reaper-moves.js, `mrpSpot`): her real way past them all. No
light or missile passes a hit along. The table in section 4 is the first plan; the notes at the top of reaper-moves.js are what each move is now.

**Two more attacks (2026-12-19):** Double Back and Round the Field, with the second layer of effects at the end of reaper-epic.js. A
move with `path.pts` lays down its own points for `mrpSpot`. With them a 60% party wins 50 of 100 in about 142 s, an 80% party 99.
Her health and STR hardly change that. The user, told this: "Keep her hard".

**Her ultimate (2026-12-19):** Moon Scythe (`mrpLast`), once, at 28% health after Moonrise: she pulls the moon down and uses it as her
blade. Four hits, each on the whole party with one press. `MR_MOON.last` keeps the moon out of the sky meanwhile. With it a 60% party
wins about 40 of 100 in about 142 s, an 80% party 100. Making the hits weaker hardly changed that. The user:
"could be more anime", so it has ink impact frames, speed lines, a silhouette shot and a cut picture (the last section of reaper-epic.js).
Then "by more anime i mean more movements, cooler, tasteful zoom ins": she flips, kicks off the moon, and cuts from the front, from behind and
upward, and the camera follows her in and out.

**Lessons**

- Never name a pose channel `fly`, `gait` or `yaw` for something else: the view (View.draw) writes to those itself.
- With a long weapon, work out where the blade is at each blow. `reach` is to the blade, not to the end of the shaft.
- An effect that follows a path reads it from `mrpSpot`, not from where she was each frame, or it has gaps at a low frame rate.
- A film of more than about 4 seconds of her can stall headless Chrome. Film it in parts of under 3 seconds and join them.

- A run needs legs that go by distance covered, not by time, or the feet slide (`mrpStride`).
- A level spin reads as a turn when the scythe is short (pointing at us or away) at the moment she turns her back or face.
- A field of thin stalks with white tips looks like rain. It took tall stalks, fat bowed ears and one lean to read as wheat.
- Light columns and glows on a hit stay faint up to head height, or the bloom turns the fighter white.
- A pose's `air` is drawn inside the body's own canvas: a high leap needs a taller `prBegin`, or the top is cut off.
- A foe's status icons must be added after js/main.js has loaded (DOMContentLoaded), or the fight screen stops with an error.
- A new road boss's map icon goes through `SECRET_JOIN`, because js/secretbosses.js loads after the boss's own file.
- The scythe is placed by the pose (`gx gy pa sl sd`) and the arms follow it. Swings turn on `pa`, with a pose between
  (`sMid`, `cMid`, `rMid`) when the blade goes from behind to in front.

## 12. Open choices for the user

- Her name (Selka is a stand-in) and her voice.
- Whether wheat on the party is the right rule, or she should have a rule on herself like the drummer's.
- ~~Act 5 at night, or somewhere else.~~ Settled 2026-12-19: she stays in area 2, act 5 (the user).
- The two prizes.

Note for pictures: the party's Ash is `ART.heroGC` (his old drawing, `ART.hero`, is deleted). He fights in a low crouch, so
anything round his feet stays under 16 px or it covers his face.

**Harvest Moon and Round the Field, reworked (2026-12-19):** flips and spins carry her from one blow to the next, with a camera made from where
the blows are. Turning over: `m.roll`, a blow's `roll` and `m.rollHome` (`mrpRollNow`, reaper-moves.js). Camera: the end of reaper-epic.js.

**The whole fight polished (2026-12-19):** a camera for every move, her entrance and her fall (the end of reaper-epic.js), flips in
Crescent, Mill Wheel and Double Back, a spin in Moonrise, a broken pose (`state` in reaper.js), and a new fall.

**The moon to the blade (2026-12-19):** `MRL` in reaper-epic.js has the times (rip 2.22, fit 2.82). `mreTorn` holds the moon on the end of the
shaft and carves it down to its rim, which turns into the blade's curve. `mreLock` is the moment it is the blade. One change, not two (the user).

**Her prizes checked (2026-12-19):** all three are given and work as written. New Moon has its own picture (`sicklelamp`, js/moonmaid.js).
