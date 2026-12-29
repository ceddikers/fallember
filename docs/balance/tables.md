# Campaign tables

All HP shares and win rates are percentages. A dash means no sample. All loss counts include failed runs. See [the interpretation and assumptions](README.md).

## Area attempts

Each cell is the number of clears. The last column gives the total denominator. Trials that use only some seeds have a smaller denominator.

| Test | A1 | A2 | A3 | A4 | A5 | A6 | Clears | Runs | % | Low | High | Gained | Lost | Paired p | Foe drift | Boon drift | Lineup drift |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| all | 7 | 11 | 9 | 9 | 11 | 11 | 58 | 96 | 60.42 | 50.41 | 69.62 | 7 | 14 | 0.1892 | 0 | 0 | 0 |
| base | 12 | 12 | 10 | 11 | 10 | 10 | 65 | 96 | 67.71 | 57.83 | 76.22 | 0 | 0 | 1 | 0 | 0 | 0 |
| break6 | 8 | 7 | 10 | 12 | 9 | 8 | 54 | 96 | 56.25 | 46.28 | 65.74 | 6 | 17 | 0.0347 | 0 | 0 | 0 |
| easy | 0 | 0 | 0 | 1 | 0 | 0 | 1 | 96 | 1.04 | 0.18 | 5.67 | 0 | 64 | 0 | 13 | 35 | 40 |
| expert | 16 | 16 | 16 | 16 | 16 | 16 | 96 | 96 | 100 | 96.15 | 100 | 31 | 0 | 0 | 62 | 75 | 79 |
| natural6 | 8 | 8 | 11 | 10 | 12 | 10 | 59 | 96 | 61.46 | 51.46 | 70.57 | 8 | 14 | 0.2863 | 37 | 46 | 48 |
| normals | 12 | 11 | 10 | 11 | 10 | 10 | 64 | 96 | 66.67 | 56.76 | 75.29 | 2 | 3 | 1 | 0 | 0 | 0 |
| pair | 7 | 7 | 10 | 10 | 9 | 10 | 53 | 96 | 55.21 | 45.25 | 64.76 | 6 | 18 | 0.0227 | 0 | 0 | 0 |
| perfect | 16 | 16 | 16 | 16 | 16 | 16 | 96 | 96 | 100 | 96.15 | 100 | 31 | 0 | 0 | 59 | 74 | 79 |
| refill | 11 | 13 | 10 | 15 | 11 | 14 | 74 | 96 | 77.08 | 67.73 | 84.35 | 14 | 5 | 0.0636 | 0 | 0 | 0 |
| rest | 11 | 12 | 9 | 11 | 10 | 8 | 61 | 96 | 63.54 | 53.57 | 72.48 | 1 | 5 | 0.2188 | 0 | 0 | 0 |
| saveUlt | 10 | 10 | 7 | 11 | 9 | 9 | 56 | 96 | 58.33 | 48.34 | 67.69 | 8 | 17 | 0.1078 | 0 | 0 | 0 |
| shops | 10 | 12 | 11 | 12 | 12 | 13 | 70 | 96 | 72.92 | 63.27 | 80.8 | 7 | 2 | 0.1797 | 35 | 61 | 33 |

## Independent checks

The second Break test used 16 new seeds per area. Potion priority and Whaler recovery use original seeds with the same build. Count consumables and Whaler outcomes only in overlapping fights.

| test | area | attempts | baseWins | wins | gained | lost | matched | basePotions | potions | whalers | baseWhalerWins | whalerWins |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| break6 | All | 96 | 60 | 64 | 8 | 4 | 931 | 10 | 11 | 13 | 13 | 13 |
| break6 | 1 | 16 | 8 | 7 | 0 | 1 | 150 | 4 | 5 | 0 | 0 | 0 |
| break6 | 2 | 16 | 8 | 12 | 5 | 1 | 179 | 3 | 2 | 0 | 0 | 0 |
| break6 | 3 | 16 | 11 | 10 | 1 | 2 | 146 | 2 | 4 | 0 | 0 | 0 |
| break6 | 4 | 16 | 15 | 15 | 0 | 0 | 186 | 0 | 0 | 0 | 0 | 0 |
| break6 | 5 | 16 | 8 | 9 | 1 | 0 | 136 | 0 | 0 | 13 | 13 | 13 |
| break6 | 6 | 16 | 10 | 11 | 1 | 0 | 134 | 1 | 0 | 0 | 0 | 0 |
| whaler | All | 16 | 10 | 9 | 1 | 2 | 143 | 0 | 0 | 15 | 13 | 13 |
| whaler | 5 | 16 | 10 | 9 | 1 | 2 | 143 | 0 | 0 | 15 | 13 | 13 |
| rescue | All | 96 | 65 | 64 | 14 | 15 | 807 | 3 | 301 | 14 | 12 | 12 |
| rescue | 1 | 16 | 12 | 10 | 0 | 2 | 139 | 2 | 59 | 0 | 0 | 0 |
| rescue | 2 | 16 | 12 | 10 | 1 | 3 | 171 | 1 | 46 | 0 | 0 | 0 |
| rescue | 3 | 16 | 10 | 11 | 4 | 3 | 130 | 0 | 45 | 0 | 0 | 0 |
| rescue | 4 | 16 | 11 | 10 | 3 | 4 | 118 | 0 | 49 | 0 | 0 | 0 |
| rescue | 5 | 16 | 10 | 11 | 3 | 2 | 122 | 0 | 37 | 14 | 12 | 12 |
| rescue | 6 | 16 | 10 | 12 | 3 | 1 | 127 | 0 | 65 | 0 | 0 | 0 |

## Act progression at 65%

Reached counts parties entering the act, including those defeated before its boss. Levels are Ash’s. Boss entry is front-line HP. The last three columns count defeats.

| Area | Act | Boss | Reached | Start Lv | Boss Lv | Entry | Faced | Won | Act clear % | Normal L | Elite L | Boss L |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | The Shell Beast | 16 | 1 | 1.73 | 84.47 | 15 | 15 | 93.75 | 0 | 1 | 0 |
| 1 | 2 | The Frozen Bearer | 15 | 3.07 | 3.92 | 88.15 | 13 | 12 | 80 | 0 | 2 | 1 |
| 1 | 3 | The Stranger | 12 | 5 | 5.92 | 87.75 | 12 | 12 | 100 | 0 | 0 | 0 |
| 2 | 4 | The Rival, round two | 16 | 7 | 7.06 | 95.25 | 16 | 16 | 100 | 0 | 0 | 0 |
| 2 | 5 | The Hunter's Nest | 16 | 8 | 9.06 | 95.31 | 16 | 16 | 100 | 0 | 0 | 0 |
| 2 | 6 | The Black Sun | 16 | 10 | 10.63 | 91.44 | 16 | 12 | 75 | 0 | 0 | 4 |
| 3 | 7 | The Rival, round three | 16 | 12 | 12.07 | 91.67 | 15 | 13 | 81.25 | 0 | 1 | 2 |
| 3 | 8 | The Giant's Hands | 13 | 13.31 | 13.92 | 90.5 | 12 | 10 | 76.92 | 0 | 1 | 2 |
| 3 | 9 | The Stranger | 10 | 14.8 | 15.9 | 85.6 | 10 | 10 | 100 | 0 | 0 | 0 |
| 4 | 10 | The Pilot | 16 | 18 | 18 | 89.57 | 14 | 14 | 87.5 | 0 | 2 | 0 |
| 4 | 11 | The Host | 14 | 19.07 | 20.07 | 84.5 | 14 | 12 | 85.71 | 0 | 0 | 2 |
| 4 | 12 | The Harbour Master | 12 | 21.08 | 21.92 | 82.67 | 12 | 11 | 91.67 | 0 | 0 | 1 |
| 5 | 13 | The Whaler | 16 | 23 | 23.07 | 89.67 | 15 | 13 | 81.25 | 0 | 1 | 2 |
| 5 | 14 | Brack | 13 | 24.08 | 24.75 | 90.33 | 12 | 12 | 92.31 | 0 | 1 | 0 |
| 5 | 15 | Nell | 12 | 25.58 | 26.6 | 85.9 | 10 | 10 | 83.33 | 1 | 1 | 0 |
| 6 | 16 | Hester | 16 | 28 | 28 | 94.47 | 15 | 14 | 87.5 | 1 | 0 | 1 |
| 6 | 17 | The Three at the Gate | 14 | 28.57 | 28.85 | 78.08 | 13 | 11 | 78.57 | 0 | 1 | 2 |
| 6 | 18 | The Stranger | 11 | 30 | 30 | 73.9 | 10 | 10 | 90.91 | 0 | 1 | 0 |

## Sustained encounters at 65%

Full uses rounded whole-party HP. Silent means no enemy move, untouched means no damage recorded by fight stats. HP and Focus include reserves. Averages include losses. Items and swaps are totals.

| area | kind | fights | defeats | full | silent | unhurt | inHP | outHP | frontIn | frontOut | damage | heal | party | enemy | ults | breaks | seconds | items | swaps |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| All | fight | 507 | 2 | 334 | 19 | 205 | 93.18 | 85.27 | 93.69 | 86.15 | 408.41 | 33.73 | 7.53 | 2.1 | 0.72 | 1.23 | 41.19 | 2 | 228 |
| All | elite | 191 | 12 | 71 | 1 | 11 | 86.21 | 61.42 | 87.07 | 59.3 | 1344.09 | 195.25 | 16.39 | 4.85 | 1.38 | 1.09 | 101.65 | 0 | 103 |
| All | boss | 240 | 17 | 70 | 0 | 1 | 86.55 | 58.19 | 88.26 | 56.49 | 1880.38 | 885.92 | 34.27 | 12.73 | 3.1 | 1.78 | 234.18 | 10 | 285 |
| 1 | fight | 73 | 0 | 45 | 3 | 25 | 92.85 | 87.85 | 92.49 | 87.52 | 100.15 | 34.25 | 6.32 | 2.34 | 0.82 | 1.38 | 35.19 | 0 | 1 |
| 1 | elite | 40 | 3 | 13 | 0 | 2 | 90.55 | 59.1 | 89.78 | 58.43 | 605.7 | 51.5 | 16.6 | 4.85 | 1.55 | 1.45 | 94.03 | 0 | 7 |
| 1 | boss | 40 | 1 | 17 | 0 | 1 | 86.53 | 46.4 | 86.65 | 44.7 | 1362.03 | 625.23 | 38.92 | 13.23 | 3.68 | 1.95 | 252 | 5 | 8 |
| 2 | fight | 138 | 0 | 94 | 4 | 49 | 96.85 | 90.33 | 98.1 | 91.42 | 184.13 | 38.5 | 9.5 | 2.86 | 1.09 | 1.7 | 48.13 | 0 | 108 |
| 2 | elite | 12 | 0 | 4 | 0 | 1 | 92.75 | 75 | 93.17 | 69 | 682.33 | 143.67 | 16.58 | 3.58 | 1.83 | 1.08 | 91.75 | 0 | 2 |
| 2 | boss | 48 | 4 | 15 | 0 | 0 | 92.9 | 57.27 | 94 | 56.29 | 1778.65 | 1086.88 | 42.92 | 14.67 | 3.54 | 1.96 | 260.21 | 4 | 47 |
| 3 | fight | 72 | 0 | 46 | 0 | 31 | 91.44 | 85.1 | 92.32 | 86.32 | 310.71 | 48.56 | 6.78 | 1.71 | 0.53 | 0.96 | 33.32 | 0 | 11 |
| 3 | elite | 38 | 2 | 17 | 0 | 4 | 86.92 | 68.18 | 86.63 | 65.68 | 1075.29 | 164.53 | 16.45 | 4.84 | 1.32 | 0.97 | 89.5 | 0 | 13 |
| 3 | boss | 37 | 4 | 13 | 0 | 0 | 86.95 | 65.16 | 89.65 | 67.65 | 1879.08 | 971.22 | 35.19 | 16.05 | 3.38 | 2.24 | 262.76 | 1 | 26 |
| 4 | fight | 83 | 0 | 51 | 5 | 38 | 92.12 | 85.71 | 90.11 | 83.67 | 362.01 | 33.34 | 6.59 | 1.65 | 0.46 | 0.95 | 40.06 | 2 | 12 |
| 4 | elite | 35 | 2 | 13 | 0 | 2 | 86.8 | 61.83 | 85.4 | 54.49 | 1615.6 | 269.37 | 15.49 | 5.49 | 1.09 | 0.97 | 108.94 | 0 | 12 |
| 4 | boss | 40 | 3 | 9 | 0 | 0 | 85.7 | 56.8 | 85.73 | 51.88 | 1875.4 | 482.98 | 25.15 | 10.05 | 1.73 | 1.38 | 185.78 | 0 | 19 |
| 5 | fight | 76 | 1 | 54 | 7 | 45 | 95.05 | 88.12 | 95.8 | 89.99 | 446.03 | 19.01 | 6.37 | 1.42 | 0.58 | 1.01 | 35.76 | 0 | 18 |
| 5 | elite | 32 | 3 | 11 | 1 | 2 | 86.19 | 58.72 | 90.75 | 59.47 | 1820.66 | 134.13 | 16.44 | 4.16 | 1.47 | 1 | 109.13 | 0 | 16 |
| 5 | boss | 37 | 2 | 10 | 0 | 0 | 85.49 | 60.89 | 88.86 | 62.16 | 1882.41 | 555.78 | 25.03 | 8.76 | 2.05 | 1.24 | 179 | 0 | 19 |
| 6 | fight | 65 | 1 | 44 | 0 | 17 | 86.86 | 67.89 | 89.28 | 71.94 | 1354.23 | 24.29 | 8.08 | 2.05 | 0.52 | 0.94 | 49.72 | 0 | 78 |
| 6 | elite | 34 | 2 | 13 | 0 | 0 | 77.44 | 53.91 | 80.47 | 54.56 | 2018.74 | 398.12 | 16.88 | 5.29 | 1.32 | 1 | 113.18 | 0 | 53 |
| 6 | boss | 38 | 3 | 6 | 0 | 0 | 80.13 | 63.82 | 83.45 | 57.63 | 2559.08 | 1569.03 | 36.16 | 13.24 | 4.16 | 1.89 | 259.37 | 0 | 166 |

## Heroes at 65%

Roster counts all appearances including the bench. Active counts starts of at least one action. Full counts a full ultimate at entry. Focus and charge are measured per appearance. Empty is the percentage of active appearances ending with no Focus. Spending includes drains.

| character | roster | active | actions | full | inOD | outOD | gainOD | spentOD | inFP | outFP | gainFP | spentFP | endEmpty |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Ash | 938 | 936 | 4438 | 154 | 57.92 | 62.17 | 65.23 | 60.98 | 3.45 | 2.93 | 6.57 | 7.1 | 16.88 |
| Sophie | 938 | 711 | 3137 | 146 | 55.02 | 59.64 | 41.72 | 37.1 | 3.03 | 3.35 | 5.41 | 5.09 | 11.95 |
| Simon | 878 | 643 | 3699 | 49 | 48.38 | 52.46 | 20.14 | 16.06 | 3.02 | 2.54 | 5.69 | 6.18 | 18.66 |
| Tess | 828 | 469 | 2298 | 100 | 43.33 | 49.12 | 37.3 | 31.52 | 2.42 | 2.27 | 4.28 | 4.44 | 23.67 |
| Celestia | 828 | 320 | 1599 | 20 | 18.43 | 21.75 | 14.31 | 10.99 | 2.33 | 2.73 | 3.61 | 3.2 | 10 |

## Recovery and ultimate generation at 65%

Road amounts are HP. Empty counts stops that restored no HP. Level gains and automatic recovery are tracked separately.

| source | count | used | waste | empty |
|---|---|---|---|---|
| well | 128 | 30679 | 94436 | 44 |
| level | 471 | 24540 | 0 | 15 |
| rest | 360 | 121872 | 270563 | 125 |
| sleep | 158 | 215592 | 365176 | 4 |
| stand | 146 | 15602 | 0 | 0 |
| after | 11 | 893 | 1207 | 0 |

| source | gain | share |
|---|---|---|
| warrior | 37049.65 | 23.05 |
| block | 16266.75 | 10.12 |
| echo | 22817.5 | 14.2 |
| break | 36728.29 | 22.85 |
| kill | 15673.23 | 9.75 |
| dancer | 2668.8 | 1.66 |
| marksman | 22375.5 | 13.92 |
| healer | 4828.7 | 3 |
| other | 2332.75 | 1.45 |

## Isolated opener and Whaler tests

All groups pools only the selected normal encounters. No action measures the targeted individual. Silent measures the entire enemy side. Peak streaks include free actions. KO counts fights ending with at least one party member down.

| enemy | test | n | wins | gained | lost | earlier | noActionPct | silentPct | enemyActions | damage | seconds | ko | partyPeak | enemyPeak | healed | benedictions | double | watching | bigOne |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| All groups | base | 270 | 269 | 0 | 0 | 0 | 34.44 | 0.37 | 2.88 | 555.78 | 43.08 | 19 | 6 | 3 | 24.39 | 1 | 0 | 0 | 0 |
| All groups | open | 270 | 270 | 1 | 0 | 270 | 0 | 0 | 3.42 | 658.9 | 44.84 | 19 | 7 | 3 | 12.56 | 0 | 0 | 0 | 0 |
| All groups | pace | 270 | 269 | 0 | 0 | 0 | 34.44 | 0.37 | 2.98 | 568.13 | 43.48 | 20 | 6 | 3 | 18.99 | 1 | 0 | 0 | 0 |
| All groups | normals | 270 | 269 | 1 | 1 | 270 | 0 | 0 | 3.49 | 677.16 | 44.98 | 18 | 6 | 3 | 27.56 | 1 | 0 | 0 | 0 |
| 5 · Two Storm Kites · early | base | 10 | 10 | 0 | 0 | 0 | 100 | 0 | 1.5 | 42.1 | 29.8 | 0 | 6 | 1 | 0 | 0 | 0 | 0 | 0 |
| 5 · Two Storm Kites · early | open | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 2.4 | 69.2 | 31.3 | 0 | 4 | 1 | 0 | 0 | 0 | 0 | 0 |
| 5 · Two Storm Kites · early | pace | 10 | 10 | 0 | 0 | 0 | 100 | 0 | 1.7 | 75.4 | 30.5 | 0 | 6 | 2 | 0 | 0 | 0 | 0 | 0 |
| 5 · Two Storm Kites · early | normals | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 2.6 | 102.5 | 32 | 0 | 4 | 2 | 0 | 0 | 0 | 0 | 0 |
| 5 · Kite and Ram · early | base | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 2.3 | 157.3 | 39.8 | 0 | 5 | 2 | 0 | 0 | 0 | 0 | 0 |
| 5 · Kite and Ram · early | open | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 2.3 | 187.3 | 39.6 | 0 | 5 | 1 | 0 | 0 | 0 | 0 | 0 |
| 5 · Kite and Ram · early | pace | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 2.5 | 188.1 | 41.9 | 0 | 5 | 2 | 0 | 0 | 0 | 0 | 0 |
| 5 · Kite and Ram · early | normals | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 2.4 | 182 | 40 | 0 | 5 | 1 | 0 | 0 | 0 | 0 | 0 |
| 5 · Rod Bearer and Kite · early | base | 10 | 10 | 0 | 0 | 0 | 20 | 0 | 2.6 | 42 | 37.6 | 0 | 5 | 2 | 0 | 0 | 0 | 0 | 0 |
| 5 · Rod Bearer and Kite · early | open | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 2.7 | 209.3 | 37.8 | 0 | 6 | 2 | 0 | 0 | 0 | 0 | 0 |
| 5 · Rod Bearer and Kite · early | pace | 10 | 10 | 0 | 0 | 0 | 20 | 0 | 2.6 | 63.3 | 38.1 | 0 | 5 | 2 | 0 | 0 | 0 | 0 | 0 |
| 5 · Rod Bearer and Kite · early | normals | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 2.7 | 226.1 | 38 | 0 | 5 | 2 | 0 | 0 | 0 | 0 | 0 |
| 5 · Gleaner and Kite · early | base | 10 | 10 | 0 | 0 | 0 | 100 | 0 | 1.1 | 24.9 | 23.9 | 0 | 4 | 2 | 0 | 0 | 0 | 0 | 0 |
| 5 · Gleaner and Kite · early | open | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 2.3 | 43.9 | 27.7 | 0 | 3 | 2 | 0 | 0 | 0 | 0 | 0 |
| 5 · Gleaner and Kite · early | pace | 10 | 10 | 0 | 0 | 0 | 100 | 0 | 1.1 | 24.9 | 23.9 | 0 | 4 | 2 | 0 | 0 | 0 | 0 | 0 |
| 5 · Gleaner and Kite · early | normals | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 2.3 | 43.9 | 27.7 | 0 | 3 | 2 | 0 | 0 | 0 | 0 | 0 |
| 5 · Cairn and Storm Kite · early | base | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 2.8 | 155.6 | 45.6 | 0 | 5 | 2 | 0 | 0 | 0 | 0 | 0 |
| 5 · Cairn and Storm Kite · early | open | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 3.1 | 262.5 | 46.7 | 0 | 5 | 2 | 0 | 0 | 0 | 0 | 0 |
| 5 · Cairn and Storm Kite · early | pace | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 2.9 | 196.2 | 46.2 | 0 | 5 | 2 | 0 | 0 | 0 | 0 | 0 |
| 5 · Cairn and Storm Kite · early | normals | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 3.3 | 312 | 48.2 | 0 | 5 | 2 | 0 | 0 | 0 | 0 | 0 |
| 5 · Three Storm Kites · late | base | 10 | 10 | 0 | 0 | 0 | 80 | 0 | 2.9 | 68.3 | 38.6 | 0 | 5 | 3 | 0 | 0 | 0 | 0 | 0 |
| 5 · Three Storm Kites · late | open | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 4 | 190.2 | 42.9 | 0 | 4 | 3 | 1.5 | 0 | 0 | 0 | 0 |
| 5 · Three Storm Kites · late | pace | 10 | 10 | 0 | 0 | 0 | 80 | 0 | 3.1 | 109.4 | 40.6 | 0 | 5 | 3 | 0 | 0 | 0 | 0 | 0 |
| 5 · Three Storm Kites · late | normals | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 4.1 | 204.3 | 42.4 | 0 | 3 | 3 | 5.1 | 0 | 0 | 0 | 0 |
| 5 · Ram, Kite and Jackal · late | base | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 4.1 | 230.4 | 50.5 | 0 | 5 | 3 | 5.1 | 0 | 0 | 0 | 0 |
| 5 · Ram, Kite and Jackal · late | open | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 5.1 | 414.4 | 60.3 | 1 | 6 | 3 | 0 | 0 | 0 | 0 | 0 |
| 5 · Ram, Kite and Jackal · late | pace | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 4.5 | 299.4 | 52.2 | 0 | 4 | 3 | 5.1 | 0 | 0 | 0 | 0 |
| 5 · Ram, Kite and Jackal · late | normals | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 5 | 474.1 | 57.8 | 1 | 6 | 3 | 3.1 | 0 | 0 | 0 | 0 |
| 5 · Rod Bearer and two Kites · late | base | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 3.8 | 110.4 | 46 | 0 | 4 | 3 | 0 | 0 | 0 | 0 | 0 |
| 5 · Rod Bearer and two Kites · late | open | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 4.3 | 248.8 | 47.4 | 0 | 4 | 3 | 0 | 0 | 0 | 0 | 0 |
| 5 · Rod Bearer and two Kites · late | pace | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 3.9 | 114.6 | 46.7 | 0 | 4 | 3 | 0 | 0 | 0 | 0 | 0 |
| 5 · Rod Bearer and two Kites · late | normals | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 4.4 | 279.8 | 48.2 | 0 | 4 | 3 | 0 | 0 | 0 | 0 | 0 |
| 5 · Gleaner, Ram and Kite · late | base | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 5.5 | 285.8 | 58.3 | 1 | 5 | 3 | 16.9 | 0 | 0 | 0 | 0 |
| 5 · Gleaner, Ram and Kite · late | open | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 6.4 | 261.8 | 62.3 | 1 | 5 | 3 | 4.1 | 0 | 0 | 0 | 0 |
| 5 · Gleaner, Ram and Kite · late | pace | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 5.4 | 250.9 | 58.3 | 0 | 5 | 3 | 4.6 | 0 | 0 | 0 | 0 |
| 5 · Gleaner, Ram and Kite · late | normals | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 6.4 | 279.3 | 63.3 | 1 | 5 | 3 | 4.1 | 0 | 0 | 0 | 0 |
| 6 · Whelp and Kite · early | base | 10 | 10 | 0 | 0 | 0 | 40 | 0 | 2.4 | 252.9 | 41.2 | 1 | 5 | 2 | 8.1 | 0 | 0 | 0 | 0 |
| 6 · Whelp and Kite · early | open | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 3.2 | 265 | 43.3 | 0 | 7 | 2 | 1.6 | 0 | 0 | 0 | 0 |
| 6 · Whelp and Kite · early | pace | 10 | 10 | 0 | 0 | 0 | 40 | 0 | 2.5 | 252.9 | 41.6 | 1 | 5 | 2 | 8.1 | 0 | 0 | 0 | 0 |
| 6 · Whelp and Kite · early | normals | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 3.4 | 265 | 43.1 | 0 | 5 | 2 | 1.6 | 0 | 0 | 0 | 0 |
| 6 · Whelp, Ram and Kite · late | base | 10 | 10 | 0 | 0 | 0 | 20 | 0 | 4.1 | 303.3 | 58.7 | 0 | 5 | 2 | 40 | 0 | 0 | 0 | 0 |
| 6 · Whelp, Ram and Kite · late | open | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 5.1 | 470.8 | 59.2 | 2 | 5 | 2 | 27.5 | 0 | 0 | 0 | 0 |
| 6 · Whelp, Ram and Kite · late | pace | 10 | 10 | 0 | 0 | 0 | 20 | 0 | 4.2 | 279.8 | 58.3 | 0 | 6 | 2 | 10 | 0 | 0 | 0 | 0 |
| 6 · Whelp, Ram and Kite · late | normals | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 5.3 | 373.1 | 61.2 | 1 | 5 | 2 | 48.3 | 0 | 0 | 0 | 0 |
| 8 · The Tithe Man and the Cold Blades · late | base | 10 | 10 | 0 | 0 | 0 | 30 | 0 | 2.9 | 325.8 | 35.7 | 0 | 5 | 2 | 0 | 0 | 0 | 0 | 0 |
| 8 · The Tithe Man and the Cold Blades · late | open | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 2.7 | 473.9 | 33.8 | 0 | 5 | 1 | 0 | 0 | 0 | 0 | 0 |
| 8 · The Tithe Man and the Cold Blades · late | pace | 10 | 10 | 0 | 0 | 0 | 30 | 0 | 3.1 | 393.8 | 37.3 | 0 | 4 | 2 | 0 | 0 | 0 | 0 | 0 |
| 8 · The Tithe Man and the Cold Blades · late | normals | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 2.7 | 473.9 | 33.8 | 0 | 5 | 1 | 0 | 0 | 0 | 0 | 0 |
| 8 · The Chain Gang and the Cold Blades · late | base | 10 | 10 | 0 | 0 | 0 | 60 | 0 | 2.1 | 392 | 31.9 | 1 | 4 | 2 | 5 | 0 | 0 | 0 | 0 |
| 8 · The Chain Gang and the Cold Blades · late | open | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 2.7 | 648.1 | 33.2 | 1 | 6 | 1 | 5 | 0 | 0 | 0 | 0 |
| 8 · The Chain Gang and the Cold Blades · late | pace | 10 | 10 | 0 | 0 | 0 | 60 | 0 | 2.1 | 392 | 31 | 1 | 3 | 2 | 5 | 0 | 0 | 0 | 0 |
| 8 · The Chain Gang and the Cold Blades · late | normals | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 2.7 | 648.1 | 33.2 | 1 | 6 | 1 | 5 | 0 | 0 | 0 | 0 |
| 9 · The Quiet and the Snuffer · late | base | 10 | 10 | 0 | 0 | 0 | 70 | 0 | 1.9 | 381.2 | 33.1 | 0 | 5 | 2 | 0 | 0 | 0 | 0 | 0 |
| 9 · The Quiet and the Snuffer · late | open | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 2.7 | 625.9 | 36.2 | 0 | 5 | 1 | 48.2 | 0 | 0 | 0 | 0 |
| 9 · The Quiet and the Snuffer · late | pace | 10 | 10 | 0 | 0 | 0 | 70 | 0 | 2.2 | 300 | 33.9 | 0 | 5 | 2 | 0 | 0 | 0 | 0 | 0 |
| 9 · The Quiet and the Snuffer · late | normals | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 2.7 | 625.9 | 36.2 | 0 | 5 | 1 | 48.2 | 0 | 0 | 0 | 0 |
| 9 · The Quiet and the Cantor · late | base | 10 | 10 | 0 | 0 | 0 | 10 | 0 | 3.5 | 377.1 | 40.6 | 0 | 4 | 2 | 30.2 | 0 | 0 | 0 | 0 |
| 9 · The Quiet and the Cantor · late | open | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 3 | 658.8 | 37.2 | 0 | 4 | 2 | 10.4 | 0 | 0 | 0 | 0 |
| 9 · The Quiet and the Cantor · late | pace | 10 | 10 | 0 | 0 | 0 | 10 | 0 | 3.2 | 370.2 | 38.3 | 0 | 3 | 2 | 23.6 | 0 | 0 | 0 | 0 |
| 9 · The Quiet and the Cantor · late | normals | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 3 | 658.8 | 37.2 | 0 | 4 | 2 | 10.4 | 0 | 0 | 0 | 0 |
| 9 · The Quiet and the Ring Walker · late | base | 10 | 10 | 0 | 0 | 0 | 20 | 0 | 2.7 | 577.7 | 33.5 | 0 | 4 | 2 | 78.6 | 0 | 0 | 0 | 0 |
| 9 · The Quiet and the Ring Walker · late | open | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 3 | 800 | 36.1 | 0 | 3 | 1 | 76.4 | 0 | 0 | 0 | 0 |
| 9 · The Quiet and the Ring Walker · late | pace | 10 | 10 | 0 | 0 | 0 | 20 | 0 | 2.8 | 728 | 35.7 | 0 | 4 | 2 | 114.2 | 0 | 0 | 0 | 0 |
| 9 · The Quiet and the Ring Walker · late | normals | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 3 | 849.9 | 36.5 | 0 | 3 | 1 | 76.4 | 0 | 0 | 0 | 0 |
| 11 · The Bell Boy and the Porter · late | base | 10 | 10 | 0 | 0 | 0 | 60 | 10 | 3.2 | 478.6 | 41.9 | 1 | 4 | 3 | 0 | 0 | 0 | 0 | 0 |
| 11 · The Bell Boy and the Porter · late | open | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 3.5 | 557.4 | 42.3 | 0 | 3 | 2 | 0 | 0 | 0 | 0 | 0 |
| 11 · The Bell Boy and the Porter · late | pace | 10 | 10 | 0 | 0 | 0 | 60 | 10 | 3.2 | 423.2 | 41.9 | 1 | 4 | 3 | 0 | 0 | 0 | 0 | 0 |
| 11 · The Bell Boy and the Porter · late | normals | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 3.5 | 511.4 | 41.6 | 0 | 2 | 2 | 0 | 0 | 0 | 0 | 0 |
| 11 · The Cook and the Porter · late | base | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 3.2 | 505.2 | 44.1 | 0 | 4 | 2 | 7.9 | 0 | 0 | 0 | 0 |
| 11 · The Cook and the Porter · late | open | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 3.3 | 380.3 | 44.1 | 0 | 4 | 2 | 0 | 0 | 0 | 0 | 0 |
| 11 · The Cook and the Porter · late | pace | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 3.2 | 505.2 | 44.1 | 0 | 4 | 2 | 7.9 | 0 | 0 | 0 | 0 |
| 11 · The Cook and the Porter · late | normals | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 3.4 | 400.8 | 42.3 | 0 | 5 | 2 | 0 | 0 | 0 | 0 | 0 |
| 11 · The Barber and the Porter · late | base | 10 | 10 | 0 | 0 | 0 | 30 | 0 | 3.5 | 383.7 | 42.9 | 0 | 4 | 2 | 0 | 0 | 0 | 0 | 0 |
| 11 · The Barber and the Porter · late | open | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 4.3 | 849.7 | 47.8 | 2 | 4 | 2 | 0 | 0 | 0 | 0 | 0 |
| 11 · The Barber and the Porter · late | pace | 10 | 10 | 0 | 0 | 0 | 30 | 0 | 3.9 | 534.3 | 44.2 | 2 | 4 | 3 | 0 | 0 | 0 | 0 | 0 |
| 11 · The Barber and the Porter · late | normals | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 4.4 | 563 | 46.8 | 1 | 4 | 2 | 0 | 0 | 0 | 0 | 0 |
| 13 · The Whaler · boss | base | 96 | 93 | 0 | 0 | 0 | 0 | 0 | 8.73 | 1482.09 | 165.63 | 25 | 7 | 4 | 21.45 | 0 | 0 | 19 | 89 |
| 13 · The Whaler · boss | whaler | 96 | 93 | 1 | 1 | 0 | 0 | 0 | 9.32 | 1670.8 | 170.42 | 31 | 7 | 3 | 31.31 | 1 | 0 | 23 | 92 |
| 13 · The Whaler · boss | rotate | 96 | 94 | 1 | 0 | 0 | 0 | 0 | 8.84 | 1513.14 | 166.18 | 24 | 7 | 3 | 48.04 | 0 | 0 | 0 | 89 |
| 14 · The Long and Short and the Spindle · late | base | 10 | 10 | 0 | 0 | 0 | 40 | 0 | 2.8 | 1397.2 | 43.7 | 2 | 6 | 2 | 17.5 | 0 | 0 | 0 | 0 |
| 14 · The Long and Short and the Spindle · late | open | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 3.2 | 1242.5 | 43.3 | 1 | 6 | 2 | 74.6 | 0 | 0 | 0 | 0 |
| 14 · The Long and Short and the Spindle · late | pace | 10 | 10 | 0 | 0 | 0 | 40 | 0 | 2.8 | 1469.7 | 41.6 | 2 | 6 | 2 | 17.5 | 0 | 0 | 0 | 0 |
| 14 · The Long and Short and the Spindle · late | normals | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 3.3 | 1203.7 | 42.9 | 1 | 6 | 2 | 74.6 | 0 | 0 | 0 | 0 |
| 14 · The Rank and the Spindle · late | base | 10 | 10 | 0 | 0 | 0 | 30 | 0 | 3.1 | 868.8 | 48.3 | 1 | 5 | 2 | 17.5 | 0 | 0 | 0 | 0 |
| 14 · The Rank and the Spindle · late | open | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 3.7 | 1103.1 | 46 | 2 | 5 | 2 | 0 | 0 | 0 | 0 | 0 |
| 14 · The Rank and the Spindle · late | pace | 10 | 10 | 0 | 0 | 0 | 30 | 0 | 3.4 | 637.8 | 49.2 | 1 | 5 | 2 | 17.5 | 0 | 0 | 0 | 0 |
| 14 · The Rank and the Spindle · late | normals | 10 | 9 | 0 | 1 | 10 | 0 | 0 | 3.7 | 1429.2 | 44.7 | 3 | 5 | 2 | 0 | 0 | 0 | 0 | 0 |
| 14 · An Albatross and the Spindle · late | base | 10 | 10 | 0 | 0 | 0 | 50 | 0 | 2 | 112.5 | 39.7 | 0 | 4 | 2 | 0 | 0 | 0 | 0 | 0 |
| 14 · An Albatross and the Spindle · late | open | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 3.2 | 710.8 | 46.6 | 1 | 4 | 2 | 53.3 | 0 | 0 | 0 | 0 |
| 14 · An Albatross and the Spindle · late | pace | 10 | 10 | 0 | 0 | 0 | 50 | 0 | 2.3 | 170.8 | 42 | 0 | 4 | 2 | 0 | 0 | 0 | 0 | 0 |
| 14 · An Albatross and the Spindle · late | normals | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 3.1 | 529.8 | 45.4 | 0 | 4 | 2 | 7 | 0 | 0 | 0 | 0 |
| 15 · The Clockwork and the Spindle · late | base | 10 | 9 | 0 | 0 | 0 | 40 | 0 | 2.8 | 1121 | 45.1 | 2 | 6 | 2 | 8 | 0 | 0 | 0 | 0 |
| 15 · The Clockwork and the Spindle · late | open | 10 | 10 | 1 | 0 | 10 | 0 | 0 | 3.6 | 1167 | 46.3 | 2 | 6 | 2 | 13 | 0 | 0 | 0 | 0 |
| 15 · The Clockwork and the Spindle · late | pace | 10 | 9 | 0 | 0 | 0 | 40 | 0 | 2.9 | 1147.3 | 44.1 | 2 | 6 | 2 | 8 | 0 | 0 | 0 | 0 |
| 15 · The Clockwork and the Spindle · late | normals | 10 | 10 | 1 | 0 | 10 | 0 | 0 | 3.6 | 1167 | 46.4 | 2 | 6 | 2 | 13 | 0 | 0 | 0 | 0 |
| 17 · The Struck and the Unseen · late | base | 10 | 10 | 0 | 0 | 0 | 70 | 0 | 2 | 1071.2 | 42.2 | 1 | 4 | 2 | 3.9 | 0 | 0 | 0 | 0 |
| 17 · The Struck and the Unseen · late | open | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 2.6 | 1156.7 | 41.3 | 2 | 4 | 1 | 0 | 0 | 0 | 0 | 0 |
| 17 · The Struck and the Unseen · late | pace | 10 | 10 | 0 | 0 | 0 | 70 | 0 | 2 | 1071.2 | 42.2 | 1 | 4 | 2 | 3.9 | 0 | 0 | 0 | 0 |
| 17 · The Struck and the Unseen · late | normals | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 2.6 | 1155.1 | 40.9 | 2 | 5 | 2 | 0 | 0 | 0 | 0 | 0 |
| 17 · The Unseen and the Sidewinder · late | base | 10 | 10 | 0 | 0 | 0 | 40 | 0 | 2.3 | 1538.3 | 44.9 | 3 | 4 | 3 | 10 | 0 | 0 | 0 | 0 |
| 17 · The Unseen and the Sidewinder · late | open | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 3.1 | 1705.2 | 54.9 | 1 | 4 | 2 | 0 | 0 | 0 | 0 | 0 |
| 17 · The Unseen and the Sidewinder · late | pace | 10 | 10 | 0 | 0 | 0 | 40 | 0 | 2.3 | 1538.3 | 44.9 | 3 | 4 | 3 | 10 | 0 | 0 | 0 | 0 |
| 17 · The Unseen and the Sidewinder · late | normals | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 3.1 | 1666.7 | 54.6 | 1 | 3 | 2 | 0 | 0 | 0 | 0 | 0 |
| 18 · The Skylark over the Tiger · late | base | 10 | 10 | 0 | 0 | 0 | 10 | 0 | 3.3 | 2011.7 | 62.6 | 4 | 6 | 2 | 132.5 | 0 | 0 | 0 | 0 |
| 18 · The Skylark over the Tiger · late | open | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 3.4 | 1630.9 | 61.4 | 3 | 5 | 2 | 5.9 | 0 | 0 | 0 | 0 |
| 18 · The Skylark over the Tiger · late | pace | 10 | 10 | 0 | 0 | 0 | 10 | 0 | 3.3 | 2011.7 | 62.3 | 4 | 6 | 2 | 0 | 0 | 0 | 0 | 0 |
| 18 · The Skylark over the Tiger · late | normals | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 3.6 | 1645.1 | 62.3 | 4 | 5 | 2 | 0 | 0 | 0 | 0 | 0 |
| 18 · The Tiger and the Sun Dogs · late | base | 10 | 10 | 0 | 0 | 0 | 10 | 0 | 3.4 | 1791.1 | 63 | 2 | 6 | 2 | 277.3 | 1 | 0 | 0 | 0 |
| 18 · The Tiger and the Sun Dogs · late | open | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 3.5 | 1456.9 | 61.6 | 0 | 4 | 2 | 17.6 | 0 | 0 | 0 | 0 |
| 18 · The Tiger and the Sun Dogs · late | pace | 10 | 10 | 0 | 0 | 0 | 10 | 0 | 3.4 | 1791.1 | 63 | 2 | 6 | 2 | 277.3 | 1 | 0 | 0 | 0 |
| 18 · The Tiger and the Sun Dogs · late | normals | 10 | 10 | 0 | 0 | 10 | 0 | 0 | 4 | 2012.9 | 67.8 | 0 | 4 | 2 | 447.4 | 1 | 0 | 0 | 0 |

## First moves on fresh seeds

Partial shortens only the selected individual’s opening wait by 15% with a floor just after the first hero. Open uses that floor. Empty counts an untargeted glide or gale as the first action.

| enemy | test | n | earlier | noActionPct | empty | damage | unhurt | ko | seconds | starts |
|---|---|---|---|---|---|---|---|---|---|---|
| Two Storm Kites | base | 32 | 0 | 78.13 | 6 | 57.91 | 78.13 | 0 | 27.5 | none ×25, ktGlide ×1, kgGlideEmpty ×6 |
| Two Storm Kites | partial | 32 | 32 | 78.13 | 6 | 57.91 | 78.13 | 0 | 27.5 | none ×25, ktGlide ×1, kgGlideEmpty ×6 |
| Two Storm Kites | open | 32 | 32 | 21.88 | 17 | 71.91 | 71.88 | 0 | 27.78 | ktGlide ×8, none ×7, kgGlideEmpty ×17 |
| Gleaner and Kite | base | 32 | 0 | 87.5 | 4 | 36.53 | 53.13 | 0 | 25.81 | none ×28, kgGlideEmpty ×4 |
| Gleaner and Kite | partial | 32 | 32 | 87.5 | 4 | 36.53 | 53.13 | 0 | 25.84 | none ×28, kgGlideEmpty ×4 |
| Gleaner and Kite | open | 32 | 32 | 21.88 | 20 | 66.03 | 50 | 0 | 27.63 | kgGlideEmpty ×20, ktGlide ×5, none ×7 |
| The Oil Man and the Line Walker | base | 32 | 0 | 84.38 | 0 | 234.91 | 62.5 | 0 | 37.03 | none ×27, oilTop ×5 |
| The Oil Man and the Line Walker | partial | 32 | 32 | 78.13 | 0 | 316.16 | 56.25 | 1 | 38.06 | none ×25, oilTop ×7 |
| The Oil Man and the Line Walker | open | 32 | 32 | 0 | 0 | 482.22 | 46.88 | 1 | 42.97 | oilTop ×32 |
| The Rank and the Spindle | base | 32 | 0 | 46.88 | 0 | 713.81 | 50 | 2 | 42.59 | none ×15, spdWrap ×17 |
| The Rank and the Spindle | partial | 32 | 32 | 46.88 | 0 | 767.06 | 40.63 | 1 | 43.13 | none ×15, spdWrap ×17 |
| The Rank and the Spindle | open | 32 | 32 | 0 | 0 | 1056.22 | 15.63 | 3 | 43.44 | spdWrap ×32 |

## Paired effects by encounter type

Variant minus baseline, limited to overlapping positions with matching encounter name and act. Only the locked comparisons also enforce the same party, equipment, levels, boons, skill loadout and random stream starts. Flips count changes in outcome, sequence counts different lists of action IDs. Front is starting front-line HP in percentage points.

| test | kind | n | flips | sequence | front | frontOut | damage | enemy | party | ults | breaks | t |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| all | fight | 470 | 3 | 260 | -1.28 | -0.22 | 21.83 | 0.11 | 0.04 | -0.03 | 0.01 | 0.35 |
| all | elite | 171 | 5 | 102 | -0.3 | 2.38 | -131.18 | -0.09 | 0.14 | -0.08 | 0.01 | 0.36 |
| all | boss | 227 | 19 | 185 | -2.33 | -0.89 | 105.38 | 0.4 | 0.26 | -0.1 | -0.03 | 2.98 |
| break6 | fight | 476 | 4 | 213 | -0.68 | -0.23 | 28.33 | 0.02 | 0.05 | 0.01 | -0.01 | 0.27 |
| break6 | elite | 173 | 7 | 91 | -0.65 | 0.99 | -5.83 | -0.09 | -0.1 | -0.03 | 0.01 | -0.94 |
| break6 | boss | 224 | 19 | 153 | -0.37 | -0.89 | 77.65 | 0.58 | 0.54 | -0.18 | -0.02 | 5.69 |
| normals | fight | 496 | 0 | 127 | -0.41 | -0.49 | 24.78 | 0.08 | -0.11 | 0 | 0 | 0.1 |
| normals | elite | 189 | 2 | 24 | -0.2 | 1.04 | -27.96 | -0.01 | 0.05 | -0.01 | 0 | -0.05 |
| normals | boss | 236 | 6 | 55 | -1.3 | -0.43 | -32.42 | -0.1 | -0.53 | 0.05 | 0.01 | -1.75 |
| pair | fight | 471 | 3 | 213 | -0.77 | -0.3 | 25.76 | 0 | 0.07 | -0.01 | -0.01 | 0.36 |
| pair | elite | 171 | 6 | 92 | -1.4 | 1.09 | -74.97 | -0.04 | 0.05 | -0.01 | 0.01 | -0.11 |
| pair | boss | 225 | 21 | 162 | -1.69 | -2.31 | 122.68 | 0.73 | 0.63 | -0.2 | -0.01 | 6.85 |
| refill | fight | 495 | 1 | 177 | 6.23 | 4.69 | 12.08 | 0.01 | 0.03 | -0.02 | 0.01 | 0.11 |
| refill | elite | 188 | 9 | 99 | 12.7 | 8.31 | -8.82 | -0.18 | 0.19 | 0.02 | 0.03 | -0.6 |
| refill | boss | 235 | 13 | 136 | 11.23 | 3.7 | 11.71 | -0.16 | 0.23 | -0.04 | 0 | 1.11 |
| rest | fight | 499 | 0 | 35 | -0.04 | 0.24 | 19.01 | 0 | 0.01 | -0.01 | 0 | -0.09 |
| rest | elite | 185 | 3 | 12 | -0.33 | -1.19 | 36.45 | 0.06 | -0.02 | 0.01 | 0 | 0.05 |
| rest | boss | 235 | 5 | 36 | -1.32 | -0.82 | 12.85 | 0.07 | -0.07 | 0 | 0 | 0.49 |
| saveUlt | fight | 465 | 2 | 251 | -1.85 | -1.78 | 55.45 | 0.25 | 0.89 | -0.69 | 0.1 | 3.17 |
| saveUlt | elite | 173 | 8 | 98 | -2.94 | -1.91 | -56.98 | -0.25 | -0.86 | 0.35 | 0.01 | -3.55 |
| saveUlt | boss | 221 | 20 | 121 | -1.69 | -2.51 | 69.75 | 0.25 | -0.04 | 0.32 | -0.02 | 1.46 |

## Paired effects by hero

Mean change per common roster appearance. OD is entry charge. HP, hurt and heal are raw HP. Party members can start on the bench.

| test | character | n | od | odGain | odSpent | hp | hurt | heal | fSpent |
|---|---|---|---|---|---|---|---|---|---|
| all | Ash | 868 | -0.14 | -1.68 | -2.42 | -15.45 | 0.96 | 5.88 | -0.03 |
| all | Sophie | 868 | -2.58 | -1.4 | -1.81 | -2.53 | 4.61 | 2.36 | 0 |
| all | Simon | 808 | -2.23 | -1.17 | -1.36 | 4.49 | 3.6 | 5.51 | 0.1 |
| all | Tess | 762 | 0 | -0.44 | -0.66 | 9.31 | -4.86 | -1.11 | 0.08 |
| all | Celestia | 762 | 3.09 | -0.49 | -0.26 | 0.57 | 13.13 | 6.02 | -0.02 |
| break6 | Ash | 873 | 0.01 | -2.12 | -2.29 | -4.32 | 7.2 | 5.52 | -0.03 |
| break6 | Sophie | 873 | -1.49 | -1.46 | -1.57 | -2.22 | 5.83 | 3.73 | 0 |
| break6 | Simon | 813 | -2.79 | -0.77 | -0.49 | 8.01 | 8.04 | 8.5 | 0.23 |
| break6 | Tess | 767 | -0.36 | -1.52 | -1.17 | 2.97 | -6.09 | -1.61 | -0.1 |
| break6 | Celestia | 767 | 1.78 | 0.34 | 0.78 | 1.96 | 15.14 | 9.95 | 0.03 |
| normals | Ash | 921 | 0.02 | -0.01 | 0.43 | -6.27 | 0.77 | 2.05 | -0.04 |
| normals | Sophie | 921 | -0.4 | 0.21 | 0.33 | 2.43 | -0.16 | 1.46 | 0.04 |
| normals | Simon | 861 | -0.61 | 0.15 | 0.35 | -0.41 | 3.22 | 2.34 | 0.06 |
| normals | Tess | 811 | 1.22 | -0.34 | -0.62 | -1.42 | 0.55 | -0.77 | 0.05 |
| normals | Celestia | 811 | -0.44 | -0.52 | -0.25 | 0.78 | -3.54 | 0.73 | 0.04 |
| pair | Ash | 867 | 0.15 | -1.97 | -2.54 | -14.24 | 8.09 | 10.35 | 0.01 |
| pair | Sophie | 867 | -0.98 | -0.79 | -1 | -6.72 | 6.55 | 5.38 | 0.1 |
| pair | Simon | 807 | -3.38 | -0.65 | -0.5 | 3.85 | 9.11 | 12.4 | 0.31 |
| pair | Tess | 761 | -0.68 | -2.34 | -2.37 | 6.04 | -4.41 | -3.61 | -0.04 |
| pair | Celestia | 761 | 1.41 | -0.17 | 0.13 | -0.21 | 12.67 | 5.89 | 0.06 |
| refill | Ash | 918 | 0.31 | -0.89 | -0.98 | 101.57 | 13.6 | -30.05 | -0.04 |
| refill | Sophie | 918 | -0.05 | 1.52 | 1.42 | 78.54 | 16.55 | -11.25 | 0.15 |
| refill | Simon | 858 | 0.89 | 1.05 | 1.28 | 104.2 | 10.37 | -8.91 | 0.41 |
| refill | Tess | 808 | 0.33 | -2.13 | -2.35 | 72.49 | -7.75 | -16.44 | -0.18 |
| refill | Celestia | 808 | -0.1 | -2.81 | -1.61 | 59.73 | -3.41 | -21.31 | -0.21 |
| rest | Ash | 919 | -0.07 | 0.34 | 0.44 | -5.28 | 3.01 | 4.7 | -0.01 |
| rest | Sophie | 919 | -0.44 | -0.11 | 0.11 | -5.71 | 1.33 | -0.93 | -0.06 |
| rest | Simon | 859 | 0.07 | 0.04 | -0.12 | -4.54 | 1.76 | 2.21 | 0.06 |
| rest | Tess | 809 | 0.02 | -1.19 | -1.61 | 0.09 | -2.65 | 0.75 | -0.04 |
| rest | Celestia | 809 | -0.02 | 0.13 | 0.12 | 1.56 | 8.82 | 7.68 | 0.02 |
| saveUlt | Ash | 859 | 7.79 | -7.83 | -8.85 | -16.27 | 14.63 | 4.01 | 0.25 |
| saveUlt | Sophie | 859 | 8.42 | -6.1 | -6.4 | -8.47 | 12.8 | 6.13 | 0.05 |
| saveUlt | Simon | 799 | 2.43 | -2.55 | -2.13 | -10.26 | 9.2 | 5.2 | 0.15 |
| saveUlt | Tess | 753 | 4.08 | -4.14 | -4.74 | 4.48 | -0.82 | 0.16 | 0.2 |
| saveUlt | Celestia | 753 | 1.86 | 0.3 | 0 | -2.67 | 1.7 | 1.23 | 0.01 |

## Seeds where a change reversed the area result

The encounter at the end of each attempt may be much later than the first difference. Inspect the fight and action logs in attempts.json.gz.

| test | area | seed | base | win | baselineEnd | end | shared | differentFoes |
|---|---|---|---|---|---|---|---|---|
| all | 1 | 2581 | true | false | The Stranger | The Frozen Bearer | 11 | false |
| all | 1 | 3378 | true | false | The Stranger | The Stranger | 11 | false |
| all | 1 | 9754 | true | false | The Stranger | The Frozen Bearer | 5 | false |
| all | 1 | 12145 | true | false | The Stranger | The Frozen Bearer | 6 | false |
| all | 1 | 12942 | true | false | The Stranger | The Frozen Bearer | 5 | false |
| all | 2 | 1784 | true | false | The Black Sun | The Black Sun | 15 | false |
| all | 2 | 4175 | false | true | The Black Sun | The Black Sun | 13 | false |
| all | 2 | 7363 | true | false | The Black Sun | The Black Sun | 11 | false |
| all | 3 | 1784 | false | true | The Giant's Hands | The Stranger | 7 | false |
| all | 3 | 8957 | true | false | The Stranger | The Rival, round three | 3 | false |
| all | 3 | 9754 | true | false | The Stranger | The Giant's Hands | 7 | false |
| all | 4 | 2581 | true | false | The Harbour Master | The Pilot | 5 | false |
| all | 4 | 4972 | true | false | The Harbour Master | The Host | 6 | false |
| all | 4 | 8160 | false | true | The Harbour Master | The Harbour Master | 10 | false |
| all | 4 | 9754 | true | false | The Harbour Master | The Harbour Master | 12 | false |
| all | 5 | 2581 | true | false | Nell | Brack | 8 | false |
| all | 5 | 7363 | false | true | The Morays and the Wrong Light | Nell | 6 | false |
| all | 5 | 10551 | false | true | The Glassblower | Nell | 8 | false |
| all | 6 | 2581 | false | true | The Flock and the Orcas | The Stranger | 4 | false |
| all | 6 | 3378 | false | true | The Colossus Nobody's Seen | The Stranger | 6 | false |
| all | 6 | 13739 | true | false | The Stranger | The Three at the Gate | 9 | false |
| break6 | 1 | 2581 | true | false | The Stranger | The Frozen Bearer | 11 | false |
| break6 | 1 | 9754 | true | false | The Stranger | The Frozen Bearer | 5 | false |
| break6 | 1 | 12145 | true | false | The Stranger | The Frozen Bearer | 6 | false |
| break6 | 1 | 12942 | true | false | The Stranger | The Frozen Bearer | 5 | false |
| break6 | 2 | 1784 | true | false | The Black Sun | The Black Sun | 15 | false |
| break6 | 2 | 2581 | true | false | The Black Sun | The Hunter's Nest | 7 | false |
| break6 | 2 | 5769 | true | false | The Black Sun | The Black Sun | 12 | false |
| break6 | 2 | 10551 | true | false | The Black Sun | The Black Sun | 14 | false |
| break6 | 2 | 11348 | true | false | The Black Sun | The Black Sun | 11 | false |
| break6 | 3 | 1784 | false | true | The Giant's Hands | The Stranger | 7 | false |
| break6 | 3 | 2581 | false | true | The Rival, round three | The Stranger | 5 | false |
| break6 | 3 | 3378 | true | false | The Stranger | The Stranger | 13 | false |
| break6 | 3 | 8957 | true | false | The Stranger | The Rival, round three | 3 | false |
| break6 | 4 | 4972 | true | false | The Harbour Master | The Host | 6 | false |
| break6 | 4 | 6566 | false | true | The Host | The Harbour Master | 6 | false |
| break6 | 4 | 8160 | false | true | The Harbour Master | The Harbour Master | 10 | false |
| break6 | 5 | 4175 | true | false | Nell | The Glassblower | 8 | false |
| break6 | 5 | 10551 | false | true | The Glassblower | Nell | 8 | false |
| break6 | 5 | 12942 | true | false | Nell | The Shadow Player | 9 | false |
| break6 | 6 | 2581 | false | true | The Flock and the Orcas | The Stranger | 4 | false |
| break6 | 6 | 8957 | true | false | The Stranger | The Colossus Nobody's Seen | 6 | false |
| break6 | 6 | 9754 | true | false | The Stranger | Your Own Shadows | 10 | false |
| break6 | 6 | 13739 | true | false | The Stranger | The Three at the Gate | 9 | false |
| natural6 | 1 | 2581 | true | false | The Stranger | The Frozen Bearer | 11 | false |
| natural6 | 1 | 9754 | true | false | The Stranger | The Frozen Bearer | 5 | false |
| natural6 | 1 | 12145 | true | false | The Stranger | The Frozen Bearer | 6 | false |
| natural6 | 1 | 12942 | true | false | The Stranger | The Frozen Bearer | 5 | false |
| natural6 | 2 | 2581 | true | false | The Black Sun | The Black Sun | 10 | true |
| natural6 | 2 | 5769 | true | false | The Black Sun | The Black Sun | 12 | true |
| natural6 | 2 | 7363 | true | false | The Black Sun | The Black Sun | 11 | false |
| natural6 | 2 | 11348 | true | false | The Black Sun | The Black Sun | 11 | false |
| natural6 | 3 | 1784 | false | true | The Giant's Hands | The Stranger | 7 | false |
| natural6 | 3 | 2581 | false | true | The Rival, round three | The Stranger | 5 | false |
| natural6 | 3 | 6566 | false | true | The Giant's Hands | The Stranger | 8 | false |
| natural6 | 3 | 8957 | true | false | The Stranger | The Rival, round three | 3 | false |
| natural6 | 3 | 9754 | true | false | The Stranger | The Giant's Hands | 7 | true |
| natural6 | 4 | 4972 | true | false | The Harbour Master | The Host | 6 | false |
| natural6 | 4 | 8160 | false | true | The Harbour Master | The Harbour Master | 10 | true |
| natural6 | 4 | 8957 | true | false | The Harbour Master | The Harbour Master | 12 | true |
| natural6 | 5 | 7363 | false | true | The Morays and the Wrong Light | Nell | 6 | true |
| natural6 | 5 | 10551 | false | true | The Glassblower | Nell | 8 | true |
| natural6 | 6 | 2581 | false | true | The Flock and the Orcas | The Stranger | 4 | false |
| natural6 | 6 | 3378 | false | true | The Colossus Nobody's Seen | The Stranger | 6 | true |
| natural6 | 6 | 8957 | true | false | The Stranger | The Three at the Gate | 7 | true |
| natural6 | 6 | 9754 | true | false | The Stranger | Your Own Shadows | 10 | false |
| normals | 2 | 1784 | true | false | The Black Sun | The Hunter's Nest | 11 | false |
| normals | 2 | 5769 | true | false | The Black Sun | The Black Sun | 12 | false |
| normals | 2 | 12942 | false | true | The Black Sun | The Black Sun | 12 | false |
| normals | 3 | 3378 | true | false | The Stranger | The Giant's Hands | 8 | false |
| normals | 3 | 13739 | false | true | The Surveyor | The Stranger | 8 | false |
| pair | 1 | 2581 | true | false | The Stranger | The Frozen Bearer | 11 | false |
| pair | 1 | 3378 | true | false | The Stranger | The Stranger | 11 | false |
| pair | 1 | 9754 | true | false | The Stranger | The Frozen Bearer | 5 | false |
| pair | 1 | 12145 | true | false | The Stranger | The Frozen Bearer | 6 | false |
| pair | 1 | 12942 | true | false | The Stranger | The Frozen Bearer | 5 | false |
| pair | 2 | 1784 | true | false | The Black Sun | The Black Sun | 15 | false |
| pair | 2 | 2581 | true | false | The Black Sun | The Hunter's Nest | 7 | false |
| pair | 2 | 4972 | true | false | The Black Sun | The Black Sun | 13 | false |
| pair | 2 | 5769 | true | false | The Black Sun | The Black Sun | 12 | false |
| pair | 2 | 8957 | false | true | The Black Sun | The Black Sun | 12 | false |
| pair | 2 | 10551 | true | false | The Black Sun | The Black Sun | 14 | false |
| pair | 2 | 11348 | true | false | The Black Sun | The Black Sun | 11 | false |
| pair | 3 | 1784 | false | true | The Giant's Hands | The Stranger | 7 | false |
| pair | 3 | 8957 | true | false | The Stranger | The Rival, round three | 3 | false |
| pair | 4 | 2581 | true | false | The Harbour Master | The Pilot | 5 | false |
| pair | 4 | 4972 | true | false | The Harbour Master | The Host | 6 | false |
| pair | 4 | 8160 | false | true | The Harbour Master | The Harbour Master | 10 | false |
| pair | 5 | 4175 | true | false | Nell | The Glassblower | 8 | false |
| pair | 5 | 10551 | false | true | The Glassblower | Nell | 8 | false |
| pair | 5 | 12942 | true | false | Nell | The Shadow Player | 9 | false |
| pair | 6 | 2581 | false | true | The Flock and the Orcas | The Stranger | 4 | false |
| pair | 6 | 3378 | false | true | The Colossus Nobody's Seen | The Stranger | 6 | false |
| pair | 6 | 8957 | true | false | The Stranger | The Three at the Gate | 7 | false |
| pair | 6 | 13739 | true | false | The Stranger | The Three at the Gate | 9 | false |
| refill | 1 | 1784 | true | false | The Stranger | The Stranger | 11 | false |
| refill | 1 | 6566 | true | false | The Stranger | Elite: The Thing on the Roof | 10 | false |
| refill | 1 | 13739 | false | true | Elite: The White Stag | The Stranger | 7 | false |
| refill | 2 | 4175 | false | true | The Black Sun | The Black Sun | 13 | false |
| refill | 2 | 5769 | true | false | The Black Sun | The Black Sun | 12 | false |
| refill | 2 | 8957 | false | true | The Black Sun | The Black Sun | 12 | false |
| refill | 3 | 6566 | false | true | The Giant's Hands | The Stranger | 8 | false |
| refill | 3 | 8160 | true | false | The Stranger | The Giant's Hands | 4 | false |
| refill | 4 | 4175 | false | true | The Host | The Harbour Master | 5 | false |
| refill | 4 | 5769 | false | true | The Figurehead | The Harbour Master | 2 | false |
| refill | 4 | 6566 | false | true | The Host | The Harbour Master | 6 | false |
| refill | 4 | 7363 | true | false | The Harbour Master | The Host | 5 | false |
| refill | 4 | 8160 | false | true | The Harbour Master | The Harbour Master | 10 | false |
| refill | 4 | 12145 | false | true | The Heron | The Harbour Master | 3 | false |
| refill | 5 | 12145 | false | true | The Eight | Nell | 3 | false |
| refill | 6 | 2581 | false | true | The Flock and the Orcas | The Stranger | 4 | false |
| refill | 6 | 3378 | false | true | The Colossus Nobody's Seen | The Stranger | 6 | false |
| refill | 6 | 4972 | false | true | The Three at the Gate | The Stranger | 6 | false |
| refill | 6 | 11348 | false | true | The Ringer | The Stranger | 11 | false |
| rest | 1 | 12145 | true | false | The Stranger | The Stranger | 14 | false |
| rest | 3 | 1784 | false | true | The Giant's Hands | The Stranger | 7 | false |
| rest | 3 | 3378 | true | false | The Stranger | The Stranger | 13 | false |
| rest | 3 | 8957 | true | false | The Stranger | The Giant's Hands | 7 | false |
| rest | 6 | 8957 | true | false | The Stranger | The Colossus Nobody's Seen | 6 | false |
| rest | 6 | 9754 | true | false | The Stranger | Nine Faces | 5 | false |
| saveUlt | 1 | 2581 | true | false | The Stranger | The Frozen Bearer | 11 | false |
| saveUlt | 1 | 4175 | true | false | The Stranger | The Stranger | 9 | false |
| saveUlt | 1 | 8160 | true | false | The Stranger | The Frozen Bearer | 5 | false |
| saveUlt | 1 | 11348 | false | true | Elite: The White Stag | The Stranger | 6 | false |
| saveUlt | 2 | 1784 | true | false | The Black Sun | The Black Sun | 15 | false |
| saveUlt | 2 | 3378 | false | true | The Black Sun | The Black Sun | 13 | false |
| saveUlt | 2 | 4175 | false | true | The Black Sun | The Black Sun | 13 | false |
| saveUlt | 2 | 5769 | true | false | The Black Sun | The Black Sun | 12 | false |
| saveUlt | 2 | 6566 | true | false | The Black Sun | The Rival, round two | 4 | false |
| saveUlt | 2 | 8160 | true | false | The Black Sun | The Rival, round two | 4 | false |
| saveUlt | 2 | 11348 | true | false | The Black Sun | The Black Sun | 11 | false |
| saveUlt | 2 | 12942 | false | true | The Black Sun | The Black Sun | 12 | false |
| saveUlt | 3 | 3378 | true | false | The Stranger | The Giant's Hands | 8 | false |
| saveUlt | 3 | 4175 | true | false | The Stranger | The Giant's Hands | 5 | false |
| saveUlt | 3 | 8957 | true | false | The Stranger | The Giant's Hands | 7 | false |
| saveUlt | 4 | 2581 | true | false | The Harbour Master | The Pilot | 5 | false |
| saveUlt | 4 | 4972 | true | false | The Harbour Master | The Host | 6 | false |
| saveUlt | 4 | 6566 | false | true | The Host | The Harbour Master | 6 | false |
| saveUlt | 4 | 8160 | false | true | The Harbour Master | The Harbour Master | 10 | false |
| saveUlt | 5 | 3378 | false | true | Marit | Nell | 5 | false |
| saveUlt | 5 | 4175 | true | false | Nell | The Glassblower | 8 | false |
| saveUlt | 5 | 6566 | true | false | Nell | Brack | 8 | false |
| saveUlt | 6 | 6566 | false | true | The Three at the Gate | The Stranger | 6 | false |
| saveUlt | 6 | 8957 | true | false | The Stranger | The Colossus Nobody's Seen | 6 | false |
| saveUlt | 6 | 9754 | true | false | The Stranger | Nine Faces | 5 | false |
| shops | 1 | 3378 | true | false | The Stranger | The Frozen Bearer | 6 | true |
| shops | 1 | 12942 | true | false | The Stranger | The Stranger | 9 | true |
| shops | 3 | 6566 | false | true | The Giant's Hands | The Stranger | 8 | true |
| shops | 4 | 6566 | false | true | The Host | The Harbour Master | 6 | false |
| shops | 5 | 3378 | false | true | Marit | Nell | 5 | false |
| shops | 5 | 7363 | false | true | The Morays and the Wrong Light | Nell | 6 | true |
| shops | 6 | 4972 | false | true | The Three at the Gate | The Stranger | 6 | false |
| shops | 6 | 6566 | false | true | The Three at the Gate | The Stranger | 6 | false |
| shops | 6 | 11348 | false | true | The Ringer | The Stranger | 11 | true |
