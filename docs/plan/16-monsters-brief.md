# Brief for building plan 16's monsters (2026-12-06)

The user asked: "please create the new models for all of those and create various attacks with nice visual effects
that suit them and give them various timings and amount of hits". "Those" are the monsters in
`docs/plan/16-monsters.md`. This brief is shared by everyone building them. Each builder gets two monsters.

## Your files, and only these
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

## Restart notes (later on 2026-12-06)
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

## Read first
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

## What each monster needs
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

## Checking (do all of this before you report)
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

## Report
Keep it short: each monster's design in two lines, a table of its moves (name, hits, rough timing, effects,
status), stats, the pictures you saved, and anything you couldn't get right.
