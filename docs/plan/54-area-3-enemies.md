# 54 · Area 3's enemies: the top (2026-12-19)

You said: "write the plan and make sure the rival fight here is epic and awesome and fun and super anime".

This is plan 52's step 3: area 3's fifteen common enemies, nine elites and three bosses. All names are stand-ins; you
name things.

**Status (2026-12-19): duel 3 is built** (section 11, step 1): js/foes/rival3-moves.js, rival3-poses.js, rival3-fx.js,
js/fields-bridge.js, js/rival3-story.js, js/songs/boss-rival3.js. Balance: tools/area3bal.js. The scene: tools/bridgeway.html.
Everything else here is design only. Where the build differs from section 1:
- His first pose is always a trap, then every other one. Locks end so many of his moves that the later ones often never came.
- Won alone at 40/60/80% timing: 4%, 61%, 93% (aimed for about 17, 50, 80). At 40%, a third of the losses are by ground.
- Scene 6, where he throws Ash his sword, is built (js/rival3-rest.js, 2026-12-19). It plays after the first win only.
- The songs are called "Turn Round", "Through the Clouds" and "Small Fire" for now.

**How deep each part goes:**
- **The rival, duel 3 (section 1)** is written in full: rules, every move with its times, the order, the ending.
- **The giant's hands and the Stranger's second fight (sections 2 and 3)** have their rules, phases and every move
  named and described. Their times get written when each is drawn, as the Black Sun's were.
- **Elites and common enemies (sections 4 and 5)** have a look, a rule of their own and a move list. Each one gets its
  full move table when its turn to be built comes, three looks drawn first.

| Act (usual level) | Common enemies | Elites (any of the three at an elite stop) | Boss |
|---|---|---|---|
| 1 (15) The last climb | Cinder Picker, Glowmaw, Chain Warden, Bead Counter, Lamp-tail | The Sweeper, the Roped Man, the Glutton | **The rival, duel 3** |
| 2 (17) The torn edge | Anchor Man, Root Hanger, Tithe Man, the Chain Gang, Cold Blades | The Skiff Man, the Surveyor, the Diver | The giant's hands |
| 3 (19) Inside the wound | Snuffer, Cantor, Ring Walker, Sword Planter, the Quiet | The Sleeper, the One Who Fell, the Two Who Stayed | The Stranger, fight 2 |

---

## 0. Rules every move here follows

Everything in plan 25's section 0 still holds: one move, one rhythm; one tell in the body and one sound; a fake always
carries the same mark; a new trick is easy to live through the first time; fire is one body; whole-party blows are at
least 0.45 s apart; every enemy threatens at 40% timing and stays beatable. docs/enemy-checklist.md is run on each one.

Area 3 adds one idea of its own (plan 52): **foes that read you.** Three kinds, and every enemy here is one of them:

| Kind | What it does | Who |
|---|---|---|
| **It wants clean presses** | A press that is only "good" costs something. A clean one is rewarded more than anywhere else | The rival, Bead Counter, Cold Blades, the Sleeper |
| **It fakes once you've learned it** | The first two times a move is true. After two clean blocks it may fake, and the fake always has the same mark | The rival, Lamp-tail, the One Who Fell |
| **It uses your own rules** | The swap, Focus, the bench, bonds or a fallen fighter are turned against the party | Chain Warden, Tithe Man, Ring Walker, the Two Who Stayed, Snuffer, the Stranger |

**No act rule from area 2 comes back** (no Burn fields, Static or wind). Each act's own rule is plan 52's: falling
embers, the pull, embers of the fallen.

**People first.** Six of the nine elites and all three bosses' minds are people about the party's size, drawn the way
Six-Shot and the Ink Master are. The giant's hands are the one huge thing in the area, and section 2 says how they
stay in this game's pixel style.

---

## 1. The rival, duel 3 (act 1): the bridge

**The story of the fight (plan 52):** he is standing on the last bridge of the stair. He isn't posing. He tells the
party to turn round and won't say why. He fights to stop the hero, not to beat him. Halfway through, his ember speaks
where everyone can hear it, and it is on the hero's side. After the fight it asks to rest, and he hands the sword over.

**What "super anime" means here, as a list I built the fight from:**
1. The fight moves. It goes up and down the bridge, then the bridge falls through the clouds with both of them on it.
2. Blades lock, and they talk across them.
3. A running exchange, side by side, with the world streaking past.
4. He walks past, sheathes, and the cuts arrive on the click.
5. His own sword turns on him.
6. A last form he shouldn't use: he grabs the ember's blade out of the air and fights with two.
7. It ends on one cut each. They pass. Nobody moves. Then his fire goes small.

**Stats (nothing multiplied, it's a duel):** HP 19,000 · STR 104 · MAG 50 · DEF 32 · RES 26 · SPD 36 · stagger 56.
Resists storm. (Duel 2 is 12,500 and 78. The stand-in in the game now is 17,500 and 105.) Together: twice the health,
as in duel 2. His blows hurt a little less than duel 2's did for the level, because here they also take ground.

**His element stays gold lightning.** From the fall onward there is real storm lightning too, and it is white. Gold
is his. White is the sky's. The player can always tell them apart.

### 1.1 Kept from duels 1 and 2
- He parries every cut pressed out of time, and answers a sloppy string with Spark Snap.
- He remembers. He names the skill the hero used most in duel 2 and parries it the first three times.
- He lies about move names from the start this time. His body still never lies.
- Alone or together, chosen at the bridge. Alone and won gives a relic on top, as before.

### 1.2 New rules

**1. The bridge.** Nine lanterns stand along the bridge, and nine small lantern marks sit along the top of the screen.
The fight starts at the fifth.
- Every blow of his that isn't blocked in time pushes the hero back down the bridge. A light blow is a few steps. A
  heavy one is a whole lantern.
- Breaking his stagger, winning a blade lock, or a full clean string pushes him back up one lantern.
- The stage really moves: lantern posts and chain rails slide past, and the hole in the sky gets bigger as the fight
  climbs.
- **Pushed back past the first lantern, the hero has lost.** The rival puts his point against the hero's chest and
  says to go home. It counts as a fall.
- **Pushed to the ninth lantern, the rival is cornered.** He has no room to set a trap, so every pose is a true
  opening (rule 2), and his stagger fills half again as fast.
- In a fight together, the whole party gives and takes ground as one.

**2. The pose can be a trap.** In duels 1 and 2 the pose after a string was always an opening. Now it is one of two:
- **A true opening:** he looks away from the hero, at his own blade. Any cut in time hits harder, as before.
- **A trap:** his eyes are on the hero and his free hand rests on the scabbard at his hip. The first cut of a string
  must be **clean**. Clean breaks the trap: it hits harder than a true opening and takes a full lantern off him. A cut
  that is only good is caught on the scabbard, and he answers with Not Today.
- The mark is the same every time: the hand on the scabbard. The first trap of the fight is slow, and the party calls
  it out once from the side if they're there (draft, Simon: "Hand's on the scabbard. Don't.").
- Quick Slash is the careful answer: one press, so one chance to be clean.

**3. Blade locks.** The last blow of most of his strings is marked heavy. **A perfect block of a heavy blow doesn't
give the usual counter. The blades lock.**
- The camera pushes in on the two sprites (no drawn close-ups). Sparks pour off the crossed blades, gold on his side
  and fire-coloured on the hero's. Both of them slide a little on the planks.
- Three presses in the hero's own style, the plain ring on the disc, each faster than the last. Every clean one shoves
  him a half step and throws a burst of sparks.
- **Two clean out of three wins it:** the hero throws him off, he goes back a lantern, and his stagger fills by a third.
- **Lost:** he turns the hero's blade aside and puts a shoulder into him. A lantern lost and a small hit.
- **He talks across the blades.** One line each lock, in order, so the story of the fight is told inside it. There are
  six, and the sixth only comes in the last round. Drafts, to be rewritten in his voice with you:
  1. "Turn round. I'm asking nicely."
  2. "I've been up there. You haven't."
  3. "Ask your sword what it wants. Go on."
  4. "It's not a hole. That's all I'm saying."
  5. (after his ember speaks) "Don't you take his side."
  6. "...Mine wants to stop. I don't know how to let it."
- In a fight together only the hero locks. Anyone else's perfect block is a normal counter.

**4. His ember is against him (from half).** At 55% his ember speaks, one word, to him. Draft: "Enough." From then on:
- **It won't lie with him.** When he calls a false name, the fire on his blade dips for a beat. That is the mark of a
  lie in this duel, the same every time.
- **It drags.** Twin Suns comes back from duel 2, but the ember's blows arrive late (section 1.4, move 8). Its blade
  is dimmer when it drags.
- **Once a fight it blocks for the hero.** The first time a blow of his would take the hero under a fifth of his
  health, the hanging blade cuts across and stops it. Nobody says anything. He stares at it. It is a free turn.

### 1.3 The three rounds

| Round | His health | Where | What changes |
|---|---|---|---|
| 1 · "Turn round." | 100% to 55% | The bridge, in clear cold air above the clouds | The bridge, the trap pose, blade locks. He calls every move in a flat voice. No banner, no twirl |
| The fall | at 55%, or as soon as he is cornered at the ninth lantern | | His ember speaks. He shouts back at it, the only time he's angry in the game. **Bring It Down** |
| 2 · Inside the storm | 55% to 25% | The same span of bridge, now hanging by its chains inside a storm cloud. Dark, lit by lightning and the two swords | His ember against him. White storm lightning. Five lanterns left, and the far side is a drop for both of them |
| The grab | at 25% | | He starts Heaven's Applause. His ember stops it. He takes hold of the ember's blade |
| 3 · Two swords | 25% to the end | The same | He stops calling his moves. Two blades. It always ends on **One Cut** |

### 1.4 The moves

**Repeating moves** (built; damage at the new Strength). He opens with Lightning Cross, as he has both times.

| Move | From | Note for duel 3 |
|---|---|---|
| Lightning Cross, Skylark, Half Moon, Heartstopper | Duel 1 | As they are. Their last blows are heavy, so they can lock |
| Sunfall | Duel 1 | His one-blow ground taker: not blocked, it costs two lanterns |
| Comet Tail, Kingfisher, Thunder Road | Duel 2 | As they are. Thunder Road's line now runs along the bridge planks |
| Your Move | Duel 2 | Now it is the hero's **most-used skill from duel 2**, thrown back in gold, with the hero's own rhythm. (Three Cuts if there's no record) |
| Twin Suns | Duel 2 | Round 2 only, out of step (below) |
| Spark Snap | Duel 1 | The answer to a sloppy string |

Left out on purpose: Crescent Fang, Sunbreak, Three-Star Cut, Birdcage, Golden Wheel, Starfall Waltz and Ember's Cut.
He isn't showing off this time, and the ember no longer takes turns for him.

**New moves, round 1** (each called out loud, flat):

| # | Move | How it moves | Effects | Lands at, and the tell | If not blocked |
|---|---|---|---|---|---|
| 1 | **"LANTERN ROW."** (magic) | He flash-steps post to post along the rail above the hero, touching four lanterns with the flat of his blade. He lands behind his own start and snaps his fingers | Each lantern he touches turns from warm orange to gold. On the snap, a bolt jumps lantern to lantern in the order he lit them, through the hero each time | Touches at 0.5, 0.8, 1.1, 1.4 (no blow). Bolts at 2.00, 2.35, 2.70, 3.05. Tell: the snap, and each lantern flares a beat before its bolt | Light, light, light, then Stun (shock). A few steps each |
| 2 | **"LONG WAY DOWN."** (physical) | He runs straight at the hero and doesn't stop. Both of them run down the bridge side by side, trading cuts on the move: high, low, a spin cut, then he plants a foot and both slide to a stop | The whole stage streaks sideways. Lantern posts whip past. Sparks drag behind both blades and the planks smoke where they slide | 1.20, 1.70, 2.20 (the run), 3.00 (the planted cut, heavy). Tell: the planted foot throws up splinters | Each of the first three costs half a lantern. The last costs one. Blocking all four gives the ground back |
| 3 | **"EVENING STAR."** (cunning) | He walks toward the hero at an easy pace, blade already going back into the scabbard. He walks past. He stops with his back turned. The sword clicks home | Nothing at all until the click. Then three thin gold lines open across the hero, one after another, each with a small star where it ends | The click at 2.10. The cuts at 2.40, 2.75, 3.10. Tell: the click. The walk has no blow in it, and pressing during it is an early miss | Medium each. No ground: he's past you |
| 4 | **"SHRIKE."** (physical) | He hooks the hero's guard upward with the scabbard, kicks off the nearest lantern post to get above him, and comes down point first | A short gold hook on the scabbard. The post rings and its lantern swings. A straight gold line down, and the point goes into the planks if it's blocked | 0.95 (the hook), 1.95 (the dive, heavy). Tell: the lantern swinging | Light, then heavy with a lantern lost |
| 5 | **"NOT TODAY."** (the trap's answer) | Only from a trap pose, when the hero's first cut isn't clean. He catches the blade on the scabbard, turns inside the hero's arm, and puts the pommel and then the edge into him at no distance at all | A hard white knock on the catch. Two short gold arcs, very close | 0.45 (the pommel), 0.85 (the edge). Tell: the catch itself. It is fast, and meant to be | Medium, medium, and a lantern lost |

**The fall** (the set piece at 55%, or when he is cornered):

| # | Move | How it moves | Effects | Lands at, and the tell | If not blocked |
|---|---|---|---|---|---|
| 6 | **"BRING IT DOWN!"** (magic and physical) | He drives the sword into the bridge with both hands. Gold lightning runs out along the planks to the four great chains that hold this span, and they break one at a time. The span drops out from under them and falls through the clouds. Both of them come off their feet. He comes across the falling bridge at the hero and they trade three cuts in the air. The chains catch. Everything slams down, and his last cut comes down with it | Each chain breaks with a gold crack and a wave along the floor. Cloud rushes up past the stage, lanterns stream upward on their hooks, hair and coats fly up. In the air the cuts are gold against fire, slowed. On the catch: one hard shake, dust off every plank, and the clouds close overhead. Now it's dark, and white lightning is going off inside the cloud | The four waves at 1.40, 1.90, 2.40, 2.90 (even). The air cuts at 4.20, 4.70, 5.20 (slowed, even). The landing cut at 6.30 (heavy). Tells: each chain glows before it goes; in the air he tucks before each cut; the chains pulling tight before the landing | The waves are light. The air cuts are medium. The landing is the hardest blow of round 1 and can lock |

The fall is one move and happens once. The camera follows the bridge down, so there is no cut away. After it the
lantern marks along the top drop to five, and the hero stands at the middle one whatever the count was before.

**New moves, round 2** (called in a rough voice; his ember drags):

| # | Move | How it moves | Effects | Lands at, and the tell | If not blocked |
|---|---|---|---|---|---|
| 7 | **"BORROWED THUNDER!"** (magic) | He holds the blade straight up. A white bolt from the cloud hits it, and for a moment he is holding more than he can. He staggers a step, then throws it in two wide cuts | The cloud behind him flashes white a beat before the bolt. The blade goes white, not gold, and shakes. Two broad white arcs, jagged and branching, with gold only at his hands | 1.90, 2.60. Tell: the cloud flash | Heavy each, Stun (shock) on the second |
| 8 | **"TWIN SUNS!"**, out of step (physical and magic) | The move from duel 2: him in front, the ember behind. But the ember comes late every time, and on the last beat it doesn't come at all. He is left standing in the finishing pose alone | His cuts are gold. The ember's are a dimmer gold and lag. Where the cross of light should be, there is only his half of it | Him 1.40, it 2.15, him 2.40, it 3.15, him alone 3.60. Tell: the ember's blade is dim | As duel 2. After it he is in a true opening, always |
| 9 | **"HEAVEN'S APPLAUSE."**, stopped (the grab, at 25%) | The salute from duel 2. The first burst of three flash-step cuts. The second burst of three. He lands in front of the hero and starts the bow. The ember's blade drops between them, point down in the planks, and the last bolt hits it and not the hero. He straightens up. He looks at it. Then he pulls it out of the bridge with his left hand | The same dark gold sky and gold lines as duel 2, so the player knows the rhythm. The stopped bolt bursts on the hanging blade in a ring. When he takes hold of it, lightning crawls up his arm to the shoulder and his sleeve starts to smoke | 3.00, 3.30, 3.60; 4.20, 4.50, 4.80. No third burst and no last bolt. Tell: the same as duel 2 | Medium each. If all six are blocked the hero gets a free turn before round 3 |

**New moves, round 3** (two swords; he says nothing, so the move's name shows on the banner with no call):

His steel is in his right hand, with the fire on it getting smaller every turn. The ember's blade is in his left and it
fights his grip. **After every second move it wrenches his arm wide: a true opening for one turn.** Every move in this
round also costs him a little of his own health, so the round can't be waited out and he can't wait it out either.

| # | Move | How it moves | Effects | Lands at, and the tell | If not blocked |
|---|---|---|---|---|---|
| 10 | **Left and Right** (physical) | He comes in turning, the two blades following each other round his body like a wheel on its side: right, left, right, left, then both down together | A gold arc and a white-gold arc, one after the other, each crossing the last. The last is an X | 1.10, 1.45, 1.80, 2.15 (even), then 2.90 (heavy). Tell: he drops his weight before the last | Light four times, then heavy and a lantern |
| 11 | **Against the Grain** (physical and cunning) | A falling cut with the steel. He goes to follow with the left and the ember's blade pulls back against him, so the second cut comes late and from the wrong side. He uses it: the third cut rides the pull all the way round | The left blade leaves a bent, shaking trail where the others are clean | 1.00, 1.95, 2.40. One rhythm, the same every time: quick, a long wait, quick. Tell: the left blade jerks before the late cut | Medium, heavy, medium |
| 12 | **Sundown** (magic) | He jumps, throws the ember's blade down like a spear into the planks at the hero's feet, and falls after it with the steel in both hands. He lands, cuts, and pulls the left blade back out as he rises | A ring of bolts stands up round the thrown blade. A straight gold fall. On the pull, the ring bursts outward | 1.50 (the blade lands, light), 2.30 (the fall, heavy), 2.85 (the burst). Tell: the ring leans inward before the burst | Light, heavy with a lantern, medium with Stun |
| 13 | **One Cut** (the end, once) | See below | | | |

### 1.5 One Cut

When his health reaches its last twentieth it stops there. Nothing takes him lower. On his next turn:

1. He lets go of the ember's blade. It hangs in the air beside him and doesn't follow. His left sleeve is burned to the elbow.
2. He walks back to the far lantern, turns, and takes one stance: low, steel in both hands, hardly any fire on it.
   Draft: "One more. Just one."
3. The hero walks to his own end. This happens even in a fight together: the others step back to the rail.
4. The music stops. There's wind, the chains creaking, one lantern swinging.
5. **The charge-up comes first,** as every finisher's does: the camera closes in on the hero, he sets his feet, the
   ring starts to close on the disc. One press. It is the tightest press in the game.
6. Both run. In slow motion they pass each other with one cut each, and stop back to back, six lanterns apart.
7. A long beat. Then:
   - **Clean:** a line of fire opens across the air where they crossed. The fire on his sword goes out, and he goes
     down on one knee. The fight is won.
   - **Good:** both cuts land. He stays on his feet at that same last twentieth, the hero takes a medium hit, and the
     fight goes on for one more of his moves before One Cut comes again.
   - **Missed:** his cut lands alone. A heavy hit and two lanterns. If the hero is still standing and still on the
     bridge, the same: one more move, then One Cut again.
8. A win runs straight into scene 6 of plan 52 (he throws Ash his sword), with no fade.

A loss in duel 3 (health or ground) still ends the run as any boss does, and scene 6 still plays, as plan 52 has it.

### 1.6 His order, and why it's fair
- **Round 1:** Lightning Cross first. Then the kept moves and moves 1 to 4, never the same twice running. Every
  second pose is a trap. Long Way Down only when the hero stands at lantern four or higher, so it can't end the fight
  by itself.
- **Round 2:** Borrowed Thunder first, so the white lightning is taught straight away. Then Twin Suns out of step, the
  kept moves, and at 25% the grab.
- **Round 3:** Left and Right, Against the Grain, the arm wrench; Sundown, either of the others, the arm wrench; and so on
  until One Cut.
- **Fair because:** every new move has one rhythm. The trap, the lie and the white lightning each have one mark that
  never changes. Heaven's Applause and Twin Suns are rhythms the player learned in duel 2. The bridge can be won back.
  His ember gives the hero one free save. One Cut can be tried again.
- **Auto-battle:** reads the hand on the scabbard and uses Quick Slash on a trap; reads the dip in his fire, not the
  call; wins locks at its own press rate.

### 1.7 How he arrives, stands, takes a hit and falls
- **Arrives:** he is already there, with his back to the party, looking up at the hole in the sky. He doesn't turn
  until the hero is close.
- **Stands:** no twirl and no hair toss. Blade low, point forward. In round 2 he breathes hard. In round 3 his left
  arm shakes.
- **Takes a hit:** in round 1 he gives ground a step and comes straight back. In round 3 a hard hit makes the ember's
  blade spit.
- **Falls:** one knee, the sword point down in the planks, both hands on the hilt. He doesn't fall over. He lives.

### 1.8 What it needs
- **The bridge field:** one long span that slides sideways, nine lanterns, chain rails, the wound overhead; the same
  span inside the storm for rounds 2 and 3. It is a new field and is drawn with act 1's place (plan 52, step 2).
- **Engine:** a ground count on the fight (lost and won in lanterns, a loss at zero); a heavy mark on a blow that turns
  a perfect block into a lock; the trap pose's clean-first-cut check; a floor on his health for One Cut. All small.
- **His two-sword body** for round 3, with the left blade fighting his grip. The hero's own two-sword look (plan 52,
  section 5) is drawn after it, and Simon's lesson can point back at what the hero saw here.
- **Pictures wanted:** none. Every beat is on the stage.
- **Song:** his own, in three parts and a silence (section 6).

---

## 2. The giant's hands (act 2): all five

**The story of the fight (plan 52):** the road ends at a hand. Each finger is as tall as a tower. The fingertips hold
the sky open and are cracked like old stone. Celestia knows the song carved on the knuckles.

**How they stay in this game's look:** the first giant I drew for you (plan 66) was big flat shapes and you turned it
down. These are different in three ways. Only the fingers come onto the stage, each one about as wide as a party
member is tall. They are drawn at the party's pixel size, stone with carved letters and one accent (the pale light
from the wound in the cracks). And the fight is against a pair of characters, a careful hand and a rough one, not
against scenery. Three looks get drawn first, as always.

**Look B picked 2026-12-19** ("B, the Taken"): the armour of everyone the wound kept, helmets for knuckles, swords for claws. (The three looks:
docs/look/foes/area3act2/hands.png.) **The whole fight is built the same day** and is act 2's boss
in the game: js/foes/hands.js (bodies), hands-moves.js (rules, moves, AI, numbers), hands-fx.js and hands-fx2.js, js/songs/boss-hands.js, tools/handsbal.js
(balance). The motion is approved, how it plays isn't yet. Different from the plan below: left and right are swapped, swords do half to the hand in the sky
instead of not reaching it, and only lifted fighters get the double damage. Not built: scenes 9 and 10 (Fingers, Let go). The giant is NOT made of everyone the wound kept (the user, 2026-12-19: "No, just the look"); no line says it is.
In the drawings the thumb of the hand on the floor is on our side, so it is really his right hand.

**Two targets.** The **Left** hand is on the stage's floor and strikes. The **Right** hand is above and behind it, and
writes in the air with one finger. It has four fingers. The fifth is a stump, and that is where Tess stops counting.

**Rules:**
1. **They cover each other.** If one hand is more than a quarter of its health below the other, the stronger one
   closes over it and takes its hits for a round. Keep them even, or break the covering hand's stagger to open it.
2. **The pull is theirs.** Act 2 lifts one thing a round. Here the Right hand chooses who, by pointing, a round ahead.
3. **The stump is the soft place.** Arrows, spells and lifted fighters can reach it. It takes double.

| # | Move | Hand | What it is |
|---|---|---|---|
| 1 | Flick | Left | One finger curls back against the thumb and flicks a fighter clean off the floor. They land lifted |
| 2 | Drum | Left | Four fingers drum the stage in turn, one on each fighter in a random order. The finger that lifts first comes down first |
| 3 | Sweep | Left | The edge of the hand along the whole floor, one pass, nearest first |
| 4 | Pinch | Left | Finger and thumb pick a fighter up and hold them. Hit the thumb to make it let go |
| 5 | Knuckle Walk | Left | It walks across the stage on two fingers, like a child playing, and steps on each fighter it passes |
| 6 | Hammer | Left | The fist, once, from the top of the screen. The floor tilts up at both ends where it lands |
| 7 | The Pointing | Right | It points at a fighter. A thin pale line stays on them. Next round the wound lifts that one |
| 8 | Written Rain | Right | It writes a sign, and the waterfalls off the floating hills bend sideways across the stage in three sheets |
| 9 | Written Stone | Right | It writes a sign, and three pieces of the floor rise and drop back, one under each fighter in turn |
| 10 | Cat's Cradle | Both | Chains strung between all nine fingers and pulled tight across the stage in a pattern. The pattern is shown first, slack |
| 11 | Cover | Either | The stronger hand closes over the weaker (rule 1) |
| 12 | **The Fist** (set piece, at half) | Left | It closes round the whole stage. The light goes. The fight carries on inside the hand, lit only by the party's own effects and the pale cracks. The fingers squeeze in three steps. Break the palm's cracked spot before the third |
| 13 | **Clap** (set piece, at a quarter) | Both | The Right hand comes down to the floor for the only time. They clap on the party: one blow for each fighter, in a random order, then the wind off it |
| 14 | Let Go | Left | Its fall: the fingers open one at a time. The edge of the sky sags. (Then the other hand takes hold higher up: scene 10) |

**The question it asks:** which hand to hit, with whom. Close fighters can only reach the Left unless they've been
lifted. Tess and Sophie reach the Right. Being picked up by the pull is how Ash and Simon get a turn at the stump.

---

## 3. The Stranger, fight 2 (act 3, the story boss): all five

**The story of the fight (plan 52):** he stands among the cold swords he collected, stuck point down in the floor in
rings. He thanks them for coming. He asks them once not to close it. Fight 1 was magic. This one is steel.

**Seven cold swords stand in the ring, and each one is a target that can be knocked down.** Each was someone's, and
each still cuts the way its bearer did: one move apiece. He never uses one alone. Every move of his lifts two or more
out of the floor and they fight together around him while he walks.

| Sword | Whose it was (a role, not a name) | Its cut |
|---|---|---|
| The frost sword | Area 1's frozen bearer | A low wave of ice along the floor |
| The long sword | A road guard | One straight thrust the length of the stage |
| The short pair | A dancer | Two quick crossing cuts, close |
| The hooked sword | A fisherman | It hooks a fighter and pulls them a place along the row |
| The heavy sword | A smith | It drops flat, and the floor jumps |
| The thin sword | A child's first blade | It only ever taps. It never does damage. He won't use it to hurt anyone |
| The plain sword | His own, from before the Abbey | It stays in the floor until the half |

**Rules:**
1. **Knock them down.** A sword that takes enough damage falls over and lies cold for two rounds. A move that needs
   it comes out short one blow. With four down at once he has to stop and stand them up, and that is the opening.
2. **He walks the ring.** Where he stands decides which swords he can reach, and the lit ones show the next move.
3. **His four tricks** (plan 12), each used once in its gentle form before it can be mixed:
   - **Sleep.** He lays a hand on the hero's blade from across the stage and its fire goes out for three turns.
   - **Kept.** A fighter who falls becomes an ember (act 3's rule), and he takes it into his lantern. Break the
     lantern to get them back.
   - **The swap is his.** He names who comes in and who goes out.
   - **A question.** He asks one fighter something from their own story. A clean press on their next turn and they're
     fine. Otherwise they're shaken for it.

| # | Move | What it is |
|---|---|---|
| 1 | Two of Them | Any two swords in reach, one after the other. The first move of the fight, slow |
| 2 | The Guard and the Dancer | The long thrust, and the short pair coming in under it |
| 3 | Cold Front | The frost wave along the floor with the heavy sword dropped onto it, so the ice breaks upward |
| 4 | Come Here | The hook pulls a fighter out of place, and two others meet them where they land |
| 5 | Round | Four swords turn about him at arm's length, like spokes, while he walks through the party |
| 6 | Laid to Rest | He lays one sword down flat in front of a fighter, gently. Then the others come down point first all round it |
| 7 | Sleep | Trick one |
| 8 | Kept | Trick two |
| 9 | In, and Out | Trick three |
| 10 | A Question | Trick four |
| 11 | Her Song, Wrong | For Celestia: he rings one of her own songs back with a note changed, and the swords fall on the beat |
| 12 | **Every One of Them** (set piece, at half) | He stops being gentle. He draws the plain sword himself, and all seven rise at once and come down the row |
| 13 | The Bearer's Cut | His own sword, in his own hand, for the first time in the game. One cut. No trick in it at all |
| 14 | Sing It Back | Once, after the half: Celestia answers Her Song, Wrong with the right note. A press of hers. Clean, and every sword in the air drops |
| 15 | The Thin Sword | At a quarter he picks up the child's blade, looks at it, and puts it back in the floor. A free turn. Nothing explains it |
| 16 | (the end) | He doesn't fall. At zero he lowers his sword and starts talking: plan 52, section 4 |

---

## 4. Elites

Three an act, any of them at an elite stop. Each gets ten to fifteen moves when it is built. Here: who they are, their
rule, the question they ask, and the moves that carry the rule.

### Act 1, the last climb (rule: falling embers)

**The Sweeper.** An old woman with a stiff broom who keeps the stair clear, and scolds. She fights with the broom like
a staff.
- **Rule: the pile.** She sweeps every ember that lands into a heap behind her. At five she lights it and the whole
  heap comes across the stage at once. Hitting the heap scatters it, and the party can catch what flies.
- **Asks:** her or the pile?
- **Moves:** Tidy Up, Mind Your Feet, Dustpan, Out of My Way, Handle End, Spring Clean, Bonfire (the set piece), Mop.

**The Roped Man.** A climber who has been going up for years: two ice axes, a coil of rope, a belt of iron pegs.
- **Rule: on the rope.** He ties himself to one fighter. Whatever throws either of them back drags the other along,
  and a block by the tied fighter jerks him off his feet. Cutting the rope takes a clean string.
- **Asks:** who do you want tied to him? (Swap them in.)
- **Moves:** Tie On, Take In Slack, Axe and Axe, Peg, Swing Across, Belay, Rockfall, Cut Loose (his fall: he cuts it himself).

**The Glutton.** A Glowmaw that has eaten embers for years. It is the size of a cart and its belly lights the stage.
- **Rule: what it ate.** A count of embers shows through its skin. Every perfect block makes it cough one up, and the
  party can catch them for Focus. Its big moves each burn three.
- **Asks:** block well and it feeds you. Block badly and it feeds itself.
- **Moves:** Swallow, Belch, Roll Over, Lick the Stair, Hot Breath, Heartburn (set piece), Second Helping.

### Act 2, the torn edge (rule: the pull)

**Built 2026-12-20** (the five commons too), from looks A, A and C for the elites and Anchor Man B, Root Hanger A, Tithe Man C, Chain Gang A,
Cold Blades C ("Use your picks"). The sheets are docs/look/foes/area3act2/1 to 8. Rules and move times are at the top of each js/foes/*-moves.js,
the pull in js/foes/pull-moves.js, balance in tools/edgebal.js, songs in js/songs/edge.js. Verdict pending. What differs: docs/changelog.md.

**The Skiff Man.** He poles a flat boat through the air between the floating hills and fights from it.
- **Rule: high and low.** The boat rides up and down on the pull. Low, anyone can reach him. High, only arrows, spells
  and lifted fighters can. He comes low to strike, so his own blows are the party's chances.
- **Asks:** when to spend the big move.
- **Moves:** Pole Vault, Wake, Come Aboard (he takes a lifted fighter into the boat for a round of one-on-one), Bail Out, Anchor Drop, Ram, Capsize (set piece).

**The Surveyor.** A mapmaker with a measuring staff, a plumb line and a bag of chalk. Precise and a bit rude.
- **Rule: she aims the pull.** She chalks a cross on the floor a round ahead, and whoever stands on it is lifted next.
  A clean string on her smudges it and the cross moves under her own feet.
- **Asks:** take the lift (to reach something) or send it back?
- **Moves:** Mark, Plumb Line, By the Book, Rule of Thumb, Re-measure, Dead Level, Fault Line (set piece).

**The Diver.** A figure in a brass diving suit who walks under the waterfalls, with an air hose that goes up out of
sight into the sky.
- **Rule: the hose.** It is his soft place, and it's out of reach unless the pull has him. When he's lifted he hangs
  by it and swings across the stage like a wrecking ball, which is also when the hose can be hit.
- **Asks:** do you want him lifted?
- **Moves:** Lead Boots, Bubble, Helmet Butt, Bends, Pendulum, Pressure, Cut the Line (set piece).

### Act 3, inside the wound (rule: embers of the fallen)

**Built 2026-12-20** (the five commons too), from looks B, A and A for the elites and Snuffer A, Cantor A, Ring Walker A, Sword Planter B, Quiet C
("go with your picks"). Rules and move times are at the top of each js/foes/*-moves.js, the embers in js/foes/fallen-moves.js, balance in
tools/woundbal.js, songs in js/songs/wound.js. Verdict pending. Its field came later the same day (plan 52, step 2). Not built: the Stranger's second fight. What differs: docs/changelog.md.

**The Sleeper.** A great pale beast lying across the ring, asleep.
- **Rule: noise.** Inside, sound is quiet, and it hears everything. Every press that isn't clean fills a noise count.
  Asleep it takes three times the damage and only twitches. Awake it is the hardest hitter in the area until it settles.
- **Asks:** can you fight clean for a whole fight?
- **Moves (asleep):** Turns Over, Tail Twitch, Dream Snap. **(awake):** Wide Awake, Whole Weight, Howl, Shake Off, Lies Back Down.

**The One Who Fell.** An ember in the hero's shape: what the wound kept of him each time he fell.
- **Rule: it is him.** It fights with the hero's own equipped skills and rhythms, in pale fire. It has more health
  the more times the hero has fallen on this save. After two clean blocks of a move it starts leaving out a cut, and
  its blade goes dark on the cut it will skip.
- **Asks:** how well do you know your own moves from the other side?
- **Moves:** the hero's current skills, plus three that are only its own: First Fall, Carried Home, Not Yet.
- (It is the third foe that turns the party's moves round, after the rival's Your Move and plan 51's Mine. Section 9.)

**The Two Who Stayed.** Two embers, in the shapes of two people who went in together and wouldn't leave each other.
- **Rule: together.** They have a pair move of their own, and they link the two fighters on the stage who have the
  highest bond: a blow on one is felt by the other. Swapping one of the two out breaks the link.
- **Asks:** who stands next to whom?
- **Moves:** Hand in Hand, Back to Back, Step for Step, Yours and Mine, Catch Me, Wait for Me, One More Dance (set piece, their pair move).

---

## 5. Common enemies

Five an act, four or five moves each when built. Each row is the rule nobody else has.

### Act 1, the last climb
| Foe | What it is | Its rule | Moves |
|---|---|---|---|
| **Cinder Picker** | A stair worker with a long-handled pan | Any ember he gets to first, he throws next turn. Catch it before he does | Scoop, Fling, Pan Flat, Hot Handful |
| **Glowmaw** | A lean dark fiend with an ember-orange belly | Each ember eaten lights a rib. At three it does one big move and burns back to none. A hit on the belly makes it cough one up | Snap, Gulp, Rib Light, Flare, Cough |
| **Chain Warden** | An Abbey guard with a length of stair chain and a lock | He chains one fighter to the rail: no swap for them, and he only hits them. A perfect block of Yank opens the lock | Lock On, Yank, Slack and Snap, Rail Slam |
| **Bead Counter** | A kneeling pilgrim with a long string of beads | He moves a bead for every press of the party's that isn't clean. His one blow hits as hard as the count. Clean strings take beads off | Count, Kneel, Tell the Beads, Reckoning Up |
| **Lamp-tail** | A flyer that rides the warm air, with a light on its tail | After two clean blocks its dive can pull up short. The tail light is lit on a true dive, dark on a fake | Dive, Pull Up, Wing Clip, Circle, Lamp Out |

### Act 2, the torn edge
| Foe | What it is | Its rule | Moves |
|---|---|---|---|
| **Anchor Man** | A ruin worker with a ship's anchor on a chain | The pull can't lift him. He can anchor a fighter so it can't lift them either, or haul a lifted one down hard | Drop Anchor, Haul Down, Chain Sweep, Dead Weight |
| **Root Hanger** | A thing of roots under a floating hill | It hangs above the stage. Only arrows, spells and lifted fighters reach it | Root Whip, Drip, Reach Down, Let Fall |
| **Tithe Man** | An Abbey collector with a hand scale | On his turn, whoever is holding the most Focus pays for it: a hit for each point, or he takes the points. Spend before he weighs | Weigh, Pay Up, Short Change, Receipt |
| **The Chain Gang** | Two ruin breakers chained at the ankle | One stagger between two bodies. Fell one and the other drags it, slower and much angrier | Pick and Shovel, Heave, Trip Line, Dead Pull, On My Own |
| **Cold Blades** | A drift of old cold swords rising toward the wound | They guard the foe beside them: any blow on a neighbour that isn't clean, they parry. No body, so the tell is light running down a blade | Turn Aside, Fall In, Point Down, Scatter |

### Act 3, inside the wound
| Foe | What it is | Its rule | Moves |
|---|---|---|---|
| **Snuffer** | A tall thin Abbey figure with a candle snuffer on a pole | He caps a fallen fighter's ember. It can't be carried back while the cap is on. Hit him and he lifts it | Cap, Long Reach, Trim the Wick, Cold Smoke |
| **Cantor** | An Abbey singer with a hand bell | The party's rule turned round: a foe that falls beside him becomes an ember, and he can carry it back. Fell him first, or last and fast | Ring Back, Low Note, Carry, Stand Up Again |
| **Ring Walker** | A pale shape that walks the ring cut in the floor | It is the only foe that reaches the bench. Where it stands on the ring says who it can hit, front or back | Walk Round, Reach Behind, Cross the Ring, Stand Between |
| **Sword Planter** | A novice carrying an armful of cold swords to the rings | Each turn he plants one in the floor. Every planted sword adds a blow to his neighbours' moves. Wide moves knock them over | Plant, Another, Lean On It, Pull One Up |
| **The Quiet** | A pale long-legged wading thing | It makes no sound at all. Its moves have a body tell and nothing to hear, and the music drops away while it acts | Step, Stab, Still, Two Steps, Gone Still |

### Who meets whom
- **Act 1:** Picker and Glowmaw race each other for embers as well as the party. A Chain Warden with a Bead Counter
  is the hard pair: one fighter stuck in place while the count climbs.
- **Act 2:** a Tithe Man beside Cold Blades (you must spend Focus, and only clean presses get through). An Anchor Man
  under a Root Hanger (he keeps your fighters on the floor, where they can't reach it).
- **Act 3:** a Cantor behind a Sword Planter. A Snuffer with a Ring Walker (one stops the rescue, one hits the bench
  you'd rescue with).

---

## 6. Music (plan 09's format; First Light in every one)

| Song | What it is |
|---|---|
| **Duel 3, part 1** (round 1) | His theme from Crossed Blades, slower and in a minor key, piano and one violin. First Light is under it in the low strings, steady, like the bridge |
| **Duel 3, part 2** (rounds 2 and 3) | Starts on the landing of Bring It Down. Full orchestra. His theme and First Light played against each other, two violins. In round 3 his theme loses an instrument every turn |
| **Duel 3, the silence** | One Cut has no music. Wind, chains, a lantern. After a clean cut: First Light on solo piano, eight bars, into scene 6 |
| The giant's hands | Two parts. Part 1 is slow and huge, with the carved song Celestia knows as its tune. Part 2 (from the Fist) is the same tune fast, with the low drums as the fingers |
| The Stranger, fight 2 | Two parts. His area 1 theme without its bells, on strings alone. Part 2 from Every One of Them, and Celestia's own song comes in over it at Sing It Back |
| Three fight songs | One an act: the climb (bright, thin air), the edge (unsteady, in five), inside (very little, mostly piano) |
| Nine elite themes | One each, short, as area 1's four are |

---

## 7. What the engine needs
- **Duel 3:** the ground count, the heavy mark and lock, the trap pose's clean check, the health floor (section 1.8).
- **Act 1:** embers that fall on the stage each round, a press to catch one on a turn, foes that can take one.
- **Act 2:** lifted as a state (close blows can't reach in or out); a target that is always high (Root Hanger, the
  Right hand, the boat when it's up).
- **Act 3:** a fallen fighter as an ember that can be carried back with a press; things that can hold one (the
  Snuffer's cap, the Stranger's lantern); a foe that hits the bench.
- **Objects on the stage as targets:** the Sweeper's pile, planted swords, the Stranger's seven, the thumb.
- A count the screen shows for a foe (beads, noise, what it ate), as one shared piece.

## 8. Balance targets
As areas 1 and 2: every elite and boss threatens at 40% timing and is beaten most times at 80%.
- Duel 3 alone, with ordinary gear at level 15: about 1 win in 6 at 40%, 1 in 2 at 60%, 4 in 5 at 80%. Half of the
  losses at 40% should be by ground and half by health, so both are real.
- Together: about twice as easy, as duel 2 is.
- One Cut's window: half the usual clean window. To be felt in play, not only measured.
- Measured with tools/autorun.html?area=3 and the human-like bot once the foes exist. The bot needs area 3 added to
  its route first.

## 9. Choices I made without asking (change any)
- **The fight always ends on One Cut.** He can't be finished any other way.
- **He takes his ember's blade by force** for round 3, and fights with two swords before the hero does.
- **His ember saves the hero once,** and stops Heaven's Applause.
- **He talks across the locked blades,** and that is where his hints about the top come out. The six lines are drafts.
- **Losing ground is a way to lose.** Plan 52 had it as an idea; here it is a whole rule with the stage moving.
- **Seven moves from duels 1 and 2 are left out,** so the fight is about the new ones.
- **The Stranger's thin sword** (the child's blade he won't use) is my own idea and touches his story.
- **The One Who Fell** is a mirror fight. With Your Move and Mine that makes three foes that use the party's moves.
  If that's one too many, it's the one to swap out.
- **Every name** here is a stand-in.

## 10. Questions for you
1. **The grab.** Is the rival fighting with two swords first the right way to set up the hero's two? Or should two
   swords be the hero's alone?
2. **One Cut.** Is "it always ends on one cut each" what you pictured, or should a strong enough player be able to
   simply beat him down?
3. **The hands.** Fingers on the stage at the party's pixel size, as section 2 describes. Do you want to see three
   looks for that before anything else in act 2, given how the first giant went?
4. **What he says in the locks.** Do you want to write those six lines, or have me draft options in his voice?

## 11. Order to build
1. **Duel 3 (built 2026-12-19, waiting on a verdict)**, since it can be built on the body he already has: the bridge field; the ground rule and locks; moves
   1 to 5; Bring It Down; round 2; his two-sword body and round 3; One Cut; the song. Each filmed and shown.
2. Act 1's five common enemies and three elites, each drawn as three looks first. Looks drawn 2026-12-19
   (docs/look/foes/area3act1/; drawings in tools/stair-*.js, sheets written by tools/mkstair.py) and **picked the same day**:
   Cinder Picker B, Glowmaw A, Chain Warden A, Bead Counter B, Lamp-tail C, Sweeper A, Roped Man B, Glutton A.
   **Built 2026-12-19:** the falling embers, the Cinder Picker and the Glowmaw (js/foes/emberfall*.js, cinderpicker*.js,
   glowmaw*.js; balance in tools/climbbal.js). **Built the same day, waiting on a verdict:** Chain Warden, Bead Counter, Lamp-tail,
   the three elites, the act's song and the elites' themes (js/songs/climb.js). Fights with several of them: js/foes/thestair-moves.js.
3. The rival's sword (plan 52, step 4). **Built 2026-12-19** as a weapon (js/rivalsword.js); dual wielding was tried and shelved. Scene 6
   is built too (js/rival3-rest.js).
4. Act 2: the hands' three looks, then its enemies, then the hands. **All built** (the hands 2026-12-19, the enemies 2026-12-20), waiting on a verdict.
   Act 3's enemies: **all built** 2026-12-20, waiting on a verdict. Its field was drawn the same day (plan 52, step 2).
5. Act 3: its enemies, then the Stranger's second fight and the twist. **Swords approved 2026-12-21** (docs/look/foes/area3act3/9-cold-swords.png).
   **Built 2026-12-21, waiting on a verdict:** the seven swords on the stage (knocked down, cold two turns, lit for the next move, Stand Them Up)
   and moves 1 to 6 (js/foes/coldswords.js, stranger3-moves.js, stranger3-fx.js; balance in tools/strangerbal.js).
   His four tricks (7 to 10) and Her Song, Wrong (11) built the same day. The sword moves remade as set pieces
   ("much better"). The half (12 Every One of Them, 13 The Bearer's Cut) built, verdict pending.
   **The rest built 2026-12-22, waiting on a verdict:** 14, 15, his last stand, the songs, the end and the twist (changelog #stranger-end-2026-12-22).
6. Balance, with whole runs.

Before any of it is drawn: every move here is checked against the 735 moves already in the game, as plan 25's
section 13 did, and anything that turns out to repeat one is changed.
