# Fallember: design philosophy

What the user ideally wants, gathered from every correction and approval so far (to 2026-12-07). The user (2026-12-07):
"sometimes I wanna see what you can do without my notes but from all the corrections ive made, please have some sort of
idea of what i ideally want in the future."

**How to use this page:**
- Read it before designing anything new: a foe, a move, an event, a screen or a system.
- When the user gives no notes, build to this page and make the calls it implies, rather than the safe or generic
  option.
- Still show the work before calling it done, and still put taste choices (a look, a voice) to the user as options.

---

## 1. The north star

A 16-bit JRPG with Final Fantasy's heart: grand, expressive, warm, and fun to press buttons in. Every fighter, friend or
foe, should feel like a character with their own style. The user's highest praise was for the rival duel: every move
had its own take, a signature element, flair and real contact. That is the bar for everything.

## 2. The user's picture comes first

- When the user names a motion, a feeling or a reference, build its most recognisable form first, made clear and
  exciting. Don't swap in a "smarter" version of it.
  - The party counter was right once it became "everyone does their own counter, bigger", not beams.
  - The boomerang was right once it became the classic boomerang: overshoot, a far U-turn, the return.
- Before building a motion, describe it in one sentence and check that sentence against the user's words.
- A clever twist can come afterwards, as an offer.
- "Based a bit on X" means take the archetype (the ogre's hunch, tusks, topknot and club), never X's exact design.

## 3. Originality

- No reused mechanics between foes. Each foe owns its tricks:
  - the Duskwing's rhythm volleys;
  - the Shell Beast's plates;
  - the Millstone Man's fighting with his back;
  - the ogre's nails and club.
- One press style per party member. No per-move gimmicks inside a fighter.
- Weapons differ in silhouette, not in colour.
- Characters are original. Names are the user's to give; use stand-in names until then. The party's, given 2026-12-13: Ash (the player can rename him), Sophie, Simon, Tess, Celestia.

## 4. Motion

**Whole bodies, real contact**
- Attacks are whole-body motion: weight shifts, wind-ups, follow-through. No pose flashes.
- Blows land with the body, at about 20 px up the target. They connect visibly, with no stray lines.
- Sword cuts stay in the plane toward the enemy, with the tip above the floor.

**Readable shapes**
- A plain forward shove reads as "just using their body". Give every attack a shape you can read at a glance: a swing,
  an arc, a throw, a slam, a toss.
- Big, uneven motion beats tidy motion: real wingbeats, big arcs, arcs that reach toward the screen's edge to sell
  speed and distance.

**Smooth around a sharp hit**
- Moves follow arcs and ease in and out. Loose parts (tails, wings, hair, cloth, feelers) trail and settle.
- Walks and runs keep an even speed, and turns are curves, not corners.
- Contact stays crisp: smooth never means mushy.
- No teleports or slides: a body that should stand still stands still.
- Thrown things fly one continuous path on their own clock. Plan the path once, then time the hits from it.

**Character in motion**
- Hurt poses, victory poses, idle quirks, and a moment of personality in a move (the ogre's grin, the miller's turtle
  wobble).
- No abrupt cuts. Leave about a second of pause before a scene's first words, and use close-then-open wipes.

**Checking**
- Check motion frame by frame (tools/mkstrip.py, tools/mkjumps.py).
- Measure how far things move per frame. Contact sheets hide one-frame jumps.

## 5. Effects

- Simple effects carry a lot ("those simple vfx add so much more"). Every move gets its own from the start:
  - a trail on swings;
  - impacts that grow over a combo (dust ring, chips, shockwave, crack, shake);
  - sparks and glints;
  - a streak behind anyone sent flying;
  - a heat shimmer or glow for a power-up.
- Pixel style with stepped fades, placed where the blow lands. Never hide the hero.
- Fire is one coherent heat-field body, wispy at the top: never specks, pips or separate tongues.
- Bosses' moves are set pieces: everything above, scaled up.

## 6. Look

- The detailed 16-bit JRPG look from the sprite library (read sprite-library/DESIGN-PHILOSOPHY.md first).
- Characters are drawn properly, never dorky. Party members share one height.
- Monsters:
  - dense strokes and broken outlines;
  - dark bodies with one accent colour;
  - feathered wings.
- The mage is light, cute and elemental, never dark.
- The interface is the game's own: sword-cut slabs, ember edges, its own lettering.
- Icons get the same care as characters: one light source, coloured outlines, centred, even size.
- Statuses show as icons with hover notes, never as text.
- Show only what's unlocked: no "???" rows. Everything can be hovered.
- When a scene would land better with a painted picture, ask the user for one, with ready-made prompts.

## 7. Feel and difficulty

- Expressive combat:
  - number styles per character;
  - hurt reactions;
  - finishers that charge up and then go into slow motion;
  - every right key answered.
- An elite or boss must threaten the party at average timing (about 40%) and stay beatable. "Too easy" is a real
  failure.
- A boss loss ends the run. Early ultimates stay modest and grow later.
- Long areas are fine. Make them fun with varied fights and events; don't shorten them.

## 8. Words

- **No AI-sounding writing.** No tidy lessons, no patronising lines, no over-explaining, no stated morals.
- **Player text** is plain enough for a middle schooler: short and direct, with no metaphors and no formulas in menus.
- **Events:**
  - characters set the scene, with no narrator before the choice;
  - a short back-and-forth;
  - each choice shows its cost under it;
  - a warm ending: a couple of lines, one or two narrated lines, then the gain.
- **Voices (ages 15-18):**
  - the hero jokes to cover his nerves;
  - the mage is a clumsy, sweet optimist;
  - the duelist is cocky but humble.
  - Ask the user for the other members' voices with options before writing them.
- Music follows the Final Fantasy method: First Light is the main theme threaded through every song, and every boss and
  rival has its own theme.

## 9. How we work

- **Show before you build:**
  - Draw options for a look and show them as a sheet. The user picks; then detail and animate.
  - Film every move to a GIF, look at it frame by frame, then send it.
- **Honesty:**
  - Report doubts and rough spots plainly, alongside the good parts.
  - Never claim something is smooth or balanced without measuring it.
- **Taste and plans:**
  - Taste is the user's: offer options for looks and voices.
  - Follow the written plan's order without asking which way.
- **Shared code:**
  - When a fix belongs in shared code (view.js, engine.js), make it there once, so every fighter gains.
- **The auto-battle AI** learns every new move in the same build.
- **Commits and helpers:**
  - Commit only when asked, and push only on "push".
  - No more than two helpers at a time, and helpers never start helpers.

## 10. Working without notes

When the user says "show me what you can do", aim for:
- the most recognisable, exciting version of the idea;
- whole-body motion with a clear shape;
- its own effects;
- a moment of character;
- a mechanic no other foe has;
- a difficulty that bites.

Make the calls, then show the result with a short list of the choices made, so the user can redirect any of them.
