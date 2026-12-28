# 93 · The first Stranger, the climb to 50 and the CRIT wheel

Follow-up to [plan 92](92-campaign-balance.md). The earlier measurements describe the game before these changes. This pass keeps XP costs, levels 1–30, the first campaign clear's XP, Arena payouts, enemy attack power and SPD growth unchanged.

## Teaching the first Stranger

Split attack and defense timing in the combat bot. Test Ash and Sophie at 6, the other three at 5, common +1 weapons, coats, 21 boons including nine strong ones, and full starting health. Each row reused the same 16 generated builds.

| Clean offense | Clean defense | Wins |
| ---: | ---: | ---: |
| 60% | 40% | 0/16 |
| 60% | 60% | 2/16 |
| 60% | 70% | 9/16 |
| 60% | 80% | 16/16 |
| 80% | 60% | 6/16 |
| 80% | 80% | 14/16 |

The fight rewards defending well. Against the same seeds at 60% both ways, gaining one or two levels gave 6 or 10 wins. Level 7 and rare +2 gear gave 13. Reducing All Souls power 15% changed no wins. Across both seed blocks, the baseline won 12/32. Starting Tess and Celestia won 17/32. Of 20 baseline losses, 14 came before All Souls. A different team is worth trying, but the small samples and boon variance make firm party rankings premature.

The Yard offers practice for all 13 attacks and a full fight once the Stranger has been seen. A campaign retry takes 30 stops. Make the current attempt more informative. Keeping now calls out CLEAN in the defense prompt. The tells make the threat clearer, including the final attack's targets. Kept and Hymn help explain their countdowns and how to recover a trapped ally.

Verified with the real keyboard and controller hints. Both a CLEAN dodge and a CLEAN block prevented capture. GOOD allowed it. The lantern shows three at capture and two after the Stranger finishes that action. A rescue restored 30% HP rounded up. The text fits on both control schemes and the prompt clears once the hit resolves. These are functional checks. A new player test would show whether the cue is noticed in time.

## Why repeating Area 6 felt uneven

**A phase could fail to start.** At level 31 the standard final Stranger has 185,640 HP. His damage floor is 115,097, but the phase test expected a ratio at or below 0.620001. Even the lowest reachable HP was above that check. His next turn kept taking priority without breaking the oar. The same issue appeared at levels 32, 37, 42 and 47 with the standard party multiplier. Boons that change enemy HP can change which levels are affected. His AI and turn priority now use the exact integer floor used by damage.

Played 48 Area 6 routes before and after the phase repair with the old payout. Each batch used eight map seeds and six combinations of level, equipment and timing. All three timeouts became victories. The same routes went from 25 to 39 complete wins. All 500 fights in the second batch finished. Separately checked that the next move changes at the floor and avoids the transition one HP above it at every level from 30 through 50.

The tests carried HP, gauges, earned XP, lineup and boon choices between fights, healed at rest stops and between acts, and used random map branches. They skipped optional event fights, player shopping, deliberate potion strategy, and time spent in menus or scenes. Eight runs used older armor and earlier boss gifts at level 30. The other 40 used crafted +2 equipment with 60% clean timing at 30, 40 and 47, or 80% at 30 and 47.

**The longest fight paid poorly on repeats.** Here are the winning fights in the crafted group after the phase repair. Times use the simulation clock.

| Area 6 boss | Wins | Average duration | Former XP | Repeat XP | Repeat XP/min |
| --- | ---: | ---: | ---: | ---: | ---: |
| Hester | 40 | 180 s | 2,240 | 2,240 | 747 |
| The Three at the Gate | 37 | 164 s | 2,660 | 2,660 | 973 |
| The Stranger | 37 | 357 s | 2,240 | 4,480 | 752 |

One additional boss share brings the finale close to Hester's pace, up from 376 XP/min. It applies only after Area 6 was cleared previously. Participation and reserve shares still apply. The first finish, The Last tournament, and earlier areas keep their prior payouts. Lowering the XP curve for everyone would also speed up every tournament while leaving this incentive to quit early.

**The pacing effect.** At 60% clean timing the estimated battle time to 50 from 30 fell from 270 to 226 minutes. At 80% it fell from 216 to 179. These are estimates from measured XP per minute across the crafted routes including losses. The model uses the level 30 sample to 35, the 40 sample to 43 and the 47 sample thereafter. The 80% model switches from the 30 sample to 47 at level 40. It prices the same victories at each payout and leaves their durations unchanged. Real sessions include menus, retries, events, fast-forward and character choices.

Across 300 sequences of generated maps, assuming every map fight is won and finishing the run that reaches level 50, the mean fell from 13.257 Area 6 clears to 11.08. The first journey still ended at 30.70 for Ash on average. The XP cost from level 30 through 50 is still 140,870. Four live repeat routes, including the three that had stalled, finished with the expected 4,480 base finale XP. At level 29 a companion still earns the usual catch-up multiplier, and an unused reserve close to Ash gets half.

**Other rewards.** The Last still pays 5,600 XP for five rounds and gives five weapons and One Favor over the first six wins. Later wins pay 1,500 embers. A purely Arena climb takes 25 victories and two additional won rounds. Wins in earlier tournaments accelerate earlier progression and pay much less XP at high levels. Keep the distinction.

A boss could run out of blueprints before the shared Rares were collected. Out-of-area higher rarities prevented the intended fallback. If all eligible higher tiers are exhausted after area filters, the boss now falls back to the same available shared Rares. On 120 simulated accounts with a previous clear of each area, the next 13 Area 6 clears averaged 44.4 shared blueprints instead of 28.7. The first six repeats were unchanged. So were embers, relics, direct Heartstones, First Flames and Crests. This fixed-length sample isolates rewards independently of XP pacing.

## Stat builds in real fights

Ran Hester and the final Stranger at levels 30 and 50, with ten matched seeds per boss and level. The party began at 85% HP, used equipment, upgrades and automatic swaps, and aimed for 60% clean timing. The career simulation used actual growth and wheel outcomes without paid rerolls. Each build row below represents 20 fights at each level. The original four builds took 160 trials and the two revised CRIT builds another 80. All were wins, so damage and party completion time distinguish them better than victories.

| Ash's bonus choices | Damage at 30 | Party time at 30 | Damage at 50 | Party time at 50 |
| --- | ---: | ---: | ---: | ---: |
| STR | 48,400 | 317 s | 83,300 | 295 s |
| CRIT, previous | 64,000 | 290 s | 122,200 | 250 s |
| CRIT, revised | 50,400 | 312 s | 98,200 | 277 s |
| Alternating SPD and CRIT, revised | 53,400 | 314 s | 102,300 | 277 s |

Recorded damage includes direct hits and counters, which can include overkill. At 50 the old CRIT setup beat STR on completion time in 20/20 comparisons. SPD alone added about 8% personal damage but took about 4% longer to play out. More actions also take time. Leave SPD alone.

**New CRIT spins give two percentage points of chance and two points of bonus critical damage per wheel number.** The damage part was four. Gear, natural growth, the chance cap, base critical multiplier and already-earned save values remain intact. A saved character who previously invested heavily in CRIT keeps that advantage. New spins and reroll refunds use the new amount.

In 48 additional Hester trials, Simon's CRIT damage advantage over STR dropped from 23% to 2% at 30 and 40% to 14% at 50. In 60 early trials STR, old CRIT and revised CRIT each won 9/10 at the Frozen Bearer and 10/10 at the Hunter's Nest. STR was still quicker at the Nest. Revisit if human players find the early CRIT choice too slow.

## Repeatable checks

Run from the project root. The browser jobs run in temporary profiles. The larger build, timing and full-route comparisons were local experiments.

```sh
node tools/audit.js tools/audit/final-phase.js phase.json 1
node tools/audit.js tools/audit/progression.js xp.json 1 '{"n":300}'
node tools/skill-curve-check.js
node tools/drop-check.js
```
