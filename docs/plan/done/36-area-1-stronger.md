# Plan 36: a stronger area 1, and what the fresh run left over

2026-12-10. The user, after a fresh-save playtest: "fix those other issues, maybe give each character some starting
items too ... can you create a plan for everything else, lets make area 1 stronger".

## Why

A full first run from an empty save (real speed, press bot at about 60% clean) cleared all of area 1 on the first
try in 42 minutes. Only two fights got close: the Frozen Bearer (the hero ended on 70 HP, the mage down) and the
Stranger. The Shell Beast went down with the hero on full health.

On 2026-12-07 (v0.64.3) 99 first runs cleared 0, 17 and 33% at 40, 60 and 80% clean. Since then the player has got
much stronger and the foes haven't:

- plan 35: signature boons, relics found 1 in 7 treasures (was 1 in 40), more boons per pick
- v0.84.0: longer maps, so more fights, more levels, more boons and gold before each boss
- Ember Wells, Smiths and keepsakes on the road
- base gear (this change): weapon, armor and charm for everyone from the start

## Targets (first runs, from an empty save)

| Clean presses | Area 1 cleared | Where most runs end |
|---|---|---|
| 40% | 10-15% | act 1 boss or act 2 |
| 60% | about 40% (2 in 5, the user's target) | Frozen Bearer or the Stranger |
| 80% | 65-75% | the Stranger |

Fight by fight, at the act's usual level (3 / 5 / 7), the 2026-12-07 targets still hold: elites about half at 40%
and nearly all at 60%; bosses harder (Bearer about 2/20 and 17/20); the first boss gentler (Shell Beast about
10/20 and 18/20).

## Steps

1. **Measure first.** 33 full first runs each at 40, 60 and 80% (tools/autorun.html, careful routing), plus the
   fight table (tools/area1bal.js) for every elite and boss at its act's level. Write both in
   docs/changelog.md#plan36. Nothing is changed before this, so we know which part got easy.
2. **Normal fights.** If the early fights are free wins (hero above 90% after most of them), raise act 1's normal
   foes by act: about +10% HP and +10% STR in act 1, +15% in acts 2 and 3. Normal fights should cost something,
   so Rests and Wells matter.
3. **Elites.** The act 1 elite never fought in the playtest (the crash fixed today). Check the Road Ogre's
   first-run ease (0.55 HP, 0.6 STR since v0.64.3): with base gear and plan 35 it can likely come up to about 0.7.
   Wardens and the Roof to the elite targets above.
4. **Bosses.** Shell Beast to its targets (it was beaten at full HP). The Bearer and the Stranger stay the walls of
   the area; raise only if the runs say they fall too often.
5. **Gold.** The first shop came at 16 gold, with nothing to buy for under 20. Either a little more gold from early
   fights or cheaper first items, so the first shop is a choice, not a "Leave".
6. **Re-run step 1** and compare. Repeat 2-5 until the table hits the targets.

## Also from the fresh run (checked 2026-12-10)

- **Treasure "+0 gold"**: not a bug. The gold counts up from 0, and the screenshot caught it at the start.
- **Road event backdrop**: not a bug. It was act 2's own stone courtyard, not the town street.
- **Map legend over stops**: fixed. It fades back while a stop sits under it (that happens once the map scrolls).
- **Absent members speaking in the Stranger's scenes**: fixed. A scene can be marked partyOnly; then the lines of
  members not on the run are dropped, or passed to someone present when the line gives an alt.
- **The rival duel** (act 2) was lost in 33 s at level 3: a skill check by design, and losing doesn't end the run.

## Done in this change (2026-12-10)

- Story stops (the duelist's, the archer and healer's, both rival duels) no longer keep a stale road-event mark,
  which had turned the act 3 meeting into a chest.
- The act 1 elite no longer crashes on entering.
- Base gear for all five: a plain weapon, armor and charm each, put on when they join. It can't be broken down or
  dropped, and the road's Smith can temper it.
- AREA CLEARED: the Glossary note no longer covers the title; the loot list stops at four rows ("and N more").
- Homecoming: no more "golem" line; the duelist, archer and healer get "joins the party"; a place that just opened
  is explained first.
- Messages on the run's screens sit on their own strip above the key hints.
- The street points the way to the Gate before the first run; the town list shows only open places; menus say
  ESC back (not SHIFT, which walks on the street).
- The Heat lesson comes early; the turn-speed line waits until the tutorial's box is gone; the front party spot
  moved 10 px clear of the party panel; the duelist's meeting is two Duskwings in words as in the fight.
