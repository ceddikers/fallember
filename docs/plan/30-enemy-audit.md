# Plan 30: every enemy, audited

Written 2026-12-09. Nothing here is built.

The user (2026-12-09): "I want a sort of audit run on every enemy in the game and ask the question, 'what does this
bring that others dont? whats the design philosophy around this?' i want my enemies, big or small, to feel unique with
cool animations, from common mobs to the special bosses. ask, how can we do that even for a tusker?"

This page:
1. what the popular JRPGs do to make every enemy count (research);
2. the test every foe is put to (five questions);
3. the audit: every foe in the game, what it brings, and a verdict;
4. what is wrong across the board;
5. the enhancements, foe by foe, with why;
6. why the foes that stay as they are deserve to;
7. the order to build, and the choices made without asking.

---

## 1. What the popular JRPGs do

From a research pass on 2026-12-09 (sources at the end of this section). Seven lessons, each with what it means here.

| # | Lesson | Seen in | Here |
|---|---|---|---|
| 1 | **Every foe owns one exception to the normal loop.** It's remembered for that, not its stats | Clair Obscur: the Volester can only be shot; the Robust Sakapatate counters when hit and blows up if its armpit is shot five times. Paper Mario: spiky foes can't be jumped on. FFX's Tonberry walks closer four times, then stabs | Question 1 of the test (section 2) |
| 2 | **One tell, one meaning, on one body part.** The tell says who, how and when | Mario & Luigi: the Pi'illodactyl lifts its right leg for one brother, its left for the other; the Flibbee's stinger points down for jump, up for hammer; the Fighter Fly "hops, pauses, hops" | Our rule already (plan 25 section 0). New: the Tusker's bristles and glare say *who* (5.2) |
| 3 | **A personality, not just a picture.** "Every monster should feel like an individual" (Toby Fox, Undertale). Groups play differently because their patterns combine | Undertale's moods and combined patterns; Dragon Quest's slime family, one shape with a different job each (the Healslime heals, the metal slime flees) | Question 4 (life) and question 5 (company); the pairings in 5.3 |
| 4 | **Reward the read, not just punish the miss** | Clair Obscur: a parried string ends in a counter. Sea of Stars: breaking 3 of 4 locks still weakens the spell, because one lock left "felt terrible" | The counter, as now. The Rockjaw's soft back and the Ram's locked horns are rewards for reading |
| 5 | **Hard to read means hits softer.** Long strings hurt more in total. A first string must survive one miss | Sandfall (Clair Obscur): six-hit strings where one miss lost the rest were "a wake-up call" in playtests; they made hard reads deal less | Keep feints and late splits light (as the rival's Half Moon). Rampage is easy to read, so it can hit hard |
| 6 | **Give the HP bar a lever.** A big bar alone is a weak identity | Clair Obscur's weak points and breakable parts (the Sakapatate Ranger's arm, the Catapult's wheels); FF7 Rebirth's per-foe pressure triggers; Octopath's shields | Plates, the crown, the soft back, the ore tail |
| 7 | **Bosses are set-piece versions of mob tells; elites mix hooks the player already learned** | Clair Obscur's Eveque must be interrupted and calls Abbests the player has fought; the Ultimate Sakapatate keeps the Sakapatate's topple and adds states | Already how our acts work (plates taught by the Shellback, then the Shell Beast). The Shell Beast remake (section 7) should keep doing it |

Other hooks they use, as a menu for later foes:
- countdowns (FFX's Bomb, the Tonberry);
- counter stances (Chrono Trigger's Heckran: "Go ahead! Try and attack!");
- a blow as it dies (the Sakapatate topples onto the party; FFVI's Behemoth King casts Meteor);
- foes that flee with a prize (metal slimes, Cactuars);
- casts you break before they land (Sea of Stars' locks);
- support foes that make a priority target (Clair Obscur's Cruler armours its allies, the Potier hastes them);
- high and low answers (Mario & Luigi's lanes).

What feels bad, in all of them:
- palette swaps with bigger numbers;
- feints with no tell to tell them apart;
- hard reads that also hit hard;
- all-or-nothing interrupts;
- watching every foe in a group act out its turn alone;
- tricks the game never explains (an Analyze that names the hook fixes this; ours should name each rule).

Not confirmed on a page: the often-repeated "FFX's foe types each call for one party member" (flying for Wakka,
armoured for Auron). It's used below as an idea, not a fact.

Sources: gamepressure.com Clair Obscur enemy list; maxroll.gg Clair Obscur combat and boss guides; mobilesyrup.com
(Sandfall on combat, 2025-11-27); kotaku.com on Clair Obscur feints; gamesradar.com and gamedev.net on its parry sound;
mariowiki.com (Dream Team hints, Counterattack, Fighter Fly, Battle Guide); godisageek.com (Sea of Stars interview);
gamedeveloper.com and escapistmagazine.com on Undertale; jegged.com (Tonberry); finalfantasy.fandom.com (Bomb, King
Behemoth); chronowiki.org (Heckran); Wikipedia and dragon-quest.org (slimes); inverse.com (FF7 Rebirth pressure).

---

## 2. The test

Every foe, from the Tusker to Sable, is asked five questions. A foe passes when it has a clear answer to all five.

| # | Question | What a good answer looks like here |
|---|---|---|
| 1 | **Its hook.** What does it do that no other foe does? | A rule of its own (plates, hot shell, the frost crown), not just its act's rule. A foe can share its act's rule as long as it also owns one thing |
| 2 | **Its shapes.** Can you tell its moves apart from a still frame, and from the other foes'? | Each move has its own gather pose, rhythm and effect. Already true almost everywhere (plans 16, 19, 23) |
| 3 | **Its question.** What does it ask of the player, beyond "block in time"? | A choice: who to hit, when to hit, who to swap in, which party member to use |
| 4 | **Its life.** How does it arrive, idle, take a hit and fall? | Its own version of each, with one moment of character (DQ's slimes, plan 25 section 11) |
| 5 | **Its company.** Does it change when it fights beside others? | At least the common pairings do something together (the Fogfang pack, the Bell Wardens) |

Questions 1, 3 and 5 are design. Questions 2 and 4 are animation.

---

## 3. The audit

Verdicts: **Keep** (passes; nothing but the across-the-board life pass in section 5.1), **Polish** (one small
addition), **Enhance** (missing a hook or a question; a real change), **Remake** (below the bar the newer foes set).

### Area 1, act 1 (plates)

| Foe | What it brings that others don't | The idea behind it | Hook | Shapes | Question | Life | Company | Verdict |
|---|---|---|---|---|---|---|---|---|
| **Tusker** | Eight moves, the Dirt Ball, and it learns a move in each later act. Nothing else | The plain beast: the first thing you fight | **None.** Its only rule is that it has none | Good (Dirt Ball, Uproot) | **None.** You block and you hit | Idle and hurt pose; shared arrival and fall | None | **Enhance** |
| **Duskwing** | The rhythm volleys: feathers set on a beat and fired on the same beat. Only it (and its mother) does this | The beat you learn by ear | Volleys | Good | Listen and repeat | Idle; shared fall | None | **Keep** (+ a pairing, 5.3) |
| **Shellback** | The Shell Beast's plates, small. Grows them back | Teaches the boss's rule early, at low stakes | Plates (the boss's, on purpose) | Good (Shell Roll, Slam) | Use the mage | Idle, hurt; shared fall | None | **Keep** |
| **Rockjaw** | Burrow: the floor cracks under you, then it bursts up | A surprise from below | One plate (a fourth plated foe in the act) and Burrow, which is a move, not a rule | Good | Use the mage (the plate) | Idle; shared fall | None | **Enhance** |
| **Sackhead** | Everything is the millstone wheel, which he loves like a dog | The trickster with a toy | The wheel's hoops (plates, the act's rule) | Very good: yo-yo, ride, fling, coin spin | Use the mage | Idle; shared fall | None | **Keep** (+ a pairing) |
| **Quarry Ox** | The craftsman: golf drive, hammer throw, splitter | The honest heavy worker | **None** | Very good | **None** | Idle; shared fall | None | **Polish** |
| **Millstone Man** | Fights with his back; Protect; flour Silence | The crafty old man | Turns his back (Protect) | Very good: back drop, seesaw | Silence: bring the healer | Idle; shared fall | None | **Keep** (+ a pairing) |
| **Road Ogre** (elite) | Nails hammered into his club make him stronger; Batting Practice; boomerang club | The brute who enjoys it | Hammer It In | Very good | Kill him before the nails pile up | Grin, idle; shared fall | With a Duskwing: nothing shared | **Keep** |
| **Sparring Golem** (elite, retired) | The tutorial elite | A training post that fights back | None | Old | None | Old | None | **Keep as the tutorial only**; never in a run |
| **Shell Beast** (boss) | Plates, the stagger check (Tidebreak in two turns), Deepwake | Area 1's first boss: "the hero does little until the mage breaks the shell" | Plates | Good for v0.25.0 | Use the mage; break Tidebreak | Hurt; shared fall; no arrival | Alone | **Remake** |

### Area 1, act 2 (mist and dodging)

| Foe | What it brings | Idea | Hook | Shapes | Question | Life | Company | Verdict |
|---|---|---|---|---|---|---|---|---|
| **Fogfang** | The pack: Pack Relay (bites passed round the party), Howl makes the pack move sooner | Wolves are a team | Rally, the relay | Very good | Use the duelist's Marks; kill the howler first | Idle; shared fall | **Yes, the best in the game** | **Keep** |
| **Mire Stalker** | Sinks into its own mist (Evasion 55) and leaves it with its heaviest blow | The heron in the reeds | Its mist stance, which is close to the Fogfang's fade and the Stag's Mist Walk: the act's three foes all "go into the mist" | Good | Use the duelist | Idle; shared fall | None | **Enhance** |
| **White Stag** (elite, remade) | The Frost Crown: a tine a turn, the Hollow Herd at five; finishers and fire snap tines | A clock the party can hold back | Crown | Very good | Hold it back, or be ready | Built in plan 23 | Alone | **Keep** |
| **The Hunter** (elite ambusher) | Drops into a normal fight; Snatch carries one off the stage; False Dive | The mother of the flock | The carry | Very good | Block the snatch; fight on short | Built | **Joins other fights**: the only foe that does | **Keep** |
| **Frozen Bearer** (boss, remade) | The reflection under the ice tells the truth; Ice Coffins; three forms | A man inside his own ice | Reflection, coffins | Set pieces | Watch the floor, not the giant | Own fall | Coffins | **Keep** |
| **The Rival** (duel 1) | Parries sloppy cuts, punishes them, poses open | A showman | On guard, My Turn!, the opening | The bar for the game | Press cleanly | Built | Alone (a duel) | **Keep** |
| Learned moves (Tusker Feint, Duskwing Mist Dive, Shellback Bounce) | Old foes answer the new act | "A Tusker met in act 3 has a move it didn't have in act 1" | – | Good | – | – | – | **Keep** |

### Area 1, act 3 (out of reach and harms)

| Foe | What it brings | Idea | Hook | Shapes | Question | Life | Company | Verdict |
|---|---|---|---|---|---|---|---|---|
| **Lantern Moth** | Hangs out of reach (aloft); Sleep Dust; the Lantern Drop | A light in the dark that puts you to sleep | Aloft (the act's) + sleep | Good | Archer brings it down, healer wakes | Idle; shared fall | None | **Polish** |
| **Mine Crawler** | Ceiling drop, poison, Ore Whip | A centipede in the dark | **None of its own.** Ceiling drops and poison are also the Thing on the Roof's, the elite of the same act | Good | Cure poison | Idle; shared fall | None | **Enhance** |
| **Thing on the Roof** (elite) | Hangs from the roof; brought down by arrows; fights on the floor for a turn, then climbs back | The thing above you | Aloft with a floor phase | Very good | Archer, then everyone at once | Built | Alone | **Keep** |
| **Bell Wardens** (elite pair) | Bells ring harms; the healer's songs undo them; they spare the girl they raised | Family, fought | songUndo, spare | Very good, Full Peal together | Bring the healer | Built | **Yes**, Full Peal | **Keep** |
| **Sable** (optional boss) | Time, gravity, void | The bar for every effect in the game | Hers | The best in the game | Hers | Built | Alone | **Keep** |
| **The Stranger** (boss, remade) | Kept Embers, the Hymn, Window Light | Teaching, not killing | Three rules | Set pieces | Archer, healer | Own fall | Lanterns | **Keep** |

### Area 2 (plan 25: drawn on paper, the Ashwalker drawn)

Plan 25 was written to the newer standard and mostly passes: every foe has moves with their own shapes, sounds, an
arrival, a hurt and a fall (its section 11), and most have their own rule (the ash double, the hot shell, lit or cold,
planted rods, hot iron, the command, finders keepers...). Three don't:

| Foe | Has | Missing | Verdict |
|---|---|---|---|
| **Storm Kite** | The act's Static, good moves | A rule of its own | **Enhance** (5.2) |
| **Thunder Ram** | The act's Static. Its old kit's "shock" (only a perfect block stops the Stun) is now the act's rule at three Static | A rule of its own; a question | **Enhance** (5.2) |
| **Ember Whelp** | The act's "they go for the brightest"; "it misbehaves" is in its idea but not in its rules | A rule that makes "misbehaves" real | **Enhance** (5.2) |

The built area 2 animals (jackal, beetle, kite, ram, whelp from plan 16) are drafts that plan 25 replaces; they are
not audited here.

### The count

| Verdict | Foes |
|---|---|
| Keep | Duskwing, Shellback, Sackhead, Millstone Man, Road Ogre, Fogfang, White Stag, Hunter, Frozen Bearer, Rival, Thing on the Roof, Bell Wardens, Sable, Stranger, Golem (tutorial) |
| Polish | Quarry Ox, Lantern Moth |
| Enhance | Tusker, Rockjaw, Mire Stalker, Mine Crawler; Storm Kite, Thunder Ram, Ember Whelp (on paper) |
| Remake | Shell Beast |

---

## 4. What is wrong across the board

These matter more than any one foe, because the player sees them in every fight.

1. **Every common foe falls the same way.** It blends to its "down" pose over 0.4 s and fades (view.js, the generic
   fall). Only the remade Bearer and Stranger own their falls. The fall is the one animation the player is sure to
   see in every fight, and it is the most-repeated moment with the least character. Dragon Quest's monsters are
   remembered as much for how they die as how they fight.
2. **Nothing arrives.** Common foes are simply standing there when the fight opens. Only the Hunter (out of her storm)
   and the bosses have an entrance. Area 2's plan already writes one for each foe; area 1 has none.
3. **Act 1 is all plates.** Shellback, Rockjaw, Sackhead and the Shell Beast all have plates, and the Tusker and the
   Ox have no rule at all. The act's rule is meant to teach the boss, and the Shellback does that alone; two more
   plated foes only repeat the lesson.
4. **Act 2 is all mist.** The Fogfang fades, the Stalker sinks into its mist, the Stag walks in it. Three foes with
   one trick. The act's rule (Evasion, the duelist's Marks) can stay shared; the ways they use the mist must differ.
5. **Most foes ignore who they fight beside.** Only the Fogfang pack and the Bell Wardens act together. The common
   pairings (Tusker and Duskwing, the Mill, the Quarry) are two foes taking turns.
6. **Most foes pick moves by dice.** aiMix: each move once in order, then random. Nothing hints at what comes next,
   so the only thing to read is the animation itself. Plan 25 gives each foe a "Mind" line (Blowout after every third
   move, Brand Toss at whoever hit it last). Area 1's foes have none, except the Ogre and the Stag.
7. **The first boss is the oldest.** The Shell Beast (v0.25.0) was built before Sable set the bar for effects and
   before the plan 22 remakes. It has no fx file, no own fall, no arrival, and one rule (plates) that four other foes
   in its act share.

---

## 5. The enhancements

### 5.1 The life pass (every foe in area 1)

The cheapest change with the biggest effect: give every area 1 foe its own arrival, a quirk in its idle, its own fall
and its own number style, the way plan 25 section 11 does for area 2. Hurt poses exist; the fall needs an `ownFall`
for each (the hook the Bearer and Stranger already use in view.js).

| Foe | Arrives | Idle quirk (one, every 10-15 s) | Falls | Numbers |
|---|---|---|---|---|
| Tusker | Shoulders out of the brush at a trot, stops hard, snorts dust | Roots at the floor; finds something; eats it | Skids on its chin, rolls onto its side; one back leg kicks twice | Blunt, bristly brown |
| Duskwing | Drops out of the sky and brakes with its wings thrown wide | Preens a wing; snaps at a fly | Folds mid-air and drops; one feather drifts down after it, rocking | Thin and slanted, dusk violet |
| Shellback | Rolls in as a ball and uncurls | Pulls its head in at a noise, peeks out | Rolls onto its back, legs paddling, then still; the seams go dark | Round, sea green |
| Rockjaw | Bursts up out of the floor, shakes the dirt off | Sniffs the air, digs a little, stops | Noses into the dirt as if to burrow, gets halfway, stops | Chipped stone grey |
| Sackhead | Rolls the wheel in ahead of him and catches it | Pats the wheel; polishes it with his sleeve | Sits down against the wheel; the wheel rolls away on its own and tips over | Stamped in burlap brown |
| Quarry Ox | Walks in with the maul on his shoulder, sets it down head first | Spits in his hands, taps the maul's head, checks it | Leans on the maul, slides down it, sits; the maul stays standing | Square, chiselled |
| Millstone Man | Shuffles in backwards, turns round | Knocks on his stone, listens | Falls onto his back, stone and all; wobbles like a turtle, gives up | Floury white |
| Road Ogre | Walks in dragging the club, sparks off the nails | Picks his teeth with a nail | Drops to his knees, then face first; the club rolls once | Big, blunt, nailed |
| Fogfang | Lopes out of the fog one at a time | Sniffs its packmate | Whines, lies down; the fog closes over it and it is gone | Grey, wisps at the ends |
| Mire Stalker | Steps out of the reeds, one long leg at a time | Stands on one leg, the other tucked | Its neck folds; it sinks into the water; ripples | Long and thin, reed green |
| Lantern Moth | Drifts down towards the light | The lantern dims and swells as it breathes | The lantern gutters; it spirals down like a leaf; the light goes out last | Soft, glowing amber |
| Mine Crawler | Pours down the wall head first | Its antennae feel the air in turn | Curls up from the tail like a coil spring | Segmented, ore orange |

Each fall about 1 to 1.6 s, filmed and checked like a move. Falls play once the last blow has landed (never over a
party member's victory pose).

### 5.2 Foes that need a hook or a question

#### Tusker: the grudge
*The question was "how can we do that even for a tusker?" The answer is to give the plainest foe the plainest
feeling: it holds a grudge.*

**Its rule: the grudge.** The Tusker remembers who hurt it most. Whoever did the most damage to it since its last
turn becomes its mark: it turns its head and glares at them, snorts, and its bristles stand up along its back (the
tell, on the body). Its next single-target move goes at its mark.
- **The answer is the swap.** Swap the marked fighter out and the Tusker loses them: it snorts at the empty place,
  turns round in a circle looking, and its next move goes at random. (The bench gets a job in act 1, as it will in
  area 2.)
- **Rage at three.** Each turn it keeps the same mark, a bristle row stands higher. At three it uses **Rampage**: a
  new move, its set piece. It backs up off the stage, the ground shakes, and it comes back through at a full gallop
  straight at its mark, through them, wheels and comes back. 2 heavy hits, the second on the way back. Then the
  grudge is spent.
- **Why it's the Tusker's:** no other foe chooses a target by who hurt it. It turns a damage-race choice ("hit it
  with my strongest") into a real one: the strongest hitter becomes the target.
- **Easy the first time:** in act 1's first fight the grudge shows and the Rampage never comes; from the second fight
  on, it can.
- Plan 25's Brand Toss ("prefers whoever hit it last") is a mind line, not a rule; it stays, and the beetle does not
  glare.

#### Rockjaw: the soft back
**Its rule: stone head, soft back.** Its plate goes (act 1 keeps plates for the Shellback, the Sackhead and the boss).
In its place: the stone head faces the party, so cuts meet stone (its Defense as now). Its back is soft fur. After **Lunge Bite**
(the wrench), and as it climbs back out of its **Burrow**, it is turned away for a moment: a hit in the next turn on
its back is a sure crit, and the dust on its fur puffs out (the effect).
- **The question:** keep your strongest hit for the turn after it shows its back.
- **Its mind:** it burrows when it is under half health, so a hurt Rockjaw gives its back away more.
- **Why:** a weak point you get by waiting is new to the game (Clair Obscur's Nevrons and FFX's armoured foes ask the
  same thing in their own ways), and the plate was a fourth copy of one lesson.

#### Mire Stalker: still water
**Its rule: the heron's stillness.** In its mist it stands on one leg, beak level, still (the stance, msMist; its
Evasion stays as now). A blow that hits it while it stands still is answered at once with a **Spear Lunge**, before
its own turn, guarded as usual. A spell or an arrow doesn't wake it; only a blow from up close does.
- **The question:** hit it now and eat the lunge, or wait for it to come out (its next turn) and hit it after.
- **Why:** the act's other two foes go into the mist to hide. This one goes into it to wait. The first counter stance
  on a common foe; the rival's "on guard" is the only other, and his is about sloppy presses, not when you hit.

#### Mine Crawler: the ore tail
**Its rule: a part you can break.** The ore crusted on its tail is a club (Ore Whip, Coil and Lash use it). Break its
stagger and the ore cracks off and falls: from then it has no Ore Whip, its Coil and Lash is two blows instead of three,
and the fight drops extra ore for the forge (crafting, plan 04).
- **The question:** spend stagger to take its best weapon off it, with a prize for doing it.
- **Why:** the Thing on the Roof owns ceiling drops and poison in the same act. The Crawler keeps its Drop Bite (the
  shape is different: it climbs down head first, not a swing), but its own thing is now the tail. No other foe has a
  breakable part. Monster Hunter, FFXII and Xenoblade use breakable parts to make a common foe feel like a hunt.

#### Quarry Ox (polish): the work routine
**His rule: he works in order.** Where every other foe's moves come in a random mix, the Ox does his four in the same
order every time: Splitter, Hammer Throw, Quarry Drive, Butt End, over again. He's a craftsman; it's his routine.
Break his stagger and he loses his place: he scratches his head, looks at the maul, and starts again from the top.
- **The question:** learn him. By the second time round the player knows what comes next.
- **Why:** no other foe can be read by order alone. It costs almost nothing to build (an AI line and one head-scratch
  pose) and it gives the Ox the identity his moves already suggest.

#### Lantern Moth (polish): the lure
**Its rule (add): the lantern pulls.** When its lantern swells (Lantern Drop's build, and once when it arrives), the
party is drawn to it: a fighter asleep sleepwalks one step toward it, and a fighter not asleep is unaffected. A
sleepwalker takes the Lantern Drop in full if it falls on them. Wake them first.
- **Why:** it ties its two harms together (sleep and the drop) into one picture: moths to a flame, turned round.

#### Storm Kite (area 2, on paper): the glide line
**Its rule:** before its Wind Glide and its row moves, it draws the path it will fly as a faint line of static on the
floor through the party. Whoever is on the line is hit. **A swap takes the one on the line out of it:** the fighter
coming in stands beside the line, not on it.
- **Why:** area 2 is about all five and the swap (plan 12). The kite is the first foe whose answer is "move", the way
  Mario & Luigi asks you to jump.

#### Thunder Ram (area 2, on paper): head to head
**Its rule: the challenge.** It stamps, lowers its horns at one fighter, and waits (a stance, like Tidebreak rising).
If that fighter attacks it head on, on their turn, they **lock horns**: the fighter's blade against the horns, and a
short press string (that fighter's own press style) decides it. Win: the Ram is stunned and loses its turn. Lose:
Thunder Charge, point blank. Ignore it: it charges anyway, harder.
- **Why:** a foe that asks one fighter to accept a duel. No other foe challenges one of the party.

#### Ember Whelp (area 2, on paper): hiccups
**Its rule: it hasn't got the hang of its fire.** Its throat glows before every fire move. A hit that lands while the
throat glows gives it a hiccup (a puff of smoke, a jolt). At three hiccups its next fire move backfires: the fire
comes out of its nose, it sneezes, and it burns itself and anything of the brood beside it.
- **Why:** it makes "it misbehaves" a rule and gives the player a reason to hit it at one moment, not another. And it's
  funny, in the same way DQ's monsters are: the creature is the joke, never the fight.

### 5.3 Foes that fight together

One move each for the three most common pairings in area 1. The move belongs to the pair: it uses the first one's
turn and the second one's next turn is spent too. A move only plays if both are standing and able.

| Pair | Move | How it goes | Why |
|---|---|---|---|
| Tusker + Duskwing (acts 1 and 2) | **Tickbird** | The Duskwing lands on the Tusker's back. The Tusker charges; at the last stride the bird springs off it into a dive. 2 hits from two bodies, a beat apart: the tusks, then the talons from above | The most common pairing; birds riding boars is a picture anyone reads |
| Sackhead + Millstone Man (the Mill) | **Bank Shot** | The Miller turns his back. The Sackhead bowls the wheel at the Miller's stone; it caroms off with a clack and rolls into whoever stands at the back. 1 hit, the clack is the cue | Both are the mill's men; a trick only the two of them can do |
| Quarry Ox + Sackhead (the Quarry) | **Wedge and Wheel** | The Ox drives his maul into the floor and the floor splits in a line toward the party; the Sackhead rolls the wheel down the crack, which steers it into its target. 2 hits: the slab heaving up, then the wheel | The craftsman and the trickster, working |

---

## 6. Why the others stay as they are

| Foe | Why it is enough |
|---|---|
| **Duskwing** | It owns the volleys, the only foe whose blocks are a tune you hear once and play back. Its shapes are good. It needs only the life pass and Tickbird |
| **Shellback** | It shares plates with the Shell Beast on purpose: it is the boss's rule taught at low stakes, the way Clair Obscur's Eveque reuses Abbests the player has already fought. It's the only one of the act left with plates besides the Sackhead (whose hoops are on a wheel, not a body) |
| **Sackhead** | The wheel is a character: yo-yo, ride, fling, coin. Plan 19 was built to the rival's bar and it shows. Plates on a wheel read differently from plates on a shell |
| **Millstone Man** | He hits with his back, protects himself by turning round, and silences with flour: three things nobody else does |
| **Road Ogre** | Nails in the club is a clock you can see. Batting Practice and the boomerang are his alone |
| **Fogfang** | The pack is the best group design in the game: the relay passes the party round three wolves, and the howl is a reason to choose a target |
| **White Stag, Hunter, Thing on the Roof, Bell Wardens** | Each was remade or built to the plan 23 bar with a rule of its own (crown, carry, roof and floor, songs undo bells) |
| **Frozen Bearer, Stranger, Sable, Rival** | The bosses after plan 22 are set pieces with rules nobody else has. Sable and the Rival are the bars the rest are measured against |
| **Sparring Golem** | It is the tutorial: a foe without a hook is right for teaching the guard. It stays out of runs |

---

## 7. The Shell Beast remake

The first boss of the game, and the oldest. It gets the plan 22 treatment, the way the Bearer and the Stranger did.
Its idea stays (the user's: plates up, low damage until the mage breaks the shell, Sunder on her spells). What the
remake adds, to be written in full as its own plan (plan 31) before building:
- **An arrival:** the sea it lives in (the Drowned Court) draws back off the floor and it rises out of the mud with
  the tide pouring off the plates.
- **A rule of its own on top of the plates**, since four foes in its act had plates (after 5.2, two). A first idea to
  put to the user: **the tide.** The water on the court rises and falls with its turns; at high tide its plates
  regrow and its brine moves reach further; at low tide the plates dry and crack easier.
- **A phase change at half:** Deepwake stays its ultimate; at half, it rolls onto its back for the first time and shows
  its soft underside, a short window.
- **Effects at Sable's level** in its own fx file; an own fall.

---

## 8. Order to build

Each step: draw, film, check frame by frame (mkstrip, mkjumps), send the GIFs, wait for the verdict.

1. **The life pass for act 1** (Tusker, Duskwing, Shellback, Rockjaw, Sackhead, Quarry Ox, Millstone Man, Road Ogre):
   arrivals, idle quirks, falls, numbers. The most-seen foes first.
2. **The Tusker's grudge** and Rampage (the answer to the user's question; the most-fought foe).
3. **Rockjaw's soft back** (and its plate taken off), **the Ox's routine**.
4. **Act 1 pairings:** Tickbird, Bank Shot, Wedge and Wheel.
5. **The life pass for acts 2 and 3**, then **the Stalker's stillness**, **the Crawler's ore tail**, **the Moth's
   lure**.
6. **Plan 31: the Shell Beast remake**, written, shown, then built.
7. **Area 2:** add the Kite's, Ram's and Whelp's rules to plan 25 before those foes are drawn.

The auto-battle AI learns each rule in the same build (the grudge: swap the mark out; the soft back: save the big
hit; the stillness: don't hit it up close; the tail: break it).

---

## 9. Choices made without asking (change any of them)

- The Tusker's rule is a grudge (whoever hurt it most), not a rage meter on damage taken.
- Rockjaw loses its plate.
- The Mire Stalker's counter is set off by blows from up close only, not arrows or spells.
- The Crawler keeps its Drop Bite.
- The Ox's routine has no random element at all.
- Pair moves spend both foes' turns.
- The Shell Beast's new rule is offered as an idea (the tide), not decided.

---

## 10. Questions for the user

1. The Shell Beast remake: start plan 31 now, or after the act 1 life pass?
2. Should one foe in each area be a rare runaway (a nervous creature with something valuable, which flees after a
   few turns, like DQ's metal slimes), or is that off-tone?
3. Falls: is a little comedy (the Tusker's kicking leg, the Miller's turtle wobble) welcome on common foes, or should
   falls stay serious?

---

## Built (2026-12-09, unapproved)

- **Tusker's grudge** (js/foes/tgrudge-moves.js, tgrudge-fx.js): mark = most damage since its last turn; glare, snort,
  bristles; thought bubble with the marked fighter's face, reddening with rage (steam at 2); swap them out and it loses
  them ("LOST THEM", a "?" in the bubble); Rampage at rage 3 (off stage, ground rumbles, gallops through them, wheels,
  back through: 2 hits), never in a run's first fight. Grudge status icon. Auto-battle swaps out a fighter about to be
  rampaged. Test fights: tkGrudge, tkMarked, tkMarked1, tkRage. Balance barely moves (tuskers 46/60 vs 49/60 at 30%).
- **Rockjaw's soft back** (js/foes/rockjaw2-moves.js, rockjaw2-fx.js): plate removed, HP 1050 → 1150. After Lunge Bite,
  Burrow and Deep Burrow it ends facing away (sniffing, glancing back) until its next turn; every physical blow that
  lands on it is a sure crit ("SOFT BACK", dust bursts off its fur). Under half health it burrows more. Back Turned
  status icon. Auto-battle saves costly blows for its back. engine.js: one hook on `sure` (a.target.softBack).
- **Quarry Ox's routine** (js/foes/quarryox2-moves.js, quarryox2-fx.js): Splitter, Hammer Throw, Quarry Drive, Butt End
  in order, always; after a break he gets up "LOST HIS PLACE", leans on the maul scratching his head with a "?" over him,
  and starts from the top. Slightly harder for the bot at 30% (57/60 vs 60/60) as he now opens with Splitter.
- tools/film.html: `first=<enemy>` no longer crashes (its script now has a move()).
- **Mire Stalker's still water** (js/foes/stalker2-moves.js, stalker2-fx.js): in the mist stance it stands on one leg,
  beak level, not breathing (rings off its foot, an eye glint now and then). A physical blow from up close that lands
  wakes it ("STILL WATER"): before anyone else's turn it answers with Spear Lunge, a new quick counter (foot down, a
  hop, a coiled leap, beak first) at whoever hit it, guarded as usual; its own turn keeps its place. Spells, arrows and
  other ranged blows don't wake it. Still Water status icon and glossary entry. Auto-battle won't hit it up close while
  it's still. Test fights: swStill, swStill2. Bot at 30%: hero alone 30/30 either way, health left 71% → 65%.
- **Mine Crawler's ore tail** (js/foes/crawler2-moves.js, crawler2-fx.js; crawler.js draws the bare tail): breaking
  its stagger knocks the ore off ("ORE KNOCKED OFF": a crack, rock dust, eight chunks that tumble, clack on the floor,
  bounce and lie there). After it: no Ore Whip, Coil and Lash is two blows (the club smash is gone), the tail is bare
  plates with two chips left in it, and the fight drops 2 Runed Stone (+30% an Iron Band) for the forge. Ore Tail
  status icon while it's on. Auto-battle goes for the break (fire counts double). Test fights: otBreak, otBare.
  Ore knocked off in 53-83% of bot fights; win rates unchanged.
- **Lantern Moth's lure** (js/foes/moth2-moves.js, moth2-fx.js): as Lantern Drop's lantern swells, every sleeping
  fighter shuffles a step toward it ("SLEEPWALKING", three dragging steps, lit amber), the Drop falls on that one, and
  they shuffle home after. Asleep they can't guard, so it lands in full. Awake fighters aren't moved. Auto-battle wakes
  a sleeper first (the healer's cleansing mends, Clearwater). Test fights: lrLure (mage asleep), lrLure2 (both).
  With someone asleep the moth picks the Drop half the time. The arrival swell draws no one (nobody is asleep when a
  fight starts). Two moths, mage + hero, bot at 30%: 30/30 either way, health left 76% → 73%.
- **Foe pair moves** (js/foes/foepair-moves.js, foepair-fx.js): one move for each of act 1's three pairs. The leader
  takes its turn and the partner's next turn is spent too. A move plays only if both stand and can act (not asleep,
  stunned, frozen, confused, broken). Once a fight per pair, never in a run's first fight, otherwise a 40% chance on
  each of the leader's turns (about 1 fight in 5 to 2 in 5 where the pair meets, bot runs).
  - **Tickbird** (Tusker leads): the Duskwing flies over and lands on the Tusker's back (it sags and snorts), rides it
    through the paw, set and gallop, springs off in a downdraft on the last stride, tops out over them and drops talons
    first. 2 hits a beat apart (2.75 s, 3.25 s): the tusks, then three violet claw lines from above. If the tusks fell
    them, the bird peels off home. GIF docs/look/foes/tickbird.gif.
  - **Bank Shot** (Sackhead leads): the Miller turns his stone toward him, hunkers down and knocks on it twice. The
    Sackhead turns round and bowls the wheel at the stone. A white clack (stone chips, a flour puff, the old man thrown
    a step) is the cue. The wheel shoots across the floor in a rut into whoever stands at the back. 1 hit. It bounces
    back up into his hook. Works with the Miller on either side. GIF docs/look/foes/bankshot.gif.
  - **Wedge and Wheel** (Ox leads): the maul goes into the floor and a fissure tears across to one of them, lit rust
    where it opens. The Sackhead bowls the wheel into the crack and it grinds down it in sparks. The Ox leans on his
    pole like a wedge: a slab heaves up under them (hit 1), and the wheel runs up it as a ramp into them (hit 2). The
    Ox's routine does not move on: his next turn is the one he would have taken. GIF docs/look/foes/wedgewheel.gif.
  Test fights (the pair move first): fpTickbird, fpTickbird1 (hero alone), fpBankShot, fpBankShot2 (Miller in front),
  fpWedge.
- **Quickscale** (js/foes/quickscale-moves.js, quickscale.js, quickscale-fx.js; section 11): area 1's rare runaway. A
  small black skink with a raised quicksilver band down its back that flashes and catches a travelling glint as it moves.
  It never attacks. Its turns are Dart (two whole-body dashes with dust and a glint at each stop), Look About (head
  jerks, a tongue taste), Freeze (flattens). On its third turn it Bolts: the scales stand up and flare, it whips round,
  scrabbles for grip (grit thrown in bursts), and is gone off the right of the stage in a streak. "IT GOT AWAY!" over it,
  and the fight ends with an IT GOT AWAY banner if it was alone. Arrives in two darts from off the right; caught, it
  flips onto its back, sheds a few scales and says CAUGHT!. HP 10, SPD 40, Evasion 70. Spells and blows slip off it:
  each party move has an 85% chance (68% when pressed in time) to be dodged, and once it dodges one blow, the rest of
  that move misses. Out-of-time presses never touch it. Duelist Marks lower the chance; Exposed, asleep, stunned or
  frozen, it dodges nothing and its run count stops. A "Runs Away" icon shows the turns left (glossary entry). Spawns
  in about 1 in 25 area 1 fights (alone half the time, or beside one common foe from the act's pool), never in a run's
  first fight and at most once a run; the Hunter never joins it. Caught: one Quicksilver Scale (Epic part, only it
  drops it), 8-12 embers, and 150 XP x the act's XP scale per caught one, paid to everyone on the field (the bench half).
  New gear, Quickstep Boots (Epic charm, there is no boots slot): SPD +5, CRIT +2%, and an enemy blow you don't block or
  dodge in time misses you 12% of the time (18% at +5); 3 Dusk Feather, 1 Quicksilver Scale, 2 Bristle Hide, 120 embers.
  Auto-battle goes for it first with its surest moves (sleep/stun ones, duelist Marks). Bot runs, 40 fights each
  (caught at skill 0.4/0.7/0.9): hero alone 12/15/19, hero and mage 15/22/24, with the duelist 23/37/38; no losses.
  Test fights: qsAlone, qsPair (beside a Tusker). GIFs docs/look/foes/quickscale.gif, quickscale-caught.gif. No lore
  entry yet.
- **Storm Kite's glide line** (js/foes/kite2-moves.js, kite2-fx.js): it picks its next move a turn ahead. When that is
  Wind Glide or Gale it flicks a spark down to the floor and a faint, broken line of static creeps across the floor:
  Glide's from it through one of the party and on past them (it dives along it), Gale's through two of them. The line
  stays until its turn (it brightens as it goes) and is gone once it has passed. It always waits for at least one of the
  party's turns after drawing a line. Whoever stands on the line is hit; nobody else is. Swap them out and the one coming
  in stands 24 px beside the line ("OFF THE LINE"); with nobody on it, it flies (or blows) its line through empty air.
  Glide lines pick another of the party over him about 70% of the time (he can't be swapped out). Statuses: Glide Line /
  Gale Line on it, On the Line on the fighter. Auto-battle swaps out whoever is on a line, but never swaps a newcomer
  straight back out before a Kite has moved (three kites' lines made it swap forever). Test fights: kgLine, kgGale
  (tough kite, party of three and a bench). GIF docs/look/foes/kite-line.gif (it hits), still kite-line-swap.png.
  Unsure: one swapped in stays at the side spot until they are swapped again (no walk back).
- **Thunder Ram's head to head** (js/foes/ram2-moves.js, ram2-fx.js): about 3 turns in 10 (never its first move, never
  twice running) it stamps twice, swings its head round, lowers its horns at one of the party and snorts (Head to Head:
  a stance). It waits with its head low, horns buzzing violet, an arc between the tips; a violet ring crackles on the
  floor under the one it faces (Faced Down icon), and that fighter always gets a turn first. Their Attack on it becomes
  Lock Horns: they run in and meet the horns, each press is a shove (violet clash, the ram shoved back), in their own
  style: hero 3 presses, mage Q W E keys first, duelist a key string, archer one held draw let go at the notch, healer a
  call of three answered. Then the heave. 60% of the presses in time (clean 1, good 0.75) wins: THROWN ASIDE, it is
  Stunned and loses its turn, and the heave hits (1.2 STR / 1.3 MAG). Lost: OVERPOWERED, it tosses them back and comes
  straight after them with Point Blank (1.5 STR, a short run, its own turn keeps its place). Left alone: on its turn it
  charges the place it faced (whoever stands there now) with a harder Thunder Charge (x1.35, a bellow first). Breaking
  it calls the challenge off. Auto-battle takes it up only when this fight's presses have gone well. Test fights:
  rmHorns (at the hero), rmHorns_mage/_duelist/_archer/_healer. GIF docs/look/foes/ram-horns.gif.
- **Ember Whelp's hiccups** (js/foes/whelp2-moves.js, whelp2-fx.js): it picks its next move a turn ahead; when that is a
  fire move (Ember Breath, Ember Fall) its throat glows coal-bright from then on (a slow pulse, light under its chin, a
  curl of smoke from its nose). A clean hit on it while it glows (one a move) gives a hiccup: a beat after the flinch it
  jumps, head jerked up, jaw clacked shut, a puff of smoke with a spark in it, HIC! n/3. Its fire going off as it should
  clears the hiccups, so the three must come in one glow. At three its fire move is Backfire: it draws breath, cheeks
  full, hiccups, fire comes out of its nose in two jets, "ah... CHOO": the sneeze throws its head down and the fire
  bursts round its own face (9% of its health), and onto any whelp within 120 px (7% of theirs, licks of fire, soot).
  It shakes its head, blinks, and puffs one smoke ring. The move is spent. Statuses: Hot Throat, Hiccups n.
  Auto-battle favours clean hitters on a glowing whelp. Test fights: whHiccup (two hiccups already, glowing),
  whHiccup0, whBrood (beside a second whelp). GIF docs/look/foes/whelp-hiccup.gif. Any hit (not only clean ones) was
  first tried: every fire move backfired with three of the party acting between its turns.
- Area 2 balance (tools/area2bal.js 20, before → after, wins at 40/60/80%): Three Storm Kites 19/20/20 → 20/20/20 (health
  left at 40% 51% → 68%); Ram, Kite and Jackal 13/20/20 → 16/20/20; Hunter's Nest (two kites) 5/19/20 → 12/20/20; Two
  Thunder Rams 20/20/20 both; Elite two Rams 14/20/20 → 13/20/20; Two Ember Whelps 15/19/20 → 12/19/20; Whelp, Ram and
  Kite 8/19/20 → 12/19/20; Elite three Whelps 10/20/20 → 7/18/20; Dragon stand-in 1/14/20 → 2/14/20. The kites lose the
  most: the auto-battle dodges every line with a free swap.

## 11. The rare runaway (the user, 2026-12-09: "rare run away i want" ... "rare forge material is good and decent exp")

(2026-12-29: the other five are built, plan 103.) One per area. Area 1's is the **Quickscale**: a small skink, dark body, one bright accent: a back of quicksilver scales
that flashes when it darts. It carries nothing and wants nothing; it is just fast and nervous.
- **When:** about one fight in 25 anywhere in area 1, alone or beside one common foe. It never comes in a run's first
  fight, and never more than once a run.
- **How it fights:** very fast (often first), Evasion 70, tiny HP (any blow that lands fells it). It doesn't attack;
  on its turns it darts, freezes, looks about. After its third turn it flees ("IT GOT AWAY!"), and the fight ends if
  it was alone.
- **How to catch it:** the duelist's Marks wear its Evasion down like any foe's; statuses that never miss land on it
  (a stun or a sleep stops the clock on its flight); the archer's lore moves; luck.
- **The prize:** a **Quicksilver Scale** (only it drops one) and a big XP burst (about five fights' worth at the act's
  usual level, paid in full even at that level). The Scale makes **Quickstep Boots** at the forge: Speed and Evasion.
- The auto-battle AI goes for it first and uses its surest hits on it.
