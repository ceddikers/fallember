# Plan 36: area 1 balance, measured (2026-12-10)

Tools: tools/autorun.html (full first runs from an empty save, auto-battle choices, a set share of clean presses,
careful map routing) and tools/area1bal.js (each elite and boss at its act's level, 20 fights). Seeds are the same
for the same tag index, so rows can be compared; 33 runs still swing about 10 points either way (two 60% sets of
the same values gave 45% and 61%), so the 60% rows after the change use 66 runs.

Targets (the user, 2026-12-10, replacing the plan's table): area 1 cleared on a first run by about 10-15% at 40%
clean, about 40% at 60%, 65-75% at 80%.

## Full first runs

| Clean presses | Before | After | Where runs end, after |
|---|---|---|---|
| 40% | 0/33 (0%) | 0/33 (0%) | Shell Beast 15, Road Ogre 8, White Stag 4, Frozen Bearer 4, normal fights 2 |
| 60% | 15/33 (45%); 20/33 (61%) with step 2 only | 26/66 (39%) | Stranger 19, Frozen Bearer 10, White Stag 6, Road Ogre 2, Shell Beast 1, Wardens 1, normal 1 |
| 80% | 33/33 (100%) | 33/33 (100%) | none |

Fight by fight inside the 60% runs, after (66 runs): Road Ogre 64/66, Shell Beast 63/64, White Stag 39/45,
Frozen Bearer 46/56, Thing on the Roof 26/26, Bell Wardens 26/27, Stranger 26/45. Before (33 runs): Bearer 25/30,
Stranger 15/25.

At 80% the party leaves the Bearer with 85% of its health on average (lowest 57%) and the Stranger with 66%
(lowest 18%; was 70% and 31%). At 40% the runs end in act 1 (Shell Beast 9/24, Road Ogre 24/32), before and after.

Normal fights that end with the party above 90% health (before → after): 40% 20% / 15-21% (acts 1-2); 60% 32 / 42 /
43% → 32 / 37-39 / 32-47% (acts 1 / 2 / 3); 80% 77 / 73 / 84% → 78 / 74 / 81%.

First shop: on the first run's story map the act 1 shop is reached with 43-61 gold (40% runs, which are hurt and
choose it), so a 35-gold boon or a 20-gold mend is affordable there. The fresh playtest's "16 gold" was not seen in
99 runs. No gold or price change.

## Fight table at the act's level (tools/area1bal.js, 20 fights each, won at 40 / 60 / 80%)

| Fight | Before | After |
|---|---|---|
| Road Ogre (elite 1, lv 3) | 10 / 18 / 20 | unchanged |
| Shell Beast (boss 1, lv 3) | 11 / 20 / 20 | unchanged |
| Rival duel (lv 4) | 0 / 7 / 19 | unchanged |
| White Stag (elite 2, lv 5) | 10 / 20 / 20 | unchanged |
| Frozen Bearer (boss 2, lv 5) | 2 / 19 / 20 | 1 / 17 / 20 |
| Thing on the Roof (elite 3, lv 7) | 10 / 20 / 20 | unchanged |
| Bell Wardens (elite 3, lv 7) | 12 / 20 / 20 | unchanged |
| Stranger (boss 3, lv 7) | 0 / 11 / 19 | 0 / 6 / 18 |
| Stranger, five joined | 3 / 18 / 20 | 0 / 13 / 20 |

(The table has no boons, relics or gear; in a run the party is a level or two higher and carries them, which is
why the bosses fall more often in the runs than here.)

## Changed

- [ ] Acts 2 and 3, normal fights: health and strength x1.1 (ACTS[2].foeScale, ACTS[3].foeScale in js/acts.js;
      run.js applies it to 'fight' stops only, so elites, bosses and area 2 are untouched).
- [ ] Frozen Bearer: health 11,800 to 12,600, strength 54 to 58, magic 40 to 43 (js/foes/bearer2-moves.js).
      13,400 / 61 / 45 was tried: 60% runs cleared 22/66 (33%), too hard.
- [ ] The Stranger: health 20,000 to 24,000, strength 100 to 116, magic 110 to 128 (js/foes/stranger2-moves.js).
- Left: act 1 (normal fights, the Road Ogre's first-run ease, the Shell Beast). Act 1 already ends every 40% run
  that fails and almost none of the 60% or 80% ones; raising it would only push 40% further from its target.

## What the targets need that numbers can't give

- **80%: 100% before and after.** The 80% press bot guards almost every blow; making the Stranger 20% stronger
  moved its loss rate at 80% from 1/20 to 2/20 while 60% fell from 11/20 to 6/20. Any foe change big enough to
  take 80% down to 70% would take 60% down to about 10%.
- **40%: 0% before and after.** The 40% bot loses the Shell Beast 15 times in 33 and never beats the Bearer in a
  run; reaching 10-15% would need act 1 and both later bosses far easier, which would lift 60% well past 40%.
- The bot is an auto-battle AI with a fixed share of clean presses; people at "80%" make more choice mistakes and
  fewer perfect guards, so the human spread may be flatter than this. A real 80% playtest would say more than
  more bot runs.
