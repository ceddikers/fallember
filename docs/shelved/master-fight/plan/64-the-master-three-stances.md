# 64 · The master: three stances (2026-12-17)

The user: "currently the master we have now, its not what i want. i want you design a new plan for the fight".
This replaces the fight in plan 53 (the teacher, Going Back, the young him at the pass). Not approved yet.

## What the user said (two rounds of questions)

| Asked | Answer |
|---|---|
| What's wrong now | His moves, and how he looks and moves |
| What to keep | Start from nothing. Only his town model and his place after the dragon stay |
| The feeling | He is far above us. A duel of blades. Warm and personal |
| A fight to feel like | A sword master duel (Isshin in Sekiro) |
| Old or young | Old the whole fight. His young self shows in flashes over him on his biggest moves |
| Weapons | One sword, three stances, and later a power the party has never seen him use |
| Who fights | All five, normal rules |
| Motion | Faster and sharper. Bigger effects. Keep the calm but every move its own shape. More to press: clashes, parries, counters |

## 1. What stays, what goes

**Stays:** his town model as his fight body (js/foes/master.js). Where the fight sits (after Five back, the yard at dawn,
plan 53 section 1). The scenes round it: Stand up straight, Good enough, the lost scene, The yard on the Gate
(js/mastertest.js). A loss costs nothing. He never falls.

**Goes:** every move and rule from plan 53: Again., Relentless, Tap, Mind Your Feet, Behind You, Who's tired?, Pick it up,
Five Students, The First Form, the whole young half, Going Back, the pass, the swords in the ground, the big form. Their
files come off the page at the last step (master-moves.js, master-fx.js, master-young-moves.js, master-young-fx.js,
master-big.js).

**His songs** stay for now and get fitted to the new parts in the last step. Say if you want new ones.

## 2. The one idea: you win with your guard

In an Isshin fight you don't win by hitting him. You win by turning his sword away until his stance breaks. That is
this fight's rule, and no boss in the game has it.

- He has a second bar under his health: **Guard**.
- While his Guard stands, he turns the party's attacks aside with the flat of his sword. They land for much less
  (about a third; set in balance). He does it without looking, which is most of "far above us".
- **What wears his Guard down is how the party defends:** a clean block, a won clash, an answer (section 3). A badly
  blocked blow gives him some Guard back.
- When Guard empties, his stance **breaks**: the sword is knocked wide, he takes one step back, and for one round he is
  open. Everything lands in full and a little more. Then he sets his feet and Guard is full again.
- So the fight has a beat: defend well, break him, spend everything, defend again.

Checked against the others: the Shell Beast is broken by the mage's spells, the rival blocks sloppy cuts, Nobody only
lets perfect presses through, Simon's Marks wear down Evasion. Here the player's blocks are the weapon. The stances are
three schools, not "holding back less" (that is Nobody's).

Auto-battle doesn't press keys, so in auto its blocks count by the fighter's stats and Guard falls more slowly. The
test bot plays it for real.

## 3. More to press

Three ways to meet his sword. Each stance teaches one and keeps the earlier ones.

| Press | What you see | What it does |
|---|---|---|
| **Block** | As now | Clean: wears Guard a little |
| **Answer** | After a perfect block the fighter's weapon flashes; press again inside a short window | The fighter cuts straight back, in their own style: a small free hit and more Guard |
| **Clash** | The two weapons meet and lock, sparks pouring off them; a ring closes on the lock; press as it meets | Won: he is shoved back, a lot of Guard. Lost: the fighter is thrown back and takes the cut |

In stance 3 there is a fourth thing to read, the flame (section 6).

## 4. How he moves

The old notes said calm; the new answer says faster and sharper. Both are true of a sword master, in different places:

- **Between cuts he is still.** He walks. He doesn't bounce, breathe hard or hurry home. His waiting pose is different
  in each stance, and it is the tell for what comes.
- **The cut itself is sudden.** A step that covers the stage in a few frames, the blade already through. Then stillness
  again while the cut opens.
- **Every move has its own shape and its own rhythm.** A rising cut, a crossing, a lock, a fall from overhead. No two
  share a tip path or a beat (plan 62's checks).
- **Effects at Sable's level, and his own:** stance 1 pale wood-grain smears and dust off the boards; stance 2 thin white
  cut lines that hang in the air a moment and then open; stance 3 the flame. Each big move gets effects made for it.
- House rules as always: whole body behind every cut, cuts stay in the plane toward the target, the sound lands on
  contact, the one who is hit stays on the model, no ring on hits, row moves pick their order at random, two blows on
  one fighter are never closer than 0.42 s, a line under every move name.

**The wooden sword, the whole fight.** It is the only sword on his model, and wood that cuts like steel says more than
steel would. Only his young self, in the flashes, holds a real blade.

## 5. The young him, in flashes

He stays old. On the big move that ends each stance, and through the whole ultimate, his young self is there over him
for as long as the cut takes: black hair, straight back, a steel sword, in full colour while the yard dims a little. The
young one moves first and the old body follows a few frames behind, so for a moment there are two of him making the
same cut. Then it's the old man again, sword low, as if nothing happened.

Four times in the fight, no more. No scene, no trip to the past, no line about it.

## 6. The three stances

### Low (100% to 65%): the sword point down at his side
Even walking pace, one blow at a time. Teaches Block and Answer.

| Move | What happens |
|---|---|
| **Rising Cut** | He walks to one of them, stops a step short, and the point comes up from the boards. One press. The plainest move he has |
| **Three Doors** | High, low, then a pause that is too long, then the middle. One fighter, three presses, a broken beat |
| **Down the Row** | He goes through the row in one unbroken walk and cuts each of them once as he passes, in a random order |
| **Come Here** | Section 7 |
| **First Cut** (ends the stance, young flash) | The school's first cut, the one Ash learned on day one. A long step and one cut across the whole row. The cut line hangs, then opens on each of them in turn |

### Hip (65% to 35%): the sword held at his left hip, hand resting on it
He stands still for longer, and the cuts come out of nothing. A glint runs up the wood before each one. Teaches Clash.

| Move | What happens |
|---|---|
| **Crossing** | He and one fighter run at each other and pass. Both stop, backs to each other. A beat. A clash decides who the cut opens on |
| **Two Draws** | A draw at one fighter, the sword back at his hip, a draw the other way at a second. The gap between them is never the same twice |
| **Lock** | He steps in and the weapons lock at the guards. He leans; the fighter's feet slide. Two clash rings, one after the other. Lose and the fighter is thrown into the one behind |
| **Come Here** | Section 7 |
| **Long Draw** (ends the stance, young flash) | He goes very still. One draw that crosses the stage; he is on the far side with the sword out. Three white lines hang where the party stands and open one at a time |

### High (35% to 10%): both hands, the sword over his head, and the flame
**The power nobody has seen him use.** A thin pale flame, the colour of ash, runs along the edge of the wood and
nowhere else. It doesn't burn the sword. (In the flashes, the young him's flame is full gold.)

The flame trails the blade. **Every cut in this stance lands twice:** the wood, then the fire catching up along the
same line. Two presses, and the gap is different for each move. Fire that lands gives Burn (area 2's rule).

| Move | What happens |
|---|---|
| **Falling Cut** | One cut from overhead onto one fighter. The flame comes down the same line half a second after |
| **Ash Row** | A flat sweep across the row, left to right. The fire runs back along it right to left |
| **Kindling** | Not an attack. He holds the sword upright and the flame climbs: his Guard fills fast. Hit him four times before his next turn and the flame goes out, and Guard drops instead |
| **Come Here** | Section 7, now with the flame |
| **One Lesson** (10%, his ultimate, young flash the whole way) | Presses first, while the camera closes on him and the flame turns gold: one key for each of the five. Then slow motion: he goes through all five, one cut each, and the bench steps in for theirs. Every clean key is that fighter's weapon meeting his. Then the old man lowers the sword. The fight is over, win or lose the presses; all five clean and the clear screen says so |

## 7. Come Here: warm and personal

Once in each stance he lowers the sword, looks at one fighter on the stage and says their name. "Sophie. Come here."
The other two step back. It is a short exchange with that one student, four to six blows, built on that fighter's own
press style, in the stance he's in. He talks through it, a few words at a time, about something only their teacher
would know.

- Every fighter has their own three exchanges (one per stance), so fifteen in all, each with its own rhythm.
- He doesn't call the same fighter twice until he has called everyone he can.
- Get through it clean and he says one more thing, and it's the nearest he comes to praise. That fighter's Focus fills.
- Draft lines, to show the voice (the real ones get written from plan 12 and plan 14 at step 6):
  - To Ash, clean: "You stopped looking at my hands. Took you six years."
  - To Sophie, a late block: "You read faster than that."
  - To Simon, clean: "Pretty. And it worked, which is new."

## 8. The end

At 10% he does One Lesson and stops. Good enough plays as built. If the party falls first, the lost scene plays as built.

## 9. Order to build (each step filmed and shown before the next)

1. **Stills:** his three waiting poses, the young flash over him, the ash flame on the wood. For a verdict on the look.
   **Drawn 2026-12-17** (the user: "Build it"): tools/master64.html ?f=1..6, shot by `python tools/mk64.py OUTDIR`; pictures in
   docs/look/foes/master/plan64/. The poses (P64 low, hip, high) live in that page until approved. The flame is skBlaze
   with its own two colour sets (ASH, GOLD), drawn behind the sword. Verdict pending.
2. **Guard and the three presses** on one test move: the bar, turning attacks aside, the break, Answer, Clash.
   **Built 2026-12-17.** All in js/foes/master64-moves.js as wrappers that act only when the Master of this plan is in
   the fight (KITS.master.m64); engine.js and view.js are untouched. main.js has one line: a boss kit may draw its own
   gauge under its health (KITS[kind].bar2), which only the Master has. Guard is 100: clean block +9, good block +3, bad
   block -5 (gives Guard back), answer +8, won clash +24 (good clash +13), lost clash -8. While it stands the party's
   attacks land for 0.4 (balance). Empty: the engine's "broken" state (BROKEN on the bar, everything lands x1.25 (in place
   of the engine's usual break bonus), his move stops where it is (his own knocked-wide tail), and Guard refills on his next
   turn. Answer: after a clean block, the fighter's weapon flashes; Space again inside 0.08-0.42 s after the block cuts
   straight back (the fighter's riposte, a small hit). Clash: a dotted ring closes on the lock and meets it at the
   moment to press.
3. **Low:** its four moves, then First Cut. **Built 2026-12-17:** Rising Cut, Three Doors, Down the Row, First Cut
   (young flash), Come Here.
4. **Hip:** its three moves, then Long Draw. **Built 2026-12-17:** Crossing, Two Draws, Lock, Long Draw (young flash),
   Come Here.
5. **High:** the flame's second press, its three moves. **Built 2026-12-17:** Falling Cut (fire 0.52 s after the wood),
   Ash Row (wood left to right 0.45 s apart, fire back right to left), Kindling, Come Here. Fire that lands gives Burn.
6. **Come Here:** the fifteen exchanges and their lines. **Built 2026-12-17** (M64_LINES in master64-moves.js; five
   lines per fighter per stance: the call, two during, clean, not clean).
7. **One Lesson.** **Built 2026-12-17.**
8. **The rest:** the old fight's files off the page, the lines under move names, docs/enemy-checklist.md, auto-battle,
   the songs fitted, balance (about half of runs won at 70% timing, tools/area2bal.js), a bot run.
   **Built 2026-12-17.** index.html and the tool pages that loaded the old four files (film, autorun, humanrun, filmrun,
   fincheck, motion62, restfilm) now load master64-moves.js and master64-fx.js; the old files are still on disk
   (tools/scene-master.html still loads them, untouched). Lines under every move in js/foetells.js. Songs: the second
   boss song starts at High (mem.big, as js/music.js already reads it). Balance (node tools/area2bal.js 100 master,
   level 14, the full party of five): 60% timing won 16/100, 70% won 50/100, 80% won 81/100 (fights about 5 minutes).
   To get there: health 30000 -> 20000, strength 74 -> 58, attacks under Guard 0.34 -> 0.4. tools/check.js clean for
   every m64 move; tools/foecheck.js output unchanged from before the work; tools/keytiming.js 56 moves, 0 faults.
   Films (whole screen) in docs/look/foes/master/plan64/: m64-rise, -doors, -row, -first, -comehere-low, -cross,
   -draws, -lock, -long, -comehere-hip, -fall, -ash, -kindle, -comehere-high, -onelesson-keys, -onelesson-cuts,
   -guardbreak (.gif). Clash: in -lock and -cross; answer: in -guardbreak and -doors; stance changes: -first (Low to
   Hip) and -long (Hip to High). Bot run: the human-like bot (tools/humanrun-drive.js, average, level 14, all five)
   played it six times with no errors or stuck fights: lost the first three, won the last three.
   Still weak: the human-like bot misses Crossing's clash more than anything else (1 clean in 11); tools/mkjumps.py
   finds a one-frame place jump (about 38 px) on the first blow of Rising Cut and Three Doors in some runs, not yet
   tracked down; the words over a break (number, GUARD BROKEN, CLEAN BLOCK, ANSWER) stack four high.

**Choices made while building (steps 2-8), to change if wanted:**
- **Auto-battle doesn't press, so it can't wear Guard on its own.** Section 2 says auto blocks should count by stats;
  in this game auto picks commands and the player still presses, so that sentence doesn't apply. What auto-battle
  learns instead: hold the big moves while his Guard is up and spend them when he is broken, and use many-hit moves
  during Kindling (m64AutoOn). The test bot also presses the answer.
- **Come Here "built on that fighter's own press style":** his blows can only be blocked, so each fighter's style is
  its own rhythm of blows (Ash even; Sophie quick-quick-quick, a rest, quick; Simon a long feint gap; Tess one long
  wait then three quick; Celestia two bars). Hip's last blow is a clash, High adds the fire after the last blow.
- **The clash ring** is a ring closing on the moment, which the checklist forbids for hits ("marks show who, never
  when"). The plan asks for it by name here, so it is the one exception, and only on clashes.
- **A good clash** counts as won but the fighter still takes half (the engine's good block).
- **The answer** is a separate small hit, not reduced by Guard; counters aren't reduced either.
- **Ash Row's order is fixed** (left to right, then the fire back), against the random-order rule, because the plan
  describes the sweep that way.
- **One Lesson:** the bench's keys are pressed and count toward "all five", but their cuts are only seen (the engine
  has no blow on someone on the bench). The cuts on the stage can't fell anyone. The fight ends after it whatever the
  keys did (it ends as the old fight did: he yields). All five clean: he says "All five. ...Good enough."; the clear
  screen itself isn't changed.
- **Broken** skips no turn: he is open for the round until his next turn, then sets his feet.
- **Mage teaches Guard** once, on the first menu of the fight (COACH.m64Guard).
- **Tool pages only:** &m64st=hip|high starts him in that stance (to film its moves).

**Step 1 approved 2026-12-17** ("keep building"). Section 10's choices stand, the ash flame included. Three things to
carry into the build from the stills: give the ash flame a darker rim or more height so it reads beside his white hair;
in Hip, make the sword read as sheathed (a grip further up the sword, or the off hand over it at the far hip); in the
flashes, keep the old body far enough behind the young one to be seen.

### Notes for whoever builds steps 2 to 8
- **Read first:** docs/plan/00-design-philosophy.md, docs/enemy-checklist.md, docs/plan/14-writing-style.md (for every
  line he says), and `C:\Users\Cedef\OneDrive\Documents\sprite-library\GUIDE.md` sections 4, 5, 8 and 12.
- **Model a boss with its own bar, presses and effects on:** js/foes/sable-moves.js and sable-fx.js (the effects bar),
  js/foes/rival-moves.js (a sword duel with blocks and counters). The old master files show how he is wired in
  (js/foes/master-moves.js: the kit, `holds` at a health mark, mtAutoOn for auto-battle) and are replaced at step 8.
- **New files:** js/foes/master64-moves.js (kit, Guard, the three presses, stances, moves, Come Here, One Lesson,
  auto-battle) and js/foes/master64-fx.js (effects and sounds). Poses go into js/foes/master.js (move P64 there from
  tools/master64.html, with its flame). Search every new top-level name for a clash before using it.
- **Shared code:** Guard, Answer and Clash need the engine and view. Add them there once, behind the kit, so no other
  fight changes; prove that with the seeded checks the repo has (tools/check.js, tools/foecheck.js, tools/keytiming.js).
- **Film every move** with tools/mkgif.py and tools/film.html into docs/look/foes/master/plan64/, the whole screen
  (crop=0,0,1280,720), from before he moves. Look at each film frame by frame (tools/mkstrip.py, tools/mkjumps.py)
  before calling it done. One headless Chrome at a time; close any left over.
- **Balance:** node tools/area2bal.js 100 master, about half won at 70% timing. Then a bot run of the fight.
- **Never** commit or push. Never touch the save in tests. No helpers started by a helper.
- **Wiring:** index.html loads the new files in place of the old four; js/mastertest.js, the scenes and the songs stay.
  Add a changelog entry in docs/changelog.md and tick the steps here as they are built, with the choices made alone.

### Motion pass (2026-12-18)

After the build the user found the attacks janky. Every cut now has five drawings and 0.13 s to contact,
the body moves in order with the hands on an arc, the walk keeps one pace, and the point never goes into the boards.
Details in docs/changelog.md. To look at one cut frame by frame: tools/mk64.py OUT "7&mv=m64Rise".

## 10. Choices I made that you can change

- **The flame.** I picked a pale, ash-coloured ember, gold when he was young. It says he once carried a fire like
  Ash's and it has nearly burned down, which is story. If that is more than you want him to mean, the other fit is wind
  (the air off his cuts hits a second time), with no story attached.
- **Guard as the whole fight's rule** (section 2).
- **The wooden sword throughout**, steel only in the flashes.
- **Health marks:** 65%, 35%, 10%.
- **Four flashes only.**
- **Going Back and the pass are gone completely**, not kept for another fight.
