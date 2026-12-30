# Equipment for follow-ups: seven pieces (designed and built 2026-12-29; the user: "Design some", then "Build them")

Online since 2026-12-30. No verdict yet on how they look or play. Pictures: [in-the-game.jpg](in-the-game.jpg).

| Piece | Slot | Blueprint from | What it does |
| --- | --- | --- | --- |
| Warm-Up Jacket | armor, Epic | area 2 | After every 4 attacks by allies, the wearer follows up, even from the bench |
| Dominoes | charm, Epic | area 2 | Follows up when an attack leaves an enemy below 30% HP; each knockout sends them on to the next low enemy |
| Copybook | Sophie's weapon, Legendary | area 3 | A skill puts 2 copies of its element in the book; one can be used after each ally attack |
| Signal Lamp | Celestia's weapon, Legendary | area 4 | After she sings, another ally can follow up on one ally attack |
| Sentry's Coat | armor, Legendary | area 4 | After Brace: can follow up on any ally attack and hits back after enemy attacks |
| Stopwatch | charm, Mythic | area 5 bosses | The first basic attack doesn't end the turn, and everybody follows up on it |
| Skewer | Simon's weapon, Legendary | area 6 | After an ally's skill, he follows up on every marked enemy it hit |

## Where things are

- `js/followup-gear.js` (the copy here is the same file): rules, GEAR entries with the player text, blueprints, icons and weapon looks.
- `js/engine.js`: small lines that call those rules, with plain stand-ins at the end for the checking tools that load the engine alone.
  `engine-edits.py <game folder> <followup-gear.js>` is how they went in; it was written against commit 302d47d.
- `js/plus/followup-gear-fx.js`: what is seen. The bench jump-ins of Simon, Sophie and Celestia, going from enemy to enemy (Dominoes),
  Sophie's floating pages, the lamp over whoever will answer, the notch on the enemies' HP bars, the icons with their hover text.
- `js/plus/followup.js`: Skewer's row, and the follow-ups drawn again when a move by Simon, Tess or Celestia is still ending.
  Those moves wipe the layer they share, so before this most of a follow-up couldn't be seen right after them.
- `js/boonpop.js`: a name that pops up stays inside the screen, and keeps clear of the boon icons, the count of clean presses and the
  card of the first follow-up.
- `js/keeps-ash.js`, `js/outrider-gifts.js`, `js/area4-gear.js`: Three Breaths, Spur and Ship's Bell compare `F.stats.turns`, so a turn
  that goes on (the Stopwatch) isn't counted twice. Simon's unmasked turns the same, in `js/engine.js`.
- The pages and the lamp fade with the rest of the interface (`HeroFx.cut`) and with their fighter (`v.alpha`), so they aren't in
  ultimates or pair moves. On the bench the jacket's icon says whose it is and how many attacks are left.
- `braceFell` (`js/engine.js`): whoever goes down while bracing keeps the smaller damage if they're brought back, as before, but the
  Coat's follow-ups end. Alone in a fight, nothing about follow-ups is shown.

## Numbers

One piece at a time makes elite fights 5.4% shorter (the best pieces before: 3.8%). A whole party full of them at +5: 16 to 24% shorter
with four boons, up to 35% with every follow-up boon and three copies of some pieces (the best gear before: about 6%). No limit per party.

**Since 2026-12-30 there is a limit:** one follow-up per attack, and they take turns (docs/plan/73-follow-ups.md, section 13). The numbers above are from before it.
The lamp hangs over whoever has waited longest. With two coats, one of them hits back.

Exceptions on purpose: a boon tied to one enemy (Burn, Marks, a crit, a break) keeps its target over Dominoes; Loose Magic saves the copy.
