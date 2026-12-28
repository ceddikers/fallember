# 82 · Area 5, acts 2 and 3, written again: the Small Hours (2026-12-25)

The user, in order:
- "area 4 is done so its ok, area 5 act 1 is done so lets build seriousness from act 2 onwards until the end, i want some epic COOL anime fights"
- "i want enemies like akatsuki from naruto, organization xiii from kh2, like a group of enemies that are kind of like related but all have their own unique thing they do and they're all indiviudally strong. not like copying those but that kind of idea [...] def get it going in acts 2 and 3 of area 5"
- "like the bleach captains etc. i dont want these all to be pirates tho like i want all super unique and fun fights / no like "postman" jobs more like cool fights like the ??? fight"
- "like the one piece captains and marines, but also like the warlords of the sea, just strong, semi related and same purpose, but all inidviduals in their own right"
- "these are among the bosses and secret bosses btw / they dont alllll have to be related"

**Built 2026-12-25, overnight, verdict pending.** What differs from the text below: Iris's fight is on `prisma*.js` files; every common enemy's hits have a short wind-up in front and a third rhythm; the songs are "Two O'Clock" and "Nothing Left to Drink" (Brack), "Four O'Clock" and "Hold This" (Nell), "From the Top" and "The Second Half" (Odile), "I Did Write" and "Excuse Me" (Otto). The Shelf is inside the lighthouse, not in a cave, because stops are drawn over their act's own background. Not done: the Three Pots cards. The build is described in docs/changelog.md, small-hours-2026-12-25.

**This replaces plans 76 and 77 for acts 2 and 3.** (An earlier version with black-sailed raiders is in docs/shelved/area-5-black-sails.) Act 1 stays exactly as it is. Being built overnight, 2026-12-25. Every number is a first guess for the bots.

**How to read a move:** the hits it has, then when each one lands, in seconds after it starts moving. Where there are two or three versions, it picks one each time and never the same one twice running. "Wild" means the order of who gets hit is random and it can stay on one fighter.

---

## 1. The Small Hours

**Six people who died, and aren't having it.** Each was the strongest there was at one thing. None of them will get on the boat and go across. They want to go home.

In nine years only one person has ever come back. She came back in a sword, and she's sitting on your deck eating a biscuit. **So it can be done.** They'd like to know how. If it can't be told, they'll take it out of her.

That's the one thing they have in common. They don't live together, they don't dress alike, two of them can't stand each other, and they'd each give you a different reason.

| Hour | Name | The one thing | Where you fight them |
|---|---|---|---|
| **One** | **Odile** | She plays people | Act 2, secret boss |
| **Two** | **Brack** | Salt | **Act 2, the boss** |
| **Three** | **Otto** | He's the one in the water | Act 3, secret boss |
| **Four** | **Nell** | How much things weigh | **Act 3, the boss** |
| **Five** | **Gunnar** | He hits things | Area 6 |
| **Six** | **Hester** | She's seen over the top, and she came back down | Area 6, the boss of act 1 |

**What they share, and nothing else**
- **A number.** The hour each one died. It strikes when they turn up: once for Odile, four times for Nell. You learn to count.
- **A mark.** One thin gold clock hand, worn wherever they like: a hairpin, a tie pin, stuck through a coat, on a string round an ankle.
- **When they turn up, every lamp in sight goes out,** and a clock face as big as the sky swings its one hand round to their hour behind them. Then their name. (`js/foes/hours-kit.js`. It's about three seconds and it's the same for all of them, so it means something the second time.)
- **When you beat one, they sleep.** None of them has shut their eyes in nine years, because they think that's how it gets you. They sit down, or they fold up where they are, and they're asleep. Nobody dies. It's the only time any of them looks peaceful.
- **The Minutes** (section 4). Tall, white, blank-faced things that walk in front of them.

**What happens at six** is that it's morning. In area 6 it is.

### Who they are
| | Who they were | What they want back | How they talk |
|---|---|---|---|
| **Odile** | She ran the best theater in the world and never once came out for the applause | One bow, in front of people | Correcting you. "From the top" |
| **Brack** | A crossing with no wind and forty people on board. He could draw the salt out of the sea with his hands, so they all had water. It had to go somewhere. It went into him | A drink of water | Very dry. Hardly at all |
| **Otto** | There were two brothers, and the ice broke. One got out. He won't say which | His brother. He's right there | Beautiful manners on top. The one underneath doesn't talk |
| **Nell** | The strongest person who ever lived, a hundred and fifty centimeters tall. She's never picked anything up without breaking it | She had a cat | Tired and polite. "I don't want to hurt you. I'm just not very good at not" |
| **Gunnar** | A wave took his boat, with his son in it. He's been hitting the sea ever since | He knows he can't | Doesn't |
| **Hester** | The first one who ever got to the top. She looked over. She came back down | She won't say what she saw | Kindly. That's the frightening part |

**What they think of each other.** Odile thinks Brack has no presence. Brack has never noticed. Otto writes everybody letters. Nell isn't allowed in Odile's theater again. They're all a bit afraid of Hester, and Gunnar isn't, and she likes that.

---

## 2. What that does to acts 2 and 3
- **The town isn't what you fight any more. It's what you're protecting.** The Stallholder, the Fire Chief, the Shipwright, the Net Mender, the goose and the cats all live here still. They're out of the fights.
- **Lamps on, lamps off.** Events, shops, camps and talks have the lamps on: the warm town that's already built. **Fights have the lamps out:** a thousand dark boats, stars, and his sister at the left edge of the stage, lit up like a window, because she can't put herself out. Long shadows run away from her. Whatever's coming walks into her light from the right.
- **The Raft has champions,** and they're the elites of act 2. They want to see how good you are before they let you stand near the edge tonight. They're nothing to do with the Small Hours.
- **The lighthouse has been dark for nine years,** and things have moved in. Those are act 3's elites. Also nothing to do with them.
- **The Keeper isn't a boss any more.** He's on your side of the room, winding the crank, while Nell comes up the stairs. (His old fight stays in the files.)
- **The Two Admirals aren't either.** They're two people giving opposite orders until something walks in across the water that isn't interested in either.

| | Boss | Secret bosses | Elites |
|---|---|---|---|
| Act 2, the Raft | **Brack** | **Odile**; the Model Maker; the rival, duel 4 | The Kite Fighter, **Marit**, **the White Rider** |
| Act 3, the lighthouse | **Nell** | **Otto**; the Lodger | The Shadow Player, the Glassblower, **Iris** |

### 2a. What lamps out looks like
- The town that's built, with every lamp and window dark, a cold blue-black sky full of stars, and the water like black glass.
- **She's the only lamp there is.** She stands at the left edge of the stage and everything's lit from there: a circle of warm white with the party in it, and long shadows running away to the right.
- Enemies get a cold rim from the sea and a warm edge as they step into her light. It has to be dramatic and still easy to read. If you ever can't see a wind-up, it gets lighter.

## 2b. Rules for every fight from here to the end of the game

These go on top of docs/enemy-checklist.md and the rules in plan 77 §0. Plan 81 uses them too.

1. **A threat first.** You should be a bit worried when it walks on. Dangerous, strange or beautiful. The joke is never who they are, what they carry, or how their finisher ends.
2. **The people can be funny. The fights aren't.** Jokes belong to our seven, in talks, at camp and in events. They get fewer as we get closer to the end, and they never stop.
3. **One picture each.** Every elite and boss has one moment you'd put on a poster. It's written down for each of them below as **The picture.** If a move doesn't build toward it or away from it, it's cut.
4. **The body does it.** They run up walls, vault, turn over in the air, land, skid. Anime is movement. Effects come after.
5. **The place joins in.** Masts come down, the sea opens, sand stands up. Whatever gets broken stays broken until the fight's over.
6. **It builds.** An elite's finisher has about 3 seconds before the first hit and a boss's has 5 to 6, with something growing the whole time. One idea each, and the big thing goes through the middle of the row.
7. **The camera** goes in on the quiet beat and is wide again half a second before each hit. One distance for a whole move. Nobody skips about.
8. **Wild hits are never closer than 0.45 s** when they're on different fighters. Hard comes from uneven gaps, not from blur.
9. **The answer.** Block every hit of a boss's ultimate clean and the party's counter is made for that boss: all three go back at them through whatever they just made. It's the counter we have, with its own picture. One line for each boss below.
10. **No mouths, no waiting still to bait a press, no countdown on the target.** As ever.

---

## 3. The four, move by move

**All of them:** the arrival above; two halves; an ultimate at 15% with 5 to 6 seconds of build-up, one idea, and a big thing that goes through the middle of the row; a clean block of the whole ultimate gives the party a counter made for that boss; two songs; a card; a gift the first time.

### 3.1 Brack, two o'clock (`brack`, then `brack2`): act 2's boss

**The look.** Very tall and very thin, sixty or so, barefoot. Long white hair, stiff with it. A long dark blue coat hanging off one shoulder, and **the other arm, from the shoulder down, is salt:** white and faceted, half see-through, with light in it. White crust on his feet and along one side of his face. In his good hand, the handle of a sword, with no blade. The gold clock hand is stuck in the salt of his shoulder.
**Shapes:** hard, flat, white, broken edges against black water. He's the only thing in the area with straight lines in it.

**Where:** the canal, lamps out. In the second half the whole canal goes white and flat and you can see every star in it. You're fighting on top of the sky.

**Rule 1, the blade breaks.** He puts the handle in the water and draws a sword of salt out of it. **Block a heavy one clean and it shatters.** Until his next turn he's got nothing in his hand and everything hits him a third harder. Then he draws another, and it's a different shape.
**Rule 2, crust.** Anything of his that you don't block clean leaves salt on you, one step, up to three. Each step makes your next turn come later (6%). **A clean block cracks a step off, and the bits go in his face** (a little damage). Trade can hand it to somebody else.

| Move | What you see | Hits and timing |
|---|---|---|
| **Draw** | Down on one knee, the handle in the water, and up: the blade grows as he pulls and it's the same movement as the cut | 1 heavy: 0.95 / 1.4 / 1.9 |
| **Long Shore** | The point drags along the floor. A row of white spikes stands up behind it, one after another, and it's coming to you | 3, wild: 0.9, 1.5, 2.0 / 0.9, 1.4, 2.3 |
| **Brittle** | Three cuts. The blade breaks on you each time, and each time it grows back longer | 3, wild: 0.7, 1.4, 2.4 / 0.7, 1.2, 2.2 |
| **Walk on It** | He steps off the edge. The water goes white under each foot. He runs round behind you on it, up the side of a wave that's gone hard, and off the top | 2, from behind: 1.2, 1.7 / 1.2, 2.1 |
| **Handful** | Throws a handful straight up. It comes down as needles, as long as your arm | 4, wild: 1.1, 1.6, 2.1, 2.8 / 1.1, 1.75, 2.2, 2.7 |
| **Through It** | He lifts a wall of water with the bad arm, and it stands there, and he comes through it | 1 heavy: 1.5 / 2.1 |

**Half: LOW TIDE.** He looks at the handle. He drops it in the canal. It goes white from where it went in: the water, the ropes, the boats, a wave halfway through breaking. It's completely quiet. The salt goes up his neck and down the other arm, and out of his back, like a great broken fan. **From here he doesn't need a sword. All of it's his.** Crust comes on in twos. He walks on it like it's his own floor.

| Move | What you see | Hits and timing |
|---|---|---|
| **Pillars** | He stamps. Columns come up under people, and he's already running along the tops of them | 3, wild: 1.0, 1.6, 2.1 / 1.0, 1.45, 2.3 |
| **Both Arms** | They grow into blades past the elbow. He turns, and doesn't stop turning | 5, wild: 0.7, 1.2, 1.65, 2.4, 2.85 / 0.7, 1.15, 1.9, 2.35, 3.1 |
| **Left Behind** | He goes, and there's a salt Brack still standing where he was, in the middle of a swing. It cracks. He's on your other side | 2: 1.0, 1.6 / 1.0, 2.1 |
| **On His Knees** | A long slide across the mirror, one arm trailing, and it's growing the entire way. By the time it gets to you it's the length of a boat | 1 heavy: 1.4 / 1.9 / 2.4 |
| **White Out** | He claps. Salt dust, everywhere. You can see the coat, and then you can't | 3, wild: 1.1, 1.7, 2.5 / 1.1, 2.0, 2.5 |

**Ultimate at 15%: DEAD SEA.** One idea: *he stops a wave over the town, and then he breaks it on you.*
**The picture:** a white wave as high as the masts, curled over the roofs, not moving, with the moon shining through it and one man standing at the top.
1. **0 to 5.6 s.** He puts his palm flat on the ground. A crackle runs out from it to the edge of the sky. Behind the roofs the sea gets up. It goes on getting up. It comes over the town with its whole weight, and he looks at it, and closes his hand. **It stops.** You can hear a sail, somewhere, that didn't. He walks up the inside of it to the very edge.
2. **5.9, 6.5, 7.4, 7.9.** One heel. A crack runs. Pieces the size of boats come off the edge of it (4, wild).
3. **9.0.** The rest. It comes over the row like a ceiling. Everyone.
4. **10.6.** He's been riding the last piece down. It's a blade as long as a mast, and it comes through the middle. Everyone. 6 hits.

**The answer:** all three go up the broken pieces while they're still in the air.
**Fall:** the salt comes off him in sheets. There's a thin old man in a wet coat. "Is there any water?" Celestia finds a cup. He drinks all of it, and he's asleep before he's put it down.
**Songs:** "Two O'Clock" (low strings, a struck glass, and a lot of room), "Low Tide" (the same tune on a glass harmonica sound over full strings).

### 3.2 Nell, four o'clock (`nell`, then `nell2`): act 3's boss

**The look.** She comes up to Sophie's chin. Solid, freckled, strong bare arms, bare feet, brown hair tied in two short bunches with string, a big gray sweater with the sleeves pushed up and a hole in one elbow. The clock hand hangs on a string round her ankle. **Every step she takes leaves a crack.** She's no weapon. She picks up whatever's there.
**Shapes:** she's the smallest thing on the stage and everything round her is enormous.

**Where:** the lamp room, with the storm outside.

**Rule 1, what you weigh.** Her left hand makes things light. Her right hand makes things heavy. You can see which: dust goes up off you, or it goes down. **A hit you don't block clean changes you.**

| | Your turn | Your hits | What you look like |
|---|---|---|---|
| **Light** | Comes 15% sooner | A fifth weaker, and hers throw you further | Your feet don't touch the floor. Everything loose floats |
| **As you were** | | | |
| **Heavy** | Comes 15% later | A third stronger | You've gone into the boards up to the ankles |

A clean block keeps you as you are, whatever that is. So sometimes you want it to hit you. Trade isn't here: this one's about who you'd like to be heavy.
**Rule 2, the light goes round** (the act's rule, as built).

| Move | What you see | Hits and timing |
|---|---|---|
| **Sorry** | She walks up to you and gives you a push. That's all. You go across the room | 1 (heavy hand): 0.8 / 1.3 |
| **Whatever's There** | She pulls a piece of the stairs off the wall like a biscuit, turns round with it once, and lets go of it at the end | 2: 1.0, 1.6 / 1.0, 1.9 |
| **Up You Go** | A tap under the chin with one finger (light). She jumps after you, no hurry, and brings you back down | 2 on the same one: 0.9, 1.9 / 0.9, 2.4 |
| **Off the Ceiling** | She drops *up.* Her feet hit the roof. Then she remembers that she's heavy | 1 heavy, and the floor jumps under everyone: 1.5 / 2.1 |
| **Stamp** | One foot. The floor's a drum and you're all on it | 1 each, wild, as you come down: 1.0, 1.5, 2.2 / 1.0, 1.8, 2.2 |
| **Skipping** | She's got the clock's chain, with the two-ton weight on it, and she's turning it like a rope | 4, wild: 0.9, 1.5, 2.1, 2.6 / 0.9, 1.5, 1.95, 2.8 |

**Half: SHE GETS IN.** This is the scene that was in the Keeper's fight, and it's better here. Nell's put a hole in the wall and the tower's started to lean. You can see all those boats through it. His sister looks at the lens, and gets in, and shuts the door. **It's morning in there.** The Keeper hangs on the crank with his whole weight and it turns.
- From here every hit from the lit place counts double **and burns a bit more of her** (`Bank.story.a5Light`, exactly as built).
- **And now Nell's trying to get to the lens.** She isn't angry with you. You're in the way.

| Move | What you see | Hits and timing |
|---|---|---|
| **Lean on It** | She puts one shoulder to the wall. The lighthouse goes over. Everything in the room slides, you included, and she's standing where you're sliding to | 3, wild: 1.2, 1.8, 2.3 / 1.2, 1.7, 2.6 |
| **Feather** | She makes herself light. She's gone up off one toe, off the lens, off the rail, off your head, and then on the last one she isn't light | 4, wild: 0.8, 1.3, 1.8, 2.7 / 0.8, 1.25, 1.7, 2.9 |
| **The Big Bell** | The fog bell off the roof, upside down, over one of you. She knocks | 2: 1.1, 1.8 / 1.1, 2.2 |
| **Both Hands** | Light in one, heavy in the other, and she claps them together with you in between | 1 huge: 1.7 / 2.3 |
| **Mind Out** | She throws a ship at you. There was one on the rocks | 1, everyone: 2.0 / 2.6 |

**Ultimate at 15%: HOLD THIS.** One idea: *she picks up the lighthouse and hits you with it.*
**The picture:** a very small woman, up to her knees in the rock, holding a lighthouse over her head, lit, with the beam going right across the clouds.
1. **0 to 5.8 s.** She goes out of the hole in the wall and you hear her land. It's quiet. There's a creak. A long way down, she's got her arms round the bottom of it. She puts her cheek against it. The rock goes first, in rings. Then it moves. **The floor tips and all of you go out over the rail,** and there it is, coming up out of the sea with its roots on, four hundred and thirteen steps of it, and the light's still on, swinging across the sky.
2. **6.1, 6.9, 7.4.** What was in it falls out: the clock weight, the kettle, the stairs (3, wild).
3. **8.6.** She swings it. It's slow, like a tree coming down, and the light goes over your faces just before it does. Everyone.
4. **10.8.** Then straight over her head and straight down. Everyone. It stops a hand's width short of the rock, because she's **careful,** and the wind of it does the rest. 5 hits.
5. She stands it back up. She looks at it. She turns it a bit. **It's crooked from then on, in every scene, for the rest of the game.**

**The answer:** they run up the lighthouse while she's holding it.
**Fall:** she sits down with a bump that opens the floor. She says sorry about the stairs. A real cat (one of the forty: it stowed away) gets in her lap. She holds both hands up in the air so as not to touch it. It goes to sleep, and after a bit so does she, with her hands still up.
**Songs:** "Four O'Clock" (a music box, and then something very large playing the music box's tune), "Hold This".

### 3.3 Odile, one o'clock (`odile`): act 2's secret boss

**The look.** Small and exact, black sleeves that come down past her hands, a high white collar, black hair pinned flat with the clock hand, and a smooth white half mask. She sits on a bar with her legs crossed, a long way up. **Ten threads go down from her fingers.**
**On the end of them, the Understudy:** black lacquer and white wood, a head taller than anyone, four long arms, no face at all. Its joints go both ways. It moves like nothing alive: all at once, then stops dead, and the head arrives last.

**Where:** a theater on a barge. Red curtain, a row of footlights, painted scenery, and where the audience would be there's black water. (Simon goes very quiet when he sees it.)

**Rule, threads.** Any hit you don't block clean **leaves a thread on that fighter,** going up into the dark to her hand. You can count them. **At three, she plays them:** on her next turn that fighter turns round and uses their own attack on a friend. The friend can block it. Four ways out: a clean block snaps one; Trade moves them to somebody else; hitting **her** instead of the Understudy snaps the lot (arrows and spells reach her, swords only when it's down); and a pair move.

| Move | What you see | Hits and timing |
|---|---|---|
| **Places, Please** | It opens like a crab and closes | 4, wild: 0.7, 1.2, 1.9, 2.4 / 0.7, 1.4, 1.85, 2.7 |
| **Backward** | It bends over backward till its hands are on the boards and comes at you like that, blades out of its heels | 2: 1.0, 1.5 / 1.0, 1.95 |
| **Let It Drop** | She lets go. It's a heap of wood on the floor, still ticking. She pulls | 1 heavy, straight up: 1.4 / 1.9 |
| **Change of Scenery** | She flicks a finger. A painted mountain comes down on one of you. A painted sea goes past, and it's wet | 3, wild: 1.0, 1.5, 2.2 / 1.0, 1.8, 2.2 |
| **Your Line** | Three threads go tight. One of you turns round | that fighter's own attack, on a friend |

**Half: WITHOUT IT.** You've broken it. She looks at the pieces. She unpins her sleeves. She steps off the bar, falls, and stops a hand's width above the stage, on her own threads. **Now she's the one on the strings and she's playing herself:** she fights in the air, and she can be pulled any way at any moment.
| Move | What you see | Hits and timing |
|---|---|---|
| **Cat's Cradle** | She draws the threads tight between her fingers, and they're the sharpest thing in the game | 3, wild: 0.7, 1.25, 1.75 / 0.7, 1.15, 1.95 |
| **Flown In** | From the left, from the right, from straight above, always at the end of a swing | 4, wild: 0.8, 1.4, 1.9, 2.7 / 0.8, 1.3, 2.0, 2.45 |
| **Encore** | She plays back the last attack one of you did. Same timing, on you | whatever it was |
| **Trapdoor** | A line of light round your feet, and you're under the stage, and she's waiting | 1 heavy: 1.3 / 1.9 |

**Ultimate at 15%: THE WHOLE TOWN ON STRINGS.** One idea: *she makes a puppet out of the town.*
**The picture:** a giant made of masts and sails leaning in over the rooftops, and one small person in front of it with both arms up.
1. **0 to 5.4 s.** The curtain comes down. There's a knock, from behind it. It goes up, and the back of the theater's gone and it's just the town, and she's got her arms out, and **every rope on the Raft comes up off its hook.** Sails fill. Something behind the roofs gets to its knees, and then to its feet: masts for bones, hatch covers for hands, a lit window for a heart.
2. **5.7** a hand comes down flat. **6.4** it drags back. **7.0** it closes (wild).
3. **8.1** it picks up the stage and tips it.
4. **9.3, 9.8** she runs down its arm on a rope, sleeves streaming (wild).
5. **11.4** She shuts both hands and pulls, everything comes apart at the same moment, and the whole of it falls through the middle of the row. Everyone. 7 hits.
**After:** silence. Then, one by one, from the roofs, people start to clap. (It's the town. They've been watching.) She doesn't know what to do with her hands. She bows. She's asleep before she comes back up.
**Gives:** **the Black Glove** (keepsake): once a fight, straight after a friend's attack, she makes them do it again at half strength.

### 3.4 Otto, three o'clock (`otto`): act 3's secret boss

**The look.** A neat young man in a black suit, white shirt, a gold tie pin that's a clock hand, his hair parted exactly in the middle, his hands behind his back. He's standing on the sea. **Under his feet, upside down, there's the other one:** the same face, the jacket torn open, hair everywhere, soaked, a long knife in each hand. **They don't move at the same time.**

**Where:** a flat black pool in the rocks, dead calm, with the storm going on all round it and not a drop landing. You're all reflected in it too.

**Rule, look down.** **Nothing the one on top does will hurt you.** Watch the water. The one underneath attacks, and it comes up through the floor. The top one bows, strolls, checks his watch, and points out something of interest somewhere else.
- **Block the last hit of a move clean and you've got hold of a wrist.** You pull, and **the other one's on top now,** blinking, out in the air: everything hits him half again as hard until his next turn, and then he pushes past and goes back under.
- He can use *your* reflection. If it's looking at you, that's him.

| Move | What you see | Hits and timing |
|---|---|---|
| **After You** | He bows. The one under him doesn't | 1: 0.8 / 1.3 / 1.8 |
| **A Short Walk** | He strolls along the row with his hands behind his back. Under him, two blades are dragging, and they come up between your feet | 3, wild: 0.8, 1.4, 2.1 / 0.8, 1.7, 2.1 |
| **It's Raining** | One drop off the end of his finger. The ring gets to your feet, and it's your own reflection that looks up | 1 heavy: 1.4 / 1.9 |
| **A Stone** | He skips one across, very well. A blade comes up everywhere it touches | 4, wild: 0.9, 1.4, 1.8, 2.5 / 0.9, 1.35, 2.0, 2.4 |
| **Handshake** | He holds his hand out. The hand that gets you comes from below, and you're in up to the waist | 2: 1.0, 1.7 / 1.0, 2.1 |

**Half: TURN OVER.** He stops smiling at you with his eyes. He says "Excuse me," and steps off the edge of something that isn't there, **and the whole picture turns over.** The sky's underneath. The sea's overhead with the storm in it. The torn one's standing in front of you the right way up, and he's *fast,* and a long way below, upside down, his brother straightens his cuffs.
- **Now both count.** The wild one hits you, and whatever the neat one does down there happens to you a beat later.
| Move | What you see | Hits and timing |
|---|---|---|
| **No Manners** | He runs on his hands, on his feet, off you | 5, wild: 0.6, 1.05, 1.5, 2.2, 2.65 / 0.6, 1.1, 1.75, 2.2, 2.9 |
| **Second Helping** | A cut. Then the same cut from the other side of the floor | 2 and 2: 0.7, 1.2, 1.9, 2.4 / 0.7, 1.35, 1.8, 2.45 |
| **Up for Air** | He pulls the sea down over himself like a sheet and comes out of it behind you | 1 heavy: 1.4 / 2.0 |
| **Both Say Sorry** | The one up here jumps, the one down there jumps, and they meet in the floor where you are | 2 together, then 1: 1.2, 1.9 / 1.2, 2.3 |

**Ultimate at 15%: BOTH OF HIM.** One idea: *the sea shuts like a book, and you're the page.*
**The picture:** two seas, one the right way up and one upside down, with a line of sky between them getting thinner, and five people in it.
1. **0 to 5.5 s.** They put their palms against each other's through the floor. It goes still. Every ring on the water runs backward. Then the horizon lifts at both ends. The sea overhead's coming down, the sea underneath is coming up, and there's a black ship on each, the same ship, mast to mast.
2. **5.8, 6.3, 7.1, 7.6, 8.6.** The two of them, one from above and one from below, through the row and past each other, trading places (5, wild).
3. **10.4.** It shuts. Everyone.
4. It's dark, and then it opens, and there's just one of him, on his knees, looking down at the water. It's only him in it. Then the water waves. 6 hits.
**After:** "Which one are you?" Sophie asks. He thinks about it for a while. "I'd have to ask." He lies down on the rock with one hand in the water, and there's another hand in it.
**Gives:** **the Hand Mirror** (charm): once a fight, the first hit that would take more than a third of the wearer's health happens to their reflection instead.

---

## 4. The Minutes, and other common enemies

**The Minutes** come in front of the Small Hours: tall, thin, white as a plate, black joints, and a clock face with nothing on it where a face would be. **They fight with the hands off clocks.** They never hurry. You can hear them tick. When one breaks, it stops first, and then it falls to bits.

### Act 2
**1. Long and Short** (`longshort`). One of them, with a long sword and a short one: the two hands of a clock.
- **Rule, you.** It points at one of you, and it only fights that one. From them its hits land properly; **from anybody else they do a third.** It hits the one it picked half again as hard. Swap them out and it has to choose again.
- Moves: **Salute** (1: 0.9 / 1.35), **Long and Short** (the long one's there to be blocked. The short one comes under it: 2: 0.8, 1.15 / 0.8, 1.6), **Past You** (through, and a cut on the way: 1 from behind: 1.2 / 1.7), **Five Past** (5 on the same one: 0.6, 1.05, 1.5, 1.95, 2.7 / 0.6, 1.1, 1.55, 2.2, 2.65).

**2. The Spindle** (`spindle`). Taller than the others, thin as a rail, winding. White thread's wrapped round it from neck to knees, and it fights with a long black spike with the end of the thread through it.
- **Rule, cut them out** (the Net Mender's, as built). A wrapped fighter can only guard. A sword aimed at the wrapped friend cuts it, does no damage, and gives them both 1 Focus.
- Moves: **Wrap** (the spike goes past you, round you, and back: 1: 1.0 / 1.5), **Needlework** (straight in and out: 3, wild: 0.7, 1.2, 1.95 / 0.7, 1.45, 1.95), **Wind In** (reels in whoever's wrapped, on to the point: 1 heavy: 1.3 / 1.8).

**3. The Rank** (`rank5`). Six of them in a line behind tall white shields with one long hand on each. One enemy, one health bar.
- **Rule, tick.** Far, middle, near. Every turn they take one step, all together, **and how close they are is how many spears reach you: 1, 3, then 5.** A heavy hit, a filled stagger bar or a pair move pushes them back one.
- Moves: **Tick** (a step, and the spears: 1: 1.0 / 3, wild: 0.9, 1.4, 2.1 / 5, wild: 0.8, 1.3, 1.8, 2.5, 3.0), **Roof** (shields up. Nothing from above does anything until their next turn), **Out of Step** (one of them comes over the top: 1 heavy: 1.3 / 1.9).

**4. The Albatross** (`albatross`). A real one, three and a half meters across. It isn't on anybody's side. It always comes with somebody else.
- **Rule, leave it alone.** You can't aim at it. **Anything of yours that hits the whole row catches it.** The first time, your critical hits stop for the fight. The second, healing does half. Leave it be for three rounds and it comes down beside whoever's worst hurt, and that fighter goes next.

### Act 3
**5. The Lamp Moths** (`lampmoths`). Kept as built.
**6. The Clockwork** (`tinsailor`'s rule, new body, `tickman`). An old Minute, brass ribs showing through the cracks, and a great key turning in its back.
- **Rule, it runs down** (as built). Moves: **As Many As It's Got** (5 cuts down to 1, and the gaps get longer), **Quarter Turn** (everything above the waist goes right round while the legs keep walking: 2: 0.8, 1.3 / 0.8, 1.7), **Strike the Hour** (1 heavy: 1.4 / 2.0).
**7. The Morays** (`morays`, the Puffins' rule). Real ones, as thick as a leg, brown and gold, in the holes in the rock.
- **Rule, holes** (as built). Water runs out of the one that's next. Moves: **Strike** (1: 0.7 / 1.1 / 1.5), **Change Holes** (3, wild: 1.2, 1.7, 2.3 / 1.2, 1.9, 2.4), **All of Them** (4, wild: 0.8, 1.3, 1.8, 2.6).
**8. The Wrong Light** (`wronglight`). Something tall in the dark, holding up a kind yellow light, like somebody waiting up for you. It's been putting ships on these rocks for nine years. When the light swings, you see what's holding it: thin, wet, black, too many joints.
- **Rule, two lights.** While it's there, there are **two** lit places in the turn order. One's real. **Act in the other and it's there first:** one hit before your attack. You can tell them apart: its light's yellow and goes round the wrong way.
- Moves: **This Way** (you're looking at the light. The arm comes from beside it: 1: 0.9 / 1.5), **Swing** (the light goes behind you and all the shadows come round: 2: 1.0, 1.5 / 1.0, 1.9), **Timbers** (half a dead ship comes down the rocks: 3, wild: 1.1, 1.7, 2.3 / 1.1, 1.6, 2.5).

---

## 5. The elites (nobody's Hours)

**The Kite Fighter** (`kitefighter`, kept). The dragon goes black and gold, with a light inside it. Nothing else changes but the finisher: see below.
- **THE DRAGON COMES DOWN** (instead of Every Kite in Town), if there's time.

**Marit** (`marit`, new). Long-legged, brown arms, a white streak in black hair, a long red scarf that's always moving. Folded flat on her back: **four blades, each as long as she is, on one hub.** It opens with four clicks.
- **Rule, it comes back. The star has its own place in the turn order.** She throws it, and there it is on the strip, coming round with everybody else. While it's out she's got her feet and a short knife, and everything hits her a third harder. **Block it clean when it comes back and you've knocked it off its line:** next time round it's coming for her.
- Moves: **Open** (one full turn of her whole body, and it goes out flat over the roofs, through the row on the way: 2, wild: 1.0, 1.6 / 1.0, 1.95), **Coming Round** (the star's own turn, from behind: 1: 0.9 / 1.4, or 2: 0.9, 1.5), **Catch** (straight up a mast, takes it out of the air, lets it turn her over, brings it down: 1 heavy: 1.5 / 2.0), **Long Legs** (a cartwheel that doesn't stop: 3, wild: 0.6, 1.1, 1.8 / 0.6, 1.3, 1.75), **Hub** (holds it by the middle, spinning, and walks: 4, wild: 0.8, 1.3, 1.8, 2.5).
- **Finisher at 30%: EVERY MAST IN SIGHT.** *She cuts down the town and runs along it as it falls.* 0 to 3 s: she turns three times with it, each wider and lower, and lets go. It goes right round the edge of the town, small and quiet, and behind it one mast after another starts to lean. 3.2, 3.9, 4.9 (wild) they come down across you. She's on the last one, sprinting. She jumps, and the star arrives under her hand. (One slow second against the stars.) 6.3, 6.8, and then straight down through the middle like a saw through a table. Everyone (8.0). 6 hits.

**The White Rider** (`whiterider`, new). White armor, and you can't see where the horse stops. It comes over the water at a gallop and doesn't leave a ripple. **A lance five meters long.** It's been winning this for longer than there's been a town.
- **Rule, stand your ground** (the Jouster's, as built). Every other turn, in a dead straight line, and everybody can see it coming. **Block it clean and the lance shatters,** and it's got a sword and no run-up until it comes round again: half as much again from everything.
- Moves: **Tilt** (1 huge: 1.6 / 2.0 / 2.5), **Over the Top** (the horse goes over the whole row, and the lance doesn't: 1: 1.9 / 2.4), **Wheel** (sword, rearing, hooves: 3, wild: 0.7, 1.2, 1.9 / 0.7, 1.45, 1.9), **At a Walk** (it walks through you: 2: 1.0, 1.6 / 1.0, 2.0).
- **Finisher at 30%: THE LAST HUNDRED METERS.** *One charge, from the horizon.* It rides away until it's a white dot. It turns. 0 to 3.4 s: you can feel it in the boards. Everything it passes gets blown flat. There's a second one, and a third, every tilt it ever won, riding alongside it. 3.6, 4.2, 5.0, 5.5 (wild) they go through. 6.9 it does. Everyone.

**The Shadow Player** (`shadowplayer`, kept). The rabbit's shadow becomes **a stag** and the snail's **a snake**, same timings. **The Glassblower** (`glassblower`, kept).

**Iris** (`iris`, new). No color in her at all: white robes in layers, white hair to the waist, and **a long three-sided sword cut out of the edge of the great lens.** The lamp left this tower nine years ago. A bit of its light was still going round inside the glass. This is that.
- **Rule, the color's the clock.** From the lit place **she comes apart into seven of herself, one in each color, and every color has its own moment. It's always the same one.** Red's first and violet's last. She uses some of them and not others, so it's always new and you can always read it. Each has a note, up the scale.

  | Red | Orange | Yellow | Green | Blue | Indigo | Violet |
  |---|---|---|---|---|---|---|
  | 0.8 | 1.3 | 1.8 | 2.3 | 2.8 | 3.3 | 3.8 |

- Moves: **Split** (3 of the seven, wild), **Full Width** (5 of the seven, wild, from both sides and above), **White** (not in the light: 1, very quick: 0.55 / 0.95), **Behind Glass** (into one pane and out of another behind you: 2: 0.9, 1.4 / 0.9, 1.8), **Nothing Left** (she takes the color out of somebody. The light does nothing for them for two turns: 1: 1.1 / 1.6).
- **Finisher at 30%: SEVEN.** *A rainbow with a swordswoman running along each color.* 0 to 3.2 s: the lens swings round and stops on her back, the beam goes in white and comes out in front in seven bands right across the room, and in each there's somebody drawing a sword. 3.4, 3.9, 4.4, 4.9, 5.4, 5.9, 6.4, one rising scale (wild). All seven walk back into one, and there's only white. Everyone (8.4). 8 hits.

---

## 5b. The fights that were there already

### 5.1 The Model Maker (kept, colder)
The fight, the bottle and the ultimate stay (plan 77 §6.2). It's the strangest idea in the area: you go into the bottle, and her eye's the moon. **What changes is that she stops being fussy and starts being frightening.**
- She's as quiet as she was, and she's sure. She's been taking boats off the sea for years, before the dark can have them. She has four hundred of them on her shelves, safe, with everybody aboard. **She thinks it's a rescue.** She's got a bottle with your boat's name on it because she knew you'd be along.
- **Fleet** (twelve toy ships that do 1 damage each) becomes **Line of Battle:** one line of tiny warships turns side on, and every gun's real. 5, wild: 0.8, 1.3, 1.75, 2.5, 3.0.
- **Making It Nice** (cotton wool, a plaster iceberg) becomes **Weather:** a drop of ink is a storm for a round. A pinch of salt is hail. A match is the sun, very close.
- The white coat with drawers in becomes a long pale one, sleeves pinned back, the seven lenses in front of her eyes. No whispering jokes. She just talks quietly.

### 5.2 Duel 4: the rival, with nothing (`rival4`, moves changed)
**He asks for it on the night of the dance.** He's noticed what nobody's saying: there's less of her than there was. He gave up his own fire in area 3. He knows what a sword's like when it goes cold in your hand, **and he knows whose fire is in Ash's.**

He doesn't say any of that. He says, "Put it out." Then he says it isn't a real fight if one of them's cheating.

- **Ash alone, and his sword's cold.** No flame on it, no Heat, no fire in any of his moves. Every attack he has still works. **They just look like what they are:** steel, breath, cloth, sparks when the blades meet. The rival has the same: an ordinary sword he sharpens himself, and no lightning.
- **It should be the best plain swordfight in the game.** No effects to hide behind. So everything's in the bodies: weight, footwork, blades sliding down each other to the guard, a shoulder, a foot on the flat of the sword.
- **Where:** as built, one roof at a time, one camera distance. The rule (keep up) stays and it's gentler. The town's lit below them, and there's the band.
- **Moves kept:** Mind the Gap, Washing Day (three cuts through hanging sails, by the shadow), Down the Sail, Same as Last Time, Your Left Foot. **Out:** Pie, and An Apple (apples belong to somebody else).
- **Moves new:** **Hilt First** (pommel, elbow, and the cut on the way out: 3: 0.55, 0.9, 1.5 / 0.55, 1.05, 1.35), **Bind** (the swords lock and slide, and they're face to face, pushing: one long press, held and let go, then 1), **Elbow** (his sister's move. He's been watching her teach it: 1: 0.7 / 1.1).
- **At a quarter: ONE CUT,** on top of the tallest mast, as built. One press.
- **After:** he helps you up, whoever won. He looks at Ash's sword, which is still cold. "Works fine without it," he says. Ash doesn't say anything. Then it lights again by itself, down below on the deck she's waving at them.
- **Why it's here:** in the last scene of the game Ash has a cold sword in his hand. This is the only person who could have told him it'd be all right, and this is how he'd say it.
- **Gives:** the whetstone, as built.

### 5.3 The Lodger (kept, colder)
The board, the pieces, the rule and MATE IN TWELVE all stay. **She stops lying on a sofa.**
- A throne made out of wrecks. A long coat in black and white squares that trails down the steps behind her, hair up with two black pawns through it. She's the best there's ever been, she's been down here nine years, and she's looking at you as if you might be worth getting up for.
- **The pieces are warriors,** not wooden toys: black driftwood and white whalebone, each half as tall again as you, each with a real weapon. The knight's rider has no face.
- Touch Move and Gambit stay. She does them with one finger and doesn't smile.
- **SHE GETS UP** is the same moment as before, and it should be the best one in her fight: every piece on the board turns round and kneels.

### 5.4 The stops
**Act 2 keeps:** SWAPS ONLY, OVER AND UNDER, WRONG BOAT, THE CATS' BOAT, THE BEST MAN, THE LAST CHAIR. The town with its lamps on is allowed to be happy. **Out:** OFF THE TOP.
**Act 3 keeps:** NOT LIT, FOUR HUNDRED AND THIRTEEN, TWO CUPS, WASHED UP, THE SPARE ROOM, STORM GLASS. **Out:** PUFFIN POST.
**New, act 2: THE EMPTY MOORING.** A square of black water with boats on every side, and four ropes hanging in it, cut. Somebody's put a plate of food on the edge. Tie a lamp to one of the ropes, ask whose it was, or coil the ropes up.
**New, act 3: THE SHELF.** A dry cave at the bottom of the stairs, and somebody's put up a shelf. Forty-one lamps, clean, in a row, each with a boat's name scratched in the brass. Light them and stand them along the rocks, take the oil, or look for one with a name you know.
Both are for after the fights are in.

---

## 6. The scenes

Everything in plan 76 that isn't in this table stays as it's built.

| # | Scene | What happens |
|---|---|---|
| 6 | **That's not it** (`a5Lamps`) | Kept, first half |
| 6b | **Lamps out** (new) | They're eating. A bell, a long way off. Once. Everybody at the table stops. The woman who asked if they'd eaten puts her hand over the lamp. **Then the lamps go out,** from the far end of the town, boat by boat, coming toward you about as fast as somebody can run. Black. Stars. And his sister, in the middle of it, lit up like a window. "Sorry," she says. "I don't know how you turn it off." Ash puts his coat round her. It comes out through the buttonholes |
| 9b | **The meeting** (new, after the camp) | Not your boat. Flat black water, no land. Six people standing in a ring on it, each at their own place on a clock. You can only see the gold. They're talking about her. They don't agree. **If you've already beaten one of them, they aren't there,** and somebody asks where they've got to |
| 10 | **Two orders** (`a5Hats`, rewritten) | The admirals are giving opposite orders, as they've done for nine years: hide her below, or put her at the top of the mast. She's standing right there. **Then it strikes. Twice.** The canal goes white from the far end, and somebody's walking up it |
| 11 | **Cast off** (`a5Cast`) | Same picture, same press. They untie because four more of those are still out there, and a thousand boats are harder to find than one town. And because they saw that he could be beaten |
| 12 | **Rocks** (`a5Rocks`, first half) | There's a light. Yellow, steady, dead ahead. Tess steers for it. The rival's up the mast, sick as a dog, yelling. "It's MOVING! Lighthouses don't MOVE!" Then lightning, and the real one's right on top of them, black |
| 15 | **It's my size** (`a5Size`) | As built, until she says she'll do it. The Keeper has his hand on the crank. **It strikes four.** Somebody very small's standing in the door. She's out of breath. "There are a lot of stairs," she says. She's looking at the lens |
| 17 | **One turn** (`a5Turn`) | As built. Then the last thing the beam goes over, right out at the edge, is somebody standing on the sea by herself. She doesn't put her hand up in front of her eyes. She nods. **It's the first time you see Hester** |

---

## 7. Gear, cards, songs
- **Brack gives** what the Admirals gave, with new names and the same effects: **Brittle** (Simon: a rapier of salt that grows a bit with every hit: each hit of an attack does 10% more than the one before) and **the Cup** (Celestia: her heals reach the bench).
- **Nell gives** what the Keeper gave. He hands Sophie **the Crank** himself. He says it did more good tonight than in nine years.
- **Odile** and **Otto:** the Black Glove, the Hand Mirror (section 3).
- Materials, the smith's list, boons and boat parts stay.
- **Cards:** the ones that are out stay in Three Pots. New cards need the other session's files, so they're listed here for it: Brack, Nell, Odile, Otto, Marit, the White Rider, Iris.
- **Songs:** two each for Brack and Nell, one in two parts each for Odile and Otto, one each for Marit, the White Rider and Iris.

## 8. What the engine needs
| Need | How big |
|---|---|
| The arrival: lamps, the clock, the name. The mark. Falling asleep | Medium, once (`hours-kit.js`) |
| Lamps out, and light from the left | Medium |
| A thing on the turn order that isn't a fighter (the star) | Medium |
| Threads, and one of yours attacking another | Medium |
| Light and heavy | Small: turn speed and damage, and how they stand |
| A field that turns white, one that turns over | Medium, painted once each |
| Color offsets | Small |

## 9. Order
**The game always works.** Each new enemy goes in the list when it's finished, and the old one comes out the same day. Nothing's deleted.
1. The kit. 2. Brack. 3. Marit, Iris, the White Rider. 4. Nell. 5. Odile, Otto. 6. The Minutes and the rest. 7. Scenes. 8. Songs, gifts. 9. Balance with whole runs. Then area 6.

## 10. Choices I made without asking (change any)
- Six of them, not ten or thirteen: every one gets a whole boss fight. There's room at seven and eight if you want more.
- They want his sister because she's the only one who's ever come back. That makes them wrong, and not stupid.
- Beating one puts them to sleep. Nobody dies.
- The Keeper and the Admirals stop being bosses. You'd just fought for them.
- Marit, Iris and the Rider are nobody's. So are the Model Maker, the Lodger, the rival, the shadows and the glass.
- The Postman, the Castaway, the Fire Chief, the Shipwright and the rest are out of the fights for good.
- Nell leaves the lighthouse crooked.
