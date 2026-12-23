# 72 · Three secret bosses for area 4: the Climber, the Juggler, the Tailor (2026-12-23)

The user: "develop a plan to make 3 new, all new, secret bosses. I want them to be fully planned out with their own unique
takes (reference from end game enemies in clair obscur 33 etc) and then show me some choices for the models, but also have
the entire movesets developed. these can be for maybe area 4?"

Area 4 is planned in **plan 71**. Names are stand-ins; you name everyone.

**Status (2026-12-24): all three are built.** Area 4 exists now, so the Climber turns up in its first act and the Juggler in its second,
not in area 3. **The Tailor is finished** (look B): fight, ultimate, workroom, meeting, songs and The Uncut Book
(`tools/playroad.html?event=thread`). The cloaks lined with night sky (js/nightcloaks.js, an outfit for each of the five, put on straight after the first win),
the needle on a small shelf at the Gate, and the notebook you can read when you come back (4.9) are built too.

**Status (2026-12-23):** on "go build more" I took my own picks, B, B and B. **The Juggler is finished**: her fight, new ultimate (approved, "yeah thats
great"), meeting, songs and rewards. She can turn up in area 3's last act until area 4 exists. **The Climber is finished**: fight, ultimate,
meeting, songs and rewards. They can turn up in area 3's first act until area 4 exists. The Tailor isn't started.

| | Where | Their rule in one line | What you'll remember |
|---|---|---|---|
| **The Climber** | Act 1, the dry sea floor | Another person doing runs. They play by **your** rules, with your Focus, your boons and your ultimate ring | They level up in the middle of the fight, and **you** pick which boon they get |
| **The Juggler** | Act 2, the harbour town | Everything they throw stays in the air. **The attack is built in front of you,** one object at a time | One of your party ends up in the pattern |
| **The Tailor** | Act 3, the pier. The hardest boss in the game | They cut pieces out of the game itself (your health bar, your turn, your Swap button) and **sew them on their coat** | They are who cut the hole in the sky. It's the lining |

**Looks:** three for each, drawn, in `docs/look/foes/area4/`. Section 5 says which I'd pick.

**How to read this:** section 1 is what I took from Expedition 33 and what I steered round. Sections 2 to 4 are the three
bosses in full. Section 5 is the looks. Section 6 is what they need built, section 7 the order, section 8 what you decide.

---

## 1. Where the ideas come from

### 1.1 From Expedition 33's endgame
I took the problem each boss sets the player, and nothing of how they look or what they're called.

| Boss there | What makes it work | What I took |
|---|---|---|
| [Simon](https://expedition33.wiki.fextralife.com/Simon) | He cuts people to 1 health and removes the fallen for good. Sometimes he wipes out the whole front team and the reserves have to finish | **The Tailor** takes whole people out of the picture, and the two on the bench have to win them back. Here you can always get them back |
| [Sprong](https://expedition33.wiki.fextralife.com/Sprong) | It hits more times as its health drops, and one shot always hangs | **The Juggler's** attack grows by one object at a time, and you watch it grow |
| Chromatic Lampmaster ([guide](https://www.thegamer.com/clair-obscur-expedition-33-simon-how-to-beat/) for the area's bosses) | You're shown an order and have to remember it | The Juggler's row of objects. It stays on screen, because remembering isn't the fun part |
| [Osquio](https://expedition33.wiki.fextralife.com/Osquio) | In a seven-hit combo, the third and the last hits stall | One object in every throw hangs. **Which one is different every time** |
| [Duollistes](https://expedition33.wiki.fextralife.com/Duollistes) | In its second half it acts after each of your turns, so extra turns stop being free | **The Climber** without their pack is that quick |
| [Serpenphare](https://expedition33.wiki.fextralife.com/Serpenphare) | It eats everyone's action points and can be overfed | Turned round: the Climber has their own Focus, and you can see it and starve it |
| [Clea](https://expedition33.wiki.fextralife.com/Clea) | She heals unless you parry everything | Only a clean block gets something back from the Tailor |

**Their own lessons on difficulty,** as [reported here](https://mobilesyrup.com/2025/11/27/clair-obscur-expedition-33-devs-combat-hard-juicy/),
which every table below follows:
- The harder a hit is to read, the less it hurts.
- Long combos hurt more in total and less per hit.
- An ordinary player should be able to block at least one hit in every combo.

### 1.2 Checked against our own bosses

| This has | Closest to | Why it isn't the same |
|---|---|---|
| The Climber plays by your rules | Nobody, who copies the move you just did | The Climber never copies a move. They have a Focus bar, a pouch and boons that you can read and plan around |
| Boons that you choose for them | The Magistrate's law, which the party writes once | A law lasts a round. These stay for good, over every run |
| Juggling | The Collector's fork (once, as an ultimate) and Nobody (his combos) | They juggle **people**, to hit them. Here objects are in the air all the time, during your turns too, and they are the attack |
| Things being taken | The Collector takes moves and statuses | The Tailor takes parts of the game itself, and wears them where you can see |
| Playing with the interface | Nobody's jokes with the health bar | Nobody shoves it about for fun. The Tailor cuts it, it stays cut, and you win it back with a block |
| A cut that splits the screen | Sable's seam | Hers moves across a dark stage. In the Tailor's, the picture slides apart and the party pushes it back together |
| Blades that close from both sides | The Collector's hooks ("Shears" is his move name, so it isn't used here) | His are two hooked swords. This is one pair of shears taller than the party |

**Left alone on purpose:** ropes and swinging (the Roped Man and the Diver), named elements with their own boss
(lightning, ink, water, drums, moon), rhythm volleys (only the Duskwing's), false move names (the Rival's), and water that
comes in and out (the Shell Beast's).

### 1.3 Rules all three keep
- **People, about the party's size,** in the style you liked: slim, long coats and hair, one bright colour each. No mouths.
- **They move.** Flips, vaults, runs. Every hit is reached by a body, a blade, or an object that leaves a hand.
- **One big shape for each hit,** open and quick, small enough to see the fighter through it.
- **Strikes have weight:** aim, pull back, shake, snap in within a tenth of a second, stick, bounce off.
- **Several rhythms for every move.** The tables list three, called A, B and C. The same one never comes twice running. The
  last wind-up before each hit is always the same length, so the hit can be read however long the wait was.
- **Targets are drawn at random** and can repeat (`wild: true`), with one sweep through everybody per boss at most. Hits on
  different fighters are at least 0.45 s apart.
- **No rings and no countdown marks.** Marks show who, never when.
- **The camera** moves in while they get ready and is wide again half a second before the first hit.
- **Losing doesn't end the run.** Walking away is free and it's a joke. After the first fight, won or lost, each gets
  their own icon and a sure stop on the map.
- **Damage words:** *light* is about 8% of a fighter's health, *medium* 15%, *heavy* 25%, *huge* 40%. A block that's in time
  takes half. A clean one takes nothing.

---

## 2. The Climber (act 1)

Somebody else has been doing this the whole time. They have an ember too. They climb, they fall, it carries them home,
and in the morning they set out again. They've done it more often than you and they're cheerful about it.

**Why they fight you.** Climbers have a rule: when two of them meet on the way up, they fight once. **The winner picks one
of the loser's boons.** Nobody gets hurt that wasn't going to fall down anyway.

### 2.1 Life
- **At the start:** they're sitting on their pack eating. They stand up, the pack comes up with them, and it goes on for a
  while. Pots, a rolled blanket, a lantern, a shell plate, a kite tail. All of it rattles. Then it goes quiet.
- **Standing:** they shift the weight from one shoulder to the other. Every so often something falls off and they catch it
  with a foot. They read their own list of boons and nod.
- **When you aim at them:** they turn side-on, pack toward you, and look over it.
- **Hurt:** the pack swings round and pulls them a step with it.
- **Falls:** they sit down, look at the sky, and say "ah, well." Their ember comes out, picks them up by the straps, and
  carries them off, exactly the way yours carries Ash. From outside, it looks ridiculous.
- **One moment of character:** they thank people. If you block something clean, they say so and mean it.

### 2.2 The rule: they play like you do
A panel for the Climber sits on their side of the screen, laid out **the same as the party's.** Everything on it is real.

| On their panel | How it works | What you can do about it |
|---|---|---|
| **Focus,** up to 8 | Every skill costs what the tables say. They earn 1 for each hit that isn't blocked clean, and 1 for Walk-In, as your own basic attack does | **Read it.** At 1 Focus there is no big attack coming. Clean blocks starve them |
| **Two blocks** | They swing round and take your attack on the pack: half damage. They get two each time their turn comes round | **Send the small attacks first.** The third lands in full. An attack with every press perfect goes round the pack |
| **Boons,** hung on the pack as charms | They start with one, and one more for every time you've beaten them | Hover any of them. Later, knock them off |
| **A pouch** with three items | A potion, a bottle bomb, a feather that gets them up once | They have to put their arm in to the shoulder and look for it. That's a whole turn, and you see it coming. A heavy hit before it's out makes them drop it |
| **An ultimate ring** | It fills the way yours does | When it glows, it's coming next turn |

**Wet sand** (the act's rule) works on them too. The pack weighs as much as they do. Every time they land with it on they sink a
step. At three they are stuck to the knees: no blocks, and they lose their next turn.

### 2.3 They level up, and you choose
At 66% and again at 33%, a small bright chime. The Climber stops the fight with one hand up, sits down on the pack, and
**three cards come up. They're the Climber's cards, and you pick.**

They read them out hopefully. They'll take whichever you give them. It's the least bad of three, and which is least bad
depends on who you brought.

| Charm | What it does | What changes on their body |
|---|---|---|
| **Hot Soles** | Every running move leaves you burning | Scorched footprints, smoke off the boots |
| **Long Straps** | Strap hits the fighter next to the target as well | The straps trail on the ground |
| **Early Start** | They go first, and again straight after | A little alarm clock on the pack goes off |
| **Thick Socks** | Three blocks a turn, where it was two | Red socks, pulled up |
| **Loose Coins** | A block that isn't clean costs you 1 Focus | Something jingles on each hit |
| **Big Breakfast** | Their rest heals twice as much | The pan is much larger |
| **Extra Bounce** | Carry Me gets a fourth drop | The ember gets fatter |
| **Stubborn** | The first time they'd fall, they don't | A bandage across the nose |
| **Night Light** | The first hit of every move can be blocked but not dodged | The lantern on the pack is lit |
| **Bad Influence** | When you use an item, they use one too | They watch your pouch |
| **Heavy Reading** | Pack hits push your next turn back | A very big book, strapped to the side |
| **Room to Grow** | Nothing at all, this time. They get two next time | A small plant in a pot |

*Room to Grow is the good pick and the bad pick.* It makes this fight easier and the next one worse. The plant is bigger
each time.

### 2.4 The moves, with the pack on (100% to 33%)

| # | Move | Focus | How it moves | What you see | Lands at (three rhythms), and the tell | If not blocked |
|---|---|---|---|---|---|---|
| 1 | **Walk-In** (physical) | 0, earns | Three easy bounds with a hand up and the pick on a shoulder, then a stop out of reach, low and drawn back. A long low lunge across the shins. The pack's weight takes them right round, and a second lunge comes in at the chest | One flat green cut low, one high. The pots on the pack swing out sideways in the turn | **A** 0.90, 1.45 · **B** 0.90, 2.05 (they skid out of the turn and hold it, low) · **C** 0.90, 1.45, 2.20 (round again, in the air). Tell: the pots lift before each cut | Light, light (light) |
| 2 | **Strap** (physical) | 2 | Slips one arm out, takes the pack by a single strap, and swings it over their head like a hammer. Their feet come off the ground at the top. It lands, and they land after it | A thick, blunt arc with everything rattling in it. A dent in the sand. Two or three small things bounce out and they pick them up on the way back | One hit. **A** 1.50, one turn overhead · **B** 2.10, two turns · **C** 1.80, one turn, and the strap slips and catches. Tell: the rattling stops at the top | Heavy. You sink a step. They sink one too |
| 3 | **Shoulder Check** (physical) | 1 | Three running steps, turns their back on you at the last moment, and hits pack-first. They end up sitting against you and get up politely | Sand thrown up at each step. A flat, wide thud with a ring of dust, low down | **A** 1.10 · **B** 1.55, a stumble on step two · **C** 0.85, no run-up at all. Tell: the turn | Medium. Your next turn moves back |
| 4 | **Leapfrog** (physical) | 2 | Throws the pack straight up. Runs under it, plants a hand on the first fighter's head and vaults, kicks off the second, catches the pack in the air, and comes down with it on the third | A small round mark for the hand, a sharp one for the kick, a wide flat one for the pack. The pack is in the picture the whole time, turning | **A** 0.95, 1.50, 2.30 · **B** 0.95, 1.80, 2.30 · **C** 0.95, 1.50, 2.75 (hangs on to the pack at the top). Any fighter, any order, repeats allowed. Tell: the pack's shadow is under whoever gets it | Light, light, heavy |
| 5 | **Carry Me** (magic) | 3 | They let themselves fall over backwards. The ember catches them a hand's width off the ground, lifts them high, and drops them on you boots first. It catches them again on the bounce | The ember is one bright spring-green shape like a hand under the pack. A straight green streak down for each drop. The sand jumps | **A** 1.40, 2.20, 3.00 · **B** 1.40, 2.55, 3.05 · **C** 1.40, 1.95, 3.10. One fighter, or different ones. Tell: the ember lets go, and there's a small gap before they fall | Medium each. They sink a step on the last one, if it lands on sand |
| 6 | **Bottle Bomb** (magic, an item) | 1 item | Arm in the pack to the shoulder (this takes the turn before). Out it comes, shaken. Bounces it off one knee and heads it at you | A lazy, wobbling flight with a lit fuse. One round green burst with holes in it | One hit. **A** 1.30 · **B** 1.75, an extra bounce on the head. Tell: they cover their ears | Medium, and Burn |
| 7 | **Drink Up** (an item) | 1 item | The potion. They finish it, wipe their chin, and offer you the empty | Small green plus signs | No hit. Heals 12% | |
| 8 | **Tea Break** (their Focus) | 0, earns 3 | Sits on the pack and pours something out of a flask. **Takes half as much damage again** while they're sitting | Steam. Nothing else | No hit. Used when they have no Focus. This is your opening | |

**How it all plays:** they spend like a careful player. At 5 or more they use Carry Me and Strap. At 2 or 3, Leapfrog. At 0, Walk-In, or
Tea Break if somebody is close to an ultimate. They go for whoever has sunk deepest, because that's what you'd do.

### 2.5 The pack comes off (33%)
After the second card, they look at the pack, look at you, and undo one buckle.

**The set piece.** The pack drops. It doesn't look that heavy until it lands: the ground cracks from side to side of the stage, the
wrecked boats jump, everyone bounces a hand's height into the air, and the lanterns on the posts swing. The Climber stands
up straight for the first time. They're taller than you thought. They hop on the spot twice, testing it. **They've been
carrying that the whole time.**

- **They act after each of your turns.** One quick thing for each thing you do. An extra turn for you is an extra turn for them.
- **They have no blocks.** The pack was the block.
- **The pack stands on the stage as a second target.** Every heavy hit on it knocks a charm off. The charm's effect stops at
  once. Hit it enough and it falls over, and they lose a turn putting it back up. They can't stand to leave it like that.
- They don't sink any more.

| # | Move | Focus | How it moves | What you see | Lands at, and the tell | If not blocked |
|---|---|---|---|---|---|---|
| 9 | **Light Feet** (physical) | 0 | One hit after one of your turns, always at whoever just moved. They run in, hit, and are on their way back. Four versions: a flat kick, a cut on the way past, a spinning heel, a slide through the legs with a cut going out | A short green line, a different angle each time. Three footprints that light and go out | One hit each. The run takes 0.60, 0.80 or 1.05. Tell: the last step is always longer | Light |
| 10 | **Round the Houses** (physical) | 3 | They run a full lap around the party, close, leaning into it like a runner on a bend, and hit as they pass. On the last one they brake hard, wait, and go again | The lap leaves one long green ring of footprints on the ground. Each cut is a short bright slash off the edge of it | Five. **A** 0.90, 1.40, 1.90, 2.40, **3.30** · **B** 0.90, 1.40, **2.20**, 2.70, 3.20 · **C** 0.90, **1.70**, 2.20, 2.70, 3.60. The bold ones are after a brake. Any fighter. Tell for the brake: sand sprays forward | Light each, medium for the last |
| 11 | **Over and Under** (physical) | 2 | Runs at the pack, up the side of it, and off the top in a somersault. Heel first. The push sends the pack sliding into somebody else | A tall green hoop from the somersault, open in the middle. The pack ploughs a line in the sand | **A** 1.20 (heel), 1.75 (pack) · **B** 1.20 (pack), 1.90 (heel) · **C** 1.55, 2.05. Tell: which way the pack leans | Heavy, medium |
| 12 | **Back in a Minute** | 0 | If the pack has fallen over: they stop, go and stand it up, and hang the charms back on that you haven't stepped on | | No hit. Your best opening in this half | |

### 2.6 The ultimate: The Short Way Up
*When the ring is full, once before the pack comes off and once after.* "Want to see my best run?"

They tighten both straps and start to run. **They run the whole game at you in nine seconds.** The stage slides past underneath them, one
long road with no cut in it: the first cliff road, the steppe, the storm ridge, the broken stair, the hanging hills, the sea floor. At each
one they do what they did there.

| Time | Where they are | What they do | The hit |
|---|---|---|---|
| 2.0 | The cliff road | Kicks a loose rock at you without slowing down | Light |
| 3.1 | The steppe, grass to the waist | Slides under the grass. You see the grass part. A cut at the shins | Light |
| 4.3 | The ridge, in the rain | Jumps, gets blown sideways, comes down on somebody else | Medium |
| 5.6 | The stair, over the clouds | Runs up the chain rail and drops off the end of it, boots first | Medium |
| 7.2 | The hanging hills | Everything lifts. They hang in the air upside down for a second, wave, then the weight comes back | Medium |
| 8.9 | The sea floor, here | Flat out, sword behind them. The last stretch is silent. One cut, all the way through | Huge |

- Any fighter for each, the last one always on whoever has blocked the most cleanly.
- **All six clean:** they trip over their own feet on the way out, and the party gets the answer on their back. "That one was *going* so well."
- Without the pack it's the same road, half a second quicker at every stop.
- *Uses the six fields already in the game, drawn as strips. It never leaves the fight.*

### 2.7 How they're met: ROOM FOR TWO
A tent on the side of a wrecked boat. A number is painted on the hull in big careful strokes, with a lot of older numbers
crossed out under it. Something is cooking.
- They ask how many runs this is for you. **Ash gives the real number out of your save.** They have an opinion about it.
- **Climbers' rule:** the fight.
- **Share the soup:** no fight. Everyone heals a little, and they tell you one true thing about what's ahead on this map.
- **Walk on:** they pack up the entire camp in about four seconds and are ahead of you at the next stop, already
  cooking. They wave. (The fight can still be had there.)

### 2.8 How hard
- Built for level 23.
- With one charm: 60% timing wins about one in four, 80% about six in ten, 95% nearly always.
- **Each win makes the next one harder,** about as much as one level. Ten charms at most.

### 2.9 What they give
- **You won, so you pick one of their boons.** Three nobody else has:
  - **Climbers' Rule:** beat an elite or a boss and you may swap one of your boons for one of three.
  - **Packed Lunch:** each fighter starts every fight with 2 more Focus. (Everyone starts with 2 now.)
  - **Travel Light:** a fighter with no charm equipped takes their turns 10% sooner.
- **The Spare Strap** (first win): one fighter of your choice can wear **two charms.** It's the only way to do it.
- **You also pick the charm they'll have next time,** from three. It stays for good.
- **Lost?** They pick one of *your* boons and have it next time. You keep yours. They ask first, which is worse.
- After that, a Heartstone for each win.

### 2.10 Keeping score
The number on the hull. Theirs starts at 412 and goes up by one for each of your runs, because they've been out too.
The plant remembers.

### 2.11 Music
**"One More Time."** A walking tune for clarinet and plucked strings that never quite sits still, with First Light whistled over
the top. When the pack drops the whole orchestra comes in at twice the speed, with the same tune.

### 2.12 Voice (you pick)
- **1 (my pick): a friendly old hand with advice you didn't ask for.** "Twelve? I got lost on my twelve. Went the wrong way for a day and a half."
- **2: half asleep and impossible to bother.** "Hang on. I've got soup on."

---

## 3. The Juggler (act 2)

*The user calls the Juggler "she" (2026-12-23), so the game does too. Below, "they" is from before that.*

There's a stage in the harbour square, and four rows of chairs in front of it. The Juggler was booked for the arrivals.
Nobody arrived. They've done the show every night to the empty chairs, and it has got extremely good.

### 3.1 Life
- **At the start:** they're in the middle of it already, with three objects up. They see you and one ball nearly drops. They
  catch it on the back of the neck and act as if that was planned.
- **Standing:** *the pattern never stops,* during your turns, during menus, when they talk. High, low, under a leg, behind the
  back. If the fight goes quiet, they show off.
- **When you aim at them:** they watch you between the falling objects without looking at their hands.
- **Hurt:** everything wobbles. They run about under it and save it, one at a time. After a heavy hit, one gets away.
- **Falls:** they miss one. They stare at it on the ground. Everything else comes down around them, and they put their
  hands over their head and sit there. Then somebody in the seats claps.
- **One moment of character:** they bow to the empty chairs before the ultimate, and mean it.

**The chairs fill up.** Every clean block and every perfect attack in the fight brings somebody out to sit down: the porter, two
cooks, the laundress, a cat. It costs you nothing. By the end you're both playing to a full house, and the more people came, the
more coins are thrown. They notice it happening.

### 3.2 The rule: what goes up comes down
- **Everything the Juggler throws up stays up.** They start with three objects. Every turn they add another: they flip open
  the trunk with a heel and kick something out of it into the air.
- **The objects in the air are the next attack.** They come down in the order of the row under the Juggler's name, which is the order you
  can see in the air.
- **Each kind of object falls its own way.** Learn eight objects and you can read any attack they'll ever do.
- **Block one clean and that fighter catches it.** It's in their hand, and one fewer is in the air. On their next turn it goes back
  with whatever they do, for extra damage and extra stagger.
- **Block it in time** and it bounces off. The Juggler hooks it back up with a foot.
- **Miss** and it hits you, and goes back up off your head.

| In the air | What it means |
|---|---|
| **5 or more** | They're in the flow. They take half damage and skip about |
| **3 or 4** | Normal |
| **1 or 2** | They're nervous. They take a quarter more, and spend a turn getting things back up |
| **None** | **The drop.** They're Broken for a round. This is how you win |

So there are two ways to play it: empty the air a piece at a time, or hit hard enough to shake things loose.

### 3.3 The objects
How long each takes from the hand to you, and what it does. **This never changes, except for the umbrella.**

| Object | How it comes | Time | If not blocked | Caught, it does this |
|---|---|---|---|---|
| **Ball** | An honest round arc | 0.90 | Light | Nothing special. It's a ball |
| **Knife** | Flat, straight, no spin. One glint before it leaves | 0.45 | Medium | Extra critical chance on the throw |
| **Torch** | End over end, one full turn for each half second. The flame points at you when it lands | 1.10 | Light, and Burn | Burns them |
| **Plate** | Sails out past you, curves, and comes back **from behind.** The fighter turns to look | 1.50 | Light, and Vulnerable | Breaks. Double stagger |
| **Feather** | A white one as long as an arm. It rocks from side to side and takes its time. Everything else lands first | 2.40 | Takes 2 Focus | Gives 2 Focus |
| **Cannonball** | Goes up out of the picture. You hear it before you see it. The whistle drops as it comes | 1.90 | Heavy | Very heavy. The fighter needs two hands |
| **Chair** | Falls over itself. A leg catches you, then the seat does | 1.00, 1.35 | Light, light | The fighter sits on it and heals a little |
| **Umbrella** | Goes up, opens, and **stops.** It hangs there. It snaps shut and drops | 1.30 to 2.20 | Medium | A shield for the next hit |

- **They're thrown in one order and land in another.** A feather thrown first lands last. That's the whole trick, and
  you can see every part of it.
- **Two objects never land less than 0.45 s apart** on different fighters, or 0.35 on the same one.
- **They watch what you're bad at.** From the second half on, the trunk brings up more of whatever you've missed the most. It isn't mean.
  They think you enjoy it.

### 3.4 The moves
The objects decide the timing. **The move decides how they leave,** and most of them have a body in them too.

| # | Move | How it moves | What you see | How the objects go | Extra hits |
|---|---|---|---|---|---|
| 1 | **Opening Number** (physical) | Stands on one leg, wrists loose. A flick for each | A thin coral line off the hand for each one, curved the way that object flies | The next 3 in the row, one at a time. **A** even · **B** two quick and one late · **C** one, then a wait, then two | None |
| 2 | **Off the Top** (physical) | Kicks up into a handstand and does it with their feet. A heel, a toe, a sole. On the last one they hold it still on one foot and look at you upside down | Round scuffs in the air where each foot connects | 3 or 4. **The last is always held.** 0.5, 0.9 or 1.4 s | None |
| 3 | **Catch This** (cunning) | Throws two objects high over the party, runs, cartwheels past the end of the row, and **catches them on the other side.** The party spins round. They come from behind this time | A coral trail through the cartwheel. The camera swings to the other side | 2 or 3, from behind you. Back they go over the top, and the Juggler with them | None |
| 4 | **Knife Act** (physical) | Pushes a wooden board up behind one fighter with a foot and bows to them. Three knives | Each knife stands in the board and hums. The fighter's outline is left in it | Three knives at one fighter. **The first two go either side of them,** always. The third doesn't. **A** 1.00, 1.40, 1.80 · **B** 1.00, 1.40, 2.50 · **C** 1.00, 1.90, 2.30. Only the last can hurt | The third is medium |
| 5 | **One Wheel** (physical) | Up onto a tall single wheel, arms out, everything still in the air above them. Rides a figure eight through the party. *This is their one move that goes through everybody* | A thin wheel track in a figure eight. Sparks where it turns | None fall. They ride with the pattern going | The wheel, 3 hits, nearest first: **A** 1.10, 1.70, 2.40 · **B** 1.10, 2.00, 2.60. Medium, light, light |
| 6 | **Ladder** (physical) | Stands a ladder on its end with nothing holding it and runs up it. It starts to lean your way. At the last moment they jump off the top | The ladder's long fall. Then a small bright kick from above it | They let one go from the top on the way | The ladder: heavy at 1.80, 2.10 or 2.50. The heel: light, 0.55 after it. Tell: a creak, then it goes |
| 7 | **Ta-da** | A big finish with nothing after it. Arms out. They wait for clapping | One coral burst of paper | None. Used after a move where nobody was hit, or when the chairs have just filled | None. They take half as much again. Your opening |
| 8 | **Volunteer** (cunning, from 60%) | See below | | | |

**Five more, added 2026-12-23** ("keep building more fun moves"). Each has three rhythms, and the last wind-up before a hit is always the same length.

| # | Move | How it moves | What you do | Timing |
|---|---|---|---|---|
| 9 | **Nobody in Here** | She hops into the trunk and shuts the lid. It grows two bare feet and tiptoes up to one of you, stopping dead in between, with her hands out of the top still juggling. The lid lifts and two eyes look out. Then she bursts out feet first, flips up, throws the next object at somebody else from the air, lands on the lid and rides the trunk home | Block the kick, then the throw | The kick at 3.15 (one look), 3.90 (two looks) or 4.25 (a look, then a few steps away and back). It always rattles for the last 0.24 s |
| 10 | **Keep It Going** | Keeps a ball up on her knee, then kicks it at one of you. **Every block sends it back,** and she sends it back harder: side of the foot, head, spinning kick, foot, and last an overhead kick | Send all five back and the last one gets past her: a big hit, 12 stagger, and the ball is out of the air. Let one through and it's over | First at 1.80, then gaps of 1.30, 1.05, 0.85, 1.70 · 1.20, 0.85, 1.45, 1.55 · 1.00, 1.50, 0.80, 1.60. Light hits up to the last |
| 11 | **Hold This** | Runs up, puts a plate spinning on a stick in your hand, steps back to admire it, then sweeps your feet and kicks high | **Block both and the plate is yours** to throw back. Get hit and it breaks on your head (Vulnerable) | 2.05 and 2.55 · 2.05 and 3.10 · 2.55 and 3.05 |
| 12 | **Mind Your Heads** | Crosses the party on the tops of your heads, in any order, some of you twice, then somersaults home | How high she goes is how long she takes | 4 hops, 5 after the half. First at 1.30, then 0.50 (low), about 0.70 (middle) or 1.05 (high, with a somersault) |
| 13 | **High Bounce** (from 60%, and always her first move on the rope) | One, two or three bounces on the rope, each higher. Then she takes it right down to the floor, holds it there shaking, and goes up out of the picture. She comes down curled up on one of you | The rope going down to the floor is the one that counts. Heavy | Always 1.80 from when the rope starts down, and 1.30 from when she lets go |

- With only two objects up, she sometimes comes at you herself (9, 11 or 12) instead of getting more out of the trunk
- A move you haven't seen yet in this fight comes up more often than one you have

**Volunteer.** They point into the party, delighted, and pull somebody up on stage by the wrist. They look at them. They look at the
pattern. **They throw them into it.**
- That fighter is in the air with everything else for one round, going round and round. Their icon is in the row with the objects.
- **They still get their turn.** Attacks from up there can't be blocked and hit harder. Tess loves it. Sophie doesn't.
- They come down as the last object. **Clean:** they land on their feet and take another object down with them. **In time:** on
  one knee. **Missed:** they land on somebody, and both are hit.
- Once a round at most, never the last fighter standing, and never the same one twice running.

### 3.5 The half (60%): the second half
The street lamps along the square go out, one row at a time. One light is left, on the stage. The Juggler puts a finger up:
wait. They kick the trunk over.

**Everything in the square goes up.** They run along the laid tables, heel to toe, flipping it all off: plates, chairs, candlesticks, a
whole fish. It goes up past the light and out of sight. They run up a bell rope and step onto a line strung between two
roofs. The things start coming down and they start keeping them up. For four seconds it's only that, and it's beautiful. Then
they look down at you and stop being polite.

- From here they add **two** objects a turn, up to seven.
- They stay on the line. Close fighters jump up to reach them. Tess and Sophie don't have to.
- Volunteer and the umbrella join in.

**Under 25%, the lights go out.** All of it. The Juggler takes every torch out of the trunk. **You can't see them any more, only what
they're throwing:** eight small fires going round in the dark, and now and then a hand. Objects that aren't torches are a dark shape crossing the
light. Every time stays exactly as it was. By now you know them.

### 3.6 The ultimate: Everything at Once
*At 40%, and once more under 15%.* **Rebuilt 2026-12-23.** The user: "now give her that ultimate move she deserves". The first one had her
sway on the spot while things dropped. This one is a whole circus act, about 21 seconds with three fighters and 18 with Ash alone.

1. **The bow.** The stage goes dark and strings of lamps light up one by one into a tent. One spotlight on her. The chairs fill. She throws
   everything she has straight up and looks at her empty hands.
2. **The stairs.** Her things come back down, and she jumps up through them, kicking each one at somebody and flipping over to the next. Six
   different kicks, each higher than the last. Every object still takes its own time to reach you, and a clean block still catches it.
3. **The ring.** She lands behind the party, runs back through them and throws each one up over her head. The whole party goes round and round
   up there with what's left of her things, and three more out of the trunk.
4. **Down you come.** She throws the fighters back down one at a time. Whoever is nearest the top is next. Block as you land. A clean landing
   takes one of her things.
5. **The swing.** She stamps on the trunk. It flies up out of sight, and whatever is still in it goes up with her. She hangs from a trapeze by her
   knees and lets go of everything at a different moment, so that it all arrives together. She lands on the trunk in the middle of you: one press
   for the whole party. The lamps come down like rain.
6. **Your turn.** She takes a bow, and everyone holding something throws it at her at the same time, in slow motion. If three or more hit her,
   thrown by everyone still standing (up to three of you), everything she has in the air comes down.

- **Three rhythms** for the kicks and three for the throws, dealt out each time.
- There are always at least four things for the last part, even if the party has caught everything before it.
- The trunk still comes last, as it always did.

### 3.7 How they're met: TONIGHT ONLY
The square at night. A stage, a trunk, four rows of chairs. Somebody is halfway through the show with nobody there.
- **Sit down and watch.** It really is good. If all three of the party sit through it, they come over, and don't know what to do
  with their hands when there's nothing in them. They ask if you'd like to be in it. That's the fight.
- **Ask for a lesson:** no fight. A small keeping-up game, one press at a time. Your best count is worth coins.
- **Walk past:** they start again from the beginning, louder.

**As built (2026-12-23):** `js/square.js` (choices and rewards), `js/scene-square.js` (the scene), `js/fields-square.js` (the place). The lesson pays
1 gold for each one caught, up to 40, and ends when three have hit the ground. She talks differently if you've been before: she remembers a win, a loss,
a lesson or being walked past.

### 3.8 How hard
- Built for level 25.
- 60% timing wins rarely, 80% about half the time, 95% nearly always.
- The attacks alone shouldn't beat a party that keeps the air under five. Letting it get to seven should.
- **In area 3 for now:** 6 in 10 runs have her somewhere in the last act, past its start. She has 68% of her health and 74% of her strength there. When area 4
  is built, she moves to its second act at full strength.

### 3.9 What they give
- **Three boons nobody else has:**
  - **Good Catch:** the first clean block each round gives that fighter 1 Focus and their next attack 15% more.
  - **Keep It Up:** each different skill used in a row makes the next one 5% stronger, up to 30%. Repeat one and it drops.
  - **Hands Full:** using an item doesn't use up the turn, once a fight for each fighter.
- **The Long Throw,** a legendary bow for **Tess.** Every attack leaves one extra arrow in the air. It stays up, up to five of them, and they
  all come down together on her next skill.
- **The Red Ball,** a keepsake. At any camp, throw it round the fire. One press each, a little faster every time. Your party's
  best count is painted on it, and past 50 it gives a boon.
- After that, a Heartstone.

**As built (2026-12-23),** in `js/juggler-gifts.js` and `js/redball.js`. You pick one of the three boons each time you beat her.
- **Good Catch:** each clean block or dodge makes that fighter's next attack 15% stronger, up to three of them. No Focus, since other boons already give that.
- **Keep It Up:** 5% for each different skill in a row, up to 40%.
- **Hands Full:** as planned.
- **The Long Throw:** an attack with every press clean leaves an arrow up, not every attack.
- **The Red Ball:** as planned. The boon at 50 comes once a run.

### 3.10 Keeping score
The bill on the wall by the stage lists every night's show. Next to each of yours, somebody has written how many came.

### 3.11 Music
**"Tonight Only."** A bright waltz for violin and piano, with a beat that keeps landing slightly late. At the half it's only a
music box and the bell of a triangle. When the lights go out, the full orchestra. First Light is the tune the audience hums at the end.
*Built as three songs in `js/songs/boss-juggler.js`.*

### 3.12 Voice (you pick)
- **1 (my pick): huge on the stage and shy off it.** "Are you sitting there? On purpose?"
- **2: bossy, and running the whole theatre alone.** "You're late, you're in my light, and you're on."

---

## 4. The Tailor (act 3)

*The hardest boss in the game, above Nobody.*

They are polite and exact, and they make clothes. Somewhere along the way they ran out of cloth and started using other things.
Their coat is made from pieces of places: a strip of sea, a square of somebody's summer afternoon, the inside of a storm.
**The lining is a piece of night sky the same shape as the hole.**

Ash asks if they're the one who cut it.
> "I am. It was all one piece. You can't make anything out of one piece."

**What they want:** a thread the colour of first light, for the collar. They've looked everywhere. Then you walk in with your sister.

### 4.1 Life
- **At the start:** they don't look up. They're finishing a seam. They bite the thread off (you see the head move), hang the
  coat on their shoulders, and take the shears off the wall. The shears are taller than Ash and they lift them with one hand.
- **Standing:** very straight. A tape measure moves by itself in their fingers. They look at people's clothes, never at faces. Now
  and then they reach out and fix something small on whoever is nearest, and go back.
- **When you aim at them:** they open the shears a little and look at you through the gap.
- **Hurt:** they look at the coat first.
- **Falls:** the shears close and won't open again. They sit down cross-legged on the floor, thread a needle, and start on the
  damage. They don't seem upset.
- **One moment of character:** every number they take, they write down. They say them out loud. They're always right.

### 4.2 The rule: snip, sew, wear

**1. Cuts stay open.** Any hit you don't block clean leaves a cut on that fighter: a thin bright line, up to three. A cut does nothing.
A heal closes one.

**2. Snip.** If a fighter has a cut, the Tailor can close the shears on it and **something comes away.** Which thing depends on how far the fight has got. The
piece really is cut out of the screen. You see the hole.

**3. They sew it on.** It goes on the coat, where you can see it, and **they use it.**

**4. You get it back with a clean block on a closing blow.** Those are the ones where the shears shut on you, and they are
marked in the tables with ✂. The blades jam on your weapon, the last piece comes off the coat, and it's yours again.

| From | What they cut | What you lose | What they get by wearing it |
|---|---|---|---|
| The start | **The end of your health bar** | A quarter of that fighter's highest health, until you win it back | A shield of the same size |
| 75% | **Your next turn,** straight out of the turn bar | You don't get it | They do |
| 50% | **One button from your menu.** Skills, Swap, Item or Focus. There's a hole where it was | You can't press it | **They can.** With Swap, they change your team. With Item, they drink your potion. With Focus, they gather yours |
| 25% | **A person** | A hole in the shape of that fighter, with stars in it. Somebody comes in from the bench | A small patch in that person's colours. While it's on, the Tailor blocks the way that fighter blocks |

- **No more than five pieces at once.** A sixth and the oldest falls off by itself.
- **They never cut Attack,** and never two buttons from the same fighter, so nobody's turn is ever empty.
- **People:** each one cut out is one clean ✂ block away. If all three on the stage go, the two on the bench have to hold.
  **That's the fight's worst moment and its best.** If nobody's left, it's lost.
- **Celestia matters here** more than anywhere: heal the cuts and there's nothing to snip.
- **Heave** (the act's rule) works for you: when the pier tilts, the coat swings open, and a hit then does half as much again.

**Your sister:** she's what they came for. If she steps in, the next ✂ is for her. If it lands, she's out for the rest of the fight, and the
Tailor's collar turns gold and every move burns. If she blocks it clean, she takes *all* the pieces back at once. She'll offer. It's up to you.

### 4.3 The moves
They fight with the shears three ways: **shut,** like a long spear; **open,** like a trap; and **apart,** as two swords. The
way they're held is the first thing to read. Every cut is a thin white line with one red thread behind it.

**From the start:**

| # | Move | How it moves | What you see | Lands at (three rhythms), and the tell | If not blocked |
|---|---|---|---|---|---|
| 1 | **Measure** | Walks up. Runs the tape round your chest, spins you once by it, lets go, and turns away to write it down | The tape flies out and goes tight. A number floats up. It's your real defence | No hit. **The next hit on that fighter leaves two cuts.** While they're writing, their back is to you and they take half as much again | |
| 2 | **Running Stitch** (physical) | Shears shut, held low. They run in and out of the party like a needle: over one, under the next, back through. Each pass is a stab, and the body goes all the way past | One red thread through the air behind them, joining everybody they touched. On the last beat they pull it tight | Four stabs, then the pull. **A** 0.90, 1.40, 1.90, 2.40, pull 3.20 · **B** 0.90, 1.40, **2.20**, 2.70, pull 3.20 · **C** 0.90, **1.70**, 2.20, 2.70, pull 3.90. Any fighter, repeats allowed. The pull is on whoever was last. Tell: over is a jump, under is a slide | Light each. The pull is medium |
| 3 | **Cut to Fit** ✂ (physical) | Shears wide open. They walk at you, not fast. One blade goes past you on each side. They close | Two long white lines with you in between. When it shuts, one bright cross that's gone at once | One hit. **A** 1.60, straight shut · **B** 2.20, half shut, a stop, then shut · **C** 2.60, half shut, open again, shut. Tell: the last pull always starts with the hands sliding down the handles | Medium, and **snip** |
| 4 | **On the Bias** (physical) | Pulls the shears apart. A cut down one side, a cartwheel over the first blade planted in the floor, a cut down the other | Two long slanting lines that make a cross. **The first one stays open in the air for the rest of the round.** Stars in it. Whoever runs through it to attack gets a cut | **A** 1.00, 1.60 · **B** 1.00, 2.10 (stands on the planted blade) · **C** 1.40, 1.90. Tell: the blade going into the floor | Medium, heavy |
| 5 | **Pins and Needles** (cunning) | Three long pins from behind the lapel, thrown between the fingers. They go through the edge of your coat and into the floor. Then they walk over and pull them out, one, two, and the third they push in | Three thin silver lines. The coat is stretched out on the ground. The fighter leans against it | **A** 0.90 (all three), 1.80, 2.30, 2.95 · **B** 0.90, 1.80, 2.60, 3.10. One fighter. **Until your next turn you can't be swapped out.** Tell: which hand has the pin | Light, light, light, medium |
| 6 | **Take It In** ✂ (physical) | Hooks a loose thread on you and winds it in on the shears, hand over hand. You slide. The shears are open at the end of it | A red thread, tight and singing. Your heels leave lines in the planks | Two presses. The first digs your feet in: **1.20 or 1.60.** The second is the shears, **1.00 or 1.50 later.** Block the first clean and the second comes half as hard. Tell: one last big turn of the wrist | Medium, and **snip** |

**From 75%, as well:**

| # | Move | How it moves | What you see | Lands at, and the tell | If not blocked |
|---|---|---|---|---|---|
| 7 | **Hem** (physical) | Drags the open shears along the floor in one long low sweep past everybody, then turns on a heel and comes back higher. *Their one move that goes through everyone* | One long white line at ankle height, and the planks curl up behind it like cut paper | Nearest first. **A** 1.00, 1.50, 2.00, then the turn at 3.00 on one of them · **B** 1.00, 1.60, 2.20, 2.80. Tell: which height the blades are at | Light, light, light, medium |
| 8 | **Pattern Cutting** (cunning) | Kneels, sets the shears upright, and walks round you with one blade in the floor. A neat circle. They tap it. **You drop through it, and fall out of the sky above where you were standing** | A round white line in the wood. Then a hole with stars in it, and the same hole overhead. The planks close | Two presses. The jump: **2.00, 2.40 or 2.90.** The landing: **1.10 after it.** Clean on the first and you just step off. Tell: the tap | Medium, and a cut. The landing is medium |
| 9 | **Wear It** | Puts a hand on the last piece they sewed on, and uses it. See the table above | The patch lights up. So does the hole it came from | It has no hit unless the piece does. If they have no pieces they don't use it | |

**From 50%, as well:**

| # | Move | How it moves | What you see | Lands at, and the tell | If not blocked |
|---|---|---|---|---|---|
| 10 | **Two Hands** (physical) | Shears apart. They stop being tidy. Seven cuts in a waltz: turn, cut, turn, cut, on their toes, coat flying. Three on one fighter, then two on another, then they step back, put the blades together, and drive it in shut | Each cut is a short white arc, and the coat's lining shows between them with stars that don't move when it does | **A** 0.90, 1.25, 1.60, 2.30, 2.65, **3.70** · **B** 0.90, 1.25, **2.10**, 2.75, 3.10, **3.90** · **C** 0.90, **1.60**, 1.95, 2.60, 2.95, **4.20**. Six to block. The bold ones are after a turn on the spot. Tell: the two blades click together before the last | Light each, the last heavy |
| 11 | **Second Fitting** ✂ (cunning) | Cut to Fit on one fighter. If it's blocked, they turn the handles over and go straight for the next | As Cut to Fit, and the second starts from the first one's bounce | The first as Cut to Fit. The second is **1.30 or 1.90** later. Two chances for you to win something back | Medium and **snip,** each |

**From 25%, as well:**

| # | Move | How it moves | What you see | Lands at, and the tell | If not blocked |
|---|---|---|---|---|---|
| 12 | **Cut Out** ✂ (physical) | They hold a finger up: still, please. They go round you with the shears, close, following your outline, head to foot and back up. Four small snips. Then the last one | The line is drawn round the fighter as it goes. When it joins up, the fighter falls forward out of the picture like a paper doll and there are stars in the hole | Four small ones that only matter together: **1.00, 1.50, 2.00, 2.50.** Then the last: **3.30, 3.80 or 4.30.** Every small one you block clean makes the last one easier to block. Tell: they lean back to look | The four are light. The last is **the person** |

**Order and choices:**
- They measure whoever has the best clothes (the highest defence) first.
- Never the same move twice running, and never two ✂ moves on one fighter in a row.
- If you have no cuts at all, they stop, look you over, and say so. It's praise. Their next move hits a quarter harder.
- At five pieces they stand and admire it for a turn. That's an opening.

### 4.4 The half (50%): Fold
They step back and look at the whole stage with their head on one side. They walk to the edge of the picture, **take hold of the
background with both hands, and pull.**

The far end of the pier comes up off the horizon like the corner of a sheet. It rises over everybody, fog and lamps and ropes and all, upside
down, and comes down. **They've folded the place in half.**
- The fold lands on the party once: a long shadow first, and it creaks. One press for all three, at 4.2 s. Medium.
- **The music is cut off in the middle of a bar.** One thin violin is left. The fight goes on with nothing else.
- From here there's another pier overhead, hanging upside down, with lamps on it. The Tailor walks up onto it when they like, and comes down from there.
  Moves 2, 4 and 12 can start from above.
- Anything that fell off the first pier lands on the second.

### 4.5 The ultimate: The Sky, Again
*Once, at 10%, or when they'd first be beaten. It's the last thing they do.*

> "I'll show you how it was done."

1. **They take the coat off.** They shake it out, lining side up, and throw it. It opens and doesn't stop. It goes over the whole stage and becomes the sky. In
   shirt sleeves they look much smaller. (0 to 3 s, no hits. Every piece they took falls out of it and goes back where it belongs.)
2. **They open the shears all the way.** The points go off both sides of the screen.
3. **One cut.** A white line from edge to edge. Nothing for a second. Then **the picture comes apart along it.** The top half slides left and the bottom slides
   right, with stars in between. Everyone standing across the line is half on each side.
4. **You hold it together.** Each fighter has one press, in turn, to push their part back in line. **5.0, 6.1, 6.9, 8.2, 9.0,** and then the
   order changes. Every one missed is a person gone, and the bench steps in to take their place.
5. **The shears start to close on all of it.** One last press, for whoever's left. The wait is **1.5, 2.2 or 3.0 s.** The hands slide down the handles.
   - **Clean:** the shears jam on one small sword in the middle of the screen. They crack from the point to the handle. The two halves
     shut with a sound like a door. It's over.
   - **In time:** you're on 1 health and so are they, and you have the next turn.
   - **Missed:** you've lost.

It's seven or eight presses in twelve seconds, and the last one is everything. A party that comes in with all five up can lose four and still win.

### 4.6 How they're met: A LOOSE THREAD
**You have to find them.** Once the Climber and the Juggler have both been fought (won or lost), a thin bright line shows up on
the map screen in act 3. It isn't on a road. It looks like a scratch on your monitor. Put the cursor on it and it opens a little.

Inside is a workshop with no walls. Rails of cloth go off into the dark: night, deep water, grass in wind, three different sunsets, a very small
roll labelled *Tuesday.* Somebody is sewing and doesn't look up. They tell Ash he has a thread loose.
- **Let them see to it:** no fight. They fix Ash's scarf. It's perfect. He gains something small for the run, and they've taken a measurement.
- **Ask about the sky:** the fight.
- **Leave:** they ask you to close it behind you. You can't work out how. They sigh, and do it.

If she's with you, she stands behind Ash the whole time, which isn't like her.

**After you win,** Ash asks if they could sew it up.
> "I cut. That's a different shop."

So the main story still needs its ending.

### 4.7 How hard
- Built for level 30, the top.
- 60% timing never wins. 80% about one in five. 95% about six in ten. 100% always, because everything can be blocked.
- Four parts of about three minutes each at most. **Try again** starts at the same fight with the same gear, since you
  shouldn't have to walk back.
- A wrong block near the start should cost you ten minutes later, and every one of those costs can be won back.

### 4.8 What they give
- **Three boons nobody else has:**
  - **Invisible Mending:** a clean block also heals that fighter 6%.
  - **Offcut:** the first time each fighter loses more than a third of their health at once, half of it comes back on their next turn.
  - **Room in the Seams:** you can hold one boon more than you otherwise could from each camp's pick. (Pick two of three, once.)
- **The Uncut Book,** a legendary grimoire for **Sophie.** Its pages have never been cut open. Each spell she uses leaves a cut
  on the enemy that stays open, and the next hit of any kind goes in deeper.
- **Cloaks lined with night sky,** for the whole party. Looks only. The stars stay still when they move.
- **A needle, still threaded.** It does nothing. It's on the shelf at the Gate, and the thread is the colour of first light.
- Beaten again: two Heartstones.

### 4.9 Keeping score
Their notebook lies open on the table. Every fighter's measurements are in it, and your best time, and next to each run how many pieces they took. They've put a small tick by
the runs where it was none.

### 4.10 Music
**"One Piece."** Solo violin, very correct, over plucked strings that tick like a sewing machine. Then the full orchestra. At the half it's cut off
mid-bar and only the violin goes on. In the ultimate, First Light comes back in from both sides, a beat apart, and lines up on the last press.

### 4.11 Voice (you pick)
- **1 (my pick): polite and exact, never louder than a shop.** "Arms out, please."
- **2: chatty, the way a barber is.** "Lovely shoulders. Keep still, I'd hate to take the wrong thing off."

---

## 5. The looks
Three for each: standing, in the middle of a move, and beside Ash on a stage. **Sheets: `docs/look/foes/area4/climber-looks.png`,
`juggler-looks.png` and `tailor-looks.png`.** They are drawings for picking from. None of them moves yet, and none is in the game.
Drawing code: `tools/far-kit.js` and `tools/far-*-concept.js`. `python tools/mkfar.py` makes the sheets again.

| The Climber | What they look like | The move in the picture |
|---|---|---|
| **A The Veteran** | Goggles pushed up, a grey streak, a fur collar, a teal coat. A pack with everything in its place | **Strap:** the whole pack swung overhead |
| **B The Kid** (my pick) | A green scarf, a mustard poncho, bare knees, one boot that doesn't match. The pack is twice their size | **Leapfrog:** the pack goes up, the kick goes in under it |
| **C The Long Road** | A long black plait, half a white cloak, a plain long sword | **Light Feet:** the pack is off, and it cracked the floor where it landed |

*Why B: the pack is the character, and it's biggest here. When it comes off at 33% the change is the largest
of the three. The old hand's voice (2.12) also gets funnier coming out of the smallest one.*

| The Juggler | What they look like | The move in the picture |
|---|---|---|
| **A The Showstopper** | Coral hair, a little top hat, a ruff, a tailcoat with a coral lining, striped stockings, white gloves | **One Wheel:** through the party with everything still up |
| **B The Tumbler** (my pick) | An acrobat: one very long tail of plum hair, wrapped arms, wide striped trousers, bare feet | **Knife Act:** three knives at one fighter, from the air |
| **C The Little Star** | Small and neat, a pale bob, a star for a collar with a bell on each point | **Off the Top:** standing on their hands, juggling with their feet |

*Why B: this fight never stops moving, and the hair and trousers show every turn and leap. A is the one to pick if you want them
to read as a performer before they've done anything.*

| The Tailor | What they look like | The move in the picture |
|---|---|---|
| **A The Fitter** | Silver hair, thin glasses on a chain, shirtsleeves and waistcoat, a tape round the neck, the long coat hung on the shoulders | **Cut to Fit:** a blade on each side of you |
| **B The Dressmaker** (my pick) | Hair up in a knot with three pins, a high collar, and a skirt to the floor sewn from night, sea, sunset and storm | **On the Bias:** the shears come apart, and the cut stays open in the air |
| **C The Apprentice** | Small, under a deep hood with the sky inside it, pale blue hair to the knees, a pincushion on the wrist | **Running Stitch:** over, under, over, and the thread behind |

*Why B: the rule is that they wear what they cut from you, and that skirt already says so. What they take in the fight would be sewn on as
new panels. Section 4 says "the coat" throughout; with B, read "the skirt". C is close to his sister's look (long, pale, loose hair), which
could confuse people in the area where she walks with you.*

What can be mixed: any coat, hair or prop from one can go on another.

---

## 6. What they need built

| Need | For | How big |
|---|---|---|
| A party-style panel on the enemy side | Climber | Small. The panel exists |
| An enemy that spends Focus, has a pouch, and blocks | Climber | Medium |
| The pick-of-three screen in the middle of a fight, for the enemy | Climber | Medium. The screen exists. It opens between fights now |
| Charms saved for good | Climber | Small |
| The road that scrolls through six fields | Climber's ultimate | Medium. Strips are drawn once and kept |
| **Attacks put together from objects** | Juggler | **Large.** Every other move in the game has its times written down. Here they're worked out from the objects: when each lands, with the smallest gap kept. It has to work with the block code, the test bot, the auto-battle and replays |
| The pattern in the air | Juggler | Medium. Real juggling maths, so it looks right with 3 to 7 |
| Catching, holding and throwing back | Juggler | Medium |
| A fighter in the air for a round | Juggler | Medium |
| People filling the chairs | Juggler | Small |
| **Pieces cut out of the screen** | Tailor | **Large.** The health bar, turn bar and menu each need a "missing" state, drawn and working |
| The bench called in by force | Tailor | Medium. A fallen fighter is already replaced from the bench |
| A sky that shows through cloth and holes | Tailor | Small. It's working in the look sheets already |
| Folding the stage | Tailor | Medium. The field is one picture, drawn a second time upside down |
| The picture sliding apart | Tailor's ultimate | Medium |
| Entries in `js/secretbosses.js`, three icons, foe tells, glossary pages (no popups), hovers | All | Small each |
| Auto-battle: read their Focus; empty the air; heal the cuts | All | Medium |

---

## 7. Order to build
Each step ends with films or something to play, and waits for you.

**Where it is (2026-12-23): the Juggler and the Climber are finished (steps 1 to 7). The Tailor is next.**

**The Climber,** from look B, the Kid:

- **Play it:** open `tools/playroad.html?fight=climber&lv=23&act=6` in Chrome. It's only the fight. The whole meeting: `tools/playroad.html?event=climber`
- **Built:** Focus and the two blocks on a panel under their name, sinking and getting stuck, Walk-In, Strap, Shoulder Check, Leapfrog, Carry Me, Tea Break, how
  they're found (eating on the pack) and how they leave (the ember carries them off, waving)
- **Built since:** Bottle Bomb, Drink Up, all twelve cards and the screen you pick them on, the pack coming off and standing as a target, Light Feet, Round the Houses,
  Over and Under, Back in a Minute, getting back up once with the feather
- **The Short Way Up is built.** It differs from 2.6 in three ways. They stamp through the ground first, so everyone falls past all the places before running back up through them.
  It takes about 14 seconds, not nine, so each place can be seen and each hit read. And a fighter who is down comes along on the bit of road they were lying on
- **The meeting, songs and rewards are built.** Three things differ from 2.9:
  - **Packed Lunch** heals 15% and gives 2 Focus on each fighter's third turn. The planned one, 2 more Focus at the start, is what the boon Kindling already does
  - **Travel Light** gives everyone 12% more Speed when a fight starts with 3 items or fewer. The planned one needed a fighter with no charm, and nobody goes that far without one
  - The first win gives the Spare Strap and 1 Heartstone. Later wins give 2
- **On the road, in area 3's first act:** 66% health and 72% strength (`ROOM_SCALE`, js/roomfortwo.js). 16 fights each at level 18: 7 won at 70% timing, 13 at 80%. Three cards: 7 at 80%. Ten cards: 3 at 80%, 12 at 90%
- **Where the meeting is:** `js/scene-room.js` (the scene), `js/fields-seafloor.js` (the sea floor and camp), `js/roomfortwo.js` (the event), `js/climber-gifts.js` (boons, strap), `js/climber-cards.js` (card pick, trade), `js/songs/boss-climber.js`. `node tools/climbgiftcheck.js` checks the gifts
- **Where:** rules and timing in `js/foes/climber-moves.js`, the body and the pack in `climber.js`, movement and effects in `climber-fx.js`. The second half: `climber2-moves.js` and `climber2-fx.js`. The ultimate: `climber2-ult-moves.js`, `climber2-ult-place.js` (the places going by) and `climber2-ult.js`.
  `node tools/climbercheck.js` plays it out. One move at a time in films: `fight=climberStrap`, `climberLeap` and so on, `climberSunk` to see them get stuck, `climberUltAct` and `climberUltOffAct` for the ultimate with and without the pack
- **Numbers, for level 23:** 52000 health, 172 strength. 60 fights each at 60, 70, 80 and 95% timing. Full party: 5, 17, 42 and 60 wins. Ash alone: 3, 16, 45 and 60. With a card from the start: at 80%, from 22 to 42 of 60.
  About five minutes with a party, a minute and a half alone. One in four at 60% and six in ten at 80% can't both be had: anything that takes 80% down takes 60% to nothing
  (docs/changelog.md found the same for other bosses)
- **Changed from the plan:** Walk-In and Light Feet give them 1 Focus. Without it a good player starved them so badly that Strap and Carry Me almost never came. All first hits
  come about 0.4 seconds later than the tables say, so the walk up has time to look like one

**The Juggler:**

- **Play it:** open `tools/playroad.html?fight=juggler&lv=25&act=6` in Chrome. `&hp=0.62` starts just above the second half
- **Where:** the rule and the moves are in `js/foes/juggler-moves.js`, the body in `juggler.js`, everything that flies in `juggler-fx.js`. The ultimate has its own two files: `juggler-ult-moves.js` (rules and timing) and `juggler-ult.js` (how it looks and sounds). `node tools/jugglercheck.js` plays it out
- **Numbers, for level 25:** 52000 health, 185 strength, 130 stagger. 40 fights each. Full party: 60% timing won 1, 80% won 25, 95% won 39. Ash alone: 0, 30 and 40. The new ultimate didn't change them. About four minutes with a party, two alone
- **The first numbers here were wrong.** Until the five new moves went in, every hit after the first in an attack landed on the first one's fighter, whoever it was thrown at. About half her hits at a full party were on the wrong one
- **The rope:** she stands on it for the whole second half, and it gives under her feet. The first films of it had her on the ground behind it, because a film that starts at the second half skipped the part that puts her up there
- **Changed from the plan:** health lost also shakes one loose, one for every 5%. The candlesticks and the fish of the second half are left out: only the eight objects go up. The rope stands on two trestles instead of hanging between roofs, because the square isn't drawn yet
- **Not built:** the coins the audience throws

**First, you pick the looks and voices.** (Looks: B, B and B, taken from "go build more".)

1. **The Juggler first.** The rule stands by itself, needs nothing from area 4, and is the one I'm surest is fun. *Step 1a is a plain test:
   coloured shapes, no body, just the eight objects and blocking. If reading them isn't fun there, it changes before anything is drawn.*
   1. The objects test · 2. Body, standing, entrance, fall · 3. Moves 1 to 4 · 4. Moves 5 to 8 · 5. The half and the dark · 6. The ultimate · 7. Meeting, song, rewards
2. **The Climber.**
   1. Panel, Focus and blocks with a stand-in body · 2. Body with the pack · 3. Moves 1 to 5 · 4. Items and the pick · 5. Pack off · 6. The ultimate · 7. Meeting, song, rewards
3. **The Tailor.** Last, because it leans on everything.
   1. The four pieces, with a stand-in · 2. Body, coat, shears · 3. Moves 1 to 6 · 4. Moves 7 to 9 · 5. The fold and 10 to 11 · 6. Cut Out and the bench · 7. The ultimate · 8. Workshop, song, rewards

**Until area 4 exists** the Juggler and Climber can turn up in area 3, so they can be played straight away.

**Checked at every step:** `docs/enemy-checklist.md`, `tools/hitsync.js`, `tools/movecheck.js`, `tools/aimcheck.py`, `node tools/check.js`,
and win rates at 60, 80 and 95% timing.

## 8. What I need from you
1. **A look for each:** A, B or C, or parts of several.
2. **Is the Tailor who cut the sky?** It ties a secret boss to the main story, which none of the others do.
3. Voices, if you don't want my picks.

## 9. Choices I made without asking (change any)
- One in each act of area 4, and the Tailor only after the other two.
- The Tailor is harder than Nobody.
- The Climber gets stronger for good every time they lose, and you choose how.
- Weapons for Tess and Sophie, since Ash, Simon and Celestia have more from secret bosses already.
- No weapon from the Climber. A second charm slot is worth more.
- The Climber and the Tailor are "they" until you say. The Juggler is "she".

## 10. What could go wrong
- **The Juggler could be a mess to look at.** Seven objects, a body and five fighters. So: every object has its own outline and colour, the ones coming
  at you are brighter than the ones still up, and nothing else is on the stage. The plain test comes first for this reason.
- **The Climber could feel slow.** An enemy that blocks, heals and stops to pick a card. The fight has to stay under six minutes. If it
  drags, the blocks go first.
- **The Tailor could feel unfair.** Losing a button is worse than losing health. So everything can be won back by one kind of block, the shears are always
  the sign for it, and Attack is never taken.
- **The Tailor and Nobody could blur together.** Both play with the interface. Nobody's is a joke and ends when he's done. The Tailor's stays, and does something.
