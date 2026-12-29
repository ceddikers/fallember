# Levels, loadouts and party choices

The tests use the local game in disposable Chrome profiles. [Simulation tools](../../../tools/balance/builds/) and the [progression](progression.json), [loadout](builds.json) and [economy](economy.json) tables accompany this report. These tests answer separate questions. A guaranteed-win route can estimate XP and supplies. An isolated combat trial can compare how well a loadout works at a given checkpoint. Neither predicts a player's chance of finishing the area.

## Which levels does a first clear require?

The game uses an act-specific target level to adjust XP. There is no minimum level to fight the boss. Across 300 matched six-area paths, the largest gap opened just as Areas 3 and 4 introduced tougher bosses. Every median there was **three levels below target**. The difference had closed by the final Stranger. A test that always starts at target can hide this part of the difficulty curve.

Each row follows Ash. The arrival range spans the 10th to 90th percentile immediately before the boss. The last two columns follow the same companion after each boss. One stays on the bench, the other fights at least once in every battle.

| Area.act | Mean start | Target | Median arrival | Arrival range | Mean exit | Idle | Rotated |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1.1 | 1.00 | 3 | 2 | 1–3 | 3.29 | — | — |
| 1.2 | 3.29 | 5 | 4 | 4–4 | 4.99 | — | — |
| 1.3 | 4.99 | 7 | 6 | 5–6 | 6.60 | 5.01 | 6.02 |
| 2.1 | 6.60 | 9 | 7 | 7–8 | 8.16 | 6.61 | 8.01 |
| 2.2 | 8.16 | 11 | 9 | 9–9 | 9.86 | 7.96 | 9.70 |
| 2.3 | 9.86 | 13 | 11 | 10–11 | 11.28 | 9.29 | 11.20 |
| 3.1 | 11.28 | 15 | 12 | 11–13 | 13.24 | 10.99 | 13.19 |
| 3.2 | 13.24 | 17 | 14 | 13–14 | 15.05 | 12.95 | 15.04 |
| 3.3 | 15.05 | 19 | 16 | 15–16 | 17.27 | 15.01 | 17.25 |
| 4.1 | 17.27 | 21 | 18 | 17–18 | 19.08 | 16.88 | 19.07 |
| 4.2 | 19.08 | 23 | 20 | 19–21 | 21.05 | 18.73 | 21.06 |
| 4.3 | 21.05 | 25 | 22 | 21–22 | 22.66 | 20.31 | 22.67 |
| 5.1 | 22.66 | 26 | 23 | 23–24 | 24.45 | 22.19 | 24.45 |
| 5.2 | 24.45 | 27 | 25 | 24–26 | 25.94 | 23.81 | 25.92 |
| 5.3 | 25.94 | 28 | 27 | 26–27 | 27.20 | 25.14 | 27.22 |
| 6.1 | 27.20 | 29 | 28 | 27–28 | 28.45 | 26.42 | 28.46 |
| 6.2 | 28.45 | 30 | 29 | 29–29 | 29.87 | 27.81 | 29.87 |
| 6.3 | 29.87 | 30 | 30 | 30–31 | 30.70 | 28.61 | 30.67 |

The test used 5,400 generated repeat-visit maps, first-clear XP, uniform legal branches, and all guaranteed map fights won. It skipped event fights, lessons, story extras, training and losses. It used the XP procedure from [progression.js](../../../tools/audit/progression.js), tracing a reserve from Area 1 act 3. The route, Ash's XP and exit levels were checked across both participation policies. Story routes, visited events and retained XP on failure can all raise the levels seen in play. These are benchmarks for the continuous trip.

**Keep the reserve catch-up rule.** A participant earns their full adjusted XP. A reserve earns half until three levels behind Ash, then full credit. Rotation erased nearly the entire gap by Area 3. Leaving someone out cost about two levels at the finish, enough to delay level 30 upgrades. The player can fix this through swapping. When comparing characters at the Gate, check whether each has unlocked the same upgrade tier.

[levels.js](../../../js/levels.js) increases XP by 35% per level below target, up to 2.5×. For targets below 29, XP begins falling two levels above target, by 30 percentage points per excess level down to 10%. Area 6 pays full XP above target, with one extra boss share for a repeat finale. The current cost is 4,469 for each level from 30 to 50, or **89,380 XP** in total. The older rising-cost estimates in plan 92 have expired. At level 50, Area 6's catch-up coefficients give enemies +40% HP and +24% STR relative to level 30. Level 40 and 50 tests therefore include tougher enemies.

## Which investments made a difference?

**Equipment choice and starting formation showed the clearest gains.** The grid contains 2,681 isolated fights at 65% timing, plus 18 reference replays. The seven seeds for each checkpoint support comparisons across bosses, but single-boss results can swing by 14.3 percentage points on one outcome. Every reference replay reproduced the full recorded row after the alternative builds ran. The independent area simulations provide a better measure of attrition.

Read “Reference” as wins on exactly the same checkpoints and seeds. Gained and lost count outcomes that flipped in opposite directions. Paired time below 100% means a faster kill on shared victories. Picks counts preferred cards actually selected per fight from legal offers under each draft policy.

| Build | Wins | Reference | Gained | Lost | Any KO % | HP left % | Paired time % | Picks |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Reference | 109/126 | 109 | 0 | 0 | 47.6 | 55.3 | 100.0 | — |
| Level −2 | 98/126 | 109 | 9 | 20 | 63.5 | 46.2 | 110.8 | — |
| Level +2 | 106/126 | 109 | 11 | 14 | 46.8 | 55.6 | 95.1 | — |
| Level 40 | 20/21 | 19 | 2 | 1 | 9.5 | 75.0 | 95.4 | — |
| Level 50 | 21/21 | 19 | 2 | 0 | 9.5 | 72.8 | 84.0 | — |
| Earlier gear | 76/105 | 91 | 6 | 21 | 67.6 | 44.4 | 117.0 | — |
| Base temper | 89/105 | 91 | 4 | 6 | 55.2 | 54.3 | 100.9 | — |
| Temper +2 | 109/126 | 109 | 4 | 4 | 51.6 | 54.1 | 99.3 | — |
| Temper +5 | 116/126 | 109 | 13 | 6 | 48.4 | 58.8 | 88.5 | — |
| Crafted +2 | 122/126 | 109 | 16 | 3 | 37.3 | 59.8 | 90.6 | — |
| Ascended | 103/105 | 91 | 12 | 0 | 21.0 | 67.6 | 79.6 | — |
| Crit spins | 106/126 | 109 | 10 | 13 | 50.8 | 54.6 | 100.2 | — |
| Guard spins | 113/126 | 109 | 10 | 6 | 50.0 | 56.1 | 120.4 | — |
| Speed spins | 110/126 | 109 | 11 | 10 | 53.2 | 56.2 | 116.4 | — |
| Attack draft | 107/126 | 109 | 6 | 8 | 61.1 | 52.2 | 100.0 | 3.1 |
| Break draft | 111/126 | 109 | 7 | 5 | 53.2 | 54.8 | 100.0 | 2.8 |
| Follow-up draft | 103/126 | 109 | 7 | 13 | 53.2 | 55.0 | 96.7 | 2.9 |
| Guard draft | 107/126 | 109 | 5 | 7 | 54.8 | 54.1 | 100.0 | 1.9 |
| Healing draft | 107/126 | 109 | 5 | 7 | 57.9 | 54.6 | 100.0 | 2.2 |
| Simon + Celestia | 108/112 | 98 | 13 | 3 | 33.9 | 67.6 | 110.5 | — |
| Simon + Tess | 98/112 | 98 | 8 | 8 | 58.9 | 54.7 | 99.8 | — |
| Sophie + Celestia | 100/112 | 98 | 12 | 10 | 50.9 | 63.1 | 104.4 | — |
| Sophie + Tess | 94/112 | 98 | 7 | 11 | 61.6 | 53.3 | 98.3 | — |
| Tess + Celestia | 101/112 | 98 | 11 | 8 | 47.3 | 63.2 | 99.7 | — |

**Start the healer for a safer Auto party.** Opening with Ash, Simon and Celestia produced 108/112 wins against 98/112 with Ash, Sophie and Simon. Celestia averaged 9.30 actions against 3.54, any KO fell from 49.1% to 33.9%, and remaining HP rose from 56.2% to 67.6%. Shared wins took about 10.5% longer. At the Gate this came with *more* enemy actions, 14.14 against 12.57. Starting Celestia with a different partner gave smaller gains. Test earlier healing swaps in Auto before changing her spell coefficients.

**Keep the payoff for upgrading.** The earlier equipment set cost 15 net wins. Raising the same reference pieces to +2 was neutral overall. Substituting stronger items at +2 gained 13 wins, including three at Brack. There the stronger set ended at 76.8% HP with 7.43 enemy actions, against 40.3% and 10.71. Celestia took no actions with the stronger set. This is an example of damage prevention through preparation. The Area 6 crafted set costs 3,360 embers for tempering alone at the town forge. Full ascension on the Area 6 reference pieces costs 19,600 including tempering. Ordinary runs cannot be calibrated around either extreme.

**Keep distinct stat trade-offs.** Guard spins gave 42/42 combined wins across Areas 4–5 versus 34/42 for primary-stat spins, with about 20% longer shared victories across the whole grid. Speed reduced enemy actions in Area 5 from 10.1 to 8.0, yet mean fight time rose from 182 to 218 seconds. Each speed spin consumes a damage or healing investment. Crit did not establish a campaign-wide advantage.

**Treat the boon findings as policy tests.** The Break policy included initiative tools and preferred only 2.8 cards per fight. The healing policy competes for incidental healing and revives, with Celestia usually starting in reserve. Neither result isolates a single card. Chasing follow-ups led to 24 against 11 follow-ups at the Giant's Hands, but only two wins against six and just one Celestia action per trial against 5.14. Its short fights include losses. Keep the individual synergies and investigate Auto's priorities there. There is little evidence for a general buff or nerf to any of these five draft categories.

### Boss checkpoints

Each combat column counts wins in seven attempts. The level column gives Ash's fixed reference level. The −2 and +2 columns change level, while the other columns change gear at that reference level. The last column gives the town tempering cost for reference equipment only.

| Area.act | Boss | Level | −2 | Ref | +2 | Earlier gear | Crafted +2 | Temper +5 | Embers |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1.1 | The Shell Beast | 3 | 7 | 7 | 7 | — | 7 | 7 | 0 |
| 1.2 | The Frozen Bearer | 5 | 1 | 4 | 5 | — | 6 | 6 | 0 |
| 1.3 | The Stranger | 6 | 6 | 7 | 4 | — | 7 | 7 | 0 |
| 2.1 | The Rival, round two | 9 | 5 | 7 | 6 | 7 | 7 | 6 | 25 |
| 2.2 | The Hunter's Nest | 10 | 6 | 6 | 5 | 4 | 7 | 7 | 25 |
| 2.3 | The Black Sun | 12 | 3 | 5 | 5 | 5 | 7 | 7 | 25 |
| 3.1 | The Rival, round three | 15 | 5 | 7 | 6 | 6 | 7 | 6 | 410 |
| 3.2 | The Giant's Hands | 16 | 4 | 6 | 5 | 3 | 6 | 7 | 410 |
| 3.3 | The Stranger | 17 | 6 | 7 | 7 | 6 | 7 | 7 | 410 |
| 4.1 | The Pilot | 19 | 5 | 5 | 7 | 4 | 6 | 6 | 410 |
| 4.2 | The Host | 21 | 6 | 7 | 4 | 4 | 6 | 5 | 410 |
| 4.3 | The Harbour Master | 22 | 6 | 5 | 7 | 5 | 7 | 7 | 410 |
| 5.1 | The Whaler | 24 | 7 | 6 | 7 | 7 | 7 | 7 | 215 |
| 5.2 | Brack | 25 | 5 | 4 | 5 | 3 | 7 | 4 | 215 |
| 5.3 | Nell | 27 | 7 | 7 | 6 | 7 | 7 | 6 | 215 |
| 6.1 | Hester | 28 | 7 | 7 | 6 | 6 | 7 | 7 | 175 |
| 6.2 | The Three at the Gate | 29 | 5 | 5 | 7 | 2 | 7 | 7 | 175 |
| 6.3 | The Stranger | 30 | 7 | 7 | 7 | 7 | 7 | 7 | 175 |

The Frozen Bearer is an early gear and level check. The Gate punished old equipment, while the final Stranger let every earlier-gear party through but took 483 seconds on average. The final fight fell from 420 seconds and 20.86 enemy actions at level 30 to 349 seconds and 15.57 at level 50. The late catch-up rule leaves a real advantage for continued investment.

**Why did +2 levels lose three net wins?** Two checkpoints account for six additional losses between them. At the first Stranger and the Host, the reference went 7/7 on each and +2 went 4/7. Celestia's mean action counts fell from 4.57 to 1.57 and from 2.43 to 0.29. Those figures include shorter lost fights. They cannot tell whether Auto delayed a swap or the party died before it could make one. The same change gained two wins each at the Pilot, Harbour Master and Gate, reduced KO frequency slightly overall and sped up shared victories. Further tests should hold the equipped skills and swap policy fixed, then vary only raw stats. Do not reduce the XP reward based on the apparent reversals.

## How the build comparisons work

Use [grid.js](../../../tools/balance/builds/grid.js) with the existing [campaign fixtures](../../../tools/audit/fights.js). Run the first listed boss encounter in each act with the regular party option for Rival encounters. The build comparison uses 65% timing, normal input windows, 85% starting HP, a randomized ultimate ring for each hero, default pouch and the game's Auto decisions. It keeps the same enemy, story flags, starting HP fraction, per-character charge, input and combat seeds for every paired fight. It bypasses interludes and surprise visitors. The area map is cached because the boss comes from the encounter table.

- **Levels.** Fixed low-to-mid campaign checkpoints for Ash and Sophie. Simon, Tess and Celestia enter one level behind, as in the campaign fixture. The first two acts use only the available companions. The levels are deliberately fixed so future XP changes cannot move the combat benchmark. Compare them to the actual arrival table above. Level −2 floors at 1. Level 40 and 50 benchmarks set Ash to those levels in the three Area 6 fights. Advancing levels also unlocks skills and random upgrades at multiples of five. Replays keep each hero's common growth rolls, wheel quantiles and upgrade choices aligned.
- **Stat choices.** Each fighter grows through real level rolls from level 1. This simplifies the average initial growth of late recruits. Ordinary spins take the main stat, with HP as the second pick on exceptional rolls. Speed and critical builds spend every first spin on that stat. Guard rotates HP, DEF and RES. Changes in the game's growth correction and wheel size are part of each strategy.
- **Gear.** Area 1 wears starter equipment, Area 2 common +1 weapons and common coats, Areas 3–4 the mixed +2 set, Areas 5–6 prior gifts and old protection. These reference sets follow the area's entry loadout in the attrition harness. Earlier gear drops Area 2 to starter, Areas 3–4 to common and Areas 5–6 to the older +2 set. Crafted +2 uses the next stronger recipe preset where available, with all slots at +2. Base temper and +2 or +5 keep reference item identities, resetting every slot to the named level. Ascended adds the highest rank unlocked by earlier clears to every weapon and coat after +5. It is an expensive upper bound. The ember bill sums forge tempering and ascension only. Crafting materials and initial recipe prices are extra. A travelling smith can pay for individual upgrades with gold.
- **Boons.** Four, nine and fourteen picks by local act, two strong rolls in every five. Ordinary offers use the current field, with no boss-pact substitution. Assign open cards to a legal random target and exclude Blueprint. Replaying an existing draft retains its exact card IDs and owners, even if a different build would have seen different offers. Each specialist policy chooses the first preferred card available, otherwise taking the same random quantile. Reseeding each pick keeps one offer's roll count from shifting later draws. Changed legal pools can still alter later choices. Every fight uses a fresh synthetic draft, so no previous combat has consumed one-time protections. Preferences are listed in the script.
- **Formations.** Ash stays. The reference starts Sophie and Simon whenever both have joined. Five variants test all other starting pairs, keeping the bench, the original three heroes' bond investment and the exact original draft. Swap decisions are live. This tests the cost of changing a starting pair within the same save. A party prepared around different bonds or a new draft can perform differently.
- **Metrics.** Duration is simulation time including defeats. Action counts measure initiated actions, including free entries. HP left includes reserves. Any KO records at least one observed down, even if revived. A paired speed comparison uses each checkpoint's median ratio of fight time in shared wins to the same winning seeds on Reference. The summary gives equal weight to each checkpoint with at least one shared win. Short defeats cannot improve this speed metric. Timings share an initial random stream. A different choice or number of attacks changes how later random values are consumed within a fight. The next fight always starts independently.

## Can the party pay for that equipment?

The [economy test](../../../tools/audit/economy-stress.js) followed 100 six-area trips per supply policy. It used repeat-visit maps, shop transactions, drops, bank transfers, material trades and forging. It assumed every fight was won with some damage, skipped story and event payouts, shopped when possible, drew embers at wells, and tried to craft one new piece per area. The merchant policy tried to refill to three potions under moderate demand and five under heavy demand, then bought affordable healing and boons. Potions were requested on a schedule regardless of need. These are pressure tests of supply. They cannot estimate how often an injured player would choose a potion.

| Potion requested | Areas with any shortage | Unfilled requests | Mean gold earned / left | Boons bought per area | Smith tempers per area | Mean embers | Crafted | Tempered immediately |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Every other fight | 24/600 | 29/3,362 | 427 / 202 | 2.96 | 1.15 | 267 | 597/600 | 429/600 |
| Every fight | 396/600 | 1,232/7,015 | 427 / 183 | 2.18 | 1.11 | 268 | 597/600 | 425/600 |

| Area | Shortages per 100, moderate / heavy | No shop per 100, moderate / heavy | New gear before town craft, moderate | Mean embers, moderate |
|---|---:|---:|---:|---:|
| 1 | 5 / 96 | 13 / 13 | 1.52 | 285 |
| 2 | 6 / 92 | 7 / 7 | 1.57 | 275 |
| 3 | 5 / 52 | 7 / 7 | 1.68 | 284 |
| 4 | 3 / 56 | 9 / 10 | 6.50 | 265 |
| 5 | 1 / 52 | 4 / 3 | 6.71 | 247 |
| 6 | 4 / 48 | 6 / 6 | 7.67 | 250 |

**A stocked pouch matters.** Area 1's 175 shops sold zero potions under either schedule because [the stock rule](../../../js/run.js#L916) gates bottles at Area 2. Heavy demand also leaves Area 2 with a depleted opening stock. At a later shop, a potion normally costs 15 gold, but unused gold after a clear cannot buy a bottle at an earlier stop. Heavy consumption displaced roughly 0.78 boon purchases per area. Unlike the isolated fight comparisons, the schedules also change later offers and routes a little. Their gap describes the complete shopping policy.

**Keep separate budgets for one good upgrade and a finished set.** The test selected the rarest affordable missing recipe, including earlier recipes. Even a 597/600 craft rate gives no assurance of a specific weapon or five matched sets. New equipment arrivals accelerated in the last three areas. Some pieces may fit the same person or slot. Early gifts, drops and one purchased recipe per area do not guarantee the full reference spread. Each of [ten weapon and coat slots](../../../js/gear.js#L225) costs 125 + 250 + 400 + 600 embers to ascend fully after +5. That is 13,750 embers for the group, versus about 1,605 total earned through all six areas in the moderate test, before any costs. Compare that ceiling against repeat players.

## Reproduce

From the project root, use Node 24 with Chrome available to the project's audit runner. It creates disposable browser profiles. The roadmap and economy jobs take several minutes. Run the stages separately to refresh only the relevant data.

```powershell
node tools/balance/builds/run.js 7 1 roads
node tools/balance/builds/run.js 7 1 economy
node tools/balance/builds/run.js 7 1 fights
node tools/balance/builds/tables.js
```

The first argument controls paired combat seeds per boss. The route and economy counts are fixed separately at 300 and 100. The second controls browser tabs. Omit the last argument for all three stages. Use `repeat` to assert an exact match with the saved combat summary, or `smoke` to check the setup without replacing it. The entry script extracts existing setup and map helpers by named boundaries, failing if the source layout no longer matches. All trial-level temporary files created by the script are disposable.
