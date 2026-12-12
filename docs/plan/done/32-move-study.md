# 32. Move study: Honkai Star Rail, Zenless Zone Zero, Octopath Traveler, Chrono Trigger, Clair Obscur: Expedition 33

Asked 2026-12-09: "do the study on the honkai star rail and zzz games and see if you can piece of what makes their
animations so special, octopath and chrono trigger too". This is step one. Next come new moves for the party and a
VFX generator: you describe a move, and it puts together fresh effects from our building blocks and reference sheets.

Where this comes from: published developer interviews (sources at the end) plus a close read of how the four games
are built and how they play. Then: "ah but also look at clair expediton 33 moves" (section 5). None of the five has published frame data, so timings below are estimates. They
are what to aim for, not measurements.

The aim is to learn *methods*. We copy no move, character or look from any of these games.

---

## 1. Honkai: Star Rail (turn-based, 3D, anime)

**What it does**

- **A clear ladder of size.** A basic attack is about 1–2 s, with a small camera nudge. A skill is 2–3 s, and the
  camera moves to frame it. An ultimate is a short film, 4–10 s: the camera leaves the battle view, the background
  is often replaced by the character's own space (a field of stars, a stage, a storm), and it ends on a held pose.
  You always know how big a move is before it lands.
- **Ultimates break the turn order.** An ultimate can be fired as soon as it's charged, even in the middle of an
  enemy's turn order. The character's portrait glows and you hear a voice line when it's ready. The turn-based game
  gets a moment of "now!" timing.
- **The animation is the attack.** Its moves can't be skipped because the damage and the animation are one thing.
  Each hit of a move shows its own number when it lands. One move might split into 3, 5 or 8 numbers, and the
  rhythm of those numbers is part of the feel.
- **Breaks are celebrated.** Every enemy has a Toughness bar with weakness icons. Hitting a weakness wears the bar
  down. When it empties, the bar shatters like glass, the enemy reels, the action stops for a beat, and an
  element-specific effect goes off (fire burns, ice freezes in a block, lightning shocks, wind shears and so on). The
  break is a reward you can see.
- **Each element has a strict colour.** Physical is white and steel, fire is red-orange, ice is pale cyan,
  lightning is violet, wind is teal-green, quantum is deep indigo, and imaginary is gold. A glance tells you the
  element.
- **Follow-ups and team moves.** Some characters jump in by themselves after a trigger (an ally is hit, an enemy
  falls below half). Small, quick and fun, they make the party feel like it reacts.
- **Character in every move.** Idle loops, a line of dialogue on each skill, and a victory pose. Ultimates are
  written like a scene from that character's story, not just a big hit.

**Why it feels special**

The real secret is **direction**: where the camera sits, when it cuts, and how long each pose is held. The effects
are dense, but they always frame the character's silhouette. They never bury it.

---

## 2. Zenless Zone Zero (action, 3D, comic / street style)

**What it does**

- **Weight first.** Its producer has said what sets it apart is how heavy each hit feels, how smooth the action is,
  and how good it feels to play. Each character has about 100–140 motion pieces, far more than most mobile games.
- **Hit-stop on everything.** Every solid hit freezes both bodies for a few frames, about 2–6 frames at 60 fps
  (0.03–0.1 s), with more for heavier blows. The freeze is what makes a hit feel like it *struck* something.
- **Comic-book cuts.** When an enemy is staggered, time stops, the screen splits into panels with the next
  fighters' portraits, and you pick who comes in for a Chain Attack. Ultimates frame the character in a panel with
  bold outlines, speed lines and halftone dots. The screen itself becomes part of the effect.
- **2D-style effects on a 3D game.** Slashes are flat, solid crescents with hard edges, drawn like animation
  smears, not glowing particle clouds. Sparks are short, thick strokes. Effects pop in on a single frame and fade
  out over several, so they hit hard and leave slowly.
- **A signature look per fighter.** Each one has an effect "handwriting": one leaves electric blue zig-zags,
  another moves with ice and shark fins, another with flame graffiti. You could name the fighter from the effect
  alone.
- **The reward flash.** A perfect dodge gives a colour flash and a slowdown. A perfect parry (Defensive Assist)
  gives a bright gold "ding", a short freeze and a counter. Skill is rewarded with a moment of style.
- **Smooth hand-offs.** One fighter leaves with a move of their own while the next comes in mid-attack. There are
  no dead frames between characters.

**Why it feels special**

**Contrast in time.** Fast, fast, *freeze*, fast. The holds and the slowdowns make the speed readable, and the flat,
bold effects read in one frame.

---

## 3. Octopath Traveler I & II (turn-based, HD-2D: pixel sprites in a 3D world)

**What it does**

- **Effects that light the world.** The lead artist said the first battle effects felt underwhelming until they
  added a point light to every effect, so a fireball lights the ground and throws the characters' shadows. This one
  change made the effects feel real.
- **Sprites stay simple, effects carry the motion.** Characters have fairly few frames: a step forward, a swing, a
  hold. The sweep, the explosion and the travel are done by effects, light and camera.
- **Boost by holding.** You spend Boost points (glowing orbs by the portrait) to make a move stronger, and the move
  gets visibly bigger with more Boost: more hits, larger effects, longer charge-up.
- **Shield and Break.** Enemies show a number and weakness icons. Each weakness hit ticks the number down and flashes
  the icon. At 0 the shield cracks, the enemy slumps and shakes, and its turn is lost. Like Star Rail, the Break is a
  celebration you can see.
- **Camera motion in a 2D game (II).** The team pushed the camera to rotate nearly 90 degrees during some battle
  effects. It's hard with flat sprites, so they move it carefully and fast while the effect hides the sprite's
  flatness.
- **Screen finish.** Depth of field (blurred near and far), bloom on bright effects, a soft vignette. Ultimates
  (Divine skills, Latent Powers) darken the screen, show a portrait cut-in, then play the effect.

**Why it feels special**

**Light and atmosphere around simple sprites.** The pixel art stays crisp and few-framed, and light, bloom, blur and
camera do the heavy lifting. This is the closest of the four to Fallember's own technology.

---

## 4. Chrono Trigger (turn-based ATB, 16-bit sprites, 1995)

**What it does**

- **Fights on the map.** There's no separate battle screen: enemies are fought where they stand. Moves are shaped by
  where things are. Some hit a line, some a circle around one enemy, some a circle around the caster.
- **Double and Triple Techs.** Two or three characters combine their own moves into one new move, and *the effects
  combine too*: one character's whirlwind picks up the other's fire and becomes a fire tornado, or two fighters
  dash from opposite sides and cut an X. You can see both characters' signatures inside the combined move. The
  game has over 50 of these.
- **Built from simple parts.** A tech's animation is a script: show this sprite, slide it to the target, wait,
  hide it, then play a full-screen overlay layer (a lightning bolt, a big orb of light). A small library of parts
  is put together in many ways. This is the closest thing in the four games to the generator we want.
- **Short and readable.** Most techs finish in 1–3 s. Big spells darken the screen first, then play one strong
  shape (rings of light, a column of fire, falling stars) that fills the screen.
- **Expressive poses.** The character sprites spin, flip, leap and kick with real body movement. The pose before
  the hit (crouch, wind-up, leap) is held so the eye catches it.
- **Palette flashes.** The whole screen or an enemy flashes white or a colour on a big hit. It's cheap and very
  effective.

**Why it feels special**

**Combination and clarity.** Every effect is a simple, bold shape, and the joy is in seeing two characters' shapes
fuse into a third.

---

## 5. Clair Obscur: Expedition 33 (turn-based with timed presses, 3D, painterly)

The closest of the five to Fallember: turns for choosing moves, real-time timing for doing them. Its director put
parrying in after playing Sekiro and asking why a turn-based game couldn't have it. The team's aim was "real-time
hard but juicy, and turn-based simple but with depth".

**What it does**

- **Every skill asks for presses.** A prompt shows on each hit of a skill. Hit it in time and the move does more and
  looks bigger. The same prompt is used by the whole party.
- **Defence is the show.** On an enemy's turn you can dodge (wide window, safe), parry (tight window) or jump (over
  shockwaves). Parry every hit of an attack and the whole party strikes back in one counter scene. Some attacks
  glow a special colour and need a different answer, a Gradient counter.
- **Enemies fake you out.** Enemy wind-ups are animated to trick: a long hold, a stutter, a fake swing, a delayed
  last hit. Learning a foe's rhythm *is* the fight, and its motion is designed around that.
- **Sound tells you when.** The team found parrying "was not easy" until they added audio cues: each enemy hit has a
  sound just before it lands, so your ears time it even when the effects are busy.
- **Each fighter plays their own system.** One builds charge in a mechanical arm and dumps it in one blast. One
  leaves elemental Stains that later spells use up (like our mage's Echoes). One fencer switches stances, each
  stance changing her next moves (close to our duelist). One spends cards set up on earlier turns. One climbs ranks
  of "perfection" by landing hits and dodges and loses rank when hit (like our hero's Heat). One learns enemies' moves
  (like our archer's lore).
- **Gradient attacks.** A shared gauge fills from the whole party's play and pays for a big cinematic attack.
- **Painted effects.** Brush strokes, splashes of paint, petals, flowing cloth, ink that drips and burns away. The
  effects look like they belong in the same painting as the characters. Lighting is high-contrast (the name means
  light and dark), and big moves sink the scene into shadow so the move glows.
- **A cinematic camera.** It follows each fighter in close as they run in, swings round on the big hits, and pulls
  wide for area moves. Enemy turns get dramatic camera angles too.

**Why it feels special**

**The enemy's turn is as fun as yours.** The fights are a back-and-forth duet: you attack with presses, they attack
with tricks, you answer with a parry and a counter. The effects come from one look (paint, light, dark), so even a
small move feels part of the world.

**What it means for us**

- It confirms our design: per-hit presses, blocks and counters are what makes this kind of game special.
- Where we're ahead: each of our fighters has their own press style. Expedition 33 uses the same prompt for everyone.
- Where it's ahead: enemy wind-ups that trick and teach, and a sound before every enemy hit, on every foe. And a
  counter that becomes a party moment.
- Its systems echo ours (Echoes, stances, Heat, lore), so our new moves must stay our own takes, not its.

---

## 6. What all five share

These are the rules a new Fallember move should follow. They sort into timing, look, direction and play.

### Timing
1. **Wind-up, hit, hold.** A clear wind-up pose, then a fast strike, a **hit-stop** freeze of 0.03–0.1 s that grows
   with the hit's weight, then release. The hold is where the eye reads the hit.
2. **Pop in, fade out.** An effect reaches full size in 1–2 frames and leaves over 6–15 frames. Effects that grow in
   slowly feel soft.
3. **Rhythm of hits.** In a multi-hit move, the gaps between hits are uneven on purpose (quick-quick-pause-HEAVY),
   and each number lands with its own hit.
4. **A size ladder.** Basic < skill < ultimate < pair move. Each step up adds length, camera, screen effects and a
   held finish. A basic never looks like an ultimate.

### Look
5. **Each fighter has a handwriting.** A shape language (crescents, zig-zags, petals, shards) and a colour set that
   runs through all their moves, so the effect names the fighter.
6. **Each element has a strict colour** used everywhere: in the hit, the status icon, the number and the light.
7. **Bold shapes that read in one frame.** Solid, flat shapes with hard edges (ZZZ, Chrono Trigger), not soft
   clouds. Our own rule fits here: a fire is one body, not specks.
8. **Effects light the scene.** Every effect with energy casts light on the floor and the bodies (Octopath). We
   already have a light engine.
9. **Effects carry the motion the body can't.** A short body motion plus a big effect arc reads as a big move.

### Direction
10. **Camera language.** Push in on the wind-up, a small shake on impact, pull back to show the area hit. Big moves
    can cut to the fighter's own space (Star Rail).
11. **Screen effects for the biggest moments.** Darken the background, add speed lines, comic panels, a flash or
    split screen, a portrait cut-in. Keep these for ultimates, breaks and pair moves.
12. **Frame the silhouette.** Effects sit behind or around the fighter at the key pose, never covering their body.

### Play
13. **Celebrate the break.** When a gauge is emptied (Toughness, Shield, Daze), the game stops for a beat, plays a
    shatter, and the enemy visibly reels.
14. **Reward skill with style.** A perfect input gets a flash, a slowdown, a sound and a bigger effect, not just a
    bigger number.
15. **Moves combine.** Pair moves show both fighters' handwriting fused into a new shape (Chrono Trigger).
16. **Personality in every move.** A line, a look, a pose: the move shows who they are.
17. **The enemy's turn is a show too.** Wind-ups that stutter, hold and fake teach the player each foe's rhythm,
    and a sound just before each hit makes blocks timeable when the screen is busy (Expedition 33).
18. **One look for all effects.** Every effect, small or big, is made from the same material (paint, ink, light),
    so moves feel part of one world. Ours: pixel shapes with dense strokes and broken outlines, lit by the light engine.

---

## 7. How Fallember already measures up

**We already do these well.** Some come straight from your own feedback, and they match these games:

- Grades on every press, counters on clean blocks, and perfect-input reward moments (14).
- Finishers with charge-up, slow motion and zoom (10, 11); Kindle written in fire per fighter (5).
- Ten pair moves with split screens and both fighters acting in the finale, like Chrono Trigger's Double Techs (15).
- A light engine since v0.56.0 (8). Status icons, not text (6).
- One press style per fighter. That's handwriting in the *input*, which none of these four games really has.
- Sable-level effects for every foe; every enemy move gets its own trails, impacts and sparks.

**Gaps worth closing in the new moves:**

| Gap | Rule | What to add |
|---|---|---|
| ~~Hit-stop not set by weight~~ (checked later: the engine already holds on contact by timing and weight, `FREEZE` and `freezeOf`) | 1 | Keep it. New moves set each blow's `wt` honestly so the hold matches |
| Each fighter's effect handwriting isn't written down | 5 | A one-line shape language + colour set per fighter (draft below) |
| Not every effect lights the scene | 8 | Effects with energy always add a light, sized and coloured to the effect |
| Breaking a guard isn't a big moment yet | 13 | When the Shell Beast's plates go or a Stagger bar fills: a freeze, a shatter shape, and the enemy reels |
| Size ladder between skills and ultimates | 4 | Skills stay on the battle view; ultimates get darkened backgrounds, cut-ins and held finishes |
| Hits within a move are fairly even | 3 | Uneven rhythm, with one heavy hit per move |
| Not every enemy hit has a sound cue just before it lands | 17 | A short tell sound ahead of each enemy hit, on every foe (Full Peal already has one) |
| A clean counter is one fighter's move | 14, 17 | Check whether a full clean block of a whole-party attack should become a party counter scene |

**A first draft of each fighter's handwriting:**

- **Hero (fire):** heavy crescents with a burning edge, ember trails that drift up, one coherent heat-field flame
  (skBlaze style). Colours: cream, amber, deep red.
- **Mage (frost, storm, water, earth, wind, one fire spell):** runes and rings round her grimoire, soft round
  shapes, petals of frost, ribbon trails. Light and cute, never dark. Colours: white, rose, plus each element's colour.
- **Duelist (style):** thin, precise lines, ice-skate arcs on the floor, blink afterimages, violet glints at the
  sword tip, Marks as small diamonds. Colours: white, lilac, violet.
- **Archer (nature, wind):** long straight streaks, leaf and feather bits, an arrowhead flare at release, wind
  spirals. Colours: white, spring green, leaf green.
- **Healer (bell, light):** sound rings off the lantern-bell, warm notes of light, gentle rising motes, a bell-shape
  burst. Colours: white, cream gold, amber.

---

## 8. What this means for the VFX generator (next step)

Chrono Trigger shows the way: **a small library of parts, put together by a script**. The generator should take a
short description and build that script from parts, using:

- **Parts we already have:** `Fx` in `js/fx.js` (ring, streak, slash, sparks, dust, cut, star, mark, wave, feather),
  `skillfx.js`, `partyfx.js`, `magefx.js`, the foe `*-fx.js` files, the light engine, and the sheets and code in
  `sprite-library/vfx/` (hits and slashes, rings and cracks, flames, skill marks, floor warnings, plus whole sets of
  boss effects).
- **What it needs to know about a move:** who uses it (the handwriting), element (the colour), weight (the hit-stop
  and shake), shape (line, circle, all enemies, one target), ladder size (basic, skill, ultimate, pair), hits and
  rhythm, and the input style.
- **What it gives back:** a timed list of effects, lights, hit-stops, shakes and screen effects, which we can preview
  and film with the tools we have (`tools/film.html`, `tools/mkstrip.py`). Then we keep, tweak or reroll it.
- **Fresh, not repeated:** each time it varies shape, count, angle and rhythm within the fighter's handwriting, and
  it can reuse a part when the move calls for it.

---

## Sources

- [Where does Zenless Zone Zero's unique feel come from? (Ridu Creator Notes)](https://dotgg.gg/zenless-zone-zero/?p=1540)
- [HoYoLab post on ZZZ animation (motion modules per Agent)](https://www.hoyolab.com/article/27972591)
- [How ZZZ combat differs from Honkai Impact 3rd (Siliconera)](https://www.siliconera.com/how-zenless-zone-zero-combat-differs-from-honkai-impact-3rd/)
- [Can you skip ultimate animations in Honkai Star Rail? (GINX)](https://www.ginx.tv/en/skip-ultimate-animation)
- [Honkai Star Rail is the coolest thing to happen to turn-based JRPGs since Persona 5 (GamesRadar)](https://gamesradar.com/honkai-star-rail-is-the-coolest-thing-to-happen-to-turn-based-jrpgs-since-persona-5)
- [Octopath Traveler's HD-2D art style (Unreal Engine spotlight)](https://www.unrealengine.com/en-US/spotlights/octopath-traveler-s-hd-2d-art-style-and-story-make-for-a-jrpg-dream-come-true)
- [Octopath Traveler II builds a bigger, bolder world (Unreal Engine interview)](https://www.unrealengine.com/developer-interviews/octopath-traveler-ii-builds-a-bigger-bolder-world-in-its-stunning-hd-2d-style)
- [Chrono Trigger tech modification (Chrono Compendium)](https://blackbird.chronocompendium.com/Term/Modifying_Techs.html)
- [Chrono Trigger gameplay (StrategyWiki)](https://strategywiki.org/wiki/Chrono_Trigger/Gameplay)
- [Expedition 33's director put parrying in after playing Sekiro (GamesRadar)](https://gamesradar.com/games/rpg/clair-obscur-expedition-33-creative-director-put-parrying-in-his-turn-based-rpg-after-playing-sekiro-and-thinking-why-cant-i-parry-in-my-game)
- [Parrying was not easy: Expedition 33 devs turned to sound (GamesRadar)](https://www.gamesradar.com/games/rpg/parrying-was-not-easy-clair-obscur-expedition-33-devs-had-to-turn-to-sound-to-fix-an-integral-part-of-the-jrpgs-combat/)
- [Audio cues for parry timing in Expedition 33 (GameDev.net)](https://gamedev.net/news/audio-cues-for-parry-timing-in-expedition-33-r5168/)
- [Expedition 33 devs on combat: hard but juicy (MobileSyrup)](https://mobilesyrup.com/2025/11/27/clair-obscur-expedition-33-devs-combat-hard-juicy/)
- [Inside the development of Expedition 33 (Unreal Engine)](https://www.unrealengine.com/en-US/developer-interviews/inside-the-development-journey-of-clair-obscur-expedition-33)
