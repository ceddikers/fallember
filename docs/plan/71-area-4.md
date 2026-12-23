# 71 · Area 4, the other side (2026-12-23)

The user: "these can be for maybe area 4? if area 4 isnt planned yet, do that first! IN DEPTH! :)"

It wasn't planned anywhere. Plan 12 left it as an open question ("Three areas, or more?") and plan 52 ends with a true
last fight that has no place to happen in. This plan gives it one. It is area 4's frame, the way plan 52 was area 3's:
what it is, the acts and their rules, the story scene by scene, the enemies as first ideas, the bosses, and the order to
build. The three secret bosses are in **plan 72**, move by move.

**Status (2026-12-24): built, all three acts, waiting on your verdict.** You asked for it to be finished overnight and for me to
choose. Plan 75 settles the four decisions in section 13 and designs the 24 enemies and the three bosses; `docs/changelog.md`
(area-4) says what is in the game and how to open it. Where the build differs from this plan:

- **The ending is not here.** There are areas 5 and 6 now, so area 4 ends with the hand letting go, the sea coming back and a boat
  (scene `a4Sea`). The ending of section 9 moves to the end of area 6 (plan 78).
- **Act 3's boss is the Harbour Master,** who has the giant pull for him. The Stranger speaks but doesn't fight.
- **No five fighters on stage.** His sister steps in once a fight instead.
- "Room for one more" is an event in act 3: the rival walks with you for a while, then goes his own way.
- The Climber and the Juggler have moved here from area 3, to acts 1 and 2. The Tailor is act 3's.

Everything below is the plan as first written. Every story choice is mine until you say yes. Places are described and people have
stand-in names; you name them.

---

## 0. The short version

- **Where:** through the wound. They climb up through the hole in the sky and come out of a hole in the ground, on the
  bottom of a sea that has drained away.
- **When:** straight after talk 3 (plan 69). She asks Ash to close it, and he says he'll carry her up. Area 4 is him
  carrying her up.
- **What's new to play:** she is solid on that side. **She walks with the party for the whole area** and can step into a fight.
- **How it ends:** the true last fight is act 3's boss. Then they jump back down the hole, and the embers go up past them.

| Act | Where | Rule | Boss |
|---|---|---|---|
| 1 | The dry sea floor, boats lying on their sides | **Wet sand:** get hit and you sink | **The Pilot** |
| 2 | A harbour town, lamps lit and tables laid, for people who never came | **Make yourself at home:** kind offers with a catch | **The Host** |
| 3 | A long pier going out into fog | **Heave:** something at the far end pulls on the rope once a round | **The Stranger and the giant,** the true last fight |

---

## 1. What this place is

One cause leads to the next, so nothing here needs a speech to explain it:

1. **Somebody cut a hole in the bottom of the sea.** Nobody up here knows who. (They're plan 72's third secret boss, the Tailor.)
2. **The sea ran out through it.** That is the water that has been pouring down past the hanging hillsides in area 3 act 2 all along.
3. **So the boats stopped.** They used to go out and fetch the people who died on the mountain. Now they lie on the sand.
4. **The people got stuck in the hole.** They can't come up and can't stay dead, so they fall back down as embers.
5. **The giant works here.** It brings boats in. When the boats stopped, it got down on its knees, put both arms
   through the hole, and has been trying to pull people up by hand ever since. **It is the one holding the wound open,**
   because it can't reach them if it closes. It can't tell a living person from a dead one, which is why the mountain is
   full of people it has grabbed at.
6. **The town got ready and nobody came.** Beds made, tables laid, lamps lit every night.

**Why the Stranger was wrong without lying.** He says the embers go out when the wound closes, and that is all anyone
can see from the mountain. He has never been on this side.

**What we never say:** what happens to people after the boats come in. The party sees the sea come back, the boats
float, and lights go on in the town's empty windows. Nobody says what it means.

**It keeps your ruling on the giant** (2026-12-19, "No, just the look"): it isn't made of the caught dead. It is one
very big, very patient worker.

**It pays off things already in the game:**

| Already there | Pays off as |
|---|---|
| Water pouring off area 3 act 2 into nothing | The sea, draining |
| Scene 9: "Something on the other side is pulling" | The giant, hauling |
| Tess counts four fingers | The fifth is lying on the sea floor. She finds it in act 1 and doesn't know what it is until act 3 |
| Every run ends in a fall | The last one is a jump |
| Her first word, "Up" | Section 4's ending |
| Embers have only ever fallen | They go up once, at the end, past the party |

---

## 2. What it looks like

**The one idea: the light comes from the ground.** There is no sun on this side. The wound is a long bright crack in
the sea floor and everything is lit from below, so shadows go up. No other area has that, and it needs no new effects,
only a different ramp on the fields and a rim light from below on the fighters.

| Act | Colours | What you see | The giant |
|---|---|---|---|
| 1 | Black wet sand, pale green sky, white-gold crack | Ripples in the sand holding strips of light. Hulls on their sides, anchors, chains, weed. Lantern posts in a line. Pools that shine | A hill on the horizon. Nobody mentions it |
| 2 | Deep blue streets, warm orange windows | A harbour with no water: the boats sit on the mud below the quay. Tables in the street with food on them. Names on the doors | The hill is behind the roofs now, and it has moved |
| 3 | White fog, dark wet wood, round blurs of lamplight | Ropes as thick as trees run along both sides and into the fog. They go tight, and slack, and tight | A back, bent over. Then all of it |

**The end:** as the crack closes the light leaves the ground and comes up in the sky for the first time. It's the first
sunrise in the game.

**The town isn't a ghost town.** It is clean, warm and looked after. The people in it are cheerful and good at their
jobs. It gets uneasy because they are so pleased to see you.

**Checks from the last fields:** test each one in a real fight, because bloom burned out the pale fields once already
(js/fields-top.js). Act 3's fog must not hide a wind-up.

---

## 3. What's new to play

### 3.1 She comes with you
On this side she is solid the whole time: her full look, with a shadow (plan 69's third setting).
- **She walks with the party** on the map and sits at every camp. She eats everything.
- **Once a fight, she steps in.** Her own button beside Swap. She takes the turn of whoever is up. You choose one of
  her seven moves, and her presses are the player's.
- **She isn't a sixth fighter.** No gear, no boons, no levels. She can't be hit. She uses Ash's stats and his fire, and
  her move does more the fewer people are standing.
- **Ash's sword stays lit** as long as she's near. None of his moves change.
- **If the party falls,** she grabs them all and jumps back down the hole. It's three seconds long, it replaces the
  usual ember-carry here, and she complains about how heavy Simon is.

**Why it's worth it:** her body and seven moves are already built for the spars (tools/sister-soft.js), so most of the
cost is paid. And the player gets to have her around before losing her.

### 3.2 All five at once
**In the true last fight nobody sits on the bench.** All five stand on the stage: three in front, two half a step
behind. It is the only fight in the game that does this, and only from its second part on.
- Enemy row moves still pick three of the five, so it doesn't turn into five blocks in a row.
- It's the biggest engine job in this plan (section 11), so it gets tested early with stand-ins.

### 3.3 Each act's rule

**Act 1 · Wet sand.** Everyone stands on wet sand, both sides.
- Get hit without a clean block and you sink one step, up to three. Each step makes your next turn come a little later.
- **Running or jumping at an enemy pulls you out.** So Ash and Simon free themselves by fighting. Sophie, Celestia
  and Tess don't move when they attack, so they need Swap, Brace, or someone to pull them out (a pair move does it).
- **Enemies sink too.** A heavy hit drives them down a step. Three steps and they're stuck for a turn.
- You see it: boots, shins, knees. No number needed.
- *Not like the Shell Beast:* there is no water and nothing comes in or out. It is about who moved last.

**Act 2 · Make yourself at home.** Once a round somebody on the enemy side offers one fighter something nice.
- A chair (heal a quarter, skip this turn). A bowl of soup (full Focus, but the next hit hurts more). A warm coat (a
  shield, but slower). A song (one bad status gone, but no dodging this round).
- That fighter's menu shows two extra buttons: **Thank you** and **No thank you.** Refusing is free.
- **Take three in one fight and that fighter is staying.** They walk off and get into bed. They miss the rest of the
  fight and wake up after it with full health, slightly embarrassed.
- So it's a real choice: two free gifts each, and the third costs a fighter.
- *Not like the Saint's halo:* hers is one gift moved around. These add up, and you can say no.

**Act 3 · Heave.** The rope along the pier goes tight once a round and everything on the pier slides toward the giant.
- **One press for the whole party** when the planks tilt. Clean: everyone holds on. In time: nothing lost. Missed: the whole
  party slides one place back in the turn order.
- Enemies who aren't holding on slide too. You can knock one loose just before the heave.
- It comes on a different beat each round, but always after the same sound: the rope creaks.
- *Not like the turn pushes already in the game:* those land on one person. This is one press for everybody.

### 3.4 Numbers
- **Levels:** 21, 23 and 25, carrying on from 15, 17 and 19. The top level is 30 (plan 70), so somebody who fights
  everything ends about there.
- **Size:** eight rows and a boss per act, as in areas 2 and 3. Five common enemies and three elites each.
- **A fall** restarts at the furthest act reached in area 4.
- **It opens** after talk 3. Inside the game its acts are 10, 11 and 12.

---

## 4. The story, scene by scene

Same rules as always: a second of quiet first, no narrator, nothing said straight out, two people carry each scene.
These are notes on what happens. The lines get written with DIALOGUE.md, one scene at a time, after your yes.

| # | When | Scene | What happens | What it leaves |
|---|---|---|---|---|
| 1 | The top, setting out | **It won't shut** | He carries her up. He pulls the edges together, as he did before, and this time he doesn't let go. It stops a hand's width from closed. There is a hand in the way. She looks at it for a while and says they'll have to go and ask it to move | The way is through |
| 2 | Straight after | **Up is down** | They climb in. Halfway, up turns into down, and everyone comes out of a hole in the ground on their hands and knees. Simon lands on his feet and is unbearable about it. She steps out last, and her boot leaves a print | She's solid |
| 3 | Act 1, first stop | **Low tide** | She walks in a circle to look at her own footprints. Sophie tastes the sand: salt. Simon says so this is the sea. Tess says no, it's where one was | Something drained it |
| 4 | Act 1, middle | **The long stone** | Tess finds a smooth grey stone as long as a boat, with a line across one end. She walks round it twice. She says it reminds her of something and it's annoying her | The finger, if you're quick |
| 5 | Act 1, camp | **She's hungry** | First camp with her at it. She hasn't eaten in years. Nobody else gets any. Ash watches her and doesn't eat either, and Celestia notices | The best night they get |
| 6 | Act 1, before the boss | **You're early** | A woman comes across the sand with a lantern on a long pole, very happy. She has been waiting to walk somebody in for so long. She lifts the lantern to look at them and sees them breathing | They aren't supposed to be here |
| 7 | Act 2, first stop | **Your name's on the door** | The first street. Every door has a name. Sophie finds hers in about ten seconds. The beds are made. Simon's room is smaller than Ash's and he wants to speak to someone. There is one for the rival with a very good view | They're expected. Someday |
| 8 | Act 2, middle | **It's still hot** | One table is laid for one. The food is hot and her name is on the card. It has been cooked fresh every night. She sits down. Then she gets up again and says not yet, and takes the bread | She could stay. She knows it now |
| 9 | Act 2, camp | **Things to do in town** | They camp in the street next to forty empty beds because nobody wants to lie down in one. She and Simon make a list of what everyone will do when they get home. She is on none of it and says so when he slows down | Happy plans, said out loud |
| 10 | Act 2, before the boss | **Dinner's at eight** | The Host shows them to a table with six places. He is lovely. He takes their coats. He locks the door because of the draught | |
| 11 | Act 3, first stop | **It's a person** | The pier. The ropes go tight and the whole thing leans. The fog thins for a moment, and the hill is a back. Tess says "five" out loud and won't say why until someone asks | The giant is only working |
| 12 | Act 3, middle | **Room for one more** | The rival drops out of the fog on a rope, late and out of breath, pretending he isn't. He climbed up after them alone with plain steel. He asks if there's a room for him. They tell him about the view | Everyone's here |
| 13 | Act 3, last camp | **The end of the pier** | The last camp in the game. No jokes for the first minute. Ash and his sister sit with their legs over the side, like in talk 1, only there's no water under them. He says the thing he didn't say in talk 1 | The goodbye before the goodbye |
| 14 | Before the boss | **He got here first** | The Stranger is standing by the giant's knee with his lantern. He has seen the town. He has seen his own name on a door, next to Celestia's. He's had to think. He still says no | He knows he was wrong, and he can't stop |
| 15 | Inside the fight | (section 6.3) | The giant lets go to fight them, so the wound starts to close by itself, and the Stranger grabs the edges with his own hands | |
| 16 | After it | **I've got it** | The wound has to stay open long enough for the party to get home. He offers to hold it. Celestia says goodbye to him, and it's short. The ropes go slack. There's the sound of water | He holds a door open, so people can leave |
| 17 | The end | **The last fall** | See below | |

### The ending
- **They jump.** Every run of this game ends in a fall. This is the only one they choose. She doesn't.
- They fall through the wound and down through the sky, past the hanging hills and the stair. **The embers come up the
  other way,** thousands of them, the first time they've ever gone up. For a few seconds both are in the picture.
- Behind them, through the gap: the sea comes in, the boats lift off the sand, and windows light up along the front
  one after another. Then it shuts.
- **She goes up past him.** She was his sword and now she's a light like the others, and for a moment they are level.
  Her first word was "Up". He says it.
- He lands at the Gate. The sword is cold. It's morning. They walk home.

This keeps plan 52's ending (the embers rise, the sword goes cold, "Up" as the last word) and gives it a picture.

### Everybody's thread
- **Ash:** in area 3 he couldn't close it. Here he learns that finishing it is something she asked him for, so he isn't
  doing it to her.
- **Sophie:** her page of the sword's words has one word left to write down. She writes it in the last scene, or decides not to.
- **Simon:** the ember that burned his theatre has a name on a door here. He knocks. It's a short scene and he does the
  talking for once without performing.
- **Tess:** the fifth finger. She's the one who works out that the giant isn't angry.
- **Celestia:** the Stranger. He raised her, he taught her every song she knows, and he's wrong.
- **The rival:** he comes up behind them with an ordinary sword.

---

## 5. Enemies: first ideas

Their full moves get a plan of their own, as plan 54 did for area 3, with three looks drawn for each new one. These are
the hooks, so the area can be judged as a whole. Sea animals are real animals with real joints. The town's staff are
people. None of them has a mouth drawn.

### Act 1, the dry sea floor

| | Enemy | What it is | Its hook |
|---|---|---|---|
| Common | **Flatfoots** | Mudskippers the size of dogs. They walk on their fins and jump between pools | Each lives in a puddle and can only be hit while it's out. Hit it in the air and it lands on its back |
| Common | **Lamp Crab** | A hermit crab wearing a ship's lantern | It shines on one fighter. Everything goes for whoever is lit. Break the glass and it hides |
| Common | **Barnacle Man** | A drowned statue, grown over | Every hit knocks shells off. Close hits cut your hands until the shells are gone. Arrows don't care |
| Common | **Rope Eel** | An eel that lies still and pretends to be a mooring rope | It wraps a leg and pulls you down one step a turn until someone hits it |
| Common | **Thief Gull** | A big, rude gull | It takes one item out of your pouch and flies off with it. Hit it and it drops the item, used on you |
| Elite | **The Figurehead** | A carved wooden woman who has walked off the front of her ship | She moves stiffly, and once she's going she can't stop. Her charge gets one stage harder every turn she isn't hit |
| Elite | **The Net Mender** | An old man with a needle and a great deal of net | He nets one fighter. In the net you can only Brace. Any blade can cut someone else out |
| Elite | **The Heron** | A heron taller than the party | The fastest strike in the area after the longest wait, and the wait is different every time. It does almost nothing else |

### Act 2, the harbour town

| | Enemy | What it is | Its hook |
|---|---|---|---|
| Common | **The Porter** | Carries a stack of luggage twice his height | "I'll take that for you." He takes one of your relics off you, and it stops working until his stack falls over |
| Common | **The Laundress** | Hangs sheets on a line across the stage | While a sheet is up you only see shadows of the enemies behind it. You block by the shadow |
| Common | **The Bell Boy** | Small, fast, one brass bell | He rings and another enemy goes straight away. He's scared of being hit and moves if you look at him |
| Common | **The Cook** | A ladle, and a pot on wheels | He feeds his own side. Knock the pot over and the soup burns everybody in front of it |
| Common | **The House Cat** | An ordinary cat | It sits on somebody. That fighter won't get up until they've had a press to move it. It can't be beaten. It leaves when it's bored |
| Elite | **The Night Clerk** | A big book, a bigger pen, small glasses | He writes names down. When your name is in the book, the staff's offers count double |
| Elite | **The Bath Attendant** | Hot towels, a bucket, a great deal of steam | He soaks one fighter in hot water, then in cold. The second does double if the first is still on. The steam hides whoever is behind him |
| Elite | **The House Band** | Fiddle, cello and drum, three thin players in old suits | Together they speed everyone up. Beat one and **its instrument drops out of the real music** |

### Act 3, the pier

| | Enemy | What it is | Its hook |
|---|---|---|---|
| Common | **The Empty Boat** | A small boat rowing itself along the planks, with nobody in it | It picks up one fighter and rows off with them for a round |
| Common | **Seals** | Five seals, lying about | They won't fight. Hit one and all five do. Mind where your big moves land |
| Common | **Lamp Moths** | Moths as big as cloaks | They drink ultimates. They always go for whoever is closest to having one |
| Common | **The Line Walker** | A docker who fights from the ropes overhead | Out of reach until the heave shakes the rope. Then he has to hang on with both hands |
| Common | **The Ticket Man** | A cap, a punch, a very straight back | He checks tickets. Whoever hasn't got one goes to the back of the queue |
| Elite | **The Harbour Master** | Two signal flags | He signals the others, and both flags are orders you can learn to read. He never lies with them |
| Elite | **The Stevedore** | The strongest person in the game, moving crates | Crates stay where they land. Hit one and it goes back at him |
| Elite | **The Sawyers** | Two brothers on one long saw | The saw runs between them through whoever's in the way, one motion for the whole row. Beat one brother and the other can't use it |

**Things none of these repeat:** each hook was checked against the enemies already in the game. I found nobody who touches
relics or drinks ultimates, so the Porter and the moths would be the first. Six-Shot already steals a bottle from the pouch; the gull's
difference is that it uses what it took.

---

## 6. The bosses

Full move tables come with the enemies' plan. These are the ideas they'd be built from.

### 6.1 The Pilot (act 1)
A cheerful, sunburnt woman whose job is walking people in across the sand. She has done it so many times that she knows
where every soft patch is, and she fights on a **long sounding pole with a lantern on the end.**
- **All of her moves hang off the pole.** She vaults on it, spins round it, sweeps with it, stands on top of it to look
  at you, and leaves it stuck in the sand and swings back. No boss moves like that yet.
- **Her rule: the safe path.** Each round she plants a lantern at one of your three places. That spot is firm: whoever
  stands there can't sink and her big end-of-round move can't reach them. You choose who gets it by swapping.
- **The set piece at half:** the fog comes in, and she turns her lantern off. She's only lit by what the party does.
  Then she hooks a chain and hauls a whole wreck upright out of the sand behind her, and fights along the top of it.
- She isn't cruel. She believes living people who go further get hurt, and she's right.
- **After:** she walks them to the edge of town. She never does work out what to do with her hands.

### 6.2 The Host (act 2)
He runs the best house on the harbour front. He has had it ready for years and nobody has ever stayed.
- **His rule: he makes you well.** At the end of each round he heals everyone, a lot. **Anyone at full health when the
  round ends goes to bed** and misses the next two turns. So being hurt is safe, and healing is dangerous.
- It turns Celestia inside out. It's the one fight where a player has to think before healing.
- **He fights with the house.** Tablecloths, trays, bell ropes, a trolley, curtains. He never spills anything.
- **The fight moves through the building** without a cut: he opens a door and everything slides into the next room.
  Dining room, then the long corridor of bedrooms, then the ballroom at half.
- **The set piece at half:** the ballroom lights come on, every chair is empty, and he sees it properly for the first
  time. He stops being polite.
- **After:** he unlocks the door. He asks if they'd mind telling people the house is nice.

### 6.3 The true last fight (act 3): the Stranger and the giant
Plan 52 fixed this much: the Stranger joined to the giant, its face seen for the first time, the rival beside them. It
needs its own plan. Here is the shape I'd write it from:

1. **The Stranger alone, on the pier.** Three on the stage. Every trick from fight 2, faster, with the sister now
   standing with the party. He's tired, and he is the best he has ever been.
2. **The giant lifts its arms out of the hole.** He's asked it for help, and it has never been asked for anything
   before. All five step up (section 3.2). It fights like somebody clearing a table. Its face is very gentle.
   **While it fights you it isn't holding the wound, so the wound starts to close.** You can see it closing behind them.
   All you have to do is last.
3. **The Stranger sees it too.** He leaves the fight, gets down in the hole and holds it open himself, with the cold
   swords wedged in the edges. The giant stops, because it recognises what he's doing.
   **You don't beat him. You take the swords out,** one each, all five fighters and then the rival. Each sword is one
   of the people he kept, and each one leaves when it's pulled.
4. **The last one is hers.** Her move, his hands. The last press in the game.

**The finger:** the giant has been missing one the whole time. Tess gives it back.

---

## 7. Optional fights
- **Plan 72's three secret bosses,** one in each act: the Climber on the sea floor, the Juggler in the town square, and
  the Tailor, who made the wound.
- The secret boss of plan 51 stays in areas 2 and 3.
- **They don't have to wait for area 4.** Each can be put in area 3 for playing until this area exists, then moved.

## 8. Stops on the map
At least six events an act, as in areas 2 and 3. First ideas:

| Act 1 | Act 2 | Act 3 |
|---|---|---|
| A boat with its table still set | The barber, who has been practising | A tiny shed full of lost gloves |
| A message in a bottle. It's for you | A street cleaner who asks you to lift your feet | A man fishing off the pier into nothing. He's caught something |
| A crab race, with betting | The bakery. Everything's free. Take one thing | The rope store: cut one, and the giant looks round |
| A ship's bell that rings if you say your name | Somebody's door is open and it's one of the party's | A bench with five names carved in it |
| The gull that stole your lunch | The shop that sells things you lost on earlier runs | The timetable. One boat a day, all cancelled |
| A tide pool with a small, clear picture of the Gate in it | A dance class with no partners | The last lamp on the pier has gone out. Somebody ought to |

**A shop that sells what you lost** is worth building properly: it lists real gear and items from runs that ended in a fall.

## 9. Rewards
- **The next tier of gear,** made from what's on the sea floor: driftglass, salt iron and tarred rope.
- **One weapon for each fighter from the act bosses,** so nobody's best weapon has to come from a secret boss.
- **The levels from 21 to 30** depend on plan 70, which is waiting for you.
- **After the ending,** the game carries on from the Gate with area 4 open. She's gone from the camps. The Gate has a sea
  view, very far away, if you look for it.

## 10. Music
House style (plan 09): piano and violins lead, orchestra only, First Light in every one.
- Three act songs. **Low tide:** solo piano with long gaps, and a cello that comes in like a swell. **The town:** a warm
  waltz, slightly too slow. **The pier:** low strings that heave once every two bars, on the act's rule.
- Three common fight songs, nine elite themes, two boss themes in two parts, and the last fight in four.
- **The ending uses her song on its own** (plan 52, First Light is hers), and the full orchestra comes in only when the
  embers pass them.
- About twenty songs. The three secret bosses add three more (plan 72).

## 11. What the engine needs

| Need | How big | Note |
|---|---|---|
| Acts 10 to 12, the Gate's fourth choice, restart point | Small | js/area3.js did the same for 7 to 9 |
| Light from below on fields and fighters | Small | A ramp and a rim direction |
| Her step-in button | Medium | Her moves exist. Needs a menu entry, the auto-battle, and lines |
| Wet sand | Small | A step count per fighter, a clip on the sprite's feet, and a turn delay that already exists |
| The offers | Medium | Two extra menu buttons, a count, and the walk to bed |
| Heave | Medium | One press for everyone. The press code expects one fighter |
| **Five on the stage** | **Large** | Positions, the turn strip, targeting, camera, the health panels. Test it with stand-ins before the last fight is written |
| The Host's rooms | Medium | Fields that slide into each other |
| Instruments dropping out of a song | Small | The songs are written as separate parts already |

## 12. Order to build
1. **Your verdict on section 13.** Nothing in the story gets written before it.
2. **Area 4 opens** with stand-in enemies on a stand-in field, as area 3 did.
3. **The three places,** drawn and shown.
4. **The three rules,** each tried in a plain fight. If one isn't fun it changes here, before 24 enemies depend on it.
5. **She comes along:** walking, camping, stepping in.
6. **The enemies' plan,** with looks drawn. Then built act by act.
7. **The Pilot. The Host.** Each: look, body, moves, whole fight.
8. **Five on the stage,** tested with stand-ins.
9. **The true last fight's own plan,** then the fight, then the ending.
10. **The run:** events, scenes 1 to 14, shops, rewards.
11. **Balance** with whole autopilot runs and the human-like bot.

The secret bosses (plan 72) can be built at any point, since they can live in area 3 until step 2 is done.

## 13. What I need you to decide
The rest I'll pick and show you, as before. These four change everything after them:
1. **Is the other side a drained sea with a harbour town?** Or somewhere else?
2. **Is the giant a harbour worker** trying to pull people up by hand? You left what it is open.
3. **Does she come along,** solid, for the whole area?
4. **The ending:** they jump, she goes up past him, the sea comes back, and the Stranger holds the wound open so they can get home.

## 14. Choices I made without asking (change any)
- Area 4 comes after talk 3, and talk 3 stays exactly as plan 69 has it.
- The three rules (sinking, offers, the heave) and which act each is in.
- Falls still happen here, and she's the one who carries them.
- All five on the stage only in the last fight.
- The Stranger comes up on his own and sees the town before the last fight.
- The rival arrives in act 3, not earlier.
- Levels 21, 23 and 25.
- All names are stand-ins.

## 15. Pictures worth asking you for
Not needed yet. When section 13 has a yes, these three would help most, in the same style as your painting of area 3:
- The area view: a drained sea floor at night lit from a glowing crack in the ground, wrecked boats, a harbour town on
  the far edge, and a hill on the horizon that is really a kneeling giant's back.
- Talk sheets for the Pilot and the Host.
