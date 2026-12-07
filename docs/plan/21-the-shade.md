# Plan 21: Sable, an optional boss

The user, 2026-12-07: "design an optional boss battle with a humanoid dual swords darkness enemy who can be fought
via an event if they choose to fight her. It should be epic and the hardest fight we've seen so far."

## Decided 2026-12-07

- **Look A, the Ashen Twin.**
- **Act 3:** she has a chance to turn up as one of its road events.
- **Losing to her ends the event, not the run.** The party walks on with the damage she did (each fighter left at what
  they had when the fight ended, at least 1 HP), since they chose to fight.
- **Name: Sable** (the user let me pick). In talk: SABLE, once she's said it; THE SWORDSWOMAN before.

## What we've learned, and how it applies

| Lesson | For the Shade |
|---|---|
| Every move is its own take, with a signature element and flair (the rival) | Two blades, light and dark, and every move uses them differently. Nothing is borrowed from the rival's kit |
| No reused mechanics (volleys are the Duskwing's, plates are the Shell Beast's, Marks are the duelist's) | Her three mechanics below are new |
| Bosses' moves are set pieces | Each phase ends in a set piece, and her ultimate is the biggest one in the game so far |
| Whole-body contact, no pose flashes | Every cut is a step, a spin or a dive that carries her body into the swing |
| Effects sell moves | Black fire trailing off one blade, a clean white edge on the other, cuts left hanging in the air |
| Statuses are icons, with plain words | Gloom (below) is an icon with a hover line |
| An elite or boss must threaten at about 40% timing and stay beatable | Hardest fight yet: at 80% timing about half of all tries are wins; at 60% it's a real long shot |
| Every boss has its own theme | Her theme is First Light played slow and low, in a minor key |
| Plain words for players | All her text is short and direct |

## The three looks (first drafts, docs/look/foes/shade-looks.png)

Top row: her stance. Bottom row: blades crossed. None use violet, because that's the duelist's colour.

- **A · The Ashen Twin:** ash-white hair, a long black coat with white seams, black blades edged in white. Black fire
  would trail off them.
- **B · The Wound-Touched:** an old ember-bearer gone dark. Black plate cracked with the sky wound's red, and curved
  glass blades with a red core. Ties her into the story (the wound, the bearers).
- **C · The Eclipse:** hooded, with a black mask and one thin gold slit for eyes, and a ragged cloak. Her blades have a
  gold rim, like an eclipse.

## How she's met

A road event in act 3, where the whole party of five is there. Written in the event style. A figure stands at a
crossroads with two swords planted in the road, and she waits. She doesn't attack unless they choose to fight.

- **Confront her:** the fight.
- **Go around:** nothing lost, and she's still there the next time that event comes up in a run.

She only appears once a run, and only after act 3's first fight (so the party has a feel for five fighters first).

## Her three mechanics (all new)

1. **Read the blade.** Each of her cuts comes from one of two blades. A cut from the **white-edged** blade is guarded
   (the usual timed press). A cut from the **black** blade can't be guarded, only dodged (up or down, the dodge from
   v0.56.0). She swaps hands, so you have to watch which blade is coming, not just when.
2. **Her shadow.** From phase 2 her shadow peels off the floor and stands behind her. It copies each of her cuts a
   beat later, on the same fighter. So every strike has two timings: her, and the echo.
3. **Moonless.** In phase 3 she puts the light out. The stage goes dark (the light engine from v0.56.0). All you see is
   the glint on her edges and the sparks where blades meet. Every cut still has its sound, so you can time it by ear.

**Gloom** (status, icon plus hover): "Focus doesn't come back on its own." Some black-blade cuts inflict it. The healer's
cleanse removes it.

## Her moves

| Phase | Move | What it does |
|---|---|---|
| 1 (100-60%) | **Twin Fang** | Steps in, two crossing cuts, one from each blade. The order changes every time |
| 1 | **Ebb and Flow** | A spinning walk across the whole party, blades out like a top. Each fighter gets one cut, white or black |
| 1 | **Still Water** | Stands in a counter stance with both blades low. Physical attacks into it get parried and answered. Spells land |
| 1 to 2 | **Set piece: the Split** | She leaps, cuts straight down, and the floor splits in a black line. Her shadow climbs out of the crack |
| 2 (60-30%) | **Echo Dance** | A long combo with her shadow a beat behind. Five cuts and five echoes |
| 2 | **Night Pin** | Throws the black blade. It sticks in the floor behind a fighter, and that fighter is pinned (can't swap) until she pulls it back with a cut through them |
| 2 | **Two Moons** | She and her shadow cross the stage from opposite sides at once, cutting everyone in an X |
| 2 to 3 | **Set piece: Moonless** | Both blades raised, then crossed. Every light on the stage goes out, one by one |
| 3 (30-0%) | **Blind Cuts** | In the dark, glints only. Cuts come from where you can't see her |
| 3 | **Eclipse** (ultimate, at 15%) | The screen goes black. A long blink-flurry across the whole party, one press for each cut. The final cut is one white line across the whole screen. The biggest set piece in the game so far |

## How hard

- HP and damage set so that, with a full party and the auto-battle tester, 80% timing wins about half its tries and
  60% timing rarely does.
- **A loss ends the event, not the run** (see Decided). The event still makes it plain she's stronger than anything so far.
- **The reward has to be worth it:** a legendary boon pick, a lot of gold, and her blade as a weapon look (for the
  duelist).

### Picked and built (2026-12-07)

- **Built for level 9** (the user picked it; act 3's usual level is 7). HP 18,000, STR 90 in her kit (x2.5 and x2.9
  in a party fight, like every foe). Auto-battle bot, whole party: at level 9, 80% timing wins 31/60, 70% wins 6/40,
  60% wins 0/40. At level 7, 80% wins 15/40. Her biggest blows are shares of max HP and thrown-back spells, so timing
  matters more than level.
- **The reward** (the user picked three of four): her own boons (a pick of three only she gives), a Heartstone for
  sure, and her blade. No extra gold beyond an elite's.
  - **Hour Lock** (time): in every fight, enemies take their first turn later.
  - **Heavy Fall** (gravity): blocks and counters fill an enemy's stagger bar 60% faster.
  - **Void Mantle** (the void): everyone starts each fight with a shield worth 20% of their max HP.
  - **Seamcutter**, a legendary relic rapier for the duelist: a pale ash slab with a dark spine, black cracks and a
    square end (STR 28, SPD 3, CRIT 6; a dodge in time gives 1 Focus and a turn of Haste). The second time she's
    beaten it's a second Heartstone instead.
- **The event:** THE CROSSROADS, js/roadevents.js. Act 3, the whole party of five, half of all runs (her own dice).
  "Confront her" or "Go around" (since v0.65.0 a scene, js/crossroads.js: they hide behind an ore cart and watch her practise, the archer knows her, she turns round, and the choice comes up over the scene). A loss plays her lines and leaves everyone on at least a quarter of their health.
- **The auto-battle AI** knows her orbs: a spell at her is worth only what gets through, less what comes back.

## Build order (after you approve the look)

1. Animate her: stance, steps, hurt, each move filmed frame by frame (tools/mkstrip.py, docs/look/foes).
2. The three mechanics in the engine (the blade read, the shadow echo, the dark stage).
3. Moves one phase at a time, with GIFs.
4. The event (written in the style, her own lines), the reward, and Gloom.
5. Her theme (First Light, slow and low).
6. The auto-battle AI learns her, then a balance pass with the tester to hit the targets.

## Questions (answered above)

1. Which look: A, B or C (or a mix)?
2. Is act 3 the right place for her?
3. Is a loss ending the run right for an optional boss? Or should losing to her just end the event?
4. Her name.

## Status

**Step 1 (2026-12-07): her body, built.** js/foes/sable.js (body, poses, hair and coat cloth, idle) and
js/foes/sable-moves.js (kit `sable`, test fights `sable` and `sableAct`). Her first move, Twin Fang, is in both orders
(saFang, saFang2), so she can be seen moving. All its cuts are guarded the usual way until step 2. She isn't in any run
yet, and her HP and stats are placeholders.
- Looks: docs/look/foes/sable-idle.gif, sable-saFang.gif, sable-saFang2.gif.
- **Idle redone 2026-12-07** (the user: "a bit more sinister"). Head low, near point lower. A 16 s loop: the stare
  (her head sinks and her one eye glares, a streak of white light off it), the scrape (the near point drawn slowly
  along the ground, throwing white sparks and leaving a scratch), the blades laid together with a glint, and a laugh
  with no sound (shoulders shake, head down). When the player aims at her, her head goes low and the eye glares. This
  replaces the blade twirl and the hair brush.
- Her swing trail is a shadow with a white edge, not a sheet of light.
- Next: step 2, the three mechanics.

## Her moves, built 2026-12-07

The user: "all the original moves for sable, like really cool flashy moves that are still counterable". Every hit is
guarded the usual way, so blocking a whole string perfectly still ends in a counter. Against the moves that hit the
whole party, the party counters together. (So the blade-reading rule, where black-blade cuts can only be dodged, is on
hold. It would stop those moves from being countered.) Data in js/foes/sable-moves.js; looks, places and effects in
js/foes/sable-fx.js. GIFs in docs/look/foes/sable-*.gif.

Then the user: "different from rival tho, i want like time control/gravity/void based moves". So no dash-ins, no blink
flurries and no flying sword crescents (that's the rival's way). Ebb and Flow, Night Pin and Eclipse were dropped. She
skips through time, stops it, runs it back, turns gravity over, puts weight on it, and opens a hole in the world.

| Move | What it does | Hits |
|---|---|---|
| Twin Fang | A **skip**: she's at home, then she's at them, with nothing in between (the air tears in black and white bands where she was and where she is, and a small clock flashes). Two crossing cuts, in either order. Then she skips home | 2 |
| **Rift Fang** | At home she cuts the air. Each cut opens a rift by the target and her blade comes out of it: from above, from behind low, then both blades into one big rift overhead | 3 |
| **Undertow** | An open hand with a black lens in it. The target is dragged across the floor onto her blade, then a palm throws them home | 2 |
| **Void Spear** | Her orbs melt into a spear, thrown through the target. It bursts back into orbs that rake back through them | 1 heavy + 3 quick |
| **Stopped Second** | A click of her blades and time stops. The world goes grey and a great clock face hangs over the field, its hand stopped. She walks over through the stillness, cuts three times, and each cut stays hanging in the air as a white line. She turns her back and flicks her blades clean. Time starts again, and the three cuts land one after another | 3 |
| **Second Hand** | A skip in and a cut. Then time runs backwards like a tape (grey, lines rolling up the screen, a rewind mark): her blade goes back up the way it came, and the target goes back to just before the cut. The same cut comes again, and two quick ones after | 4 |
| **Inversion** | She points her blade up and the target falls upward, with stones and streaks rising round them. Her blade comes up at them out of a rift in the floor. Then her blade comes down, and so does gravity: they're slammed into the ground (cracks, a ring, the stones thrown down) | 2 |
| **Crushing Weight** | Both blades raised as if she held the sky up. The stones round every fighter rise and weight pours down on each of them in a column. Then she drives her blades down and it slams onto each of them in turn | 1 per fighter |
| **World's Seam** (ultimate, once, at 15%; picked 2026-12-07) | An iaido draw in slow motion: the light goes, she rises off the ground and half turns, blade drawn back low; the fight clock slows and the camera comes in close; a glint runs up the blade and her eye catches the light. One cut too fast to see (a negative flash, the clock held on it), a white line left hanging across the world; she slides the blade home slowly, and on the click the world comes apart, top up and bottom down, the party hanging in her void, the camera pulling out. She draws a giant void sword out of the seam (a broad ash-pale slab with black cracks, chipped along the back, its end squared with a notch; after Simon's in Clair Obscur, our own) and runs an 8-swing combo at ONE fighter, about 0.7 s apart: chop, rising cut, backhand, under-sweep, thrust, chop, rising cut, then dropped point first out of the sky, a beam of light marking the spot. Blocks work as always; each swing not blocked or dodged takes 75% of max HP. Then a white thread loops through each fighter, one stitch each; on the last she pulls it tight and the halves slam shut | 8 swings at one + 1 stitch per fighter |
| ~~Event Horizon~~ (retired, still in the code) | The black hole ult; World's Seam took its place | |
| **Hour Lock** (the user's design) | Sable picks a fighter, sticks a hand up and snaps. A black circle opens under them, and half a second later a pillar of time shoots up round them. **Block or dodge it in time** and it shatters, and they guard the rest as usual. **Miss it** and they're held in the pillar (a pale glass column with clock marks), and every hit after lands in full. Then the combo: Sable comes at them and dashes across, cutting in the pass. Four orbs stay in front of them and come through one by one. Then the circle erupts in a black column | 1 + 5 + the eruption |
| **Twelve O'Clock** | A great clock face appears round the target, one of her blades at every hour. The hand sweeps round, and each odd hour's blade fires into them as the hand passes, faster and faster. At twelve, the six blades left all fire at once, and a bell tolls | 6 + 1 |
| **Orbit** | Her open hand, and the target falls into orbit round her: swung up over her head and round. She cuts them each time they come past her front, faster each lap. Then a palm throws them home | 3 + 1 |
| **Gravity Well** | Her orbs pressed into one black sphere and thrown into the middle of the party. It drags them all in and crushes each of them, then blows apart and hurls them back. A crush every 0.65 s, then a blast every 0.55 s. Each hit is shown 0.9 s ahead: a clock arc fills round that fighter (full on the hit), a ring closes on them, a cord runs from the well, and a tick sounds | 1 + 1 per fighter |
| **Delayed Hour** | A skip in and a tap of her blade, and a small clock with III on it hangs over the target's head. She's home again. It counts down, a black clock hand stabbing down at each number. At nothing, the hour strikes (a great bell), the clock grows round them, and its two hands close on them like shears | 1 + 3 + 1 |
| **Pendulum** | A rift tears across the sky. A giant blade on a chain swings in from off the screen, through one fighter's chest, and off the other side; then it swings back through the next fighter. Each swing passes at its own fighter's depth and misses the rest; a ring closes on whoever is next | 4 swings, 1 hit each, 1 s apart |
| Void Return | A spell she swallowed, thrown back (above) | as the spell |

**Her AI by phase:** above 60% she uses Twin Fang, Rift Fang, Undertow and Inversion. From 60% she adds Stopped Second,
Second Hand, Void Spear and Crushing Weight, and now and then Hour Lock. Twelve O'Clock and Orbit can come at any time; Gravity Well, Delayed Hour and Pendulum from 60%. World's Seam comes once, at 15%. A swallowed spell always goes back first.
She never uses the same move twice in a row.

She has her own sounds for these (js/foes/sable-fx.js): a clock's tick, a bell bent down to nothing when time stops and
back up when it starts, a tape whine for the run-back, two clicks for a skip, a deep press for weight, and the hole's roar.

**Built 2026-12-07 (after she went into the game):**
- **Gloom** (status, icon plus hover): "Focus doesn't come back on its own": no Focus from clean presses or Brace.
  Laid by her heaviest void blows (Void Spear's spear, Stopped Second's last cut, Delayed Hour's strike), unless
  they're guarded in time. The healer's cleanse takes it off.
- **Her world: The Other Side** (set piece, once, her first turn at 60% or below). She goes still, head bowed; one
  hand comes up slowly and closes (the camera close on her); the colour drains out of the world from her outward,
  in a widening circle; the stage lifts away in bands like ash, the bottom first; her void stays, with a faint floor,
  for the rest of the fight, and fades back to the stage when she falls. Only the party keeps its colour. As the floor
  goes, its weight presses on each fighter once (guarded as usual). No cracks or rubble. docs/look/foes/sable-saWorld.gif.
- **Her theme** (step 5): boss-sable, "The Slow Hour", and boss-sable-2, "The Other Side", from her world opening
  (docs/plan/09-music.md).
- Balance after these: level 9, 80% timing still wins about half (29/60).
- **Left out, on purpose:** her shadow (Echo Dance, Two Moons) and Still Water. The shadow's echo is what Second
  Hand already does with time, and Two Moons is a dash across the stage (the user: no dash-ins). Still Water's "spells
  land" fights her orbs, which swallow spells, so the party would have nothing to do into it.

Older note, before that:
Not built yet (step 2 and the set pieces): her shadow and the moves that use it (Echo Dance, Two Moons), Still Water
(the counter stance), the Split, her world (the stage peeling into the void), Gloom, and balance. The plan's older list
above (Ebb and Flow, Night Pin, Two Moons, Eclipse) is replaced by this table.

## Her void (decided 2026-12-07, with the user)

The user: "a black and white aura similar to that of vorn from gravecaller", then "void magic like ootsuki" (the Naruto
clan). An original take on that, picked by the user:

- **The negative flame** (built, first draft): black tongues of flame with white edges rise off her shoulders and both
  blades. About once a second a white slash shears through them, and the cut-off tops slide away and fall as white ash
  (Vorn's "cut" aura, made black and white). docs/look/foes/sable-void.gif.
- **Void orbs** (built, look only): six black orbs with white rims in a slow ring behind her back. In the fight they
  **swallow spells and throw them back** at the party on her next turn (the user's pick over "orbs only" or "always
  on"). The orbs can also melt into a shield, a third blade or a thrown spear.
- **Rift cuts:** she cuts the air open and her blade comes out of another rift beside or behind a fighter.
- **Her world:** at a phase change the stage peels away into her void, a black and white world where only the party
  keeps its colour. This takes the place of the dark stage.
- **Push and pull:** an open hand bends space. She drags a fighter onto her blade or shoves the party back, and that
  fighter can't be swapped while she holds them.
- The user: "all and more with amazing player character level or higher visual effects".

**The throw-back (built 2026-12-07):** a spell that reaches her does 15% of its damage (`sableSwallow` in the engine's
damage step). On her next turn, Void Return replays that spell's own effects, mirrored and in black and white
(`SA_BW_FILTER`). They start at her height and land on the caster. Each hit comes when that hit landed on her, can be
guarded, and does about 85% of what it would have done to her. Effects: an orb flies round to her hand (saOrbFly), a
gulp ripple when a spell is swallowed (saGulp), and a white and black flare where each hit lands (saFlare).
docs/look/foes/sable-return.gif (Frost Lance). Checked with Storm Lattice too.

Built so far: js/foes/sable.js (SA_VOID, saVoidDraw; view.js gained an `art.drawBack` hook so the orbs and the back
flames draw just behind her).
