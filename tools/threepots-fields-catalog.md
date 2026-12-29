# Three Fields · Card reference and performance

The performance figures below use the original v19 Dealer. See [updated card and matchup tables](threepots-fields-ai-results.md) for the same deals played by v20.

[Return to the design audit](threepots-fields-audit.md) · [Rules and glossary](threepots-fields-abilities.md)

Each of 5,000 independently sampled deck pairs played twice with initiative reversed. Each deck was a uniform sample of 20 different collectible cards. Across 10,000 games that gives 400,000 deck slots. All 127 cards were tested. Ember Drake only appears through Ember Whelp, which receives its results. The four icons have their usual effects in addition to the printed text. The 28 cards costing 5–7 are the legendaries.

Inclusion, opening and played scores count draws as half. They describe the decks containing these cards. Teammates, curve, survival and the Dealer’s choices all influence the result. Opening is the final five before the second player draws. Redraw is the share of initial copies sent back. Legal counts games where the Dealer could actually play the card at some decision, after any coin use. Play rate divides unique games played by legal opportunities, once per game. A card that never left the deck contributes only to inclusion. Replays add damage without inflating play rate.

Starter codes are CR = Crossroads, WL = Wild leaves, SR = Steel rush, SC = Stone circle, SW = Second wind, LD = Lucky draw, LC = Last Call. A dash means no starter includes the card. All usage percentages below come from random decks. Starter codes describe the separate seven premade lists.

## The 28 legendaries

| Card | Mana | ATK/HP | Suits | Printed effects | Starters |
|---|---:|---:|---|---|---|
| Glassblower | 5 | 3/5 | cup | Arrival: Give an ally Shield. Shield. Shatter: Deal 2. | CR SW LC |
| Millstone Man | 5 | 3/6 | cup | Guard. Farewell: Heal allies for 2. | — |
| Moon Reaper | 5 | 5/4 | blade | Arrival: Sacrifice for +2/+1. Slay: Heal this pot for 1. Ravage | CR LC |
| Nobody | 5 | 3/5 | leaf + stone | Guard. Crossing: Heal 2 HP. | WL |
| Sable | 5 | 4/4 | blade | Rush. Ravage | SR |
| Scaled Lancer | 5 | 4/4 | blade | Rush. Slay: Heal 2 HP. | SR |
| Tailor | 5 | 4/4 | blade | Arrival: Deal 2 to the strongest enemy. Ravage | — |
| Ticket Man | 5 | 4/4 | blade | Arrival: Discover a tactic. Rush. | LD |
| Frozen Bearer | 6 | 3/6 | stone | Guard. Shield. | SC |
| Host | 6 | 4/6 | cup | Arrival: Heal this pot for 2. Farewell: Heal allies for 2. | SW |
| Laundress | 6 | 4/5 | cup | Arrival: Heal other allies for 2. Arrival: Choose 1 of your top 3 cards to draw. | — |
| Lord Haru | 6 | 5/5 | blade | Dodge the first counter. Slay: Heal this pot for 1. | — |
| Night Clerk | 6 | 4/6 | stone | Arrival: Choose 1 of your top 3 cards to draw. Guard. | — |
| Rod Bearer | 6 | 4/6 | cup | Arrival: Give an ally Shield. Arrival: Inspire +1 ATK. Shatter: Deal 2. | — |
| Saint | 6 | 3/6 | cup | Arrival: Heal other allies for 2. Shield. | SW |
| Sparring Golem | 6 | 4/6 | stone | Guard. Slay: Heal 2 HP. Gain Shield on first heal. | SC |
| Stranger | 6 | 4/6 | stone | Arrival: Discover a tactic. Guard. | LD |
| Two Who Stayed | 6 | 3/7 | cup + stone | Arrival: Give an ally Shield. Guard. | — |
| Anchor Man | 7 | 4/8 | stone | Guard. Farewell: Heal allies for 2. | — |
| Glutton | 7 | 5/7 | cup | Arrival: +1 ATK or HP. Arrival: Sacrifice for +2/+1. Slay: Heal 2 HP. | LC |
| Hoard Keeper | 7 | 5/7 | stone | Arrival: Heal this pot for 2. Guard. | — |
| Juggler | 7 | 5/6 | cup | Arrival: Discover a tactic. Chain 1 damage. | LD |
| Rockjaw | 7 | 5/8 | stone | Guard. | SC LC |
| Six-Shot | 7 | 6/5 | blade | Arrival: Deal 1 to all enemies. Chain 1 damage. | — |
| The Eight | 7 | 4/7 | cup | Arrival: Bridge 2 HP. Shield. | — |
| Thunder Knight | 7 | 6/6 | blade + stone | Guard. Rush. | — |
| Two Admirals | 7 | 4/7 | stone | Arrival: Deal 1 to all enemies. Guard. | — |
| Two As One | 7 | 5/6 | blade + cup | Arrival: Heal other allies for 2. Shield. | — |

| Card | Decks | Score | Redraw | Final five n | Opening score | Played / legal | Play rate | Played score | Mean first turn played | Pot damage per game played |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Glassblower | 3148 | 52.8% | 84.0% | 398 | 53.6% | 2071 / 2169 | 95.5% | 57.1% | 6.51 | 1.83 |
| Millstone Man | 3102 | 50.5% | 83.3% | 354 | 52.3% | 1899 / 2135 | 88.9% | 52.8% | 6.88 | 1.11 |
| Moon Reaper | 3264 | 48.3% | 85.3% | 366 | 41.8% | 1825 / 2252 | 81.0% | 46.3% | 6.82 | 1.11 |
| Nobody | 3080 | 46.0% | 84.3% | 374 | 42.2% | 1484 / 2181 | 68.0% | 45.1% | 7.58 | 1.32 |
| Sable | 3152 | 49.2% | 83.5% | 374 | 42.0% | 1973 / 2168 | 91.0% | 51.3% | 6.64 | 0.78 |
| Scaled Lancer | 3186 | 50.1% | 85.6% | 392 | 40.9% | 2012 / 2237 | 89.9% | 52.2% | 6.61 | 0.95 |
| Tailor | 3244 | 53.0% | 81.6% | 412 | 54.9% | 2094 / 2228 | 94.0% | 55.3% | 6.44 | 1.12 |
| Ticket Man | 3070 | 52.0% | 84.4% | 342 | 46.8% | 1829 / 2157 | 84.8% | 56.2% | 6.67 | 1.21 |
| Frozen Bearer | 3082 | 47.3% | 92.2% | 292 | 40.1% | 1680 / 2108 | 79.7% | 47.6% | 7.56 | 1.35 |
| Host | 3148 | 44.7% | 95.3% | 308 | 38.6% | 1946 / 2138 | 91.0% | 42.8% | 7.35 | 0.94 |
| Laundress | 3130 | 47.4% | 93.3% | 314 | 39.5% | 1697 / 2087 | 81.3% | 49.2% | 7.6 | 1.03 |
| Lord Haru | 3192 | 48.2% | 93.8% | 256 | 43.4% | 1697 / 2074 | 81.8% | 51.1% | 7.54 | 1.16 |
| Night Clerk | 3098 | 46.1% | 93.4% | 312 | 40.1% | 1437 / 2095 | 68.6% | 43.6% | 8.17 | 1.02 |
| Rod Bearer | 3208 | 48.1% | 94.1% | 300 | 44.2% | 1924 / 2205 | 87.3% | 53.7% | 7.39 | 1.28 |
| Saint | 3122 | 50.4% | 94.0% | 318 | 45.8% | 1970 / 2108 | 93.5% | 52.7% | 7.18 | 1.45 |
| Sparring Golem | 3134 | 45.4% | 91.0% | 332 | 47.9% | 1396 / 2124 | 65.7% | 46.0% | 8.19 | 0.94 |
| Stranger | 3214 | 48.9% | 92.8% | 296 | 45.8% | 1426 / 2175 | 65.6% | 48.4% | 8.08 | 1.45 |
| Two Who Stayed | 3188 | 48.4% | 92.4% | 316 | 38.3% | 1883 / 2173 | 86.7% | 52.5% | 7.42 | 1.14 |
| Anchor Man | 3148 | 46.6% | 99.3% | 262 | 42.7% | 1405 / 2082 | 67.5% | 48.3% | 8.62 | 1.1 |
| Glutton | 3186 | 47.8% | 99.1% | 266 | 40.6% | 1603 / 2000 | 80.2% | 45.7% | 8.1 | 1.91 |
| Hoard Keeper | 3172 | 44.9% | 98.5% | 278 | 43.2% | 1733 / 2059 | 84.2% | 41.4% | 8.18 | 0.94 |
| Juggler | 3076 | 49.0% | 99.7% | 240 | 47.9% | 1563 / 1951 | 80.1% | 50.1% | 8.26 | 1.16 |
| Rockjaw | 3156 | 45.5% | 98.9% | 282 | 44.0% | 1563 / 2020 | 77.4% | 46.9% | 8.27 | 1.27 |
| Six-Shot | 3062 | 49.9% | 99.7% | 270 | 48.5% | 1789 / 2025 | 88.3% | 53.0% | 7.88 | 0.93 |
| The Eight | 3194 | 51.0% | 99.5% | 244 | 47.5% | 1827 / 2038 | 89.6% | 54.2% | 7.98 | 1.63 |
| Thunder Knight | 3200 | 48.2% | 99.2% | 248 | 48.8% | 1891 / 2032 | 93.1% | 52.1% | 7.79 | 0.78 |
| Two Admirals | 3228 | 47.8% | 99.5% | 270 | 43.0% | 1739 / 2109 | 82.5% | 46.8% | 8.24 | 0.93 |
| Two As One | 3100 | 50.9% | 99.8% | 264 | 49.4% | 1942 / 1998 | 97.2% | 53.3% | 7.79 | 1.48 |

## 1 mana

| Card | Mana | ATK/HP | Suits | Printed effects | Starters |
|---|---:|---:|---|---|---|
| Barber | 1 | 1/2 | blade | Arrival: Deal 1 to a random enemy. | SR LD |
| Cairn | 1 | 1/3 | stone | Guard. | CR SC |
| Coal Toad | 1 | 1/2 | leaf | Moves are free. | CR SW |
| Duskwing | 1 | 1/1 | blade | Rush. | CR SR |
| Eel-Netter | 1 | 2/1 | leaf | Crossing: Heal 2 HP. Crossing: +1 ATK this turn if a foe is damaged. | — |
| Figurehead | 1 | 1/2 | leaf | Guard. | CR SC SW LD |
| Lamp-tail | 1 | 1/2 | cup | Arrival: +1 ATK or HP. | SW LD |
| Lantern Moth | 1 | 1/2 | cup | Arrival: Heal an ally for 2. | SC SW LC |
| Lodger | 1 | 1/1 | leaf | Arrival: +1 ATK or HP. | LD |
| Night Postman | 1 | 1/2 | leaf | Crossing: Deal 1 to the strongest enemy. | WL |
| Pilot | 1 | 1/3 | leaf | Crossing: +1 pot HP. | WL |
| Rocketeer | 1 | 1/1 | blade | Farewell: Deal 1 to all enemies. | SR SC LC |
| Sawyers | 1 | 1/2 | leaf | Crossing: +1 ATK this turn if a foe is damaged. Ravage | — |
| Storm Kite | 1 | 1/2 | leaf | Can move twice a turn. Shield the first damaged ally you leave behind. | CR LC |
| The Swarm | 1 | 1/1 | leaf | Farewell: Draw 1. | WL LD LC |
| Tusker | 1 | 2/1 | leaf | — | SR |

| Card | Decks | Score | Redraw | Final five n | Opening score | Played / legal | Play rate | Played score | Mean first turn played | Pot damage per game played |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Barber | 2946 | 52.7% | 0.0% | 1010 | 49.4% | 2165 / 2272 | 95.3% | 53.5% | 3.8 | 1.07 |
| Cairn | 3026 | 49.8% | 0.0% | 984 | 51.2% | 2054 / 2288 | 89.8% | 48.1% | 4.12 | 1.26 |
| Coal Toad | 3126 | 50.1% | 0.0% | 1040 | 48.9% | 2105 / 2398 | 87.8% | 47.3% | 4.3 | 1.16 |
| Duskwing | 3122 | 51.8% | 0.0% | 1062 | 50.2% | 2226 / 2390 | 93.1% | 51.7% | 4.24 | 0.79 |
| Eel-Netter | 3070 | 47.6% | 0.0% | 1038 | 46.0% | 2152 / 2372 | 90.7% | 45.1% | 4.05 | 1.07 |
| Figurehead | 3132 | 47.6% | 0.0% | 1032 | 44.5% | 2172 / 2404 | 90.3% | 44.8% | 4.19 | 1 |
| Lamp-tail | 3174 | 54.4% | 0.0% | 1042 | 57.9% | 2351 / 2449 | 96.0% | 56.4% | 3.82 | 1.27 |
| Lantern Moth | 3166 | 53.9% | 0.0% | 1064 | 56.3% | 2331 / 2437 | 95.7% | 56.0% | 3.83 | 1.03 |
| Lodger | 3056 | 50.4% | 0.0% | 1032 | 51.7% | 2106 / 2347 | 89.7% | 49.7% | 3.94 | 1.75 |
| Night Postman | 3060 | 50.0% | 0.0% | 1002 | 48.4% | 2056 / 2317 | 88.7% | 48.0% | 4.31 | 1.26 |
| Pilot | 3110 | 50.8% | 0.0% | 1052 | 47.9% | 2215 / 2444 | 90.6% | 48.8% | 3.88 | 1.63 |
| Rocketeer | 3136 | 52.1% | 0.0% | 972 | 52.0% | 2217 / 2393 | 92.6% | 52.7% | 4.36 | 0.91 |
| Sawyers | 3098 | 49.4% | 0.0% | 1038 | 49.4% | 2138 / 2398 | 89.2% | 47.9% | 4.32 | 1.01 |
| Storm Kite | 3230 | 48.7% | 0.0% | 1016 | 48.9% | 2186 / 2437 | 89.7% | 46.7% | 4.46 | 1.03 |
| The Swarm | 3162 | 50.3% | 0.0% | 1038 | 49.3% | 2153 / 2497 | 86.2% | 48.6% | 4.65 | 1.1 |
| Tusker | 3124 | 50.3% | 0.0% | 1014 | 48.9% | 2088 / 2335 | 89.4% | 48.3% | 4.12 | 1.27 |

## 2 mana

| Card | Mana | ATK/HP | Suits | Printed effects | Starters |
|---|---:|---:|---|---|---|
| All In | 2 | 2/1 | leaf | Arrival: Discover a tactic. | WL LD |
| Ash Jackal | 2 | 3/2 | blade | Ravage | SR |
| Ash Painter | 2 | 3/2 | blade | Arrival: Deal 1 to a random enemy. Arrival: Gain Rush if an enemy is damaged. | — |
| Bath Attendant | 2 | 2/3 | blade | Arrival: Deal 2 to a random damaged enemy. | — |
| Bell Boy | 2 | 2/4 | cup | Arrival: Heal an ally for 2. | CR SW |
| Brood Tamer | 2 | 2/1 | cup | Arrival: Give an ally Shield. | SR SC SW LC |
| Cinder Beetle | 2 | 1/4 | stone | Guard. | CR SC |
| Climber | 2 | 2/3 | cup | Arrival: +1 ATK or HP. | SW LD |
| Cold Blades | 2 | 2/2 | blade | Shield. | SR SW |
| Cook | 2 | 1/2 | cup | Arrival: Discover a tactic. | SW LD |
| Gleaner | 2 | 2/3 | cup | Arrival: Bridge 2 HP. | CR SW |
| Harbour Master | 2 | 1/4 | stone | Arrival: Bridge 2 HP. | SC |
| Hunter | 2 | 2/2 | leaf | Crossing: Deal 1 to the strongest enemy. | CR WL |
| Ink Master | 2 | 2/1 | blade | Arrival: Discover a tactic. | LD |
| Model Maker | 2 | 1/3 | stone | Arrival: +1 ATK with Guard. Shield. Shatter: Deal 2. | SC LC |
| Octopus | 2 | 2/3 | stone | Arrival: Sacrifice for +2/+1. Chain 1 damage. | LD LC |
| Outrider | 2 | 2/2 | leaf | Rush. | WL SR |
| Quickscale | 2 | 2/2 | leaf | Moves are free. Crossing: +1 ATK this turn if a foe is damaged. | — |
| Relay Knife | 2 | 3/2 | blade | Arrival: Gain Rush if you played elsewhere this turn. | LC |
| Ring Walker | 2 | 2/2 | blade | Rush. | CR SR |
| Roped Man | 2 | 2/3 | stone | Guard. | SC |
| Sackhead | 2 | 3/1 | blade | Farewell: Draw 1. | SR LC |
| Shadow Player | 2 | 2/2 | leaf | Gain Shield on first move. | WL |
| Signalman | 2 | 1/3 | cup | Arrival: Choose 1 of your top 3 cards to draw. | LD |
| Storm Dancer | 2 | 2/2 | leaf | Can move twice a turn. Moves are free. | WL |
| Storm Drummer | 2 | 2/2 | leaf | Crossing: +1 pot HP. The first ally to move here gains +1 ATK. | WL |
| Sword Planter | 2 | 2/2 | blade | Arrival: Inspire +1 ATK. Arrival: Gain Rush if an enemy is damaged. | — |
| The Quiet | 2 | 2/3 | stone | Farewell: Heal allies for 2. | — |
| Wake Scribe | 2 | 2/2 | cup | Arrival: Draw 1 if an ally died here. | LC |
| Whet Edge | 2 | 2/2 | blade | Arrival: Deal 1 to the strongest enemy. | CR SR |

| Card | Decks | Score | Redraw | Final five n | Opening score | Played / legal | Play rate | Played score | Mean first turn played | Pot damage per game played |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| All In | 3066 | 52.3% | 0.0% | 1014 | 52.8% | 1783 / 2345 | 76.0% | 51.3% | 5.58 | 1.88 |
| Ash Jackal | 3220 | 50.9% | 0.0% | 1070 | 50.6% | 2265 / 2452 | 92.4% | 50.8% | 4.37 | 0.86 |
| Ash Painter | 3170 | 53.5% | 0.0% | 962 | 56.2% | 2283 / 2373 | 96.2% | 56.3% | 4.12 | 0.78 |
| Bath Attendant | 3212 | 55.0% | 0.0% | 1108 | 57.9% | 2433 / 2520 | 96.5% | 57.4% | 4.15 | 1.07 |
| Bell Boy | 3182 | 54.8% | 0.0% | 1050 | 60.3% | 2308 / 2406 | 95.9% | 58.4% | 4.17 | 1.55 |
| Brood Tamer | 3180 | 53.0% | 0.0% | 1116 | 51.5% | 2331 / 2484 | 93.8% | 55.5% | 4.81 | 1.06 |
| Cinder Beetle | 3226 | 46.3% | 0.0% | 1098 | 44.5% | 1875 / 2527 | 74.2% | 40.2% | 5.79 | 0.76 |
| Climber | 3298 | 53.7% | 0.0% | 1096 | 57.5% | 2391 / 2520 | 94.9% | 57.0% | 4.05 | 1.58 |
| Cold Blades | 3106 | 57.4% | 0.0% | 996 | 59.1% | 2236 / 2347 | 95.3% | 58.7% | 4.09 | 1.59 |
| Cook | 3200 | 52.2% | 0.0% | 1054 | 55.6% | 2200 / 2451 | 89.8% | 54.3% | 4.97 | 1.16 |
| Gleaner | 3156 | 53.1% | 0.0% | 1048 | 54.5% | 2242 / 2429 | 92.3% | 55.6% | 4.5 | 1.24 |
| Harbour Master | 3176 | 47.3% | 0.0% | 1088 | 44.8% | 1639 / 2428 | 67.5% | 40.7% | 6.27 | 0.97 |
| Hunter | 3130 | 49.3% | 0.0% | 1052 | 50.6% | 1681 / 2378 | 70.7% | 47.9% | 6.15 | 1.32 |
| Ink Master | 3270 | 53.1% | 0.0% | 1062 | 56.5% | 2123 / 2493 | 85.2% | 54.5% | 4.72 | 1.16 |
| Model Maker | 3088 | 50.1% | 0.0% | 1010 | 45.4% | 2096 / 2324 | 90.2% | 48.0% | 4.77 | 1.41 |
| Octopus | 3180 | 47.2% | 0.0% | 1056 | 49.0% | 1626 / 2417 | 67.3% | 42.5% | 5.6 | 1.44 |
| Outrider | 3076 | 47.9% | 0.0% | 984 | 48.7% | 1922 / 2349 | 81.8% | 46.7% | 5.41 | 0.84 |
| Quickscale | 3152 | 48.1% | 0.0% | 956 | 46.0% | 1662 / 2384 | 69.7% | 42.8% | 6.3 | 0.91 |
| Relay Knife | 3138 | 50.9% | 0.0% | 1080 | 50.0% | 2273 / 2421 | 93.9% | 50.7% | 4.32 | 0.79 |
| Ring Walker | 3222 | 50.9% | 0.0% | 1086 | 50.6% | 2281 / 2467 | 92.5% | 51.7% | 4.58 | 0.59 |
| Roped Man | 3032 | 48.4% | 0.0% | 1040 | 47.6% | 1842 / 2367 | 77.8% | 44.3% | 5.41 | 1.16 |
| Sackhead | 3330 | 54.9% | 0.0% | 1094 | 60.2% | 2268 / 2521 | 90.0% | 56.9% | 4.63 | 0.89 |
| Shadow Player | 3102 | 49.4% | 0.0% | 1056 | 48.0% | 1694 / 2356 | 71.9% | 47.0% | 6.02 | 1.54 |
| Signalman | 3158 | 54.8% | 0.0% | 1112 | 59.9% | 2277 / 2455 | 92.7% | 57.6% | 4.47 | 1.16 |
| Storm Dancer | 3136 | 46.6% | 0.0% | 1088 | 47.1% | 1694 / 2450 | 69.1% | 43.0% | 6.05 | 0.94 |
| Storm Drummer | 3196 | 46.0% | 0.0% | 1128 | 43.7% | 1692 / 2415 | 70.1% | 42.6% | 6.07 | 0.95 |
| Sword Planter | 3016 | 52.2% | 0.0% | 1014 | 51.9% | 2144 / 2310 | 92.8% | 52.1% | 4.54 | 0.55 |
| The Quiet | 3134 | 49.9% | 0.0% | 1056 | 48.4% | 1812 / 2362 | 76.7% | 47.4% | 5.69 | 1.2 |
| Wake Scribe | 3018 | 52.8% | 0.0% | 990 | 52.9% | 2085 / 2292 | 91.0% | 54.5% | 4.77 | 0.99 |
| Whet Edge | 3054 | 52.2% | 0.0% | 988 | 53.4% | 2180 / 2321 | 93.9% | 54.0% | 4.42 | 0.8 |

## 3 mana

| Card | Mana | ATK/HP | Suits | Printed effects | Starters |
|---|---:|---:|---|---|---|
| Ashwalker | 3 | 4/3 | blade | Arrival: Sacrifice for +2/+1. Slay: Heal 2 HP. | CR SR LC |
| Black Sun | 3 | 3/1 | blade | Arrival: Deal 1 to all enemies. | SR |
| Brazier Bearer | 3 | 2/4 | cup | Arrival: Inspire +1 ATK. The first ally to move here gains +1 ATK. | — |
| Collector | 3 | 2/4 | stone | Arrival: +1 ATK with Guard. Farewell: Draw 1. | — |
| Fair and Foul | 3 | 3/2 | leaf | Arrival: Discover a tactic. | WL LD |
| Fogfang | 3 | 3/3 | leaf | Crossing: +1 ATK this turn if a foe is damaged. Ravage | — |
| Giant's Hands | 3 | 2/5 | stone | Arrival: +1 ATK with Guard. Guard. | SC |
| Gull | 3 | 2/3 | leaf | Farewell: Draw 1. Shield the first damaged ally you leave behind. | WL LC |
| Heron | 3 | 3/2 | blade | Arrival: Gain Rush if an enemy is damaged. Dodge the first counter. | — |
| Hush Owl | 3 | 2/3 | cup | Arrival: Choose 1 of your top 3 cards to draw. | LD |
| Keeper | 3 | 2/5 | cup | Arrival: Heal this pot for 2. Gain Shield on first heal. | SW |
| Keg Runner | 3 | 2/2 | leaf | Farewell: Deal 1 to all enemies. | — |
| Kiln Crab | 3 | 2/4 | stone | Guard. The first time this loses Shield, gain +2 ATK. | LC |
| Lantern Ferry | 3 | 2/3 | leaf | On your first move to a damaged ally, heal it for 2. | LC |
| Mine Crawler | 3 | 3/3 | blade | Farewell: Deal 1 to all enemies. | — |
| One Who Fell | 3 | 3/3 | leaf | Arrival: +1 ATK or HP. | WL |
| Porter | 3 | 3/4 | cup | Arrival: Bridge 2 HP. The first ally to move here gains +1 ATK. | SW |
| Quarry Ox | 3 | 2/4 | stone | The first time this survives damage, gain +1 ATK. Shatter: Deal 2. | LC |
| Shellback | 3 | 2/5 | stone | Shield. Shatter: Deal 2. | SC |
| Shipwright | 3 | 2/4 | stone | Arrival: Heal this pot for 2. Arrival: Bridge 2 HP. | LD |
| Skiff Man | 3 | 2/3 | cup + leaf | Arrival: Bridge 2 HP. | WL SW |
| Stevedore | 3 | 2/4 | stone | Arrival: Inspire +1 ATK. Arrival: +1 ATK with Guard. Guard. | — |
| Stilt Walker | 3 | 3/2 | leaf | Moves are free. The first ally to move here gains +1 ATK. | — |
| Surveyor | 3 | 2/3 | leaf | Arrival: Choose 1 of your top 3 cards to draw. | WL LD |
| Sweeper | 3 | 2/3 | blade | Rush. | SR |
| Swimmer | 3 | 2/4 | leaf | Crossing: Heal 2 HP. Gain Shield on first heal. | — |
| The Old Hand | 3 | 2/2 | cup | Arrival: Discover a tactic. | LD |
| Thunder Ram | 3 | 3/3 | leaf | Crossing: Deal 1 to the strongest enemy. | CR WL |
| Whaler | 3 | 3/3 | blade | Arrival: Deal 1 to a random enemy. Ravage | SR |
| White Stag | 3 | 2/4 | cup | Arrival: Heal other allies for 2. | CR SC SW |

| Card | Decks | Score | Redraw | Final five n | Opening score | Played / legal | Play rate | Played score | Mean first turn played | Pot damage per game played |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Ashwalker | 3126 | 51.8% | 0.0% | 1064 | 52.6% | 2154 / 2407 | 89.5% | 52.5% | 4.35 | 1.24 |
| Black Sun | 3244 | 50.9% | 0.0% | 1122 | 50.5% | 2295 / 2462 | 93.2% | 51.9% | 4.85 | 0.7 |
| Brazier Bearer | 3100 | 52.0% | 0.0% | 1034 | 54.7% | 2247 / 2375 | 94.6% | 54.3% | 4.99 | 1.13 |
| Collector | 3122 | 48.4% | 0.0% | 1034 | 46.5% | 1558 / 2397 | 65.0% | 47.9% | 6.47 | 1.39 |
| Fair and Foul | 3090 | 52.6% | 0.0% | 1040 | 54.2% | 1760 / 2292 | 76.8% | 55.9% | 5.65 | 2.68 |
| Fogfang | 3202 | 48.9% | 0.0% | 1012 | 44.9% | 1881 / 2468 | 76.2% | 47.7% | 5.9 | 1.54 |
| Giant's Hands | 3222 | 48.9% | 0.0% | 1066 | 46.3% | 2006 / 2431 | 82.5% | 46.4% | 5.61 | 1.28 |
| Gull | 3006 | 48.5% | 0.0% | 1044 | 44.4% | 1324 / 2305 | 57.4% | 46.9% | 6.95 | 1.31 |
| Heron | 3216 | 54.0% | 0.0% | 1036 | 55.7% | 2287 / 2483 | 92.1% | 56.8% | 4.72 | 0.86 |
| Hush Owl | 3210 | 52.6% | 0.0% | 1112 | 53.9% | 2239 / 2473 | 90.5% | 55.0% | 4.71 | 1.13 |
| Keeper | 3148 | 53.2% | 0.0% | 1042 | 55.8% | 2387 / 2463 | 96.9% | 54.9% | 4.53 | 1.51 |
| Keg Runner | 3164 | 48.7% | 0.0% | 1044 | 48.8% | 1013 / 2400 | 42.2% | 42.1% | 7.95 | 0.78 |
| Kiln Crab | 3044 | 47.7% | 0.0% | 982 | 46.4% | 1652 / 2322 | 71.1% | 44.9% | 6.33 | 1.06 |
| Lantern Ferry | 3318 | 47.7% | 0.0% | 1070 | 45.3% | 1459 / 2534 | 57.6% | 43.6% | 6.97 | 1.07 |
| Mine Crawler | 3186 | 53.5% | 0.0% | 986 | 55.8% | 2173 / 2417 | 89.9% | 56.7% | 4.94 | 1.16 |
| One Who Fell | 3248 | 50.3% | 0.0% | 1070 | 52.4% | 2188 / 2491 | 87.8% | 51.3% | 5.01 | 2.92 |
| Porter | 3130 | 52.8% | 0.0% | 1050 | 55.0% | 2265 / 2410 | 94.0% | 54.9% | 4.54 | 1.48 |
| Quarry Ox | 3114 | 48.1% | 0.0% | 970 | 46.0% | 1507 / 2353 | 64.0% | 43.4% | 6.74 | 1.12 |
| Shellback | 3184 | 52.2% | 0.0% | 1090 | 54.4% | 2306 / 2423 | 95.2% | 54.1% | 4.48 | 2.4 |
| Shipwright | 3108 | 46.6% | 0.0% | 956 | 45.3% | 1829 / 2341 | 78.1% | 42.6% | 6.08 | 1 |
| Skiff Man | 3166 | 55.9% | 0.0% | 1028 | 58.2% | 2104 / 2396 | 87.8% | 61.3% | 5.23 | 4.13 |
| Stevedore | 3186 | 47.0% | 0.0% | 1048 | 46.2% | 1876 / 2447 | 76.7% | 46.6% | 6.23 | 0.96 |
| Stilt Walker | 3226 | 46.1% | 0.0% | 996 | 44.0% | 1597 / 2429 | 65.7% | 43.7% | 6.46 | 1.09 |
| Surveyor | 3178 | 49.6% | 0.0% | 1102 | 50.0% | 1692 / 2409 | 70.2% | 48.8% | 6.06 | 1.36 |
| Sweeper | 3204 | 49.8% | 0.0% | 1034 | 49.4% | 2198 / 2445 | 89.9% | 50.5% | 5.05 | 0.81 |
| Swimmer | 3144 | 50.3% | 0.0% | 990 | 51.7% | 1835 / 2438 | 75.3% | 49.4% | 6.01 | 1.62 |
| The Old Hand | 3026 | 49.5% | 0.0% | 1060 | 48.5% | 2008 / 2350 | 85.4% | 52.2% | 5.24 | 1.35 |
| Thunder Ram | 3146 | 48.9% | 0.0% | 1048 | 48.7% | 1926 / 2430 | 79.3% | 49.5% | 5.68 | 1.96 |
| Whaler | 3062 | 54.4% | 0.0% | 908 | 56.9% | 2202 / 2340 | 94.1% | 56.8% | 4.67 | 1.19 |
| White Stag | 3006 | 51.4% | 0.0% | 1060 | 55.7% | 2129 / 2273 | 93.7% | 53.6% | 4.98 | 1.24 |

## 4 mana

| Card | Mana | ATK/HP | Suits | Printed effects | Starters |
|---|---:|---:|---|---|---|
| Ash Mother | 4 | 3/5 | cup | Arrival: Sacrifice for +2/+1. Farewell: Heal allies for 2. | LC |
| Ash Pilgrim | 4 | 3/4 | cup | Arrival: Bridge 2 HP. Arrival: Heal an ally for 2. Gain Shield on first heal. | SW |
| Bead Counter | 4 | 3/4 | stone | Guard. Farewell: Draw 1. | SC |
| Captain | 4 | 4/3 | blade | Arrival: Deal 1 to all enemies. | CR SR |
| Chain Gang | 4 | 3/4 | stone | Guard. Chain 1 damage. The first time this survives damage, gain +1 ATK. | — |
| Cinder Picker | 4 | 4/4 | blade | Arrival: Deal 2 to a random damaged enemy. | — |
| Cloud Eel | 4 | 3/4 | leaf | Gain Shield on first move. | WL |
| Diver | 4 | 3/5 | stone | Arrival: Sacrifice for +2/+1. Guard. Slay: Heal this pot for 1. | SC |
| Drake | 4 | 4/3 | blade + leaf | Crossing: Deal 1 to the strongest enemy. | WL SW |
| Ember Whelp | 4 | 2/3 | leaf | Crossing: Become Ember Drake (+2/+2). | WL |
| Fire Chief | 4 | 4/4 | blade | Arrival: Gain Rush if an enemy is damaged. Chain 1 damage. | — |
| Hollow Mail | 4 | 2/4 | stone | Shield. Guard. | SC |
| House Band | 4 | 3/4 | cup | Arrival: Heal other allies for 2. Arrival: Inspire +1 ATK. | SW |
| Keystone | 4 | 3/5 | stone | Arrival: Bridge 2 HP. Guard. | CR SC |
| Kite Fighter | 4 | 3/3 | leaf | Can move twice a turn. Crossing: Deal 1 to the strongest enemy. | CR WL |
| Lamplighter | 4 | 2/4 | cup | Arrival: Discover a tactic. | LD |
| Magistrate | 4 | 3/4 | stone | Arrival: Deal 1 to the strongest enemy. Guard. | — |
| Mire Stalker | 4 | 4/3 | blade | Dodge the first counter. | SR |
| Road Ogre | 4 | 2/6 | stone | Guard. The first time this survives damage, gain +1 ATK. | SC |
| Shrouded Man | 4 | 4/3 | blade | Rush. Farewell: Draw 1. | — |
| Sleeper | 4 | 3/5 | stone | Arrival: +1 ATK or HP. The first time this survives damage, gain +1 ATK. | — |
| The Rival | 4 | 3/3 | blade | Arrival: Deal 2 to the strongest enemy. | CR SR |
| Thing on the Roof | 4 | 3/5 | stone | Farewell: Deal 1 to all enemies. | — |

| Card | Decks | Score | Redraw | Final five n | Opening score | Played / legal | Play rate | Played score | Mean first turn played | Pot damage per game played |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Ash Mother | 3078 | 49.8% | 58.1% | 578 | 47.6% | 1945 / 2247 | 86.6% | 47.8% | 6.04 | 1.39 |
| Ash Pilgrim | 3212 | 50.7% | 66.6% | 550 | 49.5% | 1945 / 2275 | 85.5% | 54.6% | 6.36 | 1.1 |
| Bead Counter | 3236 | 47.0% | 68.8% | 498 | 42.4% | 1347 / 2268 | 59.4% | 47.8% | 7.56 | 1 |
| Captain | 3122 | 52.1% | 61.5% | 520 | 54.3% | 2031 / 2178 | 93.3% | 56.0% | 5.87 | 1.04 |
| Chain Gang | 3130 | 47.0% | 66.4% | 512 | 45.3% | 1297 / 2204 | 58.8% | 45.6% | 7.56 | 0.8 |
| Cinder Picker | 3112 | 53.7% | 62.5% | 532 | 57.3% | 2138 / 2227 | 96.0% | 55.4% | 5.68 | 1.32 |
| Cloud Eel | 3166 | 47.6% | 62.2% | 518 | 43.6% | 1515 / 2256 | 67.2% | 48.4% | 7.29 | 1.52 |
| Diver | 3102 | 44.4% | 63.6% | 522 | 41.0% | 1536 / 2174 | 70.7% | 38.9% | 6.74 | 1.05 |
| Drake | 3218 | 55.4% | 66.8% | 516 | 57.8% | 2041 / 2314 | 88.2% | 60.7% | 6.12 | 2.93 |
| Ember Whelp | 3158 | 45.7% | 62.5% | 562 | 40.6% | 822 / 2236 | 36.8% | 38.4% | 8.78 | 1.35 |
| Fire Chief | 3090 | 52.9% | 62.3% | 554 | 51.9% | 2044 / 2188 | 93.4% | 54.9% | 5.78 | 0.91 |
| Hollow Mail | 3122 | 48.3% | 63.8% | 560 | 40.8% | 1887 / 2174 | 86.8% | 45.3% | 6.24 | 1.38 |
| House Band | 3086 | 49.8% | 65.5% | 484 | 48.3% | 1964 / 2152 | 91.3% | 53.0% | 6.27 | 0.93 |
| Keystone | 3364 | 47.6% | 61.3% | 574 | 46.5% | 1726 / 2403 | 71.8% | 45.8% | 6.94 | 1.04 |
| Kite Fighter | 3146 | 47.4% | 62.4% | 508 | 43.1% | 1124 / 2217 | 50.7% | 49.1% | 8.03 | 1.41 |
| Lamplighter | 3220 | 50.2% | 68.1% | 480 | 50.0% | 1803 / 2305 | 78.2% | 53.2% | 6.51 | 1.16 |
| Magistrate | 3200 | 48.1% | 67.6% | 510 | 43.6% | 1802 / 2230 | 80.8% | 46.8% | 6.61 | 1.01 |
| Mire Stalker | 3116 | 49.8% | 64.4% | 528 | 46.6% | 1827 / 2198 | 83.1% | 53.0% | 6.35 | 1.11 |
| Road Ogre | 3178 | 47.4% | 62.5% | 528 | 42.8% | 1657 / 2247 | 73.7% | 43.5% | 7.01 | 0.98 |
| Shrouded Man | 3274 | 51.9% | 61.2% | 568 | 47.4% | 2097 / 2274 | 92.2% | 54.4% | 5.87 | 0.73 |
| Sleeper | 3052 | 49.7% | 61.6% | 518 | 50.2% | 1853 / 2201 | 84.2% | 48.9% | 6.43 | 1.34 |
| The Rival | 3220 | 50.0% | 61.0% | 592 | 50.9% | 2145 / 2300 | 93.3% | 51.7% | 5.81 | 0.99 |
| Thing on the Roof | 3226 | 48.6% | 63.5% | 522 | 44.9% | 1626 / 2306 | 70.5% | 49.0% | 7.13 | 1.11 |

## Suits and abilities

Each group pools the deck appearances of all cards bearing a mark or effect. Dual suits and multi-effect cards contribute to each applicable row. A deck with three Guards contributes three observations to Guard. Groups overlap, so adding their counts double-counts games. Internal trait names distinguish variations of the same printed keyword.

| Suit or effect | Cards | In starters | Deck score | Opening score | Played when legal |
|---|---:|---:|---:|---:|---:|
| blade | 35 | 22 | 51.9% | 52.6% | 91.4% |
| cup | 31 | 24 | 51.4% | 53.4% | 90.4% |
| leaf | 33 | 26 | 49.2% | 48.4% | 75.6% |
| stone | 34 | 21 | 47.7% | 46.0% | 75.6% |
| dual | 6 | 3 | 50.9% | 52.0% | 86.6% |
| ambush · Dodge the first counter. | 3 | 1 | 50.7% | 51.3% | 86.0% |
| breakShield · Shatter: Deal 2. | 5 | 4 | 50.3% | 48.9% | 86.3% |
| breeze · Moves are free. | 4 | 2 | 47.7% | 46.5% | 73.1% |
| bridge · Arrival: Bridge 2 HP. | 8 | 7 | 50.6% | 50.8% | 83.2% |
| chain · Chain 1 damage. | 5 | 2 | 49.2% | 48.7% | 77.1% |
| chase · Arrival: Gain Rush if an enemy is damaged. | 4 | 0 | 53.2% | 54.2% | 93.6% |
| courier · Crossing: +1 pot HP. | 2 | 2 | 48.4% | 45.7% | 80.4% |
| cover · Shield the first damaged ally you leave behind. | 2 | 2 | 48.6% | 46.6% | 74.0% |
| deal · Arrival: Choose 1 of your top 3 cards to draw. | 5 | 3 | 50.2% | 52.2% | 81.1% |
| discover · Arrival: Discover a tactic. | 9 | 9 | 51.1% | 52.4% | 80.4% |
| double · Can move twice a turn. | 3 | 3 | 47.6% | 47.0% | 70.4% |
| drain · Slay: Heal this pot for 1. | 3 | 2 | 47.0% | 41.8% | 77.8% |
| draw · Farewell: Draw 1. | 6 | 4 | 50.2% | 49.2% | 75.4% |
| duel · Slay: Heal 2 HP. | 4 | 4 | 48.8% | 48.1% | 81.7% |
| endure · The first time this survives damage, gain +1 ATK. | 4 | 2 | 48.0% | 46.0% | 70.1% |
| escort · Arrival: +1 ATK with Guard. | 4 | 2 | 48.6% | 46.1% | 78.5% |
| ferry · On your first move to a damaged ally, heal it for 2. | 1 | 1 | 47.7% | 45.3% | 57.6% |
| flank · Crossing: +1 ATK this turn if a foe is damaged. | 4 | 0 | 48.5% | 46.6% | 81.4% |
| fortify · Arrival: Give an ally Shield. | 4 | 2 | 50.6% | 48.9% | 90.9% |
| gift · Farewell: Heal allies for 2. | 5 | 2 | 48.3% | 47.0% | 82.2% |
| guard · Guard. | 26 | 16 | 47.3% | 45.1% | 76.6% |
| hatch · Crossing: Become Ember Drake (+2/+2). | 1 | 1 | 45.7% | 40.6% | 36.8% |
| hunt · Arrival: Deal 2 to a random damaged enemy. | 2 | 0 | 54.3% | 57.7% | 96.3% |
| inspire · Arrival: Inspire +1 ATK. | 5 | 1 | 49.8% | 50.1% | 88.4% |
| kiln · The first time this loses Shield, gain +2 ATK. | 1 | 1 | 47.7% | 46.4% | 71.1% |
| lucky · Arrival: +1 ATK or HP. | 6 | 5 | 51.1% | 53.7% | 89.2% |
| mend · Arrival: Heal an ally for 2. | 3 | 3 | 53.1% | 56.5% | 92.5% |
| offer · Arrival: Sacrifice for +2/+1. | 6 | 6 | 48.2% | 47.4% | 79.2% |
| rain · Arrival: Deal 1 to all enemies. | 4 | 2 | 50.2% | 50.3% | 89.5% |
| ravage · Ravage | 7 | 4 | 50.6% | 49.4% | 88.2% |
| relay · Arrival: Gain Rush if you played elsewhere this turn. | 1 | 1 | 50.9% | 50.0% | 93.9% |
| repair · Arrival: Heal this pot for 2. | 4 | 3 | 47.4% | 48.5% | 87.7% |
| restore · Gain Shield on first heal. | 4 | 3 | 49.9% | 52.3% | 81.3% |
| revenge · Farewell: Deal 1 to all enemies. | 4 | 1 | 50.7% | 51.1% | 73.9% |
| route · Crossing: Heal 2 HP. | 3 | 1 | 48.0% | 47.8% | 78.3% |
| rush · Rush. | 9 | 7 | 50.2% | 48.3% | 89.8% |
| shield · Shield. | 9 | 7 | 51.2% | 50.1% | 91.5% |
| shot · Arrival: Deal 1 to the strongest enemy. | 2 | 1 | 50.1% | 50.1% | 87.5% |
| snipe · Arrival: Deal 2 to the strongest enemy. | 2 | 1 | 51.5% | 52.5% | 93.6% |
| strike · Crossing: Deal 1 to the strongest enemy. | 5 | 5 | 50.2% | 49.6% | 75.7% |
| tend · Arrival: Heal other allies for 2. | 5 | 3 | 50.0% | 50.2% | 91.4% |
| veil · Gain Shield on first move. | 2 | 2 | 48.5% | 46.5% | 69.6% |
| volley · Arrival: Deal 1 to a random enemy. | 3 | 2 | 53.6% | 54.0% | 95.2% |
| wake · Arrival: Draw 1 if an ally died here. | 1 | 1 | 52.8% | 52.9% | 91.0% |
| welcome · The first ally to move here gains +1 ATK. | 4 | 2 | 49.2% | 49.3% | 81.0% |

## The fourteen tested lists

The first seven are in the game. The rest are lab opponents. Each line names the exact 20 cards from the simulation in deck order. The audit script contains their identifiers.

**Crossroads** · Duskwing, Storm Kite, Cairn, Hunter, Bell Boy, Gleaner, Whet Edge, Ashwalker, Thunder Ram, Keystone, Glassblower, Moon Reaper, Coal Toad, Cinder Beetle, The Rival, White Stag, Figurehead, Ring Walker, Kite Fighter, Captain.

**Wild leaves** · Gull, Night Postman, Pilot, Outrider, Storm Dancer, Storm Drummer, Surveyor, Skiff Man, Kite Fighter, Ember Whelp, Drake, Nobody, All In, Hunter, Shadow Player, Cloud Eel, The Swarm, One Who Fell, Thunder Ram, Fair and Foul.

**Steel rush** · Duskwing, Rocketeer, Barber, Ash Jackal, Ring Walker, Whet Edge, Brood Tamer, Sweeper, Ashwalker, Captain, The Rival, Sable, Tusker, Cold Blades, Black Sun, Whaler, Sackhead, Outrider, Mire Stalker, Scaled Lancer.

**Stone circle** · Cairn, Lantern Moth, Cinder Beetle, Roped Man, Harbour Master, Brood Tamer, Shellback, White Stag, Keystone, Diver, Frozen Bearer, Rockjaw, Figurehead, Model Maker, Giant's Hands, Road Ogre, Rocketeer, Hollow Mail, Bead Counter, Sparring Golem.

**Second wind** · Lamp-tail, Figurehead, Bell Boy, Cook, Gleaner, Cold Blades, Keeper, Skiff Man, Drake, Ash Pilgrim, Glassblower, Saint, Lantern Moth, Brood Tamer, White Stag, Porter, Coal Toad, Climber, House Band, Host.

**Lucky draw** · Lodger, Barber, Figurehead, All In, Ink Master, Cook, Octopus, The Old Hand, Fair and Foul, Shipwright, Ticket Man, Juggler, Lamp-tail, Climber, Hush Owl, Lamplighter, The Swarm, Signalman, Surveyor, Stranger.

**Last Call** · Storm Kite, Rocketeer, The Swarm, Lantern Moth, Model Maker, Quarry Ox, Octopus, Wake Scribe, Ashwalker, Gull, Lantern Ferry, Kiln Crab, Relay Knife, Ash Mother, Glassblower, Moon Reaper, Glutton, Sackhead, Rockjaw, Brood Tamer.

**Wake Guard** · Rocketeer, The Swarm, Pilot, Figurehead, The Quiet, Sackhead, Octopus, Bell Boy, Wake Scribe, Keg Runner, Mine Crawler, Collector, Ashwalker, Shrouded Man, Thing on the Roof, Ash Mother, Diver, Millstone Man, Six-Shot, Anchor Man.

**Harbour Watch** · Cairn, Figurehead, Barber, Lantern Moth, Roped Man, Model Maker, Brood Tamer, Cook, Gleaner, Giant's Hands, Stevedore, Keeper, Magistrate, Sleeper, Chain Gang, Keystone, Night Clerk, Hoard Keeper, Two Admirals, Thunder Knight.

**Lantern Fleet** · Lantern Moth, Figurehead, Pilot, Night Postman, Brood Tamer, Storm Drummer, Shadow Player, Signalman, All In, Brazier Bearer, Swimmer, Stilt Walker, Skiff Man, Gull, Drake, Rod Bearer, Lord Haru, Laundress, The Eight, Two As One.

**Full cups** · Lantern Moth, Lamp-tail, Cook, Bell Boy, Signalman, Brood Tamer, Gleaner, Wake Scribe, Skiff Man, Climber, Hush Owl, The Old Hand, Brazier Bearer, Keeper, Porter, House Band, Glassblower, Ash Pilgrim, Saint, Two Who Stayed.

**Wounded prey** · Barber, Duskwing, Rocketeer, Night Postman, Sawyers, Eel-Netter, Bath Attendant, Ash Painter, Sword Planter, Quickscale, Cold Blades, Ring Walker, Whet Edge, Heron, Fogfang, Drake, Fire Chief, Cinder Picker, Tailor, Sable.

**Blade and Cup** · Lantern Moth, Lamp-tail, Barber, Rocketeer, Figurehead, Cook, Bell Boy, Signalman, Brood Tamer, Gleaner, Wake Scribe, Climber, Skiff Man, Drake, Ring Walker, Cold Blades, Ash Painter, Shrouded Man, Glassblower, Two Who Stayed.

**Stone and Cup** · Lantern Moth, Lamp-tail, Cairn, Model Maker, Bell Boy, Brood Tamer, Gleaner, Climber, Wake Scribe, Roped Man, Skiff Man, Brazier Bearer, Keeper, Porter, Shellback, Kiln Crab, Glassblower, Two Who Stayed, House Band, Giant's Hands.
