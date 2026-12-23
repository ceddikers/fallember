# 74 · The Blossom Lord: a secret boss for the last climb (2026-12-23)

The user: "I want you to design a sort of Byakuya? Esque secret boss. Like cherry blossom samurai type deal with flashy moves, a sort of
bankai, all that jazz. like attacks with you a sharp blade and and precise movements, feels very cool to fight and satisfying to counter etc"
and then "plan first of course". On the first draft: "ah no i didnt want any new mechs, i meant i wanted his moves to be fun to block etc".

**Three more attacks (2026-12-23).** On the draw without the wait the user said "thats much better, more creative moves!". Built, all from "Fall." on (js/foes/haru4-moves.js, haru4-fx.js), verdict pending: **Tea Break** (rebuilt on the user's idea, "could be more comedical": two cuts, then his petal copy carries on while he strolls back and drinks; it falls apart, the cup's empty, and he throws it at your head without getting up, always 0.34 s in the air; then a new cup out of his sleeve), **Long Reach** (the sword whirled on a ribbon of petals, out at one of you, out and back through another from behind, then planted, and he pulls himself along to it and cuts) and **Closing Time** (a flower opens under one of you, its petals shut one at a time in any order, and he cuts it in two). All of their blows land when they look like it. Also fixed for every attack of his: when somebody goes down partway, he now goes to whoever takes the rest of the hits (hrShift in haru-fx.js); before, the sword went on hitting the empty place.

**No stopping to bait you (2026-12-23).** The user: "him just standing still for a sec then attacking is a bit off imo", "it shouldn't be so outrageously silly of a 'stop! gotcha' moment". So section 3's drawn cut (point 5) is **out**: no wait of 0.6 to 2.2 s, no music dropping away, no petals stopping in the air, no fake bow in One More Thing. Now the sword goes home during a short hop back and he comes straight in: 0.6, 0.75 or 0.9 s from the tick to the cut, moving all the way, the last 0.45 s still always the same. The times in section 4's tables are the old ones; the right ones are in the code. One of You, Please and the ultimate's last draw (1.4 to 3.2 s of waiting) must be planned again without the wait.

**Status: steps 1 to 4 done and the attacks of step 5 (2026-12-23). On the petals the user said "keep going, more sword more petal and moves that utilize both". So: **Both Hands** (new, from "Fall." on: he cuts from the front while the petals come from behind, then the draw and all the petals at once); **"Bloom."** (the three waves come from the right, from the left, and from both); **Help Yourself** (each cut's sword flies on as petals into somebody else, always 0.45 s later); **One More Thing** (the petals stand up as a second him, and the second draw is its); **Watch the Branch** (three cuts after the branch, not one). From "Fall." on, every cut of the sword throws petals. After "Bloom." he has no sword of his own: one forms in his hand for each attack. Moves with both in them come up most. Files: js/foes/haru3-moves.js, haru3-fx.js. To measure hits, switch off hrDusk, hrTree and hrLitter first. **Not done from step 5:** the place itself (the gate, the raked gravel); he still stands on the Last Stair, with the tree added. Next: the place, then One of You, Please (step 6), then the ultimate. Before that:**

**Steps 1 to 4 (2026-12-23). On the plain five the user said "looks fun so far keep going" and then "make it even more fun and flashy from here", so step 4 goes past what 4.2 says: "Fall." ends in a wave on everybody and cuts his hat in two; Spring Cleaning is a river that goes for four fighters in any order and then the wave (not one sweep); Bit of Rain's draw cuts the cloud in two; Don't Get Up has four cuts in the air; Two Fingers ends with all five spikes as one big sword. The wave is one press for the whole party, as others have. Files: js/foes/haru2-moves.js and haru2-fx.js. Measure hits with hrDusk (the darkening) switched off, or hitsync counts it as touching. Verdict on step 4 pending; next step 5, the tree and "Bloom.", as flashy or more. The user picked look C, The Long Watch. His body is js/foes/haru.js, his five plain attacks js/foes/haru-moves.js (timing, poses, rules) and js/foes/haru-fx.js (where he goes, petals, sounds). Play them on tools/blossom.html; rules check: tools/harucheck.js. STR is 88, not the 165 guessed in section 7: at 165 one missed draw knocked out a healthy fighter in a party of three. Not done from section 3: the clean notes playing his theme (it needs the song, step 10). Look sheet: docs/look/foes/blossom/blossom-looks.png (tools/blossom-concept.js, `python tools/mkfar.py blossom`). Nothing is in the game yet.**

**Decided 2026-12-23:** his voice is 1 ("dry polite cool"), he's in area 3 act 1, and the names were left to me: he is **Lord Haru**, his sword is **Late Spring**.

**No new mechanics.** You block, dodge and counter him exactly like everyone else. The first draft's Cut Back, the duel where you picked who goes, and the
bonus damage windows are all gone. The work goes into the attacks. *(The enemy checklist asks every boss for a rule of its own. He's the exception, on purpose.)*

---

## 0. The short version

- **Who:** a very calm, very polite swordsman who guards a gate next to a dead cherry tree. His sword comes apart into petals, and every petal is a blade.
- **What he's for:** attacks that feel great to block. Each one has a beat you can feel, his sword bounces off your block into his next cut, and each ends on a hit worth waiting for.
- **He lets go of his sword twice.** "Fall." and the blade comes apart into petals. "Bloom." and he pushes the whole sword into the dead tree, and the tree flowers over the entire stage.
- **What you'll remember:** petals close round him and one of you, and it's ten blocks, blade to blade, nobody else in it.
- **Where:** area 3, act 1, the last climb. That act has no secret boss of its own once the Climber moves to area 4.

| Part | His health | The sword | New attacks |
|---|---|---|---|
| 1 · The plain sword | 100% to 75% | In his hand | Five: fast, exact swordplay |
| 2 · "Fall." | 75% to 45% | Petals, then a blade again | Four more: rivers, rain, spikes, a fight in the air |
| 3 · "Bloom." | 45% to 20% | He pulls a new one out of the tree for every cut | Four more, under the tree |
| 4 · The last draw | 20%, once | Every petal on the stage in one blade | The ultimate |

---

## 1. What I took, and what I steered round

**From Byakuya, the type and not the design:** the calm, the good manners, a blade that turns into petals, two releases with one bigger than the
other, and a duel closed off from everybody else. **Not taken:** his hair pieces, scarf and white coat, the sword dropped point down into the
floor, the rows of giant swords, the wings, any of his words.

We already have a lot of swords, so each part was checked:

| This has | Closest to | Why it isn't the same |
|---|---|---|
| A cut from the scabbard | The rival's Evening Star (he sheathes, it clicks, *then* the cuts open) | Here the click comes **first**. It means one is coming |
| A long string on one fighter | Nobody's combos (kicks, and you're thrown about) | You stay on your feet and hold your ground. It's sword on sword |
| One last draw | One Cut (you pass each other and nobody moves) | Nobody passes. All three of you block it together, and he stops dead |
| Petals | The Shrouded Man's sword in five pieces | His pieces hang and shut. These move as one river |
| A new sword for every cut | The Stranger's seven swords, which fight round him | He holds one at a time, pulls it down by hand, and lets it fall apart |
| Cuts left as lines | The Moon Reaper's hang in the air and burst | His are on the ground and draw a shape |
| Something huge at the end | The Moon Scythe, Sable's sword, Nobody's Slab | **It's the opposite.** The last sword is normal size, and everything goes quiet |

---

## 2. Who he is

**The rule of the house:** whoever keeps the gate keeps it until somebody beats them. He has kept it for eleven years. He would like to go home.
He isn't allowed to lose on purpose. **So he's hoping you win, and he's trying as hard as he can to stop you.**

That's why he's good to fight. He isn't sneering at you. Block a whole attack clean and he gives you a small nod.

- **At the start:** he's reading a letter. He folds it in three, puts it in his sleeve, finishes his tea, sets the cup on the bench, and stands up. The cup stays there for the whole fight.
- **Standing:** completely still. He's the only boss who is. Only his hair, sleeves and petals move. Now and then a petal lands on his shoulder and he takes it off with two fingers.
- **When you aim at him:** his thumb goes to the guard of his sword.
- **Hurt:** one step back, and he puts his hat straight with two fingers. **Every counter leaves a tear in his robe, with petals coming out of it.** By the end you can count them.
- **Falls:** he goes to put the sword away and misses the scabbard. He looks at it. He sits down.
- **After:** he picks up his teacup and it comes apart in two clean halves. One of your counters went that far. "...Hm."

**How he moves.** Still, then one very fast exact motion, then still. No fidgeting, no wasted swings. He crosses the stage in one long step, but he never
teleports: you always see him cross, and the petals on the ground are pushed apart along his path.

**His moves are named after good manners.** "After You." "Excuse Me." "Mind the Gravel." Only the two releases sound like anything else.

---

## 3. What makes him fun to block

All of this is how the attacks are built, and how they look and sound. The rules are the ones you know.

**1. Every attack has a beat.** You should be able to tap it on a table. Three quick, three quick, one big. Four like a drum roll, then a crash. Two, then a
wait that goes on too long. Each attack has its own, in three versions.

**2. Your block moves his sword.** The blade bounces off you, and **he uses the bounce to swing into the next cut.** Block high and it comes round low. So a
long attack is back and forth between two people, and you're half of it.

**3. How well you blocked shows in the steel:**

| Your block | What happens to his sword |
|---|---|
| **Clean** | A hard bright ring. The blade is knocked wide, and petals fly off its edge away from you |
| **In time** | A scrape. The blade slides down yours and you skid back half a step |
| **Dodge** | It goes past close enough to move your hair, and cuts a petal in half behind you |
| **Missed** | No ring. The line goes through you, and the petals go with it |

**4. You play the tune.** The game already rings a note for each clean press in a row. In his fight those notes are the main theme. It opens on four notes, and
several of his attacks are three cuts and a big one, so blocking one of those clean plays it.

**5. The drawn cut.** Some attacks end on one, always the same way:
   1. The sword goes home into the scabbard.
   2. **Tick.** His thumb pushes the guard, and a line of light shows at the top. The music drops away.
   3. **He waits.** 0.6 to 2.2 seconds, different each time. (Longer once, in his ultimate.)
   4. **His front foot slides forward and his shoulder drops.** Every petal in the air stops with him. From here it is **always 0.45 seconds.**
   5. He cuts. You block it.

   The tick never lies, and the last half second never changes, so the long wait is tense and still fair.

**6. The counter is worth it.** Block everything in an attack clean and you counter, as always. On him it gets its own ending: one white line, a third of a
second with no sound and nothing moving, then petals burst out of his back, the music lands, and he slides the length of the stage and stops on his heels.

---

## 4. The moves

*Light* is about 8% of a fighter's health, *medium* 15%, *heavy* 25%, *huge* 40%. Blocked in time takes half, clean takes nothing. Each move has three
rhythms and never the same one twice running. Times are seconds from the start of the move. **Tick** and **draw** are the drawn cut from section 3.

### 4.1 The plain sword (from the start)

| # | Move | What he does | Why it's fun to block | When | If not blocked |
|---|---|---|---|---|---|
| 1 | **After You** | He walks up, not fast. Stops one sword's length away, waits until you look ready, and puts the sword away. One thin line | The standoff. One block, all nerve | Tick 1.20, draw **A** 2.25 · **B** 2.80 · **C** 3.50. Always his first move, always A the first time | Heavy |
| 2 | **Excuse Me** | One step takes him past you, cutting on the way. He stops dead behind you with his back turned. Again from there, and again, each at a different height. He ends in front of you putting the sword away | Three from alternate sides, and your fighter turns to meet each one. Then the wait. The four notes | **A** 0.90, 1.40, 1.90, tick 2.50, draw 3.55 · **B** 0.90, 1.40, 2.20, tick 2.80, draw 4.40 · **C** 0.90, 1.70, 2.15, tick 2.75, draw 4.15 | Light, light, light, heavy |
| 3 | **Allow Me** | He stands right in front of one of you and doesn't move his feet. Seven fast cuts, high, low, left, right, each one swung out of the bounce from the last. He steps back half a pace for the seventh | **The one for people who like blocking.** Steel ringing the whole way through. A is three, three, one. B is two, two, two, one. C is four, two, one | **A** 0.90, 1.32, 1.74, 2.40, 2.82, 3.24, 4.00 · **B** 0.90, 1.32, 2.00, 2.42, 3.10, 3.52, 4.30 · **C** 0.90, 1.32, 1.74, 2.16, 2.90, 3.32, 4.20 | Light six times, then medium |
| 4 | **Stand Up Straight** | With the scabbard, sword still in it: a tap behind the knee, so you drop, and one under the chin, so you straighten up. He nods. Then he draws out of that same scabbard | Knock, knock, and then the bright one. The dull sounds make the last one ring | **A** 0.85, 1.35, tick 1.80, draw 2.85 · **B** 0.85, 1.80, tick 2.25, draw 3.90 · **C** 1.25, 1.70, tick 2.15, draw 3.50 | Light, light, heavy |
| 5 | **Mind the Gravel** | Five straight runs through the party, a dead stop after each. Each one leaves a perfect line in the raked gravel. **The five lines make a five-petal flower,** and it lights up on the last cut | You're chasing him round the team, and you can see the shape filling in. One line left to go | Any fighter, repeats allowed. **A** 0.95, 1.45, 1.95, 2.45, 3.40 · **B** 0.95, 1.45, 2.35, 2.85, 3.60 · **C** 0.95, 1.80, 2.30, 3.20, 3.70 | Light four times, then medium |

### 4.2 "Fall." (75%)
He holds the sword out flat and runs two fingers along it from the guard to the tip. Where his fingers have been, the steel comes away as petals. He's
left holding a handle. They drift past the party without touching anybody. A few threads come off the end of Ash's scarf.

From here he has four more attacks. In all of them the petals are the blade.

| # | Move | What he does | Why it's fun to block | When | If not blocked |
|---|---|---|---|---|---|
| 6 | **Spring Cleaning** | The petals go round behind the party and come home through all of you from the back, one low river. He walks the other way, straight through the middle of it, and it parts for him. *His one move that sweeps through everybody* | You see it coming for each of you in turn. Block clean and it splits round that fighter like water round a rock | Furthest from him first. **A** 1.50, 2.00, 2.50 · **B** 1.50, 2.10, 2.95 · **C** 1.90, 2.35, 2.80 | Medium each |
| 7 | **Bit of Rain** | He lifts a hand. The petals go up and come down on one of you like a cloudburst. He walks in under it, dry, and **the blade puts itself together while he's swinging it** | Four quick ones like a drum roll, then everything stops, then the crash | **A** 1.20, 1.62, 2.04, 2.46, tick 2.85, draw 3.95 · **B** 1.20, 1.62, 2.30, 2.72, tick 3.10, draw 4.70 · **C** 1.20, 1.88, 2.30, 2.72, tick 3.10, draw 4.45 | Light four times, then heavy |
| 8 | **Don't Get Up** | The petals under your feet throw you into the air. He's up there already: a cut, a turn over the top of you, a cut. He kicks off you and lands first. The petals pour into the scabbard, and **he draws as you come down** | You block in mid-air. Then you hang there, held up by petals, looking at him waiting. When they stop, you drop. Clean, and you land on your feet | **A** 1.10, 1.65, 2.10, tick 2.55, draw 3.60 · **B** 1.10, 1.65, 2.50, tick 2.95, draw 4.50 · **C** 1.10, 1.90, 2.35, tick 2.80, draw 4.05 | Light, light, light, heavy |
| 9 | **Two Fingers** | He doesn't take a step. Two fingers, five small flicks, and the petals come at one fighter as five thin spikes from five sides | His hand is the tell and it never lies: each flick is one hit, always the same time after. Your fighter spins to knock each one away and it bursts | **A** 0.95, 1.37, 1.79, 2.60, 3.02 · **B** 0.95, 1.37, 2.20, 2.62, 3.45 · **C** 0.95, 1.80, 2.22, 2.64, 3.45 | Light each |

### 4.3 "Bloom." (45%): the big one
1. He turns his back on you and walks to the dead tree.
2. He pushes the sword into the trunk, slowly, all the way to the handle. He lets go of it and steps back.
3. Nothing happens. He taps the handle once with one finger.
4. One bud opens at the end of the lowest branch.
5. **Then all of it at once.** Light comes up the trunk from the inside. The branches grow out over the stage and off both sides of the screen, and flower as they go. The sky drops to deep blue and from here on **the tree is the light.** Every flower on it is a blade.
6. **It comes down on you as a wave the height of the stage,** three times. One press for the whole party each time. **A** 6.0, 6.9, 8.4 · **B** 6.0, 7.5, 8.4. Medium each. Block clean and the whole wave opens down the middle, with the three of you standing in the gap.
7. When it clears, he's standing under the tree. 

**The tree thins out as his health goes down.** You can read the fight off the branches without looking at the bar.

He has no sword of his own now. **He reaches up, pulls one down out of the blossom, cuts with it, and lets it go to petals.** A new one every time.

| # | Move | What he does | Why it's fun to block | When | If not blocked |
|---|---|---|---|---|---|
| 10 | **Help Yourself** | Under the tree from one of you to the next. Reach, cut, let go. Reach, cut, let go. For the last one he puts both hands on the trunk and draws a long one out of the wood | **You can see the beat in his hand.** A short sword is a quick cut, a long one is a slow cut. Each breaks into petals on your block | Any fighter, repeats allowed. **A** 0.90, 1.40, 2.25, 2.75, 3.60, tick 4.10, draw 5.30 · **B** 1.25, 1.75, 2.25, 3.10, 3.60, tick 4.10, draw 5.75 · **C** 0.90, 1.75, 2.60, 3.10, 3.60, tick 4.10, draw 5.45 | Light five times, then heavy |
| 11 | **One More Thing** | Two cuts and a draw. He bows, turns to go, stops, and puts a hand up for another sword: a second draw, on somebody else | You've done it, you've relaxed, and he turns round. The bow is the same every time, so it only gets you once | **A** 0.90, 1.40, tick 1.95, draw 3.00, tick 3.90, draw 5.10 · **B** 0.90, 1.40, tick 1.95, draw 3.55, tick 4.45, draw 5.50 · **C** 0.90, 1.70, tick 2.25, draw 3.30, tick 4.20, draw 6.00 | Light, light, medium, heavy |
| 12 | **Watch the Branch** | He runs up the trunk and out along a branch over your heads, cuts it off behind his own feet, and rides it down. Then he comes up out of the blossom at somebody else | A huge slow thing and then a small fast one. Block the branch clean and it breaks in two over you | **A** 1.80, 2.60 · **B** 2.30, 3.10 · **C** 1.80, 3.05 | Heavy, medium |
| 13 | **One of You, Please** | From 30%. He holds a hand out to one of you. The petals go up in a ring as high as the tree, and inside it's only the two of them. Four cuts and a draw. Three cuts and a draw. Then no cuts at all, only the draw | **The best one in the fight.** Ten blocks, each part shorter and quieter than the last. The other two lean to see through the gaps. A counter gets stronger with every hit you blocked, as it always has, so all ten clean is the biggest counter there is | **A** 1.50, 1.95, 2.40, 3.05, tick 3.60, draw 4.70, 6.00, 6.45, 7.10, tick 7.65, draw 9.15, tick 10.50, draw 12.00 · **B** 1.50, 1.95, 2.70, 3.15, tick 3.70, draw 5.20, 6.50, 7.20, 7.65, tick 8.20, draw 9.30, tick 10.65, draw 13.00 · **C** 1.50, 2.15, 2.60, 3.05, tick 3.60, draw 5.00, 6.30, 6.75, 7.20, tick 7.75, draw 9.60, tick 10.95, draw 12.15 | Light for the cuts, medium for the first two draws, heavy for the last. Missing all ten knocks out a healthy fighter |

### 4.4 The ultimate: Thank You for Coming (at a fifth of his health, once)

**Built 2026-12-23** (`js/foes/haru5-moves.js`, `haru5-fx.js`; about 13 seconds, three rhythms). The first design had him stand and wait up to 3.2 s before the draw; that went. The first build was dives and crashes, and the tree faded out; the user: "i wish it could be like all of the petals come off of the tree instead of them just disappearing", "a little bit more not just repeating the same thing over and over again". So every leaf drawn on the tree now flies off and gets somewhere, and it's one lot of blossom used five different ways:

1. He bows, takes hold of the sword in the trunk and rips it out. **The blossom by the trunk streams off after it.** He rides that down through one of you.
2. **The rope:** it hangs from the top branch now. He swings on it through another of you, from behind, and the far end of the tree is shaken down on you.
3. **The ball:** what's on the middle branches winds itself into a ball over his head. He bats it at somebody, it comes back up, he jumps and smashes it down on somebody else, and it goes to pieces all over the ground.
4. **The fin:** he dives into the petals head first. Only the point of his sword shows, going round you like a shark, for a different length of time in each rhythm. The ground swells under the one it's for and he comes up through it.
5. He goes over your heads, slides back on his heels, and all of it leaves the ground for his scabbard. Tick. The draw, with the same last 0.45 s as all of them: **one press for everybody**, a white cut as tall as the party. The sky comes open where it went.
6. Countered: he comes apart into one enormous flower and it all rains down. Not countered: the same petals, let go by the cut.

Afterwards the tree is bare and he has the plain sword: the first five attacks only. The final cut is a medium hit on each of you (1.1), not a huge one, since it's on everybody after six others. The practice page lets the tree grow back.

### 4.5 How he chooses
- Never the same move twice running, and never two petal moves in a row, so quiet and flashy keep swapping.
- No fighter gets more than two drawn cuts in a row.
- One of You, Please comes twice at most, and never at the same fighter.
- A move you haven't seen yet in this fight comes up more often than one you have.

---

## 5. How he looks (three to draw, you pick)

Party-sized, drawn the Six-Shot and Ink Master way. No mouth. One bright colour: blossom, kept dark rose in the middle with thin pale edges, because
big pale shapes burn out white under our lighting.

| | Look | The moment in the picture |
|---|---|---|
| **A · The Lord** | Long black hair loose down his back. A dark plum coat worn on the shoulders, with a pale pink lining you only see when he moves. High collar, slim sword | **Excuse Me:** the coat opening as he goes past |
| **B · The Bare Branch** (my pick) | Black hair tied low with a white cord. A pale grey robe with wide sleeves, and **one bare branch painted on it from hem to shoulder. It flowers when he says "Bloom."** The cord snaps at the same moment and his hair comes down | **The drawn cut:** thumb on the guard, everything still |
| **C · The Long Watch** | A wide straw hat with petals caught on the brim, armour on one shoulder, a faded blue travelling robe. The hat is cut in half at 75% | **Watch the Branch:** riding it down |

*Why B: the robe shows how far the fight has gone without any interface. A is the closest to what you described, and its coat can go over B's robe if you want both.*

---

## 6. How he's met: THE UPPER GATE

A flat piece of the stair, high over the clouds. Raked white gravel. A big wooden gate, shut, **with no wall on either side of it.** A dead cherry tree. A man at a small table with one cup of tea.

- He tells them the gate is closed. Simon points out there's no wall. He says most people are polite enough not to mention it.
- He explains the rule, and how long he's been here.
- He's met the rival. Draft: "A boy came through on Tuesday. He told me the name of every attack before he did it. I found that very helpful."

| Choice | What happens |
|---|---|
| **Ask for a match** | The fight |
| **Read him his letter** | No fight. It's from his mother and he hasn't been able to open it. Somebody reads it to him. Then he can't help noticing the state of your weapons, and **sharpens one fighter's:** 12% more damage for the next three fights |
| **Go round the gate** | Free. He turns away and takes a great interest in the tree until you're past |

**The mother:** she can see the tree from her window at the bottom of the mountain. As long as it's pink, she knows he's all right. So he makes it flower once a day with his sword. If he's late, she writes.

**After you win:** his petals are all gone and the tree is bare. Then Sophie sees it: one bud on the lowest branch, a real one. He looks at it for a long time. He thinks he'd better go and tell his mother.

**Next time:** he's back. He was home for four days. She had a list.

**Losing doesn't end the run.** After the first fight, won or lost, he gets his own icon and a sure stop on the map, like the others.

**His voice (you pick):**
- **1 (my pick): polite, dry, completely serious.** "I'm not allowed to let you win. I did check."
- **2: cold, and very few words.** Closer to Byakuya. "You're still here."

All lines are drafts and get written properly with DIALOGUE.md.

---

## 7. How hard

- Built for area 3 act 1, level 15 to 16. First numbers to test from: about 30,000 HP and 165 STR, between the Moon Reaper's (23,800 and 137) and the Magistrate's (33,600 and 192).
- 60% timing wins rarely, 80% about half the time, 95% nearly always.
- He's hard because there's a lot to block, not because it's hard to read. The long strings hurt a little per hit; the draws you had time to see coming hurt a lot.
- Cuts on one fighter are never closer than 0.42 s, and on different fighters never closer than 0.45 s.
- One miss at full health never knocks anyone out.

---

## 8. What he gives

- **The Gate Sword (first win), a legendary sword for Ash.** Very long, very thin, slightly curved, nothing like his others. His counters hit 40% harder and leave petals on the enemy that cut it again at the start of its next turn.
- **One of three boons each win,** his own:
  - **Petal by Petal:** each clean block leaves a petal on that enemy, up to ten. Your next counter sets them all off.
  - **Good Posture:** after a fighter uses Brace, their next counter hits twice as hard.
  - **Long Afternoon:** from the fifth round on, the party deals 5% more damage each round, up to 40%.
- A Heartstone the first time, then two.

*These three don't repeat any boon about counters or blocks that we have. I'll check them against all the others when they're built.*

**Keeping score:** a wooden sign on the gate says how many days it has been since anybody got past. It counts your runs. There's a new letter on the table each time, and she asks after you.

---

## 9. Music

- **"The Upper Gate"** (parts 1 and 2). Koto and shakuhachi, both already in our music library, over low strings and one drum. Lots of empty space. The whole band drops out on every tick.
- **"Full Bloom"** (part 3). The full orchestra and piano in the house style, with the same tune turned major. It starts on the first bud.
- **The last draw has no music.** The first thing you hear is your own block, on the last of the theme's four notes.

---

## 10. What has to be built

| Need | How big | Notes |
|---|---|---|
| Him | Big | About as much as the Magistrate. The most poses go to Allow Me and One of You, Please |
| His sword bouncing off a block into the next cut | Medium | Enemies already get knocked back a little by a block. Here each cut starts from where the last block left the blade, and a missed one follows through instead |
| Petals as one moving body | Medium | One river with loose slivers at its edges. Not thousands of separate dots: that's how fire went wrong, and it would be slow |
| The place, with the tree bare, in flower, and thinning | Big | Has to be tried in a real fight. Pale fields have burned out before |
| The clean-press notes playing the theme | Small | They follow the song's chords now. In his fight they follow the tune |

Nothing in the fight rules changes, and auto-battle blocks him the way it blocks anyone.

**What could go wrong:**
- **Two sword duels in one act.** The rival is that act's boss. He's loud, gold and shouting, and this one is silent, so I think they set each other off. If it feels like too much, he can move to act 3 when the Juggler leaves for area 4.
- **Seven or ten blocks could drag.** That's what the pauses, the change of side and the bounce are for. If a string is dull at the practice stage, it gets shorter.
- **Pink.** Sophie's hair is dusty rose and the Juggler is coral. He gets checked beside both.
- **Petals hiding things.** Nothing falls in front of the fighter being hit.

---

## 11. The order

1. **Three looks,** drawn on one sheet. *You pick.*
2. **His body:** standing, hurt, the entrance, the fall. *You see it.*
3. **The plain sword,** moves 1 to 5, on a practice page like the sister's spar. *You play it.* **If these aren't fun to block we fix it here, before building the rest.**
4. "Fall.": the petals, and moves 6 to 9.
5. The place and the tree, then "Bloom." and moves 10 to 12.
6. One of You, Please.
7. The ultimate.
8. The gate, the scene, the letters.
9. The Gate Sword, the boons, the sign.
10. Both songs.
11. Balance, the enemy checklist, his map icon.

Films of each step, full screen and real speed, with the game's own marks showing.

---

## 12. What I need from you

Nothing now. The look is C, The Long Watch. The painted branch that flowers belonged to look B; on C the change over the fight is the hat (cut in half at 75%) and the tears in his robe.

**Counters (2026-12-23, the user: his hit "looks early"):** when he is countered he holds the end of his own swing until the counter reaches him. The hurt pose, the knock back and the slide all start on that blow, never on the block. The same for the whole party's counter.

**His place, and better visuals (2026-12-23, "keep going, build his place next", then "make visuals look better for this fight"), verdict pending.** js/fields-gate.js paints the Upper Gate twice from one function: `uppergate` (bare tree, lanterns, the wound behind the gate) and `gatebloom` (after "Bloom.": lanterns out, clear blue sky, a big moon, cold cloud, pink light out of the tree, drifts of petals on the gravel). hrPlace (haru3-fx.js) fades from one to the other, lights on the fighters included; the flat dark sheets are gone there. `hrBand`, the brush for every big petal shape, now gives it a light top and a dark belly, and draws it as one picture (0.9 ms a shape, was 2.1). His layers are now sorted by depth (end of hrProps): the view draws props in the order they were added, so his darkening used to fall on his own petals. His tree and bench are drawn by him, not the field: a scene there without the fight needs them drawn too.

**How he's met (2026-12-23, "keep going, build his meeting next"), verdict pending.** js/uppergate.js (the event, the sharpening, his map icon) and js/scene-gate.js (the scene), filmed with tools/gatefilm.html. It follows section 6. What was settled while building: he sharpens **one weapon, picked by the player** (12% for 3 fights); a win gives Heartstones until his rewards are made, and wins are counted in Bank.story.haru, so his sword can still be given to whoever has won already. Left: rewards (section 8), songs (section 9), the ten-block duel.

**What he gives (2026-12-24, "keep going, build his rewards next"), verdict pending.** js/haru-gifts.js. As section 8, with these settled: each petal of Petal by Petal deals 12% of the counter; the Gate Sword's petals cut for 30% of it; Long Afternoon counts each fighter's own turns, not rounds. The sword is kept inside the hollow bar across his gate ("It's too long for the cupboard"), so the painted bar still holds. Rules checked by tools/harugiftcheck.js. Left: songs, the ten-block duel, the sign.
