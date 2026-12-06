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
  round 2 go to one helper, in a pair with an enemy helper (see `docs/plan/16-monsters-progress.md`).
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
  one per fighter, working from `docs/plan/17-new-moves-brief.md`. If this stops again, look at each `js/plus/` file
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
- All fifteen are in v0.53.0 and the auto-battle knows them (docs/playtest/v0.53.0.md).
- **Still to do:**
  - fill the five files: moves, poses and effects;
  - film each move and save `docs/look/moves/<kind>-<move>.gif`;
  - teach `js/auto.js` every new move;
  - version, README entry, playtest notes.
