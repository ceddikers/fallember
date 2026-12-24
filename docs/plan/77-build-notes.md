# 77 · Build notes for area 5's enemies

For whoever builds one (helpers included). The designs are in docs/plan/77-area-5-enemies.md, the area in docs/plan/76-area-5.md. The user said "go through with it all without
asking me, i'll make corrections later", so make every choice yourself. They want epic animation always, visuals better than usual, moves that are fun to block, and a finisher on every elite.

## Read first (in this order, then start)
1. docs/plan/00-design-philosophy.md and docs/enemy-checklist.md. The checklist is the user's own words. It wins over everything.
2. sprite-library/ (in Documents): DESIGN-PHILOSOPHY.md (how the look was reached).
3. docs/plan/77-area-5-enemies.md: section 0, your own section, 8 (who meets whom), 9.
4. Your enemies as already drawn: tools/area5looks/*.js, seen in docs/look/foes/area5/. **These looks are chosen. Keep them** and give them life: copy the paint code into your own body file and turn the fixed
   numbers into pose numbers. (That folder stays as it is.)
5. js/foes/a5-kit.js: area 5's brush, and at its end `a5Art(kind, POSES, paint(p, st, d), o)`, the body wired to the stage. It limits how often a body is painted (o.hz) because these take 5 to 20 ms.
   Keep every body under about 10 ms a paint. People keep a warm edge from the deck lamp and a cool one from the sea: a5Light does it.
6. One finished area 4 enemy, all its files, as the pattern: js/foes/flatfoot-moves.js + flatfoot.js + its part of shore-hooks.js (the shared "planned body" system: sfkB, sfkSet, sfkOne, sfkRow, sfkPull, sfkCut, sfkPick,
   sfkSay, sfkFights, sfkGloss, sfkArt, sfkHook, SFK_DMG, SFK_STAT, SFK_AUTO), one finished elite: js/foes/stevedore*.js with its part of pier-hooks.js, and `twnSet` in js/foes/porter-moves.js.
   For a boss: js/foes/harbourmaster*.js or host*.js with js/foes/a4boss-hooks.js. For effects at the user's bar: js/foes/haru-fx.js, sixshot-fx.js, tailor3-fx.js.

## Files
Each enemy's files exist already, empty, and are loaded by index.html and every test page. **Fill yours; touch no other file.** `KIND-moves.js` is data and rules only (it runs in Node: no drawing code, no
a5-kit, no document). `KIND.js` is the body, poses, entrance and fall. `KIND-fx.js` is effects and sounds. Everything an enemy has to be hooked into goes in your group's own hooks file, loaded last:
sea-elite-hooks.js, sea-hooks.js, raft-elite-hooks.js, raft-hooks.js, tower-elite-hooks.js, tower-hooks.js, whaler-hooks.js, admirals-hooks.js, keeper-hooks.js, fairfoul-hooks.js, modeller-hooks.js,
lodger-hooks.js, rival4-hooks.js. In it, for each enemy: `sfkHook(kind, { elite, tones, tells, shapes, snd, hits, rhythm, drops, note })` (js/foes/shore-hooks.js), EN_LIFE for its idle life, an icon and
glossary entry for its rule, what auto-battle thinks of it.
- **Parts to drop:** act 1 `starScale` (common), `whaleRope`, `seaSilver` (rare), `oldHarpoon` (epic); act 2 `patchedSail`, `lanternPaper`, `tinMedal` (rare), `hullOak` (epic); act 3 `lensChip`, `clockSpring` (rare),
  `weatherGlass` (rare; "stormGlass" is another area's), `lampBrass` (epic). Claude defines them in js/area5-gear.js.
- Prefix every name of your own with a short prefix and grep that it isn't taken (js/ and js/foes/ share one global space).

## The act's rule (all three are built or being built by Claude; call them behind `typeof x === 'function'`)
- **Act 1, the deck leans** (js/foes/lean-moves.js, done; try it: tools/film.html?fight=a5Lean). `lnK(F, u)`: above 0 when u is fighting downhill (1, or 2 in a big swell), below when uphill. `F.roll` -2..2, above 0 with the enemies' end
  down; `F.rollNext`. `lnTip(F, v, rounds)`: lean it. `KITS.x.lnSwell(F, u, roll)`: what a loose thing does when a big swell comes. It's on by itself for the kinds in LN_KINDS (octopus rocketeer theeight swordfish walrus
  loosecannon boarder jellies). For the Whaler: put `lean: true` on his FIGHTS entry. An event `lnRoll` { was, roll, next, how } goes out each time. lnAt(F, t) is the angle now, for drawing.
- **Act 2, trade** (js/foes/trade-moves.js). `trSwap(F, a, b, what)`: two fighters swap 'turn', 'fx' (all bad effects) or 'focus', whoever they are. `trDeal(F, enemy, hero, what)`: this enemy holds a hand out to that fighter
  now (one press; clean turns it round). `KITS.x.trNo = true`: never offers. `KITS.x.trFav = 'fx'`: what it likes to swap. `TR_THINGS.id = { name, icon, can(F, a, b), go(F, a, b) }`: another thing the party can swap (the cat, the net).
  `KITS.x.trAfter(F, u, a, b, what)`: after any swap. On for firechief shipwright kitefighter stallholder netmender goose jouster shipscat, or def.trade.
- **Act 3, the light goes round** (js/foes/beam-moves.js). One place in the turn order is lit; whoever's turn comes up there does +50% that turn. `bmLit(F, u)`: u is in it now. `F.bm.at`: how many turns from now the lit place is (0 = this
  turn). `bmMove(F, n)`: moves it by n places (toward now if below 0). `bmWho(F)`: who stands in it as things are. `bmOff(F, rounds)`: nobody's lit. `KITS.x.bmAfter(F, u, who)`: after somebody's lit turn. On for postman shadowplayer
  glassblower puffins lampmoths tinsailor castaway hornblower, or def.beam. The bar of light on the stage is drawn already (js/foes/beam.js).

## How good it has to look
- A shadow you'd know at once. One signature object. Three materials that look different. Faces small and characterful, no mouth, ever.
- **At least three to five poses for every swing** (settle, wind up, a pull back with a shake, the hit with the body stretched through it, past it, recover). Weight first, weapon last.
  Snap in fast, stop dead, rebound. Never ease into a hit. Cloth, hair, straps and ropes on springs, always late.
- **The blade (or horn, or boot) must be in the fighter at the moment of the blow.** Measure it on a frame. Aim at the body, about 20 px up from the feet.
- Every move its own silhouette, rhythm, trail and climax. Whole-body motion: run-ups, vaults, spins, slides. Use the stage: go behind the party, come from above, come in from the side of the screen.
- **One big open shape for each hit** (js/foeboost.js FOE_SHAPES), small enough to see the fighters through. No spreading red ring on a hit.
- **Not one hit each, in order.** Most moves are `wild: true` (random, can stay on one fighter). At most one sweep through the row in a kit. No thing hopping from fighter to fighter.
- Waits: two or three timings for each attack (the plan gives them), never the same one twice running. Nothing freezes to bait a press: a pause is something still moving slowly.
- The fighters don't react until the hit lands. Everyone in shot. Anyone lifted or carried is moved smoothly there and **smoothly back** (js/giveway.js), never set down in one frame.
- An elite's finisher is an event: the scenery takes part, the camera pulls out, it lasts 6 to 10 seconds, has 5 to 8 hits you can read one by one (0.45 s apart or more on different fighters), and
  ends with one hit bigger than the rest. Once a fight at 30%. It must play right with one, two or three fighters standing.
- Idle has character. It reacts to being aimed at. It has its own entrance and fall (ARRIVE, FALL). It has a hurt pose.
- Whole pixels, short ramps, hashed noise. No soft gradients, no blur, no plain circles. Reduced motion (Settings.motion) still plays right.
- Names of moves and every line a player reads: plain words, US spelling, read DIALOGUE.md and docs/plan/14-writing-style.md first. Each move has a tell line that says what to watch for, and says so if it always hits everyone.

## A build-up before every ultimate and finisher (2026-12-24)
The user: "a lot of the ultimates feel like they're insta hits without any sort of build up". Every one of them now has its own opening before the first hit, and the last hit is loaded before it lands.
- **The rules half**, at the end of KIND-moves.js: `GATHER.moveId = { ... }` (js/engine.js: `GATHER`, `gatherIn`, `gatherKeys`). It puts extra time and extra poses in front of the move that is already there, so nothing in the
  move itself has to be timed again. `then(F, a)` is for somebody else on stage moving in the same act. A move with an opening has `a.up0` (when it began) besides `a.t0` (when the old part begins): use `a.up0 ?? a.t0`
  for anything that means "the start".
- **The drawn half**, at the end of KIND-fx.js: `GATHER_FX.moveId` (js/foes/gather-fx.js: `gaIn`, `gaBeats`, the sounds gaRise, gaHum, gaGo). Extra poses go in KIND.js.
- An opening is an act of its own, made from what that enemy is (the whale comes up under the sea and blows; the Model Maker sets one little ship down), in two or three beats that grow. Not a glow and a wait. Something keeps moving all through it.

## Ribbons and swing trails (2026-12-24)
- **Anything thrown or dashing** gets one painted streak behind it: `a5Streak(t0, t1, P(t) => ({ x, y }), { w, len, T, hot, y })` at the end of js/foes/a5-kit.js, or `a5Wake(q, H, t, o)` inside a drawing of your own. Tones in `A5_TR`.
  `hot: 0` leaves the bright middle out: use it for pale things, which burn out to white otherwise.
- **Every swing's trail, in all areas** (`clbStreak`, drawn by `a4Arc` in js/foes/a4-kit.js), is a smooth curve painted in strands. It was straight pieces with a checkerboard fade. `?boost=old` shows the old one.
  A blade whose whole edge is followed (`rfeSwing` and `rfeSwung`, js/foes/firechief-fx.js) is painted the same way.
- **Don't put `at(...)` inside another `at(...)`'s function** to start something later: it never fires. Start it with its own time, outside.
- **Balance of the secret bosses:** their strength is in their meeting's file (js/weatherhouse.js, modelshop.js, cellar.js, rooftops.js), and tools/seabal.js doesn't read it. Pass it: `ACT=14 ROAD=1 SCALE=1.08,1.12 node tools/seabal.js 30 "Model"`.
  Without it they come out far too easy.

## Check
- `node --check` each file. `node tools/check.js` in parts (CHECK_PART=name:k; see its top): once, at the end, only the parts that try enemy moves. Lines with your ids are yours.
- See it: `python tools/mkgif.py OUT.png "fight=FIGHTID&emove=MOVEID&from=0.4&to=3.4&crop=0,0,1280,720&every=0.1" 0.5 5` makes a sheet of frames. **Look at the sheets** (Read the png). Fix what looks weak, then look again.
  Always look at the finisher and at two or three moves with the whole party: `&with=mage,duelist`. Check the big swell (act 1) or the light (act 3) with your enemy on stage once.
- **Look at each body in a real fight, not only on a sheet:** the first drawings were made on flat cloth.
- `cd tools && node movecheck.js OUTDIR --only=ids --nopics --says` for the tell lines and lost hits.
- Never more than two headless Chromes of yours at once. Close what you start; never kill one you didn't start. Each command under about a minute where it can be.
- Sheets go in the scratch folder you were given. No GIFs in docs/: Claude makes the page to see everything on at the end.
- A fight for each: `FIGHTS.KIND` (Ash alone) and `FIGHTS.KINDAct` (three fighters), and for elites and bosses `FIGHTS.KINDLow`, just above the finisher (sfkFights makes all of these).
- Health and strength, first guess: common 1500 to 1900 HP, strength 74; elites 3300, strength 82; act bosses 40000 to 48000, strength 108 to 116; secret bosses 60000 to 70000, strength 120. Claude tunes them later.

## Hits that really touch (added 2026-12-24)
The user: "grand action final hits dont really look like they hit". What was wrong each time, and how to find it:

- **Run `node tools/hitsync.js OUT.json --group --only=ids --wide --shots=id.0,id.8`, then look at the strips.** In the numbers `s` is how far the enemy's own body and weapon are from the fighter, `f` its effects. The report calls it a hit when either touches, so a sword that stops 90 px short passes if its trail is long. Read `s`, and look.
- **Aim low.** Fighters are about 40 px tall and Ash fights in a crouch: a hand at -46 passes over his head. Aim blades, tweezers and brushes about 20 to 28 px above the floor.
- **How far off somebody stands belongs in one number, measured on the contact pose:** `KPR_HIT` (the Keeper's crank, kick and drop), `ADM_IN` (the Admirals' sword and wheel), `SPW_RAM` (the ship's bow), `FFR_DECK_R` (the deckchair).
- **Whoever comes down on the row lands facing it,** with the weapon through the middle of it, and stays there for a moment before the recoil.
- **A big thing that hits everyone goes through the middle of the row** (`R.cy`), or it passes behind whoever stands in front. That was wrong with the ship, the mast and the rainbow.
- **A big thing in the sea stays in the sea:** the whale is drawn behind the rail (`whlOut`), and only its tail comes over.
- **Names in `at('name', ...)` happen once in a move.** A build-up's names now get `g~` in front (js/foes/gather-fx.js), because a build-up that used `sh0` stopped the move's own `sh0`: the Model Maker's first three ships never stood up.
- Some moves only make sense with somebody else there. Film them in `boarderTwoAct`, `boarderFishAct`, `shipwrightSaw`, `shipwrightCata`, `shipwrightHorse` (first=spwork for those three).

## Rules about the folder
- Other Claude sessions are editing this folder. Touch only your own files. Never `git add`, commit, stash, checkout or push. Never delete a file you didn't make.
- Don't start any helpers or sub-agents yourself.
- OneDrive sometimes locks a file for a moment: try again. Write big files with the Write tool in parts.
- Report at the end in ten lines or so: what each enemy does, anything you changed from the plan and why, anything you know is weak.
