# Plan 16 monsters: where the build stands (paused 2026-12-06)

The user asked: "please create the new models for all of those and create various attacks with nice visual effects
that suit them and give them various timings and amount of hits". Then: "pause the helpers and keep their progress
noted as i'll switch accounts".

Six helpers built two monsters each, following `docs/plan/16-monsters-brief.md`. All six were stopped partway.
Nothing they made has been checked by me yet.

## Restarted 2026-12-06 (later the same day)
The user: "Please continue with the enemy builder and character abilities". Six helpers were started again, in the
same pairs, each finishing the older monster of its pair and building the new one: Shellback + Rockjaw, White Stag +
Fogfang, Mire Stalker + Lantern Moth, Mine Crawler + Cinder Beetle, Ash Jackal + Thunder Ram, Storm Kite + Ember Whelp.
They may add a small flagged engine hook marked "(plan 16, Name)" where a trick needs one. The table below is the
state they started from, not where they are now. If this stops again, look at each file and at `docs/look/foes/`
for what got filmed.

### Reports back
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

## After v0.53.0: the next waves (2026-12-06)
The user: "continue with skills and enemies but cap to 2 agents at a time". Never more than two helpers at once.
- Wave 1: the Frozen Bearer as a real boss (`js/foes/bearer*.js`, replacing act2.js's stand-in) + the monsters'
  rough spots from docs/playtest/v0.53.0.md.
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
  (`spreadAll`); grander Roof Fall. HP 3000. Bot 16/16 at 60%. All in v0.55.0 (docs/playtest/v0.55.0.md).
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

## Safe state
- **The game page doesn't load any of it.** The `js/foes/` script tags in `index.html` are inside a comment, so the
  game runs exactly as before. It was checked: it loads to the title with no new monsters.
  To put them back, uncomment that block, once each monster is finished and checked.
- The test pages still load them all: `tools/foe.html` (stills), `tools/film.html` (moves, `&fight=ID&emove=MOVE&wait=1`).
  `tools/check.js` reads every `js/foes/*-moves.js`. It passes, with 91 moves checked.
- `js/foes/acts-foes.js` puts the monsters into acts 1 to 3 (it is in the commented block too). It also drops act
  3's stand-in fight of four enemies, which would crash, because `placeEnemies` has places for three.
  **That crash is still in the game while this block stays off** (act 3, "Two Tuskers and two Duskwings").

## Each monster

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

## To pick up again
1. For each written monster, film every move (`docs/plan/16-monsters-brief.md`, "Checking") and fix what's wrong.
2. Finish the Mire Stalker's moves and the Mine Crawler's effects.
3. Build the six not started, with the same brief (one helper per pair: Rockjaw with Shellback's helper's notes,
   Fogfang, Lantern Moth, Cinder Beetle, Thunder Ram, Ember Whelp).
4. Uncomment the block in `index.html`, check a run through acts 1 to 3, number the build (v0.53.0 or later: check
   `VERSION` in js/core.js first, the other session moves it), and write its playtest note.
5. Send the user the sheets for approval. The stag's look (A, B or C) was never picked; A is used for now.

## After v0.55.0 (2026-12-06)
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

## The user's pictures, 2026-12-06
A zip of the story pictures arrived: `stranger-steps/-help/-gone`, `ember-carry`, `duelist-mist/-join`, `rival-road/-after`,
`bearer-sword` (docs/look/cutscenes/, built into js/cutscenes-data.js), and talk sheets `stranger-talk`, `rival-talk`
(docs/look/portraits/, in tools/mkportraits.py; their lines now carry moods). The ember's voice uses `ember-carry`.
The user: "make sure environments match those that of the pic too". **Queued for the next free slot:** match the
fields to the pictures: the Drowned Court (`tidecourt`, the stranger's flooded stone court with stairs, shells and
ruins), Mistpine Hollow (`mistpine`: misty pine mountains, stone path, rope fence, stone lantern, red maples), the
Frozen Mere (`mere`: moonlit frozen lake, snowy pines, ruins, waterfall), and the cliff road where it shows.
