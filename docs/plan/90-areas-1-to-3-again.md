# Plan 90: the fights of areas 1 to 3, again

**What the user said** (2026-12-28, after playing the Arena): "i can tell a lot of love was put into these fights - can you continue and go back to areas 1-3 and give those fights the same love? animations, vfx, naturalness etc"

So: the same creatures, the same rules, the same looks. What you see and hear when they fight is done again at the level of the Arena. Damage, timing of the hits, who's hit, health and AI stay as they are. (The one freedom: a move without room for a readable wind-up may start up to 0.4 seconds earlier than before, everything in it moved by the same amount.)

## What was found
Every move of every enemy in areas 1 to 3 was filmed (about 90 enemies, 550 moves) and judged against the Arena's fights, move by move. The judgements with a direction for every move are in `90-notes/`, one file for each act. What nearly all of them share:
1. **The hit is the same everywhere.** A spiky star, a pale crescent, a fan of pink boulders, a snail shell: five shapes out of a shared drawer for ninety enemies. White or gold fills burn out and cover the fighter in the frame of the hit.
2. **The body hardly changes.** They trot up, touch somebody and trot home. At the size it's played you can't tell two wind-ups apart.
3. **Up to three layers of effects lie on top of each other** (the first ones, the "renewal" of v0.89.1, then `foeboost.js`).
4. **The place doesn't notice.** The ground stays whole under a boar, a maul and a millstone.
5. **Tall and long bodies leave the picture in their best pose,** because they never told the camera how big they are.
6. **Small bodies are dark lumps.** Face, hands and weapon can't be read.

## How each one is done again
`90-notes/brief.md` is the full brief. In short: three strong outlines for each move. Weight first, weapon last. A strike in five beats. One big shape for each hit, made of what that enemy is, behind whoever is hit. The place answers in its own colors. One moment for each enemy that has the whole picture. Life in between: idle, hurt, arrival, fall. Sounds of its own.

The pictures were made without a browser, with `tools/still/` (its README says how). It's there for the next enemy too.

Everything new for an enemy is in one file, `js/foes/re-KIND.js`, loaded last. What they share is in `js/foes/re-kit.js`. Taking an enemy's file out of `index.html` brings the old one back.

## Who owns which material
So that no two enemies throw up the same thing.
- **Area 1 act 1:** Tusker turf, sods, roots. Rockjaw dark damp burrow earth, slate splinters. Quarry Ox square-cut granite, straight cracks. Millstone Man flour and one heavy round stone. Sackhead rust sparks, rope, wheel ruts. Road Ogre sunken paving, oak splinters, nails. Shellback wet shell chips, grooves. Duskwing torn dusk air, road dust pressed flat. Shell Beast heavy sea water.
- **Act 2:** Fogfang torn lake fog. Stag hoarfrost and prints. Heron a flat film of water. Owl feathers and dark. Netter brown mud water, rope, cork. Sawyers chips and needles. Bearer lake ice, deep water, an ember.
- **Act 3:** Moth wing scales, lantern light through wings. Crawler brassy ore, black venom in ropes. Keg Runner staves, hoops, soot. Swarm its own bats. Lamplighter wax, one thread of smoke, ribbons of candlelight. Thing on the Roof violet venom in strings, what comes loose from a mine roof. Quick Warden dust standing in lines, slivers of window color. Tall Warden floor tiles lifting in a wave. Stranger lantern light cut by window tracery, incense.
- **Area 2 act 1:** Jackal live coals, ember prints. Beetle slag, furnace light through a grate. Ashwalker one scraped line and what catches along it. Strider ash out of a coat, hoofprints, the bell. Doorman a doorway's light, soot, hinge iron. Smith hammerscale, iron in its heat colors. Ash Mother ash that stands up and has eyes. Painter fire laid on with a brush. Rival gold lightning on a sword's edge.
- **Area 2 act 2:** Kite rain peeled off its fins in sheets. Ram the ridge's slate in standing plates, tufts of wet wool. Rod Bearer melted copper drops, fern-shaped burns in the stone. Gleaner loose embers and the lamp's own light. Cairn slabs, moss, stone dust, blue threads. Storm Dancer folded paper and silk, steel ribs. Cloud Eel torn cloud, light under skin, rain. Knight rust, thunder that arrives late, straight white bolts. Nest broad dark feathers and violet lightning (nobody else's), sticks and old swords.
- **Act 3:** Whelp spitting half-burned fire and tar. Brazier poured embers and slots of light. Toad black shell with an orange core. Stiltwalker iron-shod prints and raked ground. Hollow Mail blue-grey smoke and empty plates. Pilgrim long trenches and an ash carpet. Drake furnace breath through bars, the chain. Tamer the whip and its cracks. Dragoon long thin splinters and stored fire. Hoardkeeper coins, blades, molten gold. Black Sun the eclipse and black flame (left as he is).
- **Area 3 act 1:** Glowmaw strands of hot spit, light through ribs. Cinder Picker embers with a violet crust. Glutton tipping flags, burning gas. Chain Warden the black chain and its gold lock. Sweeper grey ash and the clean tracks of her broom. Bead Counter wooden beads on a cord. Roped Man rope, pick holes, levered flags. Lamp-tail green glass and moving ripples of light.
- **Act 2:** Chain Gang broken road stone and lime. Tithe Man your own Focus on threads, sealing wax. Diver hard jets, hanging drops, boot prints. Anchor Man iron weight, fluke cuts. Root Hanger roots, sap light, rising crumbs. Surveyor chalk. Skiff Man silty river water with reed. Cold Blades rows of dull steel. The Hands prints, finger furrows, glowing script.
- **Act 3:** Sleeper shed fur, felted dust, the hollow in the stone. Snuffer brass, wedges of taken-away light with a red wick. Cantor dust that lies in lines, outlines that ring double. Sword Planter old iron that grows, ember water. Ring Walker one curled shaving of stone, teal light in the groove. Quiet hanging motes swept away, wet black hair. One Who Fell pale fire running backward into the blade. Two Who Stayed two fires in one braid. Stranger's second fight cold steel and the gold edges of those who carried it.
- **Secret bosses:** Quickscale liquid light along a spine, toe prints. Drummer ash standing up in ridges, sand melted to dark glass. Dealer card edges, chips, green light off felt. Magistrate the floor he hangs on, brass inlay, letters broken out of a tablet. Six-Shot powder smoke, the light of a shot, shells, red lining. Outrider road dust in long sheets, clods, blue pennant cloth, rope. Sable a cut in the world, weight, a second left behind as a grey copy. Collector the ribbon of whatever he's holding. ??? air pressed flat, a road that gives way. Painter wet ink with the marks of the hair in it. Saint hard moonlight and its shadow.

## Status
**2026-12-29, morning.** Every fight of areas 1 to 3 and every secret boss is rebuilt or repaired; the last two, the Hushowl and the Sawyers, on 2026-12-30. Nothing is committed. "Checked" means `chk.sh` was read with nothing broken: rules unchanged, names, blow timing, every move, and two of them at once. Nobody has listened to the sounds yet. The whole fights were played in a real browser (below).

| Where | Enemies | State |
|---|---|---|
| Area 1, road and hills | Duskwing, Tusker, Millstone Man, Quarry Ox, Rockjaw, Shellback, Sackhead, Thing on the Roof, Shell Beast | Done and checked |
| Area 1, Mistpine | Fogfang, White Stag, Mire Stalker | Done and checked. The Stalker is a real grey heron now; its moment is the floor turning to a mirror |
| Area 1, the mine | Mine Crawler, Lantern Moth, Keg Runner | Done and checked |
| Area 1, the Abbey | Both Bell Wardens, the Stranger | Done and checked. The Wardens are the slowest to draw: look at them in a real browser |
| Area 1, joint moves | Tickbird (Duskwing and Tusker), Bank Shot (Millstone Man and Sackhead), Wedge and Wheel (Sackhead and Quarry Ox) | Rebuilt (`js/foes/re-foepair.js`), checked |
| Area 2, act 4 | Ash Jackal, Ashwalker, Cinder Beetle, Cinder Strider, Ember Smith, Doorman, Ash Painter, Ash Mother, the rival's second round | Done and checked. The rival's flying sword goes to whoever is attacked now (it always went to Ash), and the giant star over the wrong fighter in Heaven's Applause is gone |
| Area 2, act 5 | Thunder Knight, Cairn, Storm Kite, Thunder Ram, Gleaner, Storm Dancer, Rod Bearer, the Nest, Cloud Eel | Done and checked. The Nest's funnel wall still has a hard edge |
| Area 2, act 6 | Whelp, Chained Drake, Brood Tamer, Stiltwalker, Pilgrim, Brazier Bearer, Coal Toad, Hollow Mail, Lancer, Hoardkeeper, Glowmaw, Cinder Picker, Glutton | Done and checked |
| Area 3 | Chain Gang, Chain Warden, Tithe Man, Sweeper, Bead Counter, Roped Man, Diver, Lamp-tail, Anchor Man, Root Hanger, Surveyor, Skiff Man, Cold Blades, the Giant's Hands, Sleeper, Snuffer, Cantor, Sword Planter, Ring Walker, Quiet, One Who Fell, Two Who Stayed, the Stranger's second fight, the rival's third duel | Done and checked. In the third duel the bridge's own boards answer every hit, and in a blade lock they buckle behind whoever is being pushed |
| Secret bosses, rebuilt | Quickscale, Storm Drummer, Dealer, Magistrate, Six-Shot, Outrider, Sable, the Collector, ???, the Painter | Done and checked |
| Secret bosses, small repairs | The Saint (her blade's shadow in place of a second golden crescent, five moons that break as what they are, three ways to draw her bow), the Moon Reaper (Double Back), the Shrouded Man (Close the Hand, Night Falls) | Done and checked |
| Left alone on purpose | Black Sun, As One | Already at the level |
| Area 1, act 2's boss | The Frozen Bearer, all three parts | Done and checked. Moment: the lake floor breaks and the whole party sinks with him |
| Area 1, Mistpine | Eel-Netter | Done and checked. Moment: Haul, with two tied on one rope that snaps tight and sheds a curtain of brown water |
| Area 1, act 1's elite | Road Ogre | Done and checked. Moment: Nail Driver, he drives a fighter into the paving, leans on his club and only then pulls it out |
| Area 1, act 3 | Swarm | Done and checked. Moment: Lights Out, they close over the mine's lamp, its light goes out in strips and red eyes open all over the roof |
| Area 1, act 3 | Lamplighter | Done and checked. Moment: Light the Way, his shadow climbs the back wall and lowers the shadow of its bell over the fighter, then a bank of candles goes up. Weakest: the wax in House Rules breaks into round lumps for a moment |
| Area 1, Mistpine | Hushowl | Done and checked. Moment: Full Stop, the sound and the light go out, its own wing shadow closes in on one fighter, its eyes shut, and it lands on them in the dark with both feet before the eyes open again right above them. Weakest: the claws over the fighter's arms are small and quick |
| Area 1, Mistpine | Sawyers | Done and checked. Moment: Timber, they saw through a real pine of the place, shoulder the saw and walk off, and it bends, breaks and comes down on the first fighter; then the bare trunk rolls on over the other two. Weakest: Whet is quiet next to the other three |

**A real bug found on the way:** the game stopped in ???'s third form when the last hit of Hang In There came after a spin nobody blocked (`rfeCrash` in `js/foes/firechief-moves.js`). `js/foes/re-nobody.js` guards against it. The version online still has it.

**A second one like it:** in the second form of the Two as One (area 3's secret boss), the picture froze through his Through the Cut and Drop by Drop. The poses the animation passes added had no twin for the bigger body. Fixed in `js/foes/asone-moves.js` (`asoBigPose`). All 2,170 enemy moves were gone through for poses that aren't there: no others.

**What's left (2026-12-30):** nothing to build. The user's verdict is missing, and somebody has to listen to the new sounds. How to change one of them later: `90-notes/go-on.md`. Effects and sounds that should follow a hit but never happened come now, in every enemy where they were missing: `90-notes/late-effects.md`.

**Whole fights in a real browser** (2026-12-29, `tools/still/fullfight.js`, Auto plays, every enemy pushed on to its later parts): every finished fight of areas 1 to 3 and all their secret bosses, without an error at the end. It found the freeze in the Two as One and four sounds that shared a name with another one and never played (`tools/still/snddup.js` lists those). The Hushowl's and the Sawyers' were played on 2026-12-30.

**Last of all (2026-12-29):** done: the full checks, every sound played once with sound on (nobody has listened to them yet), the whole fights and the game's own page in a real browser, new `?v` tags for the changed older files. No unused `re-*.js` files are left.

**Small things left, none of them a fault:** the wax lumps in the Lamplighter's House Rules (0.25 s after the hit), the end of the Swarm's Jaw (a loose tangle), the Keg Runner's own keg explosion, the hits of the Hoard's Idol and the Rod Bearer's bolt at face height. Five Arena places (arcmammoth, artrenchup, ardoorsopen/end, arpistonhot/end) can't be painted ahead in the background, so they are painted behind the loading door when their fight opens.
