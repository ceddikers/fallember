# 25 · Area 2's enemies: the Ashfall Steppe (2026-12-08)

You said: "start developing the area 2 common enemies, elites, and bosses like in depth ... create the entire movesets
that aren't just them using their bodies to attack but actually vfx'd up abilities and actions that the players can
learn and block perfectly after a few attempts ... we'll have another rival fight too ... some repeating moves but at
least 5 new FLASHY, cool, but fair to an extent moves ... common enemies need 4-5 moves, elites 10-15, bosses 15-20."

This is the design only. Nothing here is built. All names are stand-ins; you name things.

**What's in it:** 9 common enemies (45 moves), 9 elites (104 moves), 3 bosses (18, 19 and 20 moves): 206 moves.

| Act (usual level) | Common enemies | Elites (any of the three can be at an elite stop) | Boss |
|---|---|---|---|
| 1 (9) | Ash Jackal, Cinder Beetle, **Ashwalker** (new) | **The Ember Smith**, **the Ash Mother**, **the Ash Painter** | The rival, duel 2 |
| 2 (11) | Storm Kite, Thunder Ram, **Rod Bearer** (new), **Gleaner** (new) | **The Storm Dancer**, **the Cloud Eel**, **the Thunder Knight** | The Hunter's nest |
| 3 (13) | Ember Whelp, **Brazier Bearer** (new) | **The Brood Tamer and her drake**, **the Hoard Keeper**, **the Scaled Lancer** | The dragon |

**Answered 2026-12-08:** the elites are fine, and you want a few per act with elite stops on the map where any of
them can appear (six more are in sections 2.4 to 2.9). The rival's lies stay, with the party calling out the first
one. The dragon plays dead "for now". The Ember Clash works with anyone, and the hero comes out to help. Drawing starts
with the Ashwalker.

The five animals are already drawn and in the game (v0.53.0). They keep their bodies and stats and get new kits,
because plan 19 found that their moves are mostly bites and claws. The three new commons are the weapon people plan 19
promised for area 2. The three elites replace "two beetles", "two rams" and "three whelps".

---

## 0. Rules every move here follows

### What we've learned, and how it applies

| Lesson | Here |
|---|---|
| "Weapons and not body" (plan 19) | Every move is an ability with a shape: a thrown thing, a drawn line, a ring, a breath, a called bolt. A bite or a ram only ever comes as the end of one |
| Every move its own take, with flair and real contact (the rival) | Each foe's moves differ from one another, and shapes that repeated across foes were replaced on 2026-12-08 (section 10). Bodies still carry every blow |
| No reused mechanics (plan 00) | Each foe's rule is new. Nothing uses plates, the frost crown, in tune, the reflection, coffins, kept lanterns, the Hymn, window light, or Sable's time and gravity. Rhythm volleys stay the Duskwings' (the Hunter is their mother, so she has one) |
| Effects at Sable's level (plan 23) | Every move lists its effects in layers: gather, trail, impact, what it leaves behind |
| Fire is one body (your note) | All fire here is a single heat-field shape with a wispy top. No specks, pips or separate tongues |
| Whole-party moves give each fighter their own beat (plan 22) | At least 0.45 s between fighters, and a ring closes on whoever is next 0.9 s ahead |
| A new trick is easy to survive the first time (plan 12) | Each foe's rule opens in its gentlest form |
| Threatening at 40% timing, beatable (plan 00) | Targets are in section 6 |
| Area 2 is about all five and the swap (plan 12) | Each act's rule gives the bench a job |

### What makes a move learnable
1. **One move, one rhythm.** A move lands at the same times every time it is used. No random delays.
2. **One tell per move,** in the body, and one sound. The tell is listed with each move.
3. **A fake always shows itself.** If a move has a fake, the true blow has a mark the fake never has (lit eyes, a
   shadow, a stance). It is the same mark every time.
4. **At most two versions of a move,** and something on the stage always says which one is coming (the wind, the heat
   of the iron, the number of whip cracks).
5. **A perfect string is always rewarded:** the counter, as now. Party-wide moves give the party counter.

### How to read the numbers
- **Stats** are the kit values in the code's format. In a fight with three of the party on the stage the game
  multiplies an enemy's HP by 2.5 and its Strength by 2.9; those are given in brackets. Magic is never multiplied.
  The rival's duel is the hero alone, so nothing is multiplied.
- **Lands at** is seconds from the start of the move, at normal fight speed. (The default speed, Calm, plays 15% slower.)
- **Guard windows** are the game's own (Normal): perfect is within 0.07 s of the landing; in time is from 0.16 s early
  to 0.10 s late. A perfect block takes nothing. A block in time takes half. A miss takes it all.
- **Damage** is the code's scaling (x Strength, or "mag" for Magic) and then roughly what it does to the hero at the
  act's usual level with no gear, if not blocked. The hero has about 700 HP at level 9, 730 at 11 and 760 at 13. The
  mage has about 180 less, so the same blow is a bigger share of her.
- **Harms land only when a blow is taken in full,** as now. Where it says **shock**, a block in time doesn't stop the
  harm; only a perfect block or a dodge does.
- All numbers are first guesses for the bot to tune (section 6).

### Each act's rule
| Act | Rule | What the party does about it |
|---|---|---|
| 1 · ash and cinders | **Burn builds.** Nearly everything here lays Burn, and Burn stacks to three (it already does) | **The bench puts Burn out.** A fighter swapped out comes back with none. The mage's water spell clears it from one fighter |
| 2 · the storm | **Static.** Storm blows that get through, even half blocked, leave Static on a fighter (up to 3, an icon). Each Static makes storm blows hurt 15% more. At 3, a storm blow that isn't perfectly blocked also Stuns | **A perfect block throws it back.** All that fighter's Static leaps to the attacker as a bolt (40 damage each, and stagger). The bench clears it too |
| 3 · the brood | **They go for the brightest.** A Kindled fighter is always the target of a brood monster's single blows, and burning places are left on the floor | The player knows who will be struck, so Kindle is also a taunt. **A swap stamps out a burning place:** the one coming in lands on it and puts it out. Water does too |

Act 1 needs no Kindle (it isn't unlocked until the nest). Act 3 assumes it.

### The ash people (decided 2026-12-08)
You picked look A, the Herder, for the Ashwalker, and said: "lets have the ash people be a theme of act 1-3
sparingly, more and more appearing as the acts progress".

**Who they are.** The people who lived on the steppe before it burnt. Their herds are gone. Now they walk the ash
gathering fallen embers the way they once gathered animals: wide hats, clay masks against the ash, long burnt coats.
They go for the party because the hero carries an ember, and to them that is a stray.

**What the acts show, a little at a time.** Nobody explains it. The player sees it.

| Act | How many | What the player sees |
|---|---|---|
| 1 | Few. An Ashwalker alone, in about one fight in four. The Ash Painter is one of them (an elite) | Masked herders who want the hero's sword. One road event where a Herder isn't hostile |
| 2 | More. Ashwalkers in pairs or beside the storm's animals, in about one fight in three. A second kind: **the Gleaner** | They are carrying embers somewhere, in baskets, all in one direction. A camp of theirs can be passed on the road |
| 3 | Most. About half the fights have one. The Brazier Bearer and the Scaled Lancer are ash people too | Where the embers go: they feed them to the dragon so it leaves what is left of them alone. The Bearer's hood and the Lancer's helm are worn over the same clay mask |

So the Brazier Bearer and the Scaled Lancer are redrawn as ash people who serve the dragon (the mask under the hood,
the same coat cloth), not a separate cult. The Thunder Knight and the Rod Bearer stay outsiders.

**The Gleaner** is the second kind (act 2; in full under the act 2 commons). Looks B and C from the Ashwalker sheet
aren't wasted: C's horned skull and heavy head become the act 3 Ashwalker's gear (an older Herder).

---

## 1. Common enemies

### Act 1

#### Ash Jackal (pack of two or three)
**Stats (kept):** HP 780 [1,950] · STR 38 [110] · DEF 8 · RES 14 · SPD 30 · EVA 30 · stagger 18. Weak: water. Resists: fire.
**Idea:** small ash tricksters. They don't bite; they play with ash and coals.
**Its rule: the ash double.** A jackal can kick up a copy of itself made of ash. The real one has lit eyes and a
shadow. The copy has neither.
**Moves like:** low and quick, tail dragging a thin line of smoke. Idle: it paws at a coal and juggles it on its nose.
**Sounds:** a yipping laugh, a hiss of coals, a soft thump when an ash copy bursts.

| Move | How it moves | Effects | Lands at, and the tell | Damage, and if not blocked |
|---|---|---|---|---|
| **Cinder Trail** (magic, one) | It runs a full circle round one fighter with its tail in the embers, skids to a stop behind them, then leaps back through the middle | The tail draws a glowing line on the ground. When the circle closes it flares into a low ring of fire (one body, wispy rim). The leap pulls the flame up into an arch behind it | 1.70 (the ring shuts), 2.30 (the leap). Tell: the circle closing. A yip as it closes | 0.5 (130), 0.7 (180). The ring: Burn 1 |
| **Ash Double** (cunning, one) | It stamps, and a second jackal of ash peels off its side. Both run in, the copy half a body ahead. The copy bursts on them harmlessly; the real one arrives after | The copy is grey with dark eyes and no shadow. It bursts into a soft ash puff. The real one has ember eyes and leaves spark prints | Fake at 1.10. Real at 1.50, always 0.40 after. Tell: lit eyes and a shadow | 0.85 (220). A press on the copy is an early miss |
| **Coal Kick** (magic, one) | It turns its back and digs with its hind legs like a dog, kicking three live coals up in high arcs, each a little higher | Each coal glows white to orange with a smoke tail and has a shadow on the ground that shrinks as it falls. Each landing is a small flare and a ring of sparks | 1.20, 1.60, 2.00. Tell: the three kicks, same gaps as the landings | 0.35 each (90). Third: Burn 1 |
| **Ash Devil** (magic, the row) | It throws its head back and howls. The ash on the floor spins up into a whirl taller than the hero, and the jackal herds it along the row from behind, nipping at it | A turning column of ash with a hot core seen through it, dragging a dust skirt. Each fighter is wrapped for a moment and let go | 1.60, 2.10, 2.60 (ring 0.9 ahead on each) | 0.4 each (105). Blind 2. The rest of the pack acts sooner (Haste 2) |
| **Fire Wheel** (physical, one) | It bites its own burning tail and becomes a hoop. It rolls along the ground through them, wobbles round in a wide turn, and rolls back through them to its place | A wheel of fire, one body, with the dark shape of the jackal curled in it. It leaves two scorched tracks that cross at the fighter | 1.50 (through), 2.40 (back). Tell: it wobbles at the turn, then straightens | 0.6, 0.8 (155, 205). Burn 2 on the second |

**Mind:** a pack opens with Ash Devil from one of them. Ash Double never comes twice running. Fire Wheel only when
its target is under half health.

#### Cinder Beetle
**Stats (kept):** HP 1,850 [4,625] · STR 44 [128] · DEF 26 · RES 12 · SPD 19 · stagger 34. Weak: water. Resists: fire. Can't be burnt.
**Idea:** a walking furnace. Its shell opens and shuts like a stove door.
**Its rule (kept): the hot shell.** Hitting it with a weapon burns the one who hit it. After Blowout the shell is
cool until its next move.
**Moves like:** heavy and slow, heat shimmer over its back. Idle: the shell lifts and drops as it breathes, and the
gap glows.

| Move | How it moves | Effects | Lands at, and the tell | Damage, and if not blocked |
|---|---|---|---|---|
| **Bellows** (magic, one) | It plants all six feet, the shell plates lift, and it breathes in so hard its body swells. Then it drops flat and the fire comes out of the front | Embers on the ground are pulled in toward it. A jet of flame, one body, that pulses twice | 1.50, 1.95. Tell: the swell; the drop comes 0.3 s before the first | 0.5 each (150). Burn 1 each |
| **Slag Ball** (physical, the row) | It does a handstand like a dung beetle and rolls a ball of glowing slag with its hind legs, then kicks it. The ball bounces along the row | The ball is dark crust with bright cracks. Each bounce throws a splash of sparks and leaves a glowing dent. It gets a little smaller each bounce | 1.80, 2.45, 2.95 (each bounce a little sooner than the last; ring ahead) | 0.55 each (165) |
| **Brand Toss** (physical, one) | Its horn heats from red to white. It hooks them under, lifts them over its back and throws them down behind it, then turns round | The horn's glow climbs from base to tip in three steps. A white arc follows the throw. A horn-shaped brand smokes on the ground after | 2.40. Tell: the horn goes white 0.4 s before | 1.25 (375). Burn 2 |
| **Steam Whistle** (magic, one) | It rears, and the holes down its sides open. It screams steam at them in three bursts, rocking back with each | White steam cones with a hard edge near the hole and soft ends. The air ripples. Wet marks on the floor | 1.30, 1.58, 1.86. Tell: a rising whistle; three even bursts | 0.3 each (90). Third: Weak 2 |
| **Blowout** (magic, the row) | The shell splits wide open down the middle and it throws all its heat out, then stands there open and steaming | A ring of fire runs out along the floor from under it, low and fast, passing each fighter. The shell goes dark grey after, ticking as it cools | 1.90, 2.35, 2.80 | 0.6 each (180). Then its shell is cool: no burn for hitting it |

**Mind:** Blowout after every third move. Brand Toss prefers whoever hit it last.

#### Ashwalker (new)
**Stats:** HP 1,500 [3,750] · STR 42 [122] · DEF 16 · RES 12 · SPD 24 · stagger 28. Weak: water. Resists: fire.
**Look (picked 2026-12-08: A, the Herder; docs/look/foes/ashwalker-looks.png):** one of the ash people. A wide flat
hat, a clay mask with one slit, a long burnt coat, and a herding pole taller than they are with a broad blade of
coal-iron on it, a hook on the blade's back. Dark body, one accent: the blade's glow. **Drawn and animated
2026-12-08, waiting for a verdict:** `js/foes/ashwalker.js` and `ashwalker-moves.js` (not loaded by the game yet),
GIFs in docs/look/foes/ashwalker/. Still to do in the engine: Burn only while lit, and water putting the blade out.
**Idea:** the glaive is a match. Dragged along the ground it lights, and every move is a different way to use a
burning pole.
**Its rule: lit or cold.** The blade starts cold. Strike the Match lights it. While lit, its cuts lay Burn and leave
fire trails. A water or frost spell puts it out.
**Moves like:** upright and unhurried, the glaive resting on one shoulder. Idle: taps ash off the blade on a boot.
**Sounds:** iron scraping stone, a match flare, a low hum when the glaive spins.

| Move | How it moves | Effects | Lands at, and the tell | Damage, and if not blocked |
|---|---|---|---|---|
| **Strike the Match** (physical, one) | Walks in dragging the glaive's tip behind in a long curve on the ground, then turns the whole body and brings it up through them | A line of sparks along the drag. The blade catches at the end of it: a flare, then a steady flame hugging the edge. A rising arc of fire | 1.50. Tell: the scrape gets higher in pitch, then the flare | 0.8 (230). The blade is now lit |
| **Windmill** (physical, one) | Wheels the glaive twice in front of it in both hands, the second turn faster, steps in, and lets two cuts fall out of the wheel: one at the shoulder, then the pole goes on round and the second comes in low | Cold: a grey blur and a whoosh. Lit: a full ring of fire overhead that tears open into two arcs | 1.70, 2.10. Tell: two full turns, then the step | 0.5 each (145). Lit: Burn 1 each |
| **Ditch Leap** (physical, one) | Plants the blade at their feet, vaults up the pole and drives both boots into their chest, knocking them back; lands, twists the blade free and rips it up through them. Replaced Low Sweep 2026-12-09: a sweep that didn't reach the row | Ash and earth burst where the blade plants (the tell), dust on the jump and the landing. Lit: the plant smoulders and the rip erupts in fire | 1.50, 2.10 | 0.5 (kick, knockback), 0.75 (rip). Lit: Burn 1 |
| **Ash Curtain** (cunning, one) | Stabs the glaive into the ground and kicks a sheet of ash up between them and the party. Its shape is lost. It comes through the curtain turning, with a backhand cut | The curtain hangs and thins from the top down. Its outline shows in it as a darker shape just before it breaks through | 2.00. Tell: the dark shape shows 0.35 s before | 0.9 (255). Blind 2 |
| **Herder's Hook** (physical, one) | The old herding move. The hook on the back of the blade catches them behind the ankle and pulls their feet from under them. As they stagger, the pole goes up and over in both hands and the blade comes down | A scrape and a puff of ash at the ankle. The falling blade draws a half circle (of fire, if lit). A flat burst on the ground | 1.30 (the hook), 2.05 (the cut). Tell: the blade is held backwards, hook first | 0.4 (115), 0.9 (255). Lit: Burn 1 |

**Mind:** Strike the Match first, and again whenever the blade has been put out.

### Act 2

#### Storm Kite
**Stats (kept):** HP 820 [2,050] · STR 38 [110] · DEF 8 · RES 22 · SPD 30 · EVA 25 · stagger 22. Weak: frost. Resists: storm, wind.
**Idea:** a ray that rides the wind. Its long tail is a wire, and lightning runs along it.
**Moves like:** never still; it tilts and slides on the air. Idle: it rolls over once, lazily.
**Storm colour for the whole act:** white-blue with branching forks. Gold lightning is the rival's alone.

| Move | How it moves | Effects | Lands at, and the tell | Damage, and if not blocked |
|---|---|---|---|---|
| **Spark Thread** (magic, one) | Banks in on one wing and drags its tail tip across them as it passes, then curls back up | The tail tip draws a bright thread in the air that hangs for a moment and snaps | 0.80. Tell: the bank | 0.6 (150). Static 1 |
| **Dropline** (magic, one) | Hovers right over them and lowers its tail straight down like a plumb line. The charge climbs down it. Then the bolt | Three segments of the tail light one after another, with a tick each. The bolt is white with a blue rim; a scorched star on the ground | Ticks at 1.40, 1.70, 2.00. Lands at 2.30, the fourth beat | 1.25 (320). Stun 1 (shock). Static 2 |
| **Crosswind** (magic, each of them) | Rises and beats both wings forward three times, the last with its whole body | Long pale streaks of wind with ash in them, crossing the stage. The third is wider and carries grit | 1.46, 2.06, 3.00 (as its Gale now) | 0.46, 0.46, 0.6 (115, 115, 150). Slow 1 |
| **Ball Lightning** (magic, one, then the two beside) | Spits a glowing ball that drifts toward one fighter on a slow, wobbling path. It bursts on them and two sparks jump to the fighters beside | A white ball with a blue halo, humming louder as it nears. A flash, then two thin arcs along the ground | 2.40 (burst), 2.85, 3.30 (the sparks). The ball flies on its own clock | 0.8 (205), then 0.35 each (90). Static 1 each |
| **Loop** (magic, one) | Flies a full upright loop, tail trailing. The loop stays in the air as a ring of light. It dives through the ring | The ring crackles brighter until the kite passes through, then it collapses into one bolt that follows the kite down | 2.10. Tell: the ring is brightest as it enters | 1.0 (255). Static 1 |

**Mind:** Dropline never twice running. Two kites together never both use Crosswind in the same round.

#### Thunder Ram
**Stats (kept):** HP 1,750 [4,375] · STR 44 [128] · DEF 20 · RES 12 · SPD 19 · stagger 36. Weak: earth. Resists: storm.
**Idea:** its horns store lightning. It doesn't just run at you: it sends the storm ahead of it.
**Moves like:** stiff-legged and proud, wool lifting when it's charged. Idle: it knocks its horns on the ground and
sparks jump.

| Move | How it moves | Effects | Lands at, and the tell | Damage, and if not blocked |
|---|---|---|---|---|
| **Thunder Charge** (physical, one; kept) | Paws the ground, lowers its head and charges through them, then trots back shaking its head | Arcs crawl up the horns as it paws. Each hoofprint in the charge is a small flash. On contact the horns let go in a burst | 2.32. Tell: the bellow, 0.62 s before | 1.3 (385). Stun 1 (shock). Static 1 |
| **Thunderclap** (magic, the row) | Rears right up on its hind legs and brings both horns down on the ground | A ring of lightning runs along the ground out from the horns, low, with forks reaching up as it passes each fighter. The ground is left with glassy streaks | 1.60, 2.10, 2.75 (the ring slows as it travels) | 0.5 each (150). Static 1 each |
| **Arc Bar** (magic, one) | Lightning jumps between its two horn tips and grows. It shakes its head hard and throws the arc off as a spinning bar | A bright bar of light with a ball at each end, tumbling end over end. Each end passes through them | 1.70, 2.00 (one for each end) | 0.55 each (160). Static 1 |
| **Rolling Thunder** (magic then physical, one) | It paws three times. Each time, a bolt hits the ground in a line toward them: far, nearer, on them. Then the ram itself arrives, as the thunder | Three bolts, each bigger, each leaving a smoking mark. The ram comes through the smoke of the third | Bolts at 1.00, 1.50 (both on the ground, no blow), 2.00 (on them). The ram at 2.50. Even beat throughout | 0.6 (175), 0.8 (235). Static 1 |
| **Storm Fleece** (cunning, each of them) | Stands square and shakes like a wet dog. Its wool stands on end and stays up | Sparks jump off it to each fighter in turn. After, its wool glows faintly and crackles | 1.40, 1.85, 2.30 | 0.3 each (90). For 2 turns, hitting it with a weapon gives the striker Static 1 |

**Mind:** Rolling Thunder at a fighter with 2 or more Static. Storm Fleece when two or more melee fighters are on the stage.

#### Rod Bearer (new)
**Stats:** HP 1,400 [3,500] · STR 34 [99] · MAG 80 · DEF 12 · RES 22 · SPD 22 · stagger 26. Weak: earth. Resists: storm.
**Look (three options to draw):** a thin figure in a waxed coat and rubber boots, a bundle of copper rods on their
back like a quiver, coils of wire at the belt, one tall rod in hand with a forked top. Dark body, one accent: copper.
**Idea:** they don't cast lightning. They catch it and put it where they want.
**Its rule: planted rods.** It can plant a rod beside the party (two at most). While a rod stands, its bolts fork to
the fighter beside that rod. A rod falls to any two blows or one arrow.
**Moves like:** careful and fussy, always checking the sky. Idle: licks a finger and holds it up.
**Sounds:** a hum that rises before each bolt, the clink of rods, wire unspooling.

| Move | How it moves | Effects | Lands at, and the tell | Damage, and if not blocked |
|---|---|---|---|---|
| **Call Down** (magic, one) | Raises the rod high in one hand and points at them with the other. The bolt comes down the rod, through the body, and out of the finger | The whole figure lights as a skeleton-white outline for a frame. A straight white line to the target. With a planted rod: a second fork along the ground to the fighter beside it | 1.60. The fork lands at 2.05. Tell: the hum peaks, the hair stands up | mag 1.0 (205). Fork: mag 0.5 (100). Static 1 |
| **Plant** (cunning) | Pulls a rod from the bundle, spins it once and drives it into the ground on the party's side with a boot | The rod hums and a thin thread of light joins it to the cloud. A small "Rod" icon | No blow | A rod stands (see the rule) |
| **Wire Whip** (physical then magic, one) | Unspools a length of copper wire and cracks it like a whip. It wraps their arm. Then the current runs down it | A copper glint along the wire. Then a bead of white light runs from the Bearer's hand to theirs | 1.20 (the whip), 1.70 (the current). Tell: the bead takes exactly half a second | 0.5 (115), mag 0.6 (120). Static 1 |
| **Ground Fault** (magic, the row) | Kneels and stabs the rod into the ground with both hands, head down | Branching cracks of light crawl through the ground to each fighter in turn and burst up under them | 1.80, 2.50, 3.20 (slow: the cracks crawl) | mag 0.5 each (100). Static 1 each |
| **Overload** (physical and magic, one) | Holds the rod up and takes three strikes, each bigger, body shaking. Then swings the white-hot rod at them like a bat, two-handed, spinning right round | Three bolts into the rod; its glow goes red, orange, white. The swing leaves a white arc and a thunderclap ring | Strikes at 1.00, 1.60, 2.20 (no blow). The swing at 3.00 | 1.0 + mag 0.8 (390). Stun 1. **Staggering it, or a water spell, during the three strikes makes it go off in its hand:** it takes 400 and is Stunned |

**Mind:** Plant on its first turn. Overload only under half health.

#### Gleaner (new; one of the ash people)
**Stats:** HP 700 [1,750] · STR 30 [87] · MAG 60 · DEF 6 · RES 14 · SPD 34 · EVA 20 · stagger 16. Weak: water. Resists: fire.
**Look (three options to draw):** a child's size beside a Herder: the same clay mask, far too big for the face, a
short burnt coat, a basket of gathered embers on the back that lights the figure from behind, and a pair of iron tongs
as long as they are tall. Dark body, one accent: the basket's glow.
**Idea:** they gather embers. The hero's sword has one in it.
**Its rule: it works for the others.** Beside an Ashwalker it would rather light that one's blade than attack.
**Moves like:** quick and darting, bent forward under the basket, always looking at the hero's sword. Idle: it
picks an ember off the ground with the tongs, blows on it and drops it over its shoulder into the basket.
**Sounds:** tongs clicking, embers rattling in wicker, quick feet.

| Move | How it moves | Effects | Lands at, and the tell | Damage, and if not blocked |
|---|---|---|---|---|
| **Pick and Throw** (magic, one) | Reaches back over its shoulder with the tongs three times and flicks an ember from each reach, underarm | Three embers on low, flat paths, each with a thin bright tail, each ending in a small flare | 1.00, 1.35, 1.70. Tell: the tongs click before each | mag 0.35 each (55). Third: Burn 1 |
| **Spill** (magic, the row) | Bows right over so the basket tips over its head | Embers pour out and roll along the row in a glowing line, slower as they go | 1.60, 2.15, 2.70 | mag 0.4 each (60). Burn 1 |
| **Snatch the Stray** (cunning, one) | Runs straight in, low, and clamps the tongs on their weapon and wrenches it sideways with both feet braced, then lets go and tumbles back | Sparks pour off the clamped blade and are sucked over its shoulder into the basket, which flares | 1.20. Tell: it only ever looks at the weapon | 0.5 (100). The hero loses 1 Focus; anyone else loses 20 Kindle (nothing before Kindle is unlocked) |
| **Hand Off** (cunning) | Picks out its brightest ember and holds it up to an Ashwalker's blade. Alone, it holds the tongs in the basket until they glow and jabs sideways with them, turning | The blade catches at once. Alone: a short orange arc | With an Ashwalker: no blow. Alone: 1.30 | That Ashwalker's blade is lit. Alone: 0.6 (120), Burn 1 |
| **Scatter** (magic, one) | Throws a handful straight up, and runs under it and away while it comes down | Four embers falling one behind another, close together | 1.40, 1.66, 1.92, 2.18 | mag 0.3 each (45). The Gleaner acts sooner (Haste 1) |

**Mind:** Hand Off first if an Ashwalker's blade is cold. Snatch the Stray at the hero whenever he is on the stage.

### Act 3

#### Ember Whelp
**Stats (kept):** HP 1,750 [4,375] · STR 46 [133] · DEF 16 · RES 12 · SPD 24 · stagger 30. Weak: frost, water. Resists: fire.
**Idea:** a young dragon that hasn't got the hang of its fire yet. Its fire is real and strong, and it misbehaves.
**Moves like:** bouncy, all wings and elbows. Idle: it sneezes a smoke ring and looks surprised.

| Move | How it moves | Effects | Lands at, and the tell | Damage, and if not blocked |
|---|---|---|---|---|
| **Ember Breath** (magic, one) | Sits back, breathes in, and breathes a stream of fire with its whole neck stretched out | The glow climbs from belly to chest to throat through the scales in three steps. The stream is one body with a wispy top, pulsing three times | 1.50, 1.84, 2.18. Tell: the glow reaches the jaw 0.3 s before | 0.4 each (120). Third: Burn 1 |
| **Hiccup** (magic, one) | Tries to breathe fire and hiccups. A fireball pops out and bounces off across the floor. The whelp watches it go | A round fireball with a short tail. Two bounces with a puff each, then it bursts on them in a flash | Bounces at 1.10, 1.50. Lands at 1.90. Always two bounces | 0.8 (240) |
| **Ember Fall** (physical, one; kept) | Climbs out of the top of the screen, folds its wings and drops on them wrapped in its own fire | A shadow, then a falling body of fire. A crater ring, scorched earth, a wave of heat shimmer | 2.44 | 1.75 (530). Meant to bring Kindle into the fight |
| **Tail Brand** (magic, one) | Its tail tip glows. It spins once, sweeping the tail round their feet, and hops back | The tail draws a burning circle on the ground round them. The circle brightens and a column of fire goes up in it | 1.30 (the sweep), 2.00 (the column) | 0.5 (150), 0.7 (210). Burn 2. Leaves a burning place |
| **Wing Fan** (magic, the row) | Spreads both wings and fans them hard, leaning back on its tail | A rolling wave of sparks and heat off the ground through each fighter. Its own chest glows brighter after | 1.50, 2.05, 2.60 | 0.35 each (105). The whelp is Stoked: its next fire move does 30% more. (Built 2026-12-12) |

**Mind:** Ember Fall at a Kindled fighter first (the act's rule), otherwise at whoever has the most health.

#### Brazier Bearer (new)
**Stats:** HP 1,600 [4,000] · STR 40 [116] · MAG 84 · DEF 18 · RES 16 · SPD 20 · stagger 30. Weak: water. Resists: fire.
**Look: B, the Hearth (the user's pick, 2026-12-12). Built the same day in js/foes/brazier*.js, approved and put in act 3's fights the same day. As built: it hugs a round iron firepot and leans back from the weight; no yoke. HP 2,000, STR 48, MAG 135 (act 3 doesn't scale magic). Alone, Feed is a move of its own, Hot Coal. Blows land at: Pour 1.80, Coal Shovel 1.75 / 2.45 / 3.15, Hot Coal 1.60, Fire Walk 2.80, Offering 2.30 / 2.95 / 3.45.** The first idea: one of the ash people, who now feeds the dragon. A broad figure with a
scale-stitched hood over the Herders' clay mask and burnt coat, carrying an iron brazier on a yoke across the
shoulders, with a long coal shovel. Dark body, one accent: the brazier's
fire, the same colour as the hero's ember.
**Idea:** the fire is a thing to pour, scoop and serve. Every move handles it a different way.
**Its rule: it feeds the brood.** If a whelp or the drake is in the fight, it would rather feed them than attack.
**Moves like:** slow, bowed under the yoke, careful not to spill. Idle: blows gently on the coals.
**Sounds:** coals shifting, the shovel's scrape, a low chant on one note.

| Move | How it moves | Effects | Lands at, and the tell | Damage, and if not blocked |
|---|---|---|---|---|
| **Pour** (magic, one) | Bows deeply forward so the brazier tips over one shoulder | A river of coals runs along the ground to their feet and flares up under them as one flame | 1.80. Tell: the river reaches them 0.2 s before the flare | mag 0.9 (195). Burn 2. Leaves a burning place |
| **Coal Shovel** (magic, the row) | Three big shovel swings over the shoulder, like someone feeding a boiler | Three loads of coals in high arcs, each with a shadow, each landing in a splash of fire | 1.40, 2.00, 2.60 | mag 0.5 each (105) |
| **Feed** (cunning) | Picks one bright coal out with tongs and tosses it to a whelp, which snaps it out of the air. Alone, it eats the coal itself and coughs fire | The coal's arc; the whelp's chest lights. Alone: a short fan of flame from under the hood | With a whelp: no blow. Alone: 1.40 | The whelp is Stoked and heals 8%. Alone: mag 0.7 (150) |
| **Fire Walk** (physical, one) | Sets the brazier down, tips it over, and walks through its own fire to them. Comes out of it burning and swings the empty brazier down two-handed | A bed of fire on the ground. The figure is a dark shape in it, then lit along every edge. The blow rings like a bell and throws coals | 2.60. Tell: three slow steps, the blow on the fourth | 1.2 (315). Burn 1 |
| **Offering** (magic, the row) | Kneels and lifts the brazier over its head in both hands | The flame rises out of it into one long body with a dragon's head, arcs up high and comes down through each of them in turn | 2.20, 2.80, 3.25 (it speeds up as it dives) | mag 0.6 each (130) |

**Mind:** Feed whenever a brood monster is not Stoked; otherwise a mix. Fire Walk never twice running.

### What the animals learn in a later act (plan 16: "old monsters learn")
Jackals, beetles and Ashwalkers walk into act 2; kites and rams into act 3. Each brings one more move then.

| Monster | In | Learns | Lands at | Damage |
|---|---|---|---|---|
| Ash Jackal | act 2 | **Static Coat:** it rolls in charged ash and its fur stands up, crackling. From then its Ash Double's copy bursts with a spark instead of a puff | No blow of its own | Pressing on the copy now gives Static 1 as well as the early miss |
| Cinder Beetle | act 2 | **Lightning Rod:** it raises its horn and a bolt takes it. Its shell glows white through the gaps | The bolt at 1.20, on itself | Its next Bellows comes out as white fire, 30% stronger, and lays Static 1 |
| Ashwalker | act 2 | **Storm Vane:** it holds the glaive straight up into the wind. A bolt lights the blade at once and jumps off it to one fighter | 1.50. Tell: the hat brim lifts in the wind | 0.7 (200). Static 1. The blade is lit |
| Storm Kite | act 3 | **Updraft:** it rides the heat off a burning place, tilting up on it, and drops a second Dropline in the same turn | The second bolt at 3.50, with its three ticks before it | As Dropline |
| Thunder Ram | act 3 | **Glass Charge:** it charges through a burning place and comes out with its horns on fire, the ground fused in its tracks | 2.32, as Thunder Charge | As Thunder Charge, and Burn 2 |

---

## 2. Elites

Each one: one idea every move shows, one rule only it has, a change at half health, and a signature move with a
camera push and slow motion (plan 23's size, with the move count you asked for).

**Elite stops on the map.** Each act has three elites. An elite stop picks one of the act's three at random, and a
run never meets the same one twice. The map shows only "Elite" until the fight starts. The first time through an act
(the hand-set run) the elite is fixed, so its rule can be taught: the Smith, the Storm Dancer, the Tamer.

| Act | Elite | Kind | Its rule |
|---|---|---|---|
| 1 | The Ember Smith (2.1) | a person | hot iron: wait for white, then quench it |
| 1 | The Ash Mother (2.4) | a monster | three of her: find the lit eyes |
| 1 | The Ash Painter (2.5) | a person | the painted line joins two fighters |
| 2 | The Storm Dancer (2.2) | a person | the wind sets two timings |
| 2 | The Cloud Eel (2.6) | a monster | the charge runs its length |
| 2 | The Thunder Knight (2.7) | a person | count the thunder |
| 3 | The Brood Tamer and her drake (2.3) | a person and a monster | the command: count the cracks |
| 3 | The Hoard Keeper (2.8) | a monster | finders keepers: perfect blocks catch treasure |
| 3 | The Scaled Lancer (2.9) | a person | three breaths, then an open turn |

### 2.1 The Ember Smith (act 1)
**Stats:** HP 6,400 [16,000] · STR 66 [191] · DEF 28 · RES 14 · SPD 17 · stagger 52. Weak: water, frost. Resists: fire.
**Look (three options to draw):** a huge wandering smith with a small forge strapped to their back (a glowing door, a
chimney, a bellows under one arm), a long-handled hammer, tongs at the belt and an anvil carried on a chain. Burnt
leather apron. Dark body, one accent: the iron's heat.
**Idea:** the fight is a forging. Everything is made, heated, struck or thrown.
**Moves like:** patient and exact. Idle: turns the iron over, looks along its edge, spits on it to hear it hiss.
**Sounds:** hammer on anvil (two taps and a strike), bellows, a quench hiss, the ring of a dropped horseshoe.

**Its rule: hot iron.** The iron in the hammer's head shows its heat: **cold** (grey), **red**, **white**. It is drawn
on the hammer and as an icon.
- Each attack heats it one step. Bellows Kick heats it two.
- At white, blows do 25% more, lay Burn, and are **shock** blows.
- A water or frost spell on **white** iron cracks it: the spell does 50% more, the Smith loses their next turn, and the
  iron is cold again.
- The same spell on **red** iron only cools it. So the party waits for white, and has to live through it.
- **At half health** the forge door is kicked open and stays open. The iron never drops below red, the idle changes
  (they work faster, breathing hard), and Spark Shower is swapped for Slag Wave.

| # | Move | How it moves | Effects | Lands at, and the tell | Damage, and if not blocked |
|---|---|---|---|---|---|
| 1 | **Smith's Rhythm** (physical, one) | Sets the anvil down in front of one fighter. Two light taps on the anvil, then a full strike on them. Three rounds | Taps: small sparks and a clear ring. Strikes: a flat burst the colour of the iron's heat, and a dust ring that gets bigger each round | Strikes at 1.30, 2.30, 3.30. The two taps come 0.50 and 0.25 s before each strike, every time | 0.45 each (200) |
| 2 | **Anvil Kick** (physical, one) | Sets the anvil down, puts a boot against it and shoves. It skids across the ground into their shins. The Smith walks after it and brings the hammer down on the anvil, and the shock goes through it into them | Sparks along the skid and a groove in the ground. The hammer blow rings, and a flat ring bursts out of the anvil's far side | 1.60 (the anvil), 2.50 (the hammer). Tell: three unhurried steps, the blow on the fourth | 0.4 (180), 1.0 (450) |
| 3 | **Horseshoes** (physical, one) | Pulls three glowing horseshoes from the forge with the tongs and tosses the first two underarm. The third he flips straight up, takes the hammer in both hands and bats it at them | Each shoe spins, glowing, with a ring-shaped trail. The batted one goes flat and white with a hammer ring, and is bent when it lands | 1.20, 1.55, then the toss up at 1.90 and the batted shoe at 2.45 | 0.3, 0.3, 0.6 (135, 135, 270) |
| 4 | **Rivet Shot** (physical, one) | Holds a strip of rivets in the tongs and knocks them off with the hammer, one-handed, like hitting a ball | Four white dots with straight streaks. Each hit is a small star | 1.00, 1.28, 1.56, 1.84. Even beat | 0.22 each (100) |
| 5 | **Spark Shower** (magic, the row) | One huge strike on the anvil with a billet on it | A fountain of sparks goes up as one bright sheet and falls on each fighter in turn | 1.70, 2.15, 2.60 | 0.4 each (180). Blind 1 |
| 6 | **Bellows Kick** (magic, the row) | Stamps on the bellows three times, turns, and the forge door on their back faces the party | A flat sheet of flame out of the door along the floor, one body, reaching each fighter in turn | 1.90, 2.35, 2.80 | 0.5 each (225). Burn 1. Heats the iron two steps |
| 7 | **Casting** (cunning, one) | Tips a ladle of molten metal at their feet, waits for it to set, then brings the hammer down | The metal runs in a bright pool round their feet and dulls to grey in a second. The hammer breaks the casting apart | 1.60 (the pour), 2.60 (the hammer) | 0.3 (135), 0.9 (405). If the pour gets through: stuck (Slow 2, can't be swapped) until the hammer lands |
| 8 | **Tongs** (cunning, one) | Reaches out with the long tongs, catches their weapon and holds it in the forge door for a moment | The weapon glows red in their hand afterwards and smokes | 1.50 | 0.3 (135). Weak 2 (too hot to hold) |
| 9 | **Temper** (cunning) | Plunges the hammer head into a water skin at the belt, then strikes their own chest plate with it | A burst of steam that hides them for a moment; the plate rings | No blow | Protect 3. The iron keeps its heat |
| 10 | **Draw the Blade** (physical, one; only at white) | Opens the forge and draws out an unfinished greatsword, white hot, longer than they are. One overhead cut. The blade bends and is thrown away | A white line hangs where it cut. A molten seam is left along the ground, which then bursts upward | 2.80 (the cut), 3.50 (the seam) | 1.3 (585), 0.6 (270). The iron is cold after |
| 11 | **Slag Wave** (magic, the row; after half) | Unstraps the forge, tips it over and kicks it | A slow, heavy wave of slag with a bright crest rolls through each of them and cools to black crust behind | 2.00, 2.70, 3.40 (slow and heavy) | 0.6 each (270). Burn 2 |
| 12 | **Signature: Masterwork** (first turn at 60% or below, then every fifth turn) | The camera pushes in. They set the anvil in the middle and forge a blade in front of everyone: three rounds of tap, tap, strike. Each strike sends a ring out at one fighter. They lift the finished blade, white and huge, turn once in slow motion and cut through the whole row. It cools grey in their hands and crumbles | The stage darkens so the iron lights it. Each ring is a flat band of heat along the floor. The cut is one white line across the screen with each fighter's beat on it. Ash falls afterwards | Rings at 2.00, 3.00, 4.00 (taps before each, as Smith's Rhythm). The cut at 6.00, 6.50, 7.00 | Rings 0.5 each (225). The cut 0.9 each (405). After it the iron is cold and they are worn out for a turn (they take 30% more) |

**Mind:** Smith's Rhythm first, so the rhythm is taught before Masterwork uses it. Draw the Blade the turn after the
iron goes white, unless it was cracked. Never the same move twice running.
**Auto-battle:** holds a water or frost spell for white iron.

### 2.2 The Storm Dancer (act 2)
**Stats:** HP 5,600 [14,000] · STR 58 [168] · MAG 90 · DEF 16 · RES 24 · SPD 30 · EVA 20 · stagger 40. Weak: earth. Resists: storm, wind.
**Look (three options to draw):** a dancer of the steppe's storm rites: two steel war fans as wide as her arms, long
ribbon sleeves, a folded kite frame on her back like wings. Dark body, one accent: the fans' white-blue edge. Not
violet (the duelist's) and not gold (the rival's).
**Idea:** she fights with the wind, not against you. Everything she throws rides it.
**Moves like:** always turning. She never walks in a straight line. Idle: she opens a fan, lets the wind take a
ribbon, and snaps it shut.
**Sounds:** a fan snapping open, silk in wind, small bells at her ankles (they sound on every step, so her rhythm can be heard).

**Her rule: the wind.** The wind on the stage blows one of two ways, and it always shows: streamers on two poles at
the back of the stage, ash streaks in the air, her sleeves, and an arrow icon.
- **Tailwind** (blowing at the party): her flying things arrive sooner.
- **Headwind** (blowing at her): they arrive later.
- Each wind move below has exactly two timings, one for each wind. Nothing else changes.
- She flips it with Turn the Wind. The mage's wind spell flips it too.
- The first time, the fight opens in headwind (the slow, easy one).
- **At half health** she opens the kite on her back and stays in the air. Her idle becomes a slow hover, and Opening
  Step is swapped for Stoop.

| # | Move | How it moves | Effects | Lands at, and the tell | Damage, and if not blocked |
|---|---|---|---|---|---|
| 1 | **Opening Step** (physical, one) | Spins in close, strikes with the closed fan like a baton, then snaps it open across them | A short white arc, then a wide one with the fan's ribs drawn in it. A puff of wind off the snap | 1.10, 1.44. The wind doesn't matter | 0.4 (155), 0.6 (235) |
| 2 | **Thrown Fan** (physical then magic, one) | Throws an open fan in a flat spin. It passes through them and sticks in the ground behind. She pulls it back along a wire of lightning | The fan is a spinning disc with a pale trail. The return is a bright wire that hauls it back through them | Tailwind: 1.50 out. Headwind: 1.90 out. **The return is always at 2.50** | 0.6 (235), mag 0.6 (135). Static 1 |
| 3 | **Downdraft** (magic, one) | Leaps straight up, both fans overhead, and beats them down together | A column of wind hammers them flat: dust blown out in a ring, their hair and cloth pressed down | 2.20. The wind doesn't matter | 1.1 (425). Slow 1 |
| 4 | **Turn the Wind** (cunning, each of them) | A slow full turn on one foot with both fans held out. The streamers swing round with her | The ash in the air changes direction across the whole stage. A light gust brushes each fighter | 1.50, 1.95, 2.40 | 0.25 each (95). The wind is flipped |
| 5 | **Needle Wind** (magic, the row) | Holds one closed fan out level like a pointer, sights along it with one eye shut, and snaps it open | One straight, thin line of wind that threads the row **the way the wind blows**: nearest first in tailwind, farthest first in headwind. It tugs each fighter's hair and cloth hard as it passes through, and a pale ring opens where it leaves the last one | 1.60, 2.30, 2.80 (it catches on the first one it reaches) | 0.45 each (175) |
| 6 | **Thunderclap Fans** (magic, one) | Rubs the two fans together, pulls them apart, and claps them shut at arm's length toward them | Lightning stretches between the fans as they part. The clap sends a flat white ring and a bolt | 1.90. The wind doesn't matter | mag 1.1 (250). Static 2 (shock) |
| 7 | **Leaf on the Wind** (cunning) | She goes loose and lets the wind carry her, drifting and turning | Her outline trails pale after-shapes | No blow of its own | For one turn weapons miss her far more often (Evasion +40), and a miss is answered at once with a fan slap (0.5; 195). Spells and arrows hit as usual |
| 8 | **Needle Rain** (physical, one) | Flicks the steel ribs out of one fan with five snaps of the wrist | Five thin bright needles. Each sticks in the ground or the guard with a glint | Tailwind: 1.20, then every 0.26. Headwind: 1.40, then every 0.34 | 0.2 each (80) |
| 9 | **Kite Pass** (magic, the row) | Opens the kite on her back, runs, lifts off and flies one pass over the row, trailing a line | A bolt runs down the line onto each fighter as she passes over them | Tailwind: 2.00, 2.50, 3.00. Headwind: 2.20, 2.80, 3.40 | mag 0.55 each (125). Static 1 each |
| 10 | **Cyclone Waltz** (physical, the row) | Spins along the whole row with both fans open, turns at the end, and claps both fans on the middle fighter on the way back | A ribbon of wind winds round the row behind her. The clap flashes white | 1.50, 1.95, 2.40, and the clap at 3.10 | 0.4 each (155), the clap mag 0.6 (135) |
| 11 | **Stoop** (physical, one; after half) | From the air, she folds the kite and falls on them fans first, then opens it and is lifted away | A white streak down; a ring of dust; ribbons trailing back up | 2.00 | 0.9 (350) |
| 12 | **Signature: The Sky Opens** (first turn at 60% or below, then every fifth turn) | The camera pushes in. She throws both fans up. They multiply into a great wheel of fans turning in the sky. She conducts it: the wind flips three times, and each time a row of fans comes down, one on each fighter. She catches the last two fans, and lightning comes down between them in slow motion onto one fighter | The cloud opens round the wheel. Fans fall as white streaks and stand in the ground afterwards. The last bolt lights the whole stage white-blue | Three waves, one beat per fighter. Wave 1 (tailwind): 0.45 s apart. Wave 2 (headwind): 0.60 s apart. Wave 3 (tailwind): 0.45 s apart. The streamers flip 0.9 s before each wave. Then the bolt | 0.3 each (115). The bolt mag 1.4 (320), Stun 1 (shock) |

**Mind:** opens with Thrown Fan, so "the return is always the same" is learned first. Turn the Wind about every third
turn, never twice running. Leaf on the Wind when two or more melee fighters are on the stage.
**Auto-battle:** reads the wind for its guard timing; uses spells and arrows into Leaf on the Wind.

### 2.3 The Brood Tamer and her drake (act 3)
Built 2026-12-12 with look B, the Bone Hood and the Hound. The numbers below are the first draft; the real ones are in
js/foes/tamer-moves.js.

**Tamer:** HP 2,800 [7,000] · STR 46 [133] · DEF 14 · RES 18 · SPD 28 · EVA 15 · stagger 30. Weak: frost.
**Drake:** HP 5,200 [13,000] · STR 64 [186] · DEF 26 · RES 16 · SPD 20 · stagger 50. Weak: frost, water. Resists: fire.
**Look (three options to draw):** a wiry woman in scale leathers with a long whip and a hooked goad. Beside her, on a
heavy chain, a half-grown drake: three times a whelp's size, no wings to speak of yet, a furnace of a chest. Dark
bodies, one accent each: her whip's tip glows; his chest glows.
**Idea:** a circus act that is also a fight. She commands and he does it.
**Moves like:** she is all snap and show, playing to a crowd that isn't there. He strains at the chain and watches
her hand. Idle: she tosses him a scrap; he catches it.
**Sounds:** whip cracks (clean, loud, countable), her whistle, the chain, his furnace breathing.

**Their rule: the command.** While the chain holds, the drake never moves without her order, and the order is the tell.
- **One crack:** Snap. **Two cracks:** Furnace Breath. **Three cracks:** Tail Hammer. **A long whistle:** Wing Slam.
- The cracks come 0.3 s apart at the very start of his move, before his body moves at all.
- If she is Stunned, Silenced or asleep on his turn, he gets no order: he does nothing but growl.
- **At half health (whichever of them gets there first) the chain snaps.** There are no more orders. He fights on his
  own with three new moves and only his body to read; she loses Goad Hook and Ember Treat and gains Whip Dance. Both
  idles change: he prowls, she backs away from him.

| # | Move | Who | How it moves | Effects | Lands at, and the tell | Damage, and if not blocked |
|---|---|---|---|---|---|---|
| 1 | **Lash** (physical, one) | Tamer | Two cracks of the whip at them, forehand and backhand, a full turn of the body between | The whip tip draws two bright S-curves. Each crack is a small white pop | 1.00, 1.34 | 0.4 each (120) |
| 2 | **Fire Whip** (magic, the row) | Tamer | She flicks the whip through the drake's open mouth and it comes out burning. One long lash along the row | A rope of fire, one body, that unrolls along the row and leaves a burning line that fades | 1.60, 2.05, 2.50 | 0.45 each (135). Burn 1 |
| 3 | **Goad Hook** (cunning, one; chained only) | Tamer | Hooks them by the ankle with the goad and drags them to the drake's feet | A scrape line on the ground. A "Marked" icon | 1.40 | 0.3 (90). Marked: the drake's next move is at them and does 25% more |
| 4 | **Ember Treat** (cunning; chained only) | Tamer | Throws him a coal. He catches it | His chest lights | No blow | The drake heals 6% and is Stoked (next fire move 30% more) |
| 5 | **Hoop** (physical, one) | both | She lights a hoop on the whip's end and holds it out. He jumps through it onto them | He comes through the hoop wearing its fire. A ring of flame is left turning in the air | 2.30. Tell: the hoop is steady for 0.4 s before he jumps | Drake 1.1 (465). Burn 1 |
| 6 | **Snap** (physical, one; one crack) | Drake | Lunges to the end of the chain and snaps, then is hauled back by it | Embers spill from his jaws; the chain goes tight with a clang | 1.40 | 0.8 (340) |
| 7 | **Furnace Breath** (magic, one; two cracks) | Drake | Braces, chest swelling, and breathes on one of them | A thick stream, one body, pulsing four times, hotter (whiter) each pulse | 1.80, 2.10, 2.40, 2.70 | 0.3 each (125). Fourth: Burn 2 and a burning place |
| 8 | **Tail Hammer** (physical, one and the two beside; three cracks) | Drake | Turns his back, lifts the clubbed tail high, and brings it down | A crack in the ground and a ring of dust and coals that reaches the fighters beside | 2.40, then the ring at 2.85 | 1.2 (505), the ring 0.3 each (125) |
| 9 | **Wing Slam** (magic, the row; a whistle) | Drake | Opens his half-grown wings and slams them shut in front of him | A wall of hot air and grit crosses the row | 1.90, 2.35, 2.80 | 0.45 each (190). Slow 1 |
| 10 | **Rampage** (physical, the row; unchained) | Drake | Runs the length of the row with his head down, dragging the broken chain | The chain throws sparks behind him and whips each fighter a beat after his body misses them | 1.60, 2.05, 2.50 | 0.5 each (210) |
| 11 | **Molten Spit** (magic, one; unchained) | Drake | Hacks, rears back and spits a glob in a high arc | A glowing glob with a shadow. It lands as a pool of fire that stays | 2.00 | 0.7 (295). Burn 2. Leaves a burning place |
| 12 | **Thrash** (physical, one; unchained) | Drake | Takes the broken chain in his jaws and whips it with three shakes of his head | Three heavy arcs of chain, each throwing links of light | 1.30, 1.70, 2.10 | 0.4 each (170) |
| 13 | **Whip Dance** (physical, one; unchained) | Tamer | Frightened and furious: five lashes with no show in them, the last two slower and harder | Five curves, each brighter. The last leaves a hanging line | 1.00, 1.25, 1.50, 1.90, 2.30 | 0.3 each (90), the last two 0.45 (135) |
| 14 | **Signature: Burn It All** (her second turn, then every fifth, while the chain holds) | both | The camera pushes in. She runs up his back and stands on his shoulders, whip in the air. He runs the row breathing fire. She cracks the whip over each fighter as they pass. At the end he turns, jumps, and comes down on one of them in slow motion, with her riding | A carpet of fire unrolls along the row. Each crack is a white pop over a fighter's head, a beat before the fire reaches them. The landing is a crater and a ring | Each fighter gets two beats: her crack, then the fire 0.35 s after. Fighters are 0.9 s apart. Then the landing | 0.35 each (150). The landing 1.3 (550) |

**Mind:** chained, she alternates her own moves with ordering him; she never gives the same order three times
running. Unchained, he prefers whoever is Kindled (the act's rule).
**Auto-battle:** counts the cracks. Stuns or Silences her on his turn when it can. Decides which of them to push to
half first (the Tamer, so he comes loose while she is nearly down).

### 2.4 The Ash Mother (act 1)
**Stats:** HP 5,800 [14,500] · STR 60 [174] · DEF 14 · RES 18 · SPD 28 · EVA 25 · stagger 40. Weak: water. Resists: fire.
**Look (three options to draw):** the jackals' mother, the size of a horse: lean, long-eared, one ear torn, a mane of
standing ash that never settles. Dark body, one accent: ember eyes.
**Idea:** the jackals' trick, grown up. There is never just one of her.
**Moves like:** a slow, low walk with her head under her shoulders; then very fast. Idle: she yawns and a copy yawns a beat later.
**Sounds:** a deep yip-laugh, answered by thinner ones; ash bursting; coals hissing.

**Her rule: three of her.** She splits into herself and two ash copies and shuffles them.
- **The real one has lit eyes, a shadow and the torn ear.** Copies have dark eyes and no shadow. Always.
- In her moves, each one of her arrives on its own beat. A copy's blow is real but small.
- Any blow on a copy bursts it. An attack spent on a copy is wasted.
- **At half health** she makes four copies (Five of Her replaces Split), her mane burns, and her idle becomes a prowl
  with all of them circling.

| # | Move | How it moves | Effects | Lands at, and the tell | Damage, and if not blocked |
|---|---|---|---|---|---|
| 1 | **Split** (cunning) | She shakes from nose to tail. Two copies step out of her sides. A cloud goes up, and three of her trot out of it to three places | The cloud is thick for one second. Each copy trails a little falling ash | No blow | Two copies stand |
| 2 | **Three Fangs** (physical, one) | Every one of her runs in at the same fighter, one after another, each from a different angle, and peels away | Copies burst into ash on contact. The real one's pass leaves a line of sparks | 1.30, 1.70, 2.10. The order changes; the lit eyes say which beat is hers | Hers 0.8 (325). A copy's 0.25 (100) |
| 3 | **Pyre Howl** (magic, the row) | She plants her feet, head straight up, and howls | A pillar of fire, one body, rises under each fighter in turn. Her mane streams upward with each | 1.70, 2.30, 2.90 (one pillar for each breath of the howl) | 0.45 each (185). Burn 1 |
| 4 | **Ember Eyes** (magic, one) | She lowers her head and stares. Her eyes brighten until they throw two beams, which she sweeps across them and back | Two thin lines of light that leave a glowing scratch on the ground | 1.40, 1.80 | 0.4 each (165). Burn 1. (Only the real one can do it, so it gives her away) |
| 5 | **Ash Burial** (cunning, one) | She turns and digs with all four legs, throwing a wave of ash over one of them | A grey wave that settles round them to the waist | 1.60 | 0.4 (165). Slow 2, and they can't be swapped until their next turn |
| 6 | **Circle Hunt** (physical, each of them) | All of her run a ring round the party. One darts in at each fighter | A ring of dust round the whole party. Each dart is a short streak | 1.50, 1.95, 2.40 | Hers 0.5 (205). A copy's 0.25 (100) |
| 7 | **Fire Triangle** (magic, one) | All of her run past one fighter on three crossing paths, tails in the embers, and stop at three corners round them. The real one barks | Three lines of fire that make a triangle round the fighter. Each flares as it is drawn. On the bark the whole triangle goes up | 1.60, 2.00, 2.40 (each line passing them), 3.20 (the triangle). The order changes; hers is the brightest line | A copy's line 0.25 (100). Hers 0.5 (205). The triangle 0.8 (325). Burn 2 |
| 8 | **Smoke Swap** (cunning) | She and her copies run through one another in a burst of ash and come out in new places | The cloud, a second of nothing, then three shapes | No blow | Places shuffled. She acts sooner (Haste 1) |
| 9 | **Coal Rain** (magic, each of them) | All of her dig like the small jackals, twice | Coals in high arcs with shadows, one for each fighter, then again | 1.40, 1.85, 2.30, then 3.00, 3.45, 3.90 | 0.3 each (120) |
| 10 | **Five of Her** (cunning; after half) | As Split, with four copies | The cloud covers the whole enemy side | No blow | Four copies stand. Their eyes glow dimly now; the shadow and the ear still tell |
| 11 | **Signature: The Whole Pack** (first turn at 60% or below, then every fifth turn) | The camera pushes in on her howl. Ash lifts off the whole stage and becomes a dozen jackals running a ring round the party. They come in strings, one string for each fighter. She comes last, in slow motion, at one of them | The ring is a blur of grey bodies with one pair of lit eyes in it, which the camera follows. Each ash jackal bursts on contact. Her own landing throws a ring of fire | Each fighter: three beats 0.40 s apart, fighters 0.9 s apart. Then her | 0.2 each (80). Hers 1.4 (570) |

**Mind:** Split first. She re-splits when both copies are gone. Never the same move twice running.
**Auto-battle:** aims only at the lit eyes; uses row attacks to burst copies.

### 2.5 The Ash Painter (act 1)

**Built and approved 2026-12-13.** Look B, The Banner Back. Left out, because the Ink Master got there first: the seal, the painted beast and the scroll. His pictures are on three cloths he tears off his back. Ultimate: Crossed Out. The numbers are the ones in js/foes/ashpainter-moves.js.
**Stats:** HP 5,200 [13,000] · STR 50 [145] · MAG 85 · DEF 16 · RES 24 · SPD 24 · stagger 38. Weak: water, wind. Resists: fire.
**Look (three options to draw):** a tall figure in a paint-stained robe with the sleeves tied back, carrying a brush
as long as a spear, its head a smouldering bundle. A pot of embers at the hip, a carved seal on a cord. Dark body, one
accent: the brush tip.
**Idea:** he paints the fight. Every stroke hangs in the air or on the ground for a moment as glowing ember paint,
then catches.
**Moves like:** calm, exact, whole-arm strokes; he steps back to look at his work. Idle: he holds the brush up at
arm's length and squints past it at one of them, measuring.
**Sounds:** a wet brush drag, a soft "whump" as a stroke catches, the knock of the seal.

**His rule: the painted line.** He can paint a glowing line on the ground joining two fighters (a "Joined" icon on both).
- While they're joined, what one of them takes, the other takes half of.
- **A perfect block by either one breaks the line.** So does swapping either one out.
- **At half health** he snaps the brush across his knee and paints with one half in each hand. A line can now join all
  three, Broad Stroke becomes Cross Stroke, and his idle is quicker and messier.

| # | Move | How it moves | Effects | Lands at, and the tell | Damage, and if not blocked |
|---|---|---|---|---|---|
| 1 | **Join** (cunning, two) | He runs past two fighters with the brush on the ground behind him, and flicks it up at each | A glowing line left on the ground from one to the other, pulsing slowly | 1.50, 1.95 (the flicks) | 0.2 each (70). The two are Joined |
| 2 | **Broad Stroke** (physical, the row) | One long, level stroke through the whole row, his body turning with it | The stroke hangs as a band of ember paint for a blink, then catches from one end to the other | 1.60, 2.05, 2.50 | 0.45 each (155) |
| 3 | **Downstroke** (physical, one) | He jumps, brush overhead in both hands, and paints one line from the top of the screen to the floor | A tall vertical stroke that catches top to bottom. It leaves a burning line that fades | 2.00 | 1.0 (340) |
| 4 | **Dot** (magic, one) | Three quick dabs at the air in front of him | Three ember dots hang where he dabbed, then fly at them one by one | 1.10, 1.40, 1.70 | mag 0.4 each (90) |
| 5 | **Circle** (magic, one) | He walks one turn round them with the brush on the ground, and steps back | A painted ring round them. It brightens and goes up as a ring of fire | 1.40 (the brush passing), 2.20 (the ring) | 0.3 (100), mag 0.9 (200). Burn 2 |
| 6 | **Painted Beast** (magic, one) | Four strokes in the air: a back, a head, legs, a tail. He taps it with the brush end. It peels off and runs through them | A beast of ember lines, flat as a painting, that bursts into loose strokes on contact | Strokes at 0.80, 1.10, 1.40, 1.70 (no blow). It lands at 2.30 | mag 1.2 (265) |
| 7 | **Splatter** (magic, each of them) | He loads the brush in the pot and flicks it overarm | Drops of ember paint in arcs, one landing on each fighter | 1.50, 2.05, 2.60 | mag 0.4 each (90). Blind 1 |
| 8 | **Seal** (cunning) | He stamps the carved seal on the ground at his own feet | A square red sign that glows under him | No blow | His next painted move is done twice |
| 9 | **Blot** (cunning, one) | The flat of the brush across them, like slapping paint on a wall | A black smear and a puff of ash | 1.20 | 0.5 (170). Silence 2 |
| 10 | **Cross Stroke** (physical, the row; after half) | Two strokes with the two half-brushes, one going out along the row and one coming back, making an X | Two bands that catch one after the other | 1.60, 2.05, 2.50, then back at 3.10, 3.55, 4.00 | 0.35 each (120) |
| 11 | **Signature: The Whole Scroll** (first turn at 60% or below, then every fifth turn) | The camera pushes in. He unrolls a great scroll across the back of the stage and paints the party on it in a few strokes each. Then he strikes through each painted figure, and each strike lands on the real one. Last, he stamps the seal on the scroll, in slow motion | The scroll lights the stage from behind. Each painted figure is in that fighter's own colour. The seal sends a flash through every Joined line | Each fighter: three strokes 0.40 s apart, fighters 0.9 s apart. Then the seal, one beat each, 0.45 s apart | Strokes 0.3 each (100). The seal mag 1.0 (220) on each fighter still Joined, and nothing on anyone who isn't |

**Mind:** Join first, and again whenever no line stands. Seal before Painted Beast or Circle.
**Auto-battle:** puts its best blocker's guard on the joined pair; swaps one out if neither is blocking well.

### 2.6 The Cloud Eel (act 2)

**Built and approved 2026-12-13.** Triple Spit was dropped. Live Wire comes at half health. The ultimate, The Long Way Round, takes the signature's place. The numbers are the ones in js/foes/eel-moves.js.
**Stats:** HP 6,600 [16,500] · STR 56 [162] · MAG 88 · DEF 14 · RES 26 · SPD 24 · EVA 15 · stagger 46. Weak: frost. Resists: storm, water.
**Look (three options to draw):** a ribbon of a beast, far longer than the screen, that swims through the low cloud
at the top of the stage. Only its head and a loop or two of body hang down. Long whiskers, a frilled back. Dark body,
one accent: the bead of light that runs along it.
**Idea:** you can watch its lightning coming.
**Moves like:** slow, rolling, never straight. Idle: a loop of it slides through the cloud and its whiskers taste the air.
**Sounds:** a rising whine as the bead runs, a wet snap when it arrives.

**Its rule: the charge runs its length.** Its body hangs in one, two or three loops. Before each charged move, a bead
of light starts at its tail and runs along the body to its head. The blow lands when the bead arrives.
- **Each loop is 0.6 s of travel.** One loop: quick. Three loops: slow, and 25% stronger per extra loop.
- The bead is always in view, so the body is the timing bar.
- Breaking its stagger drops it out of the cloud, back to one loop.
- **At half health** its whole body sparks, it never has fewer than two loops, and Tail Whip becomes Live Wire.

Charged moves give three times: for one, two and three loops.

| # | Move | How it moves | Effects | Lands at, and the tell | Damage, and if not blocked |
|---|---|---|---|---|---|
| 1 | **Coil** (cunning, each of them) | It pulls another loop of itself down out of the cloud | Sparks shake off the new loop onto each fighter | 1.50, 1.95, 2.40 | 0.2 each (75). One more loop (three at most) |
| 2 | **Bead Bite** (physical, one; charged) | Its head hangs over them, jaws open, waiting. The bead arrives and it bites | The jaws light from inside as the bead reaches them. A white snap | 1.40 / 2.00 / 2.60 | 0.8 (300), more with loops. Static 1 |
| 3 | **Triple Spit** (magic, one; charged) | Three small beads run down it, one behind another. It spits each as it arrives | Three short straight bolts, each with a small star | First at 1.40 / 2.00 / 2.60, then two more 0.30 s apart | mag 0.4 each (90). Static 1 on the last |
| 4 | **Tail Whip** (physical, the row) | Its tail comes down out of the cloud at the far end and sweeps along the row | A long wet arc, drops flying off it | 1.50, 1.95, 2.40 | 0.45 each (170) |
| 5 | **Rain Ring** (magic, each of them) | It swims one full circle overhead | Rain falls in a ring round the party. Then the charge runs through the wet ground to each fighter | 1.80, 2.40, 3.00 | mag 0.5 each (110). Static 1 each |
| 6 | **Constrict** (cunning, one; charged) | It drops a loop round one fighter and lifts them. The bead runs. It squeezes | The loop tightens as the bead passes through it | The loop drops at 1.50. The squeeze comes 0.6 s later per loop | 0.3 (115), then 0.9 (340). Held: can't be swapped. Any hit on the Eel before the bead arrives makes it let go |
| 7 | **Cloud Dive** (physical, one) | Its head goes up into the cloud. A bulge travels along the cloud to above one fighter. It bursts down | The bulge lights the cloud from inside as it goes. Torn cloud follows the head down | 2.40. Tell: the bulge stops over them 0.4 s before | 1.1 (415) |
| 8 | **Whisker Lash** (magic, one) | Its two long whiskers crack like wires, one, two | Two thin bright lines with a pop each | 1.00, 1.30 | mag 0.45 each (100). Static 1 |
| 9 | **Discharge** (magic, each of them; only at three loops) | All three loops light at once and it goes rigid | A bolt drops from each loop onto a fighter. Then two loops slide back up into the cloud | 2.00, 2.45, 2.90 | mag 0.8 each (180). It is back to one loop |
| 10 | **Live Wire** (magic, the row; after half) | Tail Whip with the charge in it | The arc is white-blue and leaves forks standing for a moment | 1.50, 1.95, 2.40 | 0.45 each (170). Static 1 (shock) |
| 11 | **Signature: The Long Way Round** (first turn at 60% or below, then every fifth turn) | The camera pulls back. It stretches its whole body round the edge of the screen: up one side, across the top, down the other. The bead starts at the tail and runs the whole frame, faster and faster. As it passes over each fighter a fork drops. It reaches the head, which comes down on one of them in slow motion | The body frames the stage. The bead leaves a fading trail along it. The last bite lights the whole screen | A fork on each fighter as the bead passes, 0.9 s apart. Then the bite, when the bead arrives | mag 0.5 each (110). The bite 1.0 + mag 0.8 (555) |

**Mind:** Coil when it has one loop. Discharge as soon as it has three, unless its target is nearly down.
**Auto-battle:** times guards from the loop count; saves stagger damage for three loops.

### 2.7 The Thunder Knight (act 2)

**Built and approved 2026-12-13.** The rule is built as planned. Ultimate: The Storm Is Here. The numbers are the ones in js/foes/thknight-moves.js.
**Stats:** HP 7,200 [18,000] · STR 68 [197] · MAG 70 · DEF 34 · RES 12 · SPD 16 · stagger 56. Weak: earth. Resists: storm.
**Look (three options to draw):** a climber who never came down, still in full plate gone to rust, a two-handed sword,
a broken banner pole on the back. Scorch marks branch all over the armour like ferns. Dark body, one accent: the
white-blue light in the helm's slit.
**Idea:** he has been struck so many times that the storm follows him. You see the flash, and the blow comes with the thunder.
**Moves like:** slow, upright, every step a clank. He never hurries. Idle: he turns his helm up to the sky and waits.
**Sounds:** far thunder, rust grinding, a hum in the armour that gets louder as the storm comes in.

**His rule: count the thunder.** His thunder moves begin with a flash. The blow lands when the thunder does.
- **Far:** the thunder comes 1.5 s after the flash. **Near:** 1.0 s. **Overhead:** 0.5 s.
- The storm starts far. It comes in to near at two thirds health, and overhead at one third.
- The clouds at the back of the stage show it, and so does an icon. The gap is the same for every thunder move.
- **When it comes in** his idle changes: at near his armour hums and sparks; overhead it glows at the seams.

Thunder moves give three times: far, near and overhead.

| # | Move | How it moves | Effects | Lands at, and the tell | Damage, and if not blocked |
|---|---|---|---|---|---|
| 1 | **Thunder Cleave** (physical, one; thunder) | He raises the sword straight up. The flash. He holds. He brings it down with the thunder | The flash whitens the stage for a frame. The cut carries a bolt down with it and splits the ground | Flash at 1.00. Lands at 2.50 / 2.00 / 1.50 | 1.1 (500) |
| 2 | **Banner Strike** (magic, one; thunder) | He drives the broken banner pole into the ground beside them and steps back | The flash. The bolt takes the pole and jumps sideways into them | Flash at 0.80. Lands at 2.30 / 1.80 / 1.30 | mag 1.2 (215). Static 2 |
| 3 | **Rust Storm** (magic, each of them) | He beats his chest plate with a fist, three times | Rust flakes blow off him in a red-brown cloud with sparks in it, over each fighter in turn | 1.50, 1.95, 2.40 | 0.3 each (135). Weak 1 |
| 4 | **Iron Sweep** (physical, the row) | He drags the sword point in a full circle on the ground, turning with it | A fan of sparks off the ground, and a scored ring left behind | 1.70, 2.35, 3.00 (slow: the sword is heavy) | 0.45 each (205) |
| 5 | **Rolling Peal** (magic, each of them; thunder) | He points at each of them in turn. A flash each time. Then the thunders come in the same order | Each fighter's flash leaves a faint ring on them that closes as their thunder comes | Flashes at 0.80, 1.25, 1.70. Each lands one gap after its own flash | mag 0.6 each (105). Static 1 each |
| 6 | **Gauntlet** (cunning, one) | He catches their weapon arm in his gauntlet and holds on | The current runs out of his armour, up his arm and into them | 1.30 | 0.4 (180). Static 2, Slow 1 |
| 7 | **Sky Splitter** (magic then physical, one; thunder) | He levels the sword at them like a pointing arm and holds it there. The flash. With the thunder a bolt comes out of the sky into the blade and out of its point at them. He steps in behind it and cuts | The blade glows from hilt to point between flash and thunder. A straight lance of lightning. The cut drags a line of sparks | Flash at 1.20. The lance at 2.70 / 2.20 / 1.70. The cut 0.70 s later | mag 1.0 + 0.4 (360), then 0.5 (225) |
| 8 | **Lightning Rod** (cunning) | He kneels with the sword planted and his head bowed | Thin forks crawl over him and into the ground | No blow | For one turn, hitting him with a weapon gives the striker Static 2. His next thunder move does 30% more |
| 9 | **Visor Glare** (magic, one) | He turns his helm to look at them | A short bolt jumps from the slit | 0.90. No thunder: it's too close | mag 0.7 (125) |
| 10 | **Twice-Struck** (physical, one; thunder; only near or overhead) | Two flashes close together. Two cuts, each with its own thunder | The second flash is brighter. The cuts cross | Flashes at 1.00 and 1.40. Each lands one gap after its own flash | 0.7 each (320) |
| 11 | **Signature: The Storm Is Here** (when the storm comes overhead, then every fifth turn) | The camera pushes in. He holds the sword up and the cloud comes down onto the stage. He points at each fighter: for the first, the thunder is far; for the second, near; for the third, overhead. Then the sky strikes him, and he cuts through all of them in slow motion | The whole fight's lesson in one move: the gap shrinks from fighter to fighter. When he is struck his armour goes white | First fighter: 1.5 s after their flash. Second: 1.0 s. Third: 0.5 s. Then the cut, one beat each, 0.45 s apart | mag 0.7 each (125). The cut 0.9 each (410) |

**Mind:** Thunder Cleave first, with the storm far, so the long gap is learned first. Lightning Rod when two or more
melee fighters are on the stage.
**Auto-battle:** guards on the storm's distance, not on his arm.

### 2.8 The Hoard Keeper (act 3)

**Built and approved 2026-12-13.** Dropped: the pearls, the chest, the shield wall, the throne and the coin counting. Added: Called Back (its thrown swords come home through you), Molten Gold and Shell Roll. Ultimate: The Dragon's Share. The numbers are the ones in js/foes/hoard-moves.js.
**Stats:** HP 8,000 [20,000] · STR 66 [191] · DEF 36 · RES 20 · SPD 16 · stagger 60. Weak: storm. Resists: fire.
**Look (three options to draw):** a big, low, clawed cousin of the dragon that lives in a shell made of its hoard:
coins, cups, a crown or two, and the swords and shields of climbers who didn't come back, sticking out like spines.
Dark body, one accent: gold.
**Idea:** it fights by throwing its treasure at you, and it wants it back.
**Moves like:** heavy, sideways, dragging the shell; it stops to pick up anything it dropped. Idle: it counts coins
from one claw to the other and loses count.
**Sounds:** coins pouring, a cup rolling, the scrape of the shell, a pleased rumble when treasure comes back.

**Its rule: finders keepers.** Some of its moves throw treasure (marked "treasure" below).
- **A perfect block catches it:** the party keeps 6 gold for each piece, 60 at most in the fight (checked against a
  run's gold in plan 27, section 7; it was 15 with no limit).
- Three catches in one fight, and it leaves one more item behind when it falls.
- A piece that hits rolls back to it, and it heals 1%.
- **At half health** the shell cracks and gold spills over the whole floor. It gets faster (Speed 20), its idle becomes
  frantic scooping, and it gains Grasp.

| # | Move | How it moves | Effects | Lands at, and the tell | Damage, and if not blocked |
|---|---|---|---|---|---|
| 1 | **Coin Toss** (physical, one; treasure) | It flicks four coins off a claw, like skipping stones | Four spinning glints with short gold trails. A caught coin rings | 1.00, 1.28, 1.56, 1.84. Even beat | 0.2 each (85) |
| 2 | **Goblet Lob** (physical, the row; treasure) | It scoops three cups out of its shell and lobs them high | Three tumbling cups with shadows. Each lands with a clang and a spray of coins | 1.60, 2.10, 2.60 | 0.45 each (195) |
| 3 | **Old Blades** (physical, one) | It pulls a dead climber's sword out of its shell and throws it, spinning. Then another | Cold grey blades with no light in them. They stick in the ground and stay there for the fight | 1.50, 2.10 | 0.7 each (305). These can't be caught |
| 4 | **Gold Slide** (physical, the row) | It tips its shell forward and lets the hoard pour | A wave of coins runs along the row, knee deep, and drains away | 1.70, 2.15, 2.60 | 0.5 each (215). Slow 1 |
| 5 | **Crown** (cunning, one; treasure) | It sets a crown on one fighter's head, carefully. The crown is far too big | It drops over their eyes | 1.40 | 0.3 (130). Blind 2. Caught: 20 gold |
| 6 | **Shield Wall** (cunning) | It pulls three old shields round in front of itself | Three shields, each with a different faded crest | No blow | Protect 3 |
| 7 | **Chest Trap** (cunning, one) | It slides a chest across the floor to their feet. The lid opens by itself | The bump, then a burst of dragon fire out of the chest, one body | 1.20 (the bump), 2.00 (the fire) | 0.2 (85), 0.8 (350). Burn 2 |
| 8 | **Grasp** (cunning, one; after half) | It snatches at their belt with one quick claw | Coins fly from them to it | 1.30 | 0.4 (175). The party loses 15 gold and it heals 2% |
| 9 | **String of Pearls** (physical, one; the second is treasure) | It cracks a long string of pearls like a whip, wraps them and yanks. The string breaks | A white arc; then pearls scattering everywhere | 1.20, 1.70 | 0.4 (175), 0.5 (215) |
| 10 | **Idol Club** (physical, one) | It drags a gold statue out of its shell by the feet, hauls it round behind itself along the ground, and swings it up and over like a club | A furrow in the coins where it was dragged. A wide gold arc. The statue's head snaps off on the blow and bounces away | 2.40. Tell: the drag stops and it shifts its grip | 1.3 (565) |
| 11 | **Signature: The Dragon's Share** (first turn at 60% or below, then every fifth turn) | The camera pushes in. It climbs onto its gold throne on top of the heap, tips the shell forward, and the whole hoard pours out as a landslide that it rides down, sitting, like a sledge. The slide reaches each fighter in turn: the coin crest, then a chest tumbling in it. Last the throne itself, with the Keeper on it, slides into one of them in slow motion, and it hops off and bows | The stage is lit gold. The slide is one body of coins with a bright crest and things turning over in it (cups, a crown, a chest). The throne ploughs a wake and throws coins to the edges of the screen | Each fighter: the crest, then the chest 0.5 s after; fighters 0.9 s apart; all treasure. Then the throne, 1.2 s after the last | 0.3 each (130). The throne 1.4 (610) |

**Mind:** treasure moves more often while it is above half health; heavy ones after. Never the same move twice running.
**Auto-battle:** nothing special; it blocks as well as its timing allows and takes the gold.

### 2.9 The Scaled Lancer (act 3)

**Built and approved 2026-12-13.** Dragon's Roar was dropped, because two fights already end in a dragon's shape. Added: the rule of three breaths, Pin, and the ultimate, Sky of Lances. The numbers are the ones in js/foes/lancer-moves.js.
**Stats:** HP 6,400 [16,000] · STR 62 [180] · MAG 90 · DEF 22 · RES 22 · SPD 28 · EVA 10 · stagger 44. Weak: frost. Resists: fire.
**Look (three options to draw):** the best of the ash people who serve the dragon. Armour of shed scales over the
burnt coat, a horned helm with the clay mask under it,
a long lance with a hollow head, and three glowing vials of dragon's breath on the belt. A fire pot stands at the edge
of the stage. Dark body, one accent: the vials.
**Idea:** a lancer who jumps (the Final Fantasy dragoon's shape, our own design) and has borrowed fire in a bottle.
**Moves like:** light on the feet, lance always moving; he bounces on his toes before a jump. Idle: he taps each vial
in turn, counting them.
**Sounds:** a cork pulled, the roar through the hollow lance, the whistle of a long fall.

**His rule: three breaths.** He carries three vials (three icons). Each fire move uses one.
- **With none left he must Refill:** a whole turn kneeling at the fire pot, taking 30% more.
- So the party can always see how much fire he has left, and when his open turn is coming.
- **At half health** he drinks one instead of blowing it: his eyes and lance tip burn, his idle gets restless, and he
  gains Burning Jump.

| # | Move | How it moves | Effects | Lands at, and the tell | Damage, and if not blocked |
|---|---|---|---|---|---|
| 1 | **Jump** (physical, one) | He crouches and leaps out of the top of the screen. He comes down lance first, and springs back off it | The lance's shadow is a long line that shortens to a dot. A ring of dust | 2.40. Tell: the shadow is a dot 0.3 s before | 1.2 (490) |
| 2 | **Lance Wheel** (physical, the row) | He walks the row spinning the lance round his body, hand over hand | A turning disc of pale light with the lance head bright on its rim | 1.50, 1.95, 2.40 | 0.45 each (185) |
| 3 | **Breath Lance** (magic, one; one breath) | He bites the cork out of a vial, drinks, and blows through the hollow lance | A jet of fire from the lance tip, one body, in three pulses | 1.40, 1.74, 2.08 | mag 0.45 each (105). Burn 1 |
| 4 | **Fire Line** (magic, the row; one breath) | He runs past the row with the lance tip on the ground, breathing through it | A line lights behind him and flares under each fighter | 1.70, 2.15, 2.60 | mag 0.6 each (135). A burning place under the last |
| 5 | **Skewer Toss** (physical, one) | He hooks their guard with the lance's crossbar and flips them over his head | A wide arc with the fighter on the end of it | 1.50 | 0.8 (325). Slow 1 |
| 6 | **Double Jump** (physical, one, then another) | A Jump onto one fighter. He bounces straight back up off the hit and comes down on a second | Two shadows, one after the other. The second has its own ring | 2.20, then 3.40 | 0.9 each (370) |
| 7 | **Dragon's Roar** (magic, each of them; one breath) | He drinks and roars, head thrown forward | The breath comes out in the shape of a dragon's open jaws and passes over each of them | 1.60, 2.05, 2.50 | mag 0.4 each (90). Their next turn comes later |
| 8 | **Refill** (forced, with no breaths) | He backs to the fire pot, kneels and holds the three vials in the flame | The vials light one by one | No blow | Three breaths again. He takes 30% more this turn |
| 9 | **Pin** (cunning, one) | He throws a short spear from his back through their cloak into the ground | The spear stands quivering | 1.10 | 0.3 (125). Pinned: can't be swapped, and his next Jump is at them for 25% more |
| 10 | **Burning Jump** (physical and magic, one; one breath; after half) | A Jump with fire pouring off him all the way down | He falls as a streak of fire. The landing leaves a burning place | 2.40 | 1.2 + mag 0.5 (605) |
| 11 | **Signature: Sky of Lances** (first turn at 60% or below, then every fifth turn; uses every breath he has) | The camera pushes in. He drinks all his vials at once and jumps so high the camera follows him above the ash. He throws the lance down. It splits into lances of fire, one string for each fighter. He rides the last one down himself, in slow motion | Above the ash it's quiet and the wound is close. Each fire lance has a ring closing under it | Each fighter: two beats 0.40 s apart, fighters 0.9 s apart. Then him | mag 0.4 each (90). His landing 1.5 (615). He has no breaths after, so his next turn is Refill |

**Mind:** fire moves early, then jumps; he never uses his last breath unless his target is under half health or it is
time for Sky of Lances.
**Auto-battle:** counts his breaths and saves its big turn for Refill.

---

## 3. Bosses

### 3.1 The rival, duel 2 (act 1): the hero alone
**Stats (nothing multiplied, it's a duel):** HP 14,000 · STR 96 · MAG 40 (his ember) · DEF 26 · RES 20 · SPD 32 · stagger 48. Resists: storm.
(Duel 1 was HP 9,000, STR 76. The stand-in in the game now is 13,500 and 95.)
**The story of the fight (plan 12):** even. He stops joking halfway. Afterwards he sits at the party's fire.
**His element stays gold lightning,** and his way stays his: flash steps, flips, thrown crescents, called names.

**Kept from duel 1:** he parries cuts that are out of time, answers a sloppy string with Spark Snap, and holds a pose
after each string that is a real opening.

**New rules for duel 2:**
1. **He remembers.** At the start he names the skill the hero used most in duel 1 and parries it, in time or not,
   the first three times it is used. ("That one again? I practised.")
2. **His ember fights too (from 50%).** A second blade of gold lightning hangs in the air on the far side of the hero.
   It has its own place in the turn order and one move of its own, and it joins him for Twin Suns. Breaking his stagger
   puts it out until he recovers.
3. **Sometimes he lies (from 50%).** He calls one move's name and does another. **His stance never lies.** Each move
   starts from its own pose (the game already has poses A to D), so the eyes are right and the ears are wrong. The
   first lie is always a duel 1 move called as another duel 1 move, so the player has seen both.
   **After the first lie, the party calls it out from the side** (your idea), which is how the rule is taught. Draft
   lines, in their voices: MAGE: "Wait, that wasn't Skylark!" · RIVAL: "Keep up." Later lies get no line.
4. **Halfway, he stops joking.** At 50%: no banner, shorter calls ("Cross." "Skylark."), the sword twirl leaves his
   idle, and he wipes his mouth with the back of his hand. Then Starfall Waltz.

**Repeating moves** (already built; damage is at the new Strength):

| # | Move | What it is | Lands at | Damage |
|---|---|---|---|---|
| 1 | **Lightning Cross** | Two flash-step passes, then the cross he left goes off | 0.62, 1.26, 1.88 | 125, 125, 210 |
| 2 | **Crescent Fang** | Three crescents thrown off the blade | 1.30, 2.06, 3.56 | 110, 110, 230 (Stun, shock) |
| 3 | **Skylark** | A flip cut over the hero, then a moonsault | 1.06, 1.68 | 170, 170 |
| 4 | **Half Moon** | A fake at 0.62, a spinning ring cut, a plunge | 1.36, 1.98 | 180, 160 |
| 5 | **Heartstopper** | Close up: a flick, a thrust, the light let go | 1.20, 1.86, 2.24 | 85, 210, 170 (Stun, shock) |
| 6 | **Sunbreak** | A line of fire on the floor, then a pillar twice | 2.30, 2.90 | 210, 130 |
| 7 | **Spark Snap** | The finger-snap bolt that answers a sloppy string | 0.56 | 165 |
| 8 | **Three-Star Cut** | Built for duel 1 and never used: a four-cut string that draws three stars | 0.78, 1.24, 2.16, 2.84 | as its move data |
| 9 | **Sunfall** | Built and never used: one huge falling cut | 2.86 | 385 |
| 10 | **Starfall Waltz** | His duel 1 ultimate. Now it comes at 50%, as the moment he gets serious | 2.80, 3.30, 3.70, 4.02, 4.34, 5.60 | 115 x5, then 445 (Stun, shock) |

**New moves** (eight; each is called out loud, as always):

| # | Move | How it moves | Effects | Lands at, and the tell | Damage, and if not blocked |
|---|---|---|---|---|---|
| 11 | **"COMET TAIL!"** (physical) | He runs a huge curve out to the edge of the screen and back, slides in low under the hero's guard with a rising cut that carries him into the air, and comes down with a turning heel-drop cut. He lands with his back to the hero and points behind him without looking. The trail he ran catches up | A gold streak follows his whole run and keeps coming after he stops. It arrives as a third blow, a bolt along the ground | 1.60 (rising), 2.10 (falling), 2.70 (the tail). Tell for the tail: he points | 0.6 (135), 0.7 (160), 0.5 + mag 0.3 (145) |
| 12 | **"KINGFISHER!"** (physical) | He throws his sword spinning straight up, out of the top of the screen. He hits the hero twice with the scabbard, quick and rude. The sword comes down, he catches it without looking and cuts down in one motion | A gold glint in the sky where the sword is, falling. A star on the catch. A wide gold arc | 0.90, 1.20 (the scabbard), 2.20 (the catch and cut). Tell: the glint | 0.3 each (70), 1.0 (225) |
| 13 | **"THUNDER ROAD!"** (magic) | He walks backwards away from the hero dragging his sword tip, drawing a line on the ground. He sheathes the sword. The line lights from his end. Bolts walk up it toward the hero. Then he rides it in | A gold line. Three bolts on the line, each closer, each louder. The fourth is on the hero. He arrives as a flash along the line | Bolts at 1.20, 1.50, 1.80 (on the ground, no blow), 2.10 (on the hero). He arrives at 2.50. Even beat, then a longer gap | mag 0.9 + 0.3 (160), 0.9 (205) |
| 14 | **"YOUR MOVE!"** (cunning) | He drops into the hero's own stance, grinning, and throws the hero's first sword string back at him: the same cuts, the same gaps | His version has gold trails where the hero's are fire. He ends it in the hero's own finish pose, held a beat too long, on purpose | 0.56, 0.96, 1.48: the hero's Three Cuts exactly (moves.js `heroChain`). The player already knows this rhythm from the other side | The hero's own scaling (1, 1, 1.6) at the rival's Strength, about 110, 110, 180 |
| 15 | **"BIRDCAGE!"** (magic) | He stabs the sword into the ground and leans on the pommel. Bolts come up out of the ground in a ring round the hero and step inward three times. He pulls the sword out and the cage shuts | Gold bars of lightning, with a faint dome joining their tops. Each step in is a flash. The shut is a white burst | 1.50, 2.00, 2.50 (the steps), 3.30 (the cage shuts). Tell: his hand going to the hilt | mag 0.7 each (70), 0.9 + mag 0.5 (255). The last: Stun (shock) |
| 16 | **Ember's Cut** (magic; his ember's own turn, from 50%) | The hanging blade draws back on its own, turns once and cuts through the hero from behind | A pulse runs along the blade before it moves. A gold line through the hero, a ring where it stops | 1.30. Tell: the pulse, 0.5 s before | mag 1.2 (125) |
| 17 | **"TWIN SUNS!"** (physical and magic; from 50%) | He and his ember stand either side of the hero and trade blows on an even beat: him, ember, him, ember. Then both at once | His cuts are gold arcs from the front; the ember's are gold lines from behind. The last makes a cross of light | 1.40, 1.90, 2.40, 2.90 (every half second), then both at 3.60 | 0.45 (100) and mag 0.9 (95), twice. The last 0.8 + mag 0.6 (240) |
| 18 | **"HEAVEN'S APPLAUSE!"** (ultimate, once, at 20%) | The sky goes dark gold. He salutes with the sword. A flash-step flurry from every side, in three bursts: three cuts, three cuts, two cuts. He lands in front of the hero and takes a deep bow, as if to a crowd. The last bolt comes down on the hero while he is still bowing | The camera comes in and the fight clock slows for each burst. Each cut leaves a gold line; lightning claps down round the stage in time with them. At the bow everything is still. Then one bolt as wide as the hero | Cuts at 3.00, 3.30, 3.60; 4.20, 4.50, 4.80; 5.40, 5.70. The bow at 6.60. The bolt at 7.20. Tell for the bolt: he bows | 0.4 each (90). The bolt 1.6 + mag 0.8 (440), Stun (shock) |

**His order:** Lightning Cross first, as in duel 1 (so the player feels how much faster the rest is). Above 50%: the
old moves plus Comet Tail, Kingfisher, Thunder Road and Your Move. At 50%: he stops joking, Starfall Waltz, and from
then the ember, the lies, Birdcage and Twin Suns. At 20%: Heaven's Applause, once. Never the same move twice running.
**Why it's fair:** every new move has one rhythm and a tell that is part of the show (the pointing, the glint, the
walking bolts, the bow). The lie can always be read from his stance. Your Move is a rhythm the player has pressed a
hundred times.
**Auto-battle:** reads the stance, not the call; stops using the remembered skill until he has parried it three times.

### 3.2 The Hunter's nest (act 2): all five
**Stats (stage 2):** HP 16,000 [40,000] · STR 52 [151] · MAG 80 · DEF 18 · RES 24 · SPD 30 · EVA 15 · stagger 60. Weak: storm. Resists: frost.
(As an ambusher in area 1 she is HP 1,900, STR 33.)
**Where:** her nest, a crag ringed by her own storm. Whole trees woven into it, old swords and shields among them
(earlier climbers). The cloud turns slowly round the stage like a wall.
**Her body keeps score** (plan 12): the cut over one eye from the shrine, and a scar for every time this player
drove her off.

**Her rules:**
1. **The storm wall shows her.** When she goes into the cloud, lightning inside it shows her shape. Each flash shows
   her nearer and on the side she will come from. Three flashes, then she is out.
2. **Stage 1 is a loss on purpose** (plan 15). Her blows get 20% stronger each round and the wind keeps pushing the
   party's turns back. Playing well makes it last longer. It ends with The Storm Comes Down. There's no "run over":
   the ember speaks, and all five get up Kindled at half health.
3. **Stage 2: a Kindled block brings her down.** When a Kindled fighter blocks one of her dives perfectly (Out of the
   Storm, Skyfall, False Dive, Thunder Wall, Reckoning), she is knocked out of the air: on the ground for two of her
   turns, taking 30% more. This is how the fight teaches Kindle and timing together.
4. **She marks who hurt her most** (The Marked One, below): a whole turn of warning.
5. **Rhythm volleys are her family's** (the Duskwings), so she has the grand one.

**Kept moves** (built; each gets storm effects it doesn't have yet):

| # | Move | What it is, and the new effects | Lands at | Damage, and if not blocked |
|---|---|---|---|---|
| 1 | **Out of the Storm** | Her arrival, a stoop out of the cloud. New: the cloud is dragged down behind her in a funnel, and a ring of rain lifts off the ground | 1.90 | 1.0 (350) |
| 2 | **Talon Rake** | Two quick rakes and a clutch. New: each talon draws a white-blue line that hangs for a moment | 1.30, 1.56, 2.36 | 0.45, 0.45, 0.8 (155, 155, 280) |
| 3 | **Tail Lash** | A sweep and an upward flick. New: a trail of rain off the tail | 1.62, 2.06 | 0.6, 0.55 (210, 190). Slow 1 |
| 4 | **Wing Buffet** | Three wingbeats along the row. Respaced so each fighter has their own beat. New: curtains of rain driven flat | 1.60, 2.05, 2.50 | 0.42 each (145). Slow 1 |
| 5 | **Snatch** | She takes someone from the back and carries them off | 1.48 (a block in time and she misses) | 0.25 (85). Carried off |
| 6 | **Let Fall** | She drops them | 1.75 | 0.7 (245) |
| 7 | **Storm Call** | Three cries, three bolts | 0.78, 1.44, 1.80 | about 115, 115, 145. Slow 1 on the last |
| 8 | **Skyfall** | The climb out of the top and the fall | 2.50 | 1.25 (435) |
| 9 | **False Dive** | Looks like Skyfall; comes from the other side | 2.70 | 0.85 (295) |

**New moves:**

| # | Move | How it moves | Effects | Lands at, and the tell | Damage, and if not blocked |
|---|---|---|---|---|---|
| 10 | **Thunder Wall** (cunning, one) | She rows backwards into the cloud wall and is gone. The cloud lights three times from inside. She comes out of it where the last flash showed her, low and flat, wings swept back | Her whole shape, black against white, bigger in each flash and on the side she'll come from. She bursts out trailing torn cloud | Flashes at 1.00, 1.60, 2.20. She lands at 2.80, the fourth beat | 1.1 (385) |
| 11 | **Mother's Volley** (magic, one; under 50% a second fighter straight after) | She hangs in the air and throws four feathers with four wingbeats, on a rhythm. The feathers hang in the wind, lit. Then they fire in the same rhythm | Each feather is a white-blue point with a thin tail, humming. Each one fired is a straight line and a small star | Set at 0.80, 1.20, 1.80, 2.20 (short, long, short). Fired at 3.00, 3.40, 4.00, 4.40 | 0.3 each (105). Static 1 on the last |
| 12 | **Forked Sky** (magic, the row) | She screams at the cloud above. A spark runs along the underside of the cloud and stops over each fighter in turn | One fork drops from the spark each time it stops, with its own ring closing below | 1.80, 2.50, 3.05 (the spark runs, stops, runs) | mag 0.7 each (140). Static 1 each |
| 13 | **Eye Wall** (cunning, each of them) | She flies one full ring round the stage, low, dragging the cloud wall inward with her wingtip | The storm wall closes in toward the party and rain goes sideways. It eases back out over two turns | 1.60, 2.05, 2.50 | 0.3 each (105). Slow 1, and their next turn comes later |
| 14 | **Nest Toss** (physical, one, then the two beside) | She lands on the nest, rips a whole dead tree out of it with her feet, carries it up and lets it go | A long shadow that turns as the tree turns. It breaks on them: a burst of splinters reaches the fighters beside | 2.80 (the tree), 3.25 (the splinters) | 1.3 (450), 0.3 each (105) |
| 15 | **Thunder Feathers** (magic, one) | Her wings charge. Four hard wingbeats, left, right, left, right, each firing a bolt along the line of her flight feathers | The wing lights from shoulder to tip before each beat. Bolts come from alternate sides | 1.40, 1.75, 2.10, 2.45. Even beat | mag 0.45 each (90). Static 1 on the last |
| 16 | **The Marked One, then Reckoning** (cunning, then physical) | She turns her scarred eye on whoever hurt her most since her last turn and holds the look. On her next turn she climbs and comes down on that fighter and no one else | The eye scar glows red. A red eye icon sits on the marked fighter for the whole round. Reckoning's dive trails red through the white-blue | The look: no blow. Reckoning: 2.20 | 1.4 (490). Swapping the marked fighter out makes her miss and land badly (she is open for a turn) |
| 17 | **Brood Call** (cunning, once, at 60% in stage 2) | She throws her head back and calls. Two Duskwings come out of the cloud wall | Their shapes show in a flash first, small beside hers | No blow | Two Duskwings join. They leave if she is brought to the ground |
| 18 | **The Storm Comes Down** (stage 1's end; scripted) | She rises into the middle of the cloud and pulls the whole storm down onto the stage | The cloud wall falls inward. White, then nothing but rain | Three beats on each fighter. Blocks soften them, but the storm keeps coming until all five are down | It ends stage 1. Nobody loses the run to it |
| 19 | **Last Flight** (ultimate, once, at 20% in stage 2) | She climbs straight up through the eye of the storm. The camera follows her up above the cloud, into clear night: stars, and the wound. She hangs there a moment. She folds her wings and falls, and the whole storm twists down after her in a spiral. Lightning strings come down ahead of her, one for each fighter. She lands on one of them in slow motion | Above the cloud it's silent. On the way down the spiral lights from inside. Each fighter's string is three forks with rings closing. Her impact throws the rain outward in a dome and tears the cloud wall open: after it, the sky stays clear for the rest of the fight | Each fighter: three beats 0.40 s apart, fighters 0.9 s apart. Then her landing | mag 0.35 each (70). The landing 1.6 (555). A Kindled perfect block of the landing brings her down for the rest of the fight |

**Her order:** stage 1: Out of the Storm, then her kept moves with Thunder Wall and Eye Wall, growing each round,
then The Storm Comes Down. Stage 2: everything. The Marked One about every fourth turn. Mother's Volley and Forked
Sky more often against a full row. Snatch only while her Duskwings are there. Last Flight once, at 20%.
**The end:** she doesn't fly off this time. One short beat; the hero doesn't count this one.
**Auto-battle:** saves Kindled fighters' guards for dives; swaps the marked fighter out when the bench is healthy.

### 3.3 The dragon (act 3, the story boss): all five
**Stats:** HP 30,000 [75,000] over three stages · STR 60 [174] · MAG 90 · DEF 30 · RES 26 · SPD 22 · stagger 80. Weak: frost, water. Fire does half.
**The fight as built (2026-12-12, js/foes/blacksun*.js), in place of the winged stages below.** Stage 1, on the ground: Black Fangs, Dead Men's
Swords, Cinder Breath, Black Coil, Devour (eats Kindle). A clean block breaks the sword that hit; all seven broken puts his ring out and breaks him, then it relights.
Stage 2 from 65%: he takes to the sky (half damage until broken, then two turns on the ground): Black Comet, Burning Wheel. At 35% he falls and plays dead: hit him
and he bites whoever did it; leave him and the party gets its turns to heal. Stage 3: Hundred-Year Flame, Molten Heart (frost and water do half as much again while his chest is open), Ember Clash at 20%
(eight timed pushes, 11 points of 16 wins it), The Sun Comes Down at 10%. Balance at level 13, auto-battle, 40 fights each: 0% / 43% / 98% won at 40 / 60 / 80% timing (with the rebuilt ultimate).

**Look now: the Black Sun (the user's pick, 2026-12-12).** A near-black serpent reared over the party, a ring of fire behind his head with the swords of
everyone he has killed for its rays. No wings: he swims, on the ground and in the air. js/foes/blacksun.js (a spine of joints, drawn in code in the party's
pixels, about 10 ms a drawing), blacksun-moves.js, blacksun-fx.js; pose viewer tools/blacksun.html. Built so far: moves 4 and 15 below (the flame goes through
the ring), Black Fangs in place of Ember Claws, and a new one, Dead Men's Swords. **The other moves below were written for a winged, four-legged dragon:
rework the ones with wings and feet (Earthshaker, Wing Gale, Hammerfall, Ember Wings) for this body before building them.** His heart shows in his chest: move 16.

**An earlier look, turned down the same day ("a bit out of place"): the tall one, from the user's sheet.** tools/mkdragon.py redraws him over that picture as
clean paint plus traced lines (js/foes/dragon-tex.js); js/foes/dragon.js bends both over a skeleton and inks the lines last. He is drawn in
pixels half the party's size (`st.sc` in js/pix.js; DR.fine = 0 for the party's own). About 13 ms a frame: bring it down with his fight; the fire in his neck and chest is heated and cooled in code.
tools/dragon.html draws any pose. His files and tools/dragon.html were deleted 2026-12-13; git has them up to 545f0ba.
**Look (the first brief):** drawn first and shown as three looks (plan 24). A true dragon: long neck, real wings, a chest that shows
its fire through the scales. Dark body, one accent: the fire, which is the hero's own ember colour, because it has
eaten embers for a hundred years.
**The idea:** it's the hero's fire, grown huge and gone wrong.

**Its rules:**
1. **Burning places.** Its fire stays where it lands. A fighter standing on a burning place takes Burn at the start
   of each of their turns. **A swap stamps it out;** so does water. A place burns for three rounds if left.
2. **It eats embers.** Devour pulls Kindle out of the party and heals it. A block keeps your Kindle.
3. **It goes for the brightest** (the act's rule): its single blows go at a Kindled fighter if there is one.
4. **Stage 2, the air.** Only arrows and spells reach it. The others' job is blocking what comes down. Break its
   stagger in the air and it crashes: on the ground for two turns, open to everyone, taking 30% more.
5. **It plays dead, once.**
6. **Stage 3, the clash.** The hero's fire against its fire.

**Stage 1 · on the ground (100 to 65%)**

| # | Move | How it moves | Effects | Lands at, and the tell | Damage, and if not blocked |
|---|---|---|---|---|---|
| 1 | **Ember Claws** (physical, one) | Three rakes with a foreleg, the last with its whole shoulder behind it | Each claw drags a line of fire along the ground that stays lit for a moment, three lines crossing at the fighter | 1.30, 1.75, 2.40 | 0.4, 0.4, 0.7 (160, 160, 275) |
| 2 | **Tail Scythe** (physical, the row) | It turns side on and swings its tail through the whole row in one long arc, the tip reaching the edge of the screen | A wide arc of dust and coals. The tail's bladed tip leaves a bright line | 1.80, 2.25, 2.70 | 0.5 each (200) |
| 3 | **Earthshaker** (physical, each of them) | Rears up to full height and drops both forefeet | A ring of broken ground rolls out through each fighter, with fire showing in the cracks | 1.90, 2.45, 3.10 (the ring slows as it spreads) | 0.45 each (180). Slow 1 |
| 4 | **Cinder Breath** (magic, one) | Lowers its head to the ground, jaw almost on the floor, and breathes along it | A low stream, one body, pulsing four times. Where it ends, the fire stays | 1.60, 1.95, 2.30, 2.65. Tell: the glow climbs the neck in three steps | mag 0.4 each (90). Burn 1. Leaves a burning place |
| 5 | **Scale Rain** (magic, each of them) | Shakes itself from head to tail like a wet dog | Glowing scales fly off its flanks sideways, spinning flat like thrown plates, one skimming at each fighter and sticking in the ground behind them | 1.60, 2.15, 2.70 | 0.5 each (200) |
| 6 | **Devour** (cunning, each of them) | Opens its jaws wide and breathes in, long | The air itself runs into its throat: ash, sparks and each fighter's own glow lean toward it and tear away in a gust, one fighter at a time. Its chest brightens with each one | 1.70, 2.40, 3.10 (slow pulls) | mag 0.3 each (70). Each one not blocked loses 30 Kindle and heals it 1% |
| 7 | **Wing Gale** (cunning, each of them) | Opens both wings to their full width (wider than the screen) and beats once | Everything loose on the stage blows across it. Burning places flare | 1.50, 1.95, 2.40 | 0.25 each (100). Their next turn comes later |
| 8 | **Set piece: Takes the Sky** (at 65%, once) | It crouches, the camera pulls back, and it jumps. The downbeat flattens the grass in a ring. The camera tilts up after it; the stage becomes the steppe seen from above the ash, with the wound overhead | One gentle beat on each fighter from the downdraft | 0.9 s apart | 0.2 each (80) |

**Stage 2 · in the air (65 to 35%)**

| # | Move | How it moves | Effects | Lands at, and the tell | Damage, and if not blocked |
|---|---|---|---|---|---|
| 9 | **Strafing Run** (magic, the row) | It crosses the whole screen low, from one edge to the other, breathing down | A carpet of fire unrolls along the row. The last fighter's place is left burning | 2.00, 2.45, 2.90 | mag 0.6 each (135). A burning place |
| 10 | **Meteor Spit** (magic, one) | High up and small, it spits three fireballs that fall in long arcs | Three falling lights with smoke tails and shadows. Three craters | 1.80, 2.30, 2.80 | mag 0.5 each (115) |
| 11 | **Hammerfall** (physical, one) | It folds its wings and drops on one fighter with all four feet, then takes off again | A shadow that covers half the row before it tightens. A crater, a ring, a long shake | 2.90. Tell: the shadow tightens for the last 0.5 s | 1.5 (590) |
| 12 | **Ash Cyclone** (magic, each of them) | It flies tight circles overhead | The ash on the stage is drawn up into a funnel under it that touches each fighter in turn | 1.70, 2.20, 2.70 | mag 0.4 each (90). Blind 1 |
| 13 | **Sky Burn** (magic, the row and back) | It hovers and breathes straight down. The column of fire walks along the row and back again | A white-cored column, one body. Scorched ground where it has been | 1.80, 2.30, 2.80, then back at 3.50, 4.00 (first, second, third, second, first) | mag 0.35 each (80) |
| 14 | **Plays Dead** (cunning, once, when it falls to 35%) | It crashes and lies still. Its health bar goes grey. One eye stays open, and its chest still glows, slowly | If anyone attacks it: it comes alive with a tail-and-jaw answer on them. If the party leaves it alone for one round (blocking, healing, swapping): it gets up anyway, and nobody is hit | The answer lands 0.8 s after the attack | 1.0 (395). The first time, the mage has a line about the eye |

**Stage 3 · the fire (35 to 0%).** Its fire turns white-gold, the stage is lit from below, and it stays on the ground.

| # | Move | How it moves | Effects | Lands at, and the tell | Damage, and if not blocked |
|---|---|---|---|---|---|
| 15 | **Hundred-Year Flame** (magic, each of them) | It plants itself, neck straight, and breathes one breath across the whole field, slowly, from one side to the other | The biggest single body of fire in the game. It crosses each fighter as three pulses | Three beats on each fighter, 0.40 s apart. Fighters are 0.9 s apart | mag 0.3 each (70). This is the one the healer's song is for |
| 16 | **Molten Heart** (magic, one) | Its chest plates open. The heart shows, beating | Each beat sends a ring of heat at one fighter, in a heartbeat's rhythm | 2.00, 2.35, then 3.20, 3.55 (two heartbeats) | mag 0.4 each (90). Burn 1 on the last |
| 17 | **White Claw** (physical, one) | Its claws go white hot. Two crossing rakes and a downward slam | White lines that hang in the air; the slam leaves a burning place | 1.40, 1.80, 2.60 | 0.5, 0.5, 0.9 (200, 200, 355). Burn 2 (shock) |
| 18 | **Ember Wings** (magic, each of them) | It beats its wings three times with fire running along their front edges | Each beat throws a sheet of flame at one fighter | 1.60, 2.30, 3.00 (three slow wingbeats) | mag 0.5 each (115). A burning place under the last |
| 19 | **Set piece: Ember Clash** (once, at 20%) | **Built as a scene 2026-12-12 (the user's plan).** He breathes black fire and it bears down on the hero. Only then does the hero swing, and his own fire comes off the blade and stops it. **If the hero is down, it is aimed at one of the others: he gets up (a fifth of his health, "Not yet."), runs in front of them and answers it there**, then goes home. **From the bench** he runs in, covers them and takes their place; they run off while he holds it. (The hero can't be swapped out yet, so this waits on that rule.) He can't fall during the pushes, only to the last blow of a lost one. **Won (2026-12-12, made bigger):** he drops low, cuts upward through the black fire, it goes down the dragon's throat; he leaps over him with the fire grown into a giant sword and brings it down; a column of gold fire goes up and spreads across the sky. The interface is away for the whole scene | The camera goes to the hero as it comes, then to where the fires meet: his black, the hero's gold, a white edge between | Eight presses, 0.44 s apart (clean 2, good 1) | 11 of 16 or more: it goes back down his throat, 5% of his health and his stagger breaks. Fewer: it breaks over the hero for 90% of his max HP; the last press in time halves it, nothing stops it |
| 20 | **The Sun Comes Down** (ultimate, once, at 10%) | Built 2026-12-12 (js/foes/blacksun-sun.js). He swims up to the wound and circles it until it is a black sun; fire rises to him from the braziers and every burning place. Flares whip down off its edge. It goes dark but for one bead of light, he roars, and the whole sun falls | The stage darkens with the sun. Where he lands a dome of fire stands up, the ground splits toward each fighter and a pillar of fire goes up under their feet. He stays in the crater until the party's counter has landed, then flies home | Flares: two on each fighter, 0.44 s apart, fighters 0.95 s apart, random order. The landing: one each, 0.52 s apart, in a new order | Flares mag 0.4 each. The landing 1.2 each. **Each flare blocked perfectly takes a twelfth off the landing (SUN WEAKER).** It clears every burning place |

**Its order:** it never uses the same move twice running. Devour whenever two or more fighters have Kindle over half.
Wing Gale after the party lands a big turn. Hammerfall at the Kindled fighter.
**The end:** it comes down for good. Past where it lay, a giant hand is seen holding the edge of the wound (plan 12).
**Auto-battle:** swaps to stamp out burning places; blocks Devour first; doesn't attack while it plays dead.

---

## 4. Who meets whom

| Act | Fights (never the same line-up twice running) | Elite stop |
|---|---|---|
| 1 | Two or three jackals · a beetle · an Ashwalker · jackal and Ashwalker · beetle and jackal · Ashwalker and beetle | One of: the Ember Smith · the Ash Mother · the Ash Painter |
| 2 | Two kites · a ram · a Rod Bearer · Rod Bearer and kite · ram and kite · Rod Bearer and ram · jackals and a kite (the jackals with their new move) · Ashwalker and Gleaner · two Gleaners and a ram | One of: the Storm Dancer · the Cloud Eel · the Thunder Knight |
| 3 | A whelp · two whelps · Brazier Bearer and whelp · Brazier Bearer and ram · whelp and kite · two Brazier Bearers | One of: the Brood Tamer and her drake · the Hoard Keeper · the Scaled Lancer |

The Hunter can still drop into area 2 act 1 fights (she is alive until the nest).

## 5. What the engine needs (all small, all new)
- **Static** and **Marked** as statuses, with icons and hover lines. **Stoked** as an enemy buff icon.
- **Burning places** on the party's stage slots, put out by a swap or water.
- **Planted rods** as a small field object.
- **The wind** (a stage flag that shifts some blows' times by a fixed amount, with streamers on the stage).
- **Hot iron** (three steps) and **the command** (cracks before the drake's moves).
- For the rival: a second unit for his ember, a lie flag on a move's call, and a record of the hero's most-used skill.
- For the nest: the two-stage fight with the scripted fall (plan 15) and "a Kindled perfect block grounds her".
- For the dragon: an airborne stage, Plays Dead, and the clash.
- One effects file per foe at Sable's level (plan 23), and its own sounds.

**Found on 2026-12-08 (section 13), also needed:**
- **Arrivals:** every enemy uses one run-in today. A kit field `arrive` (a short move with no blows) for section 11's arrivals.
- **Deaths:** falling is an ease to `poses.down` or `kneel`. Section 11's deaths need a `fall(t)` hook on the art that
  plays once (about 1.2 s) before the body rests.
- **Number styles:** `NUM_STYLE` has three foe styles (golem, tusker, duskwing). Each new foe adds its own entry;
  area 1's foes should get theirs too.

## 6. Balance targets (to tune with the bots, as for area 1)
Party at each act's usual level, auto-battle on, all five (the duel: the hero alone).

| Fight | 40% timing | 60% timing | 80% timing |
|---|---|---|---|
| Common fights | wins, hurt | wins | wins easily |
| Elites | wins about half | wins most | wins nearly all |
| The rival, duel 2 ("even") | rarely | about half | about 3 in 4 |
| The nest, stage 2 | about 1 in 4 | wins most | wins nearly all |
| The dragon | rarely | about half | wins most |

## 7. Order to build (each foe: draw, show, then moves filmed as GIFs)
The full order for all of area 2, with events, bonds and rewards in it, is plan 27, section 10. This is the foes' part.
1. Act 1: new kits for the jackal and beetle, the Ashwalker, then the Ember Smith.
2. The rival's duel 2 (his body and old moves exist, so it is the quickest boss).
3. Act 2: kite, ram, Rod Bearer, the Storm Dancer, then the nest.
4. Act 3: whelp, Brazier Bearer, the Tamer and drake, then the dragon (three looks first).
5. The auto-battle learns each one in the same build. Then the balance table.

## 8. Choices I made without asking (change any of them)
- The five animals keep their bodies and stats and get new kits. Their old bites are gone except as the end of a move.
- Eight commons, not nine: act 3 has two of its own, plus kites and rams.
- The Ashwalker is on foot. Plan 19 said "ash-rider"; a mount doubles the drawing, so say if you want one.
- Of the nine elites, five are people, three are monsters and one is a pair. The first-run elite of each act is a person or the pair.
- The rival keeps ten moves and gains eight. Golden Wheel is dropped from this duel. His lies start only at 50%.
- The Hunter has one rhythm volley, because the Duskwings are her children.
- The dragon's "scales as plates" (plan 12) is dropped, since plates are the Shell Beast's. Burning places take
  their place and give the swap a job.
- Every number is a first guess.

## 9. Questions, answered 2026-12-08
1. **The elites:** fine, and a few per act, any of which can be at an elite stop. Done: three per act (section 2).
2. **The rival's lies:** kept; after the first one the party says "wait, that wasn't!". Done (section 3.1, rule 3).
3. **Plays Dead:** "sure for now". Kept, to be looked at again once it can be played.
4. **The Ember Clash:** always the hero's; if he is down he gets up to answer it for someone else. Built 2026-12-12 (move 19).
5. **Draw first:** the Ashwalker, three looks.

Still open: the six new elites (2.4 to 2.9) are unseen by you. The Hoard Keeper's gold was checked in plan 27
(section 7) and cut to 6 a catch, 20 for the Crown, 60 at most, 15 lost to Grasp.

## 10. The check against your standards (2026-12-08)
You asked whether every foe here meets the standards for its kind. It didn't. What was wrong, and what was done:

| Was wrong | Done |
|---|---|
| Eight moves were "jump off the top, a shadow, land on one fighter" | Five replaced with shapes of their own: the jackal's **Fire Wheel**, the Ashwalker's **Herder's Hook**, the Ash Mother's **Fire Triangle**, the Smith's **Anvil Kick**, the Hoard Keeper's **Idol Club**. The Thunder Knight's Sky Splitter no longer throws his sword up. Kept on purpose: the whelp's Ember Fall and the Hunter's Skyfall (both already built), the Lancer's jumps (they are who he is), the dragon's Hammerfall |
| Most whole-row moves landed on the same three beats | Fourteen given their own rhythm: slowing rings, crawling cracks, bounces that shorten, heavy slow sweeps |
| The Cloud Eel's grab used the "block in time and slip out" rule three foes already have | Changed: any hit on the Eel before the bead arrives frees them |
| The Gleaner was an outline; learned moves had no times | Both written in full |
| No arrivals, hurt poses or deaths | Section 11 |
| No idles for the Hunter and the dragon | Section 11 |
| No music for the elites or the dragon | Section 12 |
| Brazier Bearer and Scaled Lancer described from before they were ash people | Their looks rewritten |

**Not yet checked:** a full comparison against every move already in the game is running; done; see section 13.

**Still true, and can't be fixed on paper:** nothing but the Ashwalker is drawn; the effects are lists, not pictures;
every number is a guess until the bots have run. Several foes lob things in arcs (coals, cups, fireballs); that is
left as a family the player learns once, with a different rhythm on each.

## 11. How each one moves, arrives, takes a hit and falls

### For every move in this file
- **Four parts:** a gather that is snapped into and held (0.2 s or more), a strike two or three frames long, a
  follow-through that is held, and a settle back to the idle. The "tell" listed for a move is its gather.
- **Each gather has an outline no other move of that foe has,** readable as a still from the side.
- **Nothing moves in the last quarter second before a blow** except the blow itself.
- Blows land with the body or the weapon, about 20 px up the target. A whole-party move keeps one strike point per fighter.
- Loose parts trail and settle: coat tails, the hat's brim, ribbons, chains, whiskers, manes, sleeves.
- Thrown and falling things fly one path on their own clock; the blows are timed from the path.
- A hit turns them by the side it came from. Each foe has its own number style (listed below).
- Before a move is animated, its poses are listed in its move data (gather, strike, follow-through, with times from
  the landing). After, it is filmed and checked frame by frame (tools/mkstrip.py) and for jumps (tools/mkjumps.py).

### Each foe

| Foe | Arrives | Takes a hit | Falls | Numbers |
|---|---|---|---|---|
| Ash Jackal | Trots out of a drifting ash cloud, shaking itself | Yelps and skips sideways on three legs | Curls up and crumbles into a small heap of ash; the coal it was playing with rolls away | Small, quick, grey with an orange edge |
| Cinder Beetle | Digs up out of the ground, glowing through the dirt | Shell rings; it rocks back on its hind legs | The glow drains from horn to tail and it stops mid-step, a cold shell | Blocky, dull red |
| Ashwalker | Walks in out of the haze, glaive on the shoulder, and stops | The hat tips forward; one step back, a hand to the brim | Plants the glaive, slides down it to one knee, and the hat rolls off | Tall and narrow, ash white |
| Storm Kite | Slides down out of the cloud on a slant | Flips over once and rights itself | Tumbles like a dropped cloth and lands flat; the tail sparks twice | Slanted, white-blue |
| Thunder Ram | Walks in stiffly; one stamp, a spark | Head snaps aside, wool puffs | Front knees first, then over on its side; the horns flicker out | Heavy, white-blue with a dark edge |
| Rod Bearer | Backs in, looking at the sky, and turns round | Hunches and clutches the rod bundle | Sits down hard; the rods spill and one last small bolt hits the tall one | Thin, copper |
| Gleaner | Scurries in and hides half behind whoever is biggest | Squeaks, drops an ember, picks it up again | Trips; the basket spills; it sits among the embers and they go out one by one | Tiny, orange |
| Ember Whelp | Flaps in badly and lands in a skid | Flinches with its wings over its head | Lies down, puffs one smoke ring, and the chest glow fades | Round, ember gold |
| Brazier Bearer | Trudges in bowed under the yoke and sets its feet | The brazier swings; coals slop; it steadies the yoke | Kneels, sets the brazier down gently, and falls beside it; the fire burns on | Wide, deep orange |
| The Ember Smith | Walks in, sets the anvil down, spits on the iron | One grunt; the apron swings; never a step back | Sits down on the anvil, lays the hammer across the knees, head bowed; the forge goes dark | Stamped, like a maker's mark; grey, red or white with the iron |
| The Ash Mother | Already there: the ash on the ground stands up and is her | A copy hit: bursts. Her: a snarl and a skip, mane flaring | Walks in a slow circle and lies down; the ash mane settles over her like a blanket | Ragged, grey; hers has lit eyes in the zero |
| The Ash Painter | Paints a doorway in the air and steps through it | The brush is knocked wide and leaves a stray stroke hanging | Signs the ground with the seal, sits back against the brush, and the hanging strokes fade | Brush-drawn, ember |
| The Storm Dancer | Drifts down on a ribbon of wind, one fan open | Turns with the blow, sleeves flying, and comes back to face them | The fans drop; she is lifted once by the wind and laid down; the streamers hang still | Thin and slanted, bending with the wind |
| The Cloud Eel | A loop slides down out of the cloud, then the head | A shiver runs the whole length; the loop jerks | Every loop falls out of the cloud at once, coil on coil, and the bead runs to the tail and out | Long, stretched, white-blue |
| The Thunder Knight | Stands in a flash of lightning where nobody stood | Rings like a bell; rust falls; no step back | Kneels on the planted sword; a last strike takes him and the armour is empty | Square, rust and white |
| The Brood Tamer and her drake | She walks in cracking the whip for the crowd; he is hauled in on the chain | She: a showy stagger and a bow. He: snaps at the air | Her: sits, lets the whip fall. Him: if she falls first, he noses her and lies down beside her | Hers curling like a whip; his heavy and molten |
| The Hoard Keeper | A heap of treasure that stands up | Coins spray off; it scrabbles to pick one up | The shell falls open; it curls round what is left of the hoard | Gold coin faces |
| The Scaled Lancer | Lands from a jump in a ring of dust and stands up slowly | Skids back on one knee, lance planted | Drives the lance into the ground, kneels behind it; the last vial rolls out and goes dark | Sharp, pointed, ember gold |
| The rival | Already built. New for duel 2: he walks in without the sword twirl and counts the score out loud | Built | Built: he sits down, laughing, then stops laughing | Built (gold, slanted) |
| The Hunter | Out of the Storm (built) | Built. New: scars show brighter each time she is brought down | Lands by the nest, folds one wing over it and lays her head down. The storm thins and goes | Built |
| The dragon | It is asleep across the back of the stage. One eye opens | A blow to the body: scales fly, a snarl over the shoulder. A broken stagger: the head drops to the ground | Sags from the wings down, the fire going out from tail to chest to throat; one long breath of plain smoke | Huge, white-gold with a black edge |

### The two bosses' idles
- **The Hunter** (a loop of about 14 s): she settles on the nest's edge and draws a wing through her beak. She turns
  her scarred eye on the party and holds it. She nudges something down in the nest with her beak, carefully. A wing
  half opens when a bolt lands near. When the player aims at her, she mantles both wings over the nest.
- **The dragon** (a loop of about 18 s): slow breathing, with the chest glow rising and falling through the scales. An
  ember drifts down from the wound; it follows it with one eye and snaps it out of the air, and its throat lights for
  a moment. The tail tip taps, twice, like a cat's. A wing shifts and ash slides off it. When the player aims at it,
  it lowers its head level with them and breathes out heat shimmer.

## 12. Music (in plan 09's format; First Light is in every one)
Every boss, rival and elite has its own theme. Keys are chosen so no two fights in a row sit in the same one.

### Fights
| id | Where | Title | Key, metre, tempo | Colour | The ember motif |
|---|---|---|---|---|---|
| `fight-ash` | act 1's fights | Ash on the Wind | D minor, 4/4, 144 | hand drums and a frame drum, a bowed fiddle, low flute, dry rattles | fiddle opens on it in D minor; horns sing it in F |
| `fight-storm` | act 2's fights | Under the Thunderhead | A minor, 7/8 (2+2+3), 160 | timpani rolls, hammered dulcimer, piccolo flashes, rain (`amb: 'rain'`) | trumpets, cut short each time by a thunder hit; whole only in the bridge |
| `fight-nest` | act 3's fights | Where Dragons Sleep | C-sharp minor, 4/4, 132 | low brass breathing in and out, anvil, contrabassoon, choir hum | choir hums it; horns take it in E |

### Elites
| id | For | Theme |
|---|---|---|
| `elite-smith` | the Ember Smith | **Hammer Song**, G minor, 4/4, 120: an anvil on two and four, a work song in bass voices and trombones. One more instrument joins each time the iron heats. At white heat the anvil plays every beat and the horns carry the motif |
| `elite-mother` | the Ash Mother | **Three of Her**, E minor, 6/8, 152: one tune played as a round by three low flutes, a bar apart, so the ear can't tell which came first. Hit the real one and the round drops to one flute for a bar. The motif on a lone horn over the top |
| `elite-painter` | the Ash Painter | **Wet Ink**, B-flat minor, 3/4, 104: koto and a brush-stroke of sliding strings; each painted line adds a held note that stays until the line is gone. The motif on shakuhachi |
| `elite-dancer` | the Storm Dancer | **Whichever Way the Wind**, F-sharp minor, 5/8, 168: fans snapping as the snare, violins swirling in runs that change direction with the wind, piccolo. The motif danced on oboe |
| `elite-eel` | the Cloud Eel | **The Long Way Round**, C minor, 12/8, 96: one bass note travelling up through the orchestra from tuba to piccolo and round again, as the bead does. The motif in cellos, stretched across eight bars |
| `elite-knight` | the Thunder Knight | **Count of Three**, D-flat minor, 4/4, 108: a silence, then a timpani hit, in every bar, the gap getting shorter as he does. Organ, low choir. The motif on muted trumpets, far off |
| `elite-tamer` | the Brood Tamer and her drake | **Showtime**, A major going sour to A minor, 2/4, 138: a circus march on piccolo, snare and tuba, with a whip crack. Under it the drake's tune on contrabassoon. If she falls first the march stops and only his tune is left, twice as fast |
| `elite-keeper` | the Hoard Keeper | **Mine, Mine, Mine**, E-flat minor, 4/4, 126: coins as percussion (glockenspiel, finger cymbals, a money-bag shake), a greedy bassoon. The motif on celesta, a bar of it stolen each time it steals |
| `elite-lancer` | the Scaled Lancer | **Three Breaths**, B minor, 4/4, 148: the tune breathes in for three bars and lands on the fourth; horns leap in fifths. Each vial he drinks takes the theme up a step. The motif on horns, proud |

### Bosses
| id | For | Phase 1 | Later phases (when) |
|---|---|---|---|
| `boss-rival-b` | the rival, duel 2 | **Encore**, E minor, 152: Crossed Blades again, but he starts on the horn tune he ended duel 1 on, and the piano ostinato is now his, played with a flourish | **Heaven's Applause**, G minor, 172, *from his half health*: harpsichord and full strings, hand claps on the off-beats; the hero's motif answers his tune phrase for phrase and by the end they are playing the same line |
| `boss-nest` | the Hunter at her nest | **Wings at Dusk** again (she has earned it), G minor, 3/4, 168, with a new middle: a lullaby on solo oboe over harp each time she turns to the nest | **What She Guards**, A-flat minor, 180, *when the nest is in danger*: Into the Storm with the lullaby shouted by horns over it. When she falls, the lullaby alone on the oboe, unfinished |
| `boss-dragon` | the dragon | **The Sleeper**, C minor, 4/4, 66: almost nothing. A low breathing chord, a giant drum heartbeat, the motif on contrabass clarinet, upside down | **Woken**, C-sharp minor, 140, *stage 2*: taiko, low brass, choir in fifths. **The Sky Catches**, D minor, 160, *stage 3*: full choir and organ, the motif the right way up at last, in the trumpets, against the dragon's upside-down one in the trombones. **Ember Clash** drops everything but a held choir note and the heartbeat; winning it brings First Light in major for eight bars |

## 13. Checked against every move already in the game (2026-12-08)
All 220 or so enemy moves in `js/` were listed by shape and compared with this file.

**Changed because the game already has it**
| Move here | Was the same as | Now |
|---|---|---|
| Gleaner, Snatch the Stray | the Stranger's Keeping (an ember drawn out on a thread) | Tongs clamp the blade and wrench it; sparks go into the basket |
| Dragon, Devour | Keeping again, on each fighter | The air and each fighter's glow are torn into its throat as a gust |
| Ember Smith, Horseshoes | the Ogre's boomerang and Sackhead's yo-yo (a thrown thing that comes back) | The third shoe is tossed up and batted with the hammer |
| Hoard Keeper, The Dragon's Share | the Stranger's ultimate (things come down in a string on each fighter, then big ones) | A landslide of treasure it rides down on its throne |
| Dragon, Scale Rain | the Duskwing's hanging feathers, which are hers alone | Scales skim flat across the stage, no hang |
| Storm Dancer, Dust Devil | the Ash Jackal's Ash Devil in this same file (a whirl that travels the row) | **Needle Wind:** one thin straight line of wind through the row |
| Cloud Eel, the grab | the Ogre's, the Roof Thing's and the Hunter's "block in time and get away" | Any hit on the Eel frees them (changed earlier) |

**Close to something, and kept on purpose**
- **The Ash Mother's copies** and the White Stag's Hollow Herd. The Herd is one move with ghosts that all hit. Hers
  is a rule for the whole fight, and the skill is aiming, not blocking.
- **The Thunder Knight's count** and the Millstone Man's three clacks. His is a gap between flash and thunder that
  changes through the fight; nothing is counted out loud.
- **The Brood Tamer's cracks** and Sackhead's loops. Her cracks choose which move the drake does; they don't time one.
- **"Your Move"** and the old Bearer's Three Cuts. The old Bearer is retired, so nobody else in the game does this now.
- **The Lancer's jumps, the whelp's Ember Fall, the dragon's Hammerfall** and the Hunter's Skyfall. Named in section 10.
- **Floor waves, lobbed things, lightning from above, charges.** These are families the game uses everywhere. Each
  one here has its own rhythm and its own look; none copies another's timing.

**Nothing here uses:** a boomerang, a yo-yo, a thing on a chain swung through the row (bells, censer, Sable's
pendulum), hanging volleys, a countdown clock, a rewind, cuts that hang and go off together, a foe that fights unseen
in the dark, or a body spinning like a top.
