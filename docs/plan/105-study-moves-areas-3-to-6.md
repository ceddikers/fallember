# 105 · Study moves from areas 3 to 6

The user, 2026-12-30: "So all of her study moves are good? Does she have study moves through all the areas and they all are different? if not find some units to be study units and create their [moves]".

Tess had 18 study moves, all from areas 1 and 2 (14 and 4). Areas 3 to 6 had none. Now two enemies in each of those areas teach her one, so it's 26.

| Area | Enemy (its move) | Tess's move | What only this one does |
| --- | --- | --- | --- |
| 3, act 8 | The Diver (Pressure) | **Deep Water**, 2 Focus | Water. Every one that lands makes the next on that enemy hit 25% harder, up to double |
| 3, act 9 | The Sword Planter (Plant) | **Sapling**, 3 Focus | Regen for the whole party, 3 turns |
| 4, act 12 | The Oil Man (Light It) | **Oil and Fire**, 2 Focus | Three hits, a Burn stack each. Sets up Vent Shot |
| 4, act 11 | The Night Clerk (Which Floor?) | **Side Door**, 3 Focus | Four hits that can't miss. Clean: Confused, or a delay for whoever can't be |
| 5, act 15 | The Clockwork (As Many As It's Got) | **All I've Got**, 2 Focus or more | Uses all her Focus, an arrow for each |
| 5, act 15 | Iris (Split) | **Prism Shot**, 3 Focus | Every enemy, once each with fire, frost, storm and water |
| 6, act 17 | The Last Archer (One) | **What Goes Up**, 3 Focus | Lands when the enemy's next turn starts. Clean: two of them |
| 6, act 18 | Your Own Shadows (What You Did) | **Own Shadow**, 3 Focus | The enemy is hit with its own Strength, up to twice hers |

The Lamp Crab was the first pick for the Burn one. Any arrow breaks its lamp, so with Tess there it hardly ever got to use Hot Glass.

## How it's built

- Rules, words, icons, her Archive notes: `js/plus/archer-lore3.js`. Checked by `node tools/lore-far-test.js` (each rule, and that each teacher really shows its move) and `node tools/loretest.js`.
- Once she has studied one of the five with long move lists, it does the move she's waiting for the next time it can (`LORE_SHOW`).
- How they look: `js/plus/tess-lore-g.js` (areas 3 and 4) and `-h.js` (areas 5 and 6). The monster that turns up after a Clean shot: `-f.js`, which has to be loaded before the other two. Sapling, What Goes Up and Own Shadow have no monster: a tree, a second arrow and their own shadow are the ending.
- What Goes Up's landing is a moment of its own at the start of the enemy's turn (`upLand`, 1.75 s, 2.1 s with two). The star overhead and the landing are drawn by `PtK.always` in `-h.js`.

## Where it stands

- [x] Rules, words, icons, tests (2026-12-30)
- [x] The animations, the sounds and the endings, all eight (2026-12-30)
- [x] A judge who didn't build them (2026-12-30, evening). Scores before the fixes: Side Door 8, Deep Water 7, All I've Got 7, What Goes Up 7, Sapling 6, Oil and Fire 6, Own Shadow 6, Prism Shot 5. Every 'must' is fixed. Sapling's crown looked soft because the game blurs the top of the picture by itself; each clump now has its own light and dark, so it reads through that. No second judge has seen them since.
- [x] Own Shadow has its extra hit after a Clean shot: her own shadow gets up behind her and shoots too.
- [x] The eight on golem, three tuskers, duskwing, giant and Shell Beast (well, late, killing blow; three of them again after the last changes, and Sapling with a miss): no errors. The audit says "no extra hit" for Sapling and What Goes Up and "still standing" for What Goes Up: both are right, one hits nobody and the other lands later.
- [x] All 44 sounds; three were too quiet and are louder now. Both rule tests, the release check, the save check. (2026-12-30, 22:00)
- [x] Full speed on the real page: all eight without an error, 60 pictures a second and up once the page is warm. The landing of What Goes Up too, up to the enemy's own attack after it.
- [x] Reduced motion: the camera stays still there, so in Own Shadow the enemy steps further in and its shadow stays in the picture.
- [ ] The user's verdict

New tools in `js/plus/tess-lore-e.js` (TeM.kit): `flat` (slammed on the floor), `lay` (an enemy goes into the pose it has for being down, also outside a move), `dust` (dust that isn't wiped while a study move runs). `KIND` there knows a boar from somebody on two legs by its lying picture.
