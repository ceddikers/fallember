# Character and skill audit

[Tables for every ability](tables.md) · [Skill data](skills.json) · [Warrior trials](warrior.json) · [Team and pair trials](crew.json) · [Reproduction scripts](../../../tools/balance/skills/)

**The two highest-priority findings are both about ultimate attacks.** Adding a fourth living participant consistently weakened All of Us. Ash can also recover most or all of his ultimate ring during an attack that just spent it. Test these interactions before changing everyone’s charge or healing. The rest of the kit offers real choices between direct damage, stagger, delay and future resources. No live values were changed.

The main test covered 36,947 actions across 121 commands. The additional 152 actions varied shared moves and 384 full fights tested the Warrior refund limit. The numbers below measure command performance under specified conditions. A player has to learn the move, select it for the trip, sustain its costs and time its use.

## What each character brings

| Character | Solo commands | Basic at 65%, damage / Focus gained | Strongest direct Focus move at 65%, no setup | Same comparison with setup | Strongest total Clean Focus damage on three enemies |
| --- | ---: | ---: | --- | --- | --- |
| Ash | 21 | 1,904 / 1.51 | Split Second 8,405 | Split Second 11,414 | Ashfall 16,119 |
| Sophie | 17 | 1,863 / 1.98 | Cloud Nine 6,282 | Cloud Nine 6,282 | Closed Book 18,186 |
| Simon | 21 | 1,526 / 2.12 | Party of One 5,033 | Party of One 10,901 | Black Ice 13,929 |
| Tess | 35 | 2,110 / 1.35 | Long Shot 8,222 | Long Shot 13,340 | Timber 17,709 |
| Celestia | 16 | 592 / 2.46 | Lighthouse 5,558 | Lighthouse 5,558 | Open the Door 12,207 |

Counts include Simon’s Unmasked basic, all 18 Lore moves and the Arena calls. The table uses level 50 so late unlocks can compete. The main campaign checkpoints in the [full tables](tables.md) matter more for first clears. For example, at level 30 a Clean Heartfire deals 4,981, Storm Lattice 5,242, Blade Waltz 3,544, Heartseeker 3,925 and Dazzle 1,340 per target. None of the five level 43 finishers participates yet.

### Ash

- **Keep Heartfire as the simple burst choice.** At 3 Focus it averages 5,795 damage at 65% versus Phoenix Spiral’s 4,733. Spiral instead earns 19.6 Warrior points versus 5.6, builds 3.87 Heat versus 0.62 on an unburned target, and deals 24.8 Clean stagger versus 18.7. The latter has six timing prompts. Its average push is only 0.172 enemy turns at 65%, versus 0.466 for the cheaper Rising Ember. A Clean hit at the end of either fully successful move reaches the generic boss push cap.
- **Early moves have jobs.** Rising Ember costs 2 Focus and deals 6,401 Clean single-target damage. Quick Slash costs 1, recovers in 0.60 turns and granted Haste in 82% of uses. Searing Brand trades 2,460 Clean damage relative to Rising Ember for faster recovery and Weak. A susceptible boss loses 30% damage for one action. Blazing Rush trades the debuff for Burn and stagger. Backdraft applied Stun in 45/96 uses. Hearthguard protected the front in 67/96.
- **Choose by target count.** Cinder Wheel gives 9,888 total against three. Wildfire Relay gives 7,017 with more pressure on the primary foe and Burn on successful timing. Sunbreaker gives 14,739 at 4 Focus. Ashfall needs another point, pays off with 16,119 and Blind, and shortens the wait from 1.60 to 1.40. Runaway Blade and Split Second should keep their high direct damage. Two embers equal 4 Heat. Starting full raises Split Second from 11,093 to 15,473, including Heat’s passive contribution.
- **Watch Firebreak’s practical payoff.** 3,328 Clean for 1 Focus looks efficient, yet the basic does 3,311, builds Focus and recovers faster. Its advantage is a ward for a threatened ally. In this setup it absorbed at most 154 if fully spent and averaged 59 offered at 65% even with enough Heat. Keep its low price. If players skip it, first check whether the protected ally is attacked before the ward expires.
- **Ultimate pacing.** Last Ember gives 14,800 with 1.50 recovery. Twin Embers gives 11,688 with 0.80 and less refund. Every Ember is the late single-target payoff. The Old Mammoth is faster than Furnace Heart but gives 28 Warrior points against Furnace Heart’s 76 and has substantially less stagger. See the refund experiment below.

### Sophie

- **Water Echo is an important decision.** Wisp Bolts grants it on a sequence without misses. Frost Lance takes it for delay and can strip two plates. Riptide gives more damage per Focus on an unarmored enemy, delays without setup and makes Water. A Frost Echo adds delay to Chain Spark’s bounces. A Water Echo nearly doubled Hailbloom’s measured Freeze success from 21/96 to 48/96 by relaxing the timing requirement. It also lets Storm Lattice arc to other enemies, leaving Paralysis on the primary target.
- **Control is conditional.** Storm Lattice applied Paralysis only 14/96 times at 65%. The five-Clean requirement alone suggests about 12% success for independent 65% presses. Two affected turns become one against a generic boss and each has a 35% skip rule. Read a successful application separately from an actual lost turn. For guaranteed loss once the effect lands, Cloud Nine’s Water Echo Stun succeeded 39/96 times. Thin Ice’s Slow and Closed Book’s Silence require their respective Echoes and fell to one turn on a generic boss. Boss-specific immunity, a lock guard or a phase cleanse can still intervene.
- **Damage and support.** Fire Lark’s Clean hit deals 5,903 plus Burn, and ready Wind supplies two stacks worth 386 per tick before cleansing. Kilnfall gives wide coverage with Fire Echo Burn. Tailwind trades a turn for Haste and a possible Focus grant. Stone Ward can offer 3,123 across the front. Tidemend serves as quick off-healing. Both are useful reasons to spend Focus even if the next offensive spell has to wait.
- **Save Echoes thoughtfully.** Spiral Weave rises from 14,919 to 17,695 with Fire, Frost and Storm stored, and refunds 45 charge through Echo spending. Fire is not among its matching elements. Small World rises from 11,322 to 13,626 on each target with that same setup. The spider call preserves Echoes and supplies earlier multi-target damage. Against a plate-heavy foe Sophie’s damage holds up because Plate affects the physical component only.

### Simon

- **Builder risk matters.** Blade Waltz makes five Marks on Clean timing, yet averages 2.57 Marks and 2,642 damage at 65%. Triple Axel averages 3.50 and 4,945 for one more Focus. Feint averages 1.51 Marks, 0.586 enemy turns of push and 0.60 recovery for 1 Focus. Fleche averages 1.80 Marks when delay has already reached its cap. Remise’s generous gold zone supports setup. Tierce and Arabesque offer the same three-Mark ceiling with different damage, gold timing and Haste. Black Ice is the late option to prepare several targets.
- **Finisher threshold.** At 65%, five ordinary Marks raise Coup from 2,094 to 6,312 for only 2 Focus. They raise Party of One from 5,033 to 10,901 at 5 Focus. After a Clean Blade Waltz, exactly 5 of the 8 maximum Focus remain if Simon started full. Half Measure preserves some Marks. The Unmasked basic deals 2,321 versus Passata’s 2,662 on this crit-suppressed target. Its point is to regain Focus during the critical-damage window.
- **Rend and Expose are specialized.** At five ordinary Marks, Rend gives 1,872 immediately plus 1,090 per tick for three turns. Even collecting all three ticks gives 5,142, below Coup’s immediate 6,591. Golden Marks extend Bleed and defense bypass matters. Estoc gains an additional Mark against bleeding targets and loses just 140 at 100 Plate versus Coup’s unprepared loss of 788. Expose needs a target that evades or survives multiple follow-ups. Near a cleanse threshold favor direct damage.
- **Death Spiral is strong with the bot.** It produced Doom in 96/96 at 65% and switched to two turns of Vulnerable in the generic boss check. Two targets may have very different value because a normal can die before the third turn and a boss can immediately cleanse. Last Curtain also reached its full damage in all 96 trials. The Lion and the Man and The Glass Angel both build and cash in Marks across enemies. Brilliant has the highest prepared group ceiling. Avoid weakening the entire kit based on the bot’s key-string proficiency.

### Tess

- **Long Shot earns its setup.** Full Steady and Study lift it from 10,246 to 17,088 Clean, ahead of prepared Falling Star’s 14,775. Four Steady require two perfect basics from empty and the shot still costs 5 Focus. Full Steady grants one guaranteed critical hit at normal cap and preserves the damage bonus across that release. Hawk Dive supplies a cheaper innate critical. Joyride, Quickdraw and the basic trade immediate damage for the next Steady payment. At 65%, Quickdraw averaged 3,489 versus Heartseeker’s 4,756 at the same 3 Focus and 1.40 recovery. Its 1.71 Steady after casting and occasional critical from empty distinguish it.
- **Control has unusually good access.** Pinning Shot costs 1 with 0.60 recovery, 9.4 Clean stagger and up to 0.30 boss push. Gale Shot offers Haste. Heartseeker applied two turns of Poison in 67/96, worth up to 10% of ordinary or 5% of boss max HP across two ticks. Study reinforces penetration and unlocks Lore. Sunder Shot removes defenses and can apply Weak after Study. Keep Piercing Shot as cheap group coverage, Arrow Rain for airborne groups, Timber as late raw area damage, and Run Wild for a prepared full-ring sweep. The two Arena calls trade stagger for damage and have earlier access depending on tournament progress.
- **Lore choices.** Pop Fly and Still Second tie at 26.4 Clean stagger. The latter leads at 19.2 stagger with 65% timing but costs 4. Thunderhead and Rime Coffin each applied their lock in 67/96 on normal targets. Rime Coffin also sets up a physical shatter. Tether Shot and Ghost Herd offer single or group Slow, Wingbeat group delay, Snare Line grounding, Burrow Shot Blind and Knell group Silence. These should compete for a slot according to the next encounter’s immunities.
- **Lore support.** Gore Shot gives Vulnerable, Rod Arrow enhances Storm damage, and Vent Shot converts existing Burn into damage. Without Burn or Steady it deals only 2,351 Clean. Starting with three Burn stacks plus full Steady and Study gives 9,526. Snatch is nearly free against an unbuffed target at 65% with mean net Focus of −0.38. Stoneskin, Mist Veil and Kept Light trade immediate damage for protection or a future attack. Shell Ward is a niche substitute when Sophie is unavailable. At 3 Focus, it offers 1,122 absorption versus Stone Ward’s 3,123, with slower recovery. Test the value of its Steady gain and lineup flexibility before increasing its MAG scaling.

### Celestia

- **Healing remains a distinct job.** Lantern Song restores 2.46 Resonance and 2.46 Focus on average at 65%. Mending Light costs 2 Resonance. A single basic can often fund another, subject to timing. Benediction costs 4 and Vigil 5. A basic with all Clean presses provides 4. Mending Light immediately filled up to 35 charge and Benediction up to 50 when healing meaningful injuries. Daybreak restored the party and supplied no healing-based charge to its own ring.
- **Defense has a timing cost.** Sanctuary’s Regen and Protect landed together in 46/96, as did Vespers’ Shell. A perfect Sanctuary offers up to 18% max HP per standing ally over three ticks in addition to physical mitigation. Lullaby landed in 55/96 with no boss application. Avoid waking a sleeping group with an immediate sweep. Lantern’s Blessing landed in 55/96, giving two or three attacks at +30%. Saving a strong ultimate until this buff lands has an obvious payoff. Dazzle gives group damage with short delay. Lantern Comet adds Blind on all Clean.
- **Her late offense complements the role.** Hold On Tight applied Confusion in 25/96, with boss immunity. Lighthouse delivers 8,425 damage and 31.9 stagger on Clean timing with no status required. Open the Door averages 1,073 immediate healing and 49.4 charge on a hurt party while building Resonance. It costs 5 Focus. At full Clean and minimum Resonance it heals 1,389 versus Benediction’s 2,355. Keep that distinction. The Black Peacock provides offensive coverage but drains Resonance. As Loud as I Can preserves it. Daybreak is still the recovery choice.

| Direct recovery | Cost | Clean HP at L7 / L30 / L50 | Mean HP at L50, 65% | What the figure measures |
| --- | --- | --- | ---: | --- |
| Tidemend | 2 Focus | 625 / 1,353 / 1,938 | 1,410 | One main ally plus the Clean team bonus |
| Mending Light | 2 Resonance | 389 / 851 / 1,166 | 1,113 | One ally. The HP deficit limits the upper end |
| Benediction | 4 Resonance | 585 / 1,524 / 2,355 | 1,931 | Three injured allies |
| Vigil | 5 Resonance | 212 / 368 / 512 | 422 | One fallen ally |
| Open the Door | 5 Focus | locked / locked / 1,389 | 1,073 | Three injured allies, starting at zero Resonance |
| Daybreak | Full ring | 1,125 / 2,563 / 3,563 | 3,135 | Two injured allies and one fallen ally |

These are **actual HP increases** in a wounded fixture. For example, Mending Light’s nominal base is 6.6 × MAG before the remaining Resonance bonus and timing. Its target at L50 is missing 1,166 HP, so even +20 MAG adds zero effective healing to a Clean cast here. This limit also explains why Tidemend can appear close to Benediction. Compare like injuries and recipient counts. A ward’s offered HP may never be spent.

## Shared attacks and charge

### The fourth participant can reduce All of Us damage

All of Us costs the three active fighters’ full rings and pushes both partners back one ordinary turn while Ash recovers for 1.60. Living reserves contribute without spending their rings. The cast is once per fight, on Ash’s turn after two pair moves have been learned. The code builds different attacks by crew size and composition, then sets a power multiplier in [OFT.power](../../../js/team.js).

With Ash, Sophie and Simon at level 50, adding Tess to reserve reduced Clean damage from 51,010 to 36,940 on one target. Adding Celestia brought it back to 46,934. This matters even after all five join because the team move checks who is alive. A fourth living member can make reviving someone before the attack feel like a mistake.

| Base power at 3 / 4 / 5 participants | Mean L30 damage at 3 / 4 / 5 | Mean L50 damage at 3 / 4 / 5 | Three-to-four drops | Worst change |
| --- | --- | --- | ---: | ---: |
| Current 2.15 / 1.34 / 1.53 | 30,296 / 22,773 / 30,510 | 46,641 / 35,056 / 46,934 | 48/48 | −29.52% |
| Trial 1.95 / 1.65 / 1.53 | 27,477 / 28,040 / 30,510 | 42,303 / 43,167 / 46,934 | 24/48 | −4.30% |
| Revised 1.89 / 1.69 / 1.53 | 26,626 / 28,723 / 30,510 | 41,000 / 44,210 / 46,934 | 0/48 | +1.15% |

Means use one target and equal weighting per composition. The drop count and worst change use all 12 possible additions to Ash-led trios at both levels, each with one or three targets. All 16 four-to-five comparisons improved at every setting. The existing scaling for enemy count stays unchanged. All participant sets were sorted in a fixed order. The exact same front line was retained for the Ash, Sophie and Simon example. Other composition changes can also move a participant between bench and front.

**Playtest the revised numbers.** This leaves the full crew unchanged, lowers three-person damage by about 12% and raises four-person damage by about 26%. Test uneven levels and weapons, two-target battles, weakness, mid-fight casualties and the cost of delaying three separate ultimates. At equal gear this removes the incentive to leave a fourth fighter down. It is a proposal, and does not guarantee monotonic damage on every build.

### Where the ten pairs pay off

The [pair table](tables.md#shared-moves-versus-separate-starting-ultimates) compares equal gear and empty setup. Firestorm, Crossfire and Sunfall beat the two starting ultimates by 4–7% on one foe and by 82–106% across three. They also grant Ash 60, 96 and 100 Warrior points respectively. Dawnbreak restores HP and grants 84. Tide Hymn and Great Bell provide group healing while Arrowstep more than doubles separate direct damage across three. Rime Spiral deals only 58% of the two starting ultimates on one target. Its 88 stagger and Freeze are the return, so reconsider it against a Freeze-immune target.

**A five-Mark test changed the verdict on two pairs.** Night Hunt went from 13,805 to 29,423 and Thunderline from 22,017 to 41,527 with no Steady or Echo set. Both used all five Marks. Simon can leave them before a swap. Rime Spiral, Great Bell and Arrowstep spent the Marks but showed no extra damage from preloading five ordinary Marks at full timing. Plan a finisher before those moves if the target already carries a large stack. These trials only compare ordinary Marks on a single target. See [the paired probe results](crew.json).

### How much an ultimate pays back

The engine credits Warrior for each damaging blow, including the partner’s hits when Ash leads. On Clean, each adds 4 before bonuses. Furnace Heart’s 19 damaging hits earn 76 before the 15 for breaking the target or 5 for defeating it. A Clean Last Ember earns 24. The same engine limits actual healing charge to 35 per recipient, 50 per action, and excludes healing by ultimates. Simon’s default Dancer relies on well-timed dodges and Tess’s Marksman relies on criticals and kills. Their zeroes on the training target do not represent full-fight income.

**Experiment.** Limit Warrior to 24 direct base points per action that spends a ring, before charge-rate bonuses. Preserve Break, kill, defensive gains and the other modes. Use Furnace Heart, with Ash’s ring already full, so that the policy can actually encounter this rule. The broader campaign bot’s default Ash loadout does not exercise Furnace Heart.

| Boss | Wins live → cap | Furnace casts | Repeats | Party actions | Enemy actions | Total seconds |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Harbour Master | 48 → 48 | 69 → 44 | 1 → 0 | 941 → 974 | 286 → 295 | 8,525 → 8,023 |
| Nell | 47 → 47 | 18 → 9 | 0 → 0 | 759 → 772 | 220 → 225 | 6,723 → 6,583 |
| Three at the Gate | 47 → 46 | 107 → 53 | 11 → 0 | 737 → 944 | 301 → 360 | 8,131 → 8,120 |
| Stranger, Act 18 | 48 → 48 | 146 → 96 | 22 → 3 | 2,222 → 2,342 | 766 → 787 | 19,126 → 18,492 |
| 65% timing only | 94 → 93 | 190 → 103 | 22 → 0 | 2,751 → 3,047 | 914 → 989 | 23,954 → 23,394 |
| 100% timing only | 96 → 96 | 150 → 99 | 12 → 3 | 1,908 → 1,985 | 659 → 678 | 18,551 → 17,824 |
| All 192 pairs | 190 → 189 | 340 → 202 | 34 → 3 | 4,659 → 5,032 | 1,573 → 1,667 | 42,505 → 41,218 |

Each boss used 24 seeds per timing, with both variants run on each seed. Repeats mean another Furnace Heart as the next recorded non-free Ash action. Other fighters can act between them. Turn counts refer to actions started, including scripted and free actions. Seconds include animation. A Clean Furnace Heart alone occupies 26.6 simulated seconds, so extra actions can fit in less time when there are fewer such casts.

The biggest response was at the Gate at 65%. Casts fell from 59 to 28 and enemy actions rose from 175 to 226. Two wins became defeats and one defeat became a win there. No other pair flipped. **There is strong evidence for a change in frequency and little evidence for a change in win rate.** Test the cap with chosen loadouts in a sustained run before adoption. Preserve the reward for setting up Break. Human feedback should decide whether the extra intervening actions improve play.

## Interpretation and reproduction

**Damage and time.** For a neutral hit, multiply the move’s power by 3, timing, element and other modifiers. Basic attacks also multiply by 0.8. The STR component uses its own hit coefficient and K/(K+DEF). Subtract effective Plate once per physical hit and clamp that part to zero. Add the MAG component with K/(K+RES), round and apply a one-damage floor. Ordinarily Clean, Good and missed timing scale by 1.5, 1 and 0.5. Individual moves can terminate early, average grades, share a release or unlock a finisher. See [fightDamage and fightOdLand](../../../js/engine.js). A wait of 1 costs 100/speed on the combat clock. Presentation time is separate.

An extra 20 STR adds 600 to Clean Heartfire versus 205 from 20 MAG. The same MAG investment adds 629 to Storm Lattice and 1,162 to Spiral Weave. A 100 Plate test cut Phoenix Spiral by 700 versus 140 from Estoc and zero from Storm Lattice. High hit counts benefit from stagger or charge but can lose to Plate. Against late act bosses, the engine also discounts the portion of certain stacked ultimate multipliers above 4× by 30%. Neutral training numbers omit those build and encounter effects.

**Command fixture.** Every command executes in the real game loaded by [the audit harness](../../../tools/audit.js), without saving. Availability is forced for story, Lore, bonds and Arena. Level thresholds still apply. A fresh fight supplies expected stat growth, starting equipment, no upgrades or boons, three allies at approximately 25% HP, and one or three identical neutral Tuskers with 20 DEF, 20 RES, K = 100 and zero evasion. The lead uses exactly the required Focus. Vigil and Daybreak use one downed ally. Forced criticals remain active. Damage spread, random criticals, incidental Heat Burn and Break are suppressed. A generic boss test sets both the boss status flag and the encounter tier for push resistance, without any individual immunity. All 1,518 applicable Clean damage forecasts matched. Forecast and combat share engine code, so this checks consistency.

Prepared commands begin with full Heat, the required Echo or Fire/Frost/Storm, five ordinary Marks, full Steady plus Study, or full Resonance as appropriate. Heartfire and Vent Shot also receive a Burning target with three stacks. Pairs use the lead’s setup plus five Marks when Simon participates. The additional pair test isolates Marks alone. Ready values exclude setup time and cost. Five preset Marks can coexist with a masked Simon in this artificial fixture. The tables’ effect descriptions draw from [the project move guide](../../../tools/move-guide-notes.js) and shared move cards. The measured status columns cover the target’s final status list, Slow, Bleed and Rod Arrow, plus friendly status flags including Haste, Blessing and Veil. Study, Marks, special flags, cleansing, interrupted attacks, later ticks, ward consumption and every conditional card effect are outside those percentages.

**Timing.** Each move has 96 uses at 65% both with and without setup, 48 each at 40% and 85% without setup, and deterministic Clean and no-input tests. Random draws start from a shared seed by repetition. Draws can diverge inside an action when a timing branch changes. Each next command starts fresh. A 96-use rate near 50% has roughly ±10 percentage points of sampling uncertainty under independent trials. The same seeds are reused across commands. Key strings permit corrections, and the bot schedules the right input even after it inserts a wrong key. In this fixture Furnace Heart, Last Curtain and all ten pairs matched full direct damage in every 65% trial. The results likely flatter string-based moves relative to skills requiring five separate Clean hits. Evaluate these on a device before tuning their output.

**Matched fights.** The [Warrior comparison](../../../tools/balance/skills/warrior.js) runs the existing [build stress test](../../../tools/audit/build-stress.js) with its primary-stat growth, area equipment, upgrades, normal timing windows, 85% HP and a full roster. Ash, Sophie and Simon start in front. Acts 12, 15, 17 and 18 use lead levels 25, 28, 30 and 30. Drafts use 18 boons except 10 at the Gate. Each pair must match starting fighter stats, HP, charging state, modifiers, Focus and boon list. Combat starts with identical seeds. Input draws restart per side, kind, move and occurrence. Identical enemies share the occurrence counter. Once the two fights take different branches, subsequent targeting and combat rolls can still diverge. Results include those consequences. No map or future draft can change between arms.

From the project root, run the following with Node and Chrome. The first command regenerates the data and detailed tables. The second reads the saved files, checks internal consistency and prints the comparisons. This analysis is a dated interpretation and requires review after rerunning.

```powershell
node tools/balance/skills/run.js
node tools/balance/skills/check.js
```

Set `CHROME` to override the browser path and `SHARDS` for the number of tabs, normally two. Use `--skills-only`, `--crew-only`, `--warrior-only` or `--checks-only` for selected passes. `PAIRS` changes the number of Warrior seeds per boss per timing. No script edits runtime files or the player’s save. Keep generated one-off browser profiles and raw command traces outside the project.
