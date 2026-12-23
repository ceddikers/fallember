# 75 · Build notes for area 4's enemies

For whoever builds one (helpers included). The designs are in docs/plan/75-area-4-enemies.md. The user is asleep: make every
choice yourself. They asked for visuals **better than usual**, epic animation always, and a finisher on every elite.

## Read first (in this order, then start)
1. docs/plan/00-design-philosophy.md and docs/enemy-checklist.md. The checklist is the user's own words. It wins over everything.
2. sprite-library\DESIGN-PHILOSOPHY.md (how the look was reached).
3. docs/plan/75-area-4-enemies.md, sections 2 and yours.
4. Code to learn from: js/cast.js (the rig for people: castRig, castTorso, castArm), js/pix.js (prPart, prPoly, prCap, prArt, prOutline, sprKeep),
   js/foes/clb-body.js + edge-body.js + wnd-body.js (helpers for bodies, cloth, chains, effects: edgDo, edgLand, edgStreak, clbDo, clbTrail,
   wndCloth, wndSculpt for real animals), js/foes/haru.js + haru-fx.js and js/foes/sixshot.js + sixshot-fx.js (people the user loved),
   js/foes/onefell*.js, glutton*.js, ropedman*.js (whole elites), js/foes/a4-kit.js (this area's light, splashes and ripples).

## Files
Each enemy has three files, already loaded by index.html and tools/film.html (empty now): `js/foes/KIND-moves.js` (data and rules only, runs in Node, never uses drawing
code), `js/foes/KIND.js` (body, poses, entrance, fall), `js/foes/KIND-fx.js` (effects and sounds). Do not touch index.html, film.html or any shared file. Everything else an enemy
has to be hooked into goes in your act's hooks file, which loads last: `js/foes/shore-hooks.js` (act 1), `town-hooks.js` (act 2), `pier-hooks.js` (act 3). In it:
- `Object.assign(FOE_TELLS, {...})` a line for every move (js/foetells.js top comment has the style). If it always hits everyone, the line says so.
- `Object.assign(FOE_TONES / FOE_SHAPES, {...})` its colours and one big shape per move (js/foeboost.js). New shapes are welcome: make one where no old one fits.
- `Object.assign(FOE_HIT_SND, {...})`, `FOE_RHYTHM[id] = n` for moves with even waits, `FOE_HITS` if the number of hits varies, `ELITE_KIND[kind] = true` for elites,
  `DROPS_OF[kind] = [common, rare, epic]` with the new parts (below), `STEPPE_FOES.push(...)`, Tess's notes (js/archer-notes.js: see the shape there), the icon and glossary entry for its rule,
  what auto-battle thinks of it, its smStage temperament (js/stage/foes.js) if it needs one.
- Parts to drop: act 1 `driftglass`, `saltIron`, `gullFeather`, `wreckNail`; act 2 `brassButton`, `candleEnd`, `goodLinen`, `roomKey`; act 3 `tarRope`, `fogGlass`, `lampOil`, `giantStone`.
  (js/area4-gear.js defines them.)
Prefix every name of your own with a short prefix; grep that it isn't taken.

## The act's rule
`wsSink(F, u, n)` / `wsStep(u)` / `wsFree(F, u)` (act 1), `ofrGive(F, u, id)` (act 2), `hvNow(F)` (act 3) are being built at the same time by Claude in js/foes/wetsand-moves.js, offers-moves.js and heave-moves.js. Call them
behind `typeof x === 'function'`.

## How good it has to look
- A shadow you'd know at once. One signature object. Three materials that look different. Faces small and characterful, no mouth, ever.
- **Lit from below:** `a4Lit('shore' | 'town' | 'pier')` just before `sprKeep` in draw.
- Height: people 60 to 72 px tall (the party is about 50 to 56 in the same units; look at sixshot and haru), big things bigger.
- **At least three to five poses for every swing** (settle, wind up, a pull back with a shake, the hit with the body stretched through it, past it, recover). Weight first, weapon last.
  Snap in fast, stop dead, rebound. Never ease into a hit. Cloth, hair, straps and chains on springs, always late.
- Every move its own silhouette, rhythm, trail and climax. Whole-body motion: run-ups, vaults, spins, slides. Use the stage: go behind the party, come from above.
- An elite's finisher is an event: the scenery takes part, the camera pulls out, it lasts 6 to 10 seconds, has 5 to 8 hits you can read one by one (0.45 s apart or more on different fighters), and
  ends with one hit bigger than the rest. Used once, at the health the plan says. It must play right with one, two or three fighters standing.
- Idle has character. It reacts to being aimed at. It has its own entrance and fall (ARRIVE, FALL).
- Whole pixels, short ramps. No soft gradients, no blur, no plain circles.

## Check
- `node --check` each file. `node tools/check.js` takes minutes and prints at the end: run it in the background at the end of an act, not after each enemy. Lines starting `MOVE id:` with your ids are yours.
- See it: `python tools/mkgif.py OUT.png "fight=FIGHTID&emove=MOVEID&from=0.4&to=3.4&crop=...&every=0.08" 1 6` makes a sheet of frames. **Look at the sheets** (Read the png). Fix what looks weak, then look again. Pose sheet:
  tools/roadboss.html?sheet=1&kinds=kind:pose,... Compare beside a finished boss before you call it good.
- `python tools/mkgif.py` one or two at a time, never more than two headless Chromes of yours. Other sessions are working on this machine. Close what you start; never kill a Chrome you didn't start.
- Sheets go in the scratch folder you were given. Keep at most one GIF per common enemy and two per elite (its best move and its finisher), in docs/look/foes/area4act1 (or 2, 3), whole screen: `&crop=0,0,1280,720` at scale 0.5.
- `node tools/movecheck.js OUT --says --nopics --only=...` if it takes `--only`, for the tell lines.
- A fight for each: `FIGHTS.KIND` (Ash alone) and `FIGHTS.KINDAct` (three fighters). For elites `FIGHTS.KINDLow` that starts just above the finisher.
- Health and strength: as area 3 act 3's (js/foes/quiet-moves.js, onefell-moves.js) times about 1.0; the act's encounter table scales them. Elite hp about 2600, common about 1100 to 1400.
- Balance test comes later, by Claude.

## Rules about the folder
- Two other Claude sessions are editing this folder. Touch only your own files. Never `git add`, commit, stash, checkout or push. Never delete a file you didn't make.
- Don't start any helpers or sub-agents yourself.
- OneDrive sometimes locks a file for a moment: try again.
- Long shell commands can be refused on Windows: write big files with the Write tool.
