# 89 · Pair moves and the team move, the Naruto Storm way

Written 2026-12-26. The user: "redesign/enhance all of the pair moves to make them look and feel super cool and unique with effects that don't look out of place and look perfectly sculpted for the fight", then "a full-on TEAM move that is super awesome and takes inspiration from team moves from Naruto Storm games like akatsuki, hokages, team 7, madara obito, etc."

What's built so far is in `docs/changelog.md`. The toolkit is `js/pairkit.js`. Film any move with `node tools/pairfilm.js <move> OUT.jpg "2:26:0.5"`.

## What was wrong

Filmed all ten first.

- Enemies stand in a row and flinch. Nothing ever picks them up.
- Thin smooth lines, stars and rings are drawn over the pixel art. They're the part that looks out of place.
- The two of them take turns. They hardly ever hit together, and there are gaps of a second or more with nothing going on.
- The endings are small. There's no quiet before the hit, no big blast, no pose after.

## What the Storm team ultimates do

1. Both of them arrive, and one picture tells you who they are.
2. The two of them fight together, and the enemy never gets a moment to itself. (This line used to say it goes up in the air and doesn't come down. All ten moves then did exactly that, see "Every fight its own".)
3. Something huge gets made, and it takes both of them to make it.
4. Everything stops.
5. It lands. A couple of ink frames, black on one color, then you see it from far away.
6. They're standing with their backs to it.

Every move here has those six parts. What happens in them is different for each one, and so is the camera, the shape of the big thing and the way it hits.

## Rules for all of them

- **One sentence.** If the idea can't be said in one, it's two ideas.
- **Every fight is its own.** Only Firestorm and Crossfire throw enemies about. The other eight each have one thing they do to them, and it isn't that. See the next section.
- **A hit touches.** The blade, boot, arrow or ice is on the body on the frame it lands.
- **The big thing is a solid object.** It has a light side and a dark side, a hard edge, weight, and it stands on the floor or throws light on it.
- **Pixels only.** Whole pixels, 4 to 6 picked tones from dark to light, stepped fades. No smooth strokes, thin glowing lines, rings or stars.
- **One big shape at a time.** Everything else gets out of its way.
- **Nobody falls before the last hit.** Enemies hold at 1 HP so the ending always plays.
- **28 to 32 s** from the start to the finish card (Firestorm and Crossfire stay as long as they are). The extra time is fight and climax, never slower pauses. Nothing still for more than half a second except the one held quiet beat.
- The five keys at the start, the areas, the lines, the damage and the costs don't change.

## Every fight its own (2026-12-27, after the user saw them side by side)

What they said: "i also want them to be original! they feel like it for the msot part but i am seeing a lot of like the same enemies being tossed around type deal, and the setpieces are all great and unique tho! i want a bit more." And: "all of them could [be visually improved] after cross cut and storm fire", "can we get an increase in length across the fights, and visual improvements". So Firestorm and Crossfire are the bar and stay as they are, and the other eight and the team move get worked on again.

They're right. Between about 4.5 and 8 seconds nearly every move had the same beasts turning over in the air, because this plan told everyone to do that. From now on:

- **No launching, juggling, slamming or tumbling** outside Firestorm and Crossfire. If an enemy leaves the ground it's because of the one thing this move does to them.
- **They stand their ground.** They wind up, swing, miss, turn round, brace, dig in, get driven back. `js/pairfoes.js` plays any enemy's own attack, holds it halfway, turns it round, throws its shadow, makes it out of ice or bronze, or cuts it in two. Its header lists everything.
- **The fight gets 7 to 10 s** and it escalates: three or four steps, each one a bigger or faster version of the same idea, the last one leading straight into the big thing.
- **The climax gets 8 to 12 s**, counted from the quiet beat to the last picture. Longer means more happens, not that it's slower.
- **The set pieces stay.** They liked those. Make them better drawn and bigger, don't swap them for something else.
- **Two moves next to each other should never share a picture.** If a frame of yours could be from another move, change it.

| Move | What happens to the enemies |
|---|---|
| Firestorm | Juggled |
| Crossfire | Hit back and forth |
| Thunderline | Outrun: they chase, and the lightning keeps catching them |
| Arrowstep | They swing at him and he's never there |
| Rime Spiral | Frozen where they stand, and skated round |
| Dawnbreak | Driven back by light, on their feet, then cut in half |
| Sunfall | Hunted by hawks, herded off a cliff |
| Great Bell | Stopped between one beat and the next |
| Tide Hymn | Dragged under the sea |
| Night Hunt | Pinned to the ground by their own shadows |
| All of Us | Something different for each of the five |

## The bar, as of 2026-12-27: read this before anything else

Firestorm is finished and the user said so: "thats it okay take THIS level of polish and uniqueness to the other pair moves, each being equal or even more epic and cool". It took five versions. This is what the last four of them were about, so start there and don't repeat them.

1. **It becomes the thing.** The first try had energy going up and a small sword getting bigger. The user: "not energy go up and the sword just gets bigger but the energy BECOMES the sword". What's approved: strands of it trace the outline in empty air, the outline fills, it shines, the light breaks off in pieces, and the real thing is underneath. Every move here has a moment like that, where what the two of them have been throwing about turns into the big thing in front of you, in steps you can follow. A big thing that fades in, pops up, or grows from small to large isn't done. **It has to turn into it a different way in each move** (table below).
2. **The combo builds it.** What's lying about from the fight is what the big thing is made of. Nothing comes from nowhere.
3. **Charged, then a real swing.** "the sword charged up at the top and then the descent is a strong swing downward". The last blow has a wind-up you can feel in the body, a held breath, and then all of it at once.
4. **The end has to feel like the end.** "it shrinks in ... and then it like explodes or does something that leaves it feeling like, oh okay, that's the end". The last hit is bigger than everything before it, and what happens to the big thing afterwards is part of the show.
5. **No jumps in the important parts.** The change from one thing to the next is one unbroken movement: the camera moves with it, nothing blinks from one state to the other.
6. **Nothing borrowed from Firestorm or from each other.** Not the outline filling with light, not the straight column, not the ring in the clouds, not the sword as long as a street.

| Move | What turns into the big thing, step by step | The swing at the end | What happens to the big thing | Seen from far away |
|---|---|---|---|---|
| Crossfire | Every pass of the rally leaves a burning line on the lake, his orange or Simon's violet. The lines stay. When the two of them cross for the last time, every line on the water catches at once and stands up as a wall, from the corners in | The two swords drag the walls shut like two halves of a gate | Where they meet the two colors plait into white, and the lake stands up in four corners and comes down as rain | A burning cross on a black lake, from the hill |
| Sunfall | The arrows line up nose to tail and are a spine. More slot in along it: ribs, then the long bones of the wings. Feathers lay themselves down over them from the neck back, each one an arrow catching fire. The eye opens. The first beat of the wings clears the clouds | It folds, and he leans on its neck, and they go | The bird pulls itself in as it falls until it's an arrow again, one as big as a tower, and that's what goes through the sea of clouds | The hole, with day coming up through it |
| Dawnbreak | The flowers give their light back. It runs down the stems and over the hill to her lantern, the field going dark behind it, up her staff, and along his blade, and the blade is the only light left | Low and flat, from behind him, feet dug in, the whole body turning | The cut is in the night itself. The top half and the bottom half come away from each other like cloth, with the stars sliding down the fold, and the sun is behind it | Two small people in front of a sun |
| Arrowstep | Each arrow that hangs turns into him: the shaft is the rapier, the feathers are the coat. Then they fold up again: every Simon steps into the one next to him, twelve, six, three, one, and he's holding all twelve arrows as one | One shot. He goes with it | It's through the mountain before you hear it. The mountain waits, and then the top slides off along the cut | The hole with the sky in it |
| Rime Spiral | The ribbons of ice he cut in the air start to curl. Veins of frost grow out of their edges like the bones of a leaf, glass closes between the veins, and each ribbon is a petal | Straight down off the tip, one hand behind his back | The outside petals go first, one at a time, each landing on the ice like a slab, then two, then all of them, faster and faster, and the bud in the middle goes last | The rose under the lights, losing its petals |
| Night Hunt | All the shafts of moonlight they used in the hunt swing round like searchlights and meet in Tess's hand: that's the string and the arrow. The moon comes down and the shadow slides across it until it's a bow | Both of them lean back on it with their whole weight | The arrow makes a road, the trees lie back from it, and then they stand up again one after another and it's gone | One silver road through miles of dark trees |
| Thunderline | The bolts on the ground are its bones: a spine, ribs, legs that fork like lightning does. The storm comes down and wraps round them for a hide. The antlers go up into the cloud and catch. Its first breath is the thunder | It paws the ground twice and goes, head down | It goes off the end of the ridge and up, and with every stride there's less animal and more bolt | The storm lit up from inside, a stag running through it, and the thunder coming late |
| Great Bell | Her notes hang in the air as rings, one over the other, the shape of a bell with nothing in it. Gold pours down over them from her lantern, white hot, and sets from the top down into bronze. He carves it while it's still warm | The bell comes down off its highest point and he's running to meet it | It cracks along the line he cut, opens like an orange, and the pieces are leaf before they land | The town, bells answering roof by roof |
| Tide Hymn | The pillars and whips of water all run back out. The whole tide goes out, off the temple floor, past the edge of the picture, and it's quiet. Then it stands up. That's the whale: a hill of water first, then the jaw, the grooves, the eye, and the sea running off a real animal | The long hang, then its whole side | The sea comes back in over everything, and closes, and it's flat | The temple, tiny, and the crown of water |

**How to know it's there.** Film the change from the fight to the big thing at 0.05 s a picture and lay it out in one sheet. Somebody who has never seen the move should be able to say what's turning into what. Then put the sheet next to Firestorm's (12.0 to 14.5) and be honest about which one you'd rather watch.

---

## Where it stands (2026-12-28)

- **Approved:** Firestorm (v5) and Crossfire ("all of them could after cross cut and storm fire"). Leave both.
- **Everything went over twice more on 2026-12-28**, on their word ("improve visuals across all of them a bit more, and make them more epic and fun to watch", then "i think some can still look better so just improve visuals across all of the pair moves and all of us move even more"). What changed is in "Two more passes" near the end. Only Sunfall has been filmed since. They said no more films until they ask.
- **Remade, waiting on a verdict:** Arrowstep (32 s), Thunderline (33 s), Dawnbreak (new ending: no second pass, the light really goes as far as it says, and the cut opens on the dawn), Rime Spiral, Great Bell (32 s), Sunfall (33 s, redone from start to finish 2026-12-28), Night Hunt (33 s), Tide Hymn (32 s). All eight are done; what's left is what the user says about them.
- **Team move:** fourth version (2026-12-28), 59 s with all five, waiting on a verdict. Not filmed. `js/team.js` (who, when, the clock, the camera, the menu), `js/team-fight.js` and `js/team-tree.js` (the fight at the tree), `js/team-wheel.js` (the two fights at once), `js/team-climb.js` (all five dress the knight at once), `js/team-road.js` (the run down its sword), `js/team-end.js` (the knight on its feet and its blow), `js/team-dusk.js` (the slice and the sunset), `js/team-sets.js` (the places), `js/team-knight.js` and `js/knight-data.js` (the knight). On Ash's menu under Ultimate, from the second pair move on, once a fight; `?team=1` turns it on, and `Ultimate-Preview.html` plays it with sound or lets you press the keys.
- **Tests in the real game page:** `tools/audit/pairkit.js` (each pair move with every key, with none, and on one enemy that dies at the first blow with reduced motion; the fight comes back as it was; every sound exists), `tools/audit/teammove.js` (the same for six line-ups of the team move, and auto-battle), `tools/audit/pairpower.js` and `tools/audit/teampower.js` (how hard they hit), `tools/audit/sounds.js` (every sound in the game played once with real audio). `tools/audit/pair-performance.js` was written for the old way of drawing pair moves and finds nothing to test now; `pairkit.js` does its job.
- **How hard they hit:** about 1.4 times the two ultimates a pair move uses up, on one enemy. The team move the same against its three, and about 1.9 on three enemies (`OFT.power`).

## The ten

| Move | Who | The idea in one sentence | The big thing | How it lands |
|---|---|---|---|---|
| Firestorm | Ash, Sophie | Her storm gets inside his fire, and he pulls the whole tornado down as one sword | A tornado of fire with lightning in it | Straight down |
| Crossfire | Ash, Simon | They cut from both sides at once until the lake is burning in an X | Two walls of fire across the lake, one orange, one violet | From four corners |
| Sunfall | Ash, Tess | A hundred burning arrows turn into a bird, and he rides it down | A firebird as wide as the sky | A dive on a slant |
| Dawnbreak | Ash, Celestia | She puts the light of the whole country on his sword and he cuts the night open, and the dawn is behind it | A blade that is the only light left, then the dawn | One long cut, across everything |
| Arrowstep | Simon, Tess | Every arrow she shoots is a door he steps out of | A dome of hanging arrows, then one shot through a mountain | Inward from everywhere, then straight through |
| Rime Spiral | Sophie, Simon | He skates up her frozen storm and she closes it into a rose around them | A rose of ice taller than the screen | One stab down its heart, and it breaks outward |
| Night Hunt | Tess, Celestia | They bring the moon down and use it as a bow | A crescent moon with a string of light | A lane of light away through the trees |
| Thunderline | Sophie, Tess | Lightning runs down a line of arrows, gets up, and it's a stag, and they ride it | A stag of lightning, its antlers the bolts | A charge, left to right |
| Great Bell | Simon, Celestia | She drops a cathedral bell over them and he's the clapper | A bell the size of a house, carved while he runs round it | Out in rings over the floor |
| Tide Hymn | Sophie, Celestia | They sing, and something under the water answers | A whale | Up through the floor, a long hang, then down |

---

### Firestorm
**Keeps:** his fire charging, her static jumping between them and into his sword, the dash with afterimages, the strike from the sky with her lightning.

1. **Stance.** He drops in and drives the sword into the hexagons. Fire runs out along the cracks. She lands behind him, back to back, book open. Behind them a wall of fire and a wall of storm cloud meet in the middle. Both are black against it.
2. **Combo.** Her bolt comes up out of the floor and pops the first one. He's already there: rising cut, boot, down into the second. Static jumps from body to body and each one it touches gets thrown up at him. He goes through all three in the air, one long burning line that turns corners.
3. **Build.** The line he left keeps burning and starts to turn. It closes in, lifts, and it's a tornado, first knee high, then over the top of the screen. The enemies go round inside it. She walks up to it and pushes her storm in through the side, and the inside goes violet.
4. **Quiet.** Up on top, over the clouds, he's hanging upside down with the sword over his head. The whole tornado runs up into the blade and it's gone. One second of nothing, stars, and a blade as long as a street.
5. **Hit.** Straight down. Ink frames in orange. From far away: a column of fire on the plain, lightning crawling up the outside, and a hole punched in the clouds above it.
6. **After.** Her book shuts. He puts the sword on his shoulder. It starts to rain, and the rain hisses.

### Crossfire
**Keeps:** cutting from both sides, the mask coming off, his sword thrown to Simon and thrown back, the joint finish.

1. **Stance.** They walk past each other on the lake, the wrong way round, and the swords touch once as they pass. The moon behind them has a line through it.
2. **Combo.** They keep one enemy in the air between them and hit it back and forth across the lake, faster each time, the others knocked up and added in. Ash throws his sword through all of them. Simon catches it on the far side, and comes back through with two swords, spinning.
3. **Build.** He throws it back. They run to opposite corners and cross, each one dragging the tip through the water. Fire stands up out of the line behind each of them, one orange, one violet. Where they cross it burns white.
4. **Quiet.** They've stopped, backs to it, on opposite sides. Water drops hang in the air. Simon puts the mask back on.
5. **Hit.** The X closes on the middle. Ink frames, black on violet with the X in orange. From a hill above the lake: four walls of fire, and the water standing up between them.
6. **After.** The water comes down as rain. They're both already walking.

### Sunfall
**In one sentence:** he cuts her arrows into hawks, the hawks hunt, and in the end they're one bird and he rides it down.
**Keep:** the hop down over the arrows, the arrows becoming the bird's bones and feathers, the ride, the bird pulling in to an arrow as big as a tower, the hole in the clouds. It's a mountain top above a sea of clouds.

1. **Stance.** As it is.
2. **The hunt (8 s).** Falconry. Tess shoots past him, he cuts the arrow lengthways as it goes by, and the two halves catch fire, open, and fly: a hawk each. Hawks have a real wingbeat, bank, fold and stoop with their claws out. The enemies are on their feet and swinging at birds. A hawk rakes one and it turns round to hit it, the next comes from the other side. One pair of hawks, then two, then five, and it stops being birds and starts being a wall of wings that's driving them back over the rock, step by step, to the edge. Ash runs along with them, cutting as he goes, more and more arrows a second. They're standing on the very edge, heels over it, stones falling away behind. One more arrow. They go over.
3. **Build.** They're falling through the clouds. Every hawk in the sky turns at once and comes together the way the arrows do now: spine, ribs, wings, feathers, eye.
4. **Quiet.** The bird hangs at the top with its wings out. He's on its neck.
5. **The fall (longer).** It goes down past the clouds after them, layer after layer. It becomes the arrow. Silence. The hole tears open, daylight comes up it. Then the bird comes back up out of the hole, bigger than before, wings from one side of the sky to the other, once round, and it goes out feather by feather as burning arrows that rain down on the cloud sea.
6. **After.** The one feather between them.

### Dawnbreak
**In one sentence:** all the light in the country goes into his sword and he cuts the night in half with it.
**The user:** "ending could be cooler with the slash, like actually showing the enemies slicing in half or something, a bit more epic i really love dthe visuals and jsut want it to be longer". So the look stays exactly as it is. This one gets a new fight and a much longer cut.
**Keep:** the flowers, the lantern, the light running home through the country, the blade that's the only light left, the sun, the heal.

1. **Stance.** As it is.
2. **The surf (8 s).** Every time she rings, light rolls in over the grass like a breaker, knee high, then waist high, then over their heads, flowers opening on its crest. The enemies dig in and get pushed back on their feet, throwing up earth. Ash comes in with each wave, riding the front of it, and hits them while they're braced. She has him on her lantern's chain: she swings, he goes round the whole field on the end of it at arm's length and through all of them, and lets go, and lands, and it's the next wave. The sword is longer every time and lights more of the hill.
3. **Build.** The country's light. As it is.
4. **Quiet.** The dark, the blade behind him.
5. **The cut (the part they asked for).** Built, then built again on 2026-12-27. The user on the first try: "you went a bit too ham with dawnbreak and the light looks like it travels a lot but it still shows just next to them, same distance issue we had before", then "make the ending into the dawn, beautiful" and "the cut into it should be absolutely breathtaking and awe". So it's one cut, seen once. When light goes a long way, the picture is wide enough to show how far that is, and the enemies stand that far off.
6. **After (longer).** The night comes away along the cut and it's dawn behind it. The two of them small in front of it, everyone healed.

### Arrowstep
**In one sentence:** every arrow she shoots is a door he steps out of, and the last arrow is him.
**The user:** "simon riding the arrow leaves quite a bit to be desired". Both rides have to go: the one at the start where he sits on it stiffly, and the shot at the end.
**Keep:** the fan and dome of arrows with a Simon on each, the twelve folding into one, the mountain with a hole in it that waits before it slides, back to back at the end.

1. **Stance (redone).** She's alone in the canyon. She shoots past us. We go with the arrow, close, the canyon walls streaming by, and a hand takes hold of the shaft, and he comes over it and down on to it on one foot, sideways, low, like someone on a rail, coat straight out behind him, the rapier's point dragging a line of violet along the rock wall. The shaft bends under him. He kicks off, turns over, and the arrow goes into the ground between the enemies.
2. **They can't find him (8 s).** The enemies stay on their feet and they really swing at him, with their own attacks. He's not there. He's stepped into one arrow and out of another behind them. She stands high up on the rim and keeps planting arrows in a ring round them, and every one is another way in. A swing goes through his afterimage, the cut comes from the other side, the enemy turns, the cut comes from where it was. Faster: two enemies swing at him and hit each other. Every cut goes in a straight line from arrow to arrow and leaves that line lying on the sand, violet and solid. From above you see what he's been drawing: every arrow joined to every other one, them in the middle. He sheathes. The lines close.
3. **Build.** The arrows pull themselves out of the ground and hang, points in, one of him on each. Twelve into one, as it is now. But when they close it's him that's the arrow: the twelve stand open behind his back like wings, he jumps, turns, they shut round him, twelve shafts wound into one spiral lance, the feathers for its fletching and his rapier for its point.
4. **Quiet.** He's on the string of a bow as wide as the canyon, crouched, one knee, looking down the arrow he's going to be. She's behind it with her whole weight on the string. She breathes out.
5. **The shot (longer).** We go with him. Air folds back off the point. The canyon goes to lines. Through the first one, the second, the third, each a hit you feel, and he doesn't slow down, and then rock, black, and out into the open sky on the other side of the mountain with the sun on him. The spiral opens and he turns over in the air and lands, one hand down, sliding. Behind him, small and clean, the mountain with a hole in it. He stands up. He puts the rapier away. Click. The top of the mountain slides.
6. **After.** Back to back.

### Rime Spiral
**In one sentence:** the two of them skate a rose into the ice and then it stands up.
**The user:** "simon/sophie could be cooler too, epic climax". The climax is the job here.
**Keep:** the rose's drawing, the lance of ice on his rapier, the light in the cracks.

1. **Stance.** As it is.
2. **Pairs (9 s).** Figure skating with a body count. Sophie's on skates of her own ice too now. The enemies come at them over the frozen sea, the ice takes hold of their feet in the middle of a step, and that's where they stay, straining, frost climbing them a bit more each time. The two of them skate round and through them: side by side at first, then he takes her hand and swings her out low over the ice and her free hand draws a ridge of it behind her. A lift, her book open over his head, lances going out from the top of the spin into all three. A throw jump: she turns three times in the air, snow coming off her, and where she lands the ice breaks up in a ring of blades under them. He's cutting on every pass, long low edges. From above: the lines their skates have left. It's a rose, and the enemies are standing in the heart of it, white to the shoulders.
3. **Build.** The drawing stands up. Every line lifts out of the ice as a wall, leans, grows glass, and is a petal. Outside in.
4. **Quiet.** Him upside down over the heart of it, the lance growing. Snow stopped in the air.
5. **The climax (12 s).** He goes down it. The lance goes through the heart and into the sea. Nothing. One click. One crack, thin, blue, from the foot of the rose off to the edge of the picture. From high up you see where it goes: miles of frozen sea, and the crack is drawing petals, each ring bigger than the last. Then the sea opens. Plates of ice as big as fields tilt up, ring after ring, from the middle out, and that's the real rose, miles wide, with green and violet light coming up from under it, and the first one was only its heart. It stands there open. Then it goes, from the outside in, everything falling back, and the last thing to go is the small one with the enemies in it.
6. **After.** Open water, black and calm, one floe with two people on it, the northern lights in the water. He holds out a hand.

**One enemy alone (2026-12-27):** her ice came up over the top of them. It's cut to their height now (`low` in setup and in `rzFoe`), the frost on them is far paler than the crystals, and they can be seen through the shut petals.

### Night Hunt
**In one sentence:** the moon throws their shadows out long, and Tess nails the shadows down.
**Keep:** the dark forest, the shafts of moonlight, the enemies always easy to see, the moon coming down to be the bow, the silver road through the woods seen from above, the effects it has on enemies.

1. **Stance.** Black. Two of them on a branch with the moon behind. The moon goes out.
2. **Pinned (9 s).** The lantern opens a crack. Light comes in low through the trees and every enemy has a shadow thirty feet long. An arrow goes into the shadow of a foot, and the foot won't lift. It looks down. Another, through the shadow of its arm, and its arm stops halfway through a swing. They're strong, they pull, the arrows bend, the shadow stretches like something wet, and none of them ever sees who's doing it: only a branch that's just stopped moving, and an eyeshine. Celestia walks round through the trees with the light, and it's her who swings the shadows where Tess wants them, over a trunk, over each other. When a shadow's hit it hurts them. The last one, all three shadows are lying across the same tree, and one arrow goes through the lot.
3. **Build.** The moon comes down behind the trees, bigger and bigger. The shafts of light swing round and meet in Tess's hand. The shadow slides over the moon until it's a bow. As the moon comes down their shadows shrink in under them, and there's nowhere to go.
4. **Quiet.** Both of them on the string. The owls stop.
5. **The shot (longer).** This was the weakest part: thin lines. It's a spear of solid moonlight, as thick as the trees it goes past. The bow lets go and the whole forest leans. It takes the shadows off them: for a moment the enemies are standing there with no shadow at all, and their shadows are still flying down the road behind the arrow, black, nailed to it. From above, the road through miles of forest. It gets to the lake at the end of the world, and the water stands up white. Then the shadows come back, and they land.
6. **After.** The trees stand up again one after another. The moon goes home. Fireflies come up along the road.

**As built:** Celestia throws a line of light round the moon and they haul it down in three heaves, and it becomes the bow where it stops. Before that, the lantern on the ground throws all their shadows on a wall of trunks, up on their back legs and as tall as the trees, and one arrow goes through the lot. No blow ever touches an enemy, only its shadow.

### Thunderline
**In one sentence:** the storm is a herd, and they're riding at the front of it.
**The user:** "thunder could be a bit cooler and epic, visually improved".
**Keep:** the walk of lightning up the line of arrows at the start, the stag (its body is good), the bow drawn between the antlers, the storm lit from inside.

1. **Stance.** As it is.
2. **The run (9 s).** It's a chase along the top of the ridge, the camera running with it, grass and rocks and drops going by, rain on a slant. The enemies are after them on foot, really attacking. Tess runs in front, turning in the air to shoot, putting arrow after arrow in the ground behind her. Sophie's on a thundercloud alongside, one hand in it. The lightning comes down the line of arrows from behind, rod to rod to rod, and it's faster than anybody: it catches the last enemy, the middle one, the front one, and each of them locks up and is black with its bones of light showing for two frames and stumbles on. It comes again, two forks, one each side. The third time the whole crest of the ridge goes up behind them. Tess skids round on the last rock at the edge. The rods are all round them now, and they shut: a cage of lightning, solid bars, with the enemies on their feet inside it.
3. **Build, on the move.** The bolts that ran out of rods keep going, off the ridge, along the clouds next to it, and they're running on legs. Bones first, then the storm for a hide, then the antlers catch, all at a full gallop alongside. They jump on.
4. **The herd.** Every hoof that comes down on the cloud, lightning goes out from it and another one gets up. Ten. Fifty. The whole front of the storm is stags, shoulder to shoulder, and the thunder is their feet. They go up the cloud and turn at the top of it.
5. **Quiet.** All of them stop. Steam off their backs. Far down there's the ridge with a tiny cage of light on it. Theirs puts its head down. You can hear the rain.
6. **The charge (longer).** The storm comes down the sky. It's a wall of antlers. Tess lets go between them. Three, four, five hits as the front rows go through, and then the big one, head down, takes the ridge. Ink frames. From high above: a bolt with branches miles wide burned into the plain like a pair of antlers, white, then gold, then red, cooling, and the rain hissing on it.
7. **After.** One stag, small now, walks past them, shakes itself, and is a spark. The clouds open.

### Great Bell
**In one sentence:** when she rings, time stops for everyone except Simon.
**Keep:** the notes that hang as hoops, the casting, the strike, the paving going out in rings, the town answering, the bell opening like an orange, the heal and the buffs coming off. The lines ("Keep time.", "Set it.") now mean something.

1. **Stance.** As it is.
2. **Between beats (9 s).** She rings. The colour goes out of everything and it all stops: the enemies in the middle of an attack, one foot off the ground, dust hanging, a bird, the flags. Only Simon's still in colour. He walks. He takes his time: he goes between them, looks at one, moves its blade aside with a finger, puts one cut in the air where it'll do the most good, and another. They hang there, gold, solid. He stops, straightens his cuff. She rings again. Colour, sound, everything at once: every cut goes off, and what they were swinging at isn't there any more. Again: he has half the time, so he runs, and there are six cuts. Again: a beat apart, and he's three places at once, twelve cuts, and one of the enemies has got halfway to Celestia, blade over her head, stopped. He's in between. Every toll leaves its hoop hanging over them, one above the other.
3. **Build.** The hoops are the shape of a bell. The gold comes down over them and sets. He carves it while it's warm.
4. **Quiet.** Everything's stopped again, the bell too, all the way up on its side, tons of it, not moving, with him walking down the inside of it.
5. **The toll (longer).** Time runs. It comes down and meets him. The ground goes out in rings. The cuts he's put in the bell go off one after another round it. The town answers. Then the crack, the opening, the leaf.
6. **After.** The gold comes down and that's the healing.

### Tide Hymn
**In one sentence:** they sing, the sea comes in and takes the enemies down with it, and there's something living down there.
**Keep:** the whale's drawing, the temple, the tide going out, the crown of water, the heal.

1. **Stance.** Back to back on the water. The first note.
2. **Under (10 s).** The first notes bring the tide in: a wave through the pillars, round the enemies' knees, their chests, they're wading, still swinging, and it's over their heads. The camera goes under with them. It's quiet down there, blue going to black, shafts of light from the top, silver bubbles, hair and cloth and weeds all moving slowly. They fight the water. Up on the surface you can see the two singers from below, standing on it, rings going out from their feet, and their song comes down as shapes in the water, currents as solid as rope: Sophie's take hold of the enemies and pull, Celestia's come up under them and hit. Deeper. The light's a long way up. Something goes past behind them. It takes a long time to go past. One of them turns round. An eye opens in the dark, and it's bigger than they are.
3. **Build.** It comes up from under them. You see the grooves, the jaw, the light getting stronger, faster, everything rushing upward.
4. **The leap and the quiet.** It breaks the surface, all of it, water pouring off, the enemies thrown up on its back like toys, and it hangs there across the moon, and the two of them are on its head still singing.
5. **The fall (longer).** It rolls on to its side, the whole sky of it, and comes down. Ink frames, black on sea green. The crown. The wave goes out from it, over the temple, the hills, and comes back. And then it closes, and it's flat.
6. **After.** It rains salt water. A tail goes under a long way off. Everyone's healed.

**As built:** the songs are ropes, hers and Celestia's, and at the bottom they come apart into strands that run out along the side of something huge. Then the dark, and one eye. When the sea has gone out there's a mosaic of the whale on the temple floor.

**The whale attacks (2026-12-27, their words: "the tide hymn should do damage with the whale attacking somehow").** It was only something they rode on. Now it does most of the damage. Going past them it lifts its tail and brings it down on their heads. The eye looks at them, and it turns away. A ring of bubbles goes up round them, teal and gold in two strands, the way humpbacks hunt. Then the jaws come up from below on both sides of them and shut (`tyMawAt`, `tyRush`), and that's how they come out of the sea: in its mouth (`tyHeld`). It holds them up against the moon, whips its head and throws them down (`tyThrown`), and then it falls on them. Blows, in shares: tail 1.1, jaws 1.3, thrown 0.3, the fall 2.4. The songs are 1.5 altogether on three. The mouth is drawn inside too: baleen, tongue, the dark at the back (`tdwMaw`), and `tdwPut` takes `gape` (how far the bottom jaw is open, in degrees) and `pouch` (how full the throat is).

---

## The team move

**All of Us.** The campfire they've sat around every night gets up. It's a knight as tall as the sky, and it's wearing something from each of them.

It goes with *Both of Us*, the one Ash has with his sister. Everybody who's travelling with you is in it, the bench too, and what each of them brings is a part of the knight. Without Tess it has no wings. So it looks different for every party.

**Who and when.** Ash calls it. Needs three of you who can stand, and full ultimate rings on everyone in the front three. Once a fight. Uses all of their turns.

**What the knight is made of.** The fire they made: burnt logs for bones, tied in bundles, the stones from round the fire for its knuckles and feet, an old iron helm, and the fire burning inside its ribs and off the top of its head. Then:

| Who | What they give it | Colour |
|---|---|---|
| Simon | Armor. He skates up its arm and it freezes into plates behind him, and half a mask on the helm | violet |
| Sophie | A cloak of storm cloud with lightning in it | blue |
| Tess | Wings, hundreds of arrows shot into its back that open like feathers | green |
| Celestia | Her lantern, hung inside its ribs for a heart | gold |
| Ash | His sword in its hand | red |

**What happens** (59 s with all five, about 54 with three). Fourth version, 2026-12-28. **Nobody ever waits for a turn.** Everyone has something to do in every scene, and most of it is done with somebody else.
1. **The fire.** A bare hilltop, the whole night sky, a small fire. One after another they stand up, a line of black shapes with one big flame behind them.
2. **The tree** (`js/team-fight.js`, `js/team-tree.js`). All of them ride Tess's arrow in, each on their own bit of it, and it takes root and is a tree as tall as the sky. Simon and Sophie twist ice and water round each other in front of the moon. Then all of them come down through the branches, in and out of each other. Celestia drops her chains and the other four carry the ends round and round the enemies until it's a lantern the size of a house. They run at it side by side and go through it from both ends. Then everyone hits the trunk at once and it comes down on them.
3. **Two fights at once** (`js/team-wheel.js`). Celestia stands on the stump and whirls Tess and Sophie round her on her chains, over the hill. Under them Ash and Simon are in among the enemies. Simon skates a ring round them until it stands up as teeth of ice, Tess's arrows come down in a ring outside it, and Ash's cut lights them. Halfway through they change partners without stopping: Tess lets go over the enemies and comes down shooting, to Simon, and Ash goes up on his own rising cut, catches the end she let go of and sets fire to the chains. The burning wheel comes down, and all five land in the same instant. Without Celestia the chains hang from a post: Tess's arrow or Sophie's ice. An empty chain has a lantern on it.
4. **It gets up.** All of them give the fire something. A hand comes out of it, then the rest climbs out. All five are on it before it's standing (`js/team-climb.js`): Simon skates up it and ice grows into plate behind him, Sophie's water runs along the edge of a cloak that's still being made, Ash burns his way up a leg and lights it, Tess shoots wings into its back, and Celestia throws her lantern in between its ribs.
5. **All of it** (`js/team-end.js`). From its boots to the point of its sword, and then the whole knight: its wings snap open and push the black bars off the picture. It looks down. The enemies in front of it back away. The five colours run up its sword and set into one gold blade, and it brings that down on the country.
6. **Down its sword** (`js/team-road.js`). The blade lies across the land as wide as a road. All five run down it at once, burning country on both sides, and what the blow threw up is still coming down in front of them. Simon whips Tess past him and she shoots the rock he's about to cut. Celestia swings Ash round on her chain and lets go of him. Sophie's bolt goes into the rock Celestia's lantern is about to hit. Then they're level, and they jump.
7. **The slice into the sunset** (`js/team-dusk.js`). From behind it and high up. The five of them go down the blade as five colours twisted round each other, through the enemies and out to the horizon. A thin line runs to the edge of the world, the ground opens along it, the sea runs in, the sky tears down to where it ends, and the night slides off a sunset.
8. **After.** All of them round the small fire again, with the sun going down. It sits behind them like one more person at the fire, and then it isn't there.

The knight is modelled in 3D and baked down to pixels (`tools/knight/`), so every view of it is the same knight. Nothing of it is worked out while the game runs.

---

## Building one: read this first

Firestorm is done and it's the bar: `js/duo-firestorm.js`. The toolkit is `js/pairkit.js` (its header lists everything a move can hold). Read both all the way through before starting. Each move gets one file, `js/duo-<name>.js`, already loaded by `index.html` and `tools/film.html`. Don't edit `js/pairkit.js`, `js/pairscene.js`, `index.html`, `tools/film.html` or anyone else's file. If the kit is missing something, put it in your own file with your own prefix. If the kit has a bug, say so in your report and work round it.

**How it goes**
1. Look at the old move (its file in the table in section "The ten", or `grep -n "MOVES.<id>" js/*.js`) and film it: `node tools/pairfilm.js <id> OUT.jpg "2:22:0.5" pc=1`.
2. Look at the poses: `node tools/posesheet.js <hero|mage|duelist|archer|healer> OUT.jpg page=0` (then page=1, 2 ...). Pick by eye. New ones go in your file, copied from the nearest and changed.
3. Write the clock first (one object of times, like `FT`), then the enemies (`J`), then the paths out of `J.body` / `J.at`, then poses, camera, effects, sounds.
4. Film, look, list what's wrong, fix, film again. At least five rounds. Big frames (`scale=0.5 cols=4`) at the moments that matter, and strips every 0.1 s through the combo.
5. Test: `foes=golem` (one enemy), three, `ehp=0.05` (nearly dead), `calm=1` (reduced motion), `perf=1` with a from:to.

**What Firestorm taught**
- `Duo.tone` and `Duo.raster` want packed colours: `Duo.ramp([...])` or `Duo.hex('#...')`. Plain strings draw nothing.
- Bright tones glow, and the palest burn out to white. The palest tone of a ramp belongs on thin edges and a tenth of the shape at most. Violet and blue burn first. Give big surfaces real darks: `n * 1.9 - 0.56`, not `n`.
- One hard silhouette, a light side, a dark side, a dark edge. If it could be a smudge, it isn't finished.
- At zoom 1 only y 42 to 318 can be seen (black bars). At zoom z it's 138 / z above and below the camera's point. Check nobody's head is under the bar.
- A picture of somewhere else (sky, far away, inside something) goes in `sets`, painted by `back()` over the whole stage. Zoom never under 1.
- Use the place: `Duo.mask(name, test)` finds the painted cracks, ice lines, water or flowers of the field, so light and fire can run along what's really there. Drawing lines over a painted floor looks stuck on.
- `J.pop(k, T, { top: 90 })` keeps an enemy in frame, where `h:` adds up over several hits. With one enemy `k` wraps, so film it: everything lands on the same one.
- Everything you draw comes from T. No spawning, no Math.random. Shapes that flicker change 12 to 24 times a second (`Duo.cel`), and two big ones get different `ph`.
- Paint stills in `prep`.
- Averages under about 10 ms a frame and spikes under 25, measured with nothing else running.

**Damage and rules stay.** (The longer versions have more blows, so each one is smaller.) Add up `str` and `mag` over all the old blows as one enemy gets them (one enemy, and three), and spread the same sums over yours, within 10%. The biggest part goes on the last hit. Keep every flag that does something: heals, statuses, Marks, `push`, buffs taken off, `el`. A blow by the partner is `partner: true`. The last blows are the finisher. `js/pairpower.js` scales the whole move and stays as it is.

**Lines** are kept word for word, only the times move. Text on screen: nothing new.

**What isn't wanted:** rings, stars, thin smooth lines, soft glowing balls, speed lines over the characters, screen shake as a substitute for a hit, crystals that pop up with no cause, an enemy hit by something that didn't touch it, enemies turning over in the air (outside Firestorm and Crossfire), a pose held with nothing moving (except the one quiet beat), Firestorm's own pictures again (the tornado, the straight column with a cloud ring). Every move has its own far shot, its own ink frame, its own way of ending.

## All of Us, third version (2026-12-27, built)

The user: "i liked the slice into the sunset from before. i want it to be even more intense with everyone doing super awesome stuff, like at some point while simon and ash are fighting, i want tess celestia and sophie doing their own thing, of course all fighting together but everyone gets their own time to shine."

The film is described under "The team move". The first version is kept in docs/look/team-v2/ (not in git). What building it taught:

- Two fights at once need one thing that joins them. Here it's the chains: what the two on the ground do goes up them, and what the three in the air do comes down.
- From the seat on a chain you see the ground go by small and a long way down. The enemies have to be drawn small there in their real colours. As black shapes they looked like holes.
- It has to work with 3, 4 or 5 people and 1 to 3 enemies. `tools/audit/teammove.js` plays six line-ups. More blows meant `OFT.power` had to come down to keep the damage where it was (`tools/audit/teampower.js`).

## Two more passes (2026-12-28)

Nobody's way of fighting, length to speak of, lines or damage changed. Dawnbreak keeps its look. Firestorm and Crossfire only got what's in the list.

| Move | What's different |
|---|---|
| Sunfall | Every scene drawn again: hawks with real wings, the bird made feather by feather, a wall of fire that lights the grass, the dive, the hole in the clouds |
| Arrowstep | The gashes in the sand are broken ground with plates tipped up along them, the last clash breaks the canyon floor, three cuts go down the canyon, and the mountain cracks before it bursts. Evening sun |
| Thunderline | Trenches burn in the turf and slabs of it heave up, the bars of the cage are forked lightning, the near stag is far bigger, each enemy gets its own bolt |
| Rime Spiral | The third ridge is a frozen wave that curls over the nearest enemy and breaks. Different frost for each hit. A crown of ice at the end |
| Great Bell | The cuts are bell metal and cool down from white. No two stops are cut the same way. The bell is thrown far higher |
| Night Hunt | A shadow comes off the ground like a skin and splits. The lake goes up in heavy sheets. No fan of rays |
| Tide Hymn | The songs are ropes of torn water with foam on them, whirling. The gold ones light what they hold. The whale pushes them under, and its wave covers the moon |
| Dawnbreak | The cut starts close and the camera rushes out from it. Petals along its path |
| Firestorm | Burning rocks in the storm, and the floor breaks where the bolts rise |
| Crossfire | One big crown of water under the double cut |

What it taught:

- A cut is made of something. The ones that look right are bell metal, broken sand, frost, water. A flat bright shape over the picture doesn't, whatever colour it is.
- Closer. Most of what looked weak was drawn well enough and shown too small.
- When something hits the ground, the ground has to change and stay changed.

## Against every boss (2026-12-28)

Most of the drawing was checked on tuskers. A picture of one move with each of the 110 bosses in it showed what that misses: bosses bring scenery, and it was drawn over ours.

- Whatever an enemy keeps outside its own body is left at the fight. `js/pairkit.js` drops everything in `View.props` during a move, and wraps the few that draw straight onto the picture (`away`, `noSky`). A new boss that paints its own sky, tide or floor needs adding there.
- An enemy that calls `Stage.use` in the middle of a move doesn't change the place. It's remembered, and that's where everyone comes back to.
- There's room for four enemies (`kit.most`, three in Night Hunt). Bosses with more bodies than that broke it.
- **The Arena's bosses have no picture of their own.** Most of them paint themselves into their arena, so in a move there was nobody there to hit. `js/pairphoto.js` takes their picture while the names are on the screen, and that picture is what gets thrown, cut and lit until the move is over. A new boss like that needs a line in `DuoPhoto.KIND` that says how to paint it alone. Leave out smoke, water and anything else that isn't its body, because all of it is turned round and thrown with it.
- The giant of area 6 is only ever a foot as big as the screen. In a move you see all of it, small enough to fit.
- All 300 enemies were checked for an empty picture. Six fights in areas 5 and 6 had the same fault as the Arena's: the Duel, the Legion, the Sun Dogs, the Jellies, the Shades and the Unseen. Each has its line in `DuoPhoto.KIND` now. The two men of the Duel stand blade to blade in a move, because half a stage apart they were two specks. The Unseen are drawn whole, since they're thrown through sand, water and fire that would show them anyway.
- Some enemies put their scenery back every frame (the Champion's chair). During a move those are kept in the list but drawn as nothing, and they return with the fight. `a6PicRun`, the layer area 6 draws the ground on, is held back the same way.

## Every move looked at in motion (2026-12-28)

All eleven moves were cut into ten pictures a second and read one after another. Single pictures had looked right for days. In a row they showed the same few faults in every move, so look for these first in a new one:

- **The big hit lands where nobody is.** The enemies were left out of the shot, or behind the fire, exactly at the biggest number. Somebody has to be seen being thrown by it.
- **Something is there from one picture to the next.** A wall of hawks, a finished arrow, a pose. It needs four to eight pictures to arrive.
- **Somebody hangs in the air in one pose** while the effects go on around them. Ash now rides a hawk at the spot where he used to float.
- **The blade and the thing it cuts are never in the same picture.** They have to touch before there are two halves.

`tools/pairfilm.js` with a list of times 0.03 to 0.06 seconds apart is the quickest way to see any of them.

## All of Us, fourth version (2026-12-28, built)

The user: "i really want all of us to be less like tagging out and the others waiting, and more like everyone doing their own thing/little partners with each other. i want it to be fluid, natural, and fun, in a way. with amazing vfx and beautiful animation. it should be the culmination of everything that makes theese sorts of moves fun."

- **Partners, and they change.** Simon and Tess, Ash and Celestia, Sophie and whoever is nearest. What one of them does is what the next one needs: thrown, caught, lit, carried.
- **One list of places for each of them** (`OFK.WAY`, `OFRD.WAY`): by the second, where, how high and which side. The paths, the trails, the shadows and who's in front of whom all come out of it, so nobody can be left standing about without it showing.
- **Missing people.** Every hit has somebody else who can do it, and every part of the knight can be missing. `tools/audit/teammove.js` plays six line-ups. It found one that broke: without Celestia the chains hang from Tess's arrow, and that picture had to be told whose arrow it was.
- `js/knight-data.js` still has the close-ups of the arm, the heart, the mantle and the wings from the third version. Nothing shows them now. Taking them out would make the download smaller (`tools/knight/`).

### After they saw it (2026-12-28)

The user: "okay i think you cooked so well on All of Us, i think i want visuals improved on it on another pass, and maybe reduce the last part of them all runing down the sword, but otherwise its super cool."

- **What each of them is made of is one thing now, `OFM` in `js/team-end.js`.** `OFM.strand(q, name, T, who, path)` draws fire, water, ice, a creeper or a chain along any line. The sword's five strands, the swing, the trails on the run and what's wound round the arrow all come from it. Before, they were smooth ribbons in five colours. The user has turned that look down before: it reads as plastic, and in the swing as a toy rainbow.
- **Colour comes from the thing, not from a stripe.** The first try at the swing had five colours running along it side by side and had to go. Ice, leaves and links in the fire show the same five people.
- **Speed needs something to go past.** The arrow flew in front of an empty sky. `OFF.pines` is a row of trees that light up as a fire goes by, and the turning ride uses it too.
- **The run is `OFRD`, 2.05 seconds** (was 3.25). `LEN`, `JUMP`, `HIT` and `GET` (when the first of the five strikes starts) belong together, and each one's places are in `WAY`.
- The sixteen faults found picture by picture are fixed. Most were the enemies: gone, one flat colour, or standing still while they were hit.

### The fourteen spots (2026-12-29)

A reviewer who had never seen the move went through it picture by picture and named fourteen places. All fourteen were real. What came out of it:

- **The knight's poses are cheap to change.** `node tools/knight/bake.js still OUT.png swing 3 threads=2` takes 5 seconds, and the whole swing (`all RAWDIR swing`, then `pack.py RAWDIR js/knight-data.js swing`) half a minute. From the side, a sword held over his head put his arm in front of his face. Held out in front (`shots.js`, `swing`) it doesn't.
- **A cut thing needs an inside.** `OFW.cutEnd` (stump, falling tree), the end of the log in `OFB.treePic` and the inner face in `OFD.shapeOf` were all just cropped before, and all three read as a mistake.
- **`put(..., { hid })` in `js/team-knight.js`**: parts that are left out of a picture but still in front of what is behind them. The colored cuts used to show the wings through the knight's body.
- **Repeated small shapes read as a stamp.** Ice comes in heaps (`OFF.clump`, `OFRD.ridge`): one big, a few small, then a gap.
- The damage check found 14,011 before and 14,007 after. Nothing is lost: all 65 blows and 165 hits have the same power. The hits now land in their proper order, so they draw different random rolls.
- Left alone: the small square on the boars in the blue cut. It's a hoof.
- **The last look (2026-12-29).** One helper read the code, then looked at 56 stills of the whole move. What was real is fixed:
  - The braid round the sword was cut into twice as many pieces as needed, more than the store of kept pictures holds, so it was painted anew every frame. `OFE.braid` keeps the side it is on now.
  - The two cloud banks of the swing are painted ahead (`prep` in `js/team.js`).
  - The blue cut asked for a picture of the knight (`mantle:8`) that nobody made any more. **When a scene is rebuilt, check that every picture asked for by name is still in the list.** `Knight.draw` says nothing when one is missing.
  - `Duo.bolt` has `tip`: how much of the bolt it takes to get to full width. Without it a trail starts with a square end.
  - A fire's picture needs about 30 px to spare at each side, or its flames are cut off along a straight line.
  - Fires that stand on something: a narrow foot (`OFF.tongues(..., foot)`), feet at different heights, and grass or rubble in front (`OFF.tufts`, `OFRD.fires`).
  - Left alone: the purple flash on the enemies when the five land (0:48). It is a hit flash, three hundredths of a second long, like the ones in the other moves. Also the shape of the fire on the knight's helmet from the front.
  - `Duo.blaze` in `js/pairkit.js` gives the same fire as `bxBlaze`, faster: each 16 px only looks at the pieces that reach it. Use it for wide fires made of many pieces.
