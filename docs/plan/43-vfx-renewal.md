# Plan 43: the full effects renewal (2026-12-12)

The user, after approving the hero's new fire: "do a fulllllll vfx renewal please, and make animations cooler if
possible where needed".

Every effect in the game gets measured against the user's effect sheets (docs/look/art-round2/effects, C01-C16) and
the Sable bar (sable-fx.js). Where a move's animation is flat (a pose flash, a stand-and-swing, an effect borrowed
from another move), it gets more motion and its own take. Timing never changes: hits land when they land now, and
tools/cuecheck.js and tools/check.js must stay clean. Each batch is filmed old against new (`&fire=old`-style switch
where it helps) and shown before the next.

Rules that still hold: fire is one body (skBlaze), no scattered pips; effects sell moves; every foe its own effects,
no borrowed bursts at a climax; enemies move with their whole body; at most two helpers at a time.

## Batches

| # | What | Sheets | Who |
|---|---|---|---|
| 1 | The hero's fire | C01 | done 2026-12-12, approved |
| 2 | Hits for everyone: the cut streak on a plain hit, the burst on a heavy one, the gold star on a clean or crit hit, blue sparks off a block or parry | C16 | done 2026-12-12, approved |
| 3 | The rival's lightning, Sable's void and time, the man in grey's lantern light | C10, C11, C12 + key poses D09-D11 | done 2026-12-12, approved |
| 4 | Ash and embers in the air, the wound in the sky, the Duskwing's wingbeat, the Tusker's charge | C13, C15, D12, D13 | approved 2026-12-12 (the ash after it was made stronger) |
| 5 | Area 1 foes and elites: each move checked for its own trail, impact and after; flat moves given more motion | Sable bar | done 2026-12-12 (effects and body motion), approved |
| 6 | Area 2 foes, elites and bosses, the same way | Sable bar | common foes done and approved 2026-12-12; elites and bosses built and approved 2026-12-12 |
| 7 | The party's skills and ultimates not yet touched by B3, and the pair moves' climaxes | C01-C09 | party moves built and approved 2026-12-12; pair-move endings built 2026-12-12 (Firestorm, Crossfire, Arrowstep, Great Bell; the other six were strong enough to leave), approved 2026-12-12 |
| 8 | Dragon fire | C14 | waits for the dragon's look (plan 42 B8) |

## Checks for every batch

- tools/check.js judged differently 0; tools/cuecheck.js 0 faults.
- Load the game page itself and look for console errors: all js files share one global scope, so a name used twice makes the browser drop the whole second file, and node --check misses it (sb2-fx.js, 2026-12-12).
- tools/film.html &perf=1 times each frame's drawing (window.PERF); compare with &fire=old&hits=old.
- The game loads with no console errors.
- Films: old above, new below, close enough to see the effect; GIFs deleted once seen.
