# 75 · Area 4's enemies, bosses and the new frame (2026-12-24)

The user, going to sleep: "If Area 4 isn't done, finish it. Don't wait for me for any decisions and choose things like the
common enemies, the bosses, the elites, etc. ... make sure the visuals are polished. make the visuals better than you normally
would. keep animations always epic, elites have finishers, bosses have secret bosses (make those too) have ultimate hits as always."

This plan settles plan 71's open decisions, moves the ending (there are areas 5 and 6 now), and designs all 24 enemies and the
three act bosses. Names are stand-ins.

---

## 1. Plan 71's four decisions, settled by Claude
1. **The other side is a drained sea with a harbour town.** Yes, as written.
2. **The giant is a harbour worker** pulling people up by hand. Yes.
3. **His sister comes along,** solid, for the whole area. Yes. Once a fight she can step in.
4. **The ending moves to the end of area 6.** Area 4 can't end the story any more.

### Why the boats stopped (one cause behind areas 4, 5 and 6)
1. The Tailor cut a hole in the bottom of the sea. The sea ran out of it.
2. Something else fell through the same hole: **the light from the lighthouse,** far out at sea. Boats steer by it. With no
   light, no boat ever found the other shore, so they stopped going.
3. It came down on the mountain as one small lantern, still lit. A man standing at a grave found it that night. He thought it
   was her. **He is the Stranger, the lantern is his, and the Abbey is built round it.** He has never lied, because he has
   never known.
4. So everyone who has died since is stuck in the hole.

Nobody says any of this in area 4. The party only learns that the boats have no light to steer by. Area 5 finds the empty
lighthouse. Area 6 is getting the light back from him.

### How area 4 ends now
- **Act 3's boss is the Harbour Master,** with the giant behind her doing what she says. The Stranger isn't fought here.
- After the fight Tess gives the giant its finger back. It takes its arms out of the hole. The edges start to close by
  themselves, and stop a hand's width apart: seven cold swords are wedged in the gap. The Stranger is standing there.
  He won't let it shut, and he goes back down his own side.
- But with the arms out, the sea stops draining. **It comes back in.** The boats lift off the mud one at a time. The last
  picture is all of them afloat, with nobody to sail them and no light on the horizon.
- His sister looks at the boats. Ash said he'd carry her up. He asks how far it is. That is area 5.

---

## 2. The look, for everything in this area
- **The light comes from the ground.** Rim light on the lower edges (boots, chins, the underside of arms and hats), dark on
  top. Act 1: pale green-white from below. Act 2: warm orange from windows at one side and blue from the street. Act 3: soft
  white fog light all round and a lamp glow from below.
- People are in the Six-Shot, Haru and Ink Master style: the party's height or a little over, a strong outline you'd know as a
  shadow, one signature object, three materials that look different (wet cloth, brass, wood).
- Animals are real animals with real joints.
- No mouths on anything. No glow on everything: one accent each.
- **One big shape for each hit** (js/foeboost.js), made for that move.
- **Better than area 3's.** More drawings in each swing, cloth and hair that lag and settle, water that reacts to feet, a
  reflection in the wet floor where it's cheap, a real pause before the hit and a hard stop after.

---

## 3. Act 1, the dry sea floor (rule: wet sand)

**Wet sand.** Get hit without a clean block and you sink a step (boots, shins, knees). Each step makes your next turn come a
little later. Running or jumping at an enemy pulls you out. A heavy hit sinks an enemy too: three steps and it's stuck for a turn.
In code: `wsStep(u)` (0 to 3), `wsSink(F, u, n)`, `wsFree(F, u)` in js/foes/wetsand-moves.js.

### Common
**1. The Flatfoot** (`flatfoot`). A mudskipper as big as a dog: a blunt head, eyes on top that blink one at a time, arms for
fins, a tall blue back fin that snaps up when it's angry. It lives in a puddle and it is furious about you.
- **Rule, its puddle.** Between its turns it sits in the puddle with only its eyes out, and hits do half. It comes out to
  attack. Block a leap clean and it lands on its back in the open, fins going: hits on it do half as much again until its next turn.
- Moves: **Belly Flop** (a long leap, one heavy hit), **Skip** (three bounces like a flat stone, a different wait before the
  third), **Mud in Your Eye** (spits a jet of mud: that fighter's next press window is a little smaller), **Fin Fight** (rears
  up, back fin up, and slaps four times with its arms).
- Two of them: they do Fin Fight at each other first and get in each other's way.

**2. The Lamp Crab** (`lampcrab`). A hermit crab wearing a ship's brass lantern as a shell. Heavy red claws, one much bigger
than the other. The beam from the lantern is a real cone of light on the stage.
- **Rule, in the light.** It shines on one fighter. Every enemy goes for whoever is lit and hits them a fifth harder. A
  critical hit, an arrow or two clean blocks break the glass: the light goes out, it hides, and its armour is halved.
- Moves: **Point It Out** (swings the beam round, no hit, or a flash that makes the next hit harder), **Big Claw** (a slow
  windmill, then the snap), **Sidestep** (runs sideways past the row, pinching: 3), **Hot Glass** (tips its shell and pours the
  beam to a point that burns).

**3. The Barnacle Man** (`barnacle`). A drowned statue of a sailor, grown over with shells and weed, one stone arm missing.
He drags a ship's rudder and swings it like a cleaver.
- **Rule, scraped clean.** He has twelve clumps of shell. Every hit knocks some off, and you see the stone underneath. While he has more than
  four, close attacks cut the hands of whoever made them (a small hit). Arrows and spells don't care. Bare, he takes much more.
- Moves: **Rudder** (one huge flat swing), **Hard to Port, Hard to Starboard** (two swings back and forth with a long turn of the
  whole body), **Shake It Off** (throws his own shells: spends two clumps, three hits), **Keelhaul** (hooks a fighter with the
  rudder, drags them through the sand, sinks them a step).

**4. The Sand Ray** (`sandray`). A stingray as wide as the party is tall that swims under the wet sand. Standing, you see a
moving hump, two wing tips, and the tail. When it comes up it's huge, spotted slate blue with a white belly.
- **Rule, underneath.** It goes for whoever has sunk deepest. While it's under, close attacks do half. A clean block of
  Breach throws it onto its back on top of the sand.
- Moves: **Breach** (bursts up under a fighter, over the row, and slams down flat), **Tail** (the tail comes out of the sand
  behind them: two whips, one low and one high), **Undertow** (circles one fighter and the sand turns: 3, sinks), **Glide**
  (skims the surface through all of them, wing tips cutting).

**5. The Thief Gull** (`gull`). A gull the size of a goose, dirty white, one bad eye, very rude.
- **Rule, finders keepers.** Once it has an item out of your pouch it flies about with it. On its next turn it uses it on
  itself. Hit it hard enough first and it drops the item on whoever hit it, and it works for them.
- Moves: **Snatch** (a stoop past a fighter's bag), **Dive** (one straight drop), **Chips** (a furious peck: five quick, one late),
  **Mine** (stands on a fighter's head and flaps, 2), **Scream** (calls the next enemy's turn sooner).

### Elites
**6. The Figurehead** (`figurehead`, elite). A carved wooden woman who walked off the front of her ship. Painted hair in stiff
waves, gold leaf peeling, one arm stretched forward for ever, blue paint gone to bare wood. Taller than the party. Everything
about her is one long forward curve.
- **Rule, under way.** Each turn nobody hits her hard she picks up a knot of speed (0 to 4), shown by the sand curling up at
  her feet like a bow wave. Her hits get heavier with it and she can't stop: at 3 or more she goes straight past and has to turn
  round. A clean block of a charge takes two knots off, and at 0 she stands still and creaks.
- Moves: **Cast Off** (a slow lean, then the charge), **Bow Wave** (a wave of wet sand off each side), **The Arm** (sweeps the
  outstretched arm round: 2), **Splinter** (cracks along her side fly off: 3), **Come About** (a turn so wide it takes in the
  whole row), **Dead Ahead** (only at 4 knots: straight through one fighter and off the stage, back in from behind).
- **Finisher, once at 30%: FULL SAIL.** She raises her arm. Behind her the sand splits and her own ship comes up out of it, bow
  first, rotten and enormous, sails filling with light from below. She climbs back to her place on the front of it and the
  whole ship comes down the stage. Bow wave, bow wave, the anchor swinging in, then the bow itself, and it breaks apart over the
  party in planks. 5 hits.

**7. The Captain** (`captain`, elite). He never left his ship, so when it rotted he kept the wheel. A big old man in a long
wet coat and a hat gone soft, a beard like rope, the ship's wheel strapped on his back with a cutlass through it. He fights with
the wheel: rolls it, catches it, spins it as a shield, stands on it.
- **Rule, the heading.** The wheel has eight spokes and one is brass. Each of his moves turns it one spoke. When the brass one
  is at the top his next move is a **broadside:** the same move with cannon behind it (one more hit, heavier). A clean block turns
  the wheel back one. So you choose when it comes.
- Moves: **Hard Over** (bowls the wheel along the floor; it goes past and comes back), **Spokes** (catches a weapon in the spokes and
  wrenches: 2), **Cutlass** (three plain good cuts), **Lash Her Down** (stands on the wheel and runs it over somebody),
  **All Hands** (a line of oars comes out of the sand and rows through the row), **Hold Fast** (guard behind the spinning wheel: throws back a
  part of what hits it until his next turn).
- **Finisher at 30%: GOING DOWN WITH HER.** He drives the wheel into the sand and turns it as far as it goes. The stage tips.
  Gun ports open along the wreck behind him in a row and fire one after another, a flash first in each port so you can see the
  order. Then he comes down the slope riding the wheel, cutlass out. 6 hits.

**8. The Heron** (`heron`, elite). A grey heron taller than the party. It stands on one leg in a sheet of still water and does
nothing at all. Real bird, beautiful, a bit frightening.
- **Rule, patience.** It strikes once, faster than anything in the area, after a wait that's different every time. Its neck
  folds a little before each strike and that is all the warning. Press early and you've scared it: it steps, and strikes at once.
  Three clean blocks in a row and it takes off and lands again, upset, wings open: an opening.
- Moves: **Still** (one strike), **Still, Still** (two, the second after another full wait), **Step** (walks slowly between the party,
  lifting its feet right up, and strikes the one it has just gone past), **Wing Shade** (makes a tent of its wings over one
  fighter and it goes dark: 1), **Take Off** (three beats of the wings that push, then a dive).
- **Finisher at 30%: LOW WATER.** Everything goes quiet. The floor turns to a mirror from edge to edge. One feather comes down.
  When it touches the water: white lines, one through each fighter and one more, almost too fast to see, and the rings spread
  after it from all four places at once. The waits are the hard part.

---

## 4. Act 2, the harbour town (rule: make yourself at home)

**Offers.** Once a round somebody on the enemy side offers one fighter something nice (a chair, soup, a coat, a song).
**Thank you** or **No thank you.** Three thank-yous in one fight and that fighter goes to bed for the rest of it. In code:
js/foes/offers-moves.js (`ofrGive(F, u, id)`, `u.ofrN`).

The staff are cheerful, smart and good at their jobs. Uniforms: deep blue, brass buttons, cream shirts, warm window light.

### Common
**9. The Porter** (`porter`). A small round man under a stack of luggage twice his height: trunks, hatboxes, a birdcage, a
stuffed fish. The stack sways a beat behind him, always.
- **Rule, "I'll take that for you."** He takes one of your fighters' charms and puts it on top. It doesn't work while he has it.
  The stack has five bags; every heavy hit knocks one off, and at none left it all comes down on him, you get your charm back, and he
  sits on the floor.
- Moves: **Mind Your Backs** (runs through with the stack leaning), **Hatbox** (throws three round boxes, one of them has something in it),
  **Trunk** (puts one down in front of him and shoves it across the floor), **Top Heavy** (the whole stack tips over onto one fighter, waits, waits, and he
  catches it).

**10. The Laundress** (`laundress`). A strong woman with her sleeves rolled up, a basket, a wooden bat for beating rugs, and a
washing line across the stage.
- **Rule, behind the sheet.** She hangs a sheet and everyone behind it is only a shadow on it. You block by the shadow. Fire
  burns it, or a clean block of an attack through it pulls it down on whoever threw it (they lose a turn's worth of time).
- Moves: **Wring** (twists a wet sheet into a rope and cracks it, 2), **Beat** (the rug bat, overhead, dust everywhere),
  **Snap** (flicks a towel: three fast, one held), **Hang Out to Dry** (pegs one fighter to the line by their collar for a round:
  they can still hit but can't dodge).

**11. The Bell Boy** (`bellboy`). About thirteen, fast, brass buttons down to his knees, a pillbox hat, one brass desk bell.
- **Rule, "Front!"** He rings the bell and another enemy goes straight away. Look at him (aim at him) and he runs behind someone.
  Alone, he rings for himself and does everything at double speed until he's out of breath.
- Moves: **Front!** , **Right Away** (runs through all of them with a tray, 3), **Room Service** (lifts the silver cover: something jumps
  out), **Revolving Door** (spins so fast he's a blur, 4 taps and a trip).

**12. The Cook** (`cook`). A very large man, a tall white hat, a ladle as long as a spear, a pot on wheels with a fire under it.
- **Rule, it's nearly ready.** The pot has three things in it (one goes in each turn, you can see which). His side eats: heals and hits
  harder. Hit the pot hard twice and it goes over: the soup runs across the floor on his side and burns them.
- Moves: **Taste This** (the ladle, flung: hot), **Tenderise** (two mallets, five hits on one fighter in a real cooking rhythm), **Flip** (flips a
  fighter off a huge pan and catches them on it), **Order Up** (plates down the row like frisbees).

**13. The Barber** (`barber`). Thin, a striped waistcoat, a waxed moustache (it must not read as a mouth), a razor, a brush, and
the striped pole from outside his shop, which he uses like a staff.
- **Rule, in the chair.** He spins one fighter into his chair. Until they block one of his razor moves clean they can't be swapped,
  and he only wants them. A clean block of the razor is a close shave: that fighter gains 1 Focus and looks great.
- Moves: **Lather** (a whirl of foam; the fighter is a white shape until they block something), **Just a Trim** (six tiny quick cuts
  then a stop, then one), **Pole** (staff work with the stripes turning, 3), **Hot Towel** (over the face, then the slap).

### Elites
**14. The Night Clerk** (`nightclerk`, elite). Very tall, very thin, tiny glasses, slicked hair, a high counter bell, and an iron
ring with forty room keys on it that he swings like a flail.
- **Rule, checked in.** Every hit that gets past you hangs a key on you. A clean block hands one back. **At three keys a door opens
  under you** and you fall out of another door over the stage: heavy, and the keys are gone. He can also throw you a fourth.
- Moves: **Your Key** (the ring on its chain, 2), **Sign Here** (his pen down a long line of paper that wraps you, 3), **Which Floor?**
  (he steps in one door and out of another behind you), **Ring for Service** (the bell, one note, and all the doors you have
  keys for rattle), **Late Fee** (counts on his fingers, then hits you with each one: as many hits as you have keys, plus one),
  **No Running in the Halls** (a carpet pulled out from under the row).
- **Finisher at 30%: EVERY DOOR AT ONCE.** The stage goes down a long hotel corridor with a dozen doors. He runs in one and out of
  another, further and nearer, up on the ceiling, out of the floor, and each time he's out he hits somebody. The door that's about to
  open has light under it. The last one is a door as tall as the screen that falls flat on everybody. 7 hits.

**15. The Bath Attendant** (`bathhand`, elite). A huge calm woman in a white wrap and wooden sandals, towels over one arm, a
bucket on a rope, steam coming off her.
- **Rule, hot then cold.** Hot moves leave a fighter steaming. Cold on a steaming fighter does double and dazes. Cold on one who isn't
  is nothing much. Steam hides whoever is behind her. A clean block of the hot one means you were never hot.
- Moves: **Bucket** (swung on the rope, once round her head and over somebody), **Scrub** (a long brush, back and forth, 4),
  **Hot Stones** (three, off a shovel), **Cold Plunge** (picks a fighter up, very gently, and drops them in), **Towel Whip** (2, the
  loudest sound in the act), **Breathe In** (all the steam goes back into the bucket, and comes out).
- **Finisher at 30%: THE BIG BATH.** She pulls a rope. The wall behind her opens and it's a bathhouse with a wooden tub the size of a
  ship. She tips it. Hot water comes down the stage in three waves, each fighter carried up on it, then the plug goes and
  everybody is pulled round in a circle, then the cold tap. 6 hits.

**16. The House Band** (`bandfiddle`, `bandcello`, `banddrum`, elite, three of them). Three thin old players in black suits gone
green at the elbows. The fiddle hops about, the cello never gets off his chair (it walks), the drummer has everything strapped on.
- **Rule, in time.** Their song is the fight's music. Their hits land on its beat. While all three play, everyone on their side is
  faster. **Beat one and its instrument drops out of the real music.**
- Moves: fiddle: **Bow Work** (4 quick), **Pizzicato** (three plucked strings that ping across), **Solo**. Cello: **Low Note** (a wave along
  the floor), **Walking Bass** (the chair walks through you, 4 steps), **Spike** (the cello's foot, one hard thrust). Drum: **Roll** (gets faster),
  **Rimshot** (one), **Bass Drum** (rolls it).
- **Finisher, when only one is left: LAST DANCE.** He picks up the other two instruments and plays all three. The whole song comes back at once and he
  fights a full waltz across the stage. 8 hits, all on the beat.

---

## 5. Act 3, the long pier (rule: heave)

**Heave.** The rope creaks, then goes tight, and the whole pier slides toward the giant. One press for the party. Clean: everyone holds.
Missed: everyone slides back a place in the turn order. Enemies who aren't holding on slide too. In code: js/foes/heave-moves.js.

### Common
**17. The Empty Boat** (`emptyboat`). A small blue rowing boat that rows itself along the planks on its oars, like a beetle. No
one is in it. There's a cushion, a lunch tin and an umbrella.
- **Rule, room for one.** It scoops up a fighter and rows off with them. They come back after a round. While they're in it they can
  still act, and everything they do to the boat does double.
- Moves: **All Aboard** (the scoop), **Oars** (two slaps, left and right), **Ram** (backs up, puts its bow down, comes), **Umbrella** (opens it, spins it, the spray
  hits everyone).

**18. The Seals** (`seals`). Five seals asleep in a heap on the pier, one enemy. Real seals.
- **Rule, let them sleep.** They all start asleep and do nothing but snore. Every hit wakes one (a move with six hits wakes the lot). An attack has as many
  hits as there are seals awake. So hit them with one big thing at a time.
- Moves: **Slide** (each one that's awake slides through on its belly), **Slap** (tails, one after another), **Pass It** (a glass float is
  flipped nose to nose and then at somebody: you can see who has it), **Pile On** (all five).

**19. The Oil Man** (`oilman`). Sells lamp oil. A glass tank on his back with brass fittings, a hose, a wick lighter in his teeth's place on a chain,
greasy apron, thick goggles.
- **Rule, topping up.** His hose takes ultimate charge from whoever has the most. The tank fills and glows, and you can see how full it is.
  Full, he spends it all in one jet. A fire hit on the tank when it's more than half full blows it up on his back.
- Moves: **Top Up** (the hose, a tug of war: one press), **Drip** (a line of oil along the floor), **Light It** (and then it goes),
  **Jet** (a long flame swept across), **Wipe Your Feet** (slides through the oil on his knees, wrench first).

**20. The Line Walker** (`linewalker`). A docker who fights from the ropes overhead: bare feet, a red sash, a cargo hook in each hand.
- **Rule, up there.** Out of reach of close attacks until the heave shakes the rope. Then he has to hang on with both hands and
  everything reaches him. A clean block when he swings down pulls him off it.
- Moves: **Swing Down** (one long arc, hook first), **Two Hooks** (hangs by his knees and slashes, 4), **Load** (cuts a sling and a net of
  barrels comes down), **Tightrope** (runs the rope, drops, bounces back up, again further along: 3).

**21. The Ticket Man** (`ticketman`). A peaked cap, a very straight back, a satchel of tickets, a ticket punch as long as his arm.
- **Rule, tickets, please.** He goes to a fighter with no ticket and sends them to the back of the queue (their turn comes later). Block
  that one clean and he punches your ticket: that fighter is fine for the rest of the fight. With all three punched he has nothing left to do but
  salute, and he hits like a wet paper bag.
- Moves: **Tickets, Please** (the punch, once, right in front of your face), **Not Valid** (four punches along you, clack clack clack, clack), **Mind the
  Gap** (lifts a plank with his foot), **Roll of Tickets** (a long paper whip, wraps and pulls).

### Elites
**22. The Signalman** (`signalman`, elite). Young, serious, white uniform with the sleeves tied back, a signal flag in each hand,
long poles.
- **Rule, he never lies.** Before every attack he holds a flag position for a moment. Each position means one thing, the same all fight:
  which fighter, and how the hit comes (straight away, late, twice). Learn four and you've beaten him. From half health he signals two moves at once.
- Moves: **Red Up** , **Blue Across** , **Both Down** , **Crossed** (each one his own body and the flags as weapons: a spear lunge, a spinning sweep, a
  double slam, a leap), **Say Again** (repeats his last), **Out** (wraps a flag round a fighter and spins them off).
- **Finisher at 30%: EVERY FLAG WE HAVE.** He runs a line up into the fog and forty flags break open along it. Six of them light up in order, one colour for each
  fighter. They go out. Then it all happens in that order, with him running the whole length of the line above and coming down at each one. 7 hits.

**23. The Stevedore** (`stevedore`, elite). The strongest person in the game. A woman with a leather shoulder pad, a flat cap and
arms like barrels, moving crates. She'd rather not be interrupted.
- **Rule, leave it where I put it.** What she throws stays where it lands, up to four crates. Hit a crate (or block one clean) and it goes back at
  her. She can stack them for cover. Some have things in: a bomb, a goose, a potion.
- Moves: **Mind Out** (one crate, thrown), **Two at a Time**, **Rolling Barrel** (3), **Shoulder** (walks through you with one on her shoulder),
  **Stack** (cover), **Give Me That** (picks a fighter up as if they were a box, looks for the label, and puts them down hard at the end of the row).
- **Finisher at 30%: THE WHOLE LOT.** She spits on her hands (seen as a gesture, no mouth). She gets her fingers under the pier itself, and lifts. The whole thing
  comes up like a rug, everything on it slides at the party: barrels, crates, a boat, and then she walks up the slope under it and lets go. 6 hits.

**24. The Swimmer** (`swimmer`, elite). An old woman in a striped bathing suit, a rubber cap with flowers on it and goggles. She has
swum this sea every morning of her life and she isn't going to stop because there's no water. **She swims in the fog.**
- **Rule, hold your breath.** She dives into the fog and only her wake shows on top of it. While she's under, hits do a third. She has breath for
  three moves (a row of bubbles over the wake); each clean block knocks one out of her. When it's gone she comes up coughing with her cap crooked: an opening.
- Moves: **Front Crawl** (straight through the row, an arm over each one: 3), **Butterfly** (up, over, down with both arms, twice), **Backstroke** (drifts past looking
  at the sky, kicks), **Tumble Turn** (off an invisible wall, feet first), **Diving Board** (climbs a lamp post, bounces, a perfect dive: 1), **Lifesaver** (one arm round
  a fighter's chest and tows them off, kicking).
- **Finisher at 30%: THE CHANNEL.** She does her stretches. Then she swims it: lap after lap across the whole stage, and every lap pulls the fog up higher behind her until it's a wave as tall as
  the screen. She rides down the front of it. 6 hits, and then it breaks.

---

## 6. The bosses

### 6.1 The Pilot (act 1) `pilot`
As plan 71 §6.1: cheerful, sunburnt, a long sounding pole with a lantern on the end. Everything she does hangs off the pole.
Straw hat on her back, rolled trousers, bare feet, a red neckerchief.
- **Rule, the safe path.** Each round she plants a lantern at one of your three places. Whoever stands there can't sink and her big move at the end of the round can't
  reach them. Swap to choose who gets it.
- Moves: **Sounding** (pole tip down: one, a wait by how deep it goes), **Mark Twain** (two, deeper each time), **Vault** (over, and the lantern comes round after her),
  **Round the Pole** (plants it and swings, feet first, 3), **Soft Patch** (stamps: the sand under one fighter gives), **Follow My Light** (the lantern draws a figure and the pole follows
  it, 4), **Stilts** (stands on top of the pole and falls on you), **End of the Round: High Water Mark** (the big one, everyone but the safe place).
- **Half: the fog comes in** and she puts her light out. Then she hooks a chain and hauls a whole wreck upright, and fights along the top of it.
- **Ultimate at 15%: I'LL WALK YOU IN.** She lights every lantern on the sands at once, a line of them to the horizon, and runs it: she vaults post to post, faster each time, each landing
  a hit, a ring of light under each, and at the last one she goes up so high she's a star, and comes down with the lantern first. 9 hits.

### 6.2 The Host (act 2) `host`
As plan 71 §6.2: white gloves, a tailcoat, silver hair, a tray that never tips.
- **Rule, he makes you well.** At the end of each round he heals everyone, a lot. Anyone at full health when the round ends goes to bed for two turns. Being hurt is safe.
- **He fights with the house:** tablecloth, trays, bell rope, trolley, curtains, chandelier. The fight slides from room to room without a cut.
- Moves: **After You** (a bow, and the door), **Tablecloth** (whips it out from under everything: nothing falls, 1 then 1), **Silver Service** (knives, forks, spoons in
  order from the outside in, 5), **Trolley** (rides it through), **Bell Rope** (pulls: something comes down on you, somewhere), **Turn Down the Bed** (a blanket over one fighter,
  tucked in, 3), **Corkscrew** (a spin on one toe with the point out), **Nightcap** (a tray of glasses, thrown, one after another, caught, all of them).
- **Half: the ballroom.** The lights come on, every chair is empty, and he sees it. He takes his gloves off.
- **Ultimate at 15%: DINNER IS SERVED.** Fifty tables lay themselves the length of the room. He dances down the middle of them. Every cover comes off and what's under each is a blow, course by course: soup
  (a wave), fish (a shoal of knives), the roast (a trolley on fire), pudding (a bell the size of a house). And then he folds his napkin. 10 hits.

### 6.3 The Harbour Master (act 3) `harbourmaster`, and the giant
A small, upright woman of sixty in a long oilskin coat, with a cap, a brass whistle, white gloves and a rolled chart under one arm. A crane hook on a chain is her weapon. **The giant
does what she tells it.** She has told it to pull until the boats come in, and she has never told it to stop.
- **Rule, orders.** She whistles, and the giant does something at the end of the round: short and short: **Haul** (a heavy heave), long: **Lift** (the end of the pier goes up), short, long: **Hand** (it comes down flat on
  one of three places, shown by its shadow). Block her whistle move clean and it doesn't hear.
- Her moves: **Hook** (the chain out and back, 2), **Swing the Load** (rides the hook round the whole stage), **Chart** (unrolls it along the floor and pulls), **Late** (looks at her
  watch, waits, and hits you exactly when she said), **Cast Off** (a rope as thick as a tree lets go and whips across everyone), **In My Harbour?** (three hits with the rolled chart, very quick, very cross).
- **Half: she tells it to look.** The hill behind the fog turns round. The giant's face, for the first time: stone and moss and a very gentle look. From then on it's in the fight, one hand at a
  time, and she rides on its palm.
- **Ultimate at 15%: BRING THEM IN.** She blows the whistle and doesn't stop. The giant hauls on every rope in the harbour at once. Boats come sliding up the mud and over the pier one after another, she runs across the tops of them, and
  the last thing on the end of the last rope is the hand itself. 10 hits.
- **After:** nobody has ever told it that it can stop. She does.

### 6.4 The secret bosses
- Act 1: **the Climber** (built). Moves here from area 3.
- Act 2: **the Juggler** (built). Moves here from area 3.
- Act 3: **the Tailor** (plan 72 §4). To build. Look B.

---

## 7. How to build one (for helpers)
See docs/plan/75-build-notes.md.
