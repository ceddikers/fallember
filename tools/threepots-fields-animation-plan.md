# Three Fields animation direction

The moment to match is Moon Reaper catching an ally. You can see the hook take the weight, watch the whole card disappear and follow the reward home. Give every action that clarity. Reserve the eclipse, crescent and void for her.

## How a turn should feel

- Introduce the source, show its effect on a real target, then let the result settle there. If neither the rules nor the numbers change, keep it quiet.
- Use the felt for shadows and large silhouettes. Use bright pixels in front for the instant of contact. Keep art, frame and badges on one piece of card stock. Never animate a face or paint inside the illustration.
- A familiar play gets a short sound and a tactile landing. Give a rare event a pause before contact. A row shares one sound and one impact time. Only the strongest event gets the room's attention.
- Keep all choices readable until the player acts. Pause between actions for input, never halfway through an animation. Reduce motion to a brief placement and the same final numbers.
- Build the sound from the materials on screen. A bell needs a clapper, a metal catch needs tension and glass needs a short brittle tail. Play through the existing mute and volume controls.

## Where this pass stands

The 28 five-to-seven-mana cards have their own first-play entrances in both builds. They leave the hand, hold over the pot, land, then release the suit and ability sequence. The focus light, moving props and landing residue sit behind the rigid card. The four Last Call originals have short gestures at table height. Replays and moves skip the large reveal.

Use the contact times in `threepots-fields-summons.js` as the common clock for each prop, its sound and the impact. The first 15% of a flight takes the card out of the hand. The remaining 85% is the illustration's clock. A skipped frame plays only the latest contact. No queued sounds should spill into a cancelled scene. Keep the enemy Blade and Moon Reaper's Sacrifice as references.

Use the printed ATK and HP as the baseline for every stat preview. Current and maximum HP each compare against printed HP, including when only one endpoint of a combat forecast crosses the baseline. Higher numbers read green, lower HP reads red, and base values and reduced ATK read white.

## Order of work

### 1. Sacrifice

Each offering gets three beats. Catch the ally, take it out of play, then deliver the reward. Keep the chosen card in its own slot until it is gone. Other allies stay put. Start a triggered Farewell after the reward. Two eligible allies wait for a pick. One is automatic. Zero means no effect.

| Source | Action on the ally | Sound and return |
| --- | --- | --- |
| Moon Reaper | Keep the scythe catch and downward pull through the rim | Steel under tension, falling air, soul returning |
| Glutton | Iron jaws close from opposite sides | Chain rattle, teeth meeting, golden morsels |
| The Diver | Enclose the card in an air pocket and collapse it | Low pressure, bubble pop, pearl |
| The Octopus | Wrap the frame in arms and pull it into ink | Wet grips, snap, ink droplets |
| Ash Mother | Twin wolves kindle two edges and carry off the ash | Rising fire, soft settling embers |
| Ashwalker | A lantern takes a wick of flame from the card | Flint, glass, the flame catching inside |

### 2. Suits and ability targets

| Action | What the player should see and hear |
| --- | --- |
| Blade | Keep the weapon over the actual defender. Keep the approved legendary strikes. A blocked hit rings against protection. |
| Cup | A hammer makes the bell swing. One brass note travels to the row. All affected cards receive +1/+1 together. |
| Stone | Plates seat into a ward. Turn an intercepted Blade aside with a separate hard rebound. Never advertise Shield. |
| Leaf | Let the slipstream follow the physical card to its new slot. Show what it leaves behind, then what it triggers at the destination. |
| Shot, Snipe, Rain, Hunt, Volley, Crossing strike, Revenge | Release a weapon or shower from the source. Only the resolved victims react. Keep one sound for a volley. |
| Heal, Tend, Gift, repair, Ferry, route and courier | A bud opens at the recipient. Repair reaches the pot's HP. An ally left behind can receive a crest while the traveller is airborne. |
| Shield, Fortify, Veil, Restore, Cover and Shatter | Interlock the halves of a cold crest. A spent crest becomes a spear. A broken one scatters. |
| Inspire, Lucky, Escort, Welcome, Flank, Endure and Kiln | Raise a standard at the beneficiary. Keep the exact bonus and the permanent or temporary state readable. |
| Discover, Deal, Wake, draw and Farewell | Fan anonymous backs for a choice. Send a sealed message to the correct pile. Let the real card leave the deck at contact. Hide enemy faces. |
| Bridge | Raise a small arch before the choice. Only a confirmed transfer lays a span between the two HP plaques. |
| Hatch | Crack a heated shell around the slot. Open wings as the printed card switches once to Ember Drake. |
| Rush, Chase, Relay, Guard, Breeze and double movement | Use the ready state, legal targets and movement trail. Never stage an extra action for a passive ability. |

### 3. Combat and the table

- Brace the attacking card against its suit, then accelerate it toward the actual point of impact. Keep counter damage simultaneous. A shielded target should catch the blow. Dodge should peel away from it. Ravage leaves claw marks. Chain finds the real second victim. Slay brings life back to the card or the pot.
- Let a normal death char through the card with a travelling hot edge. If both die, read both losses. Never play that burn over an authored Sacrifice.
- Distinguish a strike on felt from a card hit. When a pot changes hands, lock a brass emblem around the result. Fold returns the survivors to the hand before the pot settles. High Stakes runs along the owner's ready cards once at dawn.
- For a decisive second pot, give the winning marks time to register before the score. Keep the same outcome for a concession and a win by exhaustion, respecting a possible draw.

### 4. Entrances and quiet interactions

The table pass is playable in both builds. Keep the following times tied to the actions that produce them.

| Action | Contact and release |
| --- | --- |
| Redraw and opening | Marks lift in 0.12 seconds. The five cards fan to their final positions in about 0.68 seconds, including the first delay. |
| Draw and move | A player draw turns over during the 0.42-second trip. A Dealer draw shows a back for its entire 0.23 seconds. A rejected drop settles in 0.145 seconds. |
| Mana | The coin reaches the tray inside the existing action window. Spent mana converges on one card corner in at most 0.21 seconds. |
| Fold | Survivors peel away at 0.046-second intervals. Their identity, damage and spent effects persist. The lock follows the departing cards. |
| Capture | The lid strikes at 0.36 seconds. Update the tally at that instant. The chip of light lands at the score at 0.774 seconds, then the small trophy remains on the felt. Unlock the next action before the last sparks fade. |
| Results | Gather from the actual winning pots. At 0.49 seconds the jewel seats, followed by the wings, banner and three ownership marks. Draws leave tied pots empty. Returning from Board shows the same result without replaying the effects. |

- Review all 28 raised entrances at normal play speed, then in a crowded pot. Keep each silhouette behind the card. Match the sound to its strongest moving part. Small summons need short, distinct suit landings. Give the four Fields originals a recognizable accent. Replays skip the first reveal.
- Check the opening shuffle, redraw and deal, hand hover, drag, invalid release, targeting, history, tooltips, preview, turn switch, mana spend, coin, fold and match result in a full game. Retain the existing tavern, type, brass fittings and gem renderer. Keep hover immediate and quiet. Leave illustrated idle cards still.
- Review in uninterrupted matches after the isolated clips. Reduce repeated light, volume or duration before adding more ornament. Keep the table readable while a player decides.

### Entrance review list

Work from the strongest moving part of each reveal. Test that it reads with an adjacent card on either side. Keep the landing short enough to hand the action over to the suit.

| Family | Individual entrance beats | Watch at landing |
| --- | --- | --- |
| Last Call | Relay Knife passes a spark between two blades. Wake Scribe leaves a quill stroke. Lantern Ferry swings a light over a wake. Kiln Crab snaps two fired-clay pincers. | Leave room for Rush, the draw, the passenger's healing and the Shield break, respectively. |
| Weapons | Moon Reaper opens twin crescents. Lord Haru parts blossoms. Sable opens three tears. Six-Shot fires six alternating shots. Scaled Lancer thrusts paired dragon lances. | Collapse back into the frame before the weapon appears over a defender. |
| Tools | Tailor cuts taut thread. Glassblower spins two glass rosettes. Rod Bearer connects the rods in two charged fans. Thunder Knight grounds lightning through both pauldrons. | The last small fragments should clear the next target. |
| The tavern | Ticket Man tears the stubs. Night Clerk turns a key in a brass lock. Host lifts the lids of two dishes, releasing steam. Juggler catches the last throw. | Keep the paper, key and silver sounds distinct from Discover and Cup. |
| The harbour | Two Admirals fire in sequence. Anchor Man's chain goes taut. The Eight row in unison. Laundress sends bubbles up and out. | Keep both wakes visible on either row. |
| Stone and gold | Rockjaw breaks basalt. Sparring Golem locks bracers. Millstone Man turns a stone and windmill through chaff. Glutton bites through steel. Hoard Keeper pours gold into a jeweled claw. | Let weight come from the stop. Glutton's second bite belongs on the ally. |
| Spirits | Two As One opens two unequal wings. Saint reveals a solar disc between orbiting moons. Nobody hides two glowing eyes in the shadows. Stranger releases lanterns. Two Who Stayed braid flames. Frozen Bearer sheds facets. | Keep wings, light and ice outside the print. |

## Acceptance checks

Run `node tools/threepots-fields-animation-check.js` to check both rows, first-play effects at 24 and 60 fps, stale sound contacts, folded replay and reduced motion. Then check the real table.

1. Use the actual game, both rows and both builds. Check first and last slots, a full pot, a hand near capacity and a rotated landscape display.
2. Verify the frames before and after contact, including a lethal hit, a shield break, a draw from a dying card and a folded replay. Match every sound to a visible cause. No early stat changes or duplicate impacts.
3. Exercise all 128 card identities, the four-line rule, mouse and touch targeting, reduced motion, mute, offline startup and a complete match. Keep the battle rules, AI and Classic isolated.
4. Record short real-time examples with game sound. Keep recordings out of the shipped game.

