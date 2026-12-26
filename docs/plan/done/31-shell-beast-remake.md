# Plan 31: the Shell Beast, remade

Written 2026-12-09. The user, the same day: "Go ahead and make the shell beast remake". This is plan 30 section 7 in
full.

**What stays** (the user's own ideas, approved on 2026-12-05):
- the plates;
- the hero doing little to the shell until the mage's Sunder breaks it;
- the beast spending a turn to plate up;
- the moves already seen and approved: Shear, Snapjaw, the tail wheels, the brine ball, Maelstrom, Pounce, Shell Pound
  and Tidebreak;
- its body, its colours and its number style.

**What's new:**
- a rule of its own, **the tide**, which gives the hero a job against the shell;
- an arrival;
- a set piece at half health that changes the fight, **the sea goes out**;
- a new ultimate, **Deepwake** (the name kept), in which the sea comes back;
- water on every move;
- its own fall.

Where: the Drowned Court (field `tidecourt`). Who: the hero and the mage (act 1).

---

## 1. The idea

The beast belongs to the sea that floods the court, and the sea does what it wants. While the water is high, the shell
is wet and heals itself. When the water is gone, the shell dries and cracks. The fight is the party pushing the sea
back so the mage can break the shell, then the beast losing its sea, then the sea coming back all at once.

## 2. The tide (its rule)

The court's water stands at one of three levels, drawn as the water line across the floor, with the fighters' feet in
it. It also shows as a status icon on the beast, with a hover note.

| Level | What it does |
|---|---|
| **High** | The water is up to the beast's knees. At the start of each of its turns, one broken plate grows back as the sea washes over it. |
| **Mid** | Where the fight starts. Nothing extra |
| **Low** | The floor is wet sand. The plates are dry: each Sunder breaks **one plate more**. It can't plate up (no water), so it calls the tide instead |

- **It raises the tide.** A new move, **Call the Tide**: it rears and beats both front claws into the water three
  times, and the third swell rolls through the party as a wave (one beat each, 0.45 s apart, a ring closing 0.9 s ahead
  on whoever is next). The tide goes up one level.
- **The hero beats it back.** When one of the hero's fire skills lands in time (Rising Ember, Cinder Wheel, Last
  Ember), the water round the beast boils off in a burst of steam and the tide goes down one level (once a turn). This
  is the hero's job against the shell: he can't break it, but he can dry it out for her.
- **Why it's its own:** no other foe has a stage that changes level and changes its rules with it. It ties the hero and
  the mage together, as the fight was always meant to.

## 3. The fight

**Arrival (with the boss's opening).** The court is flooded at Mid. Out in the middle of the water a swell rises;
bubbles; the plates break the surface one by one; the head comes up with the water pouring off its jaws. It hauls
itself up onto its feet, the sea running off the shell, and roars (its old roar poses).

**Phase 1, the tide (100 to 50%).** Its old act 1 and act 2 moves, mixed as before, with Call the Tide every few turns
(always when it's at Low, never at High). Plate up stays (two or more plates broken), but not at Low.

**At 50%: THE SEA GOES OUT** (set piece, its first turn there). It rears and roars, and the whole sea runs out of the
court, past the party, dragging at their feet (one beat each). The beast is left stranded on the sand, staggers, and
goes over onto its back, legs kicking. The tide is Low and stays Low until the ultimate.
- **Capsized:** it lies on its back until its next turn. Its plates are under it, so they count for nothing (open), and
  the party's blows land on its soft belly.
- Its next turn is **Right Itself**: it rocks, rocks harder, and heaves itself over, the shell slamming down on the
  nearest of them (1 heavy blow).

**Phase 2, stranded (50 to 25%).** Low water, dry plates (a Sunder breaks one more). It can't plate up and can't call
the tide back. Desperate: Strength up 15%, Tidebreak every few turns, Shell Pound and Maelstrom more often.

**At 25%: DEEPWAKE** (the ultimate, once). The sea comes back. It flares its plates open (the old Deepwake poses) and
bellows at the sky. Far off, the sea stands up as a wall and comes in over the court: the wave runs through each of
them in turn (one beat each). The beast rides the wave in and comes down on one of them with the whole shell (1 huge
blow). The tide is High from then on.

**Phase 3 (25 to 0%).** High water. Plates regrow each turn unless the hero keeps the tide down. Its whole kit.

**Its fall.** The plates' glow goes out one by one, each with a crack; its legs fold; it sinks onto its belly; its head
lowers into the water and a last breath of bubbles comes up; the water closes over the shell; the court is still.

## 4. Numbers (first guesses for the bot)

- HP 10,000, Strength 40, plates four of 30 Plate (as before).
- Phase 2: Strength x1.15.
- Call the Tide's wave: 0.45 x Strength each.
- The Sea Goes Out: 0.4 each.
- Right Itself: 1.3.
- Deepwake: wave 0.7 each, the shell 2.0.
- Target (plan 00): threatening at 40% timing, beatable; a 40% player should win about half of first tries at the
  act's level.

## 5. Choices made without asking

- The hero's fire skills lower the tide. His basic chain doesn't, or every turn would.
- At Low the plates crack more easily; at High one regrows each turn. Both are written on the icon.
- The ultimate keeps the name Deepwake.
- The old Deepwake (the flared five-blow string at half) is retired. Its flared poses live on in the new one.
- Capsized lasts until its next turn: one round of the party's turns.

**Changed 2026-12-26:** The Sea Goes Out doesn't tip it over any more. The hit that takes it below 50% does, and The Sea Goes Out comes after it has got up. See docs/changelog.md, shell-beast-flip-2026-12-26.

## Built (2026-12-09, unapproved)

- `js/foes/sb2-moves.js`: the tide (Mid at the start), Call the Tide, The Sea Goes Out (on its back until its next
  turn), Right Itself, Deepwake (the new ultimate), the engine hooks (dry plates at Low, a plate back at High, the
  hero's fire lowers the tide), its AI, the party's auto-battle, the tide and on-its-back icons. The old kit stays as
  `KITS.shellbeastOld`. Dropped from the first draft: Brine shot at everyone at High (one rule per tide is enough).
- `js/foes/sb2-fx.js`: the water on the court at each tide, the new poses (it goes over backward onto its shell, legs
  kicking, and heaves itself back), the swell, the sea going out, the sea wall, the grit, a ring of water closing on
  whoever is hit next (0.9 s ahead), its entrance (it surfaces out of a pool) and its fall (it sinks, the water closes).
- Phase 2 Strength is x1.3, not x1.15: with x1.15 the bots won more often than against the old fight (40 runs each,
  hero and mage): old 5 / 31 / 40 wins at 40 / 60 / 80% timing, new at x1.3 5 / 35 / 40.
- Test fights for filming: `sb2`, `sb2low`, `sb2high`, `sb2ebb` (at half health), `sb2cap` (on its back), `sb2deep`
  (at a quarter), `sb2p2`, `sb2p3`. `tools/sblog.sh "fight=sb2ebb&wait=all&to=16"` lists what it does in a film.

