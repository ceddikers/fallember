# All of Us and lower-level recruits

**The original 48 comparisons went from 15 damage losses to zero.** In 216 checks after the change, adding a fighter increased total damage 104 times and tied the smaller crew 112 times. No individual enemy took less damage in those comparisons.

## Original level-gap test

The existing crew was level 30, wearing starter gear. Each case compared the same single-target cast with one reserve down and then standing. The table counts lineups where bringing the reserve back reduced damage.

| Reserve level | Adding the fourth fighter, before → after | Adding the fifth fighter, before → after | Worst loss, before → after |
|---|---:|---:|---:|
| 29 | 0/12 → 0/12 | 0/4 → 0/4 | 0% → 0% |
| 25 | 2/12 → 0/12 | 1/4 → 0/4 | 0.42% → 0% |
| 15 | 9/12 → 0/12 | 3/4 → 0/4 | 7.58% → 0% |

With Ash, Simon and Celestia, adding level 15 Tess used to lower damage from 27,715 to 25,615. It now stays at 27,715. With Sophie also in the starting crew, adding Tess used to lower damage from 29,373 to 27,401. It now stays at 29,373.

## Additional checks

| Test | Lower total damage before | Lower total damage after |
|---|---:|---:|
| Level 1 reserve, one enemy | 13/16 | 0/16 |
| Level 15 reserve, two enemies | 8/16 | 0/16 |
| Level 15 reserve, three enemies | 8/16 | 0/16 |
| Armor and Break, Clean, Good and Miss inputs | 27/48 | 0/48 |
| Seeded critical hits and spread, one to three enemies | 21/48 | 0/48 |
| **Including the original 48** | **92/192** | **0/192** |

Four more comparisons lost damage on one enemy despite gaining overall. Across all 192 matched comparisons, losses on any enemy went from 96 to zero. Hit counts, stagger, charge and random stream positions matched the original runs. An additional 12 tests with two lower-level reserves and 12 with an enemy falling mid-cast passed on the updated build.

All 66 equal-level casts matched the original results at levels 30 and 50 against one, two and three enemies. In the [96 previously tested boss openings](team.json), 14 openings removed more HP, 82 were unchanged and none removed less. Wins stayed at 95/96.

## How the safeguard works

For each enemy, the game compares the current attack with the valid smaller crews formed by leaving out lower-level participants. Ash and the highest-level members stay in every comparison. The game rebuilds each hit list because a new fighter can take over another character's attacks. The comparison uses the original crew and enemy multipliers, the cast's timing, critical hits and spread, each striker's stats, the target's defenses and the point where Break occurs.

The final slash covers only a shortfall in direct damage. Everyone still participates. The move gains no extra hits, and the cost and recovery are unchanged. The comparison applies to the same combat conditions. Independent rolls, enemy-specific reactions, phase limits and remaining HP can still affect the HP actually removed in different fights.

The [regression job](../../../tools/audit/team-floor.js) runs with `node tools/audit.js tools/audit/team-floor.js out.json 2`. It checks individual enemies and the highlighted target's Clean preview when spread and random criticals are disabled and the enemies survive. The [before-and-after data](team-floor.json) include the 66 equal-level controls and 216 reserve checks. The earlier [balance study](README.md) remains the historical baseline.
