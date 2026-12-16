# Plan 59: the animation kit pass (2026-12-16)

The user brought the "Fallember Claude Animation Kit" (a single-character canvas demo, Inferno, with guides, a roster
playbook and ledger tools) and asked for its instructions to be followed: an animation and effects pass across every
fighter in the game, at the kit's level of intent, with a coverage ledger, a pilot first, then batches.

The kit is a reference. It stays out of the game. Nothing of its code or art is copied; what transfers is how it
works.

## 1. What transfers, and what doesn't

**Transfers** (the kit's lessons, in this game's terms):
- **Separate clocks.** The body makes the gesture; the effect carries it further than the body can reach, on its own
  clock; the stage answers for a shorter, set time. The body holds its extended pose while the effect travels, so
  the effect reads as driven by the fighter (the kit's Dragonfire: the thrust pose held for 12 cells while a 36-cell
  wave rolls out). Each layer must still read with the other two hidden.
- **Two marks, two clocks.** When a move has two edges, give each its own start and speed (the kit's double
  crescent: the second starts three cells later, 80% size, 1.23 times as fast), so both are seen.
- **Ribbons.** A path sampled into a centreline, a half-width that tapers by the job (both ends for a crescent, a wide
  root for a flame), drawn wide-to-narrow in bands, roughness on the outer bands only, one pale streak in the
  middle. Here they are drawn in whole art pixels with stepped fades, as every effect in the game is.
- **Staggered endings.** No layer ends at the same moment as another: plumes, sparks and ground tongues each die on
  their own time, so a move ends without a cut.
- **The brightest moment at contact.** The flash, the brightest curve and the shake share the landing.
- **One envelope.** One shake and one veil for the whole screen at a time, capped (the game already works this way:
  View.shake is replaced, never stacked).
- **The ledger.** One row per fighter and per move, from the game's own data, with unknowns kept visible.

**Doesn't transfer** (the kit's demo is a real-time, eight-direction action game; this one is a side-view,
turn-based fight):
- eight facings, foot contact matched to distance walked, run loops and stride phase;
- networking, rollback, touch controls;
- a texture budget (the game draws everything in code; there are no sprite sheets to load).

**Rules that stay as they are:** landing times, damage, the presses and their windows, the AI, saves. The game owns
every event; drawing follows. Fire stays one heat-field body with a wispy top (fire-style rule). Effects stay pixel
art with stepped fades. Enemies keep their whole-body motion. Each fighter keeps its own effects.

## 2. The ledger

`node tools/animledger.js` writes `docs/anim-pass/audit.csv` (one row per fighter) and `docs/anim-pass/actions.csv`
(one row per fighter and move) from KITS and MOVES, the same files `tools/check.js` loads. `--sum` prints the counts.
Hand verdicts go in `docs/anim-pass/status.csv` (`unit_id,action,status,evidence,notes`; `unit_id,*` for a whole
fighter); the tool reads them back. A move is **verified** only after it was filmed and the user judged it.

First count (2026-12-16): 91 fighters (5 party, 5 bosses, 14 elites, 55 common, 5 passive, 6 retired kits, 1 test
dummy), 749 moves, 773 fighter-and-move rows in play. 46 rows flagged for a look: 9 with a wind-up of one pose or
none, 37 where no drawing file names the move (most are party moves drawn by shape, not by name; check by eye).

What the ledger can't see: how a move looks. It finds moves by name in the drawing files; a move drawn through a
shared shape (a slash, a cut) is "found" without proving it looks good.

## 3. Baseline

`docs/anim-pass/baseline/`: `check.txt` (node tools/check.js 20: every bot fight "judged differently 0") and
`cuecheck.txt` (1478 cue frames, 0 faults), taken before any change.

## 4. The pilot

The kit's four kinds, picked from this game:

| # | Kind | Fighter | Move | What the kit's lesson adds |
|---|---|---|---|---|
| P1 | A player | the hero | Heartfire | the thrust held while a rolling fire wave carries on past the target on its own clock; ground fire under it; plumes that burn out one by one |
| P2 | A common foe seen in groups | the Jackal | its three moves | a crowd calmer than the party: idle beats offset per fighter; one clear wind-up shape and contact mark per move |
| P3 | A boss with a phase change | the Shell Beast | its moves and the turn to its second stage | wind-up shapes that read with effects off; warnings ending at the real landing |
| P4 | A body unlike a person | the Duskwing | rake, dive, flurry | the wingbeat leads the strike; the dive's line and floor shadow |

Each pilot is filmed old (`?kit=old`) above new, at full speed and half speed, and sent for a verdict. **No batch
starts before the pilot's verdict.**

## 5. Batches (after the pilot)

Family by family, each behind ANIM59 and filmed old against new:

| Batch | Who |
|---|---|
| 1 | The party: hero, Sophie, Simon, Tess, Celestia (skills, ultimates; pair moves last) |
| 2 | Area 1 common foes and elites |
| 3 | Area 1 bosses |
| 4 | Area 2 common foes and elites |
| 5 | Area 2 bosses |
| 6 | Road bosses and optional bosses (Ink Master, Six-Shot, Collector, Sable, the Shrouded Man, the Saint, the two as one, the secret boss) |
| 7 | Area 3 and the Master (after plan 53's own work settles) |

## 6. Checks for every batch

- `node tools/check.js 20`: "judged differently 0" in every row, numbers the same as the baseline.
- `node tools/cuecheck.js`: 0 faults.
- The game page loads with no console errors (one global scope: a name used twice drops a whole file).
- `tools/film.html &perf=1` drawing time per frame, old against new.
- Films: old above, new below; GIFs deleted once seen.
- Ledger re-run; verdicts into `docs/anim-pass/status.csv`.

## 7. Putting a family back

Every change checks `ANIM59` (js/fx.js). `?kit=old` shows the old drawing for the whole game. To drop one family for
good, delete its `if (ANIM59)` branches; nothing else depends on them.

## 8. The user's steer (2026-12-16): Ash's animations and his weight

The user: focus on the kit's new animations for Ash (not its sprites), and on the body weight in his moves next to
ours. They liked the coded Heartfire (P1, the rolling wave). P2-P4 (Jackal, Shell Beast, Duskwing) were stopped and
put back.

How the kit's hero carries his weight: one number per frame drives everything. The hips sink in the wind-up
(-0.4), sink deepest on the widest base at contact (+1), hold there, then come back up along the same curve with no
bounce. The chest leans with it and the head leads further than the hips.

Ash measured against that (his drawn stance: hip height, hips forward of the feet, the feet; scratch tool
weight.js/wtable.js, to be moved into tools/ if kept):

| Where | Old | New (behind ANIM59) |
|---|---|---|
| settle, after every heavy cut | hips 13.5 (idle is 9), 13 px base: a pop up past standing | hips 8, 18 px base, still a little forward |
| overhead gathers (cut 1, cut 3) | hips 14.5, 13-15 px base, on one toe | hips 12, 16-18 px base, the back foot planted further back |
| the rising backhand's finish | hips 13.5 into the next gather | 11.5 |
| Heartfire draw and coil | 23-25 px base, 36-39% weight forward | 29-31 px base, 32-38% (on the bent back leg) |
| Heartfire thrust | 28 px base, 57% forward, back heel up | 36 px base, 69% forward, back leg straight, heel down, head leading |
| Heartfire hold | leaves the thrust 0.20 s after the landing | 0.34 s (move length unchanged) |

Last Ember is left as it was (the user asked for it to stay). Hands and blade are placed from the feet, so blade
paths and every effect on them are unchanged. The settle change hardly shows outside the three-cut chain, because
he is running home by then.

**Replaced (2026-12-16):** the user brought over the Ash rework from the E:\hyuugame copy, which they found more
satisfying. The hero-gc.js changes in the table above were dropped in its favour. The rolling Heartfire wave
(skillfx `rollWave`, behind ANIM59) was kept. See [docs/anim-pass/ash-rework-study.md](../anim-pass/ash-rework-study.md)
for why the rework is better, and the six rules to use for the rest of the cast.
