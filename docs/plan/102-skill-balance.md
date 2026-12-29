# 102 · Party skill balance

The five heroes keep their existing stat growth, unlock levels and input timing. **Focus pays for the action. A character's own gauge changes what that action can do.** An early move can stay in an endgame loadout by being cheaper, recovering sooner or setting up a stronger follow-up.

## What the player can do

- **Ash** can spend a full 8 Focus on Phoenix Spiral and Split Second. Six Clean cuts build 6 Heat. The slash spends 4 of those points for 25% extra damage on that hit. He can instead use Firebreak for 1 Focus and turn two embers into a ward on the unwarded ally with the lowest HP percentage. Saving the Heat keeps his passive damage bonus.
- **Sophie** can use Mend before Thin Ice for Slow, Riptide before Cloud Nine for Stun, or Kilnfall before Closed Book for Silence. Those combinations cost 6, 7 and 8 Focus respectively. Each finisher still deals damage without an Echo. An enemy's status immunities still apply.
- **Simon** has a reason to equip level 16 Blade Waltz at level 50. A Clean Waltz builds five Marks for 3 Focus, leaving exactly 5 for Party of One. Triple Axel deals more up front but costs 4, so it pairs more easily with a cheaper finisher like Coup.
- **Tess** can fill her normal Steady bar with two Clean basic attacks, then put the guaranteed critical hit into Long Shot. Full Steady pays for one critical hit. Automatic hits from that same release retain the damage bonus until the next release. Hold It, Six Steady and Open Season still modify the rule. Rod Arrow costs 1 Focus to set up a storm attack. Vent Shot rewards spending an enemy's accumulated Burn.
- **Celestia** has a 3-Focus attack in Hold On Tight, a single-target 5-Focus attack in Lighthouse and a group attack with healing in Open the Door. The heal resolves even if the first hit clears the field. A dedicated party heal still matters. At level 50, Benediction with its minimum 4 Resonance restores 785 HP per ally and can cleanse. Open the Door restores 463 per ally starting empty or 534 starting full.

## Party effects and boss counters

The four moves work from an empty personal gauge. Damage costs, input timing and the existing Clean finishers are unchanged. The listed durations are before upgrades.

| Hero | Move | Input and effect | Against bosses |
| --- | --- | --- | --- |
| Tess | Heartseeker | Clean release poisons the main target for 2 turns at 5% max HP each. Existing Poison keeps its timer. A longer gear proc still lasts its full duration. | 2.5% max HP per turn |
| Sophie | Storm Lattice | Five Clean keys paralyze the main target for 2 turns. Each affected turn has about a 35% chance of being lost. A Water Echo spreads damage only. | Half duration, rounded up. Normally 1 turn. |
| Celestia | Hold On Tight | Three Clean notes confuse the target for 2 actions. It can hurt itself instead of acting. | Immune to Confusion |
| Simon | Death Spiral | Finish the key string for Doom. The foe falls at the start of its third turn. Recasting and Long Curse leave that countdown alone. | Doom-immune foes get 2 turns of Vulnerable instead, unless also immune to Vulnerable. |

Individual immunities still apply. The crowned shield lists them. Smoke tests for all four moves are in `tools/audit/party-effects.js`.

## Enemy buffs

The first eligible use of each listed move grants a self-buff. A defeated, interrupted, Broken or Arena Open fighter gets no buff. Each fighter has its own allowance. Removing or stealing a buff spends that opportunity for the fight. Protect cuts physical damage by a third and Shell cuts magic damage by a third. Regen restores up to 6% of max HP once. Haste shortens recovery after the following action. Revive stays off this list because death can drive a phase transition or the end of an encounter.

| Buff | Bosses and triggering moves | Regular enemies and elites |
| --- | --- | --- |
| Protect | Frozen Bearer · Glacier Fall, Ember Smith · Quench | Bead Counter · Kneel, Empty Boat · Umbrella, Ring Dancer · Inside |
| Shell | Pilot · Follow My Light, Ink Master · Second Coat, Selka · Moonrise, Lancet · Through the Glass | Ashwalker · Ash Curtain, Lamp Moths · The Cloak |
| Regen | Host · On the House, Lord Haru · Tea Break, Cloud Eel · Shed | Strider · Graze, Bath Attendant · Breathe In, Siren · Breath |
| Haste | Harbour Master · Plot a Course, Nell · Skipping, Smuggler · Under the Sail, Champion · Younger, Pulse · Shift Up | Lamp-tail · Circle, Bell Boy · Right Away, Clockwork · Wind Up |

All boss grants last one turn or action. Regular and elite Protect and Shell last two turns, giving Tess time to respond. The new regular and elite grants start in Area 2. See `js/enemy-buffs.js` for the move IDs and `tools/audit/enemy-buffs.js` for the timing, Snatch and Sunder Shot checks.

## Boss timing

A direct push and a lost Break turn affect the clock separately. Most bosses take half of each push up to a shared 30% of a turn. The Frozen Bearer takes 20% of each push with a 20% cap. Losing a turn does not reset the allowance. After losing their last Break turn, the Bearer and Brack wait half a normal turn to recover, down from 70%. Brack keeps standard push resistance. Heavy Fall still grants its extra skip. Slow still affects the next action. The turn preview and combat use the same limits.

- Frozen Bearer, 30 matched level 5 campaign fights per setting with Glacier Fall granting Protect in both. The boss averaged 6.67 actions, up from 6.07. The average longest party streak dropped from 7.27 to 6.73 actions. All ten perfect-input fights gave the boss four actions instead of three. Seven party actions in succession were still possible.
- Brack, eight seeds at each of three timing settings. On perfect timing he averaged two actions, up from 1.5, and always got to act. The party won all 24 fights at each setting. The 30% push cap was rarely reached.
- An earlier Black Sun trial with faster Break recovery left the longest streak at 14 and reduced wins at 55% timing from seven to four out of eight. The move adjustments below keep the standard Break rules.

### Recovery after boss attacks

Recovery is measured in multiples of the boss's normal wait, `100 / speed`. The changes below affect the next turn after an attack. Windups, hit timing, guard rewards, phase priority, status rules and scripted openings stay the same. Arena bosses already use separate timing rules and peaked at five turns.

| Encounter | Move recovery before → after | Most regular party turns before → after |
| --- | --- | --- |
| Frozen Bearer | Glacier Fall 1.40 → 1.30 | 7 → 6 |
| Hunter's Nest | Wing Smash 1.20 → 1.05, Storm Breath 1.20 → 1.10, Eye of the Storm 1.40 → 1.25 | 9 → 8 |
| Black Sun | The Sun Comes Down 2.00 → 1.20, Hundred-Year Flame 1.70 → 1.30, Ember Clash 1.60 → 1.25, Dead Men's Swords and Black Comet 1.50 → 1.25, Burning Wheel 1.50 → 1.20, Black Fangs and Cinder Breath 1.30 → 1.20 | 14 → 8 |
| Nobody | Stroll 1.15 → 1.00 | 11 → 7 |
| Rival, round three | Heaven's Applause 1.60 → 1.20 | Party 10 → 8, solo 3 → 2 |
| Harbour Master | All Aboard 1.20 → 1.00, Cast Off 1.25 → 1.10 | 8 → 6 |
| Whaler | The Big One 1.50 → 1.30 | 7 → 7 |
| Fair and Foul | Clap of Thunder 1.10 → 0.95. The pair pass the remaining wait to each other on a swap. | 10 → 8 |
| Brack | Pillars 1.05 → 0.95 | 9 → 9 |
| Hester | Six 1.10 → 0.95, Turn Round 1.10 → 1.00, Daylight 1.15 → 1.05 | 10 → 9 |
| Gunnar | Nine Years 1.40 → 1.10 | 11 → 9 |
| Champion | Door 1.05 → 0.90, Younger 1.05 → 0.95 | 9 → 9 |

The matched run covers 47 story, duel and optional encounters plus 40 Arena rounds. Each used six seeds at each of 55%, 80% and 100% timing accuracy. Every enemy action interrupts the streak, including phase moves and attacks by adds. A skipped turn leaves it going. Each multi-hit move counts once. Free entry and scripted moves count toward actions only. The two maxima can come from different sequences.

- Among the 846 non-Arena fights, nine or more consecutive regular party turns occurred in 6 fights, down from 20. All six involved both Break and Paralysis. Two began before Gunnar could act. No streak reached ten, including free moves. These are observed highs in isolated simulations.
- The Black Sun's maximum after The Sun Comes Down fell from 14 regular turns to 8. Its nine-action peak included a free entry after Dead Men's Swords. Party wins held at 17/18.
- Party wins fell from 717 to 712 in the 846 fights. The five fewer wins were all at 55% timing, with two against Gunnar and one each against the Frozen Bearer, Hunter's Nest and the third Rival party fight. Recheck these during human play. The 720 Arena fights matched the earlier outcomes and peaks.

To repeat the story and optional comparison, use the following audit. The optional `streaks` array holds per-seed maxima for regular turns and all actions. The `after` and `moves` fields describe the first longest action sequence. A null `after` means the opening of the fight.

```powershell
node tools/audit.js tools/audit/fights.js "$env:TEMP/boss-streaks.json" 5 '{"areas":[1,2,3,4,5,6],"stages":["boss","opt","duel"],"skills":[0.55,0.8,1],"n":6,"streaks":true}'
```

### Party Stun Guard

When Stun lands on a party member, that character resists further Stuns until they complete their next regular turn. A skipped turn, a cleanse, a swap, a free action or another character's turn leaves the guard in place. If Stun lands during an action, finishing that action keeps the guard. Once Stun clears, the status panel shows **Stun Guard** until the character acts. Other effects and enemy resistances are unchanged.

In a repeat of the 1,566 fights above, the guard stopped three repeat Stuns, all in the first solo Rival duel. No character took two Stuns without acting in between. The longest streak by one boss fell from five actions to four, counting the Rival's counter and including phase moves in the audit. In the longest sequence, Ash resisted Crescent Fang's Stun after Heartstopper and used Rising Ember before Skylark. Every other encounter kept its previous maximum.

Party wins went from 712 to 711 in 846 non-Arena fights. At 55% timing on seed 1, Ash used Last Ember before Half Moon and lost the duel. Arena wins stayed at 469/720. All 280 phase moves were followed by the boss's regular turn.

## Boss phase resets

When a hero finishes an action and its follow-ups, **PHASE READY** announces a major change. The boss clears harmful effects and takes the next ordinary slot. Immediate player actions already earned can finish first. The phase move plays in full, clears any new debuffs from counters, then gives the boss the next normal turn. **ACTS AGAIN** signals that turn. The turn strip shows both actions, followed by normal recovery. Other fighters keep their places.

| Boss | HP that readies a priority transition |
| --- | --- |
| Frozen Bearer | 60% for The Mere Gives Way and 25% for The Ember Wakes |
| The Black Sun, Brack | 65% for the first takeoff and Low Tide respectively |
| Whaler, Nell | 62% |
| Pilot, Host, Harbour Master | 58% |
| Hester, Ink Master, Selka, Model Maker, Otto, The Two as One, Smuggler | 50% |

- The cleanse removes harmful statuses including Poison, Burn, Bleed, Slow, Silence and Paralysis. It ends Break and clears pending skips, including Heavy Fall and One Favor. Stagger resistance still grows after recovery.
- Effects attached to the target also clear, including Rod Arrow, Burning Ground, one-use vulnerabilities and delayed damage such as Sticky Charge. Marks, Gold Marks, Study, petal counters and resources held by heroes stay. Positive buffs keep their usual timers.
- A defeated boss or an interrupted phase move gets no extra action. If a hit crosses two thresholds, the next move cannot grant a third consecutive action. The Black Sun's first takeoff qualifies. Flying up again in the same phase does not.
- The Black Sun's 35% feint, Brack's broken blade, rescues and other special openings keep their timing. A transition during the boss's natural turn still gets the reset. Scripted turns and Arena encounters use their own rules.

The two Frozen Bearer transitions, the Ink Master's scroll and the Smuggler's moon transition can deal damage. The party may have to defend twice in succession.

For a new encounter, share a read-only `phaseMove(F, u, natural)` check with the boss AI. Return the move ID only when the next action really changes phase. Use `natural` to preserve an opening until the boss's regular turn. Never call the AI to preview an action. The AI can advance counters or spend a one-time attack.

## How to price a move

Compare at the same level, equipment, resistance and input quality. Measure the entire action including Clean finishers, then check a miss and a prepared use separately. Count actual targets and how long the character waits for another turn. Movie length has no bearing on that wait.

For a neutral hit, the engine in [engine.js](../../js/engine.js) uses the following calculation, simplified to omit encounter rules and bonuses.

```text
scale    = 3 × move power × timing × element × basic attack modifier × other bonuses
physical = hit STR coefficient × STR × K / (K + DEF) × scale
magic    = hit MAG coefficient × MAG × K / (K + RES) × scale
damage   = max(1, round(max(0, physical − remaining Plate) + magic))
```

K defaults to 100 and can vary by area. Basic attacks use 0.8. Timing normally contributes 1.5 for Clean, 1 for Good and 0.5 for a miss. Multi-input attacks can average grades, link hits to a release, cut a chain short or add a Clean finisher. Plate applies per physical hit. Each Clean basic input normally restores 1 Focus. The bar starts at 2 and caps at 8.

For a quick comparison, divide damage by the same hero's basic attack damage. Subtract the move's turn delay in basic turns, then divide by Focus spent. This estimates **extra damage per Focus** in units of a basic attack. Compare similar jobs and inspect the other effects separately. A basic attack also builds Focus, so this number alone cannot predict a rotation.

| Focus | Typical Clean damage for an offensive move | What can justify less damage |
| ---: | --- | --- |
| 1–2 | Fast attack or setup, often around one basic | Haste, pierce, Marks, a ward, a useful Echo |
| 3 | 2–2.4 basics on one target or about 1 per enemy | Heat gain, turn delay, stagger |
| 4 | 2.6–3.2 on one target | Strong setup, wide coverage, control |
| 5 | 3.3–4.3 on one target or 1.6–2.4 per enemy | Healing, control, Marks that raise the prepared hit |

These are tuning ranges for the damage dealers. Judge Celestia against party damage and actual HP restored because her basic attack is unusually weak. Compare ultimates to each other at a full ring. In normal campaign play they spend the ring and no Focus. The ranges add no damage multiplier to the engine.

For example, the 3-Focus Heartfire deals 1,795 at level 6 and 7,657 at level 50, about 2.4 and 2.3 times Ash's basic attack. At level 50, Phoenix Spiral deals 7,083 for that same price, builds more Heat and inflicts 24.8 stagger against Heartfire's 18.7. Heartfire can earn an extra ember against a Burning foe.

## All 20 late unlocks

Level 50 with starting gear, Clean inputs, neutral target, 20 DEF and RES, no Plate, random crits, damage spread or Break. Damage is **per enemy hit**. The second number, where shown, uses full Heat, five ordinary Marks, full normal Steady or three matching Echoes. It excludes the turn and resources needed to prepare. Delay is the wait for the next turn relative to a basic attack.

| Hero | Level | Move | Cost | Delay | Damage | Main use |
| --- | ---: | --- | ---: | ---: | ---: | --- |
| Ash | 33 | Runaway Blade | 4 | 1.20 | 9,314 → 10,998 | Single target, builds Heat |
| | 38 | Ashfall | 5 | 1.40 | 5,373 → 6,268 | Group, Blind on Clean landing |
| | 43 | Split Second | 5 | 1.30 | 11,093 → 15,473 | Single target, two-ember bonus |
| | 48 | Every Ember | Ring | 1.80 | 20,444 → 24,535 | Highest single-target damage for Ash |
| Sophie | 33 | Thin Ice | 4 | 1.40 | 4,722 | Group, Water Echo adds Slow |
| | 38 | Cloud Nine | 5 | 1.50 | 10,698 | Single target, Water Echo adds Stun |
| | 43 | Closed Book | 5 | 1.60 | 6,062 | Group, Earth Echo adds Silence |
| | 48 | Small World | Ring | 1.50 | 11,322 → 13,626 | Group, matching Echoes double their elements |
| Simon | 33 | Triple Axel | 4 | 1.25 | 6,926 | Single target, builds five Marks |
| | 38 | Black Ice | 5 | 1.40 | 4,643 | Group, builds four Marks on each |
| | 43 | Party of One | 5 | 1.30 | 5,448 → 11,619 | Last hit gains 50% per Mark |
| | 48 | Brilliant | Ring | 1.80 | 9,414 → 14,447 | Group, spends each enemy's Marks |
| Tess | 33 | Joyride | 4 | 1.20 | 8,761 → 10,001 | Single target, multiple releases |
| | 38 | Timber | 5 | 1.35 | 5,903 → 6,499 | Group damage |
| | 43 | Long Shot | 5 | 1.35 | 10,246 → 17,088 | Concentrates damage in one arrow |
| | 48 | Run Wild | Ring | 1.80 | 12,374 → 16,509 | Group volley |
| Celestia | 33 | Hold On Tight | 3 | 1.15 | 5,152 | Single-target damage and Confusion |
| | 38 | Open the Door | 5 | 1.35 | 4,069 | Group damage and party healing |
| | 43 | Lighthouse | 5 | 1.30 | 8,425 | Single-target damage |
| | 48 | As Loud as I Can | Ring | 1.80 | 9,594 | Group damage |

Each point of Heat adds 2% damage up to 10 points. Two embers equal 4 Heat. Split Second works at zero Heat. A Good input or miss keeps the embers. A Clean, damaging slash checks the Heat remaining after any weapon payment. The extra 25% applies only to the slash. The finisher uses the remaining Heat. Firebreak needs two embers at the start and two Clean cuts, and spends only when there is a ward recipient.

## References

Octopath Traveler II gives Boost Points several uses, including hit count, damage, healing and support duration. That informed the choice between saving Heat, damage and protection. [Square Enix combat overview](https://www.square-enix-games.com/en_US/news/octopath-traveler-ii)

In Shin Megami Tensei Liberation Dx2, Ashura's last skill rank keeps its previous damage bonus and lowers MP cost by one. A cheaper skill can open up a new sequence. [SEGA skill adjustments](https://d2-megaten-l.sega.com/en/sp/news/detail/093967.html)

Final Fantasy XIV's White Mage trades potency per recipient for coverage between Cure II and Cure III. That comparison informed Celestia's group healing. [White Mage job guide](https://na.finalfantasyxiv.com/jobguide/whitemage/)

## Checks

In Chrome, the single-command audit exercised 5 basics, 67 skills, 19 ultimates including calls and 18 Lore commands. It equips the selected command directly, with story and Arena access enabled. It checks level availability, payment, completion and Clean damage predictions. It does not simulate acquisition of a Lore move or an Arena reward.

- 4,290 uses at ten levels, including Clean single and group attacks with and without setup, plus missed inputs. All 2,936 applicable Clean damage predictions matched exactly. Another 1,744 uses exercised mixed timing at level 50.
- 23 actions checked linked skills, Heat thresholds, weapon payment, wards, status effects and last-enemy healing. Another 14 checked Steady and upgrades.
- The bot won 409 of 432 isolated boss fights after tuning and 414 before. The largest drop was the level 7 Stranger fight, from 39/48 to 35/48. Watch it in human play. Returning Last Ember to its former delay produced 36/48 in the same test.
- In a separate level 50 comparison, two starting lineups each used 12 seeds against the Act 18 boss. Default and late loadouts both cleared 24/24. The late loadouts used 1,096 party actions versus 1,331 with defaults. These include swaps and scripted actions. This is one boss with simulated timing and no route attrition.

To repeat the command checks, run these from the project root in PowerShell. Reports go to the temporary directory.

```powershell
node tools/audit.js tools/audit/skill-balance.js "$env:TEMP/skill-balance.json" 4 '{"levels":[1,6,15,24,30,33,38,43,48,50],"modes":["one","three","ready","groupReady","miss"]}'
node tools/audit.js tools/audit/skill-balance.js "$env:TEMP/skill-mixed.json" 3 '{"levels":[50],"modes":["one","ready"],"skill":0.65,"n":8}'
node tools/audit.js tools/audit/skill-chains.js "$env:TEMP/skill-chains.json" 1
node tools/audit.js tools/audit/steady.js "$env:TEMP/steady.json" 1
node tools/audit.js tools/audit/party-effects.js "$env:TEMP/party-effects.json" 1
node tools/audit.js tools/audit/enemy-buffs.js "$env:TEMP/enemy-buffs.json" 1
node tools/audit.js tools/audit/bearer-delay.js "$env:TEMP/bearer-delay.json" 1 '{"n":10}'
node tools/audit.js tools/audit/phase-priority.js "$env:TEMP/phase-priority.json" 1
node tools/audit.js tools/audit/stun-guard.js "$env:TEMP/stun-guard.json" 1
```
