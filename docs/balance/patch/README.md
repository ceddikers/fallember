# Juggler, All of Us and Warrior • controlled replay

The Juggler finished all 24 fights. Adding a fourth fighter improved All of Us in all 72 equal-level comparisons. The Warrior cap reduced consecutive Furnace Heart casts from 34 to 3. The original 96 campaign attempts and the 96 additional attempts reproduced exactly, including all 1,896 encounter records.

| Test | Before | After |
|---|---:|---:|
| Juggler, 24 seeds at 65% timing | 13 wins, 9 losses, 2 crashes | 14 wins, 10 losses, 0 crashes |
| All of Us, lower damage after adding a fourth equal-level fighter | 72/72 | 0/72 |
| All of Us, lower damage after adding a fifth equal-level fighter | 0/24 | 0/24 |
| Boss wins with All of Us as the opening move | 94/96 | 95/96 |
| Boss wins with Furnace Heart equipped and Ash starting full | 190/192 | 189/192 |
| Three-act clears at 65% timing | 125/192 | 125/192 |

The two boss tests use different setups. A difference of one win in either sample is weak evidence for a change in difficulty. The strongest results are the change in damage by crew size and the reduction in consecutive casts.

## How the damage is calculated

**Sum the damage of each hit that actually reaches each target.** [Combat resolution](../../../js/engine.js#L2201) uses the stats of the fighter delivering the blow, including a partner or a [reserve on the team](../../../js/team.js#L291). The action leader supplies timing, crit rolls and bonuses such as Heat or Steady. Equipment and level feed into the fighter's stats.

For a damaging hit, the [core calculation](../../../js/engine.js#L1712) is

```text
physical = hit.str × striker.STR × K / (K + effective DEF)
magic    = hit.mag × striker.MAG × K / (K + RES)
scale    = 3 × move power × timing × element × spread × other shared multipliers
damage   = max(1, round(max(0, physical × scale × physical modifiers − effective plate)
                        + magic × scale × magic modifiers))
```

- K is the fight's defense constant, default 100. A missing STR or MAG coefficient contributes zero. Plate absorbs only physical damage. The engine rounds each hit separately.
- The opening sequence normally has five keys for a pair and six for All of Us. Finishing the sequence gives Clean ×1.5. Completing at least half gives Good ×1. Fewer gives Miss ×0.5. The grade applies across the sequence of automatic blows.
- Weakness is ×1.5, neutral ×1, resistance ×0.5. Ordinary spread is ±6%. Individual blows can use different elements. Some rotate between enemies and some hit everyone.
- Crit, Break, buffs, debuffs, equipment effects, Marks and boss mechanics can change individual hits. Special effects can also modify damage after the core calculation. A miss on the opening keys is different from an evaded hit, which deals zero.

### Pair moves

Each has a [fixed power](../../../js/pairpower.js#L7) and its own set of hits. The old design target of about 1.4 times two solo ultimates does not appear in the runtime formula. There is no universal enemy-count multiplier for pairs. Healing is calculated separately.

| Move | Power | Clean damage, 0 Marks | Clean damage, 5 Marks |
|---|---:|---:|---:|
| Firestorm | 2.10 | 31,001 | 31,001 |
| Crossfire | 2.10 | 28,353 | 28,353 |
| Sunfall | 2.20 | 30,087 | 30,087 |
| Dawnbreak | 1.10 | 17,255 | 17,255 |
| Arrowstep | 0.97 | 23,769 | 23,769 |
| Rime Spiral | 0.75 | 15,893 | 15,893 |
| Thunderline | 3.90 | 22,017 | 41,527 |
| Night Hunt | 1.60 | 13,805 | 29,423 |
| Great Bell | 2.05 | 14,459 | 14,459 |
| Tide Hymn | 2.40 | 15,887 | 15,887 |

All 20 level 50 single-target results and remaining Mark counts matched before and after. An on-time finisher that spends Marks normally multiplies **that hit** by `1 + (hit.reap + extra reap bonus) × spendable Mark value`. Preloading five ordinary Marks helped Thunderline and Night Hunt. Arrowstep, Rime Spiral and Great Bell spent the stack with no extra damage from preloading in this fixture.

For example, [Firestorm's opening bolt](../../../js/duo-firestorm.js#L418) uses 1.5 times the mage's MAG. With 100 MAG, K 100, 25 RES, Clean timing and no other bonuses or spread, it deals `1.5 × 100 × 0.8 × 3 × 2.1 × 1.5 = 1,134`. The next hit uses Ash's STR and MAG. On one neutral enemy all 15 hits together have raw weights of 7.5 Ash STR, 3.45 Ash MAG and 7.7 mage MAG, before mitigation, power and timing.

### All of Us

[At cast time](../../../js/team.js#L17) the game builds the hit list from living eligible participants, including reserves. The three front fighters spend their rings and turns. Eligible reserves join without spending a ring. The move can be used once per fight. Each hit uses the following power.

```text
team power = crew multiplier × enemy-count multiplier
```

| Participants | Old crew multiplier | New crew multiplier | New power vs 1 | vs 2 | vs 3+ |
|---|---:|---:|---:|---:|---:|
| 3 | 2.15 | 1.89 | 1.89 | 1.3986 | 1.0962 |
| 4 | 1.34 | 1.69 | 1.69 | 1.2506 | 0.9802 |
| 5 | 1.53 | 1.53 | 1.53 | 1.1322 | 0.8874 |

The enemy factors remain 1, 0.74 and 0.58 for one, two and at least three living enemies. Additional fighters add attacks. Previously the fourth fighter reduced the multiplier by 37.7%. It now falls by 10.6%, small enough for the added hits to improve all equal-level results. At equal stats the three-person coefficient fell 12.1%, the four-person coefficient rose 26.1%, and the full crew stayed unchanged.

For example, Ash's final slash has weights of 3.6 STR and 1.3 MAG. With 100 STR, 50 MAG, K 100, 25 DEF and RES, no plate, a neutral target, Clean timing and no bonuses or spread, a four-person cast deals `round((3.6 × 100 + 1.3 × 50) × 0.8 × 3 × 1.69 × 1.5) = 2,586` on that hit, up from 2,050.

#### Clean damage at equal level

Mean total damage across all enemies. Each entry averages every eligible lineup of that size, with Ash leading. Six trios, four quartets and one full crew were tested per level and target count. The fixture uses starter gear, no crits or spread, neutral enemies with DEF and RES 20, K 100, zero plate and enough HP and stagger capacity to avoid kills and Breaks.

| Level | Enemies | 3 participants | 4 participants | 5 participants |
|---|---:|---:|---:|---:|
| 30 | 1 | 30,296 → 26,626 | 22,773 → 28,723 | 30,510 → 30,510 |
| 30 | 2 | 39,827 → 35,005 | 29,766 → 37,540 | 39,733 → 39,733 |
| 30 | 3 | 44,856 → 39,437 | 33,466 → 42,201 | 44,601 → 44,601 |
| 50 | 1 | 46,641 → 41,000 | 35,056 → 44,210 | 46,934 → 46,934 |
| 50 | 2 | 61,319 → 53,909 | 45,837 → 57,808 | 61,167 → 61,167 |
| 50 | 3 | 69,071 → 60,716 | 51,520 → 64,966 | 68,651 → 68,651 |

The original one- and three-target set reproduced the earlier 48 fourth-member reversals. Two enemies added another 24 comparisons. Each comparison keeps the existing fighters and adds exactly one. The smallest improvement after the change was 1.15% for the fourth fighter and 0.72% for the fifth.

#### What if a reserve is behind?

The rest of the crew stayed at level 30. A defeated reserve always matched the same roster with that reserve absent. Against one enemy, these are the cases where a living reserve reduced damage compared with leaving that reserve down.

| Reserve level | Fourth fighter, before → after | Fifth fighter, before → after | Largest drop after |
|---|---:|---:|---:|
| 29 | 12/12 → 0/12 | 0/4 → 0/4 | None |
| 25 | 12/12 → 2/12 | 0/4 → 1/4 | 0.42% |
| 15 | 12/12 → 9/12 | 0/4 → 3/4 | 7.58% |

A fixed multiplier cannot guarantee that every reserve adds damage. This change keeps the approved three values. There is no minimum damage adjustment for weak reserves.

#### Boss test with a scripted opener

Eight seeds per boss and crew size, at 65% bot timing. The party started at 85% HP, with full front rings and learned pairs. Ash acted first and opened with All of Us. Auto chose the remaining actions. Both versions used the same starting stats, boons and combat seed within each comparison. The four bosses and level presets were the same as in the Furnace Heart test below. Enemy HP removed is capped at available HP.

| Participants | Mean enemy HP removed on opener | Wins | Party actions | Enemy actions |
|---|---:|---:|---:|---:|
| 3 | 66,577 → 58,674 | 31 → 32 | 646 → 727 | 287 → 296 |
| 4 | 48,485 → 60,492 | 32 → 32 | 713 → 668 | 247 → 240 |
| 5 | 61,481 → 61,481 | 31 → 31 | 677 → 677 | 239 → 245 |

All 32 five-person openers removed exactly the same HP. Ash ended the action at 39 or 54 charge after separate Break rewards, formerly 100. The only changed outcome was a new win against Nell with three participants, seed 15104. These fights test both approved party changes together. They do not estimate how often a player can afford the opener.

The [target preview](../../../js/foresee.js#L50) can use the lead hero's stats for partner hits. All of Us also sets the current power at cast time. These measurements use actual combat resolution. The preview remains unchanged.

## Warrior

[Direct Warrior charge](../../../js/engine.js#L1542) comes from damaging hits. Clean gives 4, Good 2.5 and other grades 1 if damage lands. Solo ultimates, pair moves and All of Us now each share a **24-point base limit for the acting fighter across the entire action**. Rate bonuses apply afterward. At +25% the 24 points become 30. A Break still gives 15 to the breaker and 8 to other active allies, and a kill gives 5. Ordinary attacks, other modes, learning counters and defensive gains retain their rules.

| Clean move | Direct charge before | After |
|---|---:|---:|
| Twin Embers | 16 | 16 |
| Last Ember | 24 | 24 |
| Furnace Heart | 76 | 24 |
| Firestorm | 60 | 24 |
| Crossfire | 96 | 24 |
| Sunfall | 100 | 24 |
| Dawnbreak | 84 | 24 |
| All of Us | 100 | 24 |

The table shows points received on an initially emptied 100-point ring, without rate bonuses or separate awards. The three solo moves and all ten pairs kept their damage.

### Matched Furnace Heart fights

Each boss used 24 seeds at 65% timing and the same 24 at perfect timing. Ash started with a full ring and Furnace Heart equipped. The same build, HP, gear, other ring rolls, boons and input sequence per occurrence of each move were used in both versions. A repeat means Ash's next non-free action was another Furnace Heart, even if other fighters acted in between.

| Boss | Lead level | Wins out of 48 | Casts | Repeats | Party actions | Enemy actions |
|---|---:|---:|---:|---:|---:|---:|
| The Harbour Master | 25 | 48 → 48 | 69 → 44 | 1 → 0 | 941 → 974 | 286 → 295 |
| Nell | 28 | 47 → 47 | 18 → 9 | 0 → 0 | 759 → 772 | 220 → 225 |
| The Three at the Gate | 30 | 47 → 46 | 107 → 53 | 11 → 0 | 737 → 944 | 301 → 360 |
| The Stranger | 30 | 48 → 48 | 146 → 96 | 22 → 3 | 2,222 → 2,342 | 766 → 787 |
| **Total** | | **190 → 189** | **340 → 202** | **34 → 3** | **4,659 → 5,032** | **1,573 → 1,667** |

At 65%, wins went from 94 to 93 of 96 and repeats from 22 to zero. At perfect timing the party won all 96 in both versions and repeats fell from 12 to 3. The Three at the Gate accounted for all three changed outcomes, two lost wins and one new win. Despite more actions, total simulated time including animations fell from 42,505 to 41,218 seconds.

## The Juggler

A kick KO could remove a scheduled landing while the ultimate still assigned a survivor to the deleted slot. A later landing then had no object to release. [The fix](../../../js/foes/juggler-ult-moves.js#L43) assigns survivors to the actual queued landings at their original times. An invalid release cancels only its own landing.

The standard and instrumented simulations agreed for seeds 1364–1387. All 22 previously completed records matched exactly. **1372** finished as a loss and **1373** as a win. The checks verified 75 landings, including six landing KOs, with correct target, timing and release. Four separate cases exercised an unassigned slot, a missing object, a KO and a valid release.

## Campaign replay

Three acts per attempt with carried resources, area presets and 65% bot timing. Both the original and second sets of seeds were replayed. The old settings reproduced the saved records. For every shared encounter, the patched run matched the route, party order, build and starting random streams while allowing HP, charge and item spending to carry forward.

| Area | Original 16 clears | Additional 16 clears | Both sets before → after | Identical fights |
|---|---:|---:|---:|---:|
| 1 | 12 | 8 | 20 → 20 | 309 |
| 2 | 12 | 8 | 20 → 20 | 377 |
| 3 | 10 | 11 | 21 → 21 | 314 |
| 4 | 11 | 15 | 26 → 26 | 344 |
| 5 | 10 | 8 | 18 → 18 | 281 |
| 6 | 10 | 10 | 20 → 20 | 271 |
| **Total** | **65** | **60** | **125 → 125** | **1,896** |

These routes use Last Ember, which already earns at most 24 direct points here. They do not exercise the optional Juggler encounter, Furnace Heart or All of Us. The dedicated tests above cover those cases.

## Reproduction and data

Run from the repository root with Chrome installed. The jobs use disposable profiles and write results only in this report directory. The party comparisons restore the former power and remove the cap in the before runs. After runs use the game settings. The Juggler comparison uses the original archived encounters. The original [audit](../README.md) and its data are preserved.

```sh
node tools/balance/patch/juggler.js
node tools/balance/patch/rerun.js crew 1
node tools/balance/patch/rerun.js warrior 1
node tools/balance/patch/rerun.js team 2
node tools/balance/patch/rerun.js roads 3
node tools/balance-check.js
node tools/balance/skills/run.js --checks-only
```

[Landing checks](juggler.json) · [Damage and charge](casts.json) · [Scripted boss openers](team.json) · [Furnace Heart](warrior.json) · [Campaign](roads.json) · [Test runner](../../../tools/balance/patch/rerun.js)
