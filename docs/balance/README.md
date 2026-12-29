# Hyuugame combat and progression audit

**Keep the current campaign numbers for now.** The biggest issue is how sharply success depends on timing. The strongest numerical leads are two specific ultimate interactions. The most urgent defect is a reproducible crash in the Juggler’s ultimate. Nothing in this audit changes the live game.

[Open the offline dashboard](dashboard.html) · [Campaign and experiment tables](tables.md) · [Every ability](skills/README.md) · [Every encounter](foes/README.md) · [Builds, levels and shops](builds/README.md) · [Repeat the tests](methods.md)

## How hard is the current game?

| Auto input setting | Three-act clears | Approximate 95% interval | Fights played |
|---|---:|---:|---:|
| 40% | 1 / 96 | 0.2–5.7% | 259 |
| 65% | 65 / 96 | 57.8–76.2% | 938 |
| 85% | 96 / 96 | 96.2–100% | 1,107 |
| 100% | 96 / 96 | 96.2–100% | 1,102 |

Across the original and fresh seeds the 65% bot cleared **125/192 areas (65.1%)**, with real attrition and a meaningful risk of failure. At 40%, the second and third Rival alone ended 21 attempts. At 85% the bot never lost an area. A game tuned solely for the middle can feel punishing to people learning the prompts and routine for players who master them. Timing changes damage, defensive losses, Focus refunds, successful finishers, control and ultimate charge together. **First measure attack and guard accuracy independently in playtests.** Use missed presses per chain and remaining HP after a missed block. A wider window or a clearer cue has to be tested with people, since this bot aims its simulated presses relative to the window itself.

These are six independent sets of area starts with gear presets. Auto uses simulated inputs and a fixed decision policy. The 65% cohort reproduces the supplied result exactly, with 12, 12, 10, 11, 10 and 10 clears. The same 16 seed indices are shared by all areas in the main sweep. We repeated the Break comparison on 16 new indices per area. Including those follow-ups, the archive covers **1,552 distinct area attempts by configuration, area and seed**. Duplicate baseline checks are excluded. A difference of one clear in an area equals 6.25 percentage points. The 40%, 85% and 100% sweeps use the same starting seeds with natural branching. Fewer fights at 40% reflect early defeats.

### Where the losses actually happen

| Area | Act 1 boss wins | Act 2 boss wins | Act 3 boss wins | Before a boss | Clears |
|---|---|---|---|---:|---:|
| 1 | Shell Beast 15/15 | Frozen Bearer 12/13 | Stranger 12/12 | 3 | 12/16 |
| 2 | Rival 16/16 | Hunter’s Nest 16/16 | Black Sun 12/16 | 0 | 12/16 |
| 3 | Rival 13/15 | Giant’s Hands 10/12 | Stranger 10/10 | 2 | 10/16 |
| 4 | Pilot 14/14 | Host 12/14 | Harbour Master 11/12 | 2 | 11/16 |
| 5 | Whaler 13/15 | Brack 12/12 | Nell 10/10 | 4 | 10/16 |
| 6 | Hester 14/15 | Three at the Gate 11/13 | Stranger 10/10 | 3 | 10/16 |

“Before a boss” counts defeats in normal or elite fights. In Area 5, more runs ended on the way to a boss than at one. Area 6 split its six defeats evenly. Read the perfect records at some finales with survivor bias in mind. The final Stranger saw ten parties and started against a front line averaging just 73.9% HP. The Black Sun took all four Area 2 losses despite 91.4% front-line health on entry. The Gate saw 78.1%. Those are different playtest questions.

[Act-level detail](tables.md#act-progression-at-65) includes every starting level, boss level, arrival count and defeat. In the independent 300-path XP model, median pre-boss levels were **2/4/6, 7/9/11, 12/14/16, 18/20/22, 23/25/27 and 28/29/30**. Skipping optional event fights can put a party on a repeat-visit map roughly three levels below the target in Areas 3 and 4. In the carried-HP tests the third Rival and Giant’s Hands cost four runs together. Check entry-level guidance and optional XP opportunities before changing the growth curve. Level 40–50 finishers are a separate optional balance problem.

## Normal pressure, elites and bosses

| Type at 65% | Defeats | HP in → out | Enemy actions | No enemy move | No recorded damage | Mean seconds |
|---|---:|---:|---:|---:|---:|---:|
| Normal | 2/507 | 93.2 → 85.3% | 2.10 | 19 | 205 | 41 |
| Elite | 12/191 | 86.2 → 61.4% | 4.85 | 1 | 11 | 102 |
| Boss | 17/240 | 86.6 → 58.2% | 12.73 | 0 | 1 | 234 |

Recovery makes normal fights look gentler on entry. They still removed about eight percentage points from the whole party per encounter, including two losses. **A silent formation and a silent member are different design problems.** Whole groups rarely fail to move, while a specific Oil Man, Tiger, Spindle, Unseen, Kite or Ram can die before its first action. An unhurt party may have blocked well or faced a setup move. Preserve those clean wins. The live engine already advances a lone normal foe behind the first ready hero under ordinary conditions. Raising every normal enemy’s HP would extend even the encounters where pressure is adequate.

Elites are credible on the road. The full-start isolated sample produced just two defeats in 648 elite encounters, but 100 fights included a party KO. On the road they ended 12 of 191. The sample mixes and builds differ, so that contrast alone cannot quantify the effect of HP. It does identify why an isolated win-rate target could lead to overtuning. Optional bosses are already much harder than mandatory fights. See the [enemy analysis and turn tables](foes/README.md) for the separate pools, individual statuses, defenses, phases, interruptions and conditional immunities.

### Boss turns and control

| Standalone 65% sample | Party wins | Mean / median seconds | Boss moves | Peak party / enemy streak | Breaks | Lost turns | Admitted push | Incoming damage |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Frozen Bearer | 30/32 | 166 / 172 | 8.78 | 7 / 2 | 2.00 | 1.47 | 0.61 | 904 |
| Black Sun | 31/32 | 289 / 285 | 12.78 | 10 / 2 | 1.16 | 1.78 | 1.33 | 1,624 |
| Whaler | 32/32 | 170 / 167 | 8.47 | 7 / 3 | 1.31 | 0.47 | 0.50 | 1,389 |

All numbers except counts and peaks are fight averages. Push is in units of the target’s base turn. Across the 65% census, full-health party wins were 1,409/1,410 normal, 646/648 elite, 611/640 story including Rival routes, 9/12 first duels, 361/622 optional and 115/240 Arena. The 21 matched story and duel setups at six common seeds gave 46/126, 118/126, 126/126 and 126/126 wins across the four timing settings. Even at perfect timing six involved a party KO. The full census distinguishes normal turns from free, scripted or extra actions. It reports measured disabled seconds and each foe’s actual status and delay rules. A killed boss may never reach a threshold. Absence of a phase or signature move does not establish that it was interrupted.

* **Frozen Bearer.** First transition seen 32 times, second 31, Thaw 21. Both transitions can hit. Preserve the ordinary follow-up, but listen for players unable to distinguish the two defense prompts. At full starts the longest enemy streak was two, with no evidence here for granting another turn or increasing HP.
* **Black Sun.** The flying transition occurred in all 32 trials and its ultimate appeared in 31. The ten-action party peak came before the answer to a feint. Shortening recovery after the ultimate would miss that specific sequence. On the road its four losses for the party were the largest single cluster. Test comprehension and missed defenses before making its rotation faster.
* **Whaler.** The main census saw The Big One 30 times in 32 fights. Its 13/15 result on the road is more informative about attrition than 32/32 with a full start. The dedicated experiment below checks whether the recovery gap actually gives Celestia repeated healing turns.
* **Gate and final Stranger.** The Gate was 25/32 at full starts. The finale was 32/32 but averaged about 408 simulated seconds. Review the interval between meaningful objectives and whether a solved phase runs on too long. Raising final HP would add time to an already long encounter.
* **Control.** The phase suite exercises all 16 opt-in moves on 15 bosses. The cleanse clears harmful statuses, Slow, damaging ticks, Break and pending skips while retaining Marks, Gold Marks, Study and positive resources. All 460 observed reset follow-ups in the 65% census went to the intended normal turn. A damaging transition can therefore produce back-to-back guards. Most bosses accept half the requested delay up to 0.30 of a turn. The Bearer accepts 20% up to 0.20. Boss Paralysis lasts half duration rounded up, and can expire without costing an action. Across the wider census all 638 granted resets led to the correct follow-up. One additional Ink Master opener ended in party defeat. Of 889 tagged story major attacks started at 65%, six ended cut or with unresolved guard inputs. None of the observed Big Ones or The Sun Comes Down casts were cut. Stagger thresholds grow with successive recoveries. Stun Guard protects a party member through skipped turns, free actions, cleansing and swaps until a regular action completes. It does not stop other lost turns, chained attacks or a KO.
* No indefinite lock was demonstrated. This is bounded evidence. In the 65% story sample the longest enemy run was five actions and in optional content seven. Review these traces for time spent without a useful choice. The Magistrate’s 6/24 and other optional extremes warrant their own difficulty targets. An attack that can be blocked or dodged is still interactive during a long enemy streak.

### Two local experiments

The first trial paired 10 seeds each across 27 later normal formations chosen after a pilot. Each started at full HP. Only the first qualifying member was advanced. The delay adjustment applied to moves of that kind in that battle. A failure to act is measured separately for that target and for the whole group.

| Change | Party wins / 270 | Target never acted | Enemy moves | Damage taken | Mean seconds | Ended with KO |
|---|---:|---:|---:|---:|---:|---:|
| Current | 269 | 34.4% | 2.88 | 556 | 43.1 | 19 |
| First ready hero + 0.01 | 270 | 0% | 3.42 | 659 | 44.8 | 19 |
| Move delays ×0.85 | 269 | 34.4% | 2.98 | 568 | 43.5 | 20 |
| Both | 269 | 0% | 3.49 | 677 | 45.0 | 18 |

The opener bought the most visibility for about two seconds of fight time. Faster recovery did nothing for the first turn. The initial ten seeds per formation made an accelerated opener look particularly promising on Two Storm Kites and Gleaner and Kite. Barber and Porter was a warning. Its mean incoming damage rose from 384 to 850, with two more fights ending in a KO.

**Fresh seeds changed the recommendation.** We ran [384 more fights](tables.md#first-moves-on-fresh-seeds) on four formations using either the current wait, 85% of that wait, or the earliest slot just after the first hero. In Two Storm Kites the selected Kite acted in 7/32 → 7/32 → 25/32 fights. With the Gleaner it acted in 4/32 → 4/32 → 25/32. Of the 50 accelerated starts, 37 were empty glides. [The glide deliberately follows the telegraphed line](../../js/foes/kite2-moves.js#L109). Preserve the reward for getting out of its way. Verify whether Auto or a human can consistently recognize the line before treating extra moves as extra pressure.

In Oil Man and Line Walker the Oil Man acted 5/32 → 7/32 → 32/32 times. Moving it all the way forward raised average incoming damage from 235 to 482 and added six seconds. In Rank and Spindle, the Spindle acted 17/32 → 17/32 → 32/32 times, with damage rising from 714 to 1,056 at the fastest setting. **Keep ordinary recovery.** If the first exposure must demonstrate a move, test the early slot on that appearance alone with players. A universal schedule change would undermine target priority.

A separate 96-seed Whaler set held the party and initial rolls fixed at 65% timing. The selected moves were Watching, Mind the Boom and Old Ones. The rotation variant put Morning Throw into the Watching slot and removed the attached damage buff.

| Change | Party wins | Enemy moves | Damage taken | Mean seconds | Ended with KO | Benedictions |
|---|---:|---:|---:|---:|---:|---:|
| Current | 93/96 | 8.73 | 1,482 | 166 | 25 | 0 |
| Recovery 0.70/1.30/1.20 → 0.56/1.04/0.96 | 93/96 | 9.32 | 1,671 | 170 | 31 | 1 |
| Change the Watching slot | 94/96 | 8.84 | 1,513 | 166 | 24 | 0 |

No repeated Benediction between enemy actions occurred in any of these trials. The recovery variant reversed one win and one loss. The rotation variant removed a recognizable tell for little measured benefit. Keep the current rotation. The carried-health case below does reproduce two heals in one fight.

### Defects and exceptional outcomes

**The Juggler can crash during the ultimate.** Both seeds 1372 and 1373 at 65% reproduced in the stock harness. The third scheduled hero landing can lack its object after a KO. [The landing handler](../../js/foes/juggler-moves.js#L69) reads `o.who`, while [the ultimate plan](../../js/foes/juggler-ult-moves.js#L31) assigns the reference conditionally. A trial guard in a disposable profile let both fights finish, one win and one loss, without changing 22 other logs. Repair the queued target and landing bookkeeping together. A silent skip alone could strand an airborne hero. Both exceptions stay out of the win rates.

**Nobody's outcome label masks a problem.** All four recorded wins in 24 trials were bored departures. Zero ended in a fourth-form victory. Forms two, three and four were reached 24, 21 and seven times. Distinguish survival, departure and decisive victory before using a single win-rate target here.

## What changed on the same roads?

Seven controlled comparisons covered 6,225 overlapping fights. All matched on enemy sequence, opening roster order, build and starting fight and bot RNG states. Fighting still changes HP, Focus use, charge, item expenditure and subsequent decisions. If a change alters the number of inputs or random draws within a fight, a later roll can apply to a different action. See [the protocol](methods.md) for the controls and limits.

| 65% configuration | Clears / 96 | Gained | Lost | Changed enemy sequences |
|---|---:|---:|---:|---:|
| Current | 65 | — | — | — |
| Rest 35% → 30% | 61 | 1 | 5 | 0 |
| Shared Break +8 → +6 | 54 | 6 | 17 | 0 |
| Rest and Break together | 53 | 6 | 18 | 0 |
| Selected group opening and recovery | 64 | 2 | 3 | 0 |
| Both resource edits, group edits and Whaler recovery | 58 | 7 | 14 | 0 |
| Save ordinary ultimates and pairs in normals | 56 | 8 | 17 | 0 |
| Free full HP before every fight | 74 | 14 | 5 | 0 |
| Shared Break +6, natural branches | 59 | 8 | 14 | 37 |
| Shop healing and purchases, natural branches | 70 | 7 | 2 | 35 |

The [full comparison](tables.md) includes each area's clears, before-and-after differences by encounter type and hero, and every seed that flipped. Gained and lost are changes in **area** outcomes. A run reaching more encounters is itself a result. Fight-level averages compare only encounters both parties reached.

**Shared charge has a threshold effect.** The first locked +6 experiment lost four clears in Area 1 and five in Area 2. In the 224 overlapping boss encounters it cost 0.18 ultimate uses on average, added 0.58 enemy turns, 78 recorded damage and 5.7 seconds. Normal and elite differences were much smaller. Simon and Sophie started shared fights 2.79 and 1.49 charge points lower on average. Ash’s average entry was nearly unchanged. Celestia's rose by 1.78 while she took 15.1 more HP damage per appearance. These are sequencing effects as well as the direct charge change. With natural choices, 46 of 96 attempts changed drafts and 48 changed party order. The previous +5 experiment and this +6 test do not establish that reducing charge always lowers clear rates.

**The Break result reversed on new seeds.** The [independent repeat](tables.md#independent-checks) gave 60/96 clears with +8 and 64/96 with +6, with eight gains and four losses. Area 2 went from 8 to 12, opposite the initial 12 to 7. Across both samples that makes **125/192 vs 118/192**, 14 gains and 21 losses, paired two-sided p ≈ 0.31. This supports keeping the current +8 pending a stronger reason to change it. The first batch’s p ≈ 0.035 alone would have been misleading. The combined rest and charge cut was not independently confirmed.

**Rest matters less consistently.** The lower rest share cost one clear in Areas 1 and 3 and two in Area 6. It lowered front-line HP by 1.32 percentage points at common bosses. Five losses reversed in the wrong direction even with a full refill before every fight. Auto sometimes takes different actions at full HP. Extra health improved the overall result, most visibly in Areas 4 and 6 with four more wins each. A blanket healing cut would fall hardest on already damaged parties.

**Saving everything is a poor default.** Avoiding ultimates in normals saved 0.69 uses per common normal encounter but cost 0.89 party actions, 55 incoming damage and 3.2 seconds. Elite encounters gained 0.35 ultimate uses with 57 less damage taken. Common bosses gained 0.32 uses but took the party about 70 more HP to survive on average. Area 3 lost three clears. This supports using a ring now when it prevents an enemy action and holding it when a cheaper move can finish. The simulation has not optimized the exact threshold.

**Purchases are promising but confounded.** The shop policy bought 50 heals for 20,123 effective HP and 132 boons, spending a mean 68 gold per attempt. Area 6 gained three clears and Area 1 lost two. A purchased boon also changes later drafts. Treat this as the outcome of a whole policy, not a guaranteed five-clear return on shop healing.

### Two saved traces explain the surprising results

* **Area 5, seed 4175.** Against the Clockwork and the Lamp Moths, Sophie opened at 100 with +8 shared Break and 90 with +6, with the same lineup and full front HP. The first two actions were Arrow Rain and Heartfire in both. Her third action was Spiral Weave on the baseline and Storm Lattice under +6. Spiral Weave arrived four actions later on the changed road. Incoming damage went from 0 to 1,357. The party reached the Glassblower at 100% versus 54% front HP and went from winning to losing. The natural +6 branch changed the opening lineup, took 342 damage in the preceding fight and won the Glassblower. This reproduces the threshold mechanism at 90 charge for this experiment.
* **Area 5, seed 6566.** The Octopus dealt 2,999 damage. Against the Whaler the front entered at 59%. Celestia came in after Old Ones and used Benediction twice, restoring 1,784 HP. Slide and The Big One occurred between those heals. This was a successful recovery across multiple enemy turns. Rest at 30% still allowed both heals from a 54% start. Combining the changes reduced Benediction to one cast for 848 and the party still won. Replaying **only** the Whaler recovery change from the same 59% start also produced one cast for 848. Damage taken fell from 3,055 to 1,499 as the move order changed. Across all 16 Area 5 starts this single edit left Whaler wins at 13/15 and changed area clears from 10 to 9, one gain and two losses.

## Level, equipment and lineup choices

The [build grid](builds/README.md) tested 2,681 boss fights at 65% timing and 85% starting HP with seven seeds per checkpoint, plus exact replays. Its starting state is deliberately more constrained than the full-health census.

| Matched comparison | Reference wins | Variant wins | Interpretation |
|---|---:|---:|---|
| Two levels early | 109/126 | 98/126 | A tangible penalty. Nine gains and 20 losses illustrate how attack order matters. |
| Two levels ahead | 109/126 | 106/126 | Eleven gains and 14 losses. Level alone is a poor predictor over seven seeds per boss. |
| Existing gear at +2 | 109/126 | 109/126 | Four gains and four losses. |
| Existing gear at +5 | 109/126 | 116/126 | Strong investment pays off. |
| Crafted +2 | 109/126 | 122/126 | Very powerful and expensive. |
| Earlier gear, Areas 2–6 | 91/105 | 76/105 | Old protection is a warning sign before difficult checkpoints. |
| Ascended, Areas 2–6 | 91/105 | 103/105 | Model this as an upper bound. |
| Simon and Celestia open with Ash | 98/112 | 108/112 | Safer, about 10.5% slower on matched checkpoint medians. |
| Favor Break in boon drafts | 109/126 | 111/126 | Modest difference. |
| Favor follow-ups | 109/126 | 103/126 | A single synergy is not consistently best. |

**A defensive or healing slot already has value.** Opening with Celestia gained 13 wins while giving up three against the corresponding Sophie and Simon starts. This is evidence against weakening her based on a single overheal percentage. The three Area 6 bosses at levels 40 and 50 fell in 20/21 and 21/21 tests respectively. A fully crafted and tempered lineup is not a conservative campaign assumption. The Area 6 crafted +2 temper bill alone was 3,360 embers versus roughly 1,605 earned over a modeled six-area journey. Keep upgrades rewarding and compare typical inventory before setting enemy HP against a maximum build.

## Where the bot spends its turns

| Hero | Active / roster fights | Recorded actions | Ultimate starts | Mean charge in → out | Mean Focus in → out | Active fights ending at 0 Focus |
|---|---:|---:|---:|---:|---:|---:|
| Ash | 936/938 | 4,438 | 532 Last Ember | 57.9 → 62.2 | 3.45 → 2.93 | 16.9% |
| Sophie | 711/938 | 3,137 | 348 Spiral Weave | 55.0 → 59.6 | 3.03 → 3.35 | 12.0% |
| Simon | 643/878 | 3,699 | 141 Last Curtain | 48.4 → 52.5 | 3.02 → 2.54 | 18.7% |
| Tess | 469/828 | 2,298 | 261 Falling Star | 43.3 → 49.1 | 2.42 → 2.27 | 23.7% |
| Celestia | 320/828 | 1,599 | 91 Daybreak | 18.4 → 21.8 | 2.33 → 2.73 | 10.0% |

Only one move needs to start for a hero to count as active. The charge and Focus means include the bench. Free entries and scripted actions count. The bot picked from automatically equipped commands and default charge modes. A rarely selected move may never have made its loadout. Use [the individual skill rows](skills/tables.md) to judge alternatives under equal conditions.

* **Ash** used Rising Ember 1,385 times, Heartfire 844 and Quick Slash 35. Keep Heartfire's straightforward burst and the faster, cheaper utility option. Warrior accounts for 23.1% of all effective in-combat charge. Last Ember was the only Ash ultimate seen on these roads. In a different build, a Clean Furnace Heart can refund 76 charge on its own. The [192 matched boss pairs](skills/README.md) with Furnace equipped show why this merits a targeted adjustment.
* **Sophie** cast Storm Lattice 675 times and Frost Lance 648 times, versus just 9 Stone Wards and 4 Tailwinds. Her Echo engine, group damage and defensive access are distinct. Storm Lattice only applied Paralysis on 14 of 96 neutral 65% casts. Do not price that control as guaranteed. Her 146 starts with a full ring make small charge differences consequential.
* **Simon** started Tierce 1,832 times and Coup 547 times. Rend appeared 32 times and Expose just 3. His default Dancer mode rewards dodges. Auto can block cleanly instead, so its charge figures understate a deliberate dodge build. Preserve the high payoff for cashing in Marks. Test target selection and whether Auto elects to dodge before buffing him.
* **Tess** started Heartseeker 527 times, Gale Shot 431 and Pinning Shot 30. She most often ended an active appearance at empty Focus. Her short-delay interrupt, Poison and status-specific Lore earn their places in different fights. Shell Ward is a weak general substitute for Stone Ward. Compare it when Sophie is absent, or when Steady matters.
* **Celestia** started Dazzle 777 times, Mending Light 102 and Benediction 41. This bot often leaves her on the bench and uses her for damage when present. She has the clearest potential for tactical improvement through party selection, Resonance management and timing a rescue. Keep her healing identity.

The [121-command audit](skills/README.md) covers individual formulas, setup, attack types, healing, timing, status effects, costs and recovery through level 50. Strong late specialists include Split Second, Cloud Nine, Party of One, Long Shot and Lighthouse. Keep some moves focused on damage. There is no case here for an additional combo system.

## Recovery and charge

### What was used

| Source in 96 attempts | Uses or stops | HP restored | Unused capacity | Zero return |
|---|---:|---:|---:|---:|
| Rest | 360 | 121,872 | 270,563 | 125 |
| Well | 128 | 30,679 | 94,436 | 44 |
| Overnight sleep | 158 | 215,592 | 365,176 | 4 |
| Level and growth batches | 471 | 24,540 | — | 15 |
| Stand after victory | 146 fights | 15,602 | — | 0 |
| Post-win heal modifier | 11 fights | 893 | 1,207 | 0 |

Regular rest restores 35% plus modifiers, a well 25%, and sleep fills the roster. A level-up adds gained HP to both current and maximum HP, preserving the absolute deficit. Fallen heroes stand at 10% after a win. A shop offers 130 HP per member for 20 gold. The baseline always heals at rest and wells, even when training or filling a ring would be better. Roughly one third returned zero HP. Burning Pact, present at some point on 30 roads, sets an ultimate floor of 60% and disables rest healing. **Zero return includes this veto.** Full sleep removes much of the attrition between acts, while gear, boons, inventory and charge continue to matter. There is still a real decision about surviving the next few stops.

| Combat action | Starts | Effective HP during action | Explicit overflow | Overflow share |
|---|---:|---:|---:|---:|
| Sophie’s Tidemend | 31 | 11,570 | 1,318 | 10.2% |
| Mending Light | 102 | 55,444 | 16,038 | 22.4% |
| Benediction | 41 | 39,431 | 11,811 | 23.0% |
| Daybreak | 91 | 57,352 | 98,956 | 63.3% |
| Vigil | 8 | 2,916 | — | — |

Daybreak’s high overflow points to selecting a party heal for uneven injuries. Review its targeting and the need for an immediate rescue in playtests before cutting its numbers. Positive HP movement also included 1,193 HP in item actions, 47,591 HP between actions and 51,515 HP during other actions. These broader categories include passives and scripted recovery. The overflow hook measures ordinary heals before Overflowing Cup can convert some to wards. The figures are not a claim that all excess was wasted. [Measurement details](methods.md#measurement-boundaries) explain attribution.

**Recovery interactions to preserve and inspect.** Celestia’s direct heals scale with MAG, timing and six percent per Resonance. She needs two Resonance for Mending Light and four for Benediction. With Kindle, Mending Light reaches the party. Regeneration heals 6% per tick, and boons and gear can add healing on a Clean block, Brace, kill, critical hit, or Clean press. Deep Breath and Blood Price have later overrides of 15% and 8% respectively. Glass Heart trades 30% max HP for 3% healing per Clean press. The Runed Lantern and Warm Lantern enable the recurring glow. In [turnMends](../../js/engine.js), `glowMore` is checked as a switch while `dayGlow` changes the multiplier and second target. Verify whether the higher numeric `glowMore` alone was meant to improve the heal before pricing an upgrade around it. The baseline included 95 smith tempers and skipped 158 shop visits.

### Focus, consumables and ultimate charges

* Focus resets at the start of each fight, normally to 2 before bonuses, with an 8-point cap. Across full rosters, 22,766 positive and 23,179 negative points were observed. Regeneration through basics, Clean presses, Brace, bonuses and draughts is ample in aggregate, with important differences by hero. Ending a fight empty does not itself penalize the next fight. HP, bottles and rings are the meaningful resources to conserve.
* Auto consumed only **12 bottles in 938 fights**, including three Potions, five Focus Draughts, three Rising Ash and one Rainwater. All 31 losing fights began with at least six bottles across all types. This does not guarantee an applicable item or a free turn. The current Auto valuation considers a Potion below 30% HP and scores a revive at a fixed 260. Late damage can easily outscore either option. Test a rescue policy against a projected lethal next action, accounting for turn cost and the remaining pouch. Keep the 35% Potion and 30% Rising Ash while validating that policy.
* An alternate Auto policy offered one priority Potion per fight below 45% HP when an enemy was due before the acting hero returned. Across 807 shared fights Potions rose from 3 to 301. Clears were **65/96 → 64/96**, with 14 gains and 15 losses. In Area 6 this improved clears from 10 to 12. In Areas 1 and 2 it cost two clears each. A broad intervention can consume turns that would have prevented the damage. Test predicted lethal hits specifically.
* The [shop and crafting model](builds/README.md) found shortages in 24/600 areas at one Potion every other fight but 396/600 at one per fight. In the moderate-demand ledger, 597/600 area clears crafted something and 429 immediately tempered it. The assumptions include guaranteed victories. Set prices using both demand and actual play, since Auto comes nowhere close to stressing the pouch.
* **Break supplied 22.85% of effective in-fight charge**, compared with 23.05% Warrior, 14.20% Echo, 13.92% Marksman, 10.12% Clean blocks, 9.75% shared falls, 3.00% Healer, 1.66% Dancer and 1.45% other direct grants. A living active breaker gets 15 and other living active heroes get 8 before rate modifiers. Clean blocks give 2 and foe deaths 5 to active survivors. Warrior rewards a damaging blow at 4/2.5/1 by grade. Echo rewards casts and spending echoes. Marksman rewards crits and kills. Ordinary effective heals can grant up to 35 per recipient and 50 per action. Daybreak does not refill itself from healing.
* Receiving damage is mode-specific. Comrade pays other surviving heroes using 80 times the fraction of the victim's max HP lost, capped at 25 per qualifying blow. It was not selected in the default-mode run. Taking damage can also build Kindle. Do not assume every hit feeds every ultimate. Unselected Slayer, Victor, Ally, Tactician, Finisher and Daredevil modes need dedicated builds. Opening grants and carried charge are excluded from the generation mix.

## Priorities for the next build

| Priority | Decision | What to verify before shipping |
|---|---|---|
| 0 | Repair the Juggler exception in a separate gameplay change. | Reproduce the two seeds, keep the airborne hero record valid through landing and interruption, and test rescue and victory paths. Exclude crashes from difficulty estimates. |
| 1 | Playtest All of Us base multipliers of **1.89 / 1.69 / 1.53** for three, four and five participants, replacing 2.15 / 1.34 / 1.53. | Adding a fourth participant reduced damage in 48/48 matched expansions. The trial eliminated all 48 reversals while keeping the five-person coefficient. It also weakens the three-hero move. Verify unequal gear, fallen members and real boss thresholds first. |
| 1 | Trial **24 base Warrior points per ring-spending action**, before rate bonuses. | Keep kill and Break rewards. With Furnace Heart equipped, immediate repeats fell from 34 to 3 and casts from 340 to 202. The party needed more actions, but total simulated duration fell. The effect on wins was only 190/192 → 189/192. Test partner credit and full-ring starts with human players. |
| 1 | Test assistance and recovery decisions around the first two Rival rematches, Black Sun and Gate. | Measure human guards and action chains separately. Add a second Auto policy that considers a Potion at 45% HP if an imminent hit is lethal and compares it to a kill or interrupt. Keep the current 30% threshold as control. |
| 2 | Keep 35% rests, Celestia's current heals, the 60% Pact floor and +15/+8 Break for the next playtest. | Collect front-line HP and ring state before every elite, and log which alternatives players take at wells and campfires. Compare policy and healing use within each area. |
| 2 | Preserve distinct pure attacks, crowd-control relief and immediate phase follow-ups. | Investigate long enemy runs when a single active survivor has no useful counterplay. Separate guard inputs, scripted interludes, summons and damaging enemy turns. |
| 3 | Revisit the five-minute-plus fights, optional boss extremes and apparent gear or boon outliers with a broader policy sample. | Keep strategic mechanics visible. Reduce repetitive tail turns where players have already solved the mechanic. Avoid increasing HP simply to display an attack. |

### Design context

Square Enix describes a turn of vulnerability after Breaking and a separate decision about when to spend saved Boost Points in Octopath Traveler. That suggests evaluating whether players can plan a Break and choose the best spend window. Here, ring carryover already creates that decision. Keep the breaker’s reward visible and address repeated refunds on the specific action that causes them. [Square Enix on Break and Boost](https://www.square-enix-games.com/en_EU/news/battle-systems)

Nintendo’s Paper Mario manual describes timing on both attack and incoming defense. Hyuugame also ties successful inputs to resource generation and multi-step effects. Separately recording attack-chain completion and guard quality should reveal which mistakes cascade through later turns. [Nintendo’s Paper Mario manual, page 9](https://www.nintendo.com/eu/media/downloads/games_8/emanuals/nintendo_8/Manual_Nintendo64_PaperMario_EN.pdf#page=9)

These are design analogies. The numerical proposals above come from this game’s simulations. All experiments ran in disposable profiles. No balance, story, save or runtime file was edited.
