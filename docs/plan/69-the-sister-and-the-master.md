# 69 · His sister, the three talks, and the master's fight (2026-12-22)

The user: "can we make his sister's model and animations? Also, I wanna add a master battle but more planned. So develop
a plan for all of this and those talks after the dialogue update is done".

This covers everything between the truth at the top (built, js/stranger3-story.js and js/truth-home.js) and the true last
fight (plan 52 section 7, not planned here). Built so far: her look (docs/look/sister/4-soft.png), her body (js/foes/sister.js) and her
seven moves (js/foes/sister-moves.js, sister-light.js, sister-suns.js, sister-dawn.js, sister-fx.js). The first seven were "pretty lackluster" (2026-12-23).
Three Cuts, and One More was made again from the ground up: "looks great can you redo all her moves with the same love". The other six
were made again the same way. On those (2026-12-23): "the yawn is cute i like first light", and more was asked of two of them, so First Light became ten
blows in sections and Off the Roof comes from the star. Then First Light got a daytime climax (js/foes/sister-day.js) after "it looks so good but i still feel
like the climax could be more epic after the sun comes out". Both wait on a verdict. None of it is in the game yet.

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
| **Elbow** | Spar 1 | She skips up humming, goes round him, knocks his guard in with an elbow and leans on him. Then one turn and a quarter round him at a run, and the cut opens as a wheel of seven flames | Two presses: the light tap, then the real one 0.8, 1.15 or 1.5 s later |
| **Off the Roof** | Spar 1 | A hand over her eyes, and she jumps out of the picture. It's a clear night. One star is too bright: it's her, and she grows the whole way in until she's bigger than any of them. The ring of fire from her landing goes out over the others | One press as she lands, 0, 0.35, 0.7 or 1.05 s later, then one for each of the others as the ring gets to them, 0.5 s apart |
| **Made You Look** | Spar 2 | Her scarf goes over his head. She peeks in under it, tiptoes round behind him, and cuts up through it from there. The scarf becomes a bird of fire | One press. The wait is 0, 0.35 or 0.7 s longer |
| **Full Circle** | Spar 2 | Two or three times round the whole party with the sword dragging, and a wall of fire behind her that stands higher each time. When it closes they are standing on a sun | One press each as she passes on the last time round, in the order she reaches them. The number of times round is the surprise |
| **Up** | Spar 3 | She slides in under the guard and cuts up, and takes him with her: round and round him into the stars, leaving a coil of light with him in it. She stops above him, thinks about it, and cuts it all down | Three presses. The last comes 0, 0.25 or 0.5 s later |
| **First Light** | Spar 3, once, at a quarter health | A whole night in sections: the dark, a lake, the sky under the lake, and one line from edge to edge. Then the line opens, it's morning, and she plays with the sun and hits everybody at once with all of it | Thirteen presses against three of them, with ten waits in it that can change. The last press is for all of them. Section by section below |

**How they're made (2026-12-23).** The first seven were called lackluster, and beside the Rival's films the trouble was the same in
all of them: she is pale on a pale floor, she stood still while small arcs swung round her, her sword was hard to see, and her sun was a
flat disc. Three Cuts was made again as the proof ("looks great"), and the other six now have the same:

- **Night.** The stage goes dark when she means it, and she and her blade are the light in it. The stage's own lamp goes out too.
- **A blade of light**, half as long again as the steel, with a trail along the path it has really taken.
- **She goes through them and round them.** Where she is comes from a path of her own (SIS_PATH, SIS_AT), and she turns with it (SIS_TURN).
- **One big shape that belongs to that move only**, open, in five flat colours: rays, a wheel, a crown, a bird, a wall, a coil, a sunrise.
- **An ending that shows who she is.** From the Zenless Zone Zero team's notes on Miyabi (hoyolab.com/article/35641363): cuts that last
  12 to 20 pictures, a dead stop before the big one, and a fifth of the work in how a move ends. The method is theirs. No move is.

| Move | Its light | How it ends |
|---|---|---|
| Three Cuts, and One More | Four burning lines that turn out to be a sun | Blows out the last flame on her sword like a candle |
| Elbow | A wheel of seven flames | Walks home without looking, waving, little suns where she steps |
| Off the Roof | A star that turns out to be her, and the ring of fire where she lands | Dusts off her skirt. A tiny star lands on her head |
| Made You Look | The scarf, burning, as a bird | It follows her home, sits on her head, and is a scarf again. It ties itself |
| Full Circle | A wall of fire, and a sun lying on the floor | One tap of the sword and all of it goes out. There's one flame left, and she stamps on it |
| Up | A coil round them, all the way to the stars | Skips down stairs that aren't there, a little sun under each foot, and curtsies |
| First Light | Broken night, a split lake, a torn sky, one line, a sunrise, a ring round the sun, and a sword with the whole sun in it | A yawn and a stretch in the morning, and one long hop home across the sun |

Checked: every hit lands when it looks like it (tools/hitsync.js; in Elbow and Full Circle she is already running past as the cut comes),
no hidden errors and no missing poses with every wait forced in turn (tools/movecheck.js), and drawing them costs the same as the
Rival's moves. Nobody has heard her sounds. Not built: the one fire and who holds it, how solid she is in each spar as a rule of the
fight, her numbers, her songs, and every spoken line.

**First Light, section by section.** The user liked the first one and asked for more: "lets make it more anime and more epic, add more set
pieces to it, make it 10 or so hits with different sections to it" (2026-12-23). Then, on that one: "it looks so good but i still feel like the climax could be more epic after the sun comes out, like one
more/few more cool hits?" So the sunrise isn't the end any more. It's now thirteen presses against a party of three (eleven against one, twelve
against two) in about 29 seconds, up to 35 with the longest waits. The night is in js/foes/sister-dawn.js, the day in js/foes/sister-day.js. Seconds, with no extra wait:

| Time | Section | What happens | Blows |
|---|---|---|---|
| 0.4 to 2.5 | **The dark** | Both hands on the sword. The sun behind her head goes out and runs down into the blade, and the stars go out one by one | |
| 2.7 to 5.2 | **The night breaks** | Three pokes in the dark. Each cracks the air like glass, with something bright behind it. Then she knocks on it, and the whole night falls down in pieces | 1, 2, 3. Waits of 0 to 0.6 and 0 to 0.7 |
| 5.3 to 9.3 | **The lake** | They're standing on a still lake under a blue sky. She skates across it and splits it open. She jumps up and sits on the moon she cut, and the one in the water cuts up from below without her. The two of them tap swords | 4, 5 |
| 9.3 to 11.8 | **The fall** | She dives through the lake, and everybody falls into the sky under it, tumbling. One cut leaves a veil of fire. The next tears the sky open from top to bottom | 6, 7 |
| 11.8 to 13.9 | **The dark again** | She drinks the light out of the whole sky with the sword. They land. Nothing. Then one line, from edge to edge | |
| 13.9 to 14.8 | **One line** | One slow step through all of them, as before | One each, 0.44 s apart, after 0, 0.5 or 1 s |
| 15.3 to 16.4 | **Morning** | The line opens, and it's the sunrise. She gets up and looks at the sun with a hand over her eyes, and it swells until half of it fills the sky | |
| 16.4 to 19.3 | **Round the sun** | She jumps up onto it and runs over the top. Its rays stand up behind her, and each step is a note. She stops on its shoulder and points her sword at one of them. Then she crouches, flies off, and loops right round the outside of it, upside down through one of them, and leaves a ring of fire | 11, on one of them. Waits of 0 to 0.6 |
| 19.3 to 21.7 | **The hoop** | On top of the sun she takes the ring on the end of her sword and spins under it. She stops with it held back over her shoulder, and throws it at another | 12, on a different one. Waits of 0 to 0.35 |
| 21.7 to 24.3 | **The day** | She holds the sword up, and all the light in the sun runs up into it. The sun goes black and the stars come out. The sword is taller than the sky and too heavy for her: it falls over sideways and nearly takes her with it. She pulls at it, once, twice or three times. Then she jumps over everybody and swings it right across, and everywhere it has been, it's day | 13, on all of them at once, on one press. Waits of 0 to 0.7, one more pull for each |
| 24.3 to 28.9 | **The yawn** | As before, in daylight. She yawns and stretches, and goes home in one hop across the sun. ("the yawn was really cute... its very impressive") | |

Who each of the first seven blows is for is drawn from a bag, so everybody gets a turn and nobody can guess. Painting the lake, the sky under
it, the morning and the day adds about 0.5 to 0.8 s when the fight loads. When she goes in the game that should be spread out behind the loading, like the fields.

**Who and when** (2026-12-23). The user, on the new part: "the new part should be a bit easier to understand when or who the hit is". What was
wrong: while she got ready for each of the three hits the camera was up on her and the sun, with the party off the bottom of the picture, and the
game's own mark said WHOLE PARTY over hits that were for one of them. Now all three go the same way:

1. She stops, and the camera goes out until she and all of the party are in it.
2. **Who:** you see it from where the attack goes. The arrows and the text are the game's own, the same as for every other enemy (the user: "i just want her the same as other enemies for targeting is all"). (The first try shone a light from her sword on them and made everybody else darker. The user: "i didnt mean she needs to be a lighthouse on them, just make sure the animation is accurate with where it is going and what its hitting!" It's gone.)
3. She waits there. This is the only place the time changes.
4. **When:** as she moves her sword flashes with the same high note each time, and it lands. From her first move to the hit is always the same: 0.84 s round the sun, 0.54 s for the hoop, 0.6 s for the last swing (longer to look at, since that one is slowed down).

Where each one goes:

- **Round the sun:** down the outside of it, then level along the floor and through the middle of the one she's after. Before, she flew over Simon's head and her blade went through Ash.
- **The hoop:** it comes down over one of them like a ring over a peg, getting smaller, and the fire goes up round them alone. Before, it opened out round everybody.
- **The last swing:** by the time it lands the sword is as wide as the row of them, from the head of the one at the back to the feet of the one in front.
- The first cut on the lake was moved too: the split in the water starts at the feet of the one she hits, not beside them.

Her own health bar is put away while she is up there, because she stands right where it is. With Reduced Motion on, the camera holds one
steady wide shot for this whole part, or she'd be off the top of the screen.

Checked 2026-12-23: no hidden errors with any of the waits, 14 of 15 hits land when they look like it (tools/hitsync.js; the first cut on the lake shows
less than a tenth of a second early), it works against two and three, the first two were filmed on other targets as well, one press counts for everybody on the last hit. The new part draws no slower than the rest.

**Off the Roof, again** (2026-12-23). The user: "id love if it looked as if she was coming from that star, like progressively getting larger as
she flies in from space to hit the team, and make sure the impacts reflect that". She is the star now: a dot, then a light with somebody in it,
then her, head over heels, then feet first with a long flame behind her, bigger than any of them by the time she lands. She sheds rings of light
all the way, the stars rush past her, and the landing lights the whole picture for a moment. She lands on one of them, and the ring of fire from the landing goes out over
the other two, half a second each. So it's three presses against a party of three.

**Her nights (2026-12-28).** The user asked for better visuals across all of her moves and animations. First Light had places in it and the other six had one blank blue, so each of them has a sky now (`js/foes/sister-nights.js`): the old ring over the sea, at its own hour of the night before First Light. What she does shows in the sky (each cut lets in more morning, the stars go round when she does, the clouds open like the bird's wings). The skies are painted once in numbered tones and the colors are worked out again for each picture, so one painting can be lit by the moon and then by her. A new move of hers needs an entry in `SisNights.NIGHT` with `floor`, `veil`, `make()` and `draw(a, t)`, under the move's `sis` name. Her flinch, her afterimages, her dust and what she does standing about are in `js/foes/sister-look.js`. What changed for the player: docs/changelog.md, sister-looks-2026-12-28.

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

**Spar 1 as built** (2026-12-23, `tools/spar.html`; not in the game yet). The rule and the timing are in js/foes/sister-spar-moves.js, the look in
js/foes/sister-spar.js, and `node tools/sparcheck.js` plays it and checks every rule.

- **There is one fire and somebody has it.** She pulls it out of Ash's sword at the start and forms out of it. His sword goes dark.
- **While she has it** she does 20% more damage, and the last hits of her three moves are made of fire. Block one of those CLEAN and it jumps to you.
  Blocking late or dodging keeps you safe but doesn't take it.
- **While one of you has it**, for two of their turns: they do 30% more damage and set her on Burn, and she only goes for them. She's violet
  and quick then: three short versions of the same moves, with no last cut, no wheel of fire and no star.
- **It goes back to her** when the two turns are over, when one of her quick cuts gets through on them, or when they fall. Swap out and whoever comes in gets it.
- **Ash's sword is dark** while anyone else has it. His fire skills still hit and still build Heat, but they don't count as fire, and what they throw is ash.
- The line under her move's name says how to take it, until it's been done twice.
- She laughs when she's been hit hard, goes down on one knee off balance, and at 1 health she staggers back, sits down laughing and one spark goes home to his sword.
- 23000 health and 70 strength before the party's own scaling. At 60% timing: full party 48 of 60 won in about 2 min 50 s, Ash alone 53 of 60 in about 1 min 15 s.
- **Left for step 4:** losing still ends on DEFEATED (she should stop and sit down then too), the prize, and the talk. **Step 13:** her song.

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
| 2 | Her body, and all seven moves. **Built, and all seven made again; First Light and Off the Roof once more on the user's notes, verdict pending** | No | **The films** |
| 3 | Spar 1: the one fire, on three of the moves. **Built 2026-12-23 as a practice fight, verdict pending** | No | A fight to play |
| 4 | Talk 1, and the first climb in the game from start to end. **Lines written 2026-12-23 ([69-first-talk.md](69-first-talk.md)), remade once ("the talks feel weird"), waiting for a yes** | **Yes** | The lines, then the scene |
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

**She was stretching (2026-12-28).** The user: "ash's sister's movement can feel like shes stretching instead of moving sometimes". Measured on the picture, then fixed in her own files: her hair has a fixed length (`hair()` in `js/foes/sister.js`), a foot never goes further off than her leg reaches (`sisKnees`), her whole body goes into a cut at one speed (`sisStroke`, in place of Ash's `ashStroke`), and `SisLegs` in `js/foes/sister-look.js` runs her legs while she covers ground in a held pose. New poses go through `sisPose`, which does the knees by itself.

**Cute but powerful (2026-12-28).** The user: "her front facing is derpy, improve visuals and naturalness of all of her movements to make them cute but powerful". `js/foes/sister-motion.js` (`SisGo`) takes over `poseAt` for `SIS_POSES` only: it goes through poses without stopping, overshoots and settles, breathes in holds and shakes before a cut, and it is exact at every key, so a blow still lands on its drawn pose. It also does the run's steps, the weight in jumps and landings, and shorter legs seen from the front. `sisUp` in `js/foes/sister.js` lifts her hips and chest in every low pose; a pose that should stay on the floor says `low: 1`. Any new pose needs no extra work.

**A redraw closer to her portrait (2026-12-28), in the game.** The user: "can make her model look more like her sprite work? dont put it in the gmae yet", and of the standing picture: "whatever this is, i like it". Then: "Put it in". It is `js/foes/sister-redraw.js`, loaded after `sister-motion.js`; `tools/sister-redraw.html` shows it next to the old look. It wraps `ART.sister.draw` and leaves her poses and timing alone, so every place that draws her gets it. It has two color sets: `DAY`, and `FIRE` for the body made of fire in the first spar (`sisAblaze` lights the edges afterwards). A change to her colors goes in both. `SISRE.on = false` brings the old look back.

**Her name is Rin (2026-12-28).** Changed to it 2026-12-31. The user: "only once shes introduced, otherwise Ash's Sister". Ash says it in `a4Up` (area 4's opening), or at the next fire for a save past that (`RIN_TALK`, js/camp4.js). `nameIn()` in js/names.js turns `{sister}`, `{sis}`, `{Sis}` and `{hsis}` into the right words, before and after. Big lettering (the selected menu row) doesn't go through `nameIn()`, so fill the name in where the label is made.
