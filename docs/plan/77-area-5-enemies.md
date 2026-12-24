# 77 · Area 5's enemies and bosses, move by move (2026-12-24)

Goes with plan 76 (the area). Fifteen common enemies, nine elites with finishers, three act bosses, three secret bosses and duel 4.
**Where it stands (2026-12-24): all of it is built and in the game, verdict pending.** Fifteen commons, nine elites, three bosses, three secret bosses and duel 4, balanced with the gear a player has by then
(js/area5.js; measure with `ACT=14 ROAD=1 node tools/seabal.js 30 "Model Maker"`, and don't use tools/solo.js or play.js for a party fight: they leave out what a full party adds to an enemy).
Play any of them from `tools/area5.html`. The weak spots are listed in docs/open-verdicts.md.

Names are stand-ins. The three act bosses and the three secret bosses are drawn, standing and in one move each, and the nine
elites and fifteen common enemies are drawn standing (tools/area5looks.html, docs/look/foes/area5/).
Every number is a first guess for the bots to correct.

**How to read a move:** the hits it has, then when each one lands, in seconds after it starts moving. Where there are two or three
versions, it picks one each time and never the same one twice running. "Wild" means the order of who gets hit is random and it can stay on one fighter.

---

## 0. Rules for everything here
From docs/enemy-checklist.md, plus what area 4 taught us tonight.

- One rule each, that nobody else in the game has. Section 9 lists what each was checked against.
- A body does the hitting, with a blade, a horn or a hand. No projectile hops from one fighter to the next.
- At least three to five drawings for every swing. Weight first, weapon last. Snap in, stop dead, rebound.
- **One big shape for each hit,** made for that move (js/foeboost.js).
- One sweep through the whole row at most in a kit. Everything else is wild.
- No waiting still to bait a press. A pause is always something moving slowly.
- Real animals have real joints and nothing else. No mouths on anything.
- **A finisher is an event:** 6 to 10 seconds, 5 to 8 hits you can read one by one, once a fight at 30%. A boss's ultimate is 9 to 12, once at 15%.
- **What area 4 used up,** so area 5 can't lean on it: lamps on poles, splashes, spinning on one toe, tablecloths, hooks on chains, boats sliding at you.
  This area's gestures are: surfing, sliding downhill, fencing with a telescope, riding a wheel, kites, hammers and nails, hand shadows, hot glass, stairs.
- Light comes from the boat (act 1), from everywhere in small dots (act 2), and from one moving bar (act 3). Cool rim from the sea.

---

## 1. Act 1, the open sea (rule: the deck leans)

`F.roll`: hits going downhill do a quarter more, uphill a sixth less. See plan 76 §3.2.

### Common

**1. The Swordfish** (`swordfish`). A real swordfish, as long as Ash is tall, that has decided the boat is another swordfish.
- **Rule, it gets stuck.** It jumps the rail and goes through the planks with its nose. Block it clean and it sticks: it wriggles there for a round with its tail in the air, and everything hits it half again as hard. Miss, and it's straight back over the side.
- It's only on the deck while it's attacking or stuck. In between there's a fin going round the boat. Arrows and spells reach it there.
- Moves: **Over** (rail to rail across the whole deck, 1: 1.05 / 1.4 / 1.8), **Through** (up from underneath: the plank lifts first, 1), **Fence** (stands on its tail and duels, 3, wild: 0.7, 1.05, 1.7 / 0.7, 1.35, 1.7).
- Falls: over the side, with a very small splash.

**2. The Walrus** (`walrus`). Climbs aboard and lies down.
- **Rule, he's heavy.** Whichever side he's on is downhill. While he's lying at his end, the boat leans **toward him** and you're always hitting downhill. He knows it, so when he's had enough he crosses over to your end and lies down there.
- Moves: **Flop** (1, both flippers, the deck jumps), **Tusks** (rears up, comes down either side of you: 2, the second is a feint one time in three), **Budge Up** (slides the length of the deck on his belly, takes one fighter with him, and now he's on your side), **Belch** (seen as a cloud; pushes the front fighter's turn back).
- Falls: asleep. He was mostly asleep already.

**3. The Loose Cannon** (`loosecannon`). A cannon that's broken its ropes. Nobody's firing it. It weighs two tonnes and it has wheels.
- **Rule, it goes downhill.** It doesn't pick anyone. When the deck leans your way it rolls at your side, when it leans theirs it rolls into its own friends. A hard hit turns it round.
- Moves: **Roll** (straight down one row, 1, slow start, very fast end), **Rebound** (hits the rail and comes back: 2), **It's Lit** (the fuse is burning. Wherever it's pointing when the deck next moves is where it goes off: 1 big one).
- Broken, it goes through the rail and you hear it go down for a long time.

**4. The Boarder** (`boarder`). A pirate of the old kind: bare feet, a red sash, a gold tooth's worth of confidence, a short curved sword and a rope.
- **Rule, he's never on deck.** He swings in, hits, and swings out over the sea on the same arc. The deck's lean decides how long the swing is, so it changes when he lands. Hit the rope while he's out there (arrows, storm magic, or a clean block's counter) and he lands in the water and has to climb all the way back up.
- Moves: **Good Evening** (one swing, one cut: 1.0 flat, 1.3 toward you, 0.8 away), **And Again** (cuts on the way in and on the way back: 2), **Behind You** (lets go at the top, lands behind the row, 2, wild), **My Hat** (takes someone's charm on the point of his sword and wears it for two rounds. Knock him in the water to get it back).

**5. The Jellies** (`jellies`). A bloom of moon jellies that has drifted up out of the water and over the rail, glowing, about head height. One enemy, nine bodies.
- **Rule, don't touch.** Anyone who runs into them to attack gets stung (small, and Static). They drift downhill. When the deck leans your way they're among you, when it leans theirs they're all round your enemies, and stinging them.
- Moves: **Drift** (the whole bloom passes over one fighter, trailing: 3 light), **Close** (all nine pull their bells shut at once, then open: 1), **Light Show** (they go out. They come on one at a time, and the last one to light is above whoever's about to be hit: 1).
- They thin out as they're hurt. The last one is just very pretty and does nothing.

### Elites

**6. The Octopus** (`octopus`, elite). It's been living under the tarpaulin since the harbour. It's got one of everything you own.
- A real octopus: skin that goes to planks when it's still, and to angry red when it isn't. **Eight arms, and each one's holding something different:** a frying pan, a mop, a sabre, an umbrella, Simon's other hat, a lit lamp, a bucket, a chair.
- **Rule, put that down.** The number of things it's holding is the number of hits it has. A clean block makes that arm drop its thing, for good. It'll pick up one more each turn from whatever's lying about.
- Moves: **One of Those** (whichever arm's nearest: pan 1 slow, mop 2 low, sabre 1 fast, chair 1 with a bounce), **Rummage** (four arms, four things, wild, 4), **Where Did It Go** (it turns into deck. You can see its eye. It comes up behind whoever hit it last: 1), **Eight Handshakes** (wraps one fighter and holds them up. The other two get a round to make it let go), **Ink** (a bucket of it: tell lines are gone for two enemy turns. Not the marks).
- **Finisher at 30%: ALL HANDS.** It lets go of the deck and goes over the side. It's quiet. Then arms come up all round the boat at once, over both rails, each as thick as the mast, and it starts taking the boat apart for things to hold: the bell, a barrel, the wheel, a hatch, the anchor, the sail wrapped round everybody, and last of all the whole mast, pulled out like a flower and brought down the length of the deck. 7 hits, wild, the mast is the big one and hits everyone. Then it puts the mast back.
- Three Pots card: every time your opponent plays a card, look at one of theirs.

**7. The Rocketeer** (`rocketeer`, elite). A woman on a hatch cover with a crate of distress rockets. She's been letting them off for nine years. For the first two she wanted rescuing. After that it became more of an art.
- Goggles pushed up, singed eyebrows, a scarf made of fuse, a mortar tube on her shoulder and a taper behind each ear.
- **Rule, the sky's the same for both of you.** Every rocket colours the sky for a round, and it counts for you as well as her. **Red:** every hit does a third more. **Green:** every heal does double. **Gold:** every clean press is a critical hit. **Blue:** everyone's next turn comes sooner. You always know what's up there. Use it before she does.
- Moves: **Mind Your Eyes** (the mortar at your feet, 1: 0.9 / 1.35), **Catherine Wheel** (nails one to the deck and kicks it, it chases round the row and doesn't stop where you'd think: 4, wild), **Jumping Jack** (one that hops: 3, uneven), **Up She Goes** (sits on one, leaves, comes down boots first: 1 big), **Damp One** (it fizzles. She shakes it, looks down the end. It goes off: 1, late).
- **Finisher at 30%: HELP.** She lights the whole crate. Four rockets write H, E, L, P across the sky, and each letter comes down in pieces on somebody: 1, 1, 1, 1. She looks at it. It's the best one she's ever done. She straps the last six to her back, goes straight up through the P, and turns over at the top. She comes down inside a gold chrysanthemum as wide as the sea. 6 hits. Afterwards bits of paper fall for a whole round.
- Card: flip the table's weather. Every card in your row and theirs gains 2 this round.

**8. The Eight** (`theeight`, elite). Eight enormous identical rowers in striped vests, in one very long thin boat, and a tiny person at the end with a megaphone.
- One enemy. They do everything together, sitting in a row, including walk.
- **Rule, the stroke.** The little one calls the rate. It goes up by one every turn: they hit harder and go sooner. **Hit the little one** (small target: any attack where every press is clean) and she loses count, and all eight catch a crab in a heap. The rate starts again.
- Moves: **Pull** (eight oars come over in a fan like a wing closing: 1, enormous), **Feather** (blades flat, low, then high: 2), **Easy All** (they stop rowing. The boat doesn't. It comes through the row bow first: the one sweep), **Bow Pair** (two of them get up and see to somebody personally: 2, wild), **Shoulders** (they pick the boat up and turn it over on top of you, then sit on it: 1).
- **Finisher at 30%: ONE MORE MILE.** She throws the megaphone away. They race your boat. You see both from the side, side by side, at a tremendous lick, spray everywhere, and every time they draw level an oar comes across: 5 hits, closer together as they go. At the end they cross the line, raise their arms, and all eight collapse forward at once onto your deck. 6 hits.
- Card: gets 1 stronger for each card you've played in a row this round.

---

## 2. Act 1's boss: the Whaler (`whaler`)

He's fifty, broad, in a waxed blue coat too heavy for him with the collar up to his eyes, a wide hat tied on with string, and bare feet. **He gets about on an old cabin door,** standing on it like a surfer, towed by a
long rope that goes down into the water. The harpoon's as tall as he is, with a blade like a leaf, and there's nine years of ribbon tied round it.

**Who he is.** He threw a harpoon at a whale nine years ago, the night the light went out, and missed the boat home. In the morning the whale brought the harpoon back. He threw it again. They've done that every
morning since, and neither has gone anywhere. Then the party comes past with a bright light, and the whale swims off after it.

He isn't angry with them. He's jealous, and he'd rather die than say so.

**Rule, on the line.** Moves marked **hook** put you on the line if you don't block them clean. At the end of the round the whale takes up the slack: you're hit, and you go to the back of the turn order. **Block a hook clean and the
harpoon sticks in the deck instead.** The whale pulls the boat, and the deck leans **your** way next round. So every hook is a chance to get the hill.

| Move | What you see | Hits and timing | Note |
|---|---|---|---|
| **Morning Throw** | He sets his feet, rolls his shoulder, breathes out, and throws, overarm, the way he has three thousand times. The rope sings after it | 1 **hook:** 1.1 / 1.45 / 1.9 | The easy one. Everybody learns the rule here |
| **Give It Back** | Follows a throw. There's a slap behind you. The whale's tail has sent it back, spinning, and he takes it out of the air past your ear and uses it | 2: 0.95 from **behind,** then 0.5 / 0.85 after | You have to look the other way |
| **Door to Door** | Cuts along the rail on the crest of a wave, back and forth, leaning out so far his hat touches the water | 3, wild: 0.9, 1.5, 2.3 / 0.9, 1.7, 2.1 | Longest gaps are where he turns |
| **Short Rope** | Loops the line round one fighter's waist, puts his back into it, and meets them half way with his shoulder | 2: 0.85, then 1.35 / 1.7 | The second is the hook |
| **Flensing** | On the deck, close: low, high, the butt of it, and round | 4: 0.7, 1.0, 1.6, 1.95 / 0.7, 1.3, 1.6, 2.2 | His quickest |
| **Mind the Boom** | He pulls one knot on the mast. The whole boom swings across the deck with the sail on it | 1 each as it passes, nearest first: 1.4, 1.85, 2.3 | The one sweep. If the deck's leaning it goes round twice |
| **There She Blows** | The deck darkens. The whale comes up alongside and lets go, a column of water with a fighter on the top of it. He goes up the side of it on his door | 1 big: 1.7 / 2.1 | The camera goes up too |
| **Watching** | He's stopped. He's looking at the whale, and it's looking at Ash's sword. He pulls his hat down | none | A free round for you. His next move hits a third harder |

**At half: THAT'S MY WHALE.** Mid-swing, everything lifts. The whale has come up under the boat, and it keeps coming. The sea falls away off both sides in sheets, and the boat's sitting on a back like an island, with old harpoons in it, each with a
ribbon. The rest of the fight is up here (`whaleback`).
- The lean is now **the whale's breath:** four slow seconds up, four down. You can feel it coming.
- He leaves the door behind and runs, barefoot, sure of every bump.
- New: **Old Ones** (he pulls a harpoon out of the whale's back as he passes it, throws it, runs to the next: 3 **hooks,** wild: 0.8, 1.55, 2.0), **Slide** (sits down and comes down the whole flank feet first: 1).

**Ultimate at 15%: THE BIG ONE.** The whale dives. The boat drops back in the sea and it's flat calm, stars and nothing else. His line is running out across the deck, coil after coil, smoking, and it takes **legs** with it: 2 hits, wild. He looks at
the last coil. He ties it to his own ankle and steps off backwards. Quiet. A ring of green light comes up round the whole boat, getting tighter. And then it comes, up out of the sea on the right, and it goes past the whole length of the boat behind the rail, eye and all.
He's running down its spine from tail to nose, taking old harpoons out as he goes and throwing them underarm without looking: 4 hits, wild. It dives on the left, and its tail comes up over the rail, hangs there, and lands flat across the deck: **everyone, 1.** And
last of all he comes down out of the stars, on the door, on the front of the wave it makes: **everyone, together, 1.** 8 hits. (Changed 2026-12-24: it used to go over the top of the boat, and the user found where it was awkward.)

**Falls:** he sits down on the door. The whale puts its nose over the rail and lays the harpoon across his knees. He looks at it for a while. "Same time tomorrow, then," he says.

**Life:** he arrives already going past at full speed, shouting, and has to come back. Standing, he rides the door on the swell, toes hanging off the front. Aim at him and he turns side-on. He never looks at the party for long. He's watching the water.

**Songs:** "Morning Throw" · "The Big One" (from half). **Card:** put a card back in your hand each time you lose a pot with it.

---

## 3. Act 2, the Raft (rule: trade)

Once a round two of your fighters can swap turn places, bad effects or Focus. An enemy can offer you a swap: one press, and clean turns the deal round. See plan 76 §3.2.

### Common

**9. The Stallholder** (`stallholder`). Apron with forty pockets, a folding table, a voice.
- **Rule, you break it, you've bought it.** Everything thrown at you is stock. **Block it clean and you've caught it:** it goes in your pouch. (A potion, a bomb, a fish, a teapot. Fish are worth nothing and can be thrown back.) Miss, and it's broken, and it costs you 5 gold.
- Moves: **Everything Must Go** (four things off the table, one after another, each a different weight and speed: 4, wild), **Genuine Article** (one very big vase, 1), **The Tablecloth's Extra** (folds the whole table up with a snap, on you: 2), **Two for One** (the same plate, twice, one behind the other: 2 very close).
- Falls: packs up. Closed sign.

**10. The Net Mender** (`netmender`). An old man on a stool with a needle as long as his arm and about a quarter of a mile of net.
- **Rule, mind the holes.** He throws nets. A netted fighter can only guard. **The others cut them out:** any sword attack aimed at the netted friend (it does no damage) sets them free, and gives both of them 1 Focus. Trade can also hand the net to someone who'd mind it less.
- Moves: **Cast** (a wide round net, opens in the air like a flower: 1), **Haul In** (pulls whoever's netted across the deck: 1 heavy), **The Needle** (3, close, in and out, stitching), **Mend** (he takes a hole out of a friend: heals them).

**11. The Goose** (`goose`). A goose.
- A real one, drawn properly: the neck low and flat like a snake, wings half out, the walk.
- **Rule, it's you.** It takes a dislike to one fighter at the start and it only ever goes for them. Nothing you do to it changes its mind, except **that one fighter running straight at it.** Then it picks somebody else.
- Moves: **Hiss** (that fighter's next press is a tenth quicker. It's put them on edge), **Ankles** (2, low, wild timing), **Wing** (1, much harder than you'd expect), **Across the Square** (it starts a long way off. It doesn't slow down: 1).
- 1100 HP and the hardest-hitting common enemy in the area. It's a goose.

**12. The Jouster** (`jouster`). White from hat to shoes, a long blue and white pole, a little square shield. He stands on a ladder sticking up off the back of a rowing boat, with six people rowing him at you.
- **Rule, stand your ground.** He comes in a straight line down the canal behind the row, once every other turn, and everyone can see him coming. **Block it clean and he's the one who goes in.** Enormous splash. He climbs out, wrings his hat, and walks, and on foot he's no good at all until his boat comes round again.
- Moves: **Tilt** (1, big: 1.6 / 2.0 / 2.5), **High Tilt** (jumps off the ladder as well), **On Foot** (uses the pole like a broom: 2, feeble), **For the Crowd** (waves. The next tilt's harder).

**13. The Ship's Cat** (`shipscat`). A cat. It comes with the others and doesn't take a side.
- **Rule, it's comfortable.** It sits on somebody, either side. That fighter won't get up: they lose their turn unless they get a press exactly right to lift it off without waking it. **Trade can pass the cat.** Put it on an enemy and they won't get up either.
- It can't be hit. It leaves when it's bored (about four rounds).
- One attack: **No** (1 damage). You'll remember it.

### Elites

**14. The Fire Chief** (`firechief`, elite). Eleven hundred wooden boats tied together. She has been waiting nine years for a fire, and here comes a boy with one in his hand.
- Brass helmet with a crest, a short red jacket, a hose reel on her back like a snail's shell, an axe, and a **ladder** that folds to the size of a suitcase and opens to the height of the mast.
- **Rule, put it out.** She goes for fire. Anyone with Burn on them, any enemy you've set alight, and Ash with Heat. Each jet that isn't blocked clean puts out one step of his Heat. **Give her a fire somewhere else** and she has to deal with it: Burn on her friend, or on the stall behind her, costs her a turn.
- Moves: **Ladder** (snaps it open at you: 3 lengths, 1, 2 and 3 fighters deep, you can count the clicks), **Down the Pole** (up the ladder, down it with both boots: 1), **Axe** (door-opening swings, 3: 0.8, 1.5, 1.8), **Full Pressure** (the jet lifts a fighter off the floor and holds them there. Then it stops: 1 and the landing), **Bucket Chain** (six neighbours turn up, pass a bucket along, and the last one throws the bucket: 1, late).
- **Finisher at 30%: EVERYBODY OUT.** A bell. She puts the ladder straight up into the dark, thirty metres of it, and runs up. The whole Raft turns out with buckets. From the top she opens the hose, and it takes hold of **her,** the ladder goes over in a huge slow circle round the square with her on the end, and each time she comes past it's axe, boot, axe, boot: 5 hits, wild. She lets go at the top of the last one with the hose under her arm like a lance and rides the water down: everyone, 1. 6 hits. All the lanterns in the square are out. Somebody lights one again.
- Card: put out the strongest card on the table. It counts for 0 this round.

**15. The Shipwright** (`shipwright`, elite). Big forearms, a carpenter's belt, a mouthful of nails (seen as nails tucked in the band of her cap: no mouth), and a pencil behind each ear.
- **Rule, she's building something.** Every turn she adds a piece behind her, and you can see what it's going to be. Three pieces and it works. **Hit it instead of her** to knock a piece off. A **wall** (she takes half), a **swing-saw** (cuts across the row every round), a **catapult** (fires the bench's hats, then the bench), a **rocking horse** (she's fond of them. It charges).
- Moves: **Hammer** (one, over the shoulder, both feet off the floor: 1.0 / 1.4), **Nail Down** (5 quick, round one fighter's feet. Doesn't hurt. They can't swap or be moved for a round), **Plane** (runs a plane along the deck and through your shins: the one sweep), **Measure Twice** (holds a thumb up at you, and again. Then 1, exactly there), **Offcuts** (kicks three bits of wood up and hits them off with the flat of the saw: 3, wild).
- **Finisher at 30%: THE LAUNCH.** She's been building since the fight started: that thing under the sheet at the back. She pulls the sheet off. It's a ship. It's a whole ship. She knocks out the props one at a time and it groans, and each prop goes flying into somebody: 4 hits, wild, uneven. She breaks a bottle on the bow. It comes down the slip, over the top of everyone, with bunting on, and she's standing in the front with her arms folded: everyone, 1. 5 hits. It floats. She's so pleased.
- Card: starts at 3. Gets 2 stronger each round you leave it in your hand.

**16. The Kite Fighter** (`kitefighter`, elite). A thin man in a loose painted coat with leather gloves and one bare foot on a reel. Above the whole market, on a mile of line rubbed with powdered glass, **there's a dragon made of paper and silk, forty metres long.**
- **Rule, him or it.** Two places to aim: the kite up there, or the man down here. While it flies he's hard to hurt (it comes down and wraps round him). **Cut the string** (three clean hits on the kite) and it drifts off, and he has to run after it across the rooftops: he loses a turn and he's wide open.
- He flies it with his whole body. When it dives, he falls backwards on the line. When it climbs, he's lifted off his feet.
- Moves: **Stoop** (the head comes straight down the length of the sky: 1: 1.2 / 1.6 / 2.0), **String** (he runs in a circle, the glass line goes across, waist high: 2), **Nine Tails** (the tail comes along behind the dive and whips each one of you after it's gone past: 4, wild), **Up You Come** (a loop of tail takes one fighter for a ride, once round the masts, and lets go), **Footwork** (he's good without it too: 3 kicks, one hand on the line).
- **Finisher at 30%: EVERY KITE IN TOWN.** He whistles through his fingers (seen as the gesture). All over the Raft people come out and put up whatever they've got: fish, birds, boxes, a kite like a pair of trousers. A hundred of them. They follow the dragon in one long river across the moonless sky and it turns over and comes **through** the square, all of it, and he's in the middle, running on their strings. 6 hits, wild. At the end the dragon stands up on its tail over all of you and folds. Everyone, 1. 7 hits.
- Card: your highest card floats. Nothing your opponent plays can touch it.

---

## 4. Act 2's boss: the Two Admirals (`admiralred`, `admiralblue`)

The navy they were in charge of had two of everything, including admirals. On the night the light went out each of them gave an order and the orders were different. They've blamed each other ever since. They live on two warships either side of
one canal. They haven't spoken in nine years, except through the cabin boy.

- **The Admiral of the Red.** Six foot three and thin as a mast. A long red coat, white breeches, an enormous hat worn sideways. **Her telescope** pulls out in five sections and the last one's a blade.
- **The Admiral of the Blue.** As wide as he's tall. Blue coat, medals down to his knees, an enormous hat worn front to back. **He carries his ship's wheel:** a shield, a saw, a thing to sit on, and now and then a unicycle.
- **The cabin boy** runs back and forth between them with bits of paper. He isn't in the fight. Once a round you can read what's on the paper. It's never about the battle.

**Rule, whose side are you on?** Hit Red, and Blue likes you: a little blue flag goes up over that fighter's head. Hit Blue and you get a red one.
- **An admiral never attacks anyone flying their own colour.** They go for the ones flying the other's.
- If there's nobody to attack, **they attack each other.** Properly, and it hurts.
- So who hits whom is the whole fight. Send everyone at Blue, and Red will help you, and all three of you will be on Blue's list.
- **If one goes down first,** the other stops. Walks across. Picks up the hat. Puts it on top of their own. Then they have both sets of moves and they are not joking any more. Bringing them down within a round of each other is the kind way and the easy way.

| Move | Whose | What you see | Hits and timing |
|---|---|---|---|
| **Extend** | Red | Fencing at three distances: click, click, click, the blade is longer each time and so's the step | 3: 0.6, 1.05, 1.75 / 0.6, 1.3, 1.6 |
| **At My Mark** | Red | She shuts the telescope, points with it at somebody, and looks away. Her gunners have been told | 1 cannonball down the line of her arm: 1.3 / 1.7, and it bounces |
| **Inspection** | Red | Walks round one fighter with her hands behind her back. Straightens their collar. Slaps them with a glove, then the other glove, then the sword | 3: 0.9, 1.3, 2.1 |
| **Run Up the Colours** | Red | Up the rigging, down a sail with the sword through it | 1 big: 1.8 / 2.2 |
| **Hard Over** | Blue | Bowls the wheel out along the deck. It curves back up the other side of you | 2: 0.9, 1.7 / 0.9, 2.1 (behind you) |
| **Steamroller** | Blue | Gets on it. Pedals | 2, wild: 1.1, 1.9 |
| **Repel Boarders** | Blue | The wheel spinning in front of him like a saw, walking forward, spokes first | 4: 0.7, 0.95, 1.2, 1.8 |
| **Hands Off** | Blue | He puts the wheel over somebody's head and shoulders and steers them into somebody else | 1 and 1 |
| **Crossfire** | Both | Both shout FIRE at the same moment. Both are furious about it | 4 balls crossing over the canal, wild: 1.2, 1.55, 2.2, 2.6 |

**At half: ON THIS WE AGREE.** Either of them reaches half. The cabin boy brings a paper to each of them. It's the same paper. It says the party's boat is leaving in the morning. The two of them look at each other for the first time in nine years. Both hats come round to point at you.
- The flags come down. From here **they fight as a pair,** and they turn out to be very good at it: they trained together. The stage is a pontoon between the two ships now (`raftcanal`), and both sets of guns have run out.
- New, together: **Fore and Aft** (one from each side, high and low, on one fighter: 2 at almost the same time), **Up, Ma'am** (he gets down on one knee with the wheel flat, she runs, steps on it, he turns it: she goes up like a cork and comes down on you: 1), **About Turn** (back to back in the middle, turning, sword and spokes: 5, wild), **After You / No, After You** (each waits for the other. One time in two they go together: 2 or 1).
- They can still use each other's rule by accident: a clean block on **Fore and Aft** makes them hit one another, and there's a short argument.

**Ultimate at 15% between them: THE GRAND ACTION.** They've planned this battle against each other every night on a table with toy boats. The table unrolls under everyone's feet as the sea. The toy boats grow. Two lines of warships come out of the dark, red lamps and blue, one on each side, and the party's on a bit of pontoon
where they cross. Broadsides, first one side and then the other, the whole row of guns lighting from left to right, and it's the ball that lights your face that's yours: 4 hits, wild. Boarders on ropes from both sides: 2. Red and Blue run along their own rails, keeping level, faster, looking only at each other. The two flagships meet bow to bow over the top of
the pontoon, and at the instant they touch both admirals jump, and cross: X. Everyone. 1, and then 1, half a beat apart. 9 hits, 10 seconds.

**Fall:** they sit down on the pontoon with their legs in the water. The cabin boy brings a paper from her to him, a distance of about a foot. He reads it. He takes his hat off and gives it to her. She gives him hers. He goes to bed. It's the first night off he's had.

**Life:** they arrive separately, at the same time, each trying to be last. Standing, they pretend not to look at each other. If you aim at one, the other looks delighted.

**Songs:** "Whose Side" (two marches at once) · "On This We Agree". **Card (one card, two suits):** it fights for whichever pot it's losing.

---

## 5. Act 3, the lighthouse (rule: the light goes round)

One place in the turn order is lit. Whoever's turn comes up there does half as much again. See plan 76 §3.2.

### Common

**17. The Puffins** (`puffins`). A colony, in burrows, in the rock. One enemy, six birds.
- **Rule, holes.** Three burrows in front of each of you. They go down one and come up another. Loose earth moves on top of the one that's next. Attack a hole with somebody in it and they come up with their feet in the air. Attack an empty one and one of the others gets you.
- Moves: **Peck** (1, from below, wild), **Changing Places** (they all go down and come up somewhere else: 3), **Fish** (one lands with six fish in its beak sideways and gives you a slap with all of them: 1), **Take-Off** (they have to run and run and run. Some of them make it: 4, wild).

**18. The Lamp Moths** (`lampmoths`). As big as cloaks, soft grey and gold, seven of them.
- **Rule, whoever's in the light.** They go to it. Whoever's turn it was in the light, all seven go for them next, whichever side they're on. The light's worth half again as much, and it comes with moths.
- Moves: **Settle** (all seven, one by one, on one fighter: 5 light, or 2 if they're out of the light), **Dust** (Blind for a turn unless blocked clean), **Eclipse** (they cover the lens. Nobody's in the light this round).

**19. The Tin Sailor** (`tinsailor`). A wind-up sailor as tall as Ash: striped tin jersey, painted cheeks, a big key turning in his back. Someone made him to work the clock when the Keeper's asleep.
- **Rule, he runs down.** Wound up he goes first and hits five times. Every turn he's slower and hits one time less. When he stops, he stops half way through a step, and anything you do to him counts double. Then somebody winds him, or he falls over and that does it.
- Hit the key (an attack with every press clean) to let half his spring go at once.
- Moves: **Hornpipe** (as many kicks as he's got left in him: 5 to 1, the gaps getting longer as he slows), **Salute** (the arm comes up with a clang, 1, and comes down on whoever's next to him, 1), **Wrong Way** (goes backwards into his own side if you've turned him).

**20. The Castaway** (`castaway`). A very ragged dinner suit, one cufflink, sunburn, and **a mop with a face drawn on a bucket.** The mop's name is on the Archive page. He'd introduce you but you started it.
- **Rule, don't hit the mop.** He holds the mop out in front. Any attack that hits the whole row, or that isn't aimed with every press clean, catches the mop. **Then he's upset,** and he hits twice as often for the rest of the fight. Leave the mop alone and he'll barely fight you: he keeps stopping to ask its opinion.
- Moves: **We're Fine, Thank You** (pushes you off with the mop end: 1), **Coconuts** (3, from a pocket, wild), **How Dare You** (upset only. He swings the bucket on its handle, crying: 4), **Come and Say Hello** (makes one fighter shake hands with the mop. Do it right, one press, and he gives you something out of his pocket).

**21. The Horn Blower** (`hornblower`). A round man wearing the fog-horn: a brass horn as wide as he's tall, wrapped twice round his body.
- **Rule, he's breathing in.** He takes a whole round to fill up, and you can see how full he is: buttons. The longer you leave him the bigger it is. **Hit him in the middle** (a heavy hit) and it goes off early, small, and backwards.
- Moves: **Note** (1. Small if he's had one breath, 2 fighters at two, everybody at three, and everybody's turns get blown back), **Mute** (jams a cushion in and swings the whole horn at you: 1), **Scales** (4 little ones going up. The last's late).

### Elites

**22. The Postman** (`postman`, elite). A blue uniform mended all over, a flat cap with a badge, a leather bag the size of a pony. He's rowed out here every day for nine years because there's post. **There's always been post.** He just can't find anybody.
- **Rule, sign here.** He delivers letters. One fighter gets one each round, and it opens at the start of their next turn: a bill (−gold), a birthday card (full Focus), a parcel (a boxing glove on a spring), a letter that isn't for them (they read it. It's sad. Weak for a turn), a chain letter (pass it on, with Trade in spirit: it goes to whoever next hits you). **Block the delivery clean and it goes back to him,** and he opens it.
- He's extremely polite. He calls everybody by their full name. He's never wrong about it.
- Moves: **Special Delivery** (a parcel, under-arm, tumbling: 1: 0.9 / 1.3 / 1.6), **Letterbox** (posts six letters through your guard, flat and quick: 6 light, uneven, wild), **Any Weather** (puts his head down and walks straight through the row leaning on a wind that isn't there: the one sweep), **Beware of the Dog** (he jumps, suddenly, from nothing, over somebody. Whatever he was afraid of bites you: 1), **Signature** (a very large ink stamp from very high up: 1).
- **Finisher at 30%: NINE YEARS OF POST.** He turns the bag over and shakes it. One letter falls out. He shakes it again. It comes down the lighthouse stairs like an avalanche, white, from four hundred steps up, envelopes and parcels and postcards, and he's on top of it on the lid of a crate, sorting. As he goes past each of you he finds yours: 5 hits, wild. The last one is a grand piano. He asks you to sign. 6 hits. Everyone's standing in letters for the rest of the fight. **One of them's for Ash.** (You keep it. It's from the master, dated before all this. It's about socks.)
- Card: look at your opponent's next card. You may post it to the bottom of the deck.

**23. The Shadow Player** (`shadowplayer`, elite). She stands between the light and the wall and makes animals with her hands.
- Slim, in black, with long white gloves. **You hardly look at her. You look at the wall:** forty feet of dog.
- **Rule, watch the hands.** Every animal starts as a hand shape in front of the light, clear as anything, and the shadow does it a second later. **Two thumbs up is a rabbit** (hops over a block that comes early). **Flat hand, thumb out: a dog** (2 bites). **Crossed wrists: a bird** (comes down on the one she's looking at). **One finger bent: a snail** (very slow. That's the point). From half health she does one with each hand.
- **In the light her animals are twice the size.** Move the light away from her turn and she has to work with a candle: they're hand-sized, and rather sweet.
- Moves: **Rabbit** (3: hop, hop, and a long one: 0.8, 1.2, 2.0), **Dog** (2: 0.9, 1.5 / 0.9, 1.2), **Bird** (1: 1.3 / 1.7), **Snail** (1: 3.0. Don't press early), **Gloves** (she's a boxer up close: 3).
- The shadow touches you with real teeth marks of light where it bites. She can be hit any time. The shadows can't.
- **Finisher at 30%: THE WOLF.** She takes the gloves off and lays both arms together. The shadow stands up. It doesn't fit on the wall: it comes across the ceiling and down the other side and onto the floor under everybody. It goes round, and where the head is, it bites: 4 hits, wild. Then the lens swings behind her and it's **behind you,** on the wall you had your back to, all the way up: 2. Then she opens her hands, and it comes apart into birds. 6 hits.
- Card: a copy of whatever your opponent just played, drawn in black, with the same number.

**24. The Glassblower** (`glassblower`, elite). She made the lens. She's still making it.
- Leather apron, thick dark spectacles, a wet scarf over the lower half of her face, arms like a smith's, and a six-foot iron pipe with **a ball of melted glass on the end of it, orange and white and dripping.**
- **Rule, hot and cold.** Hot glass bends: blows sink in and it can't be broken, and it burns. Cold glass is as sharp as anything in the game, and one good hit shatters it. **It takes a round to cool.** So watch what she makes, and when. Ice magic cools it now. Fire keeps it soft.
- Moves: **Gather** (swings the ball round on the pipe, dripping: 2, leaves burning spots), **Blow** (she fills a bubble as big as a cottage round one fighter. Next round it's cold. Break it from outside or they stay in), **Pull** (pinches the glass and draws it out into a blade as long as the stage. Hot it's a whip, 3. Cold it's a sword, 1, huge), **Little Horses** (snips three off with the shears. They run: 3, wild), **Tap** (she taps it, once, with one fingernail. Everything cold on the stage goes: 1 for each piece near you).
- **Finisher at 30%: ONE PIECE OF GLASS.** She puts the pipe into the furnace of the lamp and it comes out with the sun on it. She swings it over her head and it opens, wider and wider, a sheet, a sail, a whole wave of it, orange, rolling over the party and under them: 3 hits as it goes over, wild. It sets. For a moment everyone's standing inside a clear green wave with the light going round behind it, and it's the most beautiful thing in the act. She walks up to it. She taps it. Everyone, 3, 2, and 1: small pieces, bigger pieces, and the crest. 6 hits.
- Card: 12 strong, and breaks the first time anything touches it.

### 5.3 Act 3's boss: the Keeper (`keeper`)

He's sixty-five, tall, stooped from doorways, with the legs of a mountain goat: four hundred and thirteen steps, ten times a day, nine years. White uniform jacket with one button wrong. A blue cap. Round spectacles that catch the light and hide his eyes when he doesn't want them seen.
Elastic bands on his sleeves. **Slippers,** so as not to scratch the brass. **He fights with the winding crank:** an iron handle taller than he is, with a brass socket on one end. It winds the clock, and the clock turns everything.

The player's had tea with him. He's the nicest person in the area. He has done a terrible thing once, and he's about to do another one, very politely, because there are eleven hundred boats out there and he put them there.

**Rule, he winds it.** On each of his turns he winds the clock one click: **the lit place moves one step toward his own next turn.** His moves have two versions: ordinary, and lit.
- Moves marked **wind** can be turned back. A clean block on them stops the crank, and the light goes one step toward **you.**
- When it lands on one of you, use it. When it lands on him, hold on.

**First half: the lift.** The floor's the platform the clock weight hangs from. As he winds, it goes up through the tower with everyone on it (`lamproom`). The rooms go down past you, and each one's where you already were: the stores, the kitchen with two cups out, the spare room with the bed made, the clock itself, all wheels. Whatever's in the room
gets used. He's careful about it. He catches a cup.

| Move | What you see | Hits and timing | Lit |
|---|---|---|---|
| **Crank** | Both hands, low, then up under your chin on the return | 2 **wind:** 0.8, 1.5 / 0.8, 1.2 | The second goes right through to whoever's next in the row |
| **Ten Times a Day** | He runs. Up the curved wall, round behind all of you, slippers slapping, and a kick each time he comes past | 4, wild: 0.9, 1.35, 2.1, 2.45 | Two at once at the end |
| **Brass Polish** | A flick of the cloth, a flash off whatever's nearest, and the crank comes out of the flash | 1: 0.95 / 1.4 | The flash is the whole lens. You can't see him, only his shadow. The shadow's true |
| **Mind Your Heads** | He kicks out the brake. The lead weight comes down the shaft on its chain, two tonnes, past your nose. Everyone leaves the floor, and he's the only one who knew | 1 for each, wild: 1.3, 1.75, 2.2 **wind** | The chain comes too |
| **The Railings** | Slides down the banister backwards, crank across his knees, collecting ankles | the one sweep, 3 | From the top, with sparks |
| **Shutters** | Iron shutters slam down the wall in a row, bang bang bang, and he's leaning out of the last one | 2: 1.0, 1.6 / 1.0, 2.0 | |
| **A Cup of Tea** | On the kitchen floor only. He asks if anyone minds. He pours. He drinks it. He's back to where he was two turns ago (he heals 4%) | none | Two cups: he offers one. It's nice. That fighter gets full Focus |

**At half: SHE GETS IN.** The platform stops. The lamp room: glass all round, black sky, the storm. He's winding, everybody's fighting, and nobody's looking at her. She's standing on the brass plate. She tucks her hair behind her ears.

Every pane catches, one after another, all the way round, and it's morning in there. Rose, then gold, then white. He's stopped. It goes round his face. He's crying, and he's wiping his spectacles, and he doesn't stop the fight: "Look at it," he says. "*Look* at it."

- **The light's real now.** The lit place counts **double,** for both sides. The bar of it swings through the room and out over the sea, and every shadow goes round with it.
- **She has six turns in her.** Every hit anyone makes from the lit place uses a bit of her up. You can see it: the colour goes thinner, and her outline. **You can win much faster by using her.** You don't have to. You can knock him out of it and stay out of it yourselves.
- At nothing, the lamp goes out. She comes down, Ash catches her, and the last of the fight's in the dark with only the sparks off his crank.
- What's left goes with you: `Bank.story.a5Light` (plan 76 §3.4).
- New: **Lighting Up** (he leans on the lens and swings the beam through the row by hand, crank running along the floor behind it: 1 each, wild, 1.2, 1.7, 2.3), **Storm Door** (opens the gallery. It all comes in. He walks through it, bent double, straight at somebody: 1 big: 1.9 / 2.4).

**Ultimate at 15%: LIGHTING-UP TIME.** He looks at the clock. He puts his cap straight. He pulls the chain, and the room goes dark. You see the whole tower from outside, in the storm, a black finger. A window lights at the bottom, then the next one up, and the next: he's running up all four hundred and
thirteen steps with the light. He comes in at a dead run and doesn't stop for you: 6 hits, wild, the gaps shorter each time, and every hit fills the lamp behind him a bit higher with gold. When it's full he takes hold of the crank and turns it, and the beam comes down out of the lamp and over the row: everyone, 1. Then he jumps,
black against the lit glass, and brings the crank down on the whole row: everyone, 1. 8 hits.
(Rebuilt 2026-12-24. The first one had him step off the edge and go out through the roof to the weathercock, and the user "didn't really get it". Now there's one idea: he lights the lamp by hitting you, and then the lamp hits you.)
Then the crank slips off the shaft. He's never let that happen before.

**Falls:** he sits down on the top step. He's out of breath. He looks surprised about it. He goes to polish his glasses and they're broken. (Then scene 17.)

**Life:** he arrives with a tray. Standing, he wipes things. The crank's leaned on like a walking stick. Aim at him and he gives you a small apologetic nod. Hurt, he checks the glass first. He always steps **over** the drawing if it's on the floor.

**Songs:** "Four Hundred and Thirteen" · "Lighting-Up Time". **Card:** each round, the pot with the light on it's worth double. He moves it.

---

## 6. The secret bosses

All three: found, never promised, their own icon after the first meeting, their own place, a scene before and after, two songs, and a real reward. Harder than the act's boss. Plan 72 §1.3's rules hold.

### 6.1 Fair and Foul (act 1) `fair`, `foul`

A **weather house:** the wooden toy with two doors and two little figures on one beam. When it's fine he comes out. When it's wet she does. When one's out the other's in. This one's the size of a garden shed and it's floating on a barrel, and the two people in it have been married for longer than they can work out, **and have never once seen each other.** They leave notes on the hall table.

- **Fair:** a straw boater, a striped blazer, a rolled deckchair under his arm, very pink. Cheerful to the point of violence.
- **Foul:** a long grey cape, big black rubber boots, hair that does what it likes, and an **umbrella** she fences with. She's dry about everything except herself.

**Rule, one at a time.** There's a dial over the door, three steps each side of nothing. **Your magic moves it:** fire and light toward fair, water, ice, storm and wind toward foul. When it goes past the middle they change places in the middle of whatever they were doing.
- Whoever's indoors gets their feet up: 3% of their health back a round.
- Neither can be finished while the other's indoors with more than 15%. **You have to bring them both down to the door.** So you plan the weather, not just the hitting.
- Without Sophie on the stage, a clean block moves it one step whichever way you were hit from.

| Move | Whose | What you see | Hits and timing |
|---|---|---|---|
| **Up** | Foul | The umbrella opens in your face, and she goes up on the wind, and comes down shut, point first | 2: 0.7, 1.5 / 0.7, 1.9 |
| **Cats and Dogs** | Foul | It does. They all land on their feet and run off, extremely wet | 5, wild, uneven, light |
| **Puddle** | Foul | She takes a run at it and jumps in with both boots. The splash is as tall as the mast and has a shape: hers | 1 big: 1.2 / 1.6 |
| **Hail** | Foul | She bats them, left, right, umbrella over the shoulder | 4, wild: 0.8, 1.1, 1.7, 2.0 |
| **En Garde** | Foul | Fencing. She's superb | 4: 0.6, 0.95, 1.4, 1.65 |
| **Deckchair** | Fair | He opens it. It gets somebody. He opens it the other way. It gets them again. He has never once managed to sit on it | 3: 0.9, 1.3, 2.2 |
| **Glorious** | Fair | He holds up a magnifying glass and says it's going to be a scorcher. A white dot goes along the deck toward one of you, smoking | 1, and Burn: 1.6 / 2.1 |
| **Boater** | Fair | It goes a long way out, over the sea, and he forgets about it. It comes back | 1, late: 2.4 / 3.0, while he's doing something else |
| **Ice Cream** | Fair | Two scoops, thrown underarm, with great charm | 2, wild, and Slow |
| **Beach Ball** | Fair | Enormous. Bounces. He's delighted every time | 3: gaps get shorter |

**At half (between them): CHANGEABLE.** Now it turns on its own, every turn. **They finish each other's moves.** She lets go of the umbrella at the top of her jump as the doors swing, and his hand comes out and catches it. He throws the ball, and it's her boot that kicks it. Neither of them's noticed. You will.

**Ultimate, at 15% each: SUN AND RAIN.** The beam breaks. Both doors are open. They come out at the same time.

They look at each other. (A second and a half. Nobody presses anything. The rain's coming down with the sun in it.)

He takes his hat off. She closes the umbrella. He holds out his hand, and a rainbow comes down off the roof like a staircase, and **they dance down it.** Over the sea, over the boat, through the middle of the party, twice round the mast. She leads. He's terrible. Where they turn, somebody gets boots, or a boater, or the point of an umbrella, and they don't see any of it because they're
looking at each other: 10 hits, wild, in waltz time and then not quite in waltz time. At the end he dips her and the whole rainbow comes down behind them: everyone, 1. 11 hits.

**After:** they sit on the roof of the house with their legs dangling, not saying much. It's drizzling and sunny. "Is this what you look like, then," she says.

**Gives:** the Umbrella, the Straw Boater. **Seen later:** on the shore of area 6, under one umbrella.

### 6.2 The Model Maker (act 2) `modeller`

A neat woman of about forty in a clean white coat with tiny drawers sewn all over it. A headband with seven lenses on arms, which click down one after another when she's interested. **Tweezers as long as swords,** one in each hand. A paintbrush with one hair behind her ear. She whispers. A loud voice breaks rigging.

She builds ships in bottles. The ships aren't models. She found them out there with their lights going out, and she couldn't fix the lighthouse, so she's put them somewhere safe.

**Rule, small.** Her tweezers pick up a fighter and put them in the bottle on her bench. **In the bottle they're an inch tall.**
- A small fighter can't hurt her, and she can't hit them with anything meant for the big ones. She can shake the bottle.
- They can work on **the cork.** Three clean attacks from inside and it goes, like a cannon, into her glasses: a tenth of her health, and she's blinking for a round.
- You see it as a picture in the corner: the bottle on its stand, and a very small fight in it.
- So it isn't a punishment. It's a place to put someone for a reason.

| Move | What you see | Hits and timing |
|---|---|---|
| **Tweezers** | Click, click (two lenses), and she reaches over with great care | 1: 1.0 / 1.5 / 1.9. Not clean: in the bottle |
| **Sandpaper** | Four strokes, very fine, along the grain | 4: 0.6, 0.8, 1.3, 1.5 / 0.6, 1.1, 1.3, 1.8 |
| **Glue** | One line of it along the floor with a brush. She waits for it to go tacky | whoever's on it can't swap or be moved. Then 1 |
| **Up With the Masts** | She pulls one thread. Three small ships spring up out of the floor, masts first, under your feet | 3, wild: 0.9, 1.5, 2.0 |
| **Waterline** | She takes a breath, holds it, and paints one perfect line down the row, from the one at the back to the one at the front, right through each of them | the one sweep |
| **Fleet** | She winds up a dozen and lets them go. They have cannons. The cannons work | 6, wild, 1 damage each, extremely annoying: miss any and you're late |
| **A Closer Look** | She holds the big lens over somebody. Her eye fills it. The lamp comes through it to a point | 1 and Burn: 1.4 / 2.2 |

**At half: THE BOTTLE.** She's decided. All three lenses come down and she takes **everyone.** The rest of the fight is inside: a green glass sky, a neck at one end with a cork in it, a sea with real waves four inches high, and her eye, as big as the moon, watching with real concern.
- Now her tools come in down the neck, one at a time, as big as trees. Same moves, forty times the size. You fight the tweezers, the brush, the thread. Hit a tool enough and she drops it, and says a word very quietly.
- **She adds scenery.** A plaster iceberg. A lump of cotton wool that's fog. A little lighthouse. Each does something for a round. She's trying to make it nice.
- The crews of the other bottles are at their glass, on their shelves, waving.

**Ultimate at 15%: SHIP IN A BOTTLE.** It's how you do it: you build it flat, slide it in, and then you pull the thread. She pulls the thread. A hundred folded ships stand up around you at once, masts going past like trees in a gale, spars, sails snapping open: 8 hits, wild. It stops. She wipes the glass with her sleeve. She corks it. She puts you on the shelf and turns out the
light. Dark. All along the shelves, tiny lamps come on, one in every bottle, all looking at you. Then everyone in every bottle hits their cork at the same moment, **and one of the presses is yours.** 9 hits, and the last one's hers to take.

**After:** she's sitting on the floor in a lot of wet glass with real ships coming out through the wall of the shop behind her, one after another, getting bigger as they go. "They'll only get lost again," she says. They're in the picture at the end of the area: eleven hundred boats, and a few more.

**Gives:** the Bottle, the Tweezers.

### 6.3 The Lodger (act 3) `lodger`

She came to the lighthouse for a weekend, nine years ago, for the quiet. Long and languid, in a **chequered silk dressing gown** with nothing on her feet, hair pinned up with two pawns. She was the best chess player in the world and probably still is. **She's had to watch the two worst play each other, one move a week.** It's been hell.

She has carved a set out of driftwood, as tall as people. The cellar floor is the board. She wants one good game.

**Rule, it's your move.** The floor's a board, and your three rows are three rows of it. Her pieces stand on it: a **knight,** a **castle,** a **bishop** and three **pawns.** She moves one a turn, and **each one hits the way it moves.** The squares it can reach next turn have a chalk mark on them.
- **Swap or Trade places** to get somebody off a marked square. An attack aimed at an empty square hits nothing, and the piece is left standing there looking silly (a free hit).
- Hit a piece hard enough and it's off the board. She raises an eyebrow.
- **A pawn takes one step each round.** If one gets all the way across to your side, it's a queen, and queens go anywhere. She'll let it happen while you're looking at the knight.
- She doesn't fight at all while she has more than two pieces left. She lies on a sofa.

| Move | What you see | Hits and timing |
|---|---|---|
| **Knight** | Up, over, and down, two along and one across. The hooves land first | 1 heavy, on the square, not the person: 1.3 / 1.7 |
| **Castle** | A tower with legs, straight down a row like a door being kicked in | 1: 1.0 / 1.6 |
| **Bishop** | In on one slant and out on the other, robe flying | 2, wild: 0.8, 1.6 |
| **Pawn** | One step. A shield in the ribs | 1, small. Then it's one step nearer |
| **Queen** | Everywhere | 5, wild: 0.6, 0.95, 1.5, 1.75, 2.4 |
| **Touch Move** | The Lodger reaches over, without getting up, and flicks somebody | 1, very quick: 0.45 / 0.8. You see her finger go back |
| **Castling** | She and the tower run round each other, dressing gown everywhere | she's where it was. Any attack on her this round hits stone |
| **In Passing** | You swapped. She had a pawn there | 1, on whoever's just come in |
| **Gambit** | She offers you a pawn. She pushes it at you with one toe | Take it: a free kill. Then the knight, the bishop and the castle, 3, wild, fast. Leave it: nothing, and she smiles |

**At half: SHE GETS UP.** She takes the pins out of her hair, ties the belt of the dressing gown, and steps down onto the board. She's the queen. **She moves like every piece,** and what's left of the set makes way for her. She's quick, and she's wide awake for the first time in nine years.
- **Knight's Tour** (all the knight's moves, one after another, by foot, landing in every corner of the board: 5, wild), **Pinned** (a hairpin through your sleeve into the floor. That fighter can't leave the row, or the others behind them get hit), **Blindfold** (she ties a scarf over her eyes and plays the next three turns without looking. It's no worse).

**Ultimate at 15%: MATE IN TWELVE.** She says so. She holds up her fingers. **She tells you every move before she makes it:** "Knight to Simon." The square lights. It's Simon. "Bishop to Celestia, and out." 1, 1. The set gets up off the floor to help, the ones you'd taken too, and the board tips up and becomes a wall and then the sky, and they're coming down it from
the top, and she's still counting, and the count's always right. The names come faster than she can say them, and then it's just the squares lighting. Eleven hits, some to people she's already been to twice. Then she stops, with her finger up for twelve.

There's a pawn behind her. It's a small bad one with ink on it: **Sophie's move,** out of the last bottle. It's been one step from the end of the board for nine years. It takes the step.

(If you blocked eight or more clean, it's yours, and the last hit's on her: one press, everyone. If you didn't, she looks at it, and says "Oh, very *good*," and it's hers, and it's the biggest one in the fight. If Sophie never answered the bottle it isn't there at all, and the twelfth's a queen.)

**After:** she's lying on the board looking at the ceiling, delighted. She tells you about the other game, upstairs. "Mate in one. For either of them. It's been mate in one for nine years." She's found out it's not that they're bad at chess. "Again?"

**Gives:** the White Queen, the Chequered Coat's blueprint. She'll play again any time, and each time she takes one more piece off her own side.

---

## 7. Duel 4: the rival (act 2, optional) `rival4`

Plan 52 had this on area 3's bridge. It's better here, on rooftops, on a festival night, with nothing at stake.

- **Ash alone.** He has plain steel, an ordinary sword he sharpens himself. No lightning, no ember. He calls his moves out again, for fun, and they're all true.
- **Where:** from deck to deck, over awnings, along a yard-arm, across washing lines, and it never stops moving. The Raft goes past underneath with people looking up.
- **Rule, keep up.** He starts one roof ahead. Block clean and you catch up: you're on the same roof, and that's when he can be hit. Miss, and he's a roof further. Three roofs ahead and he waits for you, sitting down, eating somebody's apple.
- **Changed 2026-12-24** (the user: "the rival fight feels a little weird skipping around so much"). The two of them now stay on a roof and fight there. The picture only moves on when Ash catches him up ("Mind the Gap", and only while there is a gap between them), and in "Down the Sail", the one move that crosses the town: a single long slide over four roofs, at most every third turn of his. "Washing Day" and "Pie" happen where they stand; in Washing Day he cuts the line and the sheets drop. The camera keeps one distance instead of going in and out for each move. In 40 test fights at 60% skill, roof changes went from 9.7 a fight to 2.3.
- Moves: **"MIND THE GAP."** (jumps it, cuts at the top, 1), **"WASHING DAY."** (he cuts the line and the sheets drop. You see his shadow, 3), **"DOWN THE SAIL."** (both of you, both swords in the canvas, trading, 4), **"SAME AS LAST TIME."** (Lightning Cross, without the lightning. You know this one), **"YOUR LEFT FOOT."** (he kicks it. He's told you about it since area 1), **"PIE."** (he throws one, 1).
- **At a quarter:** they've run out of roofs. They're on the top of the tallest mast in the town, the pair of them, on one foot each. **"ONE CUT."** The same one as duel 3, but this time nobody's angry. One press.
- Win or lose there's a hand to help you up. If you win he says it was slippery. If he wins he says it was slippery and he's sorry.
- **Gives:** the whetstone. Bond. And after it, in any later area, once a run he takes a blow for Ash that would have knocked him out. He's just there. He says he was passing.

---

## 8. Who meets whom

| Together | What they do |
|---|---|
| Walrus and Loose Cannon | He lies down at your end. It rolls to your end. He seems surprised every time |
| Swordfish and Jellies | It goes through them and comes out stinging |
| Boarder and Swordfish | He lets go of the rope and lands on its back. He's done this before |
| Two Boarders | They swing past each other and swap hats |
| Goose and anyone | Everyone else on their side keeps well away from the goose |
| Stallholder and Net Mender | A caught thing lands in the net instead of your pouch |
| Jouster and Stallholder | She sells tickets. Every tilt does a bit more |
| The Cat and the Goose | They look at each other for a whole round. Neither acts. Nobody's allowed to interrupt |
| Tin Sailor and anyone in act 3 | They wind him |
| Puffins and the Castaway | He introduces the mop. They take it down a hole. It's the end of the world |
| Moths and the Horn Blower | He blows, and they all go at once, wherever it's pointing |

---

## 9. Checked against what's in the game

| This has | Closest to | Why it isn't the same |
|---|---|---|
| The deck's lean | Heave (area 4), the wind (area 2) | Nothing to press and it isn't a push. It's a slope that both sides use |
| Trade | The Dealer's chips, the offers | Between your own fighters, free, every round |
| One lit place in the turn order | Pushes, Haste | Those move people. This moves the prize |
| The Boarder off the deck | The Skiff Man, the Line Walker | They're up until something brings them down. He's a pendulum, and the swing's length changes the timing |
| The Octopus's things | The Collector's nine weapons | It can't fight with them properly. The number held **is** the number of hits |
| The Rocketeer's sky | The Juggler | His things come down on you. Her colour counts for both sides |
| The Net Mender | The Eel-Netter (area 1) | That net's shrugged off. This one's cut by a friend |
| The Shipwright | The Stevedore's crates | Hers turn into something in three steps, and you can see what |
| The Kite Fighter | The Storm Kite, the Tamer | He's on the ground and it's paper. You choose which to hit, and the string between them |
| The Whaler's line | The Roped Man, the Harbour Master's hook | A clean block moves the line onto the boat, and that changes the hill |
| The Admirals | The Trio, As One | They'll fight each other if you let them |
| The Keeper's rooms | The Host's rooms | His slide sideways. This one's a lift, and it's the clock that moves it |
| The light burning her | Nothing | The first time winning faster costs something you care about |
| Fair and Foul | The Two Who Stayed | Those are together. These have never met |
| The bottle | The giant's fist | Everyone's inside that. Here it can be one of you, on purpose |
| The Lodger's board | The Dealer's table | Real places to stand, and pieces with their own turns |

---

## 10. Build notes
- **Files:** as area 4: `js/foes/KIND-moves.js`, `KIND.js`, `KIND-fx.js`, and one hooks file an act (`sea-hooks.js`, `raft-hooks.js`, `tower-hooks.js`). Moves laid out with `twnSet` (js/foes/porter-moves.js, juggler-moves.js).
- **Order inside an act:** the elites first, then the boss, then the commons. The elites set the look.
- **Real animals:** swordfish, walrus, octopus, goose, cat, puffins, whale. `wndSculpt`. Joints, markings, weight.
- **The whale** is the biggest thing ever drawn for this game. Draw it once, whole, at 900 wide, bent along a line, and use pieces of it.
- **Looks to show first,** three each, side by side: the Whaler, the Admirals, the Keeper, the Lodger, Fair and Foul, the Model Maker. The rest one each.
- **Try early with stand-ins:** the lift, the bottle, the Admirals hitting each other.
