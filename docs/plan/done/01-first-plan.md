# Turn-based RPG with timed presses · development plan

Written 2026-12-03. This is a plan for a new game, separate from Gravecaller. Nothing in it is built.
It is written so that someone with none of the conversation behind it can build from it.

The game has no name, world or characters yet. Those are the user's to choose (section 2). This plan
covers how it plays, how it is built, and the order to build it in.

---

## 1. What the game is

A single-player, turn-based RPG played in the browser. Fights are seen from the side on a lit stage:
the party on the left, enemies on the right. Every attack and every defence is finished with a timed
button press, so a turn is chosen with the head and then played with the hands.

It uses the look built for Gravecaller: detailed 16-bit JRPG pixel sprites drawn and animated in
code, realistic monsters, soft light over hard pixels, big staged boss moments.

It is an original game. Timed presses in turn-based fights are a genre idea used by many games. This
game borrows the idea and none of their characters, names, stories, art or screens.

### Why this type suits the art

- A fighter needs one facing instead of eight, so the same effort buys far more monsters and moves.
- The camera sits still and each move plays in full, so the animation and effects are what the
  player watches.
- Fighters stand in set places, so there is no pathing, no bodies ending inside each other and no
  range AI to tune.

### Pillars

1. **Every turn is played with the hands.** No action resolves by itself. Good timing makes attacks
   hit harder and continue longer, and it is the only way to take no damage.
2. **Read the body, not a bar.** The cue for a press is the animation and its sound: the gather, the
   swing, the landing. No timing meter sits on screen in normal play.
3. **Animation is the reward, and it stays short.** A normal move takes under 2 seconds and a big
   skill under 4. Nothing the player sees fifty times is long.
4. **Bosses as events.** Each has its own idea, its own moves, its own place and one moment worth
   talking about. Bosses start from the user's ideas.
5. **Few fights, all of them worth playing.** No random encounters and no filler. Enemies are
   visible, fights are short, and each area ends in a boss.

---

## 2. Decisions that are the user's

Ask these before drawing anything. The first three are needed for milestone 1.

| # | Decision | Recommendation |
|---|---|---|
| 1 | **The world and its mood.** Dark fantasy like Gravecaller, or something else | The user's choice. Don't invent one unasked |
| 2 | **The first hero:** who they are, what they fight with, how they look | The user's choice. One hero gets approved before any other art is made |
| 3 | **A party or one hero** | A party of three, added one at a time. One facing each makes this affordable |
| 4 | **The first boss** (needed by milestone 4) | From the user's idea. Don't offer a batch of invented boss concepts |
| 5 | **The name** | The user's choice. Use a plain working folder name until then |
| 6 | **Sprite size in fights.** Gravecaller's people are about 38 art pixels tall. With one facing they could be larger and more detailed | Show the first hero at two sizes on the real stage and let the user pick |
| 7 | **Words for timing results** ("PERFECT" and so on) | None. Earlier games removed floating words. Show a clean press with a bigger slash, a short freeze and a sound |

### Decided so far (2026-12-03)

1. **World and mood: classic fantasy.** The user's words: "Classic Fantasy, think Final Fantasy X type
   game! Dragons, Fiends, etc. With a cast of cool looking characters each with their own role, and
   own unique kits." That game is a reference for the mood and the kind of cast only. Everything in
   this game is original.
2. **The first hero:** a young man, a frontline fast striker. He fights with swords: one sword at the
   start, and a second gained through the story (dual-wielding later). Red and black, medium-length
   swept hair, a "classic protagonist". Outfit: the user asked for it to be designed from research
   into Final Fantasy character design and anime swordsmen. Look not yet approved.
3. **A party of three,** added one at a time.
4. **Structure: a roguelike, not a full JRPG** (added the same day). The user's words: "I kinda want
   this game to play a roguelike rather than a full on JRPG though, because a full on story seems a
   bit hard. Like Hades? A roguelike as you progress there's story." So the game is played in runs,
   and story arrives in pieces as the player progresses, instead of one long authored story. That
   game is a reference for the structure only. See section 6, which this replaces, and the note on
   milestones 5 to 7 in section 10. Fights (section 3) and milestones 0 to 4 are unchanged.

---

## 3. How a fight works

### The stage

- Side view on a lit diorama: floor tilted toward the camera (the same tilt as Gravecaller), party
  standing at slightly different depths on the left, enemies on the right.
- An attacker crosses the stage to its target, strikes, and returns. Ranged moves are fired from
  where the fighter stands.
- Three heroes at most. One to four normal enemies, or one boss, sometimes with helpers.

### Turn order

- A strip along the top shows the next eight turns as portraits, heroes and enemies together.
- Order comes from each fighter's speed. Slow, heavy moves push that fighter's next turn back, and
  the strip shows this before the move is confirmed.
- The strip is how the player sees a boss's big move coming and plans around it.

### A hero's turn

A small pixel menu by the hero: **Attack**, **Skills**, **Brace**, **Items**.

- **Attack:** free, builds Focus.
- **Skills:** spend Focus. Each has its own animation and its own press pattern.
- **Brace:** skip the attack, gain Focus, and take less damage until the next turn.
- **Items:** a few healing and reviving items. Kept scarce so they never replace playing well.

Then pick a target. On a boss, the target can be a part (head, arm, tail).

### Attack presses

One action key (Space, or the left mouse button). The player presses as each blow lands.

| Result | Starting window | What it does |
|---|---|---|
| Clean | within 0.07 s of the landing | Full bonus damage, +1 Focus, builds stagger, the chain continues |
| Good | within 0.16 s | Normal damage, the chain continues |
| Missed | no press, or outside the window | Reduced damage, and the chain ends there |

- A basic attack is a chain of up to three cuts. Timing decides how many of them happen.
- Skills use three kinds of input, and no others:
  - **Press** as the blow lands.
  - **Hold and release** as a charge peaks.
  - **Rhythm:** several presses with uneven gaps, read from the animation.
- Each hero leans on a different kind, so each one feels different in the hands.
- The windows above are starting values. They are tuned by hand in milestone 1.

### Defence presses

On an enemy's turn the player defends. Two keys, and the wind-up tells which one is right.

| Enemy attack | How it is shown | Answer |
|---|---|---|
| A strike at a hero | The body's wind-up and swing | **Guard** (action key) just before it lands. Good: half damage. Clean: none, +1 Focus |
| A strike with a blue flash on the body | Same, plus the flash | A clean Guard becomes a **Counter**: no damage, a free hit back, a lot of stagger |
| An attack across the floor, or a grab | A red mark on the floor, or reaching arms | **Dodge** (Shift, or the right mouse button). Guarding does nothing. Clean or good: no damage |

- Red is damage. A blue flash can be countered. This is the same colour language as Gravecaller.
- The wrong key, or no key, takes the full hit.
- An attack on the whole party is answered with one press.
- **Fairness:** once a swing starts, its speed never changes. Enemies vary the wait before the
  swing, the number of blows and the rhythm between them, never the swing itself. Every blow has a
  sound in its wind-up.
- Harder enemies add delayed swings, double blows and mixed guard-and-dodge sets. They never hide a
  tell.

### Focus

- One pool shared by the party, shown as a row of pips. It starts each fight part full.
- Gained by clean presses, clean guards and Brace. Spent on skills.
- This ties the two halves together: playing well with the hands pays for the stronger choices.
- Each hero also has a small gauge of their own with its own shape (built in milestone 6).

### Stagger and parts (bosses and large enemies)

Three gauges, as in Gravecaller: health, stagger, parts.

- **Stagger** fills from clean presses and counters. When full, the enemy is downed: it loses its
  next turn and takes more damage until it gets up.
- **Stagger checks:** a boss begins a huge move that lands on its next turn. The turn strip shows it.
  Fill the stagger gauge first and the move is cancelled. Fail and it still can be guarded or dodged
  for part of the damage. It is always something the player wants to stop.
- **Parts:** aiming at a part damages it. Breaking it removes or weakens a move and drops a material
  for crafting.

### Winning and losing

- A downed hero can be revived. If all are down, the fight restarts from its beginning with
  **Try Again**. Nothing else is lost.
- Normal fights last 60 to 90 seconds. Bosses last 5 to 8 minutes.

---

## 4. Heroes and growth

- **Each hero is a kit:** a basic chain, four to six skills, a guard, a dodge, a counter, and their
  own gauge. A hero's skills arrive one at a time over levels, never all at once.
- **Levels** give small, visible gains. Numbers stay small: early hits are single digits or low tens.
- **Talents:** one tree per hero. A talent gives a new ability or changes how a move behaves or how
  it is pressed (a fourth cut in the chain, a counter that hits all enemies). Plain percentage nodes
  are rare.
- **Gear is crafted, never dropped by luck.** Bosses give a keepsake and any parts broken in the
  fight. Gear changes how the hero looks.
- **Skill is tested, not stats.** Every fight can be won at its expected level with good presses.
  Levels make mistakes cheaper. They never make the presses pointless.
- Tooltips are in the game and give exact numbers.
- **Ultimates are unlocked through progression** (the user, 2026-12-04: "for his first ultimate (unlock
  more later through progression, note that)"). Each hero starts with one, and more are earned later,
  through levels, talents or bosses (not yet decided). An ultimate is a cutscene: bars close in, the
  camera takes over, and each blow still asks for a timed press. A press in time adds damage and much
  bigger effects; a miss still lands, weak. The hero's first is Last Ember. `KITS.hero.ult` names the
  one he has, and the menu has a row for it. A later choice is how he picks between several (one slot,
  set out of a fight, is likely).

---

## 5. Enemies and bosses

- Each enemy has two to four moves, each with its own outline in the wind-up and its own sound. The
  outline is how the player learns the timing, so no two moves of one enemy may look alike as stills.
- Introduce each kind of attack alone, then combine. A new area adds one new idea.
- Every monster gets its own skeleton built for its natural body. Monsters are larger than heroes.
- **Bosses:**
  - Acts are gated by health. Each act adds moves. Once an act's list runs out the boss mixes all of it.
  - A boss turn is a set of one to five blows. Leave real turns between sets for the player to attack.
  - At least one staged moment of 2 to 4 seconds per boss, and at least one caused by the player.
  - No two bosses share a signature. No logic puzzles. No on-screen words explaining a mechanic.
  - The last boss of an area is its hardest fight.
- **The stage matters:** a boss may change it (break the floor, flood it, darken it), and that
  changes which attacks come next.

---

## 6. Outside of fights

**Changed 2026-12-03: the game is a roguelike played in runs** (decision 4 in section 2). What
follows from the user's words:

- The player sets out on a run: a chain of fights ending in a boss. Losing ends the run and returns
  them to a home base, and they set out again.
- Story comes in small pieces between and during runs and moves forward as the player progresses, so
  there is no long authored story to write up front.

**Decided 2026-12-04** (built in v0.7.0):

- **A branching map:** the whole area is seen and the player picks the route, node by node (fights,
  elites, shops, rests, treasure, then the boss).
- **Rewards: both.** A won fight gives gold and a pick of boons (passive upgrades for the run); gold
  buys boons and mending at shops.
- **Losing ends the run.** Try Again stays in practice only.
- **Enemies:** normal enemies each have 2 to 3 attack patterns to learn. The Tusker and Duskwing stay
  normal; the golem becomes an elite; new normal enemies are to be designed, their looks shown to the
  user before animating.

Still to decide with the user (don't invent these):

- How many areas and bosses; the first boss is the user's design.
- What is kept between runs.
- How the party of three works in runs: all three from the start, chosen at the base, or met on the way.
- Where the hero's second sword arrives.
- What the home base is, and who is there to talk to.
- How levels, talents and crafted gear (section 4) change: which belong to a run and which are permanent.

Two things in this plan pull against a roguelike and need care:

- Pillar 5 says "few fights, all worth playing". Runs repeat fights, so the length limits in pillar 3
  matter more, and enemies need enough move variety to stay worth reading.
- "Try Again restarts the fight and nothing else is lost" (section 3) suits milestones 1 to 4. In a
  run, losing would normally end the run.

The original text below describes the earlier "road" idea. Parts of it may still fit inside a run
(the short side-view walk, visible enemies, a rest point).

Kept deliberately small, so the effort goes into fights.

- **The road:** each area is a short walk from left to right through a few lit side-view screens.
  The party uses the same sprites as in fights, mirrored for left and right. No top-down map and no
  eight facings.
- Enemies stand on the road and can be seen. Touching one starts the fight on that spot. A few are
  off the main path and optional.
- One rest point per area: heal, save, change gear and talents.
- An area is four to six fights and a boss, about 20 to 30 minutes.
- A small hub between areas (forge, talents, area select) arrives with gear in milestone 7.

---

## 7. Look and sound

Read `C:\Users\Cedef\OneDrive\Documents\sprite-library\GUIDE.md` before designing or animating
anything. It holds the full method and what the user has approved and rejected. In short:

- Detailed 16-bit JRPG sprites, under three heads tall, drawn in code. Realistic, furry, snarling
  monsters. No vector art, 3D, isometric views or big-headed chibis.
- Everything on screen is pixel art, including menus, text and the cursor. Light stays soft: lamp
  glow, bloom, mist, depth blur.
- Bodies move as one. Every attack is gather, strike, follow-through, with held poses.
- Clean visuals: nothing that pops in from nowhere or strobes.
- Make new designs. Don't reuse Gravecaller's characters or monsters unless the user asks.

**Monsters, from the user's reference pictures (2026-12-04).** Technique only, never their designs:
surfaces built from dense directional strokes (fur locks, feathers, scales) with hard lit tips; outlines
broken everywhere (quills, manes, ragged feather fringes); mostly dark bodies with one saturated accent;
feathered wings with each feather its own lit blade, shedding loose feathers; hunched, threatening
poses with open mouths and claws out. `prStrokes` in `js/pix.js` does the stroke pass.

What changes for a side-view fight:

- **One facing per fighter.** Heroes face right, enemies face left. Spend the saved effort on more
  poses per move, cloth, hair and detail.
- **The side-view outline is everything.** The player times presses from it. Check every wind-up as
  a still, side by side with the fighter's other moves.
- **The landing frame must be unmistakable:** the fastest part of the swing, a sound, then a short
  freeze on contact. Start the swing about 0.045 s before the damage so the freeze catches mid-cut.
- Effects have room and time here. They still follow the guide: pixel slashes close to the blade, a
  visible cause for every effect, low hit flashes.
- **Sound carries half the timing.** Each move needs a wind-up sound and a landing sound that differ
  from every other move of that fighter. Synthesised to begin with.

---

## 8. Ways of working (carried over from earlier games)

- Small playable slices. One milestone, one build, then the user plays it.
- A short playtest checklist with each build. New ideas go on the "later" list (section 11).
- Get one character approved before making more: proportions, then cooler, then animation, then polish.
- Show big things before building them: a boss's look, then its moves, then build on the go-ahead.
- Don't spoil staged moments before the user has played them.
- Never publish or push without being told to. Creating a repository or a live site needs an OK.
- Say plainly what was and wasn't checked. How a press feels at full speed is the user's call.
- A version label on screen, and a new version number for every build.

---

## 9. Technical groundwork

### Platform

- Plain script files in the browser, canvas 2D with WebGL for the lighting, no libraries and no
  build step. This matches Gravecaller, so its code can be adapted.
- Draw at low resolution (640×360 for a 1280×720 view) and scale up without smoothing.

### What to adapt from the sprite library

`C:\Users\Cedef\OneDrive\Documents\sprite-library\reference\` holds working code. Adapt it; it
depends on Gravecaller files and won't drop in as it is.

| Need | Start from |
|---|---|
| Pixel drawing, coloured outlines, rim light | `pixel/pix.js` |
| Low-res scene, bloom, tilt-shift, sprite light | `pixel/lens.js`, `pixel/light.js` |
| Hand-drawn hero method and move-as-one rules | `pixel/hunter-art.js`, `pixel/hunter.js` |
| Monsters | `pixel/sculpt.js`, `pixel/beasts.js`, `rig/` |
| Slashes, sparks, dust, flames, rings | `fx/fx.js`, `fx/marks.js` |
| Fonts, panels, buttons, bars, cursor | `ui/pixui.js` |
| Frame strips, GIFs, replay checks | `tools/` |

Newer techniques (cloth, wings, long bodies, gear drawn as data) are only in Gravecaller's own
`js/` folder: `C:\Users\Cedef\OneDrive\Documents\games im making\solo leveling type game\js\`.

### The timing engine (build this first and build it carefully)

- Fight logic runs on a fixed step (60 a second), seeded and separate from drawing, so the same
  inputs always give the same fight.
- **Judge presses by time, not by frame.** Compare the key event's own timestamp with the fight
  clock's time of the landing. A slow frame must never turn a clean press into a miss.
- **Moves are data:** for each blow, the landing time, the kind of input, the window sizes, and pose
  keys timed backward and forward from the landing. Heroes, enemies and bosses all use this format.
- Options from the first build: three window sizes (strict, normal, generous) and a timing offset in
  milliseconds for slow screens or wireless keyboards.
- A practice toggle that shows a shrinking ring on the landing point. Off in normal play.
- The game pauses when the tab is hidden, so a press is never judged against a stalled clock.

### Checks, from the first milestone

- **Beat strips:** a page that draws each move as a strip of frames with every landing marked, and
  every wind-up still beside the fighter's other moves.
- **A press bot** that lands a set share of presses (30%, 60%, 90%). Starting targets: at 30% it wins
  normal fights narrowly and loses to bosses; at 60% it beats bosses with some losses; at 90% it wins
  cleanly and clearly faster. Bots show a fight can be won, not that it is fun.
- **Seeded replays** that print one number built from every health value and state, to prove an art
  change left the fights alone.
- Tests never touch the save.
- The checks in section 12 of the sprite guide (move-as-one counts, filming on the real stage).

---

## 10. Build order

One milestone, one build, then the user plays. Stop at each checkpoint until they have played or
say to carry on.

| # | Name | What is built | Done when |
|---|---|---|---|
| 0 | Setup | Ask decisions 1 to 3. Project folder, lit empty stage, pixel text, version label, the timing engine with a test move and the beat-strip page | A plain test shape can be attacked with judged presses, and results match the bot |
| 1 | The first exchange | The first hero, approved step by step (look, then idle, then the basic chain). One training enemy with three attacks: a strike, a blue-flash strike, a floor attack. Guard, dodge, counter, health bars, win, lose, Try Again | **Checkpoint.** The user plays one fight and says whether the presses feel good. Tune the windows with them |
| 2 | Choices | The menu, three skills (one of each input kind), Focus, Brace, the turn strip, two real enemy kinds, fights against two or three enemies | A fight has real decisions, and each enemy's moves can be told apart by eye and by ear |
| 3 | The second hero | A second hero whose kit leans on a different input kind. Targeting, party-wide attacks, reviving, a few items | Two heroes feel different in the hands |
| 4 | The first boss | The user's boss: look approved, then moves shown, then built. Health, stagger and parts, a stagger check, two acts, one staged moment, its own stage | **Checkpoint.** The user fights it |
| 5 | The road | The side-view walk, visible enemies, the rest point, saving, one whole area ending in the boss | An area can be played start to finish in one sitting |
| 6 | Growth | Levels, the third hero, each hero's own gauge, the first talent tree per hero | A talent changes how a move is played, not only its numbers |
| 7 | Gear and a second area | Crafting from keepsakes and broken parts, gear that changes looks, the hub, a second area with new enemies and a second boss | **Checkpoint.** Decide with the user what comes next |

**Milestones 5 to 7 were written for the earlier road-and-areas idea.** Since the game is now a
roguelike (section 2, decision 4), re-plan them with the user after the milestone 4 checkpoint at the
latest: the run, the home base and what carries over between runs take their place.

---

### Progress

- **Milestone 0: built as v0.1.0 (2026-12-03).** Playtest notes in `docs/changelog.md#v0.1.0`. Bot and
  replay checks pass. How the presses feel has not been judged by the user yet.
- **Milestone 1: started.** The first hero look (`docs/look/hero-look-*.png`) was turned down by the
  user: "the hero looks so dorky". What was wrong, from comparing it with Gravecaller's hunter: a
  big face with bright two-pixel eyes and eyebrows, round hair with no sharp shapes, capsule limbs,
  a thin plain sword, a soft pose, and a body with no hard highlights.
- **Second look (2026-12-03):** `docs/look/hero-look-2-*.png`. Swept-back hair, a half-cape and a
  heavy glowing blade. Replaced the same day when the user sent a reference picture.
- **Third look, waiting for approval:** follows the user's reference, `docs/look/reference-1.png`
  (made from a prompt written for them). `js/hero.js`, pictures `docs/look/hero-look-3-*.png`. Fluffy
  silver hair with long bangs, one dark eye, a red scarf that becomes a torn cape, a black jacket
  with gold trim and a brown belt, black boots with red cuffs, a deep stance with both hands out in
  front, a slim dark blade with a red-hot core and an iron guard. About 54 pixels tall. Head, torso,
  legs and cape are hand-drawn maps, so each new pose needs its own leg and cape drawings. Still to
  choose: normal or closer camera.
- **Face redone (2026-12-03):** the user said of the third look "the face looks so bad", asked for it
  to be closer to the reference, and wants "the same sort of modeling as gravecaller - im so happy
  with that model". The head was rebuilt the hunter's way: spiky hair that breaks the outline, bangs
  down to the eye, a small face, an eye made of a dark lid line over a white and a pupil. Pictures:
  `docs/look/hero-look-4-*.png`. Approved by the user on 2026-12-04 ("ok continue").
- **Milestone 1: built as v0.2.0 (2026-12-04), at the checkpoint.** Playtest notes in
  `docs/changelog.md#v0.2.0`. The idle and the basic chain were not shown for approval one at a time
  before the fight was built (the user said to continue); pictures of the fight were shown instead.
  - The hero (`js/hero.js`): head, torso and cape are hand-drawn maps; legs, arms, sword and the
    streaming cape are drawn from the pose in the same pixel letters, so he can take any pose.
    Poses: idle (breathing, cape flutter), the three-cut chain, guard, braced, hop, hurt, counter, kneel.
  - The training enemy, a sparring golem (`js/golem.js`): weathered stone and iron, an amber rune and
    eye, bigger than the hero. Haymaker (guard), overhead smash with a blue flash (a clean guard
    counters it), ground pound with a red floor mark and a shock wave (dodge).
  - Numbers, tuned with the bot: hero 60 health, golem 160; hits 10 / 13 / 11; the hero's cuts 5 / 5 / 8;
    counter 12. The camera stays at its normal distance (the closer view was never chosen).
  - New checking page: `tools/film.html` films a bot-played fight on the real stage; `tools/poses.html`
    shows every pose of a fighter.
  - Waiting on the user: how the presses feel, and the window sizes and offset.
- **v0.2.1 (2026-12-04): slicker attacks.** The user asked to "keep building but make sure the animations
  for the attacks are slick". Every fast swing now draws a smear of the path the blade swept (in the
  sprite, held through the freeze), the dash has afterimages, a burst and a skid, and the heavy third
  cut has its own coil. Looks only: bot and replay numbers unchanged. Playtest notes in
  `docs/changelog.md#v0.2.1`. A playable copy is kept in `builds/v0.2.1/`.
- **Milestone 2: built as v0.3.0 (2026-12-04).** The user said to keep building without playing v0.2.x
  first. Playtest notes in `docs/changelog.md#v0.3.0`, pictures `docs/look/m2-*.png`.
  - Turn order by speed on a turn clock; heavy moves push the next turn back (a move's `delay`). The
    strip shows eight turns and previews the highlighted choice.
  - The menu (Attack, Skills, Brace), targeting, Focus (8 pips, starts at 2), Brace (half damage until
    the next turn, +2 Focus).
  - Skills: Rising Ember (press, 2 Focus), Heartfire (hold and release, 3), Ash Flurry (rhythm, 4).
    Items were left for milestone 3.
  - Two enemies, first drafts, **look not yet approved**: the Tusker (boar fiend) and the Duskwing
    (feathered carrion fiend). Midway the user sent reference pictures of monster sprites "as ideas
    for monster designs"; what they show is in section 7 below. Both were redrawn to it.
  - Fights: the golem, Two Tuskers, Tusker and two Duskwings. Fights last 40 to 55 s, under the
    60 to 90 s in section 3: to raise with the user.
  - "Make it less stiff looking, give it life" (user, during the build): every fighter now has its
    own idle, stances blend, Duskwings shed feathers.
- **v0.3.1 (2026-12-04): the hero moves the Gravecaller way.** The user asked why he looked stiffer
  than Gravecaller's hunter and to change him to that style, and pointed to the Rimewarden test game
  (`games im making/testgame`) as a second source. Why he was stiff: his cape was a fixed drawing,
  his chest turned as one rigid block, and his elbows were guessed, so nothing moved on its own
  after the pose. Now (looks only, fights unchanged):
  - Cape, scarf tail and a lock of hair are chains simulated in stage space (from the hunter's rig
    and the test game's cloth), so they trail every dash and swing on after a cut. `clothStep` in
    `js/puppet.js`, stepped by `View.clothOf`; any art can have cloth.
  - The chest bends from the waist row by row (`prArtBend`), as the hunter's does.
  - Elbows are found from the hand (two equal arm bones), as in both references.
  - Body parts still ease together, never at different speeds (the hunter's rule: parts that lag
    each other make a small sprite look like a puppet). Only cloth and hair lag.
  - `tools/mkgif.py` films the real stage at 30 fps into a GIF: `docs/look/gif/`.
- **v0.4.0 (2026-12-04): trying the Gravecaller look.** The user still found the hero "wack" and
  asked to "just steal how gravecaller does it (my other game so its ok) and see what it would look
  like with a model based off the hunter", and to use Gravecaller's 3D pixel look for the enemies.
  Notes in `docs/changelog.md#v0.4.0`. Looks only; the fights are unchanged.
  - `tools/gcbundle.py` copies Gravecaller's files into `js/gc/hunter.js`, sealed inside one function
    (`GC`) with two small patches. The files are the hunter's rig, maps, drawing and poses, and the
    sculptor from `beasts.js` and `sculpt.js`. Run it again to pick up changes made in Gravecaller.
  - `js/hero-gc.js`: the hero as the hunter, in the hero's colours. Each of our pose names is a
    Gravecaller pose, flattened to numbers so the view blends it. The view steps the rig 60 times a
    second (`live`).
  - `js/monsters-gc.js`: Tusker, Duskwing and golem sculpted on their old skeletons.
  - Options has "Hero look" and "Enemy look" (Gravecaller or Old). The old drawings stay until the
    user decides.
- **v0.4.1 (2026-12-04): the Gravecaller way is the house style.** The user asked "would you be able
  to design how Gravecaller designs from now on?" and said the hero should not be "an exact copy of
  gravecaller", which was only meant as a reference. Notes in `docs/changelog.md#v0.4.1`.
  - The hero has his own head, torso and boot maps in the hunter's format. Per-character switches in
    the bundle (`P.maps`, `noPad`, `noSkirt`, `scarfEnds`, `bareHands`, `noChain`, `blade`) give him
    his own outline.
  - Octopath-style stance. Standing by, everyone is turned toward the camera: the hero via `face` (the
    south-east view), the monsters via `yaw`. Each is side-on while attacking.
  - The monsters have new idle channels: `yaw` drift, `hyaw` (the head turning in depth) and `breath`.
- **v0.5.0 (2026-12-04): a full kit, eyes, a battle stance, livelier enemies.** The user asked for eyes,
  "a full kit with basic, 2 skills, and an ultimate fully animated with the button presses as a gif",
  effects taken from Gravecaller, a battle stance for the idle, and less stiff enemies. Then they said
  the ultimate should be "a sort of cutscene move". Notes in `docs/changelog.md#v0.5.0`.
  - The kit: Three Cuts (basic), Rising Ember and Heartfire (skills), and Last Ember (ultimate, 6 Focus).
    Ash Flurry was dropped; its cuts live on in Last Ember.
  - `js/skillfx.js`: Gravecaller's effects in ember colours (flare, tongues, shards, crack, pierce,
    pillar, sigil, plus scar, split and embers), registered as `Fx.kind(type, …)`. `HeroFx` sets them off
    and runs the ultimate's cutscene: the dark, the bars, the camera (`HeroFx.camera`), the banner and
    the big prompts.
  - Engine: `cmd: 'ult'`, and `noCut` (a missed press doesn't end the chain). Moves can set `dashAt`.
  - Enemies: follow-through (`View.dragOf`: a spring the loose parts trail behind), bigger idles, and
    `idleFx` (snort steam, hoof scrapes, falling grit).
  - Tools: `tools/film.html` has `keys=1` (the buttons pressed, and how each was judged) and `still=1`;
    `tools/mkgif.py` writes a contact sheet when the output is a `.png`.
- **v0.5.1 (2026-12-04): Gravecaller's fire, and recoil.** The flames (`tongues` in `js/skillfx.js`) are
  now Gravecaller's loose flames (its fx.js `drawFlames`): they rise, have dark bodies with bright edges,
  merge into one fire, and throw off licks and curls of smoke. Struck enemies recoil (`View.recoilOf`):
  held through the freeze, thrown back, rocked, scaled by `art.mass`. Notes in `docs/changelog.md#v0.5.1`.
- **v0.5.2 (2026-12-04): Last Ember's timed cuts catch fire.** Loose flames catch along each crescent as
  it sweeps and wisp off (`flameArc`); a missed cut stays cold. The flame drawing is shared (`skFlames`).
  Notes in `docs/changelog.md#v0.5.2`.
- **v0.5.3 (2026-12-04): the slashes leave a trail of fire.** v0.5.2's upright flames along the arc were
  replaced (`flameArc`): tongues lie along the cut, point back against the swing, and are blown off the
  path in wisps, drawn as one Gravecaller-style fire. Notes in `docs/changelog.md#v0.5.3`.
- **v0.5.4 (2026-12-04): fire as whole bodies.** All fire now uses `skPuffs`, Gravecaller's Eclipse fire
  in ember colours: overlapping teardrop puffs drawn as one body, thinning into stratus-like bands. A
  timed Last Ember cut pours a blown sheet of it off the blade, drawn behind the fighters. The user
  rejected small separate flames three times; see `docs/changelog.md#v0.5.4`.
- **v0.5.5 (2026-12-04): fire tongues blown off the crescent.** `flameArc` now throws separate tongues
  off the crescent, each with its own direction, curl and life (short to long), up to about 1.5 times
  his height. The torch trials were dropped. Notes in `docs/changelog.md#v0.5.5`.
- **v0.5.6 (2026-12-04): one coherent flame.** The separate tongues read as "pips of ember"; the user
  asked for one coherent flame, like the fire wreathed round Yamamoto's blade in *Bleach*. All the
  hero's fire is now `skBlaze` in `js/skillfx.js`, a heat field: heat rises from its source in one body
  and breaks into licking tongues at the top. A timed cut leaves a wall of fire burning along the whole
  crescent; the floor fires of the finisher, the slam and the charge use the same fire. Notes in
  `docs/changelog.md#v0.5.6`.
- **v0.5.7 (2026-12-04): wispy fire.** The user: "more wispy". `skBlaze` now has a thinner burning band,
  a third of its columns running on as long thin wisps, a curling sway, cold gaps that break the tips
  off, and see-through outer colours. Notes in `docs/changelog.md#v0.5.7`.
- **v0.5.8 (2026-12-04): the fire as the sword's trail.** The user: "make it more a trail of the sword".
  `flameArc` now draws along the cut as the blade goes, thin where the swing began and thick and tallest
  at the sword's end, and burns back toward the blade. Notes in `docs/changelog.md#v0.5.8`.
- **v0.5.9 (2026-12-04): Last Ember on Q W E R.** The user: pressing "QWER buttons in a certain order
  that appears on screen", in the style of a timed-button RPG. A move marked `keyed` gives each press one
  of Q W E R when it starts (from the seed, never the same twice running). The engine judges a different
  key as wrong. The cutscene shows the whole order in its bottom bar. R restarts the fight only when no
  keyed move is playing. Notes in `docs/changelog.md#v0.5.9`.
- **v0.6.0 (2026-12-04): blocking and the counter.** The user: "a perfect block deflects all damage, and
  a perfect string of perfect blocks will be a counter attack", with Space for every block and "no timing
  square": attacks are learned from their wind-ups.
  - Every enemy blow is `input: 'guard'`, blocked with Space. Clean takes nothing, good takes half.
  - Shift dodges, but a dodge never counts toward a counter.
  - Every blow of an attack blocked clean earns a counter worth `KITS.hero.counter` plus
    `COUNTER_PER_BLOW` for each blow after the first. It replaces the per-blow blue-flash counter.
  - The floor marks, the blue flash and the practice ring on enemy attacks were removed.
  - Each enemy gained a three-blow string (`barrage`, `frenzy`, `flurry`), and every wind-up was
    lengthened.
  - Notes in `docs/changelog.md#v0.6.0`.
- **v0.6.1 (2026-12-04): the counter in slow motion.** The user: "give the full counter a cool slow mo
  effect and zoom in". `View.rate(t)` slows the fight clock to `SLOW.rate` (main.js advances the clock and
  places presses by it). `View.camera(t)` zooms in on the two fighters, after the ultimate's camera.
  `View.drawSlowBack` darkens the stage. The film tool's `real=1` films in real time. Notes in
  `docs/changelog.md#v0.6.1`.
- **v0.6.2 (2026-12-04): the counter throws them off balance first.** The user: "throwing the enemy off
  balance and hitting it, like give it some prep". The counter is now three beats (`SLOW` in view.js):
  - break: the enemy staggers (`View.staggerOf`);
  - prep: the hero's `riposte` reaction (shove, draw, coil) with embers gathering, in slow motion;
  - strike: the clock snaps to speed for the lunge, with a hit-stop and a punch-in on contact.

  Notes in `docs/changelog.md#v0.6.2`.
- **v0.6.3 (2026-12-04): heavier hits, and the stagger gauge.** The user: "make hits more natural and
  feel heavier, keep building".
  - Hits: `blowWeight` (view.js) scales the hold on contact (`freezeOf`), the knockback (a slower
    recoil spring that lifts or drives down by the cut), the skid, the striker's rebound, a shake
    along the blow, and a `thud`.
  - Stagger (section 3, built for every enemy): `KITS.*.stagger`. Clean and good hits, perfect blocks
    and counters fill it; full, the enemy breaks (1.5 times damage) and loses its next turn. It gets up
    at the start of the turn after.
  - Fights are now 31 to 36 s for a good player, against the 60 to 90 s in section 3: to settle with
    the user.
  - Notes in `docs/changelog.md#v0.6.3`.
- **v0.7.0 (2026-12-04): the run.** The user: "we'll have a roguelike function with normal fights,
  elites, etc. / the normal enemies should have 2-3 different attack patterns and styles so players
  need to learn those". Their choices are in section 6.
  - `js/run.js`: a seeded branching map of 8 rows (fights, elites from row 2, shops, rests, a treasure
    in the middle, a rest before the boss), 11 boons in two tiers, gold, a shop, rests, and the run's
    end. Health and boons carry from fight to fight; boons change the fight through `FIGHT_MODS`.
  - The golem is now the elite. The Tusker is trimmed to three moves (gore, frenzy, charge); the
    Duskwing keeps three (rake, flurry, dive). The boss is a stand-in (golem and Tusker).
  - 90 whole bot runs: a weak player (0.4) clears 9 in 30, a good one (0.6) 28, a strong one (0.8) all.
  - Next: one or two new normal enemies, each with 2 to 3 attacks to learn, looks shown first.
  - Notes in `docs/changelog.md#v0.7.0`.
- **v0.7.1 (2026-12-04): its own interface.** The user: "can we make the ui inherently diff from
  gravecaller?", then "make it its own thing".
  - `js/ui.js`:
    - `uiCut`: a charcoal slab with one hot, sword-cut edge;
    - `uiPanel`, `uiSlab`, `uiRow` and `uiTrail` are built on it;
    - `uiBar` draws blades, and `uiEmber` draws Focus.
  - `FONT_E` replaces the Gravecaller title font. Big letters are warm from below, and `cut: true`
    slices a title.
  - Only the hero's colours (`HY`). The fight HUD, menus, options and run screens are restyled. The
    concepts are in `tools/uilook.html` and `tools/hyulook.html`.
  - Notes in `docs/changelog.md#v0.7.1`.
- **v0.7.2 (2026-12-04): interface polish from a study of JRPG menus.** The user: "go study other
  jrpg uis like ff or others and polish this one even further, menus and everything".
  - Motion: `UIA` keeps the interface's own clock, which runs while paused. Menus and screens slash
    in, rows stagger, the chosen row pushes out (`uiBack`), refusals shake (`uiDeny`), numbers tween,
    and `uiWipe*` cuts between the run and fights.
  - Information:
    - the target slab (when the enemy acts, "up to N" with clean presses);
    - NEED N on moves you can't afford;
    - rarity gems;
    - reachable paths on the map;
    - the fight tally (`F.stats`: perfect, dodges, counters, best, dealt, taken; not part of the replay
      digest).
  - Sounds: `uiBack`, `deny`, `coin`, `wipe`. The new option `Settings.motion` ('reduced').
  - Notes in `docs/changelog.md#v0.7.2`.
- **v0.7.3 (2026-12-04): the map as a real map.** The user: "Make the map look more detailed like a
  real map with paths, more detailed icons for each different event and a legend to show what they
  are".
  - `js/runmap.js`:
    - `MapArt` builds the parchment once per run (coast, river, forest, hills, mountains, compass,
      ribbon, roads as seeded curves);
    - `mapStop` draws the stops, `MAP_ICONS` holds their pixel pictures, and `mapLegend` draws the
      legend.
  - The run screen draws the route overlays (walked, open, the fuse) over the roads. The side panel
    shows the chosen stop.
  - Notes in `docs/changelog.md#v0.7.3`.
- **v0.7.4 (2026-12-04): the turn order shows what a move costs.** `speedClass` and `uiSpeed` (ticks on
  menu rows); `drawStrip` lights and slides the hero's next card, draws the arrow from the normal slot,
  blinks the enemy turns given away and says it in words. Notes in `docs/changelog.md#v0.7.4`.
- **v0.8.0 (2026-12-04): stats, crits, and moves that cost speed** (steps 1 and 2 of
  `04-crits-items-crafting-town.md`, section 10). Eight stats on every fighter (`KITS[k].stats`); each
  blow has `str` and `mag` scalings and a weight `wt` (`fightRaw` in engine.js); crits with evened-out
  luck (`fightCrit`); speed classes ×0.6 to ×1.8; Haste, Slow and pushed turns; Quick Slash; boons in
  the new numbers; the move card in the menu; `tools/check.js` prints the numbers and runs the bot
  fights. Notes in `docs/changelog.md#v0.8.0`.
- **v0.8.1 (2026-12-04): drops and the pack** (step 3 of 04, section 10). `js/items.js`: `ITEMS`, five
  rarities, `DROP_TABLE` with the bonuses for a break, counters and an untouched fight (`dropsFor`), and
  the `Bank` (what has come home, saved in the browser). The run has a pack and embers; the reward screen
  lists drops; I on the map opens the pack; a cleared area brings everything home, a fall the embers and
  one chosen item (`FALL_KEEPS`, the user has not confirmed this rule). Notes in `docs/changelog.md#v0.8.1`.
- **v0.8.2 (2026-12-04): the turn order moves when you choose.** `Strip` in main.js: each card of the turn
  strip is named by its fighter and which of its coming turns it is, slides to its new place when the
  order changes within a turn, and the hero's next turn hops over the others and flashes on landing.
  `tools/film.html` gained `row2` and `rowAt`. Notes in `docs/changelog.md#v0.8.2`.
- **v0.8.3 (2026-12-04): a spread on every blow, Plate, and defence that scales** (from
  `05-damage-formulas.md`; the user: "id like a random spread and build it"). engine.js: `fightDamage`
  replaces `fightRaw` and is what the menu's forecast calls too; `SPREAD = 0.06` from the fight's own dice
  (`F.spreadRng`); `F.K` (`DEF_K = 100`, or `defK` from the fight's definition or options) is the defence
  constant, to be multiplied with a later area's stats; the stat `plate` comes off the physical half of a
  blow and is gone while its owner is broken. The golem has Plate 30 and 1,800 health. `plateMark` in
  main.js; the target slab shows a range. `tools/film.html` gained `broken=1`. Notes in
  `docs/changelog.md#v0.8.3`.
- **v0.8.4 (2026-12-04): Plate put away until the mage.** The user: "plate is good, and it should be
  something introduced later, after the mage gets made". No fighter has `plate` now; the golem is back to
  2,400 health. The stat, `plateMark` and the slab's line stay in the code. The spread and `F.K` stay.
  Notes in `docs/changelog.md#v0.8.4`.
- **v0.8.5 (2026-12-04): a gif of every move.** The user: "a gif of an ingame content of each move
  being used and counters from each of the enemies' patterns". `tools/mkmoves.py` films sixteen gifs
  into `docs/look/gif/moves/` (page: `index.html` there): the hero's six commands with the menu worked
  as a player works it, and a counter to each of the ten enemy attacks. Whole screen, 640x360.
  - `tools/film.html` gained `play=` (works the menu), `late=1` (enemies first), `think=1`, `gap=`,
    `pad=`, `warm=1`, `spend=1`. `tools/mkgif.py` writes through ffmpeg when it is installed (one
    palette, only what changed: several times smaller). Run one film at a time.
  - Three overlaps found on film and fixed in the game: the golem fight's title (renamed "The Sparring
    Golem"), the target slab over the turn note (14 px lower), and the slab's right-hand text while it
    slides in. Notes in `docs/changelog.md#v0.8.5`.
- **v0.8.6 (2026-12-04): numbers with a style, a closer camera, enemies that flinch.** The user, after
  seeing the gifs: "numbers can be more stylized, and ill want each char to have their own kind of
  persona style/color", fix all fourteen things I had listed as looking off, "more reaction from the
  enemy when they get hit", "make the moves more expressive from the enemies too. the bird flapping its
  wings should be more expressive like actual wings". Looks only: `tools/check.js` gives the same fights.
  - `js/nums.js` (new): `NUM_STYLE` holds one lettering per fighter, keyed by its art's name (hero,
    golem, tusker, duskwing); `Nums.spec` says what each kind of number or word looks like; `Nums.draw`
    places them. A number starts at the contact point and jumps to a stack over its fighter's head
    (`View.tagOf`: the place over a fighter's head, which follows it). `View.num(u, x, y, text, kind, t,
    { by })`; `View.perfect` counts one PERFECT up.
  - The camera: `CAM` and `View.camTarget / baseCam / camera / toUI` in `js/view.js`. Always on now:
    anything the interface draws over the stage must go through `View.toUI`. Menu framing keeps the
    hero clear of the menu; a move's framing follows the two fighters; `View.punch` on heavy hits.
    `SLOW.zoom` and the ultimate's camera are absolute zooms, blended from wherever the camera stands.
  - `drawHud`: everything slides away while a counter or an ultimate has the camera.
  - Hurt poses: `art.hurt(hit)` gives the pose, `View.flinchOf` how far into it; `art.hitFx` what
    flies off. `wingBeat` in `js/duskwing.js` is the wing's cycle (`DUSK_BEAT` beats a second).
  - Poses pushed further in `js/golem.js`, `js/tusker.js`, `js/duskwing.js`; new `cock2 / punch2 /
    punch2F` (the golem's far arm). No blow's `at` or key times changed.
  - `drawWave` in `js/fx.js` redrawn as slabs of paving; floor cracks cool and go (`skBranch`).
  - Notes in `docs/changelog.md#v0.8.6`.
- **v0.9.0 (2026-12-04): the town as a menu, and crafted gear** (step 4 of 04, section 10; the user:
  "continue building"). The game opens in town and a run ends there.
  - `js/gear.js` (new): `GEAR` holds 21 pieces in three slots (8 swords, 6 armors, 4 charms, 3 relics):
    stats, one special effect from Rare up (`fx`, and `fx5` at +5), the recipe (`needs`, `embers`).
    `gearStat`, `gearFx`, `gearTotals`, `heroWith`; `temperCost`, `breakYield`; `Forge.craft / temper /
    breakDown / wear`. Blueprints and relics are items while in the pack (`bp_<id>`, `relic_<id>`).
  - `js/town.js` (new): `Town`, the screens: the Gate (the loadout, Set out), the Forge (Craft, Temper,
    Break down), the Storehouse, the Yard (the practice fights). `App.screen` can be `'town'`.
  - `js/engine.js`: twelve new entries in `FIGHT_MODS` for gear effects, every default changing
    nothing; `MOD_KIND` and `modAdd` say how two sources of one change combine (boons and gear);
    `F.delayOf` (a charm makes Swift moves swifter); the land event carries `heal`.
  - `js/items.js`: `dropRoll` rolls a blueprint and a relic; `Bank` keeps `gear`, `prints`, `worn`.
  - `js/run.js`: a run takes the worn pieces with it (`s.gear`); the pack screen shows them.
  - `tools/check.js` checks every recipe and effect and runs bot fights in four sets of gear;
    `tools/runshot.html` draws the town screens (`town=`, `gear=`, `prints=`, `bank=`).
  - Chosen without asking, to confirm: the smith makes armor and charms too until their keepers
    exist; the Yard is open from the start; blueprints are lost on a fall unless chosen; the pieces'
    names, numbers and effects. Rare gear and better outgrows the one area there is.
  - Notes in `docs/changelog.md#v0.9.0`.
- **v0.10.0 (2026-12-04): the street** (04, section 8; the user: "keep continuing with building"):
  - `js/street.js`: the town painted once like the stage, about two and a half screens wide, in three
    layers that slide at different speeds (sky and sea, the street, grass in front), lit by the same
    light map. Eight places as section 8 lists them: the Yard, Storehouse, Forge and Gate open and lit;
    the Archive, Hearth, Tannery and Charm-maker's stall dark, with no keeper yet.
  - The hero runs along it on a rig of his own (`Walker`), using the gait in Gravecaller's rig that the
    fights never used. He is only drawn from the sides his own head and jacket exist for (E, SE and
    their mirrors). Standing, the sword goes up onto his shoulder.
  - Space enters the place he stands at (`Town.open`); Tab is the old list; a click runs him there.
    The street is the scene behind every town screen (`renderRun` calls `Street.render`).
  - Heights in `street.js` are counted as first drawn; the scene is then set `STREET.DY` lower.
  - Tools: `tools/runshot.html` takes `town=street&x=&dir=&sim=&strip=&film=&crop=`;
    `tools/mkstreet.py` films the street.
  - Chosen without asking: the order and look of the buildings, that he runs, the sword in hand in
    town, the Hearth dark, no keepers or townsfolk drawn (characters are the user's to approve).
  - Notes in `docs/changelog.md#v0.10.0`.
- **v0.10.1 (2026-12-04): the street is not a straight line** (the user: "add more variety to the
  layout so its not a straight line"):
  - Four terraces joined by three flights of steps (`STREET_STEPS`, `streetG(x)`); every building is
    painted at its terrace's height through the painter's `LIFT`.
  - The Archive, Forge and stall stand forward (`STREET_FWD`, `streetF(x)`); a plaza with a well lies
    before the Hearth (`STREET_WELL`: he slides round it, and it hides him when he is behind it).
  - He moves in depth too (`Walker.d`, `STREET_DEPTH`): Up/Down or W/S. Space alone enters now.
  - `tools/runshot.html`: `d=` and a third number in `sim`/`film` entries (-1 toward the houses).
  - Chosen without asking: the levels, which buildings stand forward, the plaza and well, free
    movement in depth. The street does not branch.
  - Notes in `docs/changelog.md#v0.10.1`.
- **v0.11.0 (2026-12-04): the town's other doors** (04, section 8; the user: "Lets continue with the
  plan"):
  - Places open by deeds (`townOpen` in `js/items.js`): the Hearth from the start, the Charm-maker's
    stall after the first elite kill, the Archive after the first clear. The Tannery stays dark (its
    armourer comes from an event; events are not built). An open place is painted lit; the street is
    painted again when a door opens (`Street.doors`).
  - The save gained `seen` (monsters met, felled, drops seen), `elites` and `told` (Hearth lines
    heard). A run gathers them in `Run.s.seen` / `elites` (`Run.note`) and they come home win or fall.
  - New town screens (`js/town.js`): `stall` (craft charms, `trade`: three parts for one of the next
    grade, `tradeOf` / `Forge.trade`), `archive` (a page per monster), `hearth` (the tale so far),
    `home` (the homecoming: `Town.home`, lines and what is new). Charms leave the Forge's list once
    the stall is open.
  - `HEARTH_LINES`: eight placeholder lines, each said once, on plan 02's sketch of the world.
  - `tools/runshot.html`: `elites= wins= runs= seen= told= runelites= town=home from=`.
  - Chosen without asking: no keeper drawn; the lines' words; no weaknesses in the Archive; trading
    up free; the Tannery left dark.
  - Notes in `docs/changelog.md#v0.11.0`.
- **v0.12.0 (2026-12-04): the keepers** (04, section 8; the user: "draw them and i'll approve but
  actually id prefer working on the plan as decided"):
  - `js/keepers.js`: the smith (Forge, works the anvil), the gatekeeper (Gate), the sparring master
    (Yard), the scholar (Archive) and the charm-maker (stall), each standing at their place while it is
    open. Drawn like the hero: hand-drawn head and torso maps (SE, with S and E views for glances),
    his standing legs or a robe or skirt map, arms and held things in code, mirrored to face SW, kept
    as a sprite with outline and rim, lit by `Street.litAt`. Each has a loop of key poses (`keys`,
    `poses`) eased at twelve pictures a second; cues ('hit', 'glint') for the anvil flash, its ring
    (`Sfx.anvil`) and the charm's glint.
  - The hero walks round them (`Keepers.block`) and is drawn in front of or behind them by depth.
  - `tools/keepers.html`: a sheet of the keepers at chosen moments beside the hero.
  - First drafts for the user to approve one by one. Notes in `docs/changelog.md#v0.12.0`.
- **v0.13.0 (2026-12-04): magic and the first mage** (04, step 6 and section 4; the user, after
  approving the keepers: "theyre good keep building"):
  - Spells (`engine.js`): a spell is a move of kind 'cast' whose blows are its keys (input: one of
    `SPELL_KEYS`, Q W E R A S D F). The keys before the last are beats (`beat: true`), where nothing
    lands; the last casts it, at the average timing of every key (`fightCastMul`). A wrong key weakens
    it and never stops it (`noCut`). A blind cast (`choose({ blind })`, Shift held as it is chosen) is
    x`BLIND` (1.25) and every key in time counts as clean.
  - Healing: a blow with `heal` restores `heal x MAG x DMG_K` at full timing (no crits, no defences).
    A move with `ally: true` aims at a hero.
  - A party (`withParty` in moves.js): the hero in front, the mage behind; enemies get `PARTY_HP` (1.8)
    times their health; each enemy attack goes for one living hero, from the fight's own aim dice
    (`F.aimRng`, so solo fights are exactly as before). A caster's counter is on MAG (`counterMag`).
  - The mage (`KITS.mage`, `js/mage.js`): HP 400, MAG 34, RES 26, SPD 21. Wisp Bolts (basic, three
    presses), Frost Lance (E-W-Q), Mend (R-E, an ally), Storm Lattice (Q-A-W-S-E). Drawn like the hero:
    head and body maps, the hunter's legs, arms and staff in code, ponytail and sash as cloth; her own
    ward, counter, numbers (`NUM_STYLE.mage`) and sounds. Effects in `js/magefx.js`; the rolling
    reveal over her head (`MageFx.drawUI`).
  - Elements: the golem and Duskwings are weak to storm, Tuskers to frost, Duskwings resist frost
    (fire untouched). What a fight shows is kept (`Bank.aff`); the aiming panel shows it, '?' until tried.
  - She joins after the first run ends (`partyOf()` in items.js, a Hearth line), and is in practice
    fights from then on. Runs carry her health; whoever falls in a won fight gets up with a tenth.
  - `tools/mage.html` (pose sheet); `tools/film.html` gains `party= mfirst= mmove= blind= hp=`.
  - Notes in `docs/changelog.md#v0.13.0`.
- **v0.13.1 (2026-12-04): the mage, softer.** The user: "i was thinking more like yuna design from
  ffx? less dark and more cute?". Redrawn as a gentle summoner-healer, her own design: honey-brown
  bob, flower pin and white ribbons, an open face with both eyes, a cream robe with bell sleeves, a
  rose-pink sash and bow (her loud colour), a periwinkle skirt (`MAGE.legs` is now her skirt), a pale
  staff with a gold crescent; rose numbers. Art only. Notes in `docs/changelog.md#v0.13.1`.
- **v0.13.2 (2026-12-04): the mage's ponytail and grimoire.** The user: "id like her to have a
  ponytail but also using a grimoire!". A long high ponytail (cloth) tied with the flower and a ribbon;
  the staff replaced by a grimoire (`mageBook`; pose channels bx by bo br bf): hugged shut standing by,
  open in her hand on her turn, floating open as she casts with a page turning on each key, her magic
  coming off its pages (`ART.mage.crystal`). Art only. Notes in `docs/changelog.md#v0.13.2`.
- **v0.14.0 (2026-12-04): the party's abilities.** The user approved the mage's look ("I think she
  looks fine as is!") and asked: "Can you create their abilities now?". Each kit filled out toward
  section 4's "four to six skills": the mage gets Lumen Ward (W R Q, a shell on the whole party that
  takes damage until her next turn), Quicken (Q W, Haste on one of the party) and her first ultimate,
  Wishfall (keyed over both rows, `keyed: 'spell'`: six stars on every enemy, then the sky falls and
  heals the party); the hero gets Cinder Wheel (two cuts that land on every enemy). New in the engine:
  `all` moves (every enemy, `e.splash`), `healAll`, `ward`, `quicken`, and the bot casting a ward. All
  skills are open from the start: how they are unlocked (section 4, levels or the forge) is not built.
  Notes in `docs/changelog.md#v0.14.0`.
- **v0.14.1 (2026-12-04): she is an elemental mage.** The user: "I was thinking more that she would be
  an elemental mage rather than light mage". Her look is unchanged; every light spell became an
  element, with the same keys and numbers: Mend is Tidemend (water, rain), Lumen Ward is Stone Ward
  (earth, circling stones), Quicken is Tailwind (wind), and Wishfall became Confluence: five keys, each
  looses one element on every enemy (frost, storm, water, earth, wind, so weaknesses count per blow),
  then all five at once, and rain heals the party. New elements water, earth and wind; fire stays the
  hero's. Notes in `docs/changelog.md#v0.14.1`.
- **v0.14.2 (2026-12-04): a caster presses while the spell charges.** The user: "for mages, maybe its
  better to press the buttons for the charge up itself? in some cases? cause it feels weird to press the
  qtes for individual hits unless its like a battlemage". Every press of the mage is now a beat of the
  charge, and what hits is a blow with `input: 'auto'` that lands by itself afterwards, as well as the
  presses went (`from`: one press, else all of them). Wisp Bolts: three motes pressed, then three bolts;
  each spell: its keys, then it goes off a beat later; Confluence: six keys (five elements and a bind),
  then the five and the heart fall by themselves. Per-hit presses stay the hero's (and a battlemage's,
  if one comes). Notes in `docs/changelog.md#v0.14.2`.
- **v0.14.3 (2026-12-04): her spells after the user's sheet, and a smaller ultimate.** The user sent a
  spell sheet (three stages per spell) and said: "i want the ult changed to something else not so grand
  yet as this is just the beginning versions of these chars". Each spell now has a charge, a cast and a
  hit drawn after the sheet (`js/magefx.js` rebuilt). Confluence is replaced by Spiral Weave: five keys,
  five element strands down one beam at one enemy (80% MAG each), then the knot (200% MAG); no heal.
  Ultimates stay modest while the characters are new. Notes in `docs/changelog.md#v0.14.3`.
- **v0.14.4 (2026-12-04): a missed charge makes a smaller spell.** The user: "if theres a miss it just
  doesnt go off full power so the full animation wouldnt play" and "scale them but also make tailwind not
  have that weird side effect after the tornado effect". `mfxPower` (js/magefx.js: clean 1, good 0.8,
  miss 0, averaged over the keys) sizes each spell's release; under 0.3 it fizzles (an icicle, one
  sputtering bolt, a drizzle, one tablet, a gust). Tailwind's sideways streaks are gone. Films are taken
  from disk now (`tools/mkgif.py`). Notes in `docs/changelog.md#v0.14.4`.
- **v0.14.5 (2026-12-05): Frost Lance redrawn.** The user: "give the lance some oomph to it like a jagged
  icicle design more akin to the refernce, and make the ice that appears on the enemy more complicated
  that some triangles". `mfxCrystal` (a faceted prism) builds `mfxIcicle` (a core crystal with crystals
  branching forward off both sides) and `iceField` (clusters of crystals, the lance's crystal leaning out
  of the middle one, diamonds of ice tumbling). Notes in `docs/changelog.md#v0.14.5`.
- **v0.14.6 (2026-12-05): Frost Lance grows a step a key.** The user: "the throw is a bit fast, and it
  grows from nothing to that size too quick, make it grow in each step/press in a more balanced way".
  `mfxLanceHeld`: each key adds its share (clean 1, good 0.8, miss 0.15) over 0.2 s; held at full size
  over the book; thrown at 1.9 and in the air 0.26 s (the blow moved from 1.92 to 2.16). Notes in
  `docs/changelog.md#v0.14.6`.
- **v0.14.7 (2026-12-05): a better-looking ice lance.** The user: "make the icicle itself more
  aesthetically pleasing". `mfxIcicle` is now a spear: frost wisps off the tail, a slim bundled shaft,
  narrow barbs swept back behind a broad faceted head. Notes in `docs/changelog.md#v0.14.7`.
- **v0.14.8 (2026-12-05): Frost Lance built a piece per key.** The user: "each button press gives you a
  chunk of it being built, like the base spear, the point stuff on the handle and then the last charge is
  the head of the spear, if any are missed, that section doesnt get built". `mfxLanceHeld` returns
  B = [shaft, barbs, head], each built by its key (clean or good) over 0.2 s; `mfxIcicle` draws only what
  is built. Nothing built: a sliver is thrown. Notes in `docs/changelog.md#v0.14.8`.
- **v0.14.9 (2026-12-05): the ice burst matches the lance.** The user: "The bigger it is the bigger the
  ice explosion should be". Frost Lance's impact is sized by `mfxLanceHeld(...).g` (the pieces built)
  instead of `mfxPower`. Notes in `docs/changelog.md#v0.14.9`.
- **v0.15.0 (2026-12-05): the hero's moves from the user's reference sheets, with sword fire.** The user
  sent six move sheets (`docs/look/ref-moves/`), then pictures of a sword trailing fire ("this sort of
  fire"). The Gravecaller look's key poses (`js/hero-gc.js`, table R) follow the sheets. Quick Slash has its
  own keys (qsG, qsCut, qsF) and Last Ember its own low crouch (ulLow). Every cut swings in the
  upright plane through the enemy (bYaw = -twist), wound far back and carried through ("rule of cool ...
  just make it NOT unnatural"). Each cut burns with `flamePath` (`js/skillfx.js`), a sheet of fire in the area
  the blade sweeps, worked out by `View.bladePath` from the drawing on screen. Last Ember is kept as it was
  ("it feels chonkier"). The Heartfire charge ring now sits where he stands. The Old look has none of the
  new poses. Notes in `docs/changelog.md#v0.15.0`.
- **v0.15.1 (2026-12-05): key prompts one at a time.** The user: "two or more buttons can appear at the
  same time to press ... make sure they're slightly delayed". `MageFx.drawUI` shows the next spell key
  only once the one before has been pressed or missed, plus 0.1 s, and clears the used key as it comes.
  Shipped inside v0.15.2. Notes in `docs/changelog.md#v0.15.1`.
- **v0.15.2 (2026-12-05): all her spells built a piece per key.** The user chose to give her other
  spells the Frost Lance treatment. `mfxBuilt` / `mfxShare` (js/magefx.js) say what each key built;
  `MageFx.build` and `buildKey` draw the pieces where the spell will land (Tidemend: a pool, then a rain
  cloud, `drawTide`; Stone Ward: stones, tablets, gold ring, `drawTablets` with R.B; Tailwind: a ring, then
  a curl, `drawWindBuild`), and each release is made of what was built. Storm Lattice's missed nodes are
  never made and its pillar follows the nodes built; a missed wisp flies as a grey sliver. Built
  alongside another session's v0.15.1 (key prompts one at a time). Notes in `docs/changelog.md#v0.15.2`.
- **v0.15.3 (2026-12-05): every ability's keys by the one pressing them, in its own rhythm.** The user:
  "i don't want the row" and "i want each abilities qte to feel unique". The ultimates' bottom key row is
  gone; `qteDraw` (js/skillfx.js) draws every move's keys over its user, in groups (`qte.groups`) with a
  style each (ripple, flick, burst, stamp, arc). Last Ember gained two charge keys (`beat: true, ult:
  'charge'`) whose grades scale the cuts via `fightUltCharge` (85% floor, never above the old power).
  Tidemend, Tailwind, Storm Lattice and Stone Ward retimed. Notes in `docs/changelog.md#v0.15.3`.
- **v0.15.4 (2026-12-05): a fumbled Last Ember charge burns weaker.** The user asked for a version where the
  first two keys didn't succeed, "it has the fire but much weaker". `HeroFx.heat(a)` (js/skillfx.js, 1 to 0
  from the charge keys) scales the charge peak, the blade's heating, every cut's fire and the finish.
  film.html's `&hfail=` misses the hero's presses. Notes in `docs/changelog.md#v0.15.4`.
- **v0.15.5 (2026-12-05): the next key waits on deck.** The user: "the build up should show for the next
  one while the first plays so players know the timing". `qteDraw` shows the next group beside the one
  being pressed, dim, its frame already closing; every frame now closes at one rate (from `lead` before
  its moment), and the next slides into place once the one before is done. Notes in `docs/changelog.md#v0.15.5`.
- **v0.15.6 (2026-12-05): every key shows its own timing square.** The user: "both keys should show the
  square for timing but just have a different amount of time". In `qteDraw` every waiting key (in a group
  or on deck) has its own closing frame, the next due brightest; frames are drawn under the keys.
  Notes in `docs/changelog.md#v0.15.6`.
- **v0.15.7 (2026-12-05): a second's rest between sets of keys.** The user: "after a pair appears and is
  pressed, or any set, the next one should appear a second or so later so the player can prepare".
  `qteDraw` no longer shows the next set on deck; moves are timed so a set's first key is due QTE_REST
  (1 s) + lead (0.6 s) after the set before. Last Ember: the charge pair, then all five cuts as one set
  (cuts 0.7 s later, `dashAt` 2.0; the camera crosses on `dashAt`). Storm Lattice: Q A, then W S E (net
  at 3.64). Frost Lance and Stone Ward: one set of three. Notes in `docs/changelog.md#v0.15.7`.
- **v0.15.8 (2026-12-05): Storm Lattice, build then drop.** The user: "a set for the build of the lattice
  and a press to execute". Q A W S as one set 0.22 s apart (0.74 to 1.40), then E alone at 3.0, the net
  dropping at 3.46 (was 3.64). Notes in `docs/changelog.md#v0.15.8`.
- **v0.16.0 (2026-12-05): each hero's own Focus (plan 06, step 1).** The user: "i dont want the characters
  to share focus but each have their own individual playstyle" (after Expedition 33). `u.focus` on each
  hero replaces `F.focus`; `fightGain(u, n)` pays whoever earned it (the attacker's clean basic presses,
  the blocker's perfect blocks, Brace, gear). The party panel has a row of pips under each name. Next:
  Heat (step 2). Notes in `docs/changelog.md#v0.16.0`.
- **v0.16.1 (2026-12-05): the hero's Heat (plan 06, step 2).** `u.heat` up to `KITS.hero.heat` (5): +1 a
  clean cut or perfect block, -2 a blow taken; +3% damage a point (HEAT_STEP), and `spendsHeat` moves
  (Heartfire, Last Ember) take it all for +15% a point (HEAT_SPEND; 6% and 25% were too strong: the golem
  fell 28% faster). `HeroFx.drawHeat` burns it along his blade; `heatPips` in the HUD; film.html `&heat=`.
  Notes in `docs/changelog.md#v0.16.1`.
- **v0.16.2 (2026-12-05): Heat gainers and spenders; Heartfire on the blade.** The user: "some moves
  should be gainers, some should be spenders", "the fire on the sword should go away AFTER the character
  attacks" and "the ability isnt lined up with where he attacks". `heatGain` per move (Three Cuts 1,
  Quick Slash 2, Rising Ember 1, Cinder Wheel 1; spenders gain none); `HeroFx.heatOf` keeps spent Heat on
  the blade and gauge until the move's last blow lands; Heartfire's streak, flare and Heat jet follow
  `bladePath` (they were at the enemy's chest). Notes in `docs/changelog.md#v0.16.2`.
- **v0.16.3 (2026-12-05): Focus from patience, Heat from aggression.** The user had mixed the two up, and
  chose to split where they come from: Focus from the basic attack, blocks and Brace; Heat only from the
  gainer skills (Quick Slash 2, Rising Ember 1, Cinder Wheel 1). Three Cuts and blocks no longer give
  Heat. Notes in `docs/changelog.md#v0.16.3`.
- **v0.16.4 (2026-12-05): Heat is a reward, never spent.** The user: "i dont think heat needs to be spent,
  it should be a reward for strong gameplay", gained by clean presses and perfect blocks, in halves ("gain
  10 heat to get the full 5"), a hit losing 4. `KITS.hero.heat` 10, HEAT_STEP 0.02 (+20% at full),
  HEAT_HIT 4; spendsHeat, heatGain and HEAT_SPEND are gone; `heatPips` draws half embers. Notes in
  `docs/changelog.md#v0.16.4`.
- **v0.16.5 (2026-12-05): Heat embers burn fiercer as Heat builds.** The user: "as the heat builds, i want
  the animation of the heat tickers to get ever so slightly more ferociously flamey". `heatPips`: a tongue
  off each lit ember, taller and faster with Heat, swaying past half, a second tongue past three quarters,
  a glow at full. Notes in `docs/changelog.md#v0.16.5`.
- **v0.17.0 (2026-12-05): the mage's Echoes (plan 06, step 3).** Each spell has `echo` (what it leaves when
  every key is in time) and `uses` (the partner Echo it takes as it starts, a.echo; Spiral Weave takes all,
  a.echoes). Twists in fightResolve: freeze (ECHO_FREEZE), arc (ECHO_ARC), ward on heal (ECHO_WARD), ice
  ward that shatters back (ECHO_ICE, `shatter` on the land event), +1 Focus on Haste, doubled strands.
  `MageFx.drawEchoes` (gems round her crystal), `echoPips`, ECHO_TWIST in the menu; film.html `&echoes=`.
  Also in: the other session's portraits (title screen, Hearth faces, turn strip, ult cut-ins). Notes in
  `docs/changelog.md#v0.17.0`.
- **v0.17.1 (2026-12-05): balance pass (plan 06, step 4).** Bot survey (scratch script: each character's
  damage, turns, Heat, Echoes used): hero and mage each deal about half; Heat averages 1, 3-4, 5-6 of 10 at
  30/60/90%. Echoes were rare (under one twist a fight), so Wisp Bolts in time leave a water Echo, and the
  bot prefers a spell whose partner Echo she holds: now 1-1.5 twists a fight, the split still even.
  Found, not changed: party fights are much easier than solo ones at low skill. Also in: the other
  session's title screen, party art at the Gate, inn scene, and run-end poses. Notes in
  `docs/changelog.md#v0.17.1`.
- **v0.17.2 (2026-12-05): party fights harder for weaker players.** `withParty`: enemies x1.6 health (was
  1.8) and x1.9 strength (PARTY_STR, new; PARTY_SPD 1 also there). At 30% clean the party now wins 27-38 of
  40 with about half its health (was 40 of 40 with three quarters); at 90% it is unchanged, and fights are
  a little shorter. Notes in `docs/changelog.md#v0.17.2`.
- **v0.18.0 (2026-12-05): the scripted first run and events (plan 07, steps 1-2).** The user wants the
  first areas scripted ("you'll always take a certain random event (getting the mage)"). `Bank.story`
  (metMage, cleared1; old saves migrate); `STORY_STOPS` and `Run.storyMap` set Area 1's map by hand until
  it is cleared; a stop's `enc` names its fight. Events: the "?" stop (icon, legend), `EVENTS`, the event
  screen (lines, picture, choices with their effect under them). `EVENTS.shrine` meets the mage:
  `Run.join`, or `s.joinAfter`; `partyOf` follows `Bank.story.metMage`. runshot.html `&story=`,
  `&screen=event`. Notes in `docs/changelog.md#v0.18.0`.
- **v0.19.0 (2026-12-05): cutscenes (plan 08, steps 1-2).** The user: "maybe a cutscene? with a pixel
  art piece i can generate". `js/cutscene.js`: `CUTSCENES` (intro, shrine, shrineAfter), panels of the
  user's pictures (`scene.cs.NAME`) with typed lines and talk faces, Space/Escape, stand-ins until a
  picture exists. `tools/mkcutscenes.py` turns `docs/look/cutscenes/*` into `js/cutscenes-data.js`. The
  intro plays after the title the first time (`Bank.story.intro`); the shrine plays before its choice,
  shrineAfter after its fight. runshot.html `&screen=cutscene`. Notes in `docs/changelog.md#v0.19.0`.
- **v0.20.0 (2026-12-05): the master's lessons (plan 08, step 3).** The user: "Need a tutorial ... him
  learning the way of the blade. A tutorial fight explaining the hero's systems". `js/lessons.js`: `LESSONS`
  (cuts, block, counter, dodge, focus, heat, break, finish) and `makeLessons(F)`, the fight's script:
  engine.js gains `F.script` (hold between turns, whose turn it is, the enemy's move) and `u.minHp`.
  `Tutorial` (start, the slab, Space reads on, Escape skips, done). After the intro the first time
  (`Bank.story.tutorial`), then the `lessonsDone` cutscene; replayable from the Yard. check.js plays the
  lessons with the bot; runshot.html `&screen=lesson&upto=&secs=`. Notes in `docs/changelog.md#v0.20.0`.
- **v0.20.1 (2026-12-05): lessons in courses with rewards; his sword sheathed in town; the cutscene pictures.**
  The user: "maybe don't make it required, but you get rewards for doing each of the tutorials? of course the
  first one is required". `LESSON_COURSES` (basics, required after the intro; counter, focus, break, each with
  a first-time reward when every lesson in it is passed, `Bank.story['lesson.' + id]`); `makeLessons(F, course)`;
  the Yard lists them. And: "can the hero's idle/standing not have the sword just looking like a wing? it can
  honestly be sheathed while hes still or moving not in combat": tools/gcbundle.py gains `f.sheathed` (no blade
  in hand, no shoulder rest, a scabbard drawn by Gravecaller's gearSheath hooks); the street passes it. The
  user's five cutscene pictures are in (`docs/look/cutscenes/`, `js/cutscenes-data.js`). Notes in
  `docs/changelog.md#v0.20.1`.
- **v0.21.0 (2026-12-05): the wyvern is the Duskwing; enemies move with their whole bodies. Looks only.**
  The user: "continue with the wyvern dev, make it use its whole body, same with all other enemies so they
  arent flashing into attacks but actually using physical movement". Causes found frame by frame
  (`tools/strip.html` + `tools/mkstrip.py`, new): wind-ups held as one pose and strikes of two frames; the
  follow-through skipped after the freeze on contact (view.js `enemyLands`: the warp is now `soft`, made up
  over what follows); blows posed short of the hero. `js/wyvern.js` (from the duskwing3.js draft, since
  deleted): wings that fold and belly by how they move (`wyvFollow`), `fly` (wingbeats by distance
  flown, view.js `flownOf`), `trail`, a tail that stays on the floor; it replaces `ART.duskwingGC` (the
  feathered one is `ART.duskwingGC1`). Tusker: `bx` (body over planted feet), `gal` (gallop). Golem: `pitch`,
  `run` and `gait` (`golemRig`: bounds with each foot planted, `stride`, footfalls from view.js). poseAt gains
  ease `'lin'`. Every enemy move's keys are new; every `at`, weight and strength is not (check.js prints the
  same as before). The user approved the wyvern as the game's Duskwing the same day ("Yes, keep it"). Notes in `docs/changelog.md#v0.21.0`.
- **v0.21.1 (2026-12-05): the Tusker turns round to trot home. Looks only.** The user: "make the tusker turn
  around to trot home". Poses `turn` and `trotHome` (yaw 180); every Tusker move's `tail` is settle or skid,
  turn, trotHome, home, inside the same `end`. `ART.tusker.joints(p, flat)`: turned past 90 its stride runs
  the way it faces; the flat drawing flips. `js/duskwing3.js` deleted at the user's word. Notes in `docs/changelog.md#v0.21.1`.
- **v0.21.2 (2026-12-05): the golem turns round to go home too. Looks only.** The user: "Yes, the golem too".
  Poses `turn` and `runHome` (yaw 180, run 1); the tails of slam, smash and barrage are recover, turn,
  runHome, home, inside the same `end`. `golemRig`: turned past 90 its stride runs the way it faces; the flat
  drawing flips. Notes in `docs/changelog.md#v0.21.2`.
- **v0.22.0 (2026-12-05): Gravecaller's music engine, and a first song.** The user: "can i get the music
  making tool from gravecaller put into this game too?" (so section 11's "recorded sound and music" is
  started). `js/score.js` is Gravecaller's `js/core/score.js` (songs written note by note, played on
  recorded instruments in a hall); only its sample loading changed, to scripts in `music/packs/` (made by
  `tools/mkmusicpacks.py` from `music/samples/`, copied from Gravecaller with its CREDITS.txt) so it works
  from a double-click. Songs in `js/songs/`; `js/music.js` picks one per screen (only the title has one:
  "First Light", E-flat, harp, flute, strings, horns). `tools/music.html` plays every song and checks levels
  (`?check`). Settings.music, an Options row, the N key. Notes in `docs/changelog.md#v0.22.0`.
- **v0.23.0 (2026-12-05): a Final Fantasy-style score, and the name.** The user: "make it more final fantasy
  esque? study ff music ... i like the first light, that's a good way to keep the vibe", and "id like the games
  name to be put across once we come up with it maybe.. Fallember". The study and the song plan are
  `docs/plan/09-music.md`: First Light's tune is the main theme and its ember motif runs through six new songs
  (street, road, fight, boss and its phase 2, won, fallen), all wired in `Music.pick`. The name FALLEMBER
  (`GAME_NAME`, a draft) is across the title. Notes in `docs/changelog.md#v0.23.0`.
- **v0.23.1 (2026-12-05): the name in the Crowned logo.** The user, of the block-letter name: "change the font to
  be way more fitting than that please". Shown three looks (`tools/mklogo.py`, `docs/look/logo/`), they chose
  "A · Crowned": engraved gold roman capitals, a fine rule and an ember star, baked into `js/logo-data.js`.
  They also said each boss will get its own theme (plan 09, section 4). Notes in `docs/changelog.md#v0.23.1`.
- **Boss themes in waiting (2026-12-05, no build):** "start designing some new songs for the potential bosses of
  the future". Four themes, each with its own phase 2: the shell beast, the Duskwing, area 2's boss for three, and a
  rival's duel (`js/songs/boss-*.js`, plan 09 section 3b). Only on `tools/music.html` until their bosses exist.
- **v0.24.0 (2026-12-05): songs for the map's stops, and the choir in tune.** The user: "the wound opens choir
  sounds a little flat tho", then "could use a map theme too/shop theme/etc. when going through non-fights on the
  area map" and "more piano could be good for calmer themes". The choir samples were measured up to 37 cents flat
  and are retuned in `music/samples/index.json` (now within 3). The map keeps The Road Out; the shop, the rest, an
  event and an opened chest each have their own song (`js/songs/stops.js`, `Music.stop`), piano leading the calm
  ones. Notes in `docs/changelog.md#v0.24.0`.
- **v0.24.1 (2026-12-05): the campfire at a rest.** The user: "id love if we could have an animated scene where
  the current played characters in the party and resting around a campfire ... relaxed, evening ... the fire nice
  and cozy, lighting them up", then "fix hero's eyes, and make it more more more cozy, lots of detail". A rest stop
  now shows the camp behind its choices (`js/camp.js`, `Camp.draw` from `renderRun`): whoever is in the party sits
  round a skBlaze fire, lit pixel by pixel by it. The hero (Gravecaller rig, seated pose, sword set down against a
  log, short scarf ends so it doesn't stream) warms his hands; the mage (new `sit` legs in js/mage.js) reads her
  grimoire. Tent, lantern, candle, kettle, fish roasting, firewood, fireflies, twinkling stars. `tools/camp.html`
  plays and films it (`raw=1` for the sprites alone). Notes in `docs/changelog.md#v0.24.1`.
- **04's order is done** (step 6 was its last). The Archive's element pages were added in v0.25.0 (a monster's
  six elements as the party has found them, its plates, two-column moves). Open: spells'
  true names (04 section 8), events (which open the Tannery and the Yard's master), the walk home drawn,
  the street growing with people saved, gear that changes how the hero looks, the Courier, Plate on an
  enemy (approved for after the mage), the mage's gear, unlocking skills over a run or the forge.
- **The shape of the first two areas (the user, 2026-12-05), not built:** "area 1 gets us the mage, teaches
  us the mage and boss is a mix of needing mage and hero, area 2 gets us the duelist and then the boss of
  area 2 utilizes all 3 of the characters in equal ways in what they excel in". So: area 1's boss (a stand-in
  today, Golem and Tusker) is designed round the hero and the mage together; the duelist joins in area 2,
  which is a new area; area 2's boss asks for all three at what each is best at. A character is met,
  taught, then tested by the boss of the area. The archer and the healer come after, in the same way.
- **Area 1's boss (the user, 2026-12-05), not built:** "the boss will be something that plates up and gets
  armor, rendering hero useless basically". It is a shell beast (the user's pick of three bodies: a huge crab
  or tortoise thing whose shell plates slide shut). While it is armored the hero "will attack but do low
  damage, waiting for her to break through the shell". The user's open question: "should some of her moves
  have a negate/break X plate effect?" Agreed the same day ("Yes, Sunder"): the shell is a number of plates you can
  see (four proposed), each worth a flat amount of Plate; some of her spells break plates (Sunder n: Frost
  Lance 2 proposed, Wisp Bolts none, Storm Lattice open), fewer on a poor charge; the beast spends a turn
  plating up again; the fire half of the hero's blows already passes Plate.
  Its look was drawn the same day as stills for approval (`docs/look/boss1/`, code in
  `tools/shellbeast-concept.js`, not loaded by the game): four plates, one tall blade on each, sea-green
  flesh under them. Its moves were then animated for approval (the user, the same day: "carry on with the
  shell monster"; "this will be a boss so its moves must be more grand"): Shear, Tail wheel, Plate up and
  Tidebreak, filmed in `docs/look/boss1/moves/`, code in `js/shellbeast.js` (not loaded by the game).
  The user approved those four ("okay yeah that's good") and asked for a snap-snap-snap bite, a tail wheel
  the other way at a different timing, and "a special move it does at 50% hp too, like its own sort of
  ultimate": Snapjaw, Tail wheel (back) and Deepwake (plates flared open, five blows) were added and filmed,
  not yet approved. Then (same day) the bites and Shear were aimed at his chest, and two water moves added:
  Brine shot (a ball gathered in beats like Thole's orb in Gravecaller, spat in an arc) and Maelstrom (a
  shell spin that charges in place and shoots out). Round 4: the gathering rebuilt after Thole's orb (six
  beats, rolling lumps, currents turning round it), a Brine jet built beside the ball to compare, and the
  spin slowed and wrapped in swirl bands after the user's reference. Rounds 5 and 6: the ball became a clear
  bubble after the user's reference sheet, then was redrawn in the beast's own dark tones ("make sure it matches
  the art of the game and the creature casting it"); the user chose the ball over the jet ("lets try the ball for
  now").
- **v0.25.0 (2026-12-05): the Shell Beast is area 1's boss.** The user: "plan out and start building the rest of
  what we have planned and just keep going". Its data moved to `js/shellbeast-moves.js` (the checks load it);
  `js/shellbeast.js` is now loaded by the game. Engine: a kit's `plates: { n, each }` (each whole plate is `each`
  Plate), a blow's `sunder: n`, moves with `plateUp`, `opens` (plates open until its next turn), `stance` (a pose
  held between turns, lost when broken) and `fromStance`, and `perPlate` on a blow. `sbAi`: two acts, Plate up,
  Tidebreak as the stagger check over two turns (`sbTideUp`, `sbTideFall`), Deepwake once at half. View:
  `art.state` (plates shown), `art.onSunder`, the stance in `idleCtx`; plate pips and a red mark on the turn
  strip in main.js. Practice fight 4. Notes and the choices made without the user in `docs/changelog.md#v0.25.0`.
  Also in v0.25.0: first look drafts of the duelist (`docs/look/duelist/`, `tools/duelist.html`), not approved,
  nothing built on them.
- **v0.26.0 (2026-12-05): duelist, archer and healer built, with party picking, loadouts, companion gear and
  16 boons.** The user: "continue even past the boss - after you finish start developing boons, different
  skills and ultimates, the overall equipment too and any quality of life it's missing. and new characters."
  Sprites in `js/duelist.js`, `js/archer.js`, `js/healer.js` on the shared body `js/cast.js`; moves and kits in
  `js/party-moves.js`; effects in `js/partyfx.js`; loadouts in `js/arts.js`; roster, party and per-member gear
  in `js/items.js`, `js/gear.js`, `js/town.js` (Gate rows Outfitting, Party, Arts); Yard spar fights
  (`SPAR_ORDER`). None of it is approved: looks, gauges (Marks, Steady, Resonance), numbers, and the roster
  opening after area 1 as a stand-in for each area introducing its member. Notes and every choice made
  without the user in `docs/changelog.md#v0.26.0`; pictures in `docs/look/party/`. Not built: burdens, area 2,
  story scenes for the new three, alternates in Arts for mage, archer and healer.
- **v0.27.0 (2026-12-05): victory poses, the duelist's press-your-luck string, the healer's call-and-answer
  songs on sampled bells, 14 boons.** Victory motions in `js/victory.js` (`VICTORY`, `vicPose`, `vicSprite`;
  in fights by `View.poseOf`, on the Party screen in `town.js drawParty`). Duelist: `duelString` (move flags
  `luck`, `markBuild`, `unmaskAt`, blow `out`/`tight`/`outStr`), `LUCK_BANK`, `BARE_TURNS`, `kitBasic`, the
  string UI in `PartyFx.drawUI`. Healer: `m.song` (call, count-in, answers from memory; `a.call`,
  `a.answer0`), `resCost` on heals, bells in `js/chimes.js` via `Score`. Boons: FIGHT_MODS streakMul to
  heatStart in engine.js, entries in run.js. Unmasked press style, tutorial and FFX swapping still to come.
  Notes in `docs/changelog.md#v0.27.0`.
- **v0.27.1 (2026-12-05): an icon for every boon, 17 more boons, the duelist's string as a Tidus-style sweep.**
  Icons in `js/boonicons.js` (`BOON_ICONS` 15x15 letter grids like `MAP_ICONS`, `boonIcon`, `boonIconDraw`);
  boon rows and the run panel's icon grid in run.js. New FIGHT_MODS critHeal to braceNext; run mods goldMore,
  priceOff (`boonPrice`). The sweep is drawn in `PartyFx.drawUI` from the blows' landings (the needle crosses
  the middle at each). Notes in `docs/changelog.md#v0.27.1`; pictures in `docs/look/boons/`.
- **v0.27.2 (2026-12-05): the boon icons drawn like the characters, and golden Marks.** `boonIconPixels` in
  boonicons.js: letters are materials on hue-shifted 5-tone ramps (`BOON_RAMPS`, `BOON_LETTER`), light from the
  upper left on mid tones, outlines in each material's own dark, a drop shadow, centred by bounds; 23-pixel
  slabs. Duelist: `sweep` moves, `b.perfect` (middle `PERFECT_K` of the clean window) lays a golden Mark
  (`u.gold`, worth `GOLD_MARK` when reaped); a full set of Marks sets `a.unmask` (`UNMASK_TAIL` in moves.js); the
  E finish and banking are gone. Notes in `docs/changelog.md#v0.27.2`.
- **v0.28.0 (2026-12-05): the duelist builds and spends Marks.** Builders are sweeps: Passata (Mark on the last
  thrust only), Remise (2, wide core: `perfectK`), Tierce (3, `zone` per blow moves the mark on the bar). Spenders:
  Coup (`m.string`: an Auron-style key string, `a.str`, `STR_*`; short of the end it lands at `STR_FLOOR` +
  `STR_PART` x share), Rend (`rend`: `u.bleed`, ticks in `fightNextTurn`, golden Marks break plates), Expose
  (`expose`: `u.xp` crit buff for `EXPOSE_N` attacks). Unmasked: `BARE_CDMG` via `critMul`; the mask goes back on
  once no enemy has Marks (`fightMask`), `BARE_TURNS` 4 at most. `ARTS.duelist` v2, single target (Veil out).
  Q now reaches sweep moves by hand (`keyedNow`). Notes in `docs/changelog.md#v0.28.0`.
- **v0.28.1 (2026-12-05): the finishers charge up, then strike in slow motion.** Rend and Expose are key strings
  too; the string opens with the `hfCoil` stance and `View.strK` (camera in, stage dimmed); STR_T0 2 + 0.36 a key,
  at most `STR_TMAX` 5. A right key: `keyOk` sound, flash and ring on the key, a flare at the blade. The strike:
  `PartyFx.spendSet` sets `View.slowmo` with its own timings (`DUEL_SLOW`; slowmo.P generalises the counter's SLOW).
  Mask back on as a motion (`a.remask`, `REMASK_TAIL`, `u.maskAt`, `duelBare`). Move cards drop the scaling line;
  notes reworded without numbers. Notes in `docs/changelog.md#v0.28.1`.
- **v0.28.2 (2026-12-05): whole-body cuts, and the mask at home.** Passata, Remise and Tierce use four new cuts
  (`spin` pirouette, `rise` rising crescent in the air, `thrust`+`lunge` flèche, `leap` leaping cut), poses sp*/ri*/
  fl*/lp* in `duelist.js`, each with its own arc and a trace in `PartyFx.land`. The mask comes off and goes on once
  he is home: `UNMASK_TAIL`/`REMASK_TAIL` (moves.js) with mkFace/mkPull/mkSwing/mkHold, the mask drawn in his far
  hand (`o.maskHand`, `View.duelMaskHand`). Notes in `docs/changelog.md#v0.28.2`.
- **v0.29.0 (2026-12-05): the duelist as a fencer on ice, and blink flurries.** New cast channels `bk` (past the
  enemy, `View.pastOf`), `fl` (facing flipped; `sprDraw` o.flip, ghosts too) and `fby` (back foot raised). Builders:
  glissade (gl*), pirouette (spA/spB/spTk, `twirl`), sit spin (si*), ballestra (ba*), axel (ax*). Finishers: auto
  `blink` passes (fx* poses) leaving `dLine` cuts that pop on the last blow; `m.blink` blinks him home before the
  tail (actionKeys, remask time). Light dimmed in `DUEL_SLOW`. Prompts in `docs/look/duelist/reference-prompts.md`.
  Notes in `docs/changelog.md#v0.29.0`.
- **v0.29.1 (2026-12-05): the duelist matched to the user's reference sheets** (kept in
  `docs/look/duelist/ref/`). Cast channel `ffy` (front foot lifted). Effects dLine (tapered, shatters), dShards,
  dStreaks, dFrost, dSwirl, dRocks. Coup ends coupRun, coupSk (skid), coupSt, coupFlG, coupFl (across the body), the
  burst at blow field `pop`. Effects use hv.y, not the home row. Notes in `docs/changelog.md#v0.29.1`.
- **v0.29.2 (2026-12-05): the duelist more dramatic.**
  - Pirouettes speed up as he turns. The axel goes higher and turns five times in the air.
  - Every builder ends on a flourish tail (flA, flB, flC; move field `flourish` is the glint time).
  - Flurries have more passes, getting faster: Coup 7, Rend 6, Expose 6.
  - Coup's burst is bigger: a flash, wash, floor ring, `V.punch` and `ting`.
  - Flurry colour follows the golden share: `PartyFx.goldOf`/`passTones`, the gold passes first.
  - New sounds `skate` and `ting`. Film option `&gilt=1` makes every sweep golden.
  - Notes in `docs/changelog.md#v0.29.2`.
- **v0.29.3 (2026-12-05): Coup's burst waits 1.5 s longer** (pop 2.16, blink 2.66, end 3.06), a slow raise
  before the flick. The slow-motion camera can hold (`V.slowmo.hold`, `hx`), framing him and the enemy through the
  wait. Notes in `docs/changelog.md#v0.29.3`.
- **v0.29.4 (2026-12-05): Coup's wait set to 0.75 s** (the user: "try .75s"): pop 1.41, blink 1.91, end 2.31.
  Notes in `docs/changelog.md#v0.29.4`.
- **v0.30.0 (2026-12-05): Evasion, and the duelist's speciality (breaking guard).**
  - Stat `eva`: enemies only, the chance a physical blow misses (`fightEva`/`fightEvade`, evened-out luck on
    `u.evaLuck`). A clean press halves it. The duelist's cuts and blows that are mostly magic never miss.
  - Each Mark's worth takes `EVA_PIN` (20%) of it away. Expose leaves the target Exposed (`u.exposed`, 2 turns,
    no evasion).
  - Rend's golden Marks lengthen its bleed instead of breaking plates.
  - Duskwing has 15%. The event `land` carries `evaded`; view.js draws MISS and a step back. Gauges show EVA n%.
  - Notes in `docs/changelog.md#v0.30.0`.
- **v0.30.1 (2026-12-05): clean strings never miss below `EVA_HIGH` (30%); status icons; Analyze.**
  - A script can force a miss with `F.script.evade`.
  - main.js: `STATUS_ART`, `statusIcon`, `unitStatuses` (the one list for the icons, hover notes and Analyze),
    `statusRow`, and `Tips` (hover notes, built each frame from `App.mouse`).
  - The menu row Analyze (mode `analyze`, `Menu.drawAnalyze`), free.
  - Notes in `docs/changelog.md#v0.30.1`.
- **v0.30.2 (2026-12-05): the party's statuses as icons; the duelist's Marks beside his Focus.**
  - `unitStatuses` covers the party: brace, ward, bless, keen, unmasked.
  - The Marks gauge sits in the party panel.
  - Hover notes give no damage numbers.
  - The hint line moved right of the panel and wraps.
  - Notes in `docs/changelog.md#v0.30.2`.
- **v0.30.3 (2026-12-05): the glossary and short hover notes.**
  - `js/glossary.js` (`GLOSSARY`, `GLOSS`): name, icon, unit, short, full.
  - `unitStatuses` reads it. The `Glossary` screen opens with G (at `Tips.hovered`) and pauses the fight; it is also
    in Options.
  - Notes in `docs/changelog.md#v0.30.3`.
- **v0.30.4 (2026-12-05): the glossary in tabs.**
  - `GLOSS_TABS`: Effects (written so anyone could give or take them), Characters (a section each: Heat, Echoes,
    Sunder, Marks, Evasion pinned, Finishers, Unmasked, Steady, Resonance), Battle (adds Elements).
  - An entry's tab comes from the heading above it. Left/Right, Q/E or Tab switch tabs; tab labels click.
  - The Heat, Echoes, Steady and Resonance gauges have hover notes.
  - Notes in `docs/changelog.md#v0.30.4`.
- **v0.30.5 (2026-12-05): anyone can bleed.**
  - The bleed icon shows on the party. A party member's bleed doesn't count as damage dealt. The last of the party
    bleeding out loses the fight.
  - Notes in `docs/changelog.md#v0.30.5`.
- **v0.30.6 (2026-12-05): the Bleeding page says what sets a tick.** Text only. Notes in `docs/changelog.md#v0.30.6`.
- **v0.31.0 (2026-12-05): the genre's common statuses, ready for use.**
  - `FX` in engine.js: Poison, Burn, Sleep, Stun, Frozen, Blind, Silence, Confused, Weakened, Vulnerable, Doom, Regen,
    Protect, Shell, Revive. Any side can give or take them: a blow's `inflict: { id, n }` (on its target; an enemy's
    only lands on a blow taken in full) or `grant: { id, n }` (on the ally aimed at, or the party with `m.party`).
  - `fightAfflict`, `fightCleanse`, `fxMul` (in `fightDamage`), `fxStruck`, `fxTurnStart`, `fxActed`.
  - Icons in `STATUS_ART`. Hover notes give damage or healing a turn (Bleeding, Poison, Burn, Regen). Rows show "+N"
    when crowded, and Analyze goes to one line each.
  - Glossary tabs: Harmful, Helpful, Characters, Battle. Frost Lance's water Echo now says CHILLED.
  - No move or enemy uses them yet. Film options `&fx=`, `&hfx=`, `&inflict=`, `&numlog=1`.
  - Notes in `docs/changelog.md#v0.31.0`.
- **v0.31.1 (2026-12-05): plain words.** Every glossary page and hover note rewritten so a schoolchild can follow it. Notes in `docs/changelog.md#v0.31.1`.
- **v0.31.2 (2026-12-06): the hero's hits can Burn.** Kit `burns: { base, per }`: 10% + 3% per Heat point, evened out (`fxBurnRoll`, its own dice `F.fxRng`). The Heat hover note shows the chance. `check.js` loads the glossary. Notes in `docs/changelog.md#v0.31.2`.
- **10-ui-and-combat-audit.md (2026-12-06):** what JRPGs commonly have, what we match, bigger ideas, and questions for
  the user (gamepad, remapping, enemy move names, boss retry, auto-battle, KO mark).
- **v0.32.0 (2026-12-06): the small things from the audit.**
  - Burn chance times hit strength (`burnPower`, ×0.5–3).
  - Menu memory per character (`Menu.mem`). The hint line gives the reason (`Menu.whyNot`).
  - Volumes (`Settings.sfxVol`, `musicVol`), mute in background (`bgMute`), fullscreen (F), low-HP name pulse.
  - Notes in `docs/changelog.md#v0.32.0`.
- **v0.33.0 (2026-12-06): remapping, Assist timing, auto-battle.**
  - Key remapping: Options → Controls (`Controls`, `keyFrom`, `keyLabel`, `Settings.keys`).
  - Assist timing windows (`WINDOWS.assist`): a wide in-time band, with the clean band kept at Generous size.
  - Auto-battle AI (`js/auto.js`, `autoChoose`). It opens once the whole roster has joined (`autoOpen`); Tab stops it.
  - Enemy move names as they wind up, and gamepad support (`padPoll`).
  - Notes in `docs/changelog.md#v0.33.0`.
- **v0.34.0 (2026-12-06): the way into a fight.**
  - The screen it came from is cut by three ember sword strokes and falls away. The dark splits open on the stage, and the
    camera sweeps out from the foes. The HUD slides in, then the first turn (`introStart`, `introCam`, `INTRO` in main.js).
  - Motion: Reduced gets a short fade from black instead. A boss's name banner and the master's lesson text wait for the opening.
  - Notes in `docs/changelog.md#v0.34.0`.
- **v0.34.1 (2026-12-06): smoother screen changes.**
  - Every screen change closes on the old screen first (`uiWipeCover`, `WIPE_CLOSE`), then opens.
  - The master speaks 1 s after a lesson's opening (`Tutorial.speakAt`). A 0.35 s breath before the first turn. Cutscene panels cross-fade.
  - Notes in `docs/changelog.md#v0.34.1`.
- **v0.35.0 (2026-12-06): a boss's own way in.**
  - The build (blur, push-in and darkening on two heartbeats), one great slash, a reveal close on the boss as it roars, then the pull-back and banner
    (`bossIntroStart`, `BOSS_INTRO`, `BOSS_ROAR`, `bossIntroPose` in main.js). After FFX's boss blur and Expedition 33's dreamlike change.
  - Notes in `docs/changelog.md#v0.35.0`.
- **v0.36.0 (2026-12-06): fields.**
  - Ten fields designed (`docs/plan/done/11-fields.md`). The Cliff Road and the Drowned Court built (`js/fields.js`, `FIELDS`, `fieldFor`, `Stage.use`).
  - The old court is the Yard (lessons, spars, golem). The Shell Beast fights in the Drowned Court.
  - Notes in `docs/changelog.md#v0.36.0`.
- **v0.37.0 (2026-12-06): burnt edges on the cuts.**
  - Ragged shared cut edges (`cutEdge`), charred with a cooling ember rim (`burnEdge`, `emberAt`), on both fight openings.
  - Notes in `docs/changelog.md#v0.37.0`.
- **v0.38.0 (2026-12-06): party formation and the FFX swap.**
  - The triangle from the user's sketch (`PARTY_SLOTS`, `HERO_SLOT`). The rest wait on the bench (`F.bench`).
  - Menu Swap (`fightSwap`): the leaver runs off and the newcomer runs in (`View.swapRun`, `runPose`). It hands over the
    turn if the one acting leaves, and is free otherwise. Bench HP is kept on the run.
  - The camera keeps the lower ally clear of the party panel (`PANEL_R`).
  - Notes in `docs/changelog.md#v0.38.0`.
- **v0.39.0 (2026-12-06): all ten fields, and fire on the slash.**
  - `js/fields2.js`: Wayside Shrine, Mistpine Hollow, Frozen Mere, Lantern Abbey, Hollowdeep Mine, Ashfall Steppe and
    Torn Sky, with new helpers (`fieldBlend`, `fieldCrack`, `fieldBareTree`, `fieldCrystal`, `fieldIsland`) and
    `FRONT_DARK`.
  - Elites fight at the shrine (`fieldFor`). Options → Field (`App.fieldPick`) picks any field for practice.
  - The opening's strokes follow the burnt edges (`strokeEdge`) and burn as one sheet (`seamFire`, `skBlaze`), with
    spark streaks off the tip (`cutSparks`). This applies to both the fight's cuts and the boss's slash.
  - Notes in `docs/changelog.md#v0.39.0`.
- **v0.39.1 (2026-12-06): clean bars.** The bars round the picture are cleared every frame (`clearBars`). The
  opening's fire had left stale embers in them. Notes in `docs/changelog.md#v0.39.1`.
- **v0.40.0 (2026-12-06): living fields, an FFX swirl for bosses, no rogue slash.**
  - The opening wipe no longer draws a line down its seam first. Spark streaks are capped.
  - `bossIntroDraw` is now a swirl into a white flash, with no slash.
  - `js/fields-anim.js` (`FIELD_ANIM`: back, front, glow, tick, under) gives every field moving parts. The stage draws
    them (`Stage.draw`, `drawFront`).
  - `fieldFinish` and `FIELD_DETAIL` add contact shadow, foot shadows, light pools and more details to each field.
  - Notes in `docs/changelog.md#v0.40.0`.
- **v0.41.0 (2026-12-06): levels, moves you earn, ten weapons each (plan 13, sections 1–3).**
  - `js/levels.js`: experience (`LV_XP`, bench half, `lvNeed`, max 40), Fire Emblem rolls (`LV_GROWTH`, at least
    two), the bonus wheel (`LV_WHEEL`), tiers and lines (`LV_LINES`), the show (`LevelShow`, after the victory press),
    and `LEARN`, the levels that teach each skill. `Bank.lv` keeps levels; `fighterWith` adds their gains.
  - `arts.js`: `artsOf` hides unlearned moves and fills empty places with new ones (`left` keeps what was put down).
    The Gate's Arts list shows locked skills; the Gate, Party and Arts screens show level and XP.
  - `js/weapons.js`: 34 new weapons (10+ per fighter) and `WEAPON_LOOKS` for every weapon. `Looks` picks the look;
    each fighter's draw takes it (sword palette, `lookRapier`, `lookBookR`, `lookBow`, `lookLantern`). The forge
    and the Gate's pick show the weapon on its owner (`Town.drawWeaponOn`).
  - Fixes: victory poses restarting every frame in fights; the duelist's loadout reset on load.
  - Notes in `docs/changelog.md#v0.41.0`.
- **v0.42.0 (2026-12-06): weapons with their own shapes, livelier idles.**
  - `js/weapons.js`: every weapon gets a shape, not just colours. Swords: bolder outlines, plus parts drawn over the
    blade (`lookSwordX`, called through `P.swordX` from a one-line hook in `js/gc/hunter.js`, also a patch in
    `tools/gcbundle.py`). Rapiers: blade forms and new guards. Grimoires: `lookBookShut` shapes, `lookBookX` parts,
    page colours. Bows and lanterns: new parts and heads.
  - Idles: `castBump`, `castStep`, `castTipCap` (js/cast.js); new idle moments for the duelist, mage and archer.
  - `tools/strip.html`: `&party=` films fighters standing by.
  - Notes in `docs/changelog.md#v0.42.0`.
- **v0.43.0 (2026-12-06): three idle moments the user asked for.**
  - Duelist (js/duelist.js, round 19.8 s): the blade laid level over his far hand and drawn back across his body,
    guard to point (the user's correction), then he looks up and nods twice.
  - Archer (js/archer.js, 18.8 s): an arrow from the quiver (new held-arrow channels `ha`/`haA`), nocked, her
    ready stance at a half draw, held, then let down and put back.
  - Mage (js/mage.js, 16.0 s): the book slips and lands flat on the floor; hands up, a startled face (`fear`,
    head map `Sfear`, a bead of sweat); a quick crouch to grab it; a relieved hug.
  - `castKeys` (js/cast.js): eased keyframes for idle moments.
  - Notes in `docs/changelog.md#v0.43.0`.
- **v0.44.0 (2026-12-06): plan 13 step 4, the archer's Study and lore.**
  - `js/party-moves.js`: `study`, the lore moves `goreShot`, `wingbeat`, `stoneskin`, `shellWard`; `LORE` (monster ->
    the move she must see, the move she learns, her line); `KITS.archer.lore`.
  - `js/engine.js`: `cmd: 'lore'` in `F.choose`; a clean Study sets `u.studied`; `fightStart` records `F.lore` when a
    studied enemy uses its lore move with her standing; an ally move that only grants a status.
  - `js/items.js`: `Bank.lore` saved; learned on a won fight in `Bank.learn` (`F.loreNew` for the victory moment).
  - `js/main.js`: Lore row in the fight menu, LORE line under VICTORY, the Studied icon. `js/town.js`: Archive line.
    `js/auto.js`: Study and Protect scored, lore moves offered. `js/glossary.js`: Studied.
  - Also: the duelist's inspection glints (blade and eye).
  - Notes in `docs/changelog.md#v0.44.0`.
- **v0.45.0 (2026-12-06): talk at the campfire (plan 12 step 2, camp scenes and remarks for act 1).** The user,
  after the animated campfire: "keep building".
  - `js/campnight.js`: the first night, a scene on `CampScene`'s code (`Object.create`). He tastes his soup, brings
    it round the fire and pours it into her cup; she lies about it and writes "Do not let him cook." His second line
    counts his runs (`Bank.runs`).
  - `js/camptalk.js`: `CampTalk.arrive` plays a due scene at a rest (`Bank.story.campNight`, once); the REST menu's
    Talk row (`canTalk`, once a rest) plays one remark each from `CAMP_REMARKS`, picked by what the run has been
    (`context`), never repeated in a run (`s.campSaid`).
  - Hooks: `Run.enter` (rest), `RunUI.rows/key/click/draw` and the rest menu's height in `js/run.js`; `renderRun` and
    Escape in `js/main.js`; the speaker looks up in `Camp.pose`/`Camp.sprite`. `CampScene.seated(t)` added.
  - `tools/campscene.html?scene=night` plays it; `tools/mkscene.py` takes `"campscene&scene=night"`.
  - Notes in `docs/changelog.md#v0.45.0`.
- **v0.46.0 (2026-12-06): the archer's own Lore menu, and a look for each lore move.** The user: "Make sure the
  archer has a special menu for learned moves!"
  - `js/main.js`: Lore mode lists every `LORE` entry (learned, or locked "? ? ?" with how to learn it), a green edge
    (`LORE_EDGE`, through `uiCut`'s new `o.edge` in `js/ui.js`) and a side tab; the Lore row always shows for her.
  - `js/party-moves.js`: `LORE[k].name` (short monster names); the lore moves use new poses in `js/archer.js`
    (`gore*`, `wing*`, `stone*`, `sh*`) and new effects in `js/partyfx.js` (`gore`, `wing`, `stone`, `shellw`).
  - `js/cast.js`: `castKeys` (eased keyframes). `tools/film.html` films lore moves with `mmove`.
  - Notes in `docs/changelog.md#v0.46.0`.
- **v0.47.0 (2026-12-06): area 1 as three acts, with the camp between them (plan 12 step 1), and a natural walk in
  the camp scenes.** The user: "thats good just make the walk more natural - i wanna start on the plan building we
  made after".
  - `js/acts.js` (new): `ACTS` (1 the Road, 2 Mistpine Hollow, 3 Hollowdeep), `actPool`/`actField`/`actMap`/
    `actCleared`/`actStart`, stand-in meeting events `duelistMeet` and `pairMeet`. Acts 2 and 3 use stand-in fights
    and bosses until their monsters are drawn (steps 5 and 6).
  - `js/run.js`: a boss win ends the run only in act 3; before that it's "ACT n CLEARED", then a CAMP stop (Sleep
    heals all, Talk), then the next act's map. A fall restarts at the furthest act reached (`ACT_CHECKPOINT`).
  - `js/camp.js`: seats for the duelist, archer and healer. `js/items.js`: the roster opens from `met<Kind>`.
  - `js/campscene.js`: walks follow smooth curves, ease in and out, and use a posed stride (`heroStride`) with the
    pot carried in front instead of the run frames. Both films re-made.
  - Notes in `docs/changelog.md#v0.47.0`.
- **v0.49.0 (2026-12-06): the camp between acts finished, and the ember's voice (plan 12 step 3).** The user: "the
  others shouldnt even be at camp until they join · lets finish camp and go to next step planned"; restarting is by
  act (confirmed).
  - `js/acts.js`: `JOIN_ACT`/`actJoined`: until the area is cleared a run brings only those who join before its
    starting act; `duelistBack`/`pairBack` stops when they rejoin after a restart.
  - `js/camptalk.js`: `CAMP_SCENES` 1 and 2 (once each, `Bank.story.campAct<n>`); remarks for the duelist, archer
    and healer; Talk has everyone who joined speak, the hero last.
  - `js/ember.js` (new): `EMBER_LINES` by stage (wakes at 1, 3, 6, 10), `Ember.fall`/`start`/`clear`, shown over
    `scene.cs.intro-ember` darkened (`js/cutscene.js`: `p.dim`, `L.voice`).
  - `js/items.js`: story counts and lists survive a save (they used to load back as true).
  - Notes in `docs/changelog.md#v0.49.0`.
- **v0.50.0 (2026-12-06): no party picking, and the kind stranger (plan 12 step 4).** The user: "picking isnt needed
  with the swap function i think" and "if you need more art please ask so it can better fit scenes".
  - `js/items.js`: `partyOf()` is everyone who has joined (two on the stage, the rest on the bench); `js/town.js`:
    the Gate's Party row is gone.
  - `js/stranger.js` (new): `CUTSCENES.stranger` (stand-in panels `stranger-steps`, `stranger-help`,
    `stranger-gone`), `Stranger.after` after the act 1 boss, once (`Bank.story.metStranger`), a Rising Ash for the
    pouch.
  - Art asked for: `docs/look/cutscenes/prompts.txt` (three stranger pictures, `ember-carry`) and
    `docs/look/portrait-prompts.md` section 10 (his talk sheet).
  - Notes in `docs/changelog.md#v0.50.0`.
- **v0.51.0 (2026-12-06): act 2 with placeholders (plan 12 step 5).** The user: "build what can be built with
  placeholders for now", pictures later ("remind me later": `docs/look/art-wanted.md`).
  - `js/act2.js` (new): `artRecolor` (a body in new colours: swaps a kit's palette while it draws); stand-in kinds
    `rival` (hero body, gold, `fl: 1`), `stag` (white Tusker, EVA 55), `bearer` (ice golem, plate 30, EVA 25, Weak),
    `hunter` (storm Duskwing); cutscenes `duelistMeet`, `duelistJoin`, `rivalMeet`, `rivalWon`, `rivalLost`,
    `bearerAfter`; `EVENTS.rivalDuel` + `Run.duel` + `duelOver` (alone, a loss doesn't end the run); `hunterJoins`
    (once a run, act 2+, never on a first visit: `Bank.story.beenAct`).
  - Hooks in `js/run.js` (afterFight, boss win, fight, start) and `js/acts.js` (actCleared).
  - Notes in `docs/changelog.md#v0.51.0`.
- **v0.52.0 (2026-12-06): Kindle, the powered-up state (plan 15).** The user: "a powered up state could be cool! yeah
  i wanna do that, but maybe unlock it at a hard boss battle". Built now, off until `Bank.story.kindle` (area 2 act 2,
  the hunter's nest, scripted loss: plan 15 section 4, built with area 2).
  - `js/engine.js`: `KINDLE` (each fighter's effect, tones, line), `KINDLE_*`, `fightKin`, `fightKindleGain` (hurt,
    perfect guards, an ally falling); kindling at the turn start (`u.kin`, `u.kindled`, `u.kinT`; events `kinFull`,
    `kindle`, `kindleEnd`); the effects in `fightResolve` and `F.costOf`; `F.kindle` from `Bank.story.kindle`.
  - `js/view.js`: the zoom (`kinCam`), flare, glow and motes, the lit sprite. `js/main.js`: the gauge under each
    health bar, the line under KINDLED (`View.kinSay`), the menu waiting for the moment. `js/nums.js`: 'kindle'.
  - `tools/film.html`: `&kin=hero` (starts full, goes first).
  - Notes in `docs/changelog.md#v0.52.0`.
- **v0.52.1 (2026-12-06): KINDLED burns, in each fighter's own hand.** The user: "maybe change the font to kindled,
  make it more fire-y? and different for each character".
  - `js/nums.js`: `KIN_WORD` (each fighter's style, fire colours, wind, wisp, height, how it catches), `kinWordFire`
    (skBlaze with the letters as its source, behind them), the mage's bob and the duelist's slide-in.
  - `js/skillfx.js`: `skBlaze` takes `o.pal` (fire in other colours); `blazePal`.
  - `js/view.js` passes whose word it is; `js/main.js` auto-battle waits out Kindle's moment; `js/engine.js` so does
    the film bot.
  - Notes in `docs/changelog.md#v0.52.1`.
- **v0.52.2 (2026-12-06): KINDLED's letters are the fire.** The user: "make the letters themselves have the effect,
  not like words with a separate effect". `js/nums.js`: `kinWordBurn` (the letter mask as heat that crawls in each
  fighter's way, `KIN_WORD.crawl`; flames rise from it; a coal before it catches; a dark edge; the fire between
  letters kept low) replaces `kinWordFire`; the word is drawn at size 3. Notes in `docs/changelog.md#v0.52.2`.
- **v0.52.3 (2026-12-06): KINDLED written in fire, no border.** The user: "less bordered and more in line with the
  effect ... write the word with the effect". `kinWordBurn` in `js/nums.js`: no dark edge or shadow; a flickering rim
  in the fire's own red; ragged letter edges; the letters' floor heat raised. Notes in `docs/changelog.md#v0.52.3`.
- **v0.52.4 (2026-12-06): KINDLED a level further.** The user: "go a level further if possible". `kinWordBurn` in
  `js/nums.js`: a white-hot catching front (`KIN_WORD.front`), the flames flaring to twice their height as it catches
  (`boost`), a glow in its colour (drawn 'lighter'), and the word burning away from the top down at the end (`bq`) in
  place of the flicker. Notes in `docs/changelog.md#v0.52.4`.
- **v0.56.0 (2026-12-06): a light engine and all ten fields rebuilt on it, every sound remade, boss tuning, music for
  every scene.** The user: "make sure environments match those that of the pic too", "give EVERYTHING that layer of
  care for the backgrounds … can we design a light engine?", "they all feel very flat".
  - `js/fieldlight.js` (FL: per-pixel lit painting from a field's declared `lit` lights, hue-shifted ramps, shapes,
    perspective floors, shadows, rims, reflections; `flToStage` hands the lights to the fight). `js/fields-lit.js`
    (yard, cliff, tidecourt, shrine, mistpine, mere), `js/fields-lit-a.js` (abbey, mine), `js/fields-lit-b.js`
    (steppe, tornsky) override the old paintings in fields.js / fields2.js. `fieldFall` (fields2.js) for waterfalls.
    Viewer: `tools/field.html?f=<id>`. `Stage.use` now takes a field's lights after it paints.
  - Sounds: monster sounds remade, old ones in `tools/sfx-old.js`, every sound in `tools/sfx-lab.html`.
  - Earlier in the batch: grab escape, 13–15 map stops, level wheel, boss tuning, 9 songs, enemy quick/slow moves,
    the user's cutscene art. Also (another session): fight pace (Settings.pace, fightPace), hold Space 3x, timing ring
    always on, Last Ember keys later, Esc keyboard lock, mouse everywhere (UI.keyHits, hover/click on menus, wheel),
    text speed / auto text, confirm dialog, lessons retry until passed, no spoilers (itemHad/itemShown/metKind/
    practiceOK in items.js). The camp and street on the engine: js/camp-lit.js, js/street-lit.js (viewer tools/street.html). The dodge steps up or down the field (js/view.js). Notes in `docs/changelog.md#v0.56.0`.
- **v0.55.0 (2026-12-06): round 2 of the new moves, the Frozen Bearer, the Thing on the Roof, the Bell Wardens,
  monsters that learn, and smoother enemies.** The user: "continue with skills and enemies but cap to 2 agents at a
  time", "smooth out animations overall for enemies to look more natural", and the roof and tornado verdicts. v0.54.0
  (round 2 of plan 17) was numbered but had no note; this build covers both.
  - Plan 17 round 2 and 3: every move presses in its fighter's one style; archer charge-to-perfect (blow `notch`,
    overdraw = miss); Piercing Shot, Fire Lark; Phoenix Spiral's tornado drawn in two halves round the enemy.
  - `js/foes/bearer*.js` (act 2 boss; `FX.frost`, `fxTight`, `fightDark`/`fightLight` in engine.js),
    `js/foes/roof*.js` (act 3 elite; `grounded`, `aloftStag`, `spread: 'row'`, `spreadAll`, view.js `carryOf`,
    `camTall`), `js/foes/warden*.js` (act 3 elite at the Abbey; `spare`, `songUndo`), `js/foes/learn*.js`
    (`FOE_LEARN`, `def.act`, `aimBack`). run.js honours an encounter's `field`.
  - `js/moves.js` `smoothArt` / `smoothPoseAt` (enemy-only smoother), view.js eases into moves and back to the idle.
  - Details in `docs/plan/done/16-monsters.md` and plan 17. Notes in `docs/changelog.md#v0.55.0`.
- **v0.53.0 (2026-12-06): plan 16's twelve monsters and plan 17's fifteen moves.** The user: "Please continue with the
  enemy builder and character abilities". Built by helpers from `docs/plan/done/16-monsters.md` and
  `docs/plan/done/17-new-moves.md`; their reports are summed up in `16-monsters-progress.md` and plan 17's Progress.
  - `js/foes/ID-moves.js` (data) and `js/foes/ID.js` (drawing) for each monster; `js/foes/acts-foes.js` puts them in
    the acts (the `index.html` block is on again; stag.js loads before fogfang.js). `js/plus/<kind>.js` for the moves.
  - Engine hooks, each switched on by a flag: `stanceEva` (Mire Stalker), `aloft` (Lantern Moth), `shock` (Thunder
    Ram), `hotShell`/`vent` (Cinder Beetle), `rally` (Fogfang), `S.callKeys` (healer songs), `charged` (Sunbreaker),
    `goldMore` (Flèche). `js/view.js`: pose `jy` lifts the body, `bd.calm` blows go to `PartyFx.ally`.
    `js/main.js`: a move may give its own `prompt`; mirror and hold song prompts.
  - Status icons and glossary entries `inMist`, `aloft`, `hotShell`. `js/auto.js`: hot shells, hopping moves split
    across enemies, Lullaby, party-wide grants (Sanctuary), Steady building.
  - `tools/film.html`: `&mmove=` puts a move not yet in the kit into it (and Resonance enough); `&mfail=` covers
    every companion.
  - Notes in `docs/changelog.md#v0.53.0`.
- **v0.48.0 (2026-12-06): Item and Swap for everyone, and the pouch.** The user: "each char should have attack,
  skills, item, swap commands!" (Built alongside the story session's v0.49.0, which bumped the version tags.)
  - `js/moves.js`: `POUCH` (Potion, Focus Draught, Clearwater, Rising Ash), `POUCH_ORDER`, `POUCH_MAX` 5,
    `POUCH_START`, `pouchFits`; the move `useItem` (no press: an auto blow with `item: true`, delay 0.7).
  - `js/engine.js`: `cmd: 'item'` in `F.choose` (spent as chosen), `fightPouch`, `fightItem` (applied as it lands),
    `item` on the 'land' event.
  - `js/items.js`: `Bank.pouch` saved; `pouchDrops` (fight 35%, elite 1 + 35%, boss 2). `js/run.js`: drops after a
    run's fight on the run's own dice, named on the reward screen.
  - `js/main.js`: commands are Attack, Skills, (Lore), Item, Swap, the ultimate, Brace, Analyze; Swap always shown
    (greyed with no bench); the Item list with bottle icons (`bottleIcon`); aiming at the fallen for Rising Ash.
  - Poses `tossW`/`toss`/`tossF` for all five; `PartyFx.item` and the `pBottle` effect; `js/auto.js` uses items.
  - `tools/film.html`: `&item=id&by=kind` films a throw.
  - Notes in `docs/changelog.md#v0.48.0`.
- **12-story.md (2026-12-06), a draft, not built:** the story plan. The user chose: bittersweet like FFX; one rival (a
  proud show-off with an ember blade); a villain who wants the wound open; a twist at the top; the ember is a person;
  a dragon, a giant in parts, a hunter that ambushes runs, duels; the user names everyone. Draft 2 the same day: a run
  is one area in three acts, each act ends in a boss and act 3's is the story boss; the ember is the hero's older
  sibling; replay by acts that change, party talks and foes that keep score (new boss moves wait for a New Game+);
  writing rules and a voice for each character, for ages 15 to 18. Draft 3 the same day: three areas; area 1's acts
  are the Shell Beast (mage), the duelist's boss, and a story boss that needs the archer and the healer, who join
  together; the duelist rewritten as cocky but humble; lessons from the scripts of Final Fantasy X, Clair Obscur and
  Dragon Quest (tiny text boxes, one small habit each, Talk at camp). Draft 4 the same day: acts stay full size
  (the user: long areas are fine "as long as random events are fun and combat is varied and engaging"), with rules
  for events and for variety in fights; the Final Fantasy X part redone from the complete script the user gave
  (auronlu.istad.org/ffx-script, every line measured), and a proposed check that measures our own story lines. It
  holds the three areas act by act (the definite part), ideas for nine act bosses, the rival and the villain, sample
  lines, and eight open questions. Draft 5: bond talks and pair moves (dual skills) begin at area 2's first campfire,
  once the whole party is together (the user's rule; also noted in plan 13, section 3d).
- **14-writing-style.md (2026-12-06), a draft:** the guide all story text is written from (the user: "writing style
  would be nice!"). How a line is built (five to eight words, trailing off, no long dashes), words to keep out, each
  voice's length and habit, how facts, jokes and sad parts get said, each kind of text, the game's current cutscene
  lines rewritten as before and after, one whole scene (area 2's first campfire), and a seven-step check.
- **The first campfire, animated (2026-12-06), a first look, not in the game:** the user: "i think the campfire
  scenes could be animated too or have art made! can you animate that scene to see how it'd look?" Plan 14's scene
  acted out at the night camp by all five (`js/campscene.js`, played and filmed by `tools/campscene.html` and
  `tools/mkscene.py`; the film is `docs/look/campscene/first-campfire.mp4`). The hero stirs a pot, the duelist bows
  and sits, the archer squats then drops, the ladle changes hands. Lines show in the cutscene slab with talk faces.
  Notes in `docs/changelog.md#v0.41.0-campfire-scene`. Second pass, the same day (the user: "talk faces are okay,
  in fact id like you to remove the dot for a mouth for each character too" and "i wanted the animation to include
  movement too like him bringing the soup etc"): the mouth pixel is gone from the duelist's, archer's and healer's
  sprites game-wide (the hero and mage had none). The scene now walks: the healer comes in, the duelist crosses
  to the fire, the hero gets up, serves the duelist and the archer from the pot, then takes the spoon to the
  healer, who steps down to meet him.
- **16-monsters.md (2026-12-06), a draft:** the monsters for each act and area (the user: "i want more for area
  one, too! each act should have more monsters added / areas change monsters entirely"). Two new families per act
  of area 1, each with the act's trick; area 2 all new; notes on Kindle (plan 15), which no area 1 monster needs.
  First drawn: the White Stag, act 2's elite, three looks side by side (`tools/stag.html`, `tools/stag-concept.js`,
  `docs/look/foes/stag-options.png`), waiting for the user's pick. Not in the game yet.
- **Designs agreed or proposed on 2026-12-04, not built:**
  - `02-stats-gear-party-events.md` (party, story, events);
  - `03-stats-v2.md` (scale, speed classes, magic);
  - `04-crits-items-crafting-town.md` (eight stats with CRIT and CDMG, STR/MAG scalings, crits with
    evened-out luck, spells as learned sequences, five rarities, drops, crafting, the hub town).
  - `05-damage-formulas.md` (other games' damage and armor formulas, run on this game's numbers by
    `tools/formulas.js`; proposes a defence constant that grows with the area, and Plate, a flat amount
    off each physical blow). Built in v0.8.3, with the spread the user asked for; its questions on the
    name Plate, magic going through it, and Plate on hero gear are not answered.
- More ultimates for the hero are wanted (the user, 2026-12-04: "I want there to be more ultimates but
  we can design those later").
- The stage (a stone duelling court above the sea at sunset) is a stand-in, not a decision about the world.

---

## 11. Later

Not planned until asked for: story scenes and dialogue, towns, more heroes and a party larger than
three, front and back rows, status effects beyond the basics, harder versions of bosses, a gamepad,
recorded sound and music, raising or recruiting defeated enemies.

---

## 12. Risks, and the answer to each

| Risk | Answer |
|---|---|
| Pressing on every action gets tiring | Few, short fights. Basic attacks need one to three presses. Brace is a turn with no press. A generous window setting |
| Animations become tedious on the fiftieth viewing | Length limits in pillar 3. Staged scenes can be sped up. Speed is never changed during a judged swing |
| Browser input delay makes timing feel unfair | Judge by event time, the offset option, fixed-step logic, and tuning the windows with the user in milestone 1 |
| Timing skill makes levels pointless, or levels make timing pointless | The bot targets in section 9, checked for every fight |
| Enemy moves look alike from the side | Outline stills compared side by side before any move is animated in full |
| Content outruns playtesting | The checkpoints in section 10. Nothing past a checkpoint is built until the user has played |
| One weak milestone 1 sinks the whole idea | Milestone 1 is one fight on purpose. If presses don't feel good there, fix that before anything else |

---

## 13. Starting the project

Make a new empty folder, for example `C:\Users\Cedef\OneDrive\Documents\games im making\turn based rpg`,
open a new session in it, and paste this:

```text
I want to start a new game: a single-player, turn-based RPG for the browser with side-view fights,
where every attack and defence is finished with a timed button press. It uses the same detailed
16-bit pixel art and effects style as my game Gravecaller, with new, original characters.

The full plan is here:
C:\Users\Cedef\OneDrive\Documents\games im making\solo leveling type game\docs\new-game\turn-based-rpg-plan.md

1. Read that plan, then copy it into this project as docs/plan/00-README.md. From then on, this
   project's copy is the one to keep up to date.
2. Read C:\Users\Cedef\OneDrive\Documents\sprite-library\GUIDE.md before any art or animation.
3. Before building or drawing anything, ask me the first three decisions in section 2 of the plan:
   the world and mood, the first hero, and party or one hero. Don't invent these for me.
4. Then build milestone 0 and milestone 1 only, and stop at the checkpoint so I can play it.
   Get the hero's look approved by me before animating him, and show me pictures as you go.

Rules: plain script files with no libraries, like Gravecaller. Give every build a version number
and a short playtest checklist. Don't create a repository, push or publish anything unless I say so.
Don't reuse Gravecaller's characters or monsters.
```
