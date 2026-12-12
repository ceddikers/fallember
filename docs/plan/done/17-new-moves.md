# 17 · Three new moves for each fighter (2026-12-06)

You said: "I guess we can go ahead and start designing more moves! Please create 3 new moves for every character for
now and make the animations super cool and fun, and give the QTEs"

Every new move keeps its fighter's own way of pressing (the hero charges and cuts, the mage builds a spell with keys,
the duelist sweeps and strings, the archer holds and lets go, the healer answers the bell). Each move adds one new
twist to that way, so no two moves press the same. Names are stand-ins. You name things.

They're learned at levels like the moves before them (`LEARN` in `js/levels.js`). Each fighter still carries as many
skills as before, so at the Gate you choose which ones to take.

---

## The hero: fire and the sword

| Move | Cost | What it does | The press | The look |
|---|---|---|---|---|
| **Blazing Rush** | 2 | Three hits on one enemy. A clean last hit sets it burning. | Press, press, press. | He blinks through the enemy and skids, blinks back through, leaving a burning X in the air. Then he flicks the blade and the X bursts. |
| **Phoenix Spiral** | 3 | Four hits on one enemy. A clean slam pushes its next turn back. | Three presses, each coming sooner than the last, then a hold: hold while he hangs in the air, let go as he slams down. | Three rising spiral cuts carry him up inside a column of fire. At the top the fire opens like wings. Then he dives and slams down, and the fire bursts out along the floor. |
| **Sunbreaker** | 4 | Hits every enemy. | A hold, then one press: hold while the fire rises round him, let go as it flares; then press as the wall of fire reaches them. | He drives the sword into the floor and a ring of fire climbs round him. He tears the blade up and a wall of fire rolls across the floor through every enemy. The screen shakes. |

## The mage: frost, storm, water, earth, wind

Her keys build the spell, and the spell lands by itself (as before).

| Move | Cost | Element | What it does | The keys | The look |
|---|---|---|---|---|---|
| **Hailbloom** | 3 | Frost | Hits every enemy. Every key clean: they can freeze for a turn. | Q W E R, each coming a little sooner than the last, like petals opening. | An ice flower buds over each enemy and opens a ring of petals with each key. Then the flowers burst into hail. |
| **Riptide** | 2 | Water | One enemy. Pushes its next turn back. Leaves a water Echo. | A S A S, rocking back and forth between the rows like waves, then D to send it. | A wave rises behind her. She hops up and rides its top on her open book, then it crashes over the enemy. |
| **Chain Spark** | 3 | Storm | Jumps between enemies, a hit each jump. | A key comes up over each enemy the spark jumps to: press it as the spark gets there. | Lightning leaves her book and jumps from enemy to enemy, then back to the first. With one enemy, it jumps between the floor and the enemy. |

## The duelist: style on ice

| Move | Cost | What it does | The press | The look |
|---|---|---|---|---|
| **Arabesque** | 2 | Builds Marks: one for each clean Q. All clean: Haste for him. | A sweep with three crossings, where the needle slows down and then speeds up each time. | A spiral glide into an arabesque on one leg with the blade out, then a fast spin, then a leaping cut. |
| **Flèche** | 1 | One thrust from across the stage. Clean: 2 Marks and its turn pushed back. Gold: 3 Marks. | A single Q in a very narrow zone. | He crouches at home and launches, skating the whole stage in one push with ice spraying, then thrusts through it and spins to a stop. |
| **Death Spiral** | 3 | Spends every Mark, harder for each. A clean ring leaves it Vulnerable for 2 turns. | A ring of keys round the enemy. A needle sweeps the ring: press each key as the needle reaches it. | He spins in the middle, then blinks round the enemy in a circle, a cut from every key's side. He lands behind it, and every cut closes in and bursts. |

## The archer: hold and let go

| Move | Cost | What it does | The press | The look |
|---|---|---|---|---|
| **Ricochet** | 2 | The arrow bounces from enemy to enemy, a hit each bounce. | A hold, then a press as the arrow hits each next enemy. | An angled shot that bounces from enemy to enemy with a green trail. With one enemy, it bounces off the floor and back. |
| **Hawk Dive** | 2 | One enemy. Clean: its next turn pushed back. | Hold while she hangs in the air, let go at the top. | She backflips into the air, draws upside down at the top, shoots straight down, and lands in a crouch. |
| **Quickdraw** | 3 | Five arrows at one enemy. Each clean one builds Steady. | Five holds in a row, each one shorter than the last. | She nocks, draws and looses faster and faster. The last arrow is shot as she spins round. |

## The healer: the lantern and the bell

| Move | Cost | What it does | The press | The look |
|---|---|---|---|---|
| **Lullaby** | 2 | Every enemy can fall asleep. Every answer clean: all of them; otherwise the one in front. | A slow call of three low notes, answered. | She sways and swings the lantern slowly. Soft lights float out over the enemies and they sag. |
| **Sanctuary** | 3 Resonance | Regen and Protect on the whole party. | A call of four, answered backwards: the last note first. | She raises the lantern and bells of light ring out into a dome over the party. |
| **Lantern Comet** | 2 | One enemy. Light damage; clean: Blind. Builds Resonance. | A quick call of three, answered, and the last answer held: hold until the light peaks, then let go. | She swings the lantern round over her head with her whole body and hurls a comet of light. |

---

## Rules every move follows (from what you've asked before)
- Whole-body motion with big, uneven timing. No pose flashes. Cuts stay in the plane toward the enemy, and blade tips
  stay above the floor.
- Fire is one body (skBlaze), wispy at the top, never specks.
- Every press gets an answer on screen. Finishers get the zoom and a short slow-down.
- Statuses show as icons. Player text stays plain.
- The auto-battle learns every new move.

---

## Round 2: your verdict on the v0.53.0 GIFs (2026-12-06), built in v0.54.0

You said: "I want qte styles to be consistent across characters!" Then, asked what that means: "like hero is press per
slash/few slashes, mage is charge at start with timing, the duelist should be tidus style for marks, auron style for
proc moves, healer rhythm, archer charge to perfect". So the twists above are dropped: **every move presses in its
fighter's one style**, and the variety is in the rhythm, the count and the look.

| Fighter | The one style | What changes |
|---|---|---|
| Hero | a press per slash (or per few slashes) | **Phoenix Spiral** is redone: "going around quickly around and hero ends with a giant slice downwards once he makes it to the top; each slice should be a press as usual". He spirals up round the enemy inside a fire tornado, a press for each slash, and the last press is one giant downward cut from the top. **Sunbreaker** loses its hold: a press for the plant and a press as the wall goes out. Blazing Rush stays. |
| Mage | her keys first, with timing, then the spell plays by itself | **Chain Spark** keeps its animation ("sick") but its keys all come first, like her other spells. **Hailbloom** drops the "each sooner" twist. **Riptide** is redrawn so it looks great and not stiff: a real curling wave with foam and spray, and her riding it with loose, lively poses. **A new fire spell** ("I want her to know fire magic too"): fire becomes her sixth element with its own Echo. Her fire must look nothing like the hero's. |
| Duelist | Tidus style (a sweeping needle) for moves that build Marks; Auron style (a key string typed in time) for moves that spend them | **Death Spiral** stays ("cool, we can keep that one") but spends with an Auron-style string. **Arabesque** uses the plain sweep (no slowing needle). **Flèche** uses the plain sweep and is redrawn to look natural. |
| Archer | charge to perfect | **A new charge for all her shots** ("charge until a perfect point maybe? instead of just filling a gauge, cause its a bit easy"), see below. **Ricochet** is replaced ("too similar to electric chain"). **Hawk Dive** is redone so she never runs up to the enemy ("why would an archer run up to an enemy?"). |
| Healer | rhythm: the bell's call, answered | **Sanctuary** loses "answer backwards" and **Lantern Comet** loses the held last note: each is a plain call and answer with its own rhythm. All three get livelier animation ("make the animations more lively!"). |

### The archer's charge to perfect (my design)
- The draw fills a tension bar, but not at an even speed: slow at first, then faster and faster as the bow bends.
- A bright notch marks the perfect point. It sits at a different place on the bar for each shot (set by the move,
  never random), so it can't be learned by feel alone.
- Let go on the notch: clean. Close: good. Hold past it and she overdraws: the bow shakes, the bar flashes red and
  slides back, and letting go then is a miss.
- Every shot of hers works this way, the old ones too (Pinning Shot, Gale Shot, Heartseeker, Arrow Rain, her basic
  shot, Falling Star, Study, the lore shots).

### The archer's new moves (my design)
- **Piercing Shot** (replaces Ricochet): one long charge, and the arrow flies in a straight line through every
  enemy in a row, a hit on each, and pins into the ground or wall behind them. No jumping from one to the next.
- **Hawk Dive**, redone: from where she stands she springs into a backflip, hangs at the top and draws upside down,
  then shoots straight down at the enemy from high above her own place. She lands where she took off.
- **Quickdraw** stays: five charges to perfect in a row, each notch somewhere new.

### Round 2 reports
- **Duelist: done.** Arabesque and Flèche on the plain sweep, Death Spiral on Coup's string (3–8 keys by Marks).
  Flèche redrawn (load, fall into the stride, second push, glide past, edge turn, stop, blink home). Removed the
  `ease` hook (partyfx.js) and the `ring` prompt (main.js). Rough: Death Spiral's six small numbers still stack
  tall; Flèche's turn is a mirror flip; the purple afterimage hides his legs; PERFECT lingers ~0.8 s.
- **Hero: done**, tornado being redone ("please make tornado an actual tornado"). Phoenix Spiral: five cuts round
  the enemy (view.js pose `dz` draws him behind it) then the giant downward cut, a press each. Sunbreaker: plant and
  tear presses (`m.charged` kept: the plant sets the wall's strength).
- **Archer: done.** Charge to perfect for every shot: blow `notch` (0–1), the bar fills slow then fast, windows
  `TAUT_K` 0.8 of normal, overdraw past late = miss (`b.over`), "TOO LONG"/"TOO SOON". Piercing Shot replaces Ricochet
  (lv 7, all enemies, 1.4 each). Hawk Dive from her spot (`ranged`). Quickdraw last arrow 1.25. Falling Star is now two
  charges. Rough: on an overdraw the arrow still flies at the notch; film.html's own HOLD overlay is the old style.
- **Mage: done.** All keys first on every spell. Riptide redrawn (one body of water, curl, spray, foam, crash; her
  ride bobs; the book is her open grimoire). New **Fire Lark** (`fireLark`, lv 14, fire Echo, rose-gold skBlaze, Burn;
  wind Echo: two Burns). No shared edits. Rough: Riptide's splash reads like a pillar and runs 5.5 s; the lark reads
  as a comet at play size; her skirt can't stream.
- **Healer: done** (found finished in the files, 2026-12-06): Lullaby, Sanctuary and Lantern Comet are plain call and
  answer, each with its own rhythm and its own call poses (`callKeys`); films re-made (`docs/look/moves/healer-*`).
- **Hero tornado: done.** Phoenix Spiral's fire is a real funnel (narrow foot, wide top). The user: "tornado should be around enemy, not behind it": it is drawn in two halves now, its far face under the fighters and its near bands over them, so the enemy is seen inside the whirl.
- **Wave after round 2** (the user: "continue with skills and enemies but cap to 2 agents at a time"): rough spots of
  round 2 go to one helper, in a pair with an enemy helper (see `docs/plan/done/16-monsters.md`).
- **Round 3 rough spots: done.** Death Spiral's small numbers fold into one running total; Flèche turns with a real
  carve and two spins (no mirror flip), thinner afterimages, PERFECT 0.5 s, its ice now at his feet; an overdrawn
  arrow slips off the string and sticks in the floor short (basic, Piercing, Hawk Dive); film.html's HOLD overlay
  shows the tension bar; Hawk Dive's bow drawn bigger with a bright string; Riptide's crash surges across the enemy
  into sliding foam, 5.5 s -> 4.4 s (keys unchanged); Fire Lark is a bird (wings, beak, forked tail), ~40% bigger;
  the release flash (view.js) dimmer; healer effects fade before their words. Rough: Riptide not down to 4 s; the
  lark's wings fold flat mid-beat; the overdrawn arrow is small at play size.

---

## Progress (paused 2026-12-06, the user switching accounts)
Five helpers were building these in parallel (one per fighter) and were stopped part way. Nothing is finished or
filmed yet. The game still loads and `node tools/check.js` passes.

- **Where each fighter's moves go:** `js/plus/hero.js`, `mage.js`, `duelist.js`, `archer.js` and `healer.js`. Each file
  is loaded by `index.html`, every `tools/*.html` (after `levels.js`) and `tools/check.js`. All five are still empty
  stubs. Data goes first (MOVES, the ARTS push, LEARN), then poses and effects behind a page-only guard.
- **Learn levels:**
  - hero: blazingRush 10, phoenixSpiral 12, sunbreaker 15;
  - mage: hailbloom 8, riptide 10, chainSpark 12;
  - duelist: arabesque 12, fleche 14, deathSpiral 16;
  - archer: ricochet 7, hawkDive 9, quickdraw 11;
  - healer: lullaby 9, sanctuary 11, lanternComet 13.
- **Engine and UI groundwork already added, each marked "(plan 17)":**
  - `js/engine.js`:
    - songs: `S.hold` (a held last answer) and `S.mirror` (the call played backwards);
    - a per-blow target (about line 757), for Ricochet and Chain Spark;
    - Lullaby's sleep rule (about line 823);
    - a `hasteAll` blow flag (Arabesque: Haste only when every press is clean).
  - `js/main.js`: the prompt "Press each key as the needle reaches it" for a `ring` move (Death Spiral).
  - `js/partyfx.js`: sweep needle easing (Arabesque), about line 467.
  - `js/pix.js`: sprDraw `roll`, the whole sprite turned (the archer's backflip). `js/view.js`: the fighter draw call
    passes it.
  - `js/skillfx.js`: `QTE_POS[style]`, so key-layout styles can be added from outside (the mage's spells).
- **Restarted later on 2026-12-06** ("Please continue with the enemy builder and character abilities"): five helpers,
  one per fighter, working from `docs/plan/done/17-new-moves.md`. If this stops again, look at each `js/plus/` file
  and at `docs/look/moves/` for what got filmed.
- **Healer: done** (helper report; sheets and GIFs `docs/look/moves/healer-*`). Shared edits: engine.js song
  `S.callKeys` (own call poses), main.js prompts for mirror/hold songs, view.js `bd.calm` routes a blow that strikes no
  one to `PartyFx.ally`. Her file patches tool pages only (adds the ids to `KITS.healer.skills`, `chimeStart = 3` for
  Sanctuary, `FAILS.healer`): replace with generic film.html options. Auto-battle: Lullaby vs 2+ enemies, not bosses or
  sleep-immune, no area hits after; Sanctuary when several allies are under ~70% and not while Regen/Protect hold;
  Comet is single-target, builds Resonance, good on physical hitters. Rough: Lullaby's bells linger near SLEEP;
  REGEN word crosses a dome ring; a 0.1 s big glow behind her head in Comet's wind-up.
- **Archer: done** (helper report; `docs/look/moves/archer-*`). Shared edits: view.js pose channel `jy` lifts the
  body (Hawk Dive's jump); main.js lets a move give its own `prompt(a, F)` (Ricochet). film.html needs `&mmove=` to
  add a move missing from the kit, and `&mfail=` for every fighter (the healer patched these in her own file; do it
  once in film.html). Auto: Ricochet best with 2-3 enemies, fine with one; Hawk Dive on a fast enemy about to act;
  Quickdraw on bosses and lone tough ones (fills Steady). Rough: the upside-down draw is small at play size;
  Ricochet's last pose lingers ~0.5 s; Hawk Dive's run-in overlaps the golem briefly; Quickdraw's total equals
  Heartseeker's (3.4), raise the last arrow to ~1.2 if it should beat it.
- **Hero: done** (`docs/look/moves/hero-*`). Shared edit: engine.js `m.charged` (Sunbreaker's hold sets the wall's
  strength). Rough: the shared hold-release flash is very bright ~0.1 s; the sword plant sinks a few px; the wall is a
  low sheet (fliers hit at floor level); the flick reads to the side, not a downward chiburi; ragged red edge pixels.
- **Duelist: done** (`docs/look/moves/duelist-*`). Shared edit: engine.js `goldMore` (Flèche's gold press +1 Mark).
  Rough: the camel spin's raised leg reads weakly; he stands near the frame's left edge in the Death Spiral ring.
- **Mage: done** (`docs/look/moves/mage-*`, filmed with `&hud=1` so the keys show). Shared edits: engine.js blow
  `twist: { element: flags }` (Echo twists), view.js art `liftOf` (Riptide's ride). Rough: the book under her feet
  reads as a small white box; with every key missed Riptide still crashes weakly; hail chunks are small at normal zoom;
  flowers stay where fliers stood. Not filmed: Riptide's wind twist, Chain Spark's frost twist.
- All fifteen are in v0.53.0 and the auto-battle knows them (docs/changelog.md#v0.53.0).
- **Still to do:**
  - fill the five files: moves, poses and effects;
  - film each move and save `docs/look/moves/<kind>-<move>.gif`;
  - teach `js/auto.js` every new move;
  - version, README entry, playtest notes.

---

## Appendix: 17-new-moves-brief.md (folded in 2026-12-11)

## Brief for building plan 17's moves (2026-12-06)

The user asked: "I guess we can go ahead and start designing more moves! Please create 3 new moves for every character
for now and make the animations super cool and fun, and give the QTEs". The design of all fifteen is in
`docs/plan/done/17-new-moves.md`: read its table for your fighter, the rules under it, and its Progress section (learn
levels, and the engine groundwork already added, each marked "(plan 17)"). Each builder gets one fighter.

### Your file
- `js/plus/KIND.js` (hero, mage, duelist, archer, healer). It is an empty stub, already loaded by `index.html`, every
  `tools/*.html` (after `levels.js`) and `tools/check.js` (Node, no page).
- Data goes first, and may use only what Node has: `MOVES.<id> = {...}`, the push into `ARTS.KIND.skills`, the
  `LEARN.KIND.<id> = { lv }` entry. Then poses, effects and sounds behind a page-only guard (`typeof document`, or
  however the fighter's own file guards it).
- Pictures go in `docs/look/moves/`. Scratch files go in your own temp folder, never in the project.
- Don't commit. Don't use the browser pane. Don't touch another fighter's file or anything in `js/foes/`.

### Shared files
Five builders work at once, and six more are building monsters in `js/foes/`. A move may need a small hook in a
shared file (a new kind of press, a new layout of keys). Before adding one, look for what is already there: search
for "(plan 17)" in `js/engine.js`, `js/main.js`, `js/partyfx.js`, `js/pix.js`, `js/skillfx.js`, `js/view.js`. If you
truly need more:
- Use the Edit tool only, on a small exact piece of text, never a whole-file rewrite. Read the lines again just
  before you edit, because someone else may have changed the file.
- Add, don't change. The hook is switched on by a flag on your move, so every existing move plays exactly as before.
- Mark it "(plan 17, Move Name)".
- Run `node tools/check.js` straight after. It must pass.
- List every shared edit in your report (file, about which line, what it does).
- Don't edit `js/auto.js`, `js/core.js`, `index.html`, `js/levels.js`, `js/arts.js` or `tools/`. Say in your report
  what the auto-battle should know about each move (when it's worth using) and I'll teach it.
- If the page breaks from an error that isn't in your file, someone else is mid-edit: wait a minute and try again.

### Restart notes (later on 2026-12-06)
- Earlier helpers worked on these files and were stopped partway. Your file may be half-written: read it first, keep
  what's good, get it loading without errors, then carry on.
- Six other helpers are building monsters in `js/foes/` at the same time.
- The faults the user catches most: pose flashes, poke-style attacks, limbs or weapons that jump between frames,
  effects made of specks, stray trail lines, prompts or numbers that collide or cover the fighter. Look at every frame
  and fix these before reporting. Say honestly what you couldn't get right.

### Read first
1. `C:\Users\Cedef\OneDrive\Documents\sprite-library\DESIGN-PHILOSOPHY.md`, then `GUIDE.md` beside it, and the effect
   sheets in `sprite-library\vfx\` before you design effects.
2. What the user has said (memory notes in
   `C:\Users\Cedef\.claude\projects\C--Users-Cedef-OneDrive-Documents-games-im-making-hyuugame\memory\`):
   `expressive-combat-feedback.md`, `natural-swing-feedback.md`, `fire-style-feedback.md`,
   `finisher-cinematic-feedback.md`, `distinct-qte-per-character.md`, `plain-words-feedback.md`,
   `status-icons-not-text.md`, `early-ults-modest.md`, and your fighter's own:
   - hero: `hero-look-dorky-feedback.md`;
   - mage: `mage-look-feedback.md`, `caster-press-feedback.md`;
   - duelist: `duelist-style-2026-12-05.md`, `duelist-breaks-guard.md`, `build-v0270.md`;
   - archer and healer: `party-verdict-2026-12-05.md`.
3. The code to copy from. Find your fighter's newest moves and follow one all the way through: its data, its poses,
   its effects, its sounds, its press prompt.
   - Move data: the header of `js/moves.js` explains a move (lead, blows, keys, tail, end, reach, delay, input).
     The hero's and mage's moves are in `js/moves.js`, the hero's arts in `js/arts.js`, the others in
     `js/party-moves.js` (duelist `waltz`, archer `arrowRain`, healer `dazzle`).
   - Poses and bodies: `js/hero-gc.js`, `js/mage.js`, `js/duelist.js`, `js/archer.js`, `js/healer.js`.
   - Effects: `js/skillfx.js` (the hero's; `skBlaze` is the fire), `js/magefx.js` (the mage's spells and key
     layouts), `js/partyfx.js` (the duelist's sweeps and strings, the archer's holds, the healer's songs), `js/fx.js`.
     Effects are functions of age and hash noise, never Math.random.
   - The presses: `js/engine.js` (inputs, grades, songs, `S.hold`, `S.mirror`, the per-blow target, `hasteAll`).
   - Statuses: `FX` in `js/engine.js`, given with `inflict` and `grant`. They show as icons.

### What each move needs
- **Its data**: Focus cost, numbers in line with the fighter's moves at that level (a little stronger than the last
  move they learn, never the strongest thing in the game), a short plain `name`, and a plain one-line description
  with no formulas, written for a middle schooler.
- **The press from the plan's table.** It keeps the fighter's own way of pressing and adds the one twist the table
  names. Every press gets an answer on screen. The prompt line says what to do in a few plain words.
- **The look from the plan's table**, built as whole-body motion: new poses, big uneven timing, follow-through, no
  pose flashes, nothing that pokes. Sword cuts stay in the plane toward the enemy, blade tips stay above the floor.
  Fire is one body, wispy at the top. The party is one height, and enemies stand at about x 452.
- **Finishers and the biggest hit** get the zoom and a short slow-down, as the fighter's other big moves do.
- **Sounds**: `js/sfx.js`'s where they fit, your own added from your file.
- **The edge cases the table names**: one enemy only (Ricochet, Chain Spark), no Marks (Death Spiral), a missed press
  on every step.

### Checking (do all of this before you report)
- `node tools/check.js`: it passes, with no `MOVE` lines for your moves.
- Film each move as a contact sheet and look at every frame with your Read tool (crop and zoom with Pillow; the
  stage is 1280x720 and the world is drawn at twice its size):
  - the hero: `python tools/mkgif.py OUT.png "fight=golem&move=MOVEID&keys=1&from=0&to=4&every=0.05&crop=240,250,820,410" 0.5 10`
  - the others: `...&with=KIND&mfirst=1&mmove=MOVEID&keys=1...` (`tools/film.html`'s comments list every option:
    `&marks=3`, `&echoes=`, `&mfail=all` for missed presses, `&hfail=`, `&fight=` for other fights).
  - moves that hit every enemy or jump between them: also film a fight with two or three enemies (see `FIGHTS` in
    `js/moves.js` and `js/party-moves.js`), and with one.
  - film it once with every press missed.
- Fix what's wrong: pose flashes, limbs that jump, effects that look like specks, a prompt that covers the fighter,
  text that collides, a blade through the floor.
- Save one contact sheet per move as `docs/look/moves/KIND-MOVEID.png` and one GIF as
  `docs/look/moves/KIND-MOVEID.gif` (the same query, a `.gif` name, scale 0.6, `&every=0.033`, `&keys=1`).
- If mkgif says "no frames", run it again; if it shows an error, read which file it names. Film one at a time.

### Report
Keep it short: a table of your three moves (name, cost, what it does, the press, how the numbers compare with the
fighter's others), every shared-file edit, what the auto-battle should know, the pictures you saved, and anything
you couldn't get right.
