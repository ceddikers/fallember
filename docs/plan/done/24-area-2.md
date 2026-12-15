# 24 · Area 2, the Ashfall Steppe (2026-12-08)

Plan 12's build order, step 7: "Area 2, starting with the campfire where bonds begin." Plan 13's step 5: "Bonds and
bond events at the camp, and the first pair move (hero and mage)." This plan puts them together and says what is
already built and what is still to make.

## 1. What area 2 is (plan 12, section 3)

The party is whole. These acts are about using all five, the swap, and moves two members do together.

| Act | Monsters (plan 16, all built v0.53.0) | Elite | Boss |
|---|---|---|---|
| 1 | Ash Jackals, Cinder Beetles | two Cinder Beetles | **The rival, duel 2.** An even duel. Afterwards he sits at the party's fire. He has guessed what the embers are. |
| 2 | Storm Kites, Thunder Rams (and jackals) | two Thunder Rams | **The hunter's nest.** The mother Duskwing's last fight, on her own ground. Its first stage is a scripted loss, the ember speaks, and all five rise kindled: Kindle unlocks (plan 15). |
| 3 | Ember whelps (and kites, rams) | three whelps | **The dragon** (the story boss). Three stages: ground, air, fire (plan 12, section 8). Past it, a giant hand is seen holding the edge of the wound. |

All on the Ashfall Steppe (field 9, built v0.39.0). Everyone has joined, so everyone comes from the first stop.

**The first campfire of area 2 is where bonds begin.** All five round one fire for the first time: the animated
scene already made (js/campscene.js, the soup). From that night on, pairs can have bond talks, and bond talks lead to
pair moves. Nothing about bonds appears in area 1.

## 2. What is already there

- The steppe field, all five area 2 monsters, the hunter, the rival and his moves, Kindle (hidden until unlocked),
  the first campfire scene (not in the game yet), levels that know about areas (plan 13: area 2's usual levels are 9,
  11 and 13).
- Not there: areas as something you pick, area 2's acts, its road events, bonds, pair moves, duel 2's own moves,
  the nest, the dragon.

## 3. Order to build

1. **Area 2 opens.** After area 1 is cleared, the Gate offers both areas. Area 2 is three acts on the steppe with its
   own monsters, elites and stand-in bosses (the rival scaled up for duel 2; the hunter with two kites for the nest;
   whelps for the dragon). Its own restart point (the furthest act reached). Clearing act 3 clears area 2. The first
   campfire of area 2 (a rest or the camp between acts, all five there) plays the campfire scene, and bonds begin.
2. **Bonds.** Every pair has a bond from 0 to 3. Fighting in the same party fills it a little; bond talks fill it
   for real. A bond talk happens at a campfire when the pair has fought together enough and both are there: a short
   scene of their own about their running thing (plan 12, section 9), some with a small choice or a timed press.
   Three per pair; the third ends with them working out a pair move. Written in the voices of plan 14, plain words.
3. **The first pair move: hero and mage**, his fire through her storm. Both in the front three, it takes both their
   turns, its own cut-in with both of them. Then the other nine, one at a time, each shown for approval.
4. **Duel 2's moves.** The rival has learned since duel 1 (what beat him, plan 12's "foes keep score"). He sits at
   the fire after it, win or lose.
5. **The hunter's nest.** Her ground, her last fight. Stage 1 is a scripted loss; the ember speaks; Kindle unlocks
   and all five rise kindled for stage 2.
6. **Area 2's road events,** in the event style the user picked (characters set the scene, choices with costs, a
   warm end), with the rival and the hunter's storm turning up in them.
7. **The dragon.** Drawn first and shown for approval, three looks side by side; then its three stages.
8. **Balance** with tools/autorun.html and a balance table for area 2, as for area 1.

## 4. Choices made without asking (for the checklist)

- Duel 2 is the hero alone against the rival, like duel 1 ("an even duel"). As an act boss, losing it ends the run.
- The stand-in bosses are marked "(stand-in)" in their names until their real fights are built.
- A fall in area 2 restarts at the furthest act reached in area 2, as in area 1.

## 5. Where the rest is planned (2026-12-08)

- **Plan 25:** every enemy, elite and boss of area 2, move by move, and their music.
- **Plan 26:** how a pair scene runs, and Firestorm.
- **Plan 27:** the run stop by stop, the places, the story scenes, road events, the other nine bonds and pair moves,
  rewards, lessons, what the game still needs, and one build order for all of it (its section 10 replaces the order
  in section 3 above).
