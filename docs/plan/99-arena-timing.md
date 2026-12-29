# 99. Arena attack timing and fair warning

The Arena is for challenge. Keep the hit schedules, speed, power, guard windows and prize thresholds. Preserve the floor markers as a way to see who is next. Keep timing in the animation and sound.

## What changed

- **Lord Haru.** Stand Up Straight could hit at 1.35 or 1.80 seconds after the same first tap at 0.85. His hand reached the same waiting pose at 1.07 in either case. Only the last 70 ms of movement distinguished the early tap. The Arena version now starts each scabbard windup 300 ms before contact. Allow Me carries the blade through each swing, then draws back on the next strike's clock. Both changes carry into And You, Too. The sword draw keeps its own tell. The preparation sound plays once per beat. In the shared sound code, floating point rounding can no longer put a 500 ms gap on different sides of the swish cutoff.
- **Targeting.** Fifteen moves planned several targets but kept damaging the first. In Gambit's Two On and One Across, the second strike pointed at Tess and hit Simon again. Another 21 party attacks could end if their first recipient went down. Follow the Arena move's planned targets through resolution and continue while heroes remain. This preserves counter eligibility and avoids rolling targets a second time.
- **Nobody.** Not Looking, Which One? and Keep Up copied the last wave's miss into the next one. Not Looking could reject a perfect block at 8.60 because the player missed at 6.30. One press still covers a simultaneous wave with 1 ms offsets between heroes. A later wave gets its own judgment. The shared rule also applies to Nobody on the road.
- **The White Hare.** Repeating the same seed could change Dream Kick's length, the fifth target in Behind the Moon and the order of attacks after waking. These decisions now use the fight's random stream. The fight keeps its branching patterns and the same odds. The exact sequence on an old seed can change.

## Checks

The browser audit starts the real moves against one, two and three heroes using three rhythm selectors. Repeated selectors can produce the same pattern. It checks the move's loaded tell data, scheduled contact, exact input grades and Haru's preparation. The separate miss cases give heroes extra HP to keep every planned target available. The knockout cases spend the Phoenix Feather first so an automatic revival cannot hide the failure. Clean defenses can cut Nobody's strings short. Missing Back and Forth ends the rally.

The fastest measured opener was 850 ms and the tightest distinct follow-up was 420 ms. Those intervals are measured on the fight clock. They do not tell us how early a player can recognize a particular cue. The audit treats a shared wave as one press. Nobody's alternating player attacks in Nobody's Turn use the attack key even in the dodge test.

| Input test | Attack IDs | Setups | Timed inputs judged clean | Unguarded tests | First target fell | Miss then block |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Normal block | 449 | 4,041 | 12,455 | 1,347 | 40 | 9 |
| Strict dodge | 449 | 4,041 | 12,455 | 1,347 | 40 | 9 |
| Generous block | 449 | 4,041 | 12,455 | 1,347 | 40 | 9 |

Additional local checks covered Nobody returning 77 eligible moves in each of his two counter modes. Tested all three combinations of beats for Allow Me into Stand Up Straight, including each sound's scheduled time. Reviewed muted frames of Haru's quick and delayed taps, Nobody's Last Cut and Outrider attacks. In 24 repetitions of the same seed, the Hare went from 17 different awake sequences to one. Across 24 different seeds it still produced 16 orders.

## Challenge

Used the combat bot in disposable browser profiles with the tournament's ready-made run, expected stat growth, upgrade choices, normal timing windows and fixed levels. The settings below control how the bot attempts inputs. The bot knows the hit times. These are mechanical comparisons, not rates for human players.

Each benchmark includes all 40 rounds at their tournament levels plus The Last at 40, 45 and 50, with four seeds per round. Rounds start fresh. The final totals use the repeated Salt tests after the Hare correction. The original Hare could vary even with the same seed.

| Bot setting | Before | After |
| --- | ---: | ---: |
| 0.60 | 78 / 220 | 78 / 220 |
| 0.80 | 190 / 220 | 184 / 220 |
| 0.95 | 220 / 220 | 220 / 220 |

Separate five-round trials used the Arena's round transition with party order, gauge and supplies carried over. Ran each tournament at its listed level and The Last at the three higher levels, once each at 0.80 and 0.95. The bot finished 7 of 11 and 11 of 11 tournaments respectively. At levels 40, 45 and 50 both attempts finished The Last. No timeouts. These runs hold progression fixed and skip menus.

**Watch Salt.** The four-seed sample alone made The One Who Fell and The Giant look nearly impossible. Adding 16 seeds per fight gave 9/20 and 12/20 at 0.80. At 0.90 on the 16 added seeds those rounds went 16/16 and 15/16. Keep the difficulty. Ask first-time players which rhythm surprised them, especially when The One Who Fell changes sides. Check whether they can learn it on the next try without sound.

## Repeat the timing checks

```powershell
node tools/audit.js tools/audit/arena-timing.js "" 3
node tools/audit.js tools/audit/arena-timing.js "" 3 '{"windows":"strict","dodge":true}'
node tools/audit.js tools/audit/arena-timing.js "" 3 '{"windows":"generous"}'
```

The timing checks are in the project. The outcome comparisons, special counter cases and captured frames were local experiments.
