# Brief for building plan 17's moves (2026-12-06)

The user asked: "I guess we can go ahead and start designing more moves! Please create 3 new moves for every character
for now and make the animations super cool and fun, and give the QTEs". The design of all fifteen is in
`docs/plan/17-new-moves.md`: read its table for your fighter, the rules under it, and its Progress section (learn
levels, and the engine groundwork already added, each marked "(plan 17)"). Each builder gets one fighter.

## Your file
- `js/plus/KIND.js` (hero, mage, duelist, archer, healer). It is an empty stub, already loaded by `index.html`, every
  `tools/*.html` (after `levels.js`) and `tools/check.js` (Node, no page).
- Data goes first, and may use only what Node has: `MOVES.<id> = {...}`, the push into `ARTS.KIND.skills`, the
  `LEARN.KIND.<id> = { lv }` entry. Then poses, effects and sounds behind a page-only guard (`typeof document`, or
  however the fighter's own file guards it).
- Pictures go in `docs/look/moves/`. Scratch files go in your own temp folder, never in the project.
- Don't commit. Don't use the browser pane. Don't touch another fighter's file or anything in `js/foes/`.

## Shared files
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

## Restart notes (later on 2026-12-06)
- Earlier helpers worked on these files and were stopped partway. Your file may be half-written: read it first, keep
  what's good, get it loading without errors, then carry on.
- Six other helpers are building monsters in `js/foes/` at the same time.
- The faults the user catches most: pose flashes, poke-style attacks, limbs or weapons that jump between frames,
  effects made of specks, stray trail lines, prompts or numbers that collide or cover the fighter. Look at every frame
  and fix these before reporting. Say honestly what you couldn't get right.

## Read first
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

## What each move needs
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

## Checking (do all of this before you report)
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

## Report
Keep it short: a table of your three moves (name, cost, what it does, the press, how the numbers compare with the
fighter's others), every shared-file edit, what the auto-battle should know, the pictures you saved, and anything
you couldn't get right.
