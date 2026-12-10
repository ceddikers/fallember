# Foe check, 2026-12-10 (v0.87.2)

Is every enemy where it should be for its act? Numbers only; nothing in the game was changed.
Made with `node tools/foecheck.js 12` (add `MOVES=1` to list every move's blows). Elite and boss win rates are quoted from `node tools/area1bal.js 10` and `node tools/area2bal.js 10`.

**How to read it**
- Each act is checked at its usual level (area 1: 3, 5, 7; area 2: 9, 11, 13) with the party that act brings: act 1 hero + mage; act 2 + duelist; act 3 and area 2 hero, mage, duelist on the field, archer and healer on the bench. Everyone wears only their base gear. No boons, bonds, Kindle or pair moves.
- Enemies are built the way a run builds them: the act's foe scale on normal fights, the encounter's own scale on elites and bosses, the party bonus to enemy HP and STR, and moves learned in later acts.
- **Hit %** = one blow as a share of that fighter's max HP. "Full" = not blocked, "good" = a good block (half). A perfect block takes nothing. The mage has the least HP, so every hit takes about 1.4x as much of her HP as of the hero's.
- **Actions to kill** = party turns to bring it down alone, at 60% perfect presses (auto-battle). For elites and bosses: turns to win the fight.
- **Groups**: 12 fights per skill level (40/60/80% perfect presses). Each cell: fights won, party HP lost (share of everyone's HP, bench too), **rounds** (party turns ÷ fighters on the field, so 1 round = everyone acted once).
- The engine threw no errors. All 228 game scripts loaded.

## Area 1, act 1: The Road (level 3, no foe scale)

| Foe | where | HP | STR | Biggest hit on hero: full / good | Biggest hit on mage | Worst move on mage (all blows) | Actions to kill |
|---|---|---|---|---|---|---|---|
| Tusker | early/late | 1920 | 61 | **39%** / 20% Uproot | 55% | 91% Rampage | 3.9 |
| Duskwing | early/late | 928 | 53 | 25% / 13% Dive | 35% | 51% Flurry | 1.8 |
| Shellback | early/late | 1440 | 53 | 32% / 16% Shell Slam | 44% | 51% Claw Flurry | 4.1 |
| Rockjaw | early/late | 1840 | 57 | 33% / 17% Burrow | 46% | 58% Head Butt | 3.7 |
| Sackhead | early/late | 2080 | 63 | 35% / 18% Millstone Fling | 49% | 55% Grindstone | 4.8 |
| Quarry Ox | early/late | 3040 | 72 | 28% / 14% Splitter | 39% | 71% Hammer Throw | 5.2 |
| Millstone Man | early/late | 2400 | 65 | 28% / 14% Back Drop | 39% | 43% Seesaw | 4.1 |
| Road Ogre | elite | 6080 | 152 | 164% / 82% Batting Practice (a grab) | 227% | 391% Nail Driver | 10.5 to win |
| Road Ogre, first run | elite, x0.55 HP | 3344 | 91 | 98% / 49% Batting Practice | 136% | 234% Nail Driver | 7.2 to win |
| Shell Beast | boss | 16000 | 76 | 66% / 33% Deepwake | 91% | 186% Deepwake | 29.6 to win |
| Quickscale | drops in, 1 in 25 | 16 | 2 | no damage (it runs) | - | - | 2.5 |

| Group | pool | 40% | 60% | 80% |
|---|---|---|---|---|
| A Tusker | early, story | 12/12 · 8% · 2.7 | 12/12 · 3% · 2.0 | 12/12 · 1% · 1.8 |
| Two Duskwings | early, story, shrine | 12/12 · 10% · 2.0 | 12/12 · 4% · 1.6 | 12/12 · 3% · 1.4 |
| Two Shellbacks | early | 12/12 · 20% · 4.5 | 12/12 · 9% · 3.5 | 12/12 · 4% · 3.0 |
| A Rockjaw | early | 12/12 · 7% · 2.6 | 12/12 · 3% · 1.8 | 12/12 · 2% · 1.5 |
| Shellback and Duskwing | early | 12/12 · 14% · 3.6 | 12/12 · 6% · 2.8 | 12/12 · 2% · 2.1 |
| A Sackhead | early | 12/12 · 11% · 2.8 | 12/12 · 5% · 2.4 | 12/12 · 0% · 1.8 |
| Sackhead and Duskwing | early | 12/12 · 18% · 3.4 | 12/12 · 11% · 3.0 | 12/12 · 3% · 2.6 |
| A Quarry Ox | early | 12/12 · 13% · 3.7 | 12/12 · 6% · 2.6 | 12/12 · 1% · 2.2 |
| The Millstone Man | early | 12/12 · 6% · 3.1 | 12/12 · 3% · 2.0 | 12/12 · 1% · 1.7 |
| Two Tuskers | late, story | 12/12 · 23% · 4.7 | 12/12 · 7% · 3.6 | 12/12 · 6% · 3.1 |
| Tusker and Duskwing | late, story | 12/12 · 24% · 3.7 | 12/12 · 9% · 2.9 | 12/12 · 3% · 2.3 |
| Tusker and two Duskwings | late | 12/12 · 28% · 4.5 | 12/12 · 16% · 3.6 | 12/12 · 9% · 2.8 |
| Rockjaw and Tusker | late | 12/12 · 23% · 4.9 | 12/12 · 12% · 3.9 | 12/12 · 7% · 3.2 |
| Two Shellbacks and a Duskwing | late | 12/12 · 30% · 4.8 | 12/12 · 18% · 4.0 | 12/12 · 7% · 3.2 |
| Rockjaw and two Shellbacks | late | 11/12 · 44% · 6.0 | 12/12 · 19% · 4.6 | 12/12 · 7% · 3.6 |
| The Quarry | late | 12/12 · 33% · 6.0 | 12/12 · 15% · 4.5 | 12/12 · 10% · 3.8 |
| Quarry Ox and Shellback | late | 12/12 · 31% · 5.8 | 12/12 · 15% · 4.8 | 12/12 · 6% · 3.5 |
| Sackhead and Tusker | late | 12/12 · 31% · 5.3 | 12/12 · 12% · 3.8 | 12/12 · 5% · 3.1 |
| Millstone Man and Duskwing | late | 12/12 · 10% · 3.6 | 12/12 · 4% · 2.4 | 12/12 · 3% · 1.8 |
| The Mill | late | 12/12 · 22% · 5.3 | 12/12 · 10% · 4.0 | 12/12 · 8% · 3.4 |

Elite and boss wins (area1bal, 40/60/80%): Road Ogre 5/10, 9/10, 10/10. Shell Beast 6/10, 10/10, 10/10.

## Area 1, act 2: Mistpine Hollow (level 5, foes x1.1 HP and STR)

| Foe | where | HP | STR | Biggest hit on hero: full / good | Biggest hit on mage | Worst move on mage | Actions to kill |
|---|---|---|---|---|---|---|---|
| Fogfang | early/late | 1265 | 84 | 31% / 15% Lunge | 45% | 86% Fog Fangs | 2.8 |
| Mire Stalker | early/late | 2090 | 99 | **51%** / 26% Spear Lunge | 75% | 100% Talon Kicks | 4.2 |
| Duskwing (learned Mist Dive) | early/late | 1595 | 92 | **39%** / 20% Dive | 57% | 90% Mist Dive | 3.3 |
| Shellback (learned Bounce) | early | 2475 | 92 | **49%** / 25% Shell Slam | 72% | 90% Bounce | 5.9 |
| Tusker (learned Feint) | late | **3300** | 104 | **60%** / 30% Uproot | 87% | 146% Rampage | 6.5 |
| White Stag | elite | 15000 | 139 | 69% / 35% Rut Charge | 101% | 228% The Hollow Herd | 20.8 to win |
| Frozen Bearer | boss | 31500 | 168 | 77% / 39% Glacier Fall | 113% | 417% Thaw (12 blows) | 54.2 to win |
| The Hunter | drops in, 1 in 4 on later visits | 5225 | 104 | 50% / 25% Skyfall | 73% | 99% Talon Rake | 8.4 |

| Group | pool | 40% | 60% | 80% |
|---|---|---|---|---|
| Fogfang pack | early | 12/12 · 29% · 3.2 | 12/12 · 10% · 2.2 | 12/12 · 6% · 1.9 |
| Mire Stalker and Duskwing | early | 12/12 · 18% · 2.8 | 12/12 · 9% · 2.2 | 12/12 · 5% · 1.8 |
| Two Fogfangs and a Shellback | early | 12/12 · 31% · 4.3 | 12/12 · 9% · 3.0 | 12/12 · 4% · 2.8 |
| A Mire Stalker | early | 12/12 · 7% · 1.7 | 12/12 · 2% · 1.4 | 12/12 · 0% · 1.1 |
| Mire Stalker and two Fogfangs | late | 12/12 · 32% · 3.3 | 12/12 · 15% · 2.6 | 12/12 · 7% · 2.1 |
| Two Mire Stalkers | late | 12/12 · 21% · 2.9 | 12/12 · 8% · 2.3 | 12/12 · 5% · 1.9 |
| Tusker and two Fogfangs | late | 12/12 · 43% · 4.2 | 12/12 · 14% · 3.1 | 12/12 · 8% · 2.5 |
| Mire Stalker, Fogfang and Duskwing | late | 12/12 · 30% · 3.6 | 12/12 · 11% · 2.4 | 12/12 · 8% · 2.1 |
| In the mist (duelist's event) | event | 12/12 · 11% · 2.4 | 12/12 · 4% · 1.8 | 12/12 · 3% · 1.6 |
| Stalker and two Fogfangs + Hunter | Hunter drops in | 12/12 · 53% · 5.9 | 12/12 · 22% · 4.0 | 12/12 · 8% · 2.8 |

Elite and boss wins (area1bal): White Stag 4/10, 10/10, 10/10. Frozen Bearer 0/10, 8/10, 10/10. Rival duel (act 2 event, hero alone, level 4) 0/10, 4/10, 10/10.

## Area 1, act 3: Hollowdeep (level 7, foes x1.1 HP and STR)

| Foe | where | HP | STR | Biggest hit on hero: full / good | Biggest hit on mage | Worst move on mage | Actions to kill |
|---|---|---|---|---|---|---|---|
| Lantern Moth | early/late | 1760 | 96 | 43% / 22% Lantern Drop | 61% | 105% Wing Buffet | 4.1 |
| Rockjaw (learned Deep Burrow) | early/late | 3163 | 98 | 48% / 24% Burrow | 68% | 89% Deep Burrow | 5.7 |
| Mine Crawler | early/late | 2888 | 96 | 43% / 22% Drop Bite | 62% | 88% Fang Flurry | 4.0 |
| Tusker (learned Feint, Trample) | early/late | 3300 | 106 | 57% / 29% Uproot | 82% | 137% Rampage | 5.7 |
| Fogfang (learned Sleep Howl) | late | 1265 | 86 | 29% / 15% Lunge | 42% | 81% Fog Fangs | 2.9 |
| Thing on the Roof | elite | 9500 | 174 | 69% / 35% Roof Fall | 99% | 198% Frenzy | 15.9 to win |
| Bell Wardens (Quick / Tall) | elite | 6000 / 8500 | 128 / 180 | 26% Ring Out / 81% Great Toll | 36% / 116% | 149% / 374% Full Peal | 18.3 to win |
| The Stranger (+3 lanterns, 375 HP each) | boss | 60000 | 336 | 115% / 58% Vault | 165% | 443% on duelist, What the Light Keeps | 64.1 to win |
| The Hunter | drops in | 5225 | 104 | 47% / 24% Skyfall | 67% | 91% Talon Rake | 9.2 |

| Group | pool | 40% | 60% | 80% |
|---|---|---|---|---|
| Lantern Moth and Rockjaw | early | 12/12 · 6% · 3.4 | 12/12 · 2% · 2.4 | 12/12 · 2% · 2.1 |
| Two Mine Crawlers | early | 12/12 · 12% · 4.1 | 12/12 · 3% · 2.6 | 12/12 · 2% · 2.1 |
| Mine Crawler and Tusker | early | 12/12 · 10% · 4.3 | 12/12 · 4% · 3.0 | 12/12 · 2% · 2.6 |
| Two Lantern Moths | early | 12/12 · 6% · 3.0 | 12/12 · 1% · 2.0 | 12/12 · 1% · 1.8 |
| Moth and two Crawlers | late | 12/12 · 25% · 4.7 | 12/12 · 5% · 3.1 | 12/12 · 3% · 2.5 |
| Moth, Fogfang and Tusker | late | 12/12 · 28% · 4.7 | 12/12 · 8% · 3.1 | 12/12 · 3% · 2.4 |
| Two Moths and a Rockjaw | late | 12/12 · 21% · 4.5 | 12/12 · 5% · 3.2 | 12/12 · 2% · 2.3 |
| Crawler, Rockjaw and Fogfang | late | 12/12 · 22% · 4.7 | 12/12 · 7% · 3.4 | 12/12 · 2% · 2.4 |
| At the mine door (event) | event | 12/12 · 7% · 4.4 | 12/12 · 4% · 3.6 | 12/12 · 1% · 3.0 |
| Moth and two Crawlers + Hunter | Hunter drops in | 11/12 · 38% · 6.4 | 12/12 · 16% · 4.4 | 12/12 · 6% · 3.5 |

Elite and boss wins (area1bal): Thing on the Roof 5/10, 10/10, 10/10. Bell Wardens 6/10, 10/10, 10/10. Stranger 0/10, 4/10, 8/10 (all five joined: 0/10, 6/10, 10/10).

## Area 2, act 1: The Ash Flats (level 9, no foe scale)

| Foe | where | HP | STR | Biggest hit on hero: full / good | Biggest hit on mage | Worst move on mage | Actions to kill |
|---|---|---|---|---|---|---|---|
| Ash Jackal | early/late | 1950 | 110 | 30% / 15% Ash Double | 46% | 75% Fire Wheel | 4.1 |
| Cinder Beetle (shell burns melee hitters) | early/late | 4625 | 128 | 52% / 26% Brand Toss | 78% | 113% Blowout | 7.3 |
| Ashwalker | early/late | **6000** | 168 | 49% / 25% Ash Curtain | 74% | 107% Herder's Hook | **8.6** |
| The Ember Smith | elite | 20500 | 255 | 108% / 54% Draw the Blade | 162% | 391% Masterwork | 27.2 to win |
| The Rival, round two (hero alone) | boss | 9000 | 76 | 45% / 23% Starfall Waltz | - | 123% on hero, Heaven's Applause | 7.8 to win (5/12 won) |
| The Hunter | drops in | 4750 | 96 | 39% / 20% Skyfall | 58% | 80% Talon Rake | 5.8 |

| Group | pool | 40% | 60% | 80% |
|---|---|---|---|---|
| Two Ash Jackals | early | 12/12 · 10% · 2.8 | 12/12 · 3% · 2.4 | 12/12 · 1% · 1.8 |
| A Cinder Beetle | early | 12/12 · 20% · 2.8 | 12/12 · 17% · 2.4 | 12/12 · 7% · 2.1 |
| Jackal and Beetle | early | 9/12 · 44% · 3.8 | 12/12 · **31%** · 3.2 | 12/12 · 16% · 2.4 |
| Jackal pack | early, late | 12/12 · 26% · 4.1 | 12/12 · 10% · 3.0 | 12/12 · 3% · 2.4 |
| An Ashwalker | early | 12/12 · 5% · 3.6 | 12/12 · 3% · 2.9 | 12/12 · 0% · 2.3 |
| Two Cinder Beetles | late | 10/12 · 48% · 5.3 | 12/12 · **42%** · 4.5 | 12/12 · **33%** · 3.5 |
| Ashwalker and Jackal | late | 11/12 · 28% · 5.3 | 12/12 · 7% · 3.6 | 12/12 · 3% · 2.6 |
| Beetle and two Jackals | late | 7/12 · 64% · 4.6 | 12/12 · **37%** · 3.8 | 12/12 · 23% · 3.1 |
| Two Beetles + Hunter | Hunter drops in | 9/12 · 58% · 6.4 | 11/12 · 44% · 4.5 | 12/12 · 29% · 3.9 |

Elite and boss wins (area2bal): Ember Smith 5/10, 10/10, 10/10. Rival round two 0/10, **1/10**, 10/10.

## Area 2, act 2: The Storm Ridge (level 11, foes x1.3 HP and STR)

| Foe | where | HP | STR | Biggest hit on hero: full / good | Biggest hit on mage | Worst move on mage | Actions to kill |
|---|---|---|---|---|---|---|---|
| Storm Kite | early/late | 2665 | 142 | 57% / 28% Lightning Drop | 84% | 124% Lightning Drop | 4.4 |
| Thunder Ram | early/late | 5688 | 165 | 89% / 45% Thunder Charge | 131% | 135% Horn Hooks | 8.3 |
| Ash Jackal | early/late | 2535 | 142 | 37% / 19% Ash Double | 55% | 90% Fire Wheel | 4.3 |
| Thunder Ram, elite pair | elite, x2.6 HP | 11375 | 235 | 127% / 63% Thunder Charge | 187% | 192% Horn Hooks | 24.7 to win |
| Hunter's Nest: Hunter / Kites | boss, x2.4 HP | 11400 / 4920 | 162 / 189 | 62% Skyfall / 76% Lightning Drop | 92% / 112% | 125% / 165% | 21.9 to win |
| The Hunter | drops in | 6175 | 125 | 48% / 24% Skyfall | 71% | 96% Talon Rake | 6.8 |

| Group | pool | 40% | 60% | 80% |
|---|---|---|---|---|
| Two Storm Kites | early | 12/12 · 13% · 3.1 | 12/12 · 5% · 2.7 | 12/12 · 3% · 1.9 |
| A Thunder Ram | early | 12/12 · 3% · 3.3 | 12/12 · **1%** · 2.8 | 12/12 · 0% · 2.1 |
| Kite and Ram | early | 12/12 · 19% · 5.0 | 12/12 · 9% · 3.8 | 12/12 · 3% · 3.2 |
| Ram and Jackal | early | 12/12 · 20% · 4.9 | 12/12 · 6% · 3.6 | 12/12 · 3% · 2.6 |
| Three Storm Kites | late | 12/12 · 30% · 5.0 | 12/12 · 9% · 3.1 | 12/12 · 4% · 2.9 |
| Two Thunder Rams | late | 12/12 · 14% · 6.2 | 12/12 · **5%** · 5.0 | 12/12 · 2% · 3.9 |
| Ram, Kite and Jackal | late | 10/12 · 44% · 5.5 | 12/12 · 17% · 4.4 | 12/12 · 4% · 3.5 |
| Three Kites + Hunter | Hunter drops in | 12/12 · 33% · 6.4 | 12/12 · 15% · 4.3 | 12/12 · 5% · 3.3 |

Elite and boss wins (area2bal): two Thunder Rams 5/10, 10/10, 10/10. Hunter's Nest 6/10, 10/10, 10/10.

## Area 2, act 3: The Ember Hills (level 13, foes x1.55 HP, x1.5 STR)

| Foe | where | HP | STR | Biggest hit on hero: full / good | Biggest hit on mage | Worst move on mage | Actions to kill |
|---|---|---|---|---|---|---|---|
| Ember Whelp | early/late | 6783 | 200 | 102% / 51% Ember Fall | 151% | 198% Ember Fall | 8.8 |
| Storm Kite | early/late | 3178 | 165 | 62% / 31% Lightning Drop | 92% | 136% Lightning Drop | 4.5 |
| Ash Jackal | early/late | 3023 | 165 | 41% / 20% Ash Double | 61% | 100% Fire Wheel | 4.8 |
| Thunder Ram | late | 6783 | 191 | 98% / 49% Thunder Charge | 144% | 148% Horn Hooks | 8.9 |
| Ember Whelp, elite three | elite, x1.35 HP | **5908** | **168** | 86% / 43% Ember Fall | 127% | 166% Ember Fall | 19.0 to win |
| Ember Whelp, "Dragon" three | boss, x2.2 HP | 9625 | **186** | 95% / 47% Ember Fall | 140% | 184% Ember Fall | 25.2 to win |
| The Hunter | drops in | 7363 | 145 | 53% / 26% Skyfall | 78% | 106% Talon Rake | 8.8 |

| Group | pool | 40% | 60% | 80% |
|---|---|---|---|---|
| An Ember Whelp | early | 12/12 · 8% · 3.4 | 12/12 · 4% · 2.9 | 12/12 · 0% · 2.2 |
| Whelp and Kite | early | 12/12 · 27% · 5.1 | 12/12 · 13% · 3.7 | 12/12 · 2% · 3.1 |
| Whelp and Jackal | early | 10/12 · 32% · 4.7 | 12/12 · 9% · 3.6 | 12/12 · 4% · 2.9 |
| Two Ember Whelps | late | 10/12 · 43% · 6.0 | 12/12 · 16% · 5.0 | 12/12 · 7% · 3.9 |
| Whelp, Ram and Kite | late | 10/12 · 54% · 7.3 | 12/12 · 18% · 5.8 | 12/12 · 5% · 4.7 |
| Whelp and two Jackals | late | 7/12 · 59% · 5.4 | 12/12 · 22% · 4.4 | 12/12 · 6% · 3.3 |
| Two Whelps + Hunter | Hunter drops in | **2/12** · 66% · 5.5 | 12/12 · **36%** · 6.9 | 12/12 · 11% · 5.3 |

Elite and boss wins (area2bal): three Ember Whelps 4/10, 10/10, 10/10. Dragon stand-in 0/10, 8/10, 10/10.

## Outliers

1. **Hollowdeep (area 1 act 3) is easier than the acts before it.** Late fights cost 5-8% of the party's HP at 60% (Mistpine late: 8-15%, The Road late: 4-19%), and 40% players win every one. Suggest Hollowdeep's foe scale go from x1.1 HP / x1.1 STR to **x1.3 HP / x1.5 STR**, then check again.
2. **Cinder Beetle fights cost far more than the rest of the Ash Flats.** At 60%: Two Cinder Beetles 42% HP lost, Beetle and two Jackals 37%, Jackal and Beetle 31%. The act's other fights cost 3-10%. Better timing barely helps: Two Cinder Beetles still costs 33% at 80%. The cost comes mostly from Burn off its hot shell, which hits anyone who strikes it up close, not from its blows. It also has 4625 HP, 2.4x a Jackal's. Suggest Beetle HP **1850 → 1450** (kit), or a weaker shell Burn, or putting Two Cinder Beetles in the late pool only as Beetle and Jackal.
3. **The Storm Ridge (area 2 act 2) is easier than the act before it.** At 60%, early fights cost 1-9% (Ash Flats: 3-31%) and late fights 5-17% (Ash Flats: 7-42%). A lone Thunder Ram costs 1%, and two cost 5%, even though its Thunder Charge would take 89% of the hero unblocked. The bot blocks it, so the big hit almost never lands. Suggest Storm Ridge's foe scale STR **x1.3 → x1.5**, or a harder-to-read Thunder Charge.
4. **The Ember Hills elite and boss whelps are weaker than its common whelps.** An encounter's own scale replaces the act's foe scale; it doesn't stack on top. So each elite whelp has 5908 HP / 168 STR, against 6783 / 200 for a common whelp. The "Dragon" whelps have 9625 HP but only 186 STR. The elite counts as harder only because there are three. Suggest the elite scale go from x1.35 HP / x1.25 STR to **x1.7 / x1.6**, and the boss STR from **x1.4 to x1.7**, then check with area2bal. The Storm Ridge elite and boss are fine: they sit above their commons.
5. **Single blows over a third of a fighter's HP in area 1.** In act 1, Tusker Uproot takes 39% of the hero (peers 25-35%) and Sackhead Millstone Fling 35%. In act 2, Tusker Uproot takes 60%, Mire Stalker Spear Lunge 51%, Shellback Shell Slam 49% and Duskwing Dive 39%. The act's own Fogfang takes 31%. On the mage, every act 1 foe's biggest blow takes 35-55%. Act 2 jumps because a three-fighter party gives enemies x2.9 STR instead of x1.9, while the hero's HP only goes 550 → 610. Group HP costs in act 2 still look normal (8-15%). If one-hit size matters, suggest these blow strengths: Uproot **1.5 → 1.3** (39% → 34% in act 1), Spear Lunge **1.35 → 1.0** (→ 38%), Shell Slam **1.4 → 1.0** (→ 35%).
6. **The Tusker in Mistpine Hollow stands apart from its act-mates.** It has 3300 HP and takes 6.5 actions to kill; the others have 1265-2475 HP and take 2.8-5.9 actions. It also hits hardest (Rampage: 146% of the mage over 2 blows). It is only in one late fight. Suggest leaving it as that act's heavy hitter, or giving that fight a Tusker at x0.8 HP.
7. **The Ashwalker is the toughest common foe in the Ash Flats.** It has 6000 HP and takes 8.6 actions, against 4.1 for a Jackal and 7.3 for a Beetle. It costs little HP, though (3% alone, 7% with a Jackal). It is a long fight more than a dangerous one. Suggest HP **x0.85** if fights with it feel slow.
8. **The Hunter dropping in is a big jump.** She joins about 1 fight in 4 on later visits to an act and replaces the group's third foe. In Mistpine she has 5225 HP, more than any common foe there, and takes 8.4 actions to kill. That fight's HP cost goes from 15% to 22% at 60%. In the Ember Hills, Two Whelps + Hunter is won only **2/12 at 40%** and costs 36% at 60%, the most of any common fight in area 2 except the beetle fights. Suggest she drops in at **x0.7 HP**.
9. **Boss win rates (from area1bal/area2bal).** Most bosses are won 8-10 times out of 10 at 60%. Three are not: the Rival round two **1/10** (hero alone), the Stranger **4/10** (6/10 with all five joined), and the act 2 Rival duel 4/10. No new sims were run for these.
10. **Fight length is fine everywhere.** No common fight runs over 8 rounds at 60%. The longest is Whelp, Ram and Kite at 5.8 rounds (17 party turns), then Two Whelps + Hunter at 6.9.

**Stand-ins and placeholders**
- The Hunter's Nest (Storm Ridge boss) and the Dragon (Ember Hills boss) are stand-ins: scaled kites and Hunter, and three scaled whelps.
- The elites of the Storm Ridge and the Ember Hills are scaled common foes, not elites of their own.
- The Ashwalker and the Millstone Man have stand-in names.
- The Ash Jackal and Cinder Beetle second kits went in as placeholders (plan 34).

**Not counted here:** gear beyond base gear, boons, bonds, Kindle and pair moves. All of these favour the party, so real runs should go somewhat easier than this.
