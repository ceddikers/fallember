# 33. Twenty new moves, and the VFX generator

Asked 2026-12-09: "take this study and design a plan for 3 new moves for each character that is unique, can or cannot
apply buffs or debuffs. and then after that, i want 1 more ultimate designed. so 20 new moves. 15 new skills and 5
ultimates. use that vfx generator youre gonna build first".

Built from the study in `docs/plan/done/32-move-study.md`. Status: **the generator is built; the moves are designed and their
effects drafted with it. Nothing is in the game yet.** Verdicts wanted are at the end.

---

## Part 1. The VFX generator (built)

**What it does.** You describe a move in a few lines: who, element, and what happens when (gather, strike, shot, burst,
floor, status, heal, dash, screen, break) and how heavy. The generator turns that into a timed script of effects,
lights, shakes, flashes and hit-stops. It draws them in that fighter's handwriting and that element's colours. Every
take is different; **New take** rolls another. A beat can also name any existing effect in the game to reuse it as is.

| File | What it is |
|---|---|
| `js/vfxgen.js` | The generator: 21 effect parts (crescent cuts, needles, impact stars, bits, rings, cracks, light shafts, lightning, spirals, rune circles, gathering wisps, blooms, beams, shots, speed lines, the darkened stage, the break shatter, skate grooves, auras, dash bands, lanterns, a glass dome), the palettes, each fighter's handwriting, the composer and the player |
| `js/vfxgen-refs.js` | The reference catalogue, made by `node tools/vfxrefs.js`: **1,189 references**. 545 effects already in the game, the 24 sprite-library sheets, 106 sprite-library effect recipes, and 514 pictures in `docs/look`, each tagged with the parts, element and fighter it matches. Every recipe lists the references it draws on, with file and line |
| `js/vfxgen-moves.js` | The 20 moves below, as generator input |
| `tools/vfxgen.html` | The page: pick a move, watch it on the real lit stage, roll new takes, slow it down, edit the move's lines and press Apply. It also films (`mkgif.py ... page=vfxgen`) |
| `tools/vfxfilm.sh` | Films every move (or the ones named) into `docs/look/moves33/`: a GIF and a contact sheet each |

**How the study is built in:**
- **Size ladder (rule 4).** An ultimate is drawn 1.35× bigger and gets the dark stage.
- **Handwriting (rule 5).**
  - Hero: heavy crescents and embers.
  - Mage: runes, rings and soft blooms.
  - Duelist: thin needles, hanging cuts and skate grooves.
  - Archer: streaks, leaves and feathers.
  - Healer: sound rings, notes and lanterns.
- **Element colours (rule 6).** Taken from the game's own palettes.
- **Pixel rules (rule 7).** Whole pixels, quarter-step fades and hashed noise, so nothing pops in at random.
- **Lights (rule 8).** Every impact and burst lights the stage. When a move hits several enemies, each light is dimmer,
  so the screen never whites out.
- **Hit-stops by weight (rule 1).** 0.03 to 0.10 s. The game already holds on contact by weight (`freezeOf` in the
  engine), so these numbers are for the preview and for the `wt` a new move's blows should carry.
- **Breaks (rule 13).** A `break` beat holds the fight for 0.14 s, shatters, flashes and shakes.

**Using it:**
- Open `http://localhost:8773/tools/vfxgen.html?move=hero.backdraft` from any server on the game folder.
- Film everything with `HYU_ORIGIN=http://localhost:8773 sh tools/vfxfilm.sh`.

**The animation generator (built 2026-12-09, `js/animgen.js`), fed by the VFX generator.** You write a move once as
beats. Some beats also say what the body does (`body: 'coil' | 'draw' | 'cut' | 'smear' | 'plant' | 'tear' | 'raise' |
'dash' | 'stand'`, or `'=pose'` to reuse a pose he already has), and some are presses (`press: { wt, str, inflict, ... }`).
From that it makes the whole move for the game:
- **Poses.** Made from the fighter's own swings, picked to fit each cut's arc and varied a little by the seed.
- **Timing.** The wind-up is longer for heavier blows, the follow-through is held longer, and it adds the walk in and
  the way home.
- **Move data.** The blows, presses and statuses.
- **Effects.** The VFX generator's recipe, cut up by beat. Each beat plays as its blow really lands, and only if the
  press landed; a miss puts out a grey puff instead.

The hero's four moves are built this way, in `js/plus/hero2.js` (one description each). Their films are in
`docs/look/hero33/`.

---

## Part 2. The twenty moves

Every move uses its fighter's one press style, unchanged (memory: one press style per fighter). Statuses come from the
v0.31.0 library, and each is new *for that fighter*:

| Fighter | New for them |
|---|---|
| Hero | Stun, Protect (he had Burn and Weak) |
| Mage | Vulnerable, Sleep, Blind (she had Frozen and Burn) |
| Duelist | Blind, a party boost (he had Vulnerable) |
| Archer | Poison, a follow-up, Vulnerable on every enemy (Gore Shot lays Vulnerable on one) |
| Healer | Shell, Confused, Focus for an ally, Revive (she had Regen, Protect, Blind, Sleep) |

I checked each one against every move each fighter has (their kit, plan 17's moves, the archer's lore). Each does a job
no other move of theirs does. Costs follow v0.80.0: the same cost gives about the same damage over time.

### Hero: a press per slash, fire

**1. Backdraft** (2 Focus, one enemy, **Stun**)
- **The take.** He holds his blade low and the fire round him is pulled *into* the steel, a backdraft taking a breath.
  Then he lets it out.
- **Press 1:** a level cut that opens the enemy up.
- **Press 2:** the backhand that blows the stored fire out through it in one burst.
- **What it does.** A clean second press Stuns the target (it loses its next turn). His only move that takes a turn
  away outright.
- **Effects.**
  - Wisps of heat are drawn off the enemy and into his blade.
  - A heavy crescent, then a flat smear on the backhand.
  - A burst with a ring, scorch cracks on the floor, and stars over its head.
- **Card.** Hint: "He pulls the fire into his blade, then blasts it out through the targeted enemy. Press as each cut
  lands." Note: "A clean blast stuns the target: it loses its next turn."

**2. Wildfire Relay** (3 Focus, one enemy, then every enemy, **Burn**)
- **The take.** Three cuts brand one enemy. The fire won't stay put: it leaps off it to every other enemy and lands
  burning.
- **Presses:** one per cut, three in an uneven rhythm (quick, quick, a beat, the brand).
- **What it does.** The target takes the cuts. Then every enemy, the target too, is set on fire.
- **Effects.** Crescents, then the brand as a smear. A scorched floor, burning orbs that arc from the target to each of
  the others, and fire where each one lands.

**3. Hearthguard** (3 Focus, the whole party, **Protect**)
- **The take.** He drives the sword into the floor and a ring of fire rises round each of the party. It's his first
  move for the others.
- **Press 1:** as the sword goes in.
- **Press 2:** as the fire flares round everyone.
- **What it does.** Protect on the whole party for 2 turns (3 if both presses are clean).
- **Effects.** Heat gathers in him, the floor cracks under the plant, then an upright ring and tongues of fire rise
  round each ally. A hex shell sits on them while Protect lasts.

**Ultimate: Furnace Heart** (every enemy, **Burn**)
- **The take.** He turns the field into his forge.
- **Charge keys** as heat gathers and the stage goes dark.
- **The sword is driven in** and the floor splits out under every enemy.
- **Cut keys:** he races between the enemies, three cuts each.
- **Last key:** the cracks erupt as columns of fire.
- **Why it's a step up.** His first ultimates hit one enemy. This is his first that hits the whole field.
- **Effects.** The dark stage, heat drawn in, cracks running to every enemy, dash bands between them, crescents, then
  fire columns from the cracks. A short flash.

### Mage: keys first, then the spell plays itself (Echoes)

**1. Stone Waltz** (2 Focus, one enemy, **Vulnerable**)
- **The take.** A stone rises round her book for each key. They waltz round her, then fly one after another, the last
  and biggest a beat late. Her first earth attack.
- **Keys:** four. Each one raises a stone; a missed key's stone is never made.
- **What it does.**
  - Leaves an earth Echo.
  - Uses a wind Echo: the stones fly so hard the target is left Vulnerable for 2 turns.
- **Effects.**
  - A rune circle round her as the stones rise.
  - Chips arcing over.
  - The big stone as an orb, then a crack where it lands.

**2. Dream Bubble** (2 Focus, one enemy, **Sleep**)
- **The take.** She blows bubbles off the page. They drift over and join round the enemy into one big bubble, it falls
  asleep inside, and the bubble pops when it wakes.
- **Keys:** three, one bubble each.
- **What it does.**
  - Sleep for 2 turns.
  - Leaves a water Echo.
  - Uses a frost Echo: the bubble freezes, and it's Frozen instead (bosses can't be put to sleep, but can be Frozen).
- **Effects.** Bubbles on gentle arcs, a big upright ring for the bubble, z's above it, then a small ring as it pops.

**3. Ribbon Gale** (3 Focus, every enemy, **Blind**)
- **The take.** Ribbons of wind wind up round each enemy and yank, throwing grit in their eyes.
- **Keys:** four.
- **What it does.**
  - Hits every enemy.
  - Blind for 2 turns.
  - Leaves a wind Echo.
  - Uses an earth Echo: Blind lasts 3 turns.
- **Effects.** A three-strand spiral round each enemy, leaves and grit thrown off, then drips over their eyes.

**Ultimate: Snow Globe** (every enemy, **Frozen**)
- **The take.** Cute and grand at once.
- **Five keys:** she draws a glass dome down over the whole enemy side.
- **Inside:** a snowstorm whirls and lightning jumps between them.
- **Then:** she taps the glass, it cracks from the top and bursts.
- **What it does.**
  - Hits every enemy.
  - Frozen for 2 turns if every key is clean.
  - Uses any Echoes she has for more damage, like Spiral Weave.
- **Why it's a step up.** Spiral Weave stays on one enemy. This is the screen-filling storm saved from 2026-12-04
  ("bigger ultimates can come as the characters grow").
- **Effects.** The dark stage with a violet floor glow, the glass dome (a new part), snow inside, lightning, the break
  shatter, then crystal blooms on each of them.

### Duelist: SWEEP builds Marks, KEYS spend them

**1. Reflet** (2 Focus, one enemy plus the others, **Mark builder**)
- **The take.** He glides in, and his reflection on the ice copies every cut on the enemies beside the target.
- **Sweeps:** two.
- **What it does.**
  - Each clean sweep marks the target.
  - His reflection also leaves one plain Mark on every other enemy.
  - It's his first way to build Marks on several enemies without Crescent Veil's cost.
- **Effects.**
  - A skate groove as he glides in.
  - Needles on the target, then fainter ice-blue copies on the others.
  - A thin crescent for the second cut.

**2. Salchow** (2 Focus, one enemy, **Mark builder, Blind**)
- **The take.**
  - He glides in, cuts, spins, cuts.
  - He jumps the enemy (a salchow) and cuts straight down from the top of the jump.
  - He lands behind it and glides out.
- **Sweeps:** three.
- **What it does.**
  - Each clean sweep leaves a Mark.
  - A PERFECT last sweep also leaves the target Blind for 2 turns.
- **Effects.**
  - Skate grooves in and out.
  - Two thin crescents.
  - A needle down from above with a star and speed lines.
  - The Blind drip.

**3. Ovation** (2 Focus, one enemy, **spends Marks, the party hits harder**)
- **The take.**
  - A blink flurry: each key a cut that hangs in the air.
  - On his flick the Marks burst into gold.
  - He bows to the room.
  - His first spender that helps the others.
- **Keys:** a string, longer with more Marks.
- **What it does.**
  - Uses up all Marks.
  - The whole party hits harder for 2 attacks (3 with any golden Marks).
  - Some damage, but less than Coup.
- **Effects.** Hanging cuts (a new part: they hold as hairlines, then flare and close), a gold shatter, gold speed lines
  on his bow, and gold motes on the party.

**Ultimate: Final Bow** (every enemy, **spends every enemy's Marks**)
- **The take.**
  - The stage goes dark and turns to ice.
  - He blinks round every enemy, and each cut hangs in the air round all of them.
  - His back to them, he flicks the sword and every hanging cut bursts at once.
- **What it does.** Hits every enemy and uses up all Marks on each, harder for each one.
- **Why it's a step up.** Last Curtain spends one enemy's Marks. With Reflet's spread Marks, this is the payoff.
- **Effects.**
  - Cold blue skate grooves under every enemy.
  - Dash bands, and four hanging cuts on each.
  - The break and a burst on all of them together.

### Archer: hold, let go on the notch (Steady)

**1. Briar Shot** (2 Focus, one enemy, **Poison**)
- **The take.** The arrow carries a seed. It sprouts on impact, a briar winds up round the enemy and flowers.
- **Hold:** one draw. A clean release plants the seed.
- **What it does.** Poison for 3 turns. Her first damage over time.
- **Effects.**
  - Thorn-coloured arrow streak.
  - A vine spiral with thorny knots growing up the enemy.
  - A small petal bloom, then the poison drip.

**2. Lingering Arrow** (2 Focus, one enemy, **a follow-up that fires itself**)
- **The take.** Star Rail's follow-ups, her way. She looses two arrows at once: one hits now, the other climbs and
  hangs in the air over the enemy, pointing down, in a little whirl of wind. The next time that enemy acts, the hanging
  arrow drops on it by itself, before its move.
- **Hold:** one draw, a tight notch. A PERFECT release makes the waiting arrow a sure crit.
- **What it does.**
  - Two hits, the second on the enemy's own turn.
  - Builds Steady on the release as usual.
  - Her first move that acts outside her turn.
- **Effects.**
  - The first arrow lands.
  - The second arcs high and holds as a hairline arrow, with wind circling the enemy.
  - Then it drops in a fast streak with an impact.

**3. Flare Arrow** (2 Focus, every enemy, **Vulnerable**)
- **The take.** She shoots straight up. The arrow bursts into a flare that hangs over the enemy line and lights them
  for everyone. This uses the Octopath rule (an effect that lights the scene) as the move itself.
- **Hold:** one draw.
- **What it does.**
  - No damage.
  - Every enemy is Vulnerable for 2 turns.
  - With Study learned, a clean flare also studies every enemy at once.
- **Effects.** A lantern-gold shot up, a flare with falling sparks, and one big light over the whole enemy side.

**Ultimate: Wildwood** (every enemy, **Poison**)
- **The take.**
  - Charge keys as she draws.
  - Arrows planted round each enemy, and a thicket of vines grows up and closes on them.
  - Her last arrow goes into the heart of it and the whole wood bursts into flower.
- **What it does.**
  - Hits every enemy.
  - Poison on all.
  - Falling Star stays her single-target ultimate.
- **Effects.**
  - The dark stage, arrows thudding into the floor.
  - Three-strand vine spirals with thorns.
  - The last shot, a petal bloom on each enemy, and a short flash.

### Healer: the bell calls, you answer in rhythm (Resonance)

**1. Clear Note** (2 Resonance, one ally, **cures, then Shell**)
- **The take.** One pure note sent to an ally. It rings through them and the harm lifts off as dark flecks.
- **Song:** three notes.
- **What it does.**
  - Removes every bad status from one ally.
  - Shell (less magic damage) for 2 turns.
  - Her only full cure (Mending Light only clears Slow).
- **Effects.** Closing sound rings, a note flying to the ally, a heal ring, dark flecks floating up off them, and the
  Shell hex.

**2. Off-Key** (2 Focus, one enemy, **Confused**)
- **The take.** She hits a sour note on purpose. It warps round the enemy's head and it forgets which side it's on.
  Her first move against a single enemy that isn't damage.
- **Song:** three notes, the last one bent.
- **What it does.** Confused for 2 turns (3 if every answer is clean).
- **Effects.** A violet note, a wobbling ring round its head, and the Confused stars.

**3. Rally Song** (2 Resonance, one ally, **Focus and ultimate charge**)
- **The take.** A quick, bright song aimed at one of the party. A lantern lifts beside them, a column of warm light
  runs through them, and embers like the ones under their health rise off them.
- **Song:** four quick notes.
- **What it does.**
  - That ally gets 2 Focus back (3 if every answer is clean).
  - Their ultimate gauge fills by a quarter.
  - No status. It sets up someone else's big turn, which nothing in the party does yet.
- **Effects.** Sound rings, a note to them, a lantern, a light shaft, ember-coloured motes, and a short aura.

**Ultimate: Lantern Choir** (the whole party and every enemy, **Revive**)
- **The take.**
  - Five keys: lanterns rise beside the party and over every enemy.
  - The ones over the enemies open into shafts of light that strike them.
  - The party's glow with Revive.
- **What it does.**
  - Hits every enemy.
  - Heals the party.
  - Gives everyone Revive: back up once when they fall.
- **Why it's different from Daybreak.** Daybreak brings the fallen back now. Lantern Choir protects against the next
  fall.
- **Effects.** The dark stage, lanterns rising, shafts of light down on each enemy, rings, a heal ring, and motes.

---

## Part 3. Build order (when you say build)

1. **Poses** for each move, in each fighter's rig (the generator drafts the effects; the bodies still need their key
   poses). One fighter at a time, filmed with `tools/film.html` and checked with `tools/mkstrip.py` and
   `tools/mkjumps.py`.
2. **Effects in the game.** `js/vfxgen.js` goes into `index.html`. Each move's blows call `VfxGen.play` with its recipe
   (fixed seed), and engine hooks for `View.update` call `VfxGen.update`. Effects that need a body (the hero's blade,
   the duelist's afterimages) use the existing `bladeAt` hooks.
3. **Rules.** Reflet's spread Marks, Ovation's party boost, Clear Note's cure, Lingering Arrow's waiting shot, Rally Song's Focus, Flare Arrow's Study-all, Snow Globe's
   Echo spend, Lantern Choir's Revive.
4. **Auto-battle.** The AI learns every new move: when a Stun or Sleep is worth it, cures, the party buffs, and Revive
   before a big hit.
5. **Lessons and glossary.** Card text in plain words, the new statuses on the cards, and the glossary entries.
6. **Balance.** Same cost, same output (v0.80.0); `tools/area2bal.js` runs.

**Where they're learned (my proposal):**
- The 15 skills come at levels 16 to 24, three per fighter.
- The 5 ultimates come from area 2's story beats, like Twin Embers from the Shell Beast.

---

## Verdicts wanted

1. **The generator.** Is the page what you pictured ("feed info into it")? Anything you want it to take in that it
   doesn't?
2. **The moves.** Keep, change or swap any of the twenty. The ones I'm least sure of:
   - Ovation (a spender that buffs instead of hitting);
   - Flare Arrow (no damage at all);
   - Off-Key (Confused is the game's one dice-based status).
3. **The effects.** Their films are in `docs/look/moves33/`. Which ones need another take, and which look ready?
4. **Ultimates hitting everything.** Four of the five new ultimates hit every enemy, as the step up from the first
   ones. Is that the growth you want, or should some stay single-target?
