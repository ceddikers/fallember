# 84 · Area 6's designs (2026-12-25)

The user, 2026-12-25: "remember these enemies need to be cool and epic, like the ??? or rival level effects of abilities but of course distinct and unique", then "can you send me their designs and then ill pick too".

**The pick, 2026-12-25: "can we just get everything". All 37 go in, nobody's cut.** (Before that: nothing here is built until it's picked.) All of them are drawn (2026-12-25): the labelled cards are in `docs/look/foes/area6/cards/`, and `python tools/mka6page.py` makes the page they're picked from. Where this and plan 83 disagree about an enemy's look or power, this one wins. The story, the ending, the rules of each act and the places are still plans 78 and 83.

What makes the ??? and the rival work, and what every one of these has to have:

- the whole picture is theirs: they cut it, tip it, lift it, take something out of it;
- one power, and nobody else in the game has it;
- the body does the move. It isn't a person standing still while effects happen near them;
- one object and one color you'd know them by;
- a rule that's about you: something you do changes what they do.

Dangerous first. Nobody here is a joke, and nobody is a job.

## 1. The list

`id` is the file in `tools/area6looks/`. "Picture" is the big moment to draw.

### Act 1, the fleet, just before it's light. Six enemies, four elites

| No. | Id | Who | Looks like | Power | What you do about it | Picture |
|---|---|---|---|---|---|---|
| 1 | `pendulum` | **The Pendulum** | One of Hester's white blank Minutes, three meters long. Hangs from nothing by one hand. A round black blade as wide as a table at the other end | Never stops swinging, and each swing cuts a half circle out of the sea and the sky that stays open for a moment | It gets quicker every turn. A clean block on the last hit stops it dead | It goes all the way round and comes down through both boats |
| 2 | `hourglass` | **The Hourglass** | A thin Minute with a waist you could close one hand round. Black sand runs through it | Turns the last few seconds over. The splash goes back, and the hit comes again from the other side, last one first | Remember the hit you just blocked. It comes back in reverse | The whole picture turns over. The sea's on top, and it runs down through the middle like sand. It's the only one the right way up |
| 3 | `kneeler` | **The Kneeling One** | A gray woman kneeling on the water, eyes shut, a sword she hasn't drawn. The sea's flat as glass round her | Hit her and the answer comes out of her reflection | Leave her alone for two rounds and she stands up. You decide when | Her sword moves an inch. Five cuts, and the sea stays standing open where each one went |
| 4 | `orcas` | **The Orcas** | Two real ones | They bring their own wave, and they ride it | Block it or get knocked off the boat for a turn | The wave lifts the whole boat and both of them go through the top of it over your heads, with the dawn coming through the water |
| 5 | `flock` | **The Flock** | Ten thousand starlings with one mind | It makes itself into what it needs: a spear, a wall, a hand as big as a ship. It takes your good effects | Hit it while it's one shape. Spread out it can't be hurt | One bird, with wings right across the sky, and the lamps going out under it |
| 6 | `wake` | **The Wake** | A woman in a long dark coat, walking on the water. She doesn't look round | She isn't the hit. The two walls of sea behind her are, and they clap shut a beat after she's gone by | Block when the water shuts, not when she passes | She's walked past, the sea's open behind her, and it's about to slam shut |
| 7 | `siren` | **The Siren** (elite) | Wet black hair down into the sea, a pale dress, one hand held out | One note. The sea stands up to it | Hold the block for as long as she holds the note | HIGH WATER: the sea's standing up in columns with ships on top of them |
| 8 | `armor` | **The Drowned Armor** (elite) | A suit of armor four meters tall, full of sea. There's something bright swimming behind the slit. An anchor on a chain | Every hit cracks it and it leaks. The emptier it is, the faster it gets | Decide how much of it to let out | ALL HANDS: it hauls up the ship it went down with, by the chain, and brings that down on you |
| 9 | `banner` | **The Banner** (elite) | A knight in thin white armor on a small black boat, with ten meters of black flag that makes its own wind | She's always behind the cloth. You only see her outline | Aim at the outline when it goes tight | NO WIND: the flag covers the sky |
| 10 | `horizon` | **The Horizon** (elite) | A thin swordsman in black with an empty scabbard. Everything on him is cut dead straight | He pulls out the line where the sea meets the sky and uses it as his sword. The light goes with it | When it's dark, look for the one bright line. That's where the cut's coming from | He cuts along it and the sky slides off the sea |
| 11 | film | **Hester**, six o'clock (boss) | Built and approved | | | A frame of her fight |
| 12 | `gunnarA` `gunnarB` | **Gunnar**, five o'clock (secret boss) | Two looks to choose from. Plan 83 §6 | He punches the sea and it moves | | Walls of green water standing open either side of him |
| 13 | `smuggler` | **The Smuggler** (secret boss) | Plan 81 §7.1. A lantern that shines dark, a black boat | | | |

### Act 2, the last beach. Pink and cream, wet sand like a mirror, a gate thirty meters tall with no wall either side

| No. | Id | Who | Looks like | Power | What you do about it | Picture |
|---|---|---|---|---|---|---|
| 14 | `unseen` | **The Unseen** | Nothing. Footprints that stop, and a glint | An invisible swordsman | Sand sticks. Hit the beach and you can see them for a turn | Sand's just been thrown over them: half a swordsman in mid-lunge, made of nothing but the grains that stuck, the beach showing through the rest, and a whole shadow |
| 15 | `archer` | **The Last Archer** | On top of the dune, a bow twice their height, a cloak the color of the night that's just ended | Every arrow's a star, pulled out of the sky. The sky gets emptier. They land after somebody else's turn and leave glass | Count the stars that are gone. One of them's on its way down | The last one: the morning star itself on the string |
| 16 | `longspear` | **The Long Spear** | An old guard in dark red lacquer, planted in the gate. Has never taken a step | The spear goes as far as it needs to | Watch where it went, not where they're standing | Out through the dune, round over the whole sea, and back in from behind you |
| 17 | `legion` | **The Legion** | Four soldiers made of wet sand, with real spears | They get up again | Not if the sand's wet. Break them near the water | The beach stands up, all of it, an army for one charge, and the tide's taking the front rank |
| 18 | `struck` | **The Struck** | A lancer hit by lightning once. It never left. Burned black armor, violet light in the cracks, a lance split like a fork | The lightning stays where it lands. Trees of glass grow there, and they jump from one to the next | Break the trees and there's nowhere to jump to | A whole forest of glass lightning, lit all at once |
| 19 | `sidewinder` | **The Sidewinder** | A real horned viper, ten meters long | Goes into the sand in one place and comes out of another | Watch the ripples | The dune behind the gate lifts its head |
| 20 | `duneshand` | **The Dune's Hand** (elite) | A woman in dark red with one arm. Black iron sand where the other was | The sand's her arm, and it's as big as she wants, in black spikes | It has to come back to her. Hit her while it's out | THE WHOLE DUNE: she's standing still and it's the size of a hill, closing |
| 21 | `ninefaces` | **Nine Faces** (elite) | Thin, all in black, nine white masks | Each mask's a different fighter, and it is that fighter | Break a mask and it can't be that one again | NINE: all of them at once out of one body, like a statue with too many arms |
| 22 | `swift` | **The Swift** (elite) | Barefoot, brown, two short spears, one long braid | So fast the hit arrives, then she does, then the sound | Three beats, always in that order | FIRST: she's just run right round the world. The sea's still open behind her all the way to the edge |
| 23 | `colossus` | **The Colossus Nobody's Seen** (elite) | Footprints the size of a house, coming this way | Invisible, and as tall as the gate | Water and sand show you a knee, or a hand, for a second | One hand coming down, seen only by the sand running off it, and the waves breaking round legs that aren't there |
| 24 | `three` | **The Three at the Gate** (boss) | Yew, Rowan, Thorn, and one sword called NOT YET. Plan 83 §8 | | | All three moving, the sword in the air between them, the doors of the gate closing |
| 25 | `champion` | **The Champion** (secret boss) | Plan 81 §7.2. Ninety-one, a white nightgown, a plait, a sword taller than Ash | Gets younger as she fights | | One swing, and she's a different age at each end of it |

### Act 3, the dunes. Gold light over the top of the hill, long blue-green grass, long blue shadows, the sea a long way down

| No. | Id | Who | Looks like | Power | What you do about it | Picture |
|---|---|---|---|---|---|---|
| 26 | `fortyswords` | **The Forty Swords** | A traveler's coat, a scar over one eye. Every time they got this far they stuck their sword in the hill and went home. There are forty | Pulls out a different one each time, and it tells you what's coming | Block clean and that one breaks. There are forty of them | All forty come up out of the hill at once |
| 27 | `duel` | **The Duel** | One in white, one in black. They were fighting before you got here and they aren't going to stop | Where their swords meet, the picture splits: noon on one side, midnight on the other | You're on the seam. Which side you're on decides which one of them can hurt you | The blades meet and the hill's two different times of day |
| 28 | `tiger` | **The Tiger** | A real tiger, in long grass | You can't tell which of it is grass | Watch for the stripes that don't move with the wind | The whole hillside turns to stripes and comes down on you, with it inside |
| 29 | `skylark` | **The Skylark** | A lancer with wings on her helmet. Her spear sings | Goes higher every turn. While it's singing everyone hits harder, you as well | Use it before she comes down | Straight down out of the sun |
| 30 | `ringdancer` | **The Ring Dancer** | Two hoops of blade, both taller than she is | She rolls inside one of them and mows a pattern into the hill | When the pattern's finished it goes off. Break the line before it joins up | The hill from high up, the pattern nearly done, and her on the edge of it coming round |
| 31 | `sundogs` | **The Sun Dogs** | Three pale gold hounds that run out of the sun. There are two extra suns in the sky while they're here | Only one of them's real | The real one's got a shadow | All three at a full run, with the ring round the sun behind them |
| 32 | `shadows` | **Your Own Shadows** (elite) | Yours. Flat black, with a thin gold edge | They do what you did last turn | So think about what you do | NOON: they've stood up, joined to your feet, taller than the hill |
| 33 | `ringer` | **The Ringer** (elite) | A gray man with a long wooden beam | He hits the empty air, and for as long as it sounds there's a bell there the size of a house | It's only there while it's ringing | He hits the sky, and it rings |
| 34 | `duskwing` | **The Old Duskwing** (elite) | The wyvern from the first act, grown old. White along its back, holes in its wings | It keeps the sun behind it | You never see it. Watch its shadow on the grass | Coming in with the light through its wings, and you're standing in the shadow |
| 35 | `thunderhead` | **The Thunderhead** (elite) | Calm, barefoot, hands behind their back, and a mountain of dawn cloud that does what they'd like | The cloud's fists, walls, stairs | It rains itself thinner. Outlast it | The cloud's made a fist the size of a hill |
| 36 | `stranger` | **The Stranger** (the last boss) | Plan 81 §6 with plan 83 §10. Old, shirtsleeves, an oar, and the lamp behind him on his folded jacket | | | |

14 and 23 are both invisible, and both are in, so they play nothing alike: the Unseen is a man you uncover (throw sand on him and he's there for a turn), the Colossus is a place on the beach that's about to be stood on (you never see it, you see where its weight is going). They're never in the same fight.

Already used elsewhere in the game, so none of these may lean on it: umbrellas, a moon, a horse on water, molten glass, gold lightning, a throwing star, breathing fire, afterimages, puppets on strings, ice and frozen waves, rainbow light, shadow puppets, gravity.

## 2. How the pictures are made

`python tools/mka6looks.py OUTDIR id id ...` draws `tools/area6looks/ID.js` and saves `OUTDIR/ID.png` (1200x675, three times 400x225), in about four seconds. Add `plain` to see the figure alone. **`tools/area6looks/horizon.js` is the example. Match it.** The kit's in `tools/area6looks/scene.js`, the body brush in `js/foes/a5-kit.js`, bodies to learn from are `js/foes/marit.js` and others from area 5.

What a picture has to do, in this order:

1. **On a phone, two inches wide, you know what the power is.** One idea. If it needs explaining it's the wrong picture.
2. **You can see what they look like.** The figure's 80 to 120 pixels tall, whole, clear of anything that hides it, with a silhouette nobody else has, in the middle of doing it: weight, a long line through the body, hands really holding what they hold. Ash is there, small and in danger, for scale.
3. **The whole picture belongs to them.** The effect reaches the edges and changes the place, not just the air near them.

How it has to look:

- crisp pixels. Soft only in light. Nothing blurred, nothing smooth and flat. Cloth has folds, water has streaks, grass has blades
- mostly dark bodies with thin lit edges. The sun's behind them on the right (`a6Light` does it), unless what they're holding is brighter (`front: true`)
- one glowing color. White only where it's hottest
- effects are torn: strands, gaps, broken edges (`hrBlade`, `hrStroke`, `hrSpray`, your own per-pixel fields with `a6Img`). Never closed circles, combs, rows of even triangles, plain wedges, uniform noodles
- no mouths or teeth on people. Animals are real animals: real joints, proportions and markings
- real material: sand is grains, glass is thin and bright at its edges, lacquer has hard highlights
- the floor joins in: long shadows to the left, reflections in wet sand and water, light from the effect on Ash (`a6Rim`)

Look at every picture you make at full size, say what's weakest about it, fix that, and look again. Three or four rounds each is normal. Then shrink it to 400 wide and check rule 1.
