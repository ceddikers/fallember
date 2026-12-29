# Repeating the balance audit

Use the project root, Node 24 and Chrome. The repository’s [audit harness](../../tools/audit.js) loads the working tree through `index.html`, with sound and the frame loop off, in disposable profiles. Set `CHROME` if the executable is elsewhere. Close unused Chrome jobs on a low-memory machine. One tab per job works. The study can run in stages.

## Fast path with saved results

```powershell
node tools/balance/summarize.js
node tools/balance/retest.js
node tools/balance/tables.js
node tools/balance/dashboard.js
node tools/balance/check.js
```

This reads [attempts.json.gz](attempts.json.gz) and [focus.json.gz](focus.json.gz), rebuilds the tables and embeds local JSON into a single HTML file. The archive contains JSON arrays, readable with Node’s `zlib.gunzipSync`. It also preserves per-fight action lists, resource movements, drafts and map stop IDs. A file opened directly in the browser needs no server.

## New measurements

```powershell
node tools/balance/campaign.js hyuu-timing.tmp.json 16 base,easy,expert,perfect 3
node tools/balance/campaign.js hyuu-check.tmp.json 1 base,mirror,break6,shops,all 1
node tools/balance/campaign.js hyuu-controls.tmp.json 16 base,rest,break6,pair,normals,all,natural6,saveUlt,shops,refill 3
node tools/balance/focus.js 1 10 96
node tools/balance/focus.js 1 32 0 follow
node tools/balance/summarize.js hyuu-timing.tmp.json hyuu-controls.tmp.json
node tools/balance/campaign.js hyuu-new.tmp.json 16 base,break6 2 16
node tools/balance/campaign.js hyuu-whaler.tmp.json 16 base,whaler 1 0 5
node tools/balance/campaign.js hyuu-rescue.tmp.json 16 base,rescue 2
node tools/balance/retest.js hyuu-new.tmp.json hyuu-whaler.tmp.json hyuu-rescue.tmp.json
node tools/balance/tables.js
node tools/balance/dashboard.js
node tools/balance/check.js
```

The campaign command takes an output path, seeds per area, comma-separated configurations, tab count, optional seed offset and optional comma-separated areas. For example, `node tools/balance/campaign.js more.json 8 base,break6 1 16 3,4` adds eight **new** seeds each for Areas 3 and 4. Use an output path outside the repository for scratch runs. Supply all desired batches to the summarizer together. It rejects inconsistent duplicates and requires a baseline for locked comparisons. Do not combine different builds. The focus command takes tabs, normal seeds per selected formation and Whaler seeds per variant.

Run the [skill probes](skills/README.md), [foe census](foes/README.md) and [build grid](builds/README.md) independently before the dashboard when refreshing all suites. The prefix and level rolls in [campaign.js](../../tools/balance/campaign.js) come from the existing [attrition runner](../../tools/audit/attrition.js), and the isolated setup in [focus.js](../../tools/balance/focus.js) comes from [fights.js](../../tools/audit/fights.js). If those change their layout the audit fails at the extraction boundary. Check constants, scenario coverage, identity replays and denominators again before accepting a new snapshot.

## How matching works

* A unit of analysis is an **area and seed**, with failure ending that run. Seed index i starting at zero gives (i + 1) × 797 + 987. The same 16 indices are reused across areas. Fresh areas start at levels 1, 7, 12, 18, 23 and 28, with randomized unlocked upgrades and preset gear. Areas 5–6 use earlier boss gifts and older protection. Area 1 begins with Sophie on a generated road and recruits the others at gates. This is a set of independent three-act attempts, with no treatment for grinding, returns to town or save-long mastery.
* Natural campaigns use the game's map, encounter and offer logic. Route, draft selection, level bonuses, browser randomness, fight randomness and bot timing have separate seeded streams. Changes to Auto swaps still change bench XP and reward eligibility. Some choices draw from the same run stream as later enemies. Natural simulations preserve these consequences.
* The locked arm records each baseline stop before reveal. It restores the map random state, the other random streams used for the stop, the roster order, learned moves, levels, stat gains, skill loadout, upgrades, gear, maximum HP and exact acquired boon list. A change in max HP preserves the missing HP in points, floored at one. Reached encounters are checked against a signature including actor stats, enemy stats, formation, game and bot RNG states. HP deficits, ultimate charge, spent items and combat decisions carry forward. Fixing the bench order means a different rotation cannot silently alter the next fight’s opening party. The match is an experimental constraint, so some locked progression histories would not arise through normal play.
* Each fight uses the same starting streams within a 65% pair. Identical calls get identical draws. A skipped move or a different multi-hit chain changes which later actions use those draws. This is **not** a per-hit replay after a branch. A new stop restores the recorded outside-combat streams. The locked arm stops matching at the first death. A survivor can play out an unpaired tail for the area result. Per-fight comparisons exclude that tail. Skill sweeps use the game's native bot seeding, which includes proficiency. Compare those as distributions.
* The identity arm runs the same rules through this process and demands exact encounter log equality. Cached map layouts use the same seed and act and advance the real stream by the recorded number of draws. Rebuilding the 65% cohort independently provides a second check. The original runner's 96 roads were compared by area and seed on encounter names, HP, levels and results. Reading its tab-concatenated rows in area order would mislabel several areas.
* Each interval uses the Wilson method for a single proportion. The paired test conditions on discordant pairs and uses the exact two-sided binomial tail. Neither accounts for selection of experiments after looking at results, multiple comparisons, reused seed indices across areas, common encounters, or bot-specific policy. Read them descriptively. A zero change in small samples does not establish equivalence.

## Test names

| Key | Intervention |
|---|---|
| base | Current rules, 65% Auto, random offered boon with first legal recipient, first affordable smith temper, drink at wells, heal at rests, full overnight recovery. Shops passed. |
| easy, expert, perfect | Natural 40%, 85% and 100% Auto inputs. These names are test keys. The game’s difficulty option is unchanged. |
| mirror | Locked identity replay of base. |
| rest | Ordinary rest share 35% → 30%. The normal rest modifiers and Burning Pact veto still apply. |
| break6 | Shared Break charge +8 → +6. Breaker stays +15. All other charge sources unchanged. |
| pair | Rest and Break changes together. |
| open, pace, normals | For selected groups from global act 4, advance the first qualifying member to 0.01 timeline units after the first hero if later, multiply native move delays of its kind by 0.85, or combine both. Applies only in that encounter. In the isolated test a boon delaying the opening takes priority. |
| whaler | Multiply Watching, Mind the Boom and Old Ones recovery by 0.80, giving 0.56, 1.04 and 0.96. No phase or ultimate edit. |
| partial | Only in the follow-up for four formations. Shorten the selected member’s initial wait by 15% while keeping it behind the first hero. Seeds 6173–6204. |
| rotate | Isolated Whaler alternative. Replace the Watching slot with Morning Throw, consume the slot cooldown and omit its next-attack bonus. |
| all | Rest, shared Break, both normal tweaks and the Whaler recovery variant. |
| natural6 | Same Break change with natural branching. |
| saveUlt | In normals only, filter ult, pair and team choices from Auto options where alternatives exist. |
| shops | Natural purchasing policy. Buy one heal under 80% whole-roster HP, then first affordable boon without an unresolved universal recipient. |
| refill | Restore full HP before every fight. All other resources still carry. |
| rescue | Put one Potion first on the Auto list when the weakest eligible ally is under 45% HP and at least one enemy is forecast before the acting hero returns. At most one priority offer per fight. Ordinary Auto choices remain available. |

The opener screen targets the first matching Spindle, Fogfang, Kite, Miller, Porter, Cold Blades, Quiet, Tiger or Unseen in eligible groups. Not every kind has a qualifying group after the act cutoff. See [focus.json](focus.json) for exact formations. The isolated test uses the same inert map layout per local act and reseeds draft generation after loading. It never travels on that map. It pairs the actual skills, stat rolls, gear, units, initial charge, boons and seed states for each variant. The census and isolated screen use different seed samples. Do not subtract one from the other.

## Measurement boundaries

Campaign actions count starts, including free attacks, scripts and forced actions. Swaps are changes of bench membership or order observed at an action start. Duration is simulated fight time. Zero recorded incoming damage can coexist with many enemy actions. HP is the rounded sum of remaining HP over roster maximum, or of active heroes for front-line columns. Entry follows initial engine effects. Exit precedes XP and road recovery. A bench left alive on defeat can keep whole-roster exit HP above zero.

A property observer measures positive and negative HP, Focus and charge changes on the original roster during simulation. HP deltas floor negative HP at zero. Positive changes can include revivals and scripted resets. Spending is gross decreases including drains and any pool redistribution. For healing, the move attribution is the **action in progress**. Healing from gear and passives can occur during those actions. The `sigOverheal` hook captures explicit overflow of ordinary direct and party heals before optional ward conversion. Passive clamps, many revives, initial effects, merchant opportunities skipped, and alternate benefits of resting or visiting a well have no comparable raw combat overflow. An overnight full refill is budgeted as 100% of max HP. Wasted capacity at a refill is not equivalent to wasted finite currency.

No optional dialogue costs, training choices, first solo Rival gamble, surprise hunt, random visitor or optional payouts in the attrition cohort. The isolated and build suites test optional opponents separately. Item and swap use come from Auto. Prices, shopping behavior, drops and scarcity under higher demand are additional ledger tests, not observations of real players. A bot can predict a boss, recognize inputs and choose targets differently from a human. It changes action selection with current HP and available rings. Timing skill affects both offense and defense, and a nominal miss on a guard can become a successful dodge. Full execution in these tests does not model reading a new telegraph.
