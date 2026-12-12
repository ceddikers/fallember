# 08 · Cutscenes, the hero's goal, and the tutorial (draft, 2026-12-05)

You said:
- "As for events, maybe a cutscene? with a pixel art piece i can generate, can be displayed when meeting her?"
- "Need a tutorial, should be this guy having some sort of goal but it is a roguelike to make it seem super
  far away and will take a long time to get there, and maybe him learning the way of the blade. A tutorial
  fight explaining the hero's systems for combat, etc."

## 1. The goal (a frame; the details are yours)

The title picture already shows it: the party on the cliff road at sunset, looking up at **the wound in
the sky**, far above the mountains.

- **The goal is to reach the wound and close it.** It's at the top of a road that climbs through area
  after area. Each run gets a little further, so the wound stays in sight and very far away.
- **The way of the blade.** The hero is still learning. **The sparring master** (the Yard's keeper, who
  already has talk faces) teaches him. The master's lessons are the tutorial. Later lessons can come
  back as the ways he grows (plan 07 section 1, "Growth").
- The first scene says why he goes. Plan 02 sketched that his sword holds a living ember and that the
  ember carries him back when he falls. That would also explain the roguelike loop. Use it, or tell me
  what you'd rather.

## 2. Cutscenes

**What one is:**
- A few **panels**, each one of your generated pictures, shown full screen with black bars above and
  below.
- Each panel has one to three **lines**, each with the speaker's talk face (or none, for a narrator).
- Text types out. Space shows the rest, then goes to the next line. Escape skips the whole cutscene.

**Your pictures:**
- Put them in `docs/look/cutscenes/` named as in section 4 (`.png` or `.webp`, any size near 16:9).
- `python tools/mkcutscenes.py` brings them down to the game's 640 x 360, in pixel-art colours.
- The result is written into `js/cutscenes-data.js`, so the game still runs from disk.

**Until a picture exists,** its panel shows a dark stand-in, the panel's name and a short description,
so every cutscene can be played and checked now.

**Where they play:**
- **The intro:** after the title, the very first time only.
- **The shrine:** meeting the mage, before the event's choice.
- Later: the first boss, Area 2, other party members.

## 3. The tutorial: the Yard, with the master

It plays after the intro, the first time only. It's a sparring fight against the Sparring Golem in the
Yard. The master teaches one thing at a time: the fight pauses on a short line from him, and goes on
only once you've done it. Each step:

| Step | The master says (roughly) | You do | Teaches |
|---|---|---|---|
| 1 | "Cut on the beat. Press as each blow lands." | Three Cuts, all three presses in time | Attack presses, clean and good |
| 2 | "Now it swings. Block as it lands." | Block a single blow | Blocking |
| 3 | "Every blow of a string, perfect, and you answer it." | Block a whole string perfectly | Perfect blocks and the counter |
| 4 | "Some blows you don't stop. You step." | Dodge a blow it telegraphs | Dodging |
| 5 | "Clean cuts and clean guards fill your Focus. Spend it." | Use Quick Slash | Focus and skills |
| 6 | "Hit true and don't get hit: the blade warms." | Build Heat to two embers | Heat |
| 7 | "Keep at it. It staggers." | Fill its gauge and break it | Stagger and breaks |
| 8 | "Finish it." | Win the sparring | |

- **His lines** sit in a slab at the top with his talk face, so they never cover the fight.
- **While a lesson is up the fight is held,** so there's no pressure: the golem only attacks when a step
  asks for it.
- **Escape skips the tutorial.** The Yard can replay it any time.
- Then you're on the street, the Gate is lit, and the first run is the scripted one (plan 07).

## 4. The pictures to generate

All five are also in one plain text file, `docs/look/cutscenes/prompts.txt`, ready to paste.
These are prompts for the same kind of generator you used for the title and the Hearth. Each asks for
the game's look: detailed 16-bit JRPG pixel art, painterly light, a warm sunset palette.

**Intro**
1. `intro-wound`: *"Wide 16:9 pixel art, detailed 16-bit JRPG style. Endless jagged mountains at dusk,
   a winding cliff road climbing into them. Far above the highest peak, a glowing crimson-gold tear in
   the sky, like a wound, with embers falling from it. Tiny in the foreground, a lone young swordsman
   with white hair and a red coat looks up at it. Vast, quiet, far away."*
2. `intro-ember`: *"Wide 16:9 pixel art, 16-bit JRPG style. Close on a young swordsman's hands
   gripping a long blade; a living ember glows in its guard, fire running along the steel. Dark
   background, warm firelight on his face (white hair, red coat), determined."*
3. `intro-yard`: *"Wide 16:9 pixel art, 16-bit JRPG style. A walled training yard in a mountain town
   at dawn. An old sword master with a calm face and a long coat stands with his arms folded. Opposite
   him, the white-haired young swordsman in a red coat raises his blade toward a hulking stone training
   golem. Morning mist, warm stone."*

**Meeting the mage (the shrine)**

4. `shrine`: *"Wide 16:9 pixel art, 16-bit JRPG style. A small stone shrine on a cliff road at sunset.
   Dark winged beasts (Duskwings: lean, black-feathered, with ragged wings) dive at it. Inside, a
   young girl mage with a long ponytail, ribbons and a rose, in a white and violet dress, holds up an
   open spell book. Frost and wind burst from its pages. Brave but outnumbered."*
5. `shrine-together`: *"Wide 16:9 pixel art, 16-bit JRPG style. The white-haired swordsman in a red
   coat and the ponytailed girl mage stand back to back on the cliff road at sunset. His blade is
   burning; her book is open, frost and lightning swirling round it. Duskwings scatter. Hopeful."*

**For the shrine,** make sure the mage looks like her approved portraits (the other session's
`docs/look/portraits/mage-*.webp`): her design is settled.

## 5. Build order

1. **The cutscene player:**
   - panels, lines with faces, the typing text, skip;
   - stand-ins until the pictures exist;
   - `tools/mkcutscenes.py`.
2. **Hook the cutscenes in:**
   - the intro after the title (first time only);
   - the shrine before its choice.
3. **The tutorial:**
   - lessons that hold the fight and go on when done;
   - the master's lines;
   - a lesson plan for the golem;
   - "Tutorial" in the Yard.
4. **Your pictures** go in when you send them. No code changes are needed.
