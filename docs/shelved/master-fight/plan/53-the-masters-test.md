# 53 · The master's test (2026-12-15)

The user, on area 3's first scene: "i think maybe we can open with the master fight actually, to test if they're ready
as a final area 2 act 3 boss (kinda secret but really just comes after the last boss)". Then: "i leave it to you and you
make stuff and i'll approve".

So: **after the dragon, the master fights the party in the yard.** It is area 2's real last fight. Beat it and area 3
opens. Nobody says it's coming.

## 0b. The flawless swordsman (built 2026-12-16 after "yeah rebuild entirely")

Built: the teacher has three new moves in place of Basics and Footwork: Tap (one touch with the tip, str 1.6), Mind Your
Feet (down the line at ankle height on one even beat) and Behind You (walks round behind one of them, one tap on the back,
str 1.7). The young him: The Click (walks up, stands, hidden draw, the sheath clicks and the cut opens; replaces Gone),
One Line (once down the line at walking pace, one cut each on a 0.8 s beat; replaces Through the Line) and The Point (one
slow thrust from home, the air off the point hits; replaces Shield). First Form stays in the code but is out of the kit.
Going Back was also made bigger the same day (three lines, snap zooms, rushing lines, a gleam, rings, the red glow; see the
changelog). Balance (tools/area2bal.js 100 master): 22 / 46 / 90 wins at 60 / 70 / 80% timing. Films: docs/look/foes/master/teacher-*.gif,
young-*.gif.


The user, after the craters: "i guess i didnt mean a real crater but just like the effect of a really strong hit despite
looking weak, and as a young person im imagining a skilled swordsman who makes no mistakes can we rework the whole fight
new moves etc".

**The feel, the whole fight.** He never hurries. He walks in, he walks home. Every swing is small: a flick of the wrist, a
short draw, a step. And every one lands like it weighed ten times as much: everything holds a beat, a boom, rings of air
thrown off the blow, the fighter driven back across the floor, the wind of it rolling the dust away behind them. (Built:
docs/look/foes/master/strong-hit.gif. No craters.)

**Half 1, the teacher.** Keeps its moves (Basics, Footwork, Who's tired?, Pick it up, Five Students, The First Form, and
his rule "Again."), done slowly with small swings and the strong hit. He is the old man taking it easy, and it still
hurts.

**Half 2, the young him: a swordsman who makes no mistakes.** He doesn't feint, doesn't rush, doesn't waste a motion. His
blows come on an exact, even beat (each move has its own steady rhythm, and he never breaks it), so a careful player can
read him; he punishes anyone who can't. His rule stays **Relentless** (block badly and he cuts you again at once).
New moves (the old Gone, Through the Line and Shield go):
1. **The Click.** He walks up to one fighter, hand on his sword, and stops. Nothing seems to happen. The sheath clicks;
   the cut was already made. Block on the click.
2. **One Line.** He walks through the party's line at walking pace, one small cut as he passes each fighter, all on the
   same even beat, and sheathes behind them. Each cut's force goes off as he passes.
3. **The Point.** From across the stage, one slow thrust that stops a hand short of a fighter's chest. The air off the
   point hits them anyway. Block when the point stops.
4. **Ten Steps.** Kept: he walks one fighter back across the stage, a cut on every step, the beat slowly closing in.
   Block all of them and he is thrown off balance.
5. **Thrown Sword** and **Swords in the Ground.** Kept as built today (the slow walk, the easy pull, the throw).
6. **Under the Arrows.** Kept, but he walks through the volley and not one arrow touches him.
7. **The Five at the Pass** (40%) and **The Pass** (30%, his ultimate). Kept.

What I'd like you to decide: build this as written, or change anything (a move to drop, keep or add, or whether the
teacher half should get new moves too).

## 0. The Old War (redesign, 2026-12-16)

The user, after the first build: "i genuinely think this fight should be cooler as its the literal master so can we coolify
the whole thing from step 0". A first redesign (tea cup in one hand, holding back less each part) was "too much like that
other secret boss - lets give him his own identity". Of three directions the user picked **the Old War**: "C seems coolest".
On the first stills (docs/look/foes/master/old-war-1..5.png): "seems cool but the moves need to be fundamentally different
too, the master was deadly as a young fighter and the moves need to show that, and i want him to start as the normal mode
and instead of bulky transition i want him to do the going to the past after an epic cutscene then fight with his deadly
relentless self".

So: **two halves.** First the old master as he is now, the teacher. Then a long scene takes the fight back into his past,
and the party fights **the young him at the pass**: deadly, fast, never letting up. The big second form ("roshi") is
dropped (its code, js/foes/master-big.js and the mb* moves, comes out when this is built).

**Lore (my choice, unapproved):** when the wound in the sky first opened, beasts poured down the mountain. A few held the
pass below it, and he was one of them. He has never talked about it.

### Half 1, the teacher (100% to 50%): the yard, the wooden sword
As built: Basics, Footwork, Who's tired?, Pick it up, "Again." (the drill: a badly blocked blow comes back), and Five
Students at 60% (the girl with the ember trail at the hero). No memory flashes yet: he is only the old man here.

### Going back (50%): the scene
1. He stops. The party is breathing hard; he isn't. He looks at the wooden sword for a long moment.
2. "You want to know what it was like." It isn't a question.
3. The sound goes. The colour drains out of the yard from the edges in, until it's old brown. A war drum, far away.
4. He walks toward the party, and with each of three steps he is younger: the beard falls away as ash, the hair goes
   black from the roots, his back straightens. The boards crack into mud under his feet.
5. The wooden sword splits down the middle in his hand. He lets it fall, and without looking takes a real sword out of
   the ground beside him, where a dead soldier left it.
6. Behind him the yard is gone: the pass, the soldiers' line, smoke, banners, the wound red in the sky. A horn.
7. Close on his face, young. He looks at the party as if they were the beasts coming down the mountain. Banner: the
   fight goes on.
The party keeps its own colours in the brown world: they are the only things really there.

### Half 2, the young him (50% to the end): the pass, a real sword
**His rule: Relentless.** The old him repeats a mistake to teach it. The young him punishes it at once: **block one of his
blows badly and he goes again straight away**, a quick follow-up cut at that fighter before anyone else can act (once per
move). Block everything clean and he has to reset, and you get a breath. He also takes turns faster than the old man.
His moves, every one fast, whole-body, a real blade, no wasted motion:
- **Gone:** he is just across the stage, then past one fighter, already sheathing. The cut opens on them a beat later:
  you block on the opening, not on him.
- **Through the Line:** he runs the party's line and back, five cuts in a random order, too fast to follow except by
  the glint on the blade before each one.
- **Spear:** he pulls a broken spear out of the mud and throws it so it goes through two fighters in a row, then runs
  in after it, rips it out and finishes with a kick.
- **Ten Steps:** he chases one fighter across the stage with ten quick cuts that get faster. Every clean block knocks him
  back a step; block all ten and he's thrown off balance, open for a turn.
- **Shield:** he snatches a fallen soldier's shield, charges, and bashes one fighter into the next.
- **Under the Arrows:** the volley from the far side comes down over everyone; he runs in under it, cutting, while the
  arrows land round him and never touch him.
- **The Five at the Pass** (at 30%, set piece): the ones who held the pass with him come out of the smoke, faded, one in
  front of each fighter with that fighter's kind of weapon. All of them strike at once.

### The Pass (his ultimate, near the end)
Input first, then the set piece: the horde comes down the mountain at him and at the party beside him, one key per
fighter in time with their drums; slow motion, one step, one cut across the whole pass; the front of the horde falls
apart along the line and the cut goes on through the party. Then the memory ends: far up the road a girl with a ponytail
walks away and looks back once. Then the yard again, and the old man, breathing hard. "Good enough." (Win or lose the
presses: standing at the end is a win.)

### What the research said, and what it changes (2026-12-16; the user: "really research what to make, build a plan and then execute")
- **A final exam that turns into the real thing.** The best-loved sword-master fight in games (Isshin in Sekiro) is a final
  exam whose later half is the same man in his prime, and each half brings new moves rather than faster old ones
  ([AV Club](https://www.avclub.com/boss-rush-sekiro-final-boss), [Fextralife](https://sekiroshadowsdietwice.wiki.fextralife.com/Isshin,+The+Sword+Saint)).
  So: the teacher's half teaches the timing, and the young half tests it with all-new moves.
- **Fast but readable.** Hard fights stay fair when every attack signals itself, and when they get harder through more
  and faster blows, not random ones; a player who fails should know why
  ([Game Developer](https://gamedeveloper.com/design/enemy-attacks-and-telegraphing), [molbv](https://molbv.github.io/blog/2025-07-08-boss-phases.html)).
  So: the young him has **one tell for everything: a glint runs along his blade just before each cut.** Our own rule
  from Sable stays: two blows to the same fighter are never closer than 0.42 s.
- **How a sword-drawing master really moves.** A drawing art has four parts: the draw that is already a cut, the finishing
  cut, the flick that shakes the blade clean, and the return to the sheath
  ([The Collector](https://www.thecollector.com/iaijutsu-sword-drawing-art-samurai/), [Wikipedia](https://www.wikipedia.com/wiki/Iaijutsu)).
  So: the young him wears the sword sheathed at his hip, and his moves are built from those four parts. **Gone** uses the
  last: the cut opens on you when his sword clicks home, so you block on the click.
- **The change is a story beat.** The phase change should be signalled at a set point and told as a scene, not a flash
  ([Game Developer](https://www.gamedeveloper.com/design/boss-battle-design-and-structure)). So: Going back is a full scene
  at 50%, with the camera, and nothing can hit during it.

### Build plan (replaces section 6 from here)
All of the young half lives in new files, js/foes/master-young-moves.js and master-young-fx.js (his look, the pass, the scene, the moves, Relentless,
the effects and sounds); master-moves.js keeps the teacher and picks between the halves.
1. **His young look:** the town model with black hair, no beard, a steel sword, a black sheath at his left hip.
2. **The pass:** the brown world painted once, laid behind the fighters for the rest of the fight (the way Sable's world
   is), the yard's near posts hidden, the party left in their own colours.
3. **Going back** (50%): the scene as written above, with the camera on him; no blows.
4. **Relentless:** a badly blocked blow gives him a turn at once (once per move): a quick cut at that fighter. He says nothing
   (the old him talks; the young him doesn't). Block all of a move clean and his next turn comes later.
5. **His moves:** Gone, Through the Line, Spear, Ten Steps, Shield, Under the Arrows. Each filmed and checked frame by frame.
6. **The Five at the Pass** (40%) and **The Pass** (30%, the end): the horde, the cut through all of them one by one, the
   girl on the road; then the memory ends and Good enough plays.
7. **The big second form comes out** (master-big.js off the page, its moves out of the kit).
8. **Auto-battle and balance:** swap and Brace for Relentless; about half won at 70% timing.

**Built 2026-12-16** (steps 1-8). The rules are in js/foes/master-young-moves.js; the pass, the scene's camera, every move's
effects and the sounds are in js/foes/master-young-fx.js (two files, as the other foes have). His age, sword and sheath are
channels on his body in master.js (yg, sw, sh, hu). Notes:
- Going back is about 10.6 s. The yard fades to old brown from the edges in, he walks three steps toward the party and gets
  younger with each one, the wooden sword snaps, he pulls a sword out of the ground, and the yard breaks open from his feet
  to show the pass. The yard's lamps and near posts go with it.
- Between moves the young him stands with his hand on the hilt; after The Pass the pass fades out, the yard comes back and he
  is old again.
- His one tell is a glint along the blade before every cut. Each move also has a line under its name (js/foetells.js).
- (second round, same day) The pass's floor starts at FLOOR_TOP and is painted 10 px past each edge (MY_M) and drawn at 2x,
  so it lines up with the stage. The scene's flashes are W.flash in myWorldOn; the burn is in the drawSlowBack wrapper; the
  bars, old film and ash gust are drawn over the screen from a HeroFx.drawUI wrapper. mtBack is no longer ranged (reach 70),
  so its adv steps move him. New effect kinds: myShed, myStrike, myIai, myVolleyArc.
- Ten Steps is eight cuts (the gaps close from 0.6 s to 0.42 s). Block all eight and he is thrown off balance.
- The Five at the Pass comes at 40% even if a blow takes him past 30%; The Pass comes next.
- The comrades in The Five are his own young body with other hair, faded brown. The horde is the tusker's body, darkened.
- The big second form is off every page (master-big.js stays on disk, loaded nowhere). film.html's &big is now &young.
- Balance (node tools/area2bal.js 100 master, his blows at the pass x0.92): 60% timing 7/100, 70% 48/100, 80% 84/100.
- Auto-battle needed nothing new: it already blocks and swaps, and Relentless is a normal move aimed at one fighter.
- (third round, same day) Swords stand in the ground of the pass (MY_FIELD0, u.mem.swords, drawn as View.props). Thrown
  Sword and Swords in the Ground walk to one, pull it up without effort, let it hang, throw it; it sticks where it lands.
  He moves slowly and deliberately in these: the user wants "long, slow and calculated movements that knows the
  battlefield", and the first pull to be nonchalant, not a light show (a reveal scene was built and taken out).

## 1. Where it sits

| When | What happens |
|---|---|
| The dragon falls | As now: the embers rise, the hand on the edge of the wound, cut to black (scene 18, plan 27) |
| Home | **Five back** as now. It ends with the master: "Get some sleep. Ask me again when you can stand up straight." |
| The next morning, straight on (new) | **Stand up straight.** The yard at dawn. The hero is already out there with the practice swords. He asks again. The master puts his tea down. The others come out to watch, then the master tells them to pick up their weapons too. The fight |
| Won | **Good enough.** He stops the fight himself. The area 2 clear screen. Area 3 opens at the Gate |
| Lost | Nothing is taken: area 2 is still cleared, the run's spoils come home. Area 3 stays shut. The Gate gets a new destination, **The yard**, a single fight, to try again whenever they want |

- It isn't on the map and isn't marked anywhere. That's the "kinda secret" part. The first time, it just happens.
- **Every later area 2 clear doesn't bring it back.** Once won, the yard closes.
- The yard is the field the town already has (`yard`), at dawn.
- All five fight. The swap, Kindle and pair moves all work. He is alone.

## 2. Who he is in this fight

He taught the hero everything. He has watched every one of the party train in his yard between runs. **He knows their
habits, and he grades them out loud.** It's a test, not a fight to the death: he never draws a real blade, only the long
wooden practice sword he always carries.

- **Voice:** very few words. "Late." "Again." "Better." "Who's tired?" Dry, never cruel. He doesn't praise anyone until
  the end, and then it's two words.
- **Look:** the one in town (js/keepers.js KEEPER_MASTER): white topknot, white beard, dark green wrap, a gold knot at
  the belt, the wooden sword. Drawn again at fight size in the fighters' style. Three takes shown first (section 6).

## 3. What makes him his own

Checked against every boss so far (docs/enemy-checklist.md). The ones closest to him, and how he differs:
- The Frozen Bearer fights in the hero's style at half speed, then full. **The master doesn't copy anyone.**
- The rival blocks badly timed cuts and counters a sloppy string. The secret boss only lets perfect presses through.
  **The master lets everything through. What he punishes is the same mistake twice.**
- The Collector takes moves. **The master takes weapons, for one turn.**

His one rule: **"Again."** When a fighter blocks one of his blows badly (late, early or missed), he stops, says
"Again.", and does that exact blow to that fighter again on his next turn, slower the first time. Block it clean and he
says "Better." and moves on; that fighter gets a little Focus. Miss it twice and it lands full strength. It's a drill,
like a real lesson: it makes the player fix the thing they just got wrong.

## 4. His moves (ideas)

Every move: whole body, the sword lands with him, his own trails (pale wood-grain streaks and dust, no fire, no magic
glow). Damage is set later with the auto-battle runs.

| # | Move | Kind | What happens |
|---|---|---|---|
| 1 | **Basics** | Physical | Three plain cuts, high, low, high, at one fighter. The plainest thing in the game, done perfectly. Two-beat rhythm the player already knows from the hero |
| 2 | **Footwork** | Physical | He steps through the party's line without seeming to hurry and taps each of them once on the way, in a random order (`mix`). Light hits, five presses |
| 3 | **Who's tired?** | Cunning | He points his sword at whoever has been on the stage the longest and goes after them for two turns. Swap them out and he nods |
| 4 | **Pick it up** | Cunning | A flick that knocks one fighter's weapon out of their hands. It lands behind them. On their next turn they either fetch it (the turn is spent) or fight bare-handed (weaker, but they act sooner) |
| 5 | **Again.** | Rule | Section 3. Any badly blocked blow comes back |
| 6 | **Five Students** (set piece, phase 1, at 60%) | Physical | He moves so fast there are five of him, one in front of each fighter, each one in a different school stance. They all strike at once, one press each. **The fifth one, in front of the hero, is a girl with a ponytail, and her cut leaves a trail in the colour of the hero's ember.** The hero's sword hums. Nobody says anything. (The player may not catch it the first time. The second time they will) |
| 7 | **The First Form** (ultimate, phase 2, at 30%) | Physical | The school's first cut, the first thing he ever taught the hero. The stage goes quiet. He walks slowly to each fighter in turn and does it once: one long, honest wind-up, one press. Then he stops and lowers the sword. That is the end of the fight, win or lose the presses: block them all clean and the clear screen says so |

**Phase 2 (from 50%):** he takes the tea cup off the fence and sets it down somewhere safer. After that "Again." brings a
blow back at full speed, not slower.

**His second form (2026-12-15, the user: "i want him to go roshi on them in his second form"; look approved after three
rounds: "he looks dumb", "the neck is a bit awkward", "can you put some care into it", "the chest feels a bit too big", then
"Yes, build it").** At half health, instead of the tea cup: **Full Strength.** He sets the sword's point on the boards and
breathes in; a flash and a burst of steam, and he steps out of it twice the size, the top torn off and the sword through his
sash across his back, flexing. His head and moustache stay exactly as they were (the joke). From here he fights with his hands,
and "Again." comes back at full speed:
(2026-12-15, the user on the first set: "i think he could be way cooler, just change the moves overall to be more cool".)
- **Hundred Fists:** a dash in, four fists as fast as he can throw them, then an uppercut from the floor.
- **Earth Splitter:** he jumps out of sight, his shadow grows under the first of them, and he comes down with both fists;
  the floor splits down the line and bursts up under each of the others.
- **Who's tired?:** he points at whoever has been out longest, then charges them shoulder first and skids out past them.
- **Air Fist:** from where he stands, two punches at the air; balls of hard air cross the yard, maybe at two of them.
- **Whirlwind:** he spins across the yard with both arms out, hitting each of them in turn, then wobbles home dizzy.
- **Big Shout:** he breathes in until his chest swells, then shouts; the shout knocks into all of them, nearest first.
- **Too Slow:** he is suddenly behind one of them (afterimages trail him): a chop to the back of the neck, then in front
  again, a flat palm to the chest, then home in a blur.
- **Catch!:** he stamps, a slab of the floor jumps up into his hands, he staggers under it, then throws it at one of them.
- Earth Splitter lands where its shadow is (fixed 2026-12-15: the shadow had gone to the nearest, Ash, while he came down
  on the one the move was after, Sophie).
At 30% he is spent: he lets the breath out, shrinks back to himself under steam, and does The First Form with the sword.
Body: js/foes/master-big.js (a hand-typed torso, 28 by 24, never scaled; arms, legs and sash in code). Looks:
docs/look/foes/master/second-form*.png; films 7-12 in the same folder.

**He doesn't fall.** At 30% he does The First Form and stops. If the party falls first, he helps them up.

## 5. The scenes

Written in plan 14's voice: a second of quiet before the first words, nothing said straight out.

- **Stand up straight** (before): dawn. The hero is in the yard. "You said ask again." The master looks at him a long
  time, puts the cup on the fence post. "Fine. All of you, though." Celestia: "Before breakfast?" "Before breakfast."
- **Good enough** (after a win): he lowers the sword. Everyone's on the ground or nearly. "Good enough." Tess: "That's
  it?" "That's a lot." He picks the cup up again and it's cold. He drinks it anyway. Then, to the hero only, while the
  others are getting up: "She was faster." And he goes in before the hero can ask who. (The first time the player hears
  of "her" from anyone but the sword.)
- **Lost:** he helps each of them up, one at a time, and says one thing to each about what they did wrong. Then: "Come
  back when you've slept."

## 6. Order to build

1. **His fight body is his town model** (the user, on three new looks: "can't we just use the same model"). js/foes/master.js
   draws KEEPER_MASTER as in town; the only addition is that each leg leans to where its foot is, so he can step and lunge.
   Five poses drawn (docs/look/foes/master/poses.png, tools/master.html): at rest, ready, raised, cut, hit.
2. His body: idle, walk, hurt, the hand-up at the end. Filmed.
3. Moves 1 to 4 and the "Again." rule. Filmed. **Built 2026-12-15** (the user approved the poses: "yes build his moves"):
   js/foes/master-moves.js (moves, rule, choice of move), js/foes/master-fx.js (wood knocks, pale smears, dust, AGAIN. / BETTER.),
   films in docs/look/foes/master/. The First Form built with them; he stays at 30% until it's done, then yields (engine: kit
   `holds`). Simplified for now: Pick it up gives Weak for two turns instead of the fetch-or-bare choice; the tea cup at
   half health is not drawn (Again. still speeds up). Not yet in the run; stand-in numbers (node tools/area2bal.js 30 master).
4. Five Students and The First Form. Filmed. **Five Students built 2026-12-15** (film 17): at 60% (before Full Strength
   at 50%) he stays where he is with his sword low, and a pale copy of him in a different stance stands in front of each
   fighter on the stage; they cut a fifth of a second apart, one press each. The one in front of the hero is a girl with a
   ponytail, drawn from the hero's own body in his ember colour; her cut is ember too, and his sword hums after it.
   (Choices made alone: copies only for the fighters on the stage, not five every time; the girl uses the hero's body
   until the sister gets her own drawing in area 3.)
5. The scenes, the fight's place in the run (after Five back), the yard on the Gate after a loss, area 3 opening on a win.
   **Built 2026-12-15** (js/mastertest.js; films docs/look/foes/master/18-mt*.gif): "Five back" ends and the morning
   comes straight on, the first time only (Stand up straight, then the fight in the yard, the party as chosen, at full
   health). Won: Good enough, Bank.story.masterWon, area 3 at the Gate. Lost: he helps them up (one thing said to each),
   area 3 stays shut, and the Gate gets a row, The yard ("Ask him again."), which goes straight to the fight. Area 2 stays
   cleared either way. A save that had already seen "Five back" gets The yard too; one already past area 3's first act keeps
   area 3. Choices made alone: his three lines to the losers are general (not about what each did in that fight), and the
   retry has no scene before it. Still to do: the fight's end prompt says "the run is over" on a loss (main.js, after the
   plates change there is done).
6. The auto-battle taught: block clean on "Again.", swap on "Who's tired?", fetch the weapon or not.
   **Built 2026-12-15** (js/foes/master-moves.js, mtAutoOn; tools/area2bal.js calls it). Auto-battle swaps out whoever
   Who's tired? is after when someone on the bench has over half health (he nods), and Braces anyone he hunts or owes a
   blow to when that blow could drop them (the hero, who never leaves the stage, included). Auto-battle doesn't press keys,
   so "block clean on Again." is for the test bot: it blocks a repeat with half of its missing skill added back, as a
   player who heard "Again." would. Pick it up still gives Weak (step 3), so there is no fetch choice to teach yet.
   node tools/area2bal.js 12 master: 40% 0/12, 60% 6/12, 80% 10/12 (before: 0/6, 2/6, 4/6).
7. His song: the master's theme in the house style (it can use the yard's town music as its start).
   **Built 2026-12-16** (js/songs/boss-master.js; js/music.js plays it for him). "Again.", B-flat, 132: the yard's march
   tune on horn and violins, wooden swords knocking under it; AGAIN. plays its first two bars, stops dead on two knocks, and
   plays them again with more players; First Light on one violin in the slow part; the climb; the tune in C. "Who's Tired?",
   from his second form, B-flat minor, 152: the same tune heavy, giant drums; First Light with the choir in THE FIVE; the end
   in C minor. node tools/songcheck.js: clean. The user kept it ("Keep it", 2026-12-16).
8. Balance: about half of runs win at 70% timing at area 2's end levels; a loss costs nothing.
   **Done 2026-12-16.** His strength went from 62 to 77 (js/foes/master-moves.js; the numbers in js/foes/master.js are
   overwritten there). node tools/area2bal.js 100 master, at area 2's end level + 1: 40% 0/100, 60% 12/100, 70% 49/100,
   80% 85/100 (before: 70% 46/60). The fight's end prompt now says "continue" after a loss to him instead of "the run is
   over", and the top label reads THE YARD (js/main.js).

## 7. Choices I made without asking (change any)
- It follows Five back straight away, the next morning, rather than waiting for the next trip out.
- Losing costs nothing, and the yard stays on the Gate until he's beaten.
- He never falls; 30% ends it.
- "She was faster." is the first time anyone but the sword mentions her.
- The fifth of the Five Students is her.
