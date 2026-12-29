# Three Fields · How much stronger is the Dealer?

28 December 2026 · [Full card and matchup results](threepots-fields-ai-results.md) · [Original audit](threepots-fields-audit.md) · [Dealer code](threepots-fields-dealer.js)

**Archived Dealer v20 study.** It scored **69.6%** against v19, including **73.5%** when both players had the same deck. The stronger opponent changed which starters performed best. The custom Blade and Cup deck still won **91.8%** against the other 13 lists. Both projects have since adopted [Option A](threepots-fields-suit-study.md) and updated the Dealer's threat forecast. The commands below select the original v20 rules for the simulations.

All shipped cards, suit rules, decks, opening choices, bonuses and High Stakes timing stayed the same. The seven opponents, Watch and any caller of the Fields CPU use the same new policy. Classic, deck storage and presentation are untouched.

## Head to head

For each of the 28 unordered starter pairings, including seven mirrors, I used 50 shuffles. Each shuffle produced four games. The decks stayed in place while I switched both the starting player and which side used the new policy. The shuffle and game effects share the match seed. Each physical seat has its own AI random stream. Both versions use the same automatic redraw. Later random events can diverge as the actions change.

| New Dealer | Games | Wins | Losses | Draws | Score | 95% margin |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Overall | 5,600 | 3,893 | 1,700 | 7 | 69.58% | ±1.06 pp |
| Plays first | 2,800 | 1,803 | 996 | 1 | 64.41% | ±1.49 pp |
| Plays second | 2,800 | 2,090 | 704 | 6 | 74.75% | ±1.43 pp |
| Same deck | 1,400 | 1,027 | 369 | 4 | 73.50% | ±2.21 pp |
| Different decks | 4,200 | 2,866 | 1,331 | 3 | 68.27% | ±1.19 pp |

A win earns one point and a draw half a point. Approximate margins cluster all games from the same shuffle together. The old policy against itself scored exactly 50% in the 112-game control. The archived Dealer reproduced the actions, board rows and outcomes of all five saved audit traces.

### Which decks benefited?

The first column isolates how well the new Dealer pilots each deck against the old Dealer. Each mirror uses 200 games from 50 shuffles. The last two columns instead measure how well the deck fares against the other six starters when **both players** use the indicated policy. Each deck has 2,400 games per version.

| Deck | v20 score vs v19, same deck | v19 league wins | v20 league wins |
| --- | ---: | ---: | ---: |
| Lucky Draw | 83.50% | 64.3% | 75.0% |
| Second Wind | 78.50% | 78.5% | 74.7% |
| Steel Rush | 55.75% | 75.5% | 72.1% |
| Last Call | 76.25% | 41.4% | 43.2% |
| Crossroads | 68.00% | 43.2% | 39.6% |
| Wild Leaves | 81.00% | 20.5% | 26.1% |
| Stone Circle | 71.50% | 26.4% | 19.1% |

**Stone Circle is the clearest warning.** The new Dealer wins its mirror convincingly, yet the deck won only 11 of 400 games against Second Wind and 11 of 400 against Lucky Draw. Its opponents gained more from better sequencing. Wild Leaves also gained a much stronger pilot and still struggled against the top three. Steel Rush had the smallest mirror gain. Its margin is about five points, so the size of that gain is uncertain. Lucky Draw and Second Wind finished only seven wins apart in the league.

## What the Dealer sees

- **Threats.** It forecasts the next turn with readied attackers and the proper High Stakes bonus. For dangerous positions it checks up to six candidate boards, including the option to stop, against legal visible replies. A lone Guard may need to survive a Shatter, a Crossing and an attack before it protects the pot.
- **Movement.** It considers attack availability, room at the destination, movement costs, covered exits, previously visited pots and fresh Arrivals. A Leaf on a closed pot can still decide the game.
- **Folding.** It can give up an undamaged pot if the survivors can be redeployed. It keeps a promising fold in the search long enough to try the replay and rejects any fold that awards the opponent the match.
- **Combos.** It searches up to eight actions, including the Coin, movement, sacrifices, Farewells, buffs and actual card choices. After one capture a second search looks for a win that starts with a temporary loss of board strength. It replans after every action.

The search keeps five or seven promising continuations per step and uses a soft budget of 190 or 300 simulated actions. The extra finishing search has 120 nodes. A visible reply can use up to six actions and 60 nodes per candidate. Hidden hands and deck orders are unavailable. The Dealer considers the actual offer when it is revealed. For random damage it evaluates the immediate alternatives, then follows a representative outcome deeper into the turn. These limits can miss long setups, an unusual defensive move or a threat from hand. A forecast of safety is never a guarantee.

### Plays worth inspecting

**An undamaged pot buys the win.** In `node tools/threepots-fields-audit.js trace 6 0`, Steel Rush has already won left. On turn seven, after Whaler lands, it has four mana, an empty hand and 10 HP in middle. It folds middle to recover Mire Stalker. Replaying Stalker on the right removes Hunter through Blade. Cold Blades still has its attack and strikes the last four HP. A rule forbidding healthy folds misses this finish.

**One empty slot is worth three damage.** I replayed `node tools/threepots-fields-audit.js trace 9 1` to the start of Lucky Draw's sixth turn and gave both Dealers that position with identical fixed rolls. Both played The Old Hand in middle, raised Figurehead from two attack to three and chose Barrier. The previous Dealer filled a slot on the right with a fresh Shipwright and moved Lodger from the captured left pot. It hit for six and ended three short. The new Dealer moved Lodger, then spent its last mana to move Figurehead into the remaining slot. Fair and Foul, Lodger and Figurehead each hit for three, taking the pot and match.

**A Drake changes the attack twice.** In `node tools/threepots-fields-audit.js trace 7 1`, Wild Leaves plays Ember Whelp on the left on turn eight. Crossing to Storm Drummer on the right turns it into a 5/5 Ember Drake. After Stone Circle reinforces the right pot, Drake moves back left and hits for eight under High Stakes. Night Postman takes the remaining two HP. The moves work together across turns. The search planned each turn separately.

**A six-action combination.** In the [Relay test](threepots-fields-ai-check.js), spending the Coin makes seven mana. Playing Keeper in middle enables Relay Knife on the left. Gleaner buffs the Knife so it can take out Cinder Beetle, the four-HP Stone Guard. Ash Jackal keeps its attack for the pot. The test accepts any winning sequence. The [fold tests](threepots-fields-fold-check.js) also require the Dealer to keep a shielded defender in place and avoid the six-mana double Gull play from deal 1139.

### What changed in play

| Actions in the 5,600 head-to-head games | v19 | v20 |
| --- | ---: | ---: |
| Moves | 8,079 | 19,038 |
| Moves costing mana | 593 | 2,929 |
| Moves from captured pots | 883 | 2,149 |
| Moves triggering a new Arrival | 3,030 | 6,169 |
| Shatters | 420 | 1,206 |
| Sacrifices | 688 | 981 |
| Folds | 184 | 198 |
| Cards returned by folding | 184 | 225 |
| Returned cards played again | 128 | 203 |
| Returned cards played again that turn | 45 | 190 |

The two Dealers folded almost equally often. The difference is how often the returned cards mattered immediately. The new Dealer won 110 of its 198 games with a fold, versus 31 of 184 for the old Dealer. These are selected positions. They cannot tell us how often the same player would have won by holding. One fold can return several cards.

## Balance with both players upgraded

Each comparison below reuses the original deals and starting orders. Win rates in these leagues count outright wins. The [detailed tables](threepots-fields-ai-results.md) cover all starter pairings, seven custom decks, 127 collectibles, 28 legendaries, traits, costs and seven same-cost substitutions.

| Starter league, 8,400 games each | v19 | v20 |
| --- | ---: | ---: |
| First player wins | 44.2% | 44.4% |
| Mean rounds | 8.74 | 8.83 |
| Winner of the first pot wins the match | 81.2% | 77.6% |
| One side captures both pots on the same turn | 15.6% | 12.2% |
| First two pots go to different sides | 28.4% | 36.8% |
| Games with a fold | 555 | 678 |
| Games settled after consecutive passes | 45 | 169 |
| Total moves | 30,054 | 49,648 |
| New Arrivals through movement | 10,362 | 17,894 |

Games still have a median of eight rounds under v20. Ninety percent end by round twelve. A first capture is less predictive, yet the leader still converts more than three quarters of the time. The first player scored 44.43% with draws split, with an approximate paired 95% margin of 0.82 percentage points. The advantage of going second persists. Watch the increase in pass settlements when testing with people.

**Movement gained real uses.** Wild Leaves went from 4.80 to 8.40 moves per game. In random decks, Ember Whelp was played in 52.7% of games where it had a legal opportunity, up from 36.8%. In Wild Leaves it went the other way, from 58.5% to 36.1%. With 19 teammates fixed and the same opponent, Whelp still trailed Cloud Eel by 2.32 ± 1.70 points. Its alternative in the deck matters.

**Two cards still merit targeted testing.** With 700 paired deals per substitution, Skiff Man beat White Stag by 7.82 ± 2.34 points and Glassblower beat Millstone Man by 7.21 ± 2.08. These are comparisons with specific cards at the same cost. They do not isolate a suit effect.

**Blade and Cup remains the outlier.** It won 829/910 against starters and 1,082/1,200 against other custom decks. In the separate mixed test it won 2,864/3,120, up from 2,792/3,120. Even Second Wind, its toughest opponent in that test, won only 49/240. Blade and Cup won 87.2% going first and 96.4% going second. A change to initiative alone is unlikely to solve this matchup spread.

## Lab tests

The lab changes one setting or a specified combination, keeping deck lists and seeds fixed. Both players use the same version. The game resolves each simulated action under the trial rules. The AI is tuned for the live rules, so an experimental rule may change how accurately it estimates a position.

| Blade and Cup against 13 other decks, 3,120 games each | v19 wins | v20 wins | v20 mean rounds |
| --- | ---: | ---: | ---: |
| Live effects | 89.5% | 91.8% | 7.33 |
| Blade deals 1 and Cup excludes itself | 79.1% | 83.5% | 7.88 |
| Both suit triggers off | 53.7% | 53.3% | 10.66 |

**Keep the current effects for now.** The proposed two numerical reductions still leave the strongest list winning more than four games in five. Turning both effects off is useful for diagnosing their combined influence, but it costs about three rounds per game in this test. I would next test a limit on repeated triggers in one pot, compare cheap enablers in the same deck slots, and check that human players still get satisfying movement turns. I would keep initiative changes separate until those results are clear.

**Redraws.** In the mirror trial the measured side won 1,517 of 3,150 games using the normal redraw, 1,518 keeping everything and 1,531 sending the two most expensive cards back on a first-player miss. The last option reduced first-turn misses from 534 to 498 across the table. Fourteen extra wins on the same deals are modest evidence. The current redraw is unchanged.

**Changing only one suit shifts the advantage.** On the same 3,360 games per variant, reducing Blade damage alone dropped Steel Rush from 72.8% to 56.1%, but Second Wind went from 74.7% to 81.1%. Excluding the arriving Cup alone dropped Second Wind to 55.0% while Steel Rush climbed to 84.4%. Either isolated change made the best starter more dominant.

**The Coin deserves its own test.** On the 5,040-game second seed the first player won 43.9% with the normal rules, 45.3% with the responder's turn-two bonus delayed and 48.5% with the Coin removed. The gap between the highest and lowest deck win rates stayed above 54 points in all three. Removing the Coin also removes real combo lines, including the Relay example. I'd look for a way to preserve that choice before removing it.

**High Stakes.** Lowering the bonus from +3 to +1 raised mean rounds from 8.80 to 9.47 and Second Wind's win rate from 74.7% to 80.6%. I'd keep the current bonus during the next balance test.

The [complete tables](threepots-fields-ai-results.md#lab-comparisons) use the following lab switches.

- `live` uses the installed rules. `cut` sets Blade damage to one. `support` excludes the arriving Cup from its own buff. `soft` combines those two changes. `plain` switches both triggers off. `calm` sets the High Stakes bonus to +1.
- `delay` moves the responder's turn-two mana bonus to turn four. `softDelay` also applies `soft`. `late` moves the responder's first-turn bonus to turn three. `coin2` and `coin3` delay access to the Coin. `noCoin` removes it.
- `mixed`, `mixedSoft` and `mixedPlain` put Blade and Cup against each other list under the indicated rules. `mirror`, `keep` and `fish` compare the regular redraw with the two one-sided alternatives described above.

## Verification and reproduction

The balance rerun covers **129,540 game runs** with v20, matched to the v19 audit. This includes 8,400 starter games, 10,000 random deck games, 6,370 custom versus starter games, 4,200 custom league games, 19,600 substitution games and 80,970 rules, opening and mixed-deck trials. The separate 5,600 head-to-head games bring the total to **135,140**. Repeated deals and treatments are correlated. Controls, timing samples and regression games are excluded.

The tactical tests cover next-dawn damage, movement from closed pots, fold timing, Relay, hidden draws, known choices and isolated search branches. An additional 14 seeded games made only the lengths of both decks and the opponent's hand accessible, with the public board frozen. All 898 actions applied legally. In a separate 224-game desktop Node run with one worker, v20 took a median of 0.30 ms per decision, 6.32 ms at the 95th percentile and 13.79 ms at the 99th percentile. Of 8,820 decisions, 71 exceeded 16 ms and one reached 54.26 ms. The old Dealer's 95th percentile was 0.81 ms. The stronger AI costs more CPU time. A physical phone and a live browser frame budget remain unmeasured.

Run the following in PowerShell from the project root. The script writes temporary JSONL in a new directory and prints the comparison to the console. The archived policy is for the Node labs only. Worker count changes the partitioning of deals.

```powershell
node tools/threepots-fields-ai-check.js
node tools/threepots-fields-fold-check.js
node tools/threepots-fields-audit-check.js
$dir = New-Item -ItemType Directory -Path (Join-Path $env:TEMP ([guid]::NewGuid()))
$prior = $env:FIELDS_DEALER
$priorRules = $env:FIELDS_RULES
try {
  $env:FIELDS_RULES = 'v20'
  node tools/threepots-fields-ai-duel.js 1 621591 1 control
  node tools/threepots-fields-ai-duel.js 50 621591 4
  node tools/threepots-fields-ai-duel.js 2 414145 1
  foreach ($policy in 'v19','live') {
    $env:FIELDS_DEALER = $policy
    $base = Join-Path $dir.FullName $policy
    node tools/threepots-fields-audit.js 200 live 611277 6 > "$base-live.jsonl"
    node tools/threepots-fields-audit.js 5000 pool 833221 6 > "$base-pool.jsonl"
    node tools/threepots-fields-audit.js 65 challenge 554971 6 > "$base-challenge.jsonl"
    node tools/threepots-fields-audit.js 100 duels 930111 6 > "$base-duels.jsonl"
    node tools/threepots-fields-slots.js 700 773119 6 > "$base-slots.jsonl"
    node tools/threepots-fields-audit.js 80 live,cut,support,soft,plain,delay,calm 391127 6 > "$base-trials.jsonl"
    node tools/threepots-fields-audit.js 80 coin2,coin3,late,noCoin 391127 6 >> "$base-trials.jsonl"
    node tools/threepots-fields-audit.js 225 mirror,keep,fish 245711 6 >> "$base-trials.jsonl"
    node tools/threepots-fields-audit.js 120 mixed,mixedSoft,mixedPlain 180977 6 >> "$base-trials.jsonl"
    node tools/threepots-fields-audit.js 120 soft,softDelay,delay,live,noCoin 180291 6 >> "$base-trials.jsonl"
  }
} finally {
  $env:FIELDS_DEALER = $prior
  $env:FIELDS_RULES = $priorRules
}
$files = foreach ($study in 'live','pool','challenge','duels','slots','trials') {
  foreach ($policy in 'v19','live') { Join-Path $dir.FullName "$policy-$study.jsonl" }
}
node tools/threepots-fields-ai-report.js @files
```

The [report generator](threepots-fields-ai-report.js) checks seeds, game counts, opponents, deck and card exposures, first-player totals and matched costs before writing the tables. The [head-to-head runner](threepots-fields-ai-duel.js) records per-deck results, moves, folds, same-turn replays and timing. Neither lab estimates human win rates or how enjoyable a matchup feels.
