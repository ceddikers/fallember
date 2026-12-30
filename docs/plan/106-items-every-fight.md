# 106. Items every fight, and twenty new boons

2026-12-31. The user: "I want more fun and unique but fitting to the game boons", and "I also wanna do something like clair obscur and make it so that items refresh each combat but its like 2 of each - boons and equipment could improve? some boons could be consumable item buffs/like amount or strengths".

## 1. Items

- Every fight starts with 2 Potions, 2 Focus Draughts, 2 Clearwaters and 2 Rising Ash. What is left over goes with the fight. The Arena and the Yard work the same way.
- `Bank.pouch` is now what each fight of this run starts with. An item found or bought on the road is one more of it in every fight until the run ends, up to 5. A new run starts at 2 of each again. Honey, Rainwater and Copper Pins start at 0 and work the same once found.
- Events that take an item take one from every fight until the run ends.
- Common fights drop no items any more. A boss gives one, an elite gives one half of the time. The trader sells them for 30 gold.
- An older save (no `pouchEach`) starts again at 2 of each, because it held what was left over.
- `pouchFill(mods)` (js/moves.js) fills a fight, `pouchReset()` starts a run. `bagMore` raises or lowers all of them.

## 2. Boons and equipment for items (js/item-boons.js)

| Name | Who | What it does |
|---|---|---|
| Deep Pockets | party, 1 | +1 of each item in every fight |
| Last Drop | party, 1 | the last item of each kind in a fight is twice as strong; the last Clearwater cures all |
| One for Me | one fighter, 1 | items used on an ally also work on the user |
| Home Recipe | party, 2 | each item used makes all items 3% stronger for the rest of the run, up to 60% |
| Bad Medicine | party, 2 | items can be used on enemies |
| Empties | party, 2 | after every 2nd item both bottles are thrown at all enemies |
| Open Pouch (was: refills to 2) | party, 3 | using an item does not end the turn, once per turn |
| Room in the Boat (was: +2 in the pouch) | party, area 5 | the first item of each fight works on every active ally |
| Travel Light (was: 3 items or fewer) | party, the Climber | 1 less of each item, 12% more Speed |

Equipment: Hip Flask (charm), Medicine Bag (charm), Bandolier (charm), Medic Coat (armor). Hip Flask and Medicine Bag blueprints drop from area 2 on, the other two from area 3 on.

Check: `node tools/audit.js tools/audit/items.js out.json 1`.

How hard it is, by the test bot (the same seeds and the same auto-battle with the old and the new items): 48 whole areas at 60%, 31 cleared before and 32 now (tools/audit/attrition.js, n 8). 200 boss fights at 45%, 158 won before and 165 now (tools/audit/fights.js, n 10). With the fourteen boons of section 3 in the game as well, 36 of the 48 areas.

Auto-battle hardly ever used an item in the later areas: damage grows far faster than HP, so a raise at 260 lost to any attack. js/auto.js weighs a raise at 1.3 times this turn's best attack, and a Potion for an ally the next blows would drop at 1.2 times. That alone took the 200 boss fights from 137 to 165.

## 3. Fourteen more boons

Each changes how a fight or the road is played. No plain percentages, no random procs.

| Id | Name | Who | What it does |
|---|---|---|---|
| dontStop | Don't Stop | one fighter, 2 | After an attack or skill with every press CLEAN, up to 12 extra presses follow, each sooner than the last. Each one in time hits for 6% of that damage. A miss ends them. |
| showOff | Show Off | one fighter, 2 | While aiming a skill, turn Show Off on with a key: the press windows of the skill are half as wide. With every press CLEAN, it deals 50% more damage and refunds its cost. |
| standoff | Standoff | party, 2 | Most fights open with a standoff: wait for the flash, then press. In time, all enemies lose 40% of a turn and are Vulnerable for 1 turn. Too early, and the enemies act sooner. |
| sheathe | Sheathe | Ash, 2 | When Ash uses Brace, every enemy is damaged again for 30% of what his last 3 attacks dealt to it. |
| heldNote | Held Note | Celestia, 2 | The last press of a healing song can be held. Each beat heals 3% of max HP more, up to 15%. Held too long, the note breaks and the extra is lost. |
| formalDuel | Formal Duel | Simon, 2 | The first enemy Simon attacks on his turn each fight aims its single-target attacks at him. Both deal 30% more damage to each other until one of them falls. |
| pincushion | Pincushion | Tess, 2 | Arrows from Tess stay in enemies, up to 8. The next skill by Ash or Simon that hits drives them in: 12% of her basic attack's damage each, or 24% each with 8. |
| bubble | Bubble | Sophie, 2 | A water spell with every press CLEAN gives the ally with the lowest HP a bubble. It stops one hit, deals water damage to the attacker and delays its turn by 15%. |
| knockedFlying | Knocked Flying | party, 2 | Normal and elite enemies knocked out by an attack or skill fly into the next enemy, deal 25% of their own max HP and delay its turn by 30%. Bosses take less. |
| campfireBoon | Campfire | party, 2 | A campfire heals each ally by 1% to 5% of max HP at the start of their turn. It grows with every 3 CLEAN presses and shrinks with every unblocked hit. |
| wantedPoster | Wanted Poster | party, 1 | Each normal or elite fight names one enemy and one way to defeat it. Doing so gives 25 gold (35 in the last area). |
| oneGoodTurn | One Good Turn | party, 2 | Once per fight, a normal enemy below 20% HP can be let go (More menu). In a later fight, it takes an attack that would knock out an ally. |
| lightsOut | Blackout | pact, 4 | Attacks and skills deal 35% more damage. The cost: the stage goes dark during enemy attacks. |
| climbingRope | Climbing Rope | party, 1 | Once per act, travel to a stop on the next row that no path leads to. |

In the code: js/boons-press.js (Don't Stop, Show Off, Standoff), js/boons-own.js (Sheathe, Held Note, Formal Duel, Pincushion), js/boons-stage.js (Knocked Flying, Campfire, Bubble), js/boons-road2.js (Wanted Poster, One Good Turn, Blackout, Climbing Rope). Checks: tools/audit/boons-{press,own,stage,road2}.js. Blackout has the id `lightsOut`: four enemy moves are called Lights Out, so the boon has a name of its own.

Decided while testing (2026-12-31): Don't Stop went from 8% to 6% a press, since a player with 85% clean presses won the test fight in 22 turns instead of 32 at 8%.

To watch when it is played:
- Standoff does little against a single enemy.
- Campfire takes up to 0.9 s of each party turn when it heals.
- Bubble needs Tidemend or Riptide.
- Formal Duel leaves bosses with their own way of choosing targets alone.
