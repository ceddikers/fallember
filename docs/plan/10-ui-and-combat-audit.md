# 10 · What other JRPGs have that we might be missing (2026-12-06)

You said: "Go through and study UI from other jrpgs and such like you just did and see if theres anything needed that
we're missing, even small things. even combat system related! the easy things to forget about".

## What I looked at
- **Final Fantasy X:**
  - The turn order sits in a corner.
  - Choosing a move shows how it shifts your next turn before you commit.
  - A help line describes whatever the cursor is on.
- **Persona 5 / Metaphor:**
  - The enemy's name and the target marker stay close to the action.
  - Weaknesses you have found are remembered and shown.
  - Atlus's own director admits the style once made the menus hard to read.
- **Dragon Quest XI S, the DQ I&II remake, Baten Kaitos HD, Suikoden II HD, Disgaea 6:**
  - battle speed (2× and 3×);
  - auto-battle;
  - simpler results screens.
- **Expedition 33:**
  - Players asked for a visual or sound cue as a parry window opens.
  - An "auto" option for attack timing.
  - Deaf players found audio-only timing unfair.
- **Accessibility guides** (Game Accessibility Guidelines, Xbox's guidelines, Unity):
  - turn off shake and flashes;
  - remap controls;
  - don't rely on colour alone;
  - separate volume controls.

## What we already have
| Common feature | Here |
|---|---|
| Turn order, with a preview of the chosen move | Turn strip, which moves as you browse moves |
| Help line for the selected command | Hint line under the menu |
| Who the enemy is attacking | Red marker on the party panel |
| Weakness shown when aiming, remembered after | "WEAK TO" tag when aiming, the Archive, Analyze |
| Look at an enemy without losing a turn | Analyze |
| Status icons with notes | Icons, hover notes, glossary (G) |
| HP that drains so you can see the hit | HP lag bars |
| Damage numbers that show crits and weak hits | Per-character number styles |
| Timing difficulty and calibration | Timing windows, timing offset |
| Visual timing cue | Practice ring |
| Less motion | Motion: Reduced (menus, shake) |
| Pause | Esc / O opens Options and the fight waits; it also waits when the tab is hidden |
| Back out of any menu | Backspace / Shift / Esc / right click |
| Remembers last target | Yes |
| Mouse support | Yes |
| Autosave | Yes (runs and the bank) |

## Built in v0.32.0 (small and clear)
1. **The menu remembers each character's last command and skill.** Before, the cursor carried over from whoever acted
   last. FF and DQ remember it per character.
2. **The hint line says why you can't use something**, e.g. "Needs 3 Focus (you have 1)", "Silenced: no spells or
   songs", "Unmasked: can't make Marks", "Needs 2 Resonance". Before, choosing it just buzzed.
3. **Volume levels.** Sound and Music go Off, 10% … 100% instead of only on and off. M and N still mute.
4. **Mute in the background (option).** The music stops when you switch to another tab or window. It's on by default.
5. **Fullscreen.** Press F, or use the new Options row.
6. **Low health warning.** When a party member drops under 25% HP, their name pulses red. HP in red alone is easy to
   miss.
7. **Burn chance scales with how strong the move is** (your other note). Up to ×3 for the biggest hits.

## Bigger ones I'd suggest (not built)
- **Battle speed for the parts that aren't timed.** Speeding up the whole fight would shrink the timing windows, so it
  would only cover the gaps between turns, walking back and the results.
- **Analyze could list an enemy's moves** once you have seen them (the names now show as they wind up).
- **Reduce flashes**, as part of Motion: Reduced. White flashes on big hits and finishers come from many places, so
  it needs a pass across the effects.
- **Hold to speed up camera moments.** Finishers and boss set pieces are long the second time you see them.
- **A short battle log** of the last few actions, for when a lot happens at once.

## Built in v0.33.0 (your answers)
- **Retry:** no. "since its a roguelike in the end, you lose vs bosses."
- **Key remapping:** Options → Controls.
- **Assist timing:** a wide in-time band. Perfects stay as tight as Generous.
- **Auto-battle:** opens with the whole roster. The AI reads the whole fight and picks moves; you still press.
- **Enemy move names** as they wind up.
- **Gamepad support** (standard layout).

## More things found (2026-12-06, not built)
- **Rune letters on a gamepad.** They still show keyboard letters. They could show pad buttons once a pad is used.
- **A "Hold to speed up" for the auto-battle gaps** (DQ XI's battle speed). It would only cover the time between turns.
- **The last fight's stats** (clean presses, best hit) on the results screen, for players who like to improve.
- **A short "you were hit by X" note** when a status lands on the party. Right now there's an icon and a word.
- **Colour-blind check:** Bleeding vs Burn, and Poison vs Regen, rely partly on colour. Their shapes differ, but it's
  worth a pass with a simulator.

## Design questions for you
- **Overkill / defeat preview.** FF shows overkill, and some games mark an enemy that one more hit will finish. You
  turned down damage formulas in menus. A simple "KO" mark on the target is a different thing. Want it?
