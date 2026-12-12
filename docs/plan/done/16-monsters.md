# 16 · Monsters for each act and area (2026-12-06)

You said: "you can start designing monsters tho! and i want more for area one, too! each act should have more
monsters added / areas change monsters entirely / careful about the fact we are adding a new mechanic from a boss
fight to give the 'limit break effect'".

The rules this follows:
- **Each act adds monsters.** Act 2 keeps some of act 1's monsters and adds its own family. Act 3 does the same.
- **Each area is all new.** Nothing from area 1 walks on the steppe. The hunter is the one exception, because she
  follows the hero from area to area (plan 12).
- **Each act's family has a trick** that the new member answers (plan 12): plates in act 1, mist and dodging in act 2,
  out of reach and harms in act 3.
- **Old monsters learn.** A Tusker met in act 3 has a move it didn't have in act 1 (plan 12).
- **Every monster is drawn by me and shown to you before it goes in,** one at a time, each with its own skeleton,
  its own arrival, idle quirk and death (the sprite guide).

Names are stand-ins. You name things.

---

## 1. Area 1 · the climb

| Act | Already built | New monsters | Elite | Boss |
|---|---|---|---|---|
| 1 · plates | Duskwing, Tusker | **Shellback**, **Rockjaw** | Golem | Shell Beast (built) |
| 2 · mist and dodging | Duskwing, Tusker, Shellback | **Fogfang** (packs), **Mire Stalker** | **White Stag** (drawing now) | Frozen Bearer |
| 3 · out of reach and harms | Tusker, Rockjaw, Fogfang | **Lantern Moth**, **Mine Crawler** | Thing on the Roof; Bell Wardens | The villain, fight 1 |

### Act 1 · plates (the mage joins)
- **Shellback.** A young one of the Shell Beast's kind, the size of a dog. It scuttles in and tucks into its plates,
  so the hero's cuts glance off until the mage cracks them. It teaches the boss's rule early, in a small fight.
- **Rockjaw.** A lizard-mole with a stone-plated head. It burrows: on its turn it goes under, and comes up under
  someone. The player watches the floor crack and guards in time. Plated head; soft back.

### Act 2 · mist and dodging (the duelist joins)
- **Fogfang.** Grey wolves that come in threes and fade into the mist. High Evasion; the duelist's Marks pin them.
  One howls and the others go first.
- **Mire Stalker.** A tall heron-like thing in the reeds of the Frozen Mere. Long legs, a spear of a beak. It steps
  back out of the line after each strike (Evasion up), then lunges from far away.
- **White Stag (elite).** A huge stag in the mist. Every cut meets mist until the Marks wear its Evasion down
  (plan 12). Drawn now: `tools/stag.html`, three looks in `docs/look/foes/stag-options.png`.

### Act 3 · out of reach and harms (the archer and the healer join)
- **Lantern Moth.** A big moth that hangs high over the field, out of sword reach. Its wing dust puts people to sleep.
  Arrows bring it down; the healer's songs wake people.
- **Mine Crawler.** A centipede down in Hollowdeep Mine. It comes along the ceiling, drops, bites with poison and
  climbs back up.
- **The Thing on the Roof** and **the Bell Wardens** stay as plan 12 has them.

---

## 2. Area 2 · the Ashfall Steppe (all new)

The steppe is burnt grass, ash in the air and storms. Its monsters live on embers and lightning.

| Act | New monsters | Boss |
|---|---|---|
| 1 | **Ash Jackals** (a pack that hides in the ash clouds), **Cinder Beetle** (a heavy beetle with a burning shell; hit it and you get burnt) | The rival, duel 2 |
| 2 | **Storm Kites** (rays that ride the wind and drop lightning), **Thunder Ram** (charges; its horns hold a charge that goes off on a guard that's late) | The hunter's nest |
| 3 | **Ember-fed whelps** (young dragons, the dragon's brood) | The dragon |

**Kindle and the steppe's monsters.** Kindle (plan 15, from the other session) unlocks at the hunter's nest, area 2
act 2. So:
- **Nothing in area 1, or in area 2 act 1, needs Kindle.** It doesn't exist yet for the player.
- **The nest's first stage is a scripted loss** (plan 15). Its monster is the hunter; this plan adds no monster to it.
- **From area 2 act 3 on, monsters may assume Kindle exists.** The whelps and the dragon can hit hard enough that a
  Kindle comeback is part of the fight.
- **Later, the villain could put out the hero's Kindle,** since the embers are what the story is about (an idea, for
  area 3).

---

## 3. The order I'll draw them in

1. **White Stag** (now): three looks side by side; you pick one.
2. Then one at a time, each with options: Shellback, Rockjaw, Fogfang, Mire Stalker, Lantern Moth, Mine Crawler.
3. Then the frozen bearer and the area 2 monsters.

If you have pictures or ideas for any of them, send them and I'll draw from those.

---

## Appendix: 16-monsters-brief.md (folded in 2026-12-11)

## Brief for building plan 16's monsters (2026-12-06)

The user asked: "please create the new models for all of those and create various attacks with nice visual effects
that suit them and give them various timings and amount of hits". "Those" are the monsters in
`docs/plan/done/16-monsters.md`. This brief is shared by everyone building them. Each builder gets two monsters.

### Your files, and only these
For each monster `ID`:
- `js/foes/ID-moves.js`: data only, with no drawing. It holds `MOVES` entries, `KITS.ID`, `FIGHTS.ID` (a test
  fight: the hero at x 232 and the monster at about x 452, y `FIGHT_Y`) and `NUM_STYLE` is NOT here (see below).
  `tools/check.js` loads this file in Node, so it may use only what core.js, engine.js and moves.js define.
- `js/foes/ID.js`: everything drawn. Its sculpt kit, skeleton, `ART.ID`, `actFx`, its effects (`FX_KINDS.<prefix>…`),
  its sounds (`SOUNDS.<prefix>…`, the same form as js/sfx.js) and its number style (`NUM_STYLE.ID`, as in js/nums.js).
- Pictures go in `docs/look/foes/` (see "Checking"). Scratch files go in your own temp folder.

Both stub files exist already and are loaded by index.html, tools/film.html and tools/foe.html. Don't edit any other
file: no engine, no acts, no index, no shared tools. If you think a shared file needs a change, say so in your report.
Don't commit. Don't use the browser pane. Use the headless tools below.

Prefix every move id, effect name and sound name with your monster's two letters, so nothing collides:
shellback `sh`, rockjaw `rj`, stag `sg`, fogfang `ff`, stalker `ms`, moth `lm`, crawler `mc`, jackal `aj`, beetle `cb`,
kite `kt`, ram `tr`, whelp `ew`.

### Restart notes (later on 2026-12-06)
- Earlier helpers worked on these files and were stopped partway, twice. Your files may be half-written or mid-rewrite:
  read them all first, keep what's good, get them loading without errors, then carry on. Pictures already in
  `docs/look/foes/` may be stale: film again from the code as it is.
- Five other helpers are building party moves in `js/plus/` at the same time and may make small edits to shared
  engine files. If a film comes back with an error naming a file that isn't yours, wait a minute and run it again.
  Film one at a time; "no frames" just means run it again.
- One exception to "edit no shared file": if a monster's trick truly needs an engine hook that doesn't exist (search
  `js/engine.js` and `js/act2.js` first: plate, eva, inflict, grant, push and haste exist), add one small hook with the
  Edit tool. Additive, switched on by a flag in your kit or move so everything else plays as before, marked
  "(plan 16, Monster Name)", and `node tools/check.js` must pass straight after. List it in your report. Never rewrite
  a shared file whole; never touch `index.html`, `js/core.js`, `js/auto.js`, `tools/` or `js/foes/acts-foes.js`.
- The faults the user catches most: pose flashes, poke-style attacks, parts that jump between frames, blows that don't
  land with the body, stray trail lines, effects made of specks. Look at every frame and fix these before reporting.
- In your report also say whether each monster loads cleanly in `tools/foe.html` and `tools/film.html`, and list the
  exact picture files you saved.

### Read first
1. `C:\Users\Cedef\OneDrive\Documents\sprite-library\DESIGN-PHILOSOPHY.md`, then `GUIDE.md` in the same folder,
   and the effect sheets in `sprite-library\vfx\` before you design effects.
2. What the user has said about monsters (memory notes in
   `C:\Users\Cedef\.claude\projects\C--Users-Cedef-OneDrive-Documents-games-im-making-hyuugame\memory\`):
   `monster-reference-style.md`, `physical-enemy-motion.md`, `wyvern-approved-2026-12-05.md`, `boss-moves-grand.md`,
   `expressive-combat-feedback.md`, `fire-style-feedback.md`, `party-same-height.md`, `plain-words-feedback.md`,
   `status-icons-not-text.md`.
3. The code to copy from:
   - `tools/stag-concept.js`: the newest sculpt, a whole monster in one short file (kit, skeleton, coat strokes).
   - `js/monsters-gc.js`: `scStart`, `scPoint`, `scHead`, `scM`, and the Tusker's sculpt. `js/gc/hunter.js`
     around line 3020 to 3190 for the sculptor's tools (`M.mass`, `ball`, `horn`, `hair`, `eye`, `dot`, `glow`,
     `poly`, `flush`). Textures: 0 smooth, 1 fur, 2 stone, 3 scales, 4 cloth, 5 wet, 6 worn metal, 9 glow.
   - `js/tusker.js`: a skeleton, poses, `idle(p, t, id, c)`, `hurt`, the fields `ART.*` needs (rest, facing,
     poses, hitY, hitX, front, face, stepSfx, shoulder).
   - `js/wyvern.js`: the approved monster. Its motion is the standard: whole-body moves, follow-through, no held
     wind-ups, strikes that carry on.
   - `js/moves.js`: the header explains a move (lead, blows, keys, tail, end, reach, delay, body, slash, wind).
     The Tusker's and Duskwing's moves are good examples. The rule: a blow's first key may not begin until 0.16 s
     after the previous landing.
   - `js/shellbeast.js` from line 1040: `actFx` (effects timed to a move with `due`), its `FX_KINDS`, `V.lights`,
     `V.shake`. `js/skillfx.js` and `js/fx.js` for the effect helpers (`Fx.kind`, `Fx.dust`, `Fx.sparks`, `Fx.ring`,
     `skBlaze` for fire, `skNeedle`, `skLine`). Effects are functions of age and hash noise, never Math.random.
   - `js/act2.js`: kits with `eva`, `plate`, `weak`, `resist`, blows with `inflict`, and `aiMix`. The statuses are
     `FX` in `js/engine.js` (poison, burn, sleep, stun, frozen, blind, silence, confused, weak, vuln, doom...).

### What each monster needs
- **Its own skeleton for its anatomy**, sculpted with the GC sculptor like the stag. Dense directional strokes,
  a broken outline, dark bodies with one accent colour (the memory notes). Bigger than the hero, one clear feature.
  Drawn facing left, at the hero's scale (see the stag and Tusker). Realistic animals don't squash and stretch.
- **One look.** Make it good rather than giving options.
- **Poses**, an **idle with a quirk of its own**, a **hurt** reaction (`hurt`) and a **down** pose when beaten.
  Look at how the Tusker and wyvern do theirs, and follow the same fields.
- **Three or four moves**, all different from each other:
  - various timings: quick ones, slow heavy ones, uneven rhythms that keep the player guessing (a pause, then two
    fast; a long build then one blow);
  - various numbers of hits: from one heavy blow up to strings of four to six light ones;
  - at least one move that fits the family's trick (below), and one signature move that is a little set piece;
  - enemy blows use `input: 'guard'`; `body: true` for a blow struck with the whole body;
  - give status effects through `inflict` where they suit (sleep dust, poison bite, burn), not on every move;
  - each move has a short plain `name` (shown in the fight): "Antler Rush", not "Cervine Assault".
- **Whole-body motion** (the user's rule): the whole body throws each blow; wind-ups show the exact shape that will
  hit; no pose flashes; no stray trail lines; blows land with the body. Party members are all one height: aim
  blows about 20 px up the target.
- **Effects that suit it**, drawn in `actFx` and your own `FX_KINDS`: dust and cracks for heavy feet, mist for the
  mist family, dust clouds, sparks, poison drips, fire as one coherent body (never specks or pips: the fire note),
  lightning that branches. Light (`V.lights`) and shake (`V.shake`) for the big ones.
- **Sounds**: use js/sfx.js's sounds where they fit, and add your own to `SOUNDS` in `ID.js` for its voice.
- **A number style**: `NUM_STYLE.ID` in its colours.
- **Its kit** (`KITS.ID`): `name`, `art`, `hp`, `stats` { str, def, res, spd, eva?, plate? }, `stagger`, `weak`,
  `resist`, `moves`, `ai: (F, u) => aiMix(F, u, [...])`. Area 1 numbers sit near the Tusker (hp 1200, str 32) and
  Duskwing (hp 580, str 28); elites near 2600. Area 2 monsters are about 1.4 times area 1's. The family trick shows
  in the numbers (plate for plated ones, eva for misty ones).
- No area 1 monster may need Kindle (plan 15). Area 2 act 3's whelp may hit hard enough that Kindle helps.

### Checking (do all of this before you report)
- `node tools/check.js 4`: no `MOVE` lines for your moves.
- A still beside the hero: `python tools/mkgif.py docs/look/foes/ID.png "page=foe&kinds=ID" 1 1`
  (`&pose=NAME` for a pose; `&kinds=ID,ID` for two). Look at it with your Read tool, cropped and zoomed with
  Pillow: the stage is 1280x720 and the world is drawn at twice its size.
- Every move filmed as a contact sheet, frame by frame:
  `python tools/mkgif.py OUT.png "fight=ID&emove=MOVEID&wait=1&from=0&to=3.5&every=0.05&crop=300,250,760,400" 0.5 10`.
  Look at every frame. Fix pose flashes, parts that jump, blows that don't land with the body, effects that look
  like specks. Then film your signature move as a GIF: `docs/look/foes/ID-MOVEID.gif` (same query, a `.gif` name,
  scale 0.6, `&every=0.033`).
- If mkgif says "no frames", run it again; if it shows an error, it's from your file.
- Save one contact sheet per move as `docs/look/foes/ID-MOVEID.png`, and delete scratch pictures.

### Report
Keep it short: each monster's design in two lines, a table of its moves (name, hits, rough timing, effects,
status), stats, the pictures you saved, and anything you couldn't get right.

---

## Appendix: 16-monsters-progress.md (folded in 2026-12-11)

## Plan 16 monsters: where the build stands (paused 2026-12-06)

The user asked: "please create the new models for all of those and create various attacks with nice visual effects
that suit them and give them various timings and amount of hits". Then: "pause the helpers and keep their progress
noted as i'll switch accounts".

Six helpers built two monsters each, following `docs/plan/done/16-monsters.md`. All six were stopped partway.
Nothing they made has been checked by me yet.

### Restarted 2026-12-06 (later the same day)
The user: "Please continue with the enemy builder and character abilities". Six helpers were started again, in the
same pairs, each finishing the older monster of its pair and building the new one: Shellback + Rockjaw, White Stag +
Fogfang, Mire Stalker + Lantern Moth, Mine Crawler + Cinder Beetle, Ash Jackal + Thunder Ram, Storm Kite + Ember Whelp.
They may add a small flagged engine hook marked "(plan 16, Name)" where a trick needs one. The table below is the
state they started from, not where they are now. If this stops again, look at each file and at `docs/look/foes/`
for what got filmed.

#### Reports back
- **Ash Jackal + Thunder Ram: done** (helper report). Sheets in `docs/look/foes/jackal-*`, `ram-*`. Engine hook:
  `shock: true` on a blow lets its `inflict` land on a good (not perfect) block, "(plan 16, Thunder Ram)". To do in
  the finishing pass: teach auto.js / glossary that the ram's Thunder Charge wants a perfect block; Yip's self-Haste
  is laid by the jackal's `ai` (a `selfHaste` move field would be cleaner). Known rough: the jackal's half-dissolve
  dither, its thin end-on turning frame.
- **Mire Stalker + Lantern Moth: done** (helper report). Sheets `stalker-*`, `moth-*`. Engine hooks: `fightStanceEva`
  (kit `stanceEva: { pose: n }`, the stalker's +25 in its mist) and `fightAloft` (kit `aloft: k`, non-arrow physical
  blows do k of their damage until it's broken), both "(plan 16, ...)". To do: status icons + glossary for "in mist"
  and "out of reach"; a broken moth only sags, it should drop. My look: the stalker is a thin dark stick figure from
  afar (small body, pencil legs), the moth reads well.
- **White Stag + Fogfang: done** (helper report). Sheets `stag-sg*`, `fogfang-*`. Engine hook: blow `rally: k` brings
  every other enemy's next turn sooner, "(plan 16, Fogfang)" near pushAll. fogfang.js uses stag.js helpers, so stag.js
  must load first (it does in index.html). Fixed: the stag's mist never drew before (`floor` clash in Fx.kind). Rough:
  Mist Walk's mist hides the hero ~1 s around the crash (thin it); antlers linger as the body dissolves; the Lunge's
  flat forelegs read as a spring.
- **Shellback + Rockjaw: done** (helper report). Sheets `shellback-*`, `rockjaw-*`. No engine hooks. Shellback: 3
  plates, Shell Up regrows them. Rockjaw: head Plate 26, burrows with a 0.72 s floor-crack warning. Rough: Rockjaw's
  burst reads as its head driving up (no open jaws); both spin home in 0.24 s with an odd end-on middle frame; the
  Rockjaw's spike collar hides behind its fur.
- **Storm Kite + Ember Whelp: done** (helper report). Sheets `kite-*`, `whelp-*`. No hooks. Rough: the kite's belly is
  flat grey on a roll, its fin ripple subtle at game size; the whelp's seams can look patterned at full heat, its head
  reads by shape not tone, and in Ember Fall it hangs a bit behind him and floats ~0.4 s with wings folded.

### After v0.53.0: the next waves (2026-12-06)
The user: "continue with skills and enemies but cap to 2 agents at a time". Never more than two helpers at once.
- Wave 1: the Frozen Bearer as a real boss (`js/foes/bearer*.js`, replacing act2.js's stand-in) + the monsters'
  rough spots from docs/changelog.md#v0.53.0.
- Wave 2: round 2 move rough spots (plan 17) + the Thing on the Roof (area 1 act 3 elite).
- Wave 3: old monsters learn (a new move when met in a later act) + the Bell Wardens.
If this stops, look at each helper's files and `docs/look/foes/`.
- **Wave 1 rough spots: done.** Shellback/Rockjaw turn in two stages with stepping (new `pad` rig channel), jackal
  turns through three-quarter views; jackal fades evenly into ash (no checker); a broken moth falls, lies, and flaps
  back up; the whelp hovers over its target and dives at once; the stalker has a fuller body; Rockjaw's burst opens
  its jaws; Mist Walk's mist thinner round the crash; stag antlers dissolve with the head; kite belly streaked. Shared:
  `js/auto.js` braces for `shock` blows, `js/glossary.js` new "Shock" entry. Left: stag Lunge forelegs, whelp seams,
  Thunder Charge has no hover text of its own.
- Wave 2 started early: move rough spots (plan 17) began while the bearer helper still works.
- **Frozen Bearer: done** (`js/foes/bearer*.js`, prefix `fb`), the act-2 boss; act2.js's stand-in stays as fallback.
  Ice-crusted knight, dark two-handed sword. Frost status (attack windows 0.7x for 2 actions, icon); three plates
  (Refreeze regrows them once); Eva 35; a dark blade holds it above 30% HP until, at 50% or less, a hero fire attack
  in time lights it (plates melt, "THE BLADE CATCHES FIRE", Ember Fall every 4th turn). Moves: Three Cuts (slow, and
  a full-speed twin below 60%), Ice Cleave, Rising Cut, Shoulder Charge, Cold Ember, Ember Fall, Refreeze. HP 9000.
  Auto-battle 60%: 12/12 wins, ~240 s. Shared hooks "(plan 16, Frozen Bearer)" in engine.js (FX.frost, fxTight,
  fightDark/fightLight), auto.js, main.js icons, glossary, act2.js names, script tags. Rough: the lit burst was
  never filmed; arms 5-8 px short in low poses; blade fire licks over the chest; tiny eyes; Ember Fall's leap is low.
- **Thing on the Roof: done** (`js/foes/roof*.js`, prefix `rf`), act 3's elite (replaced the two-Golems stand-in).
  Hangs upside down from the mine roof, six violet lamp eyes; out of reach (swords 35% damage and stagger); arrows
  break it, it crashes and fights on the floor for 2 turns, then Climb Back. Moves: Hanging Rake (3), Venom Rain (4,
  Poison), Roof Fall (signature body slam), Thrash (4, floor), Climb Back. HP 2800. Bot 16/16 at 60%. Shared:
  engine.js `grounded`, `aloftStag`; main.js icon; view.js `camTall`; glossary; auto.js; acts-foes.js; film.html
  `&estag`. Rough: hanging form a thin dark column; Roof Fall not grand; Venom Rain poisons one hero only.
- **Bell Wardens: done** (`js/foes/warden*.js`, prefix `bw`), act 3's second elite next to the roof, at the Abbey
  (run.js now honours an encounter's `field`). Tall Warden (old, bearded, bronze bell on a chain): Great Toll (Slow),
  Swing Back (2), Low Hum (party, Sleep). Quick Warden (the healer's size, hood, two hand bells): Bell Patter (5,
  Confuse), Hush (Silence), Sour Peal (party, Weak). Pair move Full Peal (Vulnerable). Their harms never land on the
  healer (`spare: 'healer'`), and any healer song lifts every warden harm off the party ("UNDONE"; `songUndo`).
  Bots at 40%: 34/36 with the healer, 22/36 without. Shared: engine.js (two hooks), auto.js (songs valued against
  their harms), glossary "Bell harms", acts-foes.js, script tags. Rough: his hair reads like a hood; sound waves look
  like lines; no fight-start lines (no hook outside Kindle).
- **Queued: Thing on the Roof redo.** The user: "thing on the roof needs more attacks and needs to move more naturally
  and not at the weird pace it does, model could look a bit better". The smoothing helper skips the roof; a roof
  helper redoes it (more moves, natural pacing on the smoother, a fuller hanging body): **done.** Heavier body, ribs,
  spines, skull with jaw, six eyes, rim light; pendulum idle (2.9 s); return steps fixed (legs ran backward); new
  Snatch (view.js `carryOf`), Long Sweep (`spread: 'row'`), Shriek (Silence), Frenzy (6 hits); Venom Rain spreads
  (`spreadAll`); grander Roof Fall. HP 3000. Bot 16/16 at 60%. All in v0.55.0 (docs/changelog.md#v0.55.0).
- **Old monsters learn: done** (`js/foes/learn-moves.js` data, `js/foes/learn.js` drawing; `FOE_LEARN`, `learnPick`;
  engine.js gives `u.learn` when `def.act > 1`, run.js passes `s.act`; new move flag `aimBack` hits the furthest-back
  hero). Tusker: Feint (act 2, fake drive then real hook + chop), Trample (act 3, 4 light hoof hits on the back row);
  Duskwing: Mist Dive (act 2, 4 hits, from the mist and from behind); Shellback: Bounce (act 2); Rockjaw: Deep Burrow
  (act 3, back row); Fogfang: Sleep Howl (act 3, Sleep). +2 STR per learned act. Bots: act 1 36/36, act 2 40/40, act 3
  34/36 at 60% (35/36 without learning). Rough: Mist Dive's "from behind" reads as over him; Feint's fake reads as a
  head bob; Trample hides the archer; Bounce is a modest hop.
- **Smoothing: done.** `smoothArt(ART.x, { lag, hold, damp })` (js/moves.js) flags an art's poses; `poseAt` then uses
  `smoothPoseAt`: speed carried through keys on a curve that never overshoots (keys still exact, landings exact),
  holds that creep on a little, `lag` channels trailing on a time-only spring (`lagOff` per move). view.js `poseOf`:
  a move eases in from the last drawn pose over 0.22 s, and the idle fades back over 0.5 s. On every enemy art; the
  party is untouched. The effect is real but small (most keys already sat at turning points); next step if still
  stiff: bigger lag/hold amounts, or re-timing moves one by one. Hurt reactions are not smoothed yet. Before/after
  GIFs: `docs/look/foes/smooth-tusker-before-after.gif`, `smooth-ram-before-after.gif`.
- **Queued, ahead of the Bell Wardens:** the user: "smooth out animations overall for enemies to look more natural".
  Why they look stiff: `poseAt` (js/moves.js) eases each key from a dead stop to a dead stop, so every channel halts at
  every key and freezes during holds. Plan: an enemy-only smoother (velocity carried through keys with clamped
  Hermite tangents, small per-part lag for follow-through, a living settle in holds), landing poses still exact at
  their times; then a per-monster pass. First helper: the shared smoother + monsters the learn helper isn't touching;
  second: Tusker, Duskwing, Shellback, Rockjaw, Fogfang after the learn helper is done.

### Safe state
- **The game page doesn't load any of it.** The `js/foes/` script tags in `index.html` are inside a comment, so the
  game runs exactly as before. It was checked: it loads to the title with no new monsters.
  To put them back, uncomment that block, once each monster is finished and checked.
- The test pages still load them all: `tools/foe.html` (stills), `tools/film.html` (moves, `&fight=ID&emove=MOVE&wait=1`).
  `tools/check.js` reads every `js/foes/*-moves.js`. It passes, with 91 moves checked.
- `js/foes/acts-foes.js` puts the monsters into acts 1 to 3 (it is in the commented block too). It also drops act
  3's stand-in fight of four enemies, which would crash, because `placeEnemies` has places for three.
  **That crash is still in the game while this block stays off** (act 3, "Two Tuskers and two Duskwings").

### Each monster

| Monster | Area, act | Moves file | Drawing file | State when stopped |
|---|---|---|---|---|
| Shellback | 1, 1 | done: Snap, Claw, Roll, Shell (`shSnap shClaw shRoll shShell`) | 494 lines: poses, actFx, sounds, number style | The helper was rewriting the drawing with near and far halves so it can turn round. Not filmed. |
| Rockjaw | 1, 1 | stub | stub | Not started. |
| White Stag | 1, 2 elite | done: Hooks, Rush, Stamp, Mist (`sgHooks sgRush sgStamp sgMist`); replaces act2.js's stand-in kit | 690 lines: look A (pale), poses, mist effects, actFx, sounds, number style | Drawing written, not checked or filmed. The older concept is `tools/stag-concept.js` (looks A, B, C). |
| Fogfang | 1, 2 | stub | stub | Not started. |
| Mire Stalker | 1, 2 | kit only, **no moves yet** (`moves: []`) | 365 lines: skeleton and poses, no effects | Halfway. |
| Lantern Moth | 1, 3 | stub | stub | Not started. |
| Mine Crawler | 1, 3 | done: Flurry, Spit, Lash, Drop (`mcFlurry mcSpit mcLash mcDrop`) | 362 lines: skeleton and poses; **no actFx, sounds or number style yet** | The helper was about to add the effects. |
| Cinder Beetle | 2, 1 | stub | stub | Not started. |
| Ash Jackal | 2, 1 | done: Nip, Ash, Ham, Yip (`ajNip ajAsh ajHam ajYip`) | 571 lines: everything | Filmed: `docs/look/foes/jackal-aj*.png`. The helper was looking over the films. |
| Thunder Ram | 2, 2 | stub | stub | Not started. |
| Storm Kite | 2, 2 | done: Glide, Lash, Bolt, Gale (`ktGlide ktLash ktBolt ktGale`) | 541 lines: everything | Not filmed. |
| Ember Whelp | 2, 3 | stub | stub | Not started. |

Summary: written but unchecked: Shellback, White Stag, Ash Jackal, Storm Kite. Half done: Mire Stalker, Mine Crawler.
Not started: Rockjaw, Fogfang, Lantern Moth, Cinder Beetle, Thunder Ram, Ember Whelp.

### To pick up again
1. For each written monster, film every move (`docs/plan/done/16-monsters.md`, "Checking") and fix what's wrong.
2. Finish the Mire Stalker's moves and the Mine Crawler's effects.
3. Build the six not started, with the same brief (one helper per pair: Rockjaw with Shellback's helper's notes,
   Fogfang, Lantern Moth, Cinder Beetle, Thunder Ram, Ember Whelp).
4. Uncomment the block in `index.html`, check a run through acts 1 to 3, number the build (v0.53.0 or later: check
   `VERSION` in js/core.js first, the other session moves it), and write its playtest note.
5. Send the user the sheets for approval. The stag's look (A, B or C) was never picked; A is used for now.

### After v0.55.0 (2026-12-06)
The user: "i think the block should be on the grab! does every enemy in the game have at least 3 moves with differing
speeds? bosses need more too / make sure theres music for everything so far too, and sound effects (pull from
gravecaller sound generator and make sounds for this game)".
- **Block on the grab: done.** Snatch's drop is `input: 'auto'`; a grab blocked in time (`fightEscaped(a)` in
  engine.js) means the hero gets away: no carry, no drop damage.
- Audit (`scratchpad/audit.js`): every kit has 3+ moves, but the Tusker's and Duskwing's act-1 moves all open at
  ~1.2-1.4 s; the Hunter and Rival stand-ins borrow moves (the Rival has 2).
- Wave: enemy speeds + boss moves + blocked-grab polish (helper) and music for everything (helper). Next: sound
  effects from Gravecaller's generator (`solo leveling type game/js/core/sfx-new.js`, `audio.js`,
  `tools/sfx-lab.html`), after the moves helper (both touch monster SOUNDS).

### The user's pictures, 2026-12-06
A zip of the story pictures arrived: `stranger-steps/-help/-gone`, `ember-carry`, `duelist-mist/-join`, `rival-road/-after`,
`bearer-sword` (docs/look/cutscenes/, built into js/cutscenes-data.js), and talk sheets `stranger-talk`, `rival-talk`
(docs/look/portraits/, in tools/mkportraits.py; their lines now carry moods). The ember's voice uses `ember-carry`.
The user: "make sure environments match those that of the pic too". **Queued for the next free slot:** match the
fields to the pictures: the Drowned Court (`tidecourt`, the stranger's flooded stone court with stairs, shells and
ruins), Mistpine Hollow (`mistpine`: misty pine mountains, stone path, rope fence, stone lantern, red maples), the
Frozen Mere (`mere`: moonlit frozen lake, snowy pines, ruins, waterfall), and the cliff road where it shows.
