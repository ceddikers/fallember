# The interface kit: how every screen looks and moves

The look the user approved on 2026-12-11 (the concept in tools/proto/, plan 40). The feel of Persona 5 Royal, made
from Fallember's own pieces: forged steel, embers, sword cuts, the party's own pictures. Not P5's red, black and
white collage. **Ease of use and style come first**; when they pull apart, a screen must still be easy to use.
The code is js/uikit.js (from tools/proto/kit.js). Every new screen is built from these pieces.

## Colours

- Coal for the ground: HY.coal, with `#191213` / `#151011` for slabs that aren't chosen.
- Ember for heat: HY.hot = `#fff2cc` `#ffc062` `#ff7a2a` `#c8401c` `#6a1c10` (HOT[0]-HOT[4]).
- Cream `#f4e6cc` for words, ink `#120d0e` for outlines, ember red `#b0361c` for lines and time bars.
- **Never blue.** No flat cream or red boxes for "chosen": the chosen thing is always steel (below).
- Good and bad numbers: `#9af0b4` up, `#ff8a7a` down. The rarity colours stay as they are.

## Shapes

- **Slab:** a leaning parallelogram (`slab(g, x, y, w, h, lean, colour, tip)`), filled row by row so edges stay
  crisp. Lean 6-16 px. A tip gives it a blade point.
- **Chosen = a heated steel blade:** `blade(..., steel)`. It has a pale bevel on top and dark steel, and its bottom
  three rows glow ember-hot. In lists it carries a quench glint running along the edge and an ember cross at the hilt.
  It sits on a near-black shadow offset 4 px down-right.
- **Not chosen:** a coal slab with a short ember tick at its left and a dim underline.
- **Screens tilt.** Lists and titles are drawn flat, then sheared (slope -0.03 to -0.08) with `shearBlit`.
- **Pictures:** the user's menu art (art/menu/), drawn with `posed()`: a dark drop shadow and an ember glow behind,
  a 1 px ink outline, and a hot rim light on the lit side.
- **Backdrop:** coal, an ember band leaning across, a huge dim word drifting behind (the screen's name), embers
  rising, and a forge glow with falling ash at the foot.

## Words

- Titles and chosen rows: FONT_E through `bigText` / `popWord`, HOT[0] with a HOT[4] outline. Letters pop in one
  by one at uneven heights.
- Body text: `uiText` (FONT_S), cream. Hints: HY.dim. Never smaller than FONT_S at 1×.
- Plain words a middle schooler can read (plan 14). One word for one thing ("equipped").

## Layout

- The screen title slab sits top left; the footer bar sits along the bottom. The footer says what the choice does
  on the left and gives the keys on the right. ESC, ENTER and TAB in the keys are buttons.
- In fights the HUD stays out of the fighters' way:
  - the party plates sit high on the right
  - the turn strip sits above them
  - the command list sits top left
  - enemy plates sit under each enemy, placed through the camera (`View.toUI`)
- Nothing hidden: what's on a screen can be pointed at (mouse-over explains it) and clicked.

## Motion

- Things arrive with an overshoot (`back(age, 0.3, 1.45)`) and leave fast (`ease`, 0.12-0.2 s).
- Rows slide in from the side one after another (0.035 s apart). The chosen blade glides between rows (0.11 s),
  punches out 18 px, and throws a few sparks from its tip.
- Transitions:
  - **cut:** a hot line sweeps across; used going deeper
  - **wipe:** coal sweeps over; used going back
  - **strips:** the five eye strips slam across; used to open Party
  - **flash:** a white-hot slash splits the screen; used going into a fight

  Each lasts about 0.24 s and blocks input until it's done.
- Fight HUD changes never move anything on the fight clock (plan 40, the timing rule).

## Press cues (fights)

- A key is a tilted coal slab with its letter large. Two ember blades close in from the sides and meet on it at
  the landing (b.L), over the move's own lead.
- It flashes cream only inside the judge's real clean window (`pressWin`).
- When graded, it turns gold for CLEAN, cream for GOOD, or grey and shaking for a miss, gets a white cut slash
  across it, then rises and goes. A CLEAN throws cinders.
- The judge pop (CLEAN! / GOOD / MISS): HOT[0] lettering on a hot slash streak. An older pop fades as a new one lands.

## Mouse

Every screen marks its clickable parts each frame with `hit(x, y, w, h, to, {click})`:
- pointing chooses
- a click uses
- right click goes back
- the wheel moves up and down

The cursor becomes a hand over anything clickable.

## Sound

- Moving: a light tick.
- Choosing: a short blade ring.
- Going back: a sheath.
- Not allowed: a dull clank, with the row shaking.

Each sound fires on the input, not after the animation.
