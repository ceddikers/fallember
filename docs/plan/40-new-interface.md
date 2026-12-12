# Plan 40: the whole game in the new interface

2026-12-11. The user, after the concept films: "i want the entire game in this style and make sure the timings are
accurate still". The concept (tools/proto/, rounds 1-5 in memory `ui-concept-p5-2026-12-11`) becomes the game's
interface, screen by screen. The look is written down in `docs/ui-kit.md`. Ease of use and style come first.

## The timing rule (never broken)

The new look changes how things are drawn, never when. Concretely:

1. **No cue keeps its own clock.** Every press cue shows, waits and goes on the game's own times. These are qteDraw's
   groups, show times, POP steps and hide times (js/skillfx.js); the duelist's string, the mage's keys, the healer's
   song and the archer's charge bar (js/partyfx.js, js/magefx.js); and the pair-move strings. Only the pieces drawn at
   those times change: the key face, the closing blades and the graded flash.
2. **The blades meet at the landing (b.L), exactly.** They close over the same lead the old ring used (`qte.lead`,
   or 0.6 s), so the moment a player reads is unchanged. The human-like bot (tools/humanbot.js) models that lead.
3. **The clean flash is the judge's own window.** One engine helper, `pressWin(F, a, b)`, returns the windows the
   judge uses: Settings windows × glass × fxTight × the blow's own tight × taut for notched holds. The judge, the bot
   and the cues all read it, so a tight move flashes for its real, shorter time.
4. **Nothing new on the fight clock.** The calmer camera while choosing (1.18×) runs only in the menu phase. The
   offset setting, fast-forward and slow motion are untouched.
5. **Checked by tools, not by eye.** `tools/cuecheck.js` steps every pressable move and checks, frame by frame:
   - the blades meet on b.L
   - the flash shows exactly inside the judge's window
   - every key shows no later than its group's show time and is gone by hide

   Human-bot runs (tools/humanrun-drive.js, average) before and after each fight stage give the same
   clean/good/miss rates (within noise).

## Stages (built in this order, each checked and filmed for a verdict)

1. **Kit into the game.** tools/proto/kit.js becomes js/uikit.js, loaded by the game; the user's menu art moves to
   art/menu/. The style guide (docs/ui-kit.md) is written. Nothing on screen changes yet.
2. **The fight.**
   - party plates (top right), enemy plates (through the camera), the turn strip
   - the command list with skills, items, lore, swap, analyze and the prompt card
   - targeting: corners, pointer, ember line, the "aim" blade
   - press cues and the key string; the judge pops; enemy move lines
   - the ultimate ring, Kindle, and the pair-move charge strings
   - results and victory, the level-up show, the calmer camera while choosing
   - mouse on all of it

   Then cuecheck and a humanrun comparison.
3. **Town and menus.**
   - the title and save slots
   - the Gate, Destination, setting out
   - Party, Status, Gear, Arts, Pack, Boons
   - Options, Controls, Glossary, yes/no
   - the street's hints and footer
4. **The run.**
   - the map (left to right, with a legend)
   - the pause menu
   - shop, rest and camp tiles; Smith, Well, treasure
   - event choices, rewards, boon picks, run over
5. **Words.**
   - the cutscene talk box, camp talk
   - the master's lessons (Tutorial), coach lessons, lesson notes
   - Glossary notes, NEW tags
6. **Sound and transitions.** Blade sounds for choose, back and deny; one transition per job: deeper, back, into a
   fight, scene change.
7. **The whole game checked.**
   - error sweeps on every screen, mouse and keys
   - a human-bot run of area 1 and 2
   - films of the first minutes and of a fight per fighter

## Kept as they are

Battlefields, characters, enemies and move effects: the game's pixel art. The new interface sits over it.
