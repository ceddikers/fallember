# 69 · His sister, the three talks, and the master's fight (2026-12-22)

The user: "can we make his sister's model and animations? Also, I wanna add a master battle but more planned. So develop
a plan for all of this and those talks after the dialogue update is done".

This covers everything between the truth at the top (built, js/stranger3-story.js and js/truth-home.js) and the true last
fight (plan 52 section 7, not planned here). Built so far: her look (docs/look/sister/4-soft.png), her body (js/foes/sister.js) and her
seven moves (js/foes/sister-moves.js, js/foes/sister-fx.js), waiting on a verdict. None of it is in the game yet.

**The dialogue update** is the full rewrite running in another session since 2026-12-22. Until it's finished, nothing here
touches a script file it might be editing. Every spoken line in this plan waits for it, and is written from the
DIALOGUE.md it leaves behind. Notes below say what happens in a talk. They are not lines.

---

## 1. The order of things after the truth

Act 3 can be picked at the Gate once it's been reached, so a "climb" here is one act, not three.

| Step | Where | What | What it leaves the player with |
|---|---|---|---|
| Built | Top, then the Yard | The truth. The master tells what he knows. "Ask me again" | A reason to go back up |
| 1 | Top, first climb | **Spar 1**: she is only fire. **Talk 1** | She's funny, and she's a stranger to him in places |
| 2 | Top, second climb | **Spar 2**: half of her is back. **Talk 2**, which turns into an argument | What happened to her. He goes home angry |
| 3 | The Yard | **The master's fight** | He says the word he said to her once |
| 4 | Top, third climb | **Spar 3**: all of her. **Talk 3**, the goodbye | She has decided |
| Later | Top | The true last fight (its own plan) | |

**Why the master's fight goes there.** In the scene built today he says he told her she was ready, and she never came
back. So when Ash comes home from the second climb and means to finish it, the master won't say that word again until he
has seen it for himself. The fight has a reason only he could have, and it needs her in the sword to work.

**What happens to the Stranger.** From the first climb on he stands aside at the edge of the ring with his lantern, and she
is act 3's boss. He watches the spars. After the third talk the player can choose which of them to fight up there, so
nothing already built is lost.

---

## 2. Her look

Drawn on Ash's own skeleton (js/hero-gc.js), the one from the rework, so she moves in the same school. She stands
straight and easy. He crouches. That one difference tells them apart at a glance.

**Third round.** On the first three looks the user said "i want her to be cute", and on the cute ones "can we go even cuter, look at
hoyoverse female character designs". What their girls have in common, taken as method and never as anyone's actual look: a shape
over the head you'd know from far away, big hair that changes colour toward the ends, long locks by the face, large eyes in two
colours, a tiny waist and then a flare, sleeves too big, and one idea in all of it.

**Her idea is first light** (docs/look/sister/4-soft.png, 4-soft-standing.gif, tools/sister-soft.js). She is a sunrise from head to hem:
- **Half a sun** comes up behind her head, a thin gold ring with small flames for rays. It's hers alone.
- Hair from silver to rose to a soft peach at the very ends. Violet eyes that turn rose at the bottom, a blush, no mouth.
- A short coat in the same order: violet, a gold edge, a band of peach, a line of white. Bell sleeves, a red scarf, rose boots.
- She stands straight. Relaxed, the sword trails behind her from a hand at her hip; ready, the point comes round toward you.
  Her arm and her hand on the grip always show. Ash is black and low, she is bright and tall.

**Fourth round.** The user on the third: "can we make it so she isnt holding the sword so weirdly" and "the hair looks a bit weird, can
you restart the design a bit". Her hand had been hidden, so the sword grew out of her back; the hair was separate tubes with sharp
orange ends, like claws. Now the hair is one smooth sheet with strands, a shine band and soft ends.

**Picked 2026-12-22: 1, long and loose** ("long and loose is good").

| | Hair | For | Against |
|---|---|---|---|
| **1** | **Long and loose**. *My pick* | The cleanest, and the fade from silver to rose has the most room | One shape, so it needs good movement in a spin |
| 2 | **Two low tails**, a red bow | Livelier, two shapes to swing | The bow sits close to her face |

**The sun is the sign for section 3's rule.** While she has the fire, the rays burn. When someone takes it, they go out and the ring
turns grey, and they catch again when she gets it back. In First Light the whole sun rises.

Her portraits need one new sheet from the user: the same twelve feelings, with this face, coat, sun and hair. The prompt gets written once
the hair is picked. Dropped but kept: 1-looks.png (too stern), 2-cute.png (cute, but plain), 3-dawn.png (the claws), flame-shaped tufts of hair
(they read as fox ears), and two slimmer suns (one read as nails, one as a queen's crown).

**How much of her is back.** She said she has only bits of herself. Her body shows it, with any hair:
- **First climb: only fire.** The shape of a person, eyes, hair. Her feet don't quite make it to the floor.
- **Second climb: half.** Herself down to the belt, fire below it. The line moves up and down as she fights.
- **Third climb: all of her.** Colour, boots, a shadow. A little fire left at the hem and the hair.

It is one body with a setting, not three drawings, so every move works in all three.

**Her fire is not his.** His is red. Hers is the colour of first light: red at the root, gold, nearly white at the edge.
Embers always go *up* off her. Everywhere else in the game they fall. That is held back for her.

### What gets drawn and animated

| Set | What |
|---|---|
| Views | Side, three-quarter, front, and from behind (Ash has no back view yet either; the talks need both) |
| Standing | Sword trailing at her side, shifting her weight, blowing hair out of her face, bouncing on her toes, hiding the sword behind her back and leaning in to look at him, tapping the blade on her shoulder when Ash takes too long |
| Moving | Walk, run, a sliding stop, a jump and a flip, stepping out of the sword, going back into it |
| Fighting | One set of keys per move (section 3), a block, a hurt pose, knocked back, and stopping when she has had enough: she sits down |
| Talking | Sitting with her legs over the edge, leaning back on her hands, elbowing him, pushing his head down, pointing, arms crossed, looking away, standing up |

The bar is Ash's rework: 0.10 to 0.18 s into each contact, foot then hips then chest then hands then point, and each
follow-through is the next wind-up.

---

## 3. The spars

**The feel:** a big sister who is better than you and enjoys it. Fast, teasing, never cruel. She laughs when she's hit.

### Her rule: there is only one fire
She steps out of his sword and takes the fire with her. Ash's blade goes dark. From then on there is one fire on the
field, and whoever holds it is stronger.

- **While she has it,** every move of hers has a second half made of fire, and she hits harder.
- **Block a burning blow clean and you take it.** It jumps to that fighter's weapon. They hit harder and set Burn.
- **She wants it back.** Her next move goes for whoever is holding it. Block that badly and she has it again.
- So the player always knows who is next, because they chose it: give it to someone tough, or swap them out with it.
- **While she doesn't have it,** she's bare steel: quicker, shorter, lighter hits.
- Ash's fire moves still work while his blade is dark, without their fire. (The Stranger does this to him for a few turns as a trick.
  Here it's the whole fight, and he can take it back.)

Checked against the others: the Shrouded Man goes for whoever shuts his sword, and the Collector's chain whip for whoever
moved last. In both, being picked is a punishment. Here it's a prize you can lose.

### Her moves
Names are stand-ins. "Holds" are the waits before the cut; she picks one each time and never the same twice running.

| Move | From | What it looks like | How it's blocked |
|---|---|---|---|
| **Three Cuts, and One More** | Spar 1 | Ash's own first move, done properly. The player has pressed this rhythm hundreds of times. Then a fourth cut he was never taught, off the back foot, spinning | Three presses in his own rhythm, slowed to 0.46 and 0.60 s so each can be blocked. The fourth comes 0.7, 0.95 or 1.2 s later |
| **Elbow** | Spar 1 | She strolls in, knocks his guard aside with the flat, and cuts through the gap she made | Two presses: the light tap, then the real one after 0.5 or 0.85 s |
| **Off the Roof** | Spar 1 | She jumps straight up out of the picture. The camera goes up with her, waits, and comes down with her, heel first and then the blade | One press as she lands. The hang is 0.9, 1.3 or 1.7 s. Her shadow shows who |
| **Made You Look** | Spar 2 | She throws her scarf over a fighter's head and cuts through it. The two halves drop | One press as the cloth bulges. Lit, the cloth burns away first |
| **Full Circle** | Spar 2 | She runs one lap round the party with the blade dragging, and a wall of fire stands up behind it. She skids to a stop and the circle closes | One press each as she passes, in the order she reaches them. Her one move that hits everybody |
| **Up** | Spar 3 | She slides in under the guard and cuts straight up. They both leave the ground. Two more meetings of the blades in the air, then she kicks off and lands walking | Three presses, the last one in the air |
| **First Light** | Spar 3, once, at a quarter health | Everything goes dark but the line of her blade. The line gets longer until it's a sunrise. One cut | One press each, 0.45 s apart. Beat by beat below |

**As built (2026-12-22, verdict pending).** The user: "design her moves and make them amazing take inspo from hoyo games". What was taken is
method, from the Zenless Zone Zero team's notes on Miyabi (hoyolab.com/article/35641363): cuts that last 12 to 20 pictures, a dead stop before
the big one, an ending for every move that shows who she is, and a sign of her own in the effects. Hers is the sun and its flame-toothed edge.

| Move | How it ends |
|---|---|
| Three Cuts, and One More | A half sun comes up behind the one she hit; a backflip and a curtsy |
| Elbow | She leans on them, cuts her way round, and walks off waving |
| Off the Roof | Lands with a pillar of light, kicks off, dusts off her skirt |
| Made You Look | Half the scarf flies back to her hand and she ties it again |
| Full Circle | The ring of fire flares and closes; a skid, and a click of the sword |
| Up | A turn in the air, and she lands walking |
| First Light | The colour drains out, one line of light, and her cut brings the colour back. A sun rises behind them all |

Checked: all 17 hits land when they look like it (tools/hitsync.js), no hidden errors or missing poses (tools/movecheck.js). Not built: the one
fire and who holds it, how solid she is in each spar as a rule of the fight, her numbers, her songs, and every line (names, calls, hints).

**First Light, beat by beat:**

| Time | Her | The picture |
|---|---|---|
| 0.0 | She stops playing. Both hands on the sword for the first time | The song drops to one violin |
| 0.8 | Back foot out, blade held level behind her | The stage dims from the edges. Embers stop, then start to rise |
| 1.8 | Still | One thin gold line along the edge of the blade |
| 2.6 | A breath in | The line runs out past the blade, floor to sky, both sides of the stage |
| 3.4 to 4.6 | She goes. One step, one cut, through all of them | Slow motion for the step, full speed for the cut. One press each, 0.45 s apart |
| 5.2 | Behind them, sword already lowered | Full daylight for a second. Then the colours come back |

### Each spar

| | Spar 1 | Spar 2 | Spar 3 |
|---|---|---|---|
| Her | Fire | Half | Whole |
| Moves | 3 | 5 | 7 |
| Length for the test bot | about 3 min | about 4 min | about 6 min |
| Wins at 60% timing | 8 in 10 | 7 in 10 | 6 in 10 |
| Ash wins | **Three Cuts gets a fourth cut**, for good | A keepsake | **First Light**, his late ultimate |

Win or lose, she stops, sits down, and the talk happens. Winning is for the prize. If the party falls, the climb still
counts and she can be sparred again next time.

**First Light fills a gap.** Plan 52 says Ash's late ultimate needs a new idea since the two swords were dropped. She
teaches it to him by using it on him. In the true last fight she's no longer in the sword, and he still has it.

---

## 4. The three talks

Written after the dialogue update, one at a time, each shown before the next. What they are:

**Talk 1, after spar 1. They sit on the edge of the ring with their legs over the side, seen from behind.** Mostly funny.
She can't remember how old she was. She asks him what she looked like, and he's bad at describing it. The one thing she
does remember is leaving while he was asleep, because it was easier. He says it's fine. It isn't, and they both leave it.
He asks what she wants. Still no answer.
*The camera stays wide. The wound is in front of them, and the two of them are small.*

**Talk 2, after spar 2. Standing up, because it's an argument.** What happened to her:
- She got to the top alone. Nobody was there that day.
- She began pulling the wound shut, as he did, and heard them, as he did. She let go, as he did.
- She stayed to look for another way, instead of going home. The mountain got her before she found one.
- The last thing she did was throw the sword back toward town, so that nobody would come up looking for her.

He's furious. She could have come home. She says he's one to talk. It isn't settled when they leave, and he carries her
down without speaking.
*The others are at the edge of the ring pretending not to listen.*

**Talk 3, after spar 3. The goodbye.** She is whole now, so she can hear the others in the wound, and she did what nobody
has done in all this time: she asked them. The Stranger has been keeping them safe and never asked whether they wanted
it. They want to go. So does she. The Stranger hears this too, and says nothing.
She asks Ash to close it. He doesn't agree that night. He says he'll carry her up.
*Short. Nobody makes a speech. At least one joke, and she makes it.*

**Why this version:** the closing stops being something Ash does *to* all those people. It gives the Stranger a real reason
to stand in the way in the true last fight, too: he is keeping one ember that said yes.

**These are the most personal scenes in the game, so the story here needs your yes before I write a line.** The parts I made
up: that she stopped for the same reason he did, that she threw the sword home, and that she asks the others.

---

## 5. The master's fight

### Why the last three versions failed
Read from plans 53, 64 and 65, the changelog and what you said ("why cant we get ink master level animations", "the
animations are all kind off"):

1. **The body came last.** He was the town drawing, stretched. Thirty-six poses were made, then re-posed, then the body
   was rebuilt under them. The Ink Master had a fighting body before she had a single move.
2. **Too much was built before any of it was approved.** A whole kit, then another whole kit, then a second fight on top.
3. **The idea kept changing.** Tea, the old war, the trip to the past, three stances, the young self: five fights in four
   days.

So this time: one idea, his body first, and **a hard stop. If his body and one cut don't get your yes, nothing else is built.**

### What stays from your answers
He is far above us. A duel of blades, warm and personal, like a sword master duel. He stays old. One wooden sword, three
stances, and later a power nobody has seen. All five fight. Still between cuts, sudden in the cut, small swings that land
like a quake. No light shows, no trip to the past.

### The one idea: she had all his lessons
His best student is in Ash's sword, and she's never beaten him either. **She calls his moves before he makes them.**
It's his two students against him.

| Part | His health | Stance | Her calls |
|---|---|---|---|
| 1 | 100 to 65 | Low | **Right, and early.** She names it 1.2 s before the cut. This is how the player learns the moves |
| 2 | 65 to 35 | Hip | **He can hear her.** Half the time he starts what she called and changes it. His front foot tells the truth: flat, it's what she said; heel up, he's changing |
| 3 | 35 to 10 | High | **She's never seen this one.** The ash fire. No calls. The player reads him alone, with everything the first two parts taught |
| End | 10 | | One Lesson |

**His guard.** Hits barely hurt him while it's up. Only the party's blocking wears it down: a clean block, a clean answer, a
won lock. When it breaks he is open for one round. Defend well, break him, spend everything, defend again.

Checked against the others: the rival calls his own moves and lies about them. Here somebody else calls them, on our side,
and he's the one listening. No other boss is broken only by blocking.

### His moves
Four of them were drawn by you as reference sheets (docs/shelved/master-fight/look/refs). Those come first.

| Move | Stance | What happens | How it's blocked |
|---|---|---|---|
| **From the Floor** (sheet 2, the rising cut) | Low | He walks up, stops a step short, and the point comes up off the boards | One press. Holds of 0.6, 1.0 or 1.5 s |
| **Three Doors** | Low | High, low, a wait that's too long, then the middle. One fighter | Three presses: 0.5 s, then 0.8, 1.1 or 1.4 s |
| **Long Draw** (sheet 4) | Hip | Hand on the sword, very still. Then he's across the stage. For that one step a gold outline of him, young, goes ahead of him | One press. The front foot lifts 0.35 s before, every time |
| **The Lock** (sheet 5) | Hip | The swords catch and he leans. The fighter's feet slide back | Two presses in the lock. Win and he's thrown back, guard with him |
| **Be Quiet** | Hip | He raps Ash's sword with the stick. She says something rude and can't call anything for two turns | One light press. Clean, and he misses the sword and she keeps talking |
| **Falling Cut** (sheet 3) | High | Overhead, straight down. The ash fire comes down the same line after it | Two presses, the wood and then the fire, 0.5, 0.7 or 0.9 s apart |
| **Ash Row** | High | One flat sweep along the row, and the fire runs back along it the other way | One press each on the way out, one for a random fighter on the way back |
| **Your Turn** | Any | He lowers the sword and says a name. The others step back. One short lesson with that student, in their own press style | Four presses. Once for each fighter in the whole fight, so five in all |

Every hit counts on contact, where it looks like it lands (docs/changelog.md, hit-sync). The quake comes *after*: the boards
jump, dust goes out, and the fighter slides back.

### From the Floor, beat by beat
The first thing built after his body, and what you'd judge him on.

| Time | Him | The picture and sound |
|---|---|---|
| 0.0 | He walks. Not fast. The point drags behind him | Feet on boards, the scrape of the wood |
| 1.1 | He stops one step short, weight on the back leg, the point touching the floor | Everything goes quiet |
| 1.1 to 1.7 / 2.1 / 2.6 | He sinks a little, the whole time | The beard and the sash settle. Nothing else moves |
| Last 0.35 s | The front foot turns out. The hips start | The tell. The same length every time |
| Contact | Foot, hips, chest, hands, then the point, 0.13 s from floor to chest. The blade is *in* them on this frame | One dry crack. The picture holds 0.08 s |
| +0.08 | The cut carries on past his shoulder | The boards jump, dust rolls out behind the fighter, a low boom |
| +0.5 | He's standing upright with the sword up, looking at them | Dust settles |
| +0.9 | He turns his back and walks home | |

### One Lesson, the end
At 10% he puts his heels together and bows. He has never done that to them before.

1. One cut each at Tess, Sophie, Simon and Celestia, each in that student's own press. The bench steps in for theirs. Each clean one
   is that fighter's weapon meeting his.
2. Then Ash. He goes for the big one, over his head with the ash fire on it.
3. **She steps out of the sword beside Ash,** in whatever shape she has by then. The two of them cut together, one from each
   side, the same first cut from the same first lesson. One press, and it's the last one.
4. The wooden sword breaks. Half of it goes spinning across the yard.
5. He looks at what's left in his hand. Then at the two of them. **And he says it: ready.**

Lose the presses and the end is the same. Only the clear screen says how it went. A party with someone missing skips that student.
If Ash came alone, it goes straight to step 2.

### After, and losing
- **Won:** the third climb opens. The half sword is a keepsake. He keeps the other half.
- **Lost:** nothing is taken. The Gate keeps a row for the Yard, to try again whenever they like, with the same gear and the
  same boons as the climb they came home from.
- **How hard:** the Stranger's numbers. At 40% timing almost never, at 60% about seven in ten, at 80% nearly always.
- **Song:** the shelved songs are still there and get listened to first. Whichever stays, one violin plays whenever she's
  calling. In Be Quiet, it stops.

### His body
Built new, from your seven sheets, the way the Ink Master is: head, chest and hips drawn separately, real knees under
the wide trousers, and the beard, topknot and sash hanging free. Low and wide, and as tall as the party when he stands up. Not one row of
the town drawing in it. The town keeps its own small one.

The test, side by side with the Ink Master in one film: his three stances, his walk, From the Floor, and getting hit.

---

## 6. The order to build, and where I stop for you

| # | Step | Waits for the dialogue update? | You approve |
|---|---|---|---|
| 1 | Her look. **Done:** long and loose | No | **The look** |
| 2 | Her body, and all seven moves. **Built, verdict pending** | No | **The films** |
| 3 | Spar 1: the one fire, on three of the moves | No | A fight to play |
| 4 | Talk 1, and the first climb in the game from start to end | **Yes** | The lines, then the scene |
| 5 | **The master's body, his walk and From the Floor, beside the Ink Master** | No | **A yes, or the fight stops here** |
| 6 | Spar 2: two more moves | No | Films |
| 7 | Talk 2 | **Yes** | The lines, then the scene |
| 8 | The master, part 1: Low, his guard, her calls | Calls only | Films, and playing it |
| 9 | Part 2: Hip. Part 3: High | Calls only | Films |
| 10 | Your Turn, One Lesson, the scenes before and after | **Yes** | The lines, then films |
| 11 | Spar 3: Up and First Light, then First Light for Ash | No | Films |
| 12 | Talk 3 | **Yes** | The lines, then the scene |
| 13 | Songs, auto-battle, balance, and whole runs through the real game | No | Playing it |

If the dialogue update runs long, steps 5 and 6 come before 4. Everything a player can hear or read waits.

**Checks at every step:** docs/enemy-checklist.md; tools/hitsync.js (hits land when they look like it); films of the whole
screen in real time, with a full party and with Ash alone; every new fight played through index.html itself; the enemy
tells and the auto-battle taught each move as it's built.

---

## 7. Choices I made (change any)

- Her rule, her seven moves, and that she teaches Ash two of them.
- She gets more solid with each climb.
- Her fire is gold and her embers rise.
- The Stranger stands aside after the truth, and can still be fought after the third talk.
- What happened to her, and that she asks the others in the wound (section 4).
- **The master's fight is after the second talk.** Your last word on it was between areas 1 and 2 (2026-12-18). There he'd
  have no reason to refuse the word and no student in the sword to call his moves.
- He has to be beaten before the third climb. Losing costs nothing.
- The young him is down to one gold outline in Long Draw. The rest of that idea stays shelved.
- All names are stand-ins.

## 8. What could go wrong

- **His body again.** It's the biggest risk here, so it's its own step with its own stop.
- **She looks like Ash.** The straight back, the hair and the gold fire are the answer. The bright colours and the sun behind her head settle most of this.
- **Three spars feel like the same fight.** Each has to add moves, and the fire rule has to play differently as she gets
  stronger. If spar 1 and spar 2 feel alike when played, spar 2 goes and talk 2 follows a harder act 3 instead.
- **Her calls over everything else.** Move name, tell line, her call, the presses. The call replaces the tell line in this
  fight, so there is never one more thing to read.
