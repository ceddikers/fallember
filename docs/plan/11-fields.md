# 11 · Fields: where the fights happen (2026-12-06)

You said: "can we also get various backgrounds suited for various fields? the shell monster being in town is a bit weird
no? take inspiration from octopath, ff, other jrpgs (turn based especially) for environment design and design 10 or so
different environments for current and future plans".

## What other games do
- **FF IV–VI and Dragon Quest:** a painted backdrop for each kind of ground: forest, cave, desert, castle, ship and so
  on. You fight on the kind of place you were walking through, so a fight always feels like part of the journey.
- **FFX:** a boss is fought right where the story found it. The place is part of the boss (TV Tropes, "Fight Woosh").
- **Octopath Traveler (HD-2D):** pixel art in a lit, layered world. Depth of field blurs the far and near layers, light
  falls on things and casts shadows, and a tilt-shift look makes it a diorama. Even battle effects add a light so
  characters cast shadows (Unreal Engine interviews; Wikipedia, "HD-2D").
- **Sea of Stars, Chained Echoes, Bravely Default:** each place has one strong colour mood and one light source, kept
  calm behind the fighters.

## Rules for every field
1. **Same floor for everyone.** The floor plane (FLOOR_TOP, FIGHT_Y) never moves, so every fighter, shadow and effect
   works in every field.
2. **A quiet fight band.** The floor round the fighters is mid-light and low on detail, so dark monsters and bright
   effects read on it. Detail goes to the edges and the back.
3. **Depth like Octopath.** Far things are paler and bluer, with mist between ridges. Near things are darker and
   warmer. A blurred silhouette sits along the bottom. Our lens already blurs and tilts the layers.
4. **One or two warm lights** the fighters can be rim-lit by, plus the field's own air (the ambient colour).
5. **The wound is always above you outdoors.** The burning tear in the sky shows in every outdoor field: it's the goal
   of the climb, and it grows from area to area. This makes the game's fields its own, not borrowed from anyone.
6. **One idea per field,** said in a single sentence.

## The ten fields

| # | Field | Where it is used | Status |
|---|---|---|---|
| 1 | **The Yard** | lessons, spars, the golem | built (the old court) |
| 2 | **The Cliff Road** | area 1's fights | **built v0.36.0** |
| 3 | **The Drowned Court** | area 1's boss, the Shell Beast | **built v0.36.0** |
| 4 | The Wayside Shrine | area 1's elites and the shrine event (the mage) | **built v0.39.0** |
| 5 | Mistpine Hollow | area 2's fights (where the duelist joins) | **built v0.39.0** |
| 6 | The Frozen Mere | area 2's boss (for three) | **built v0.39.0** |
| 7 | The Lantern Abbey | the healer's area | **built v0.39.0** |
| 8 | Hollowdeep Mine | the archer's area, and cave fights | **built v0.39.0** |
| 9 | The Ashfall Steppe | high on the mountain, near the wound | **built v0.39.0** |
| 10 | The Torn Sky | the last climb, at the edge of the wound | **built v0.39.0** |
| + | The town street at night | town events, if one ever comes to blows | the street exists |

### 1 · The Yard (built)
**One idea:** a stone duelling court on a hill above the sea, worn pale in the middle where people train.
- Sunset sky, far ridges, the sea, a parapet with fallen stones, two pillars with lanterns, a banner.
- Now only the master's lessons, the spars and the golem use it. That fixes the Shell Beast fighting in "town".

### 2 · The Cliff Road (built)
**One idea:** a ledge path on the mountain at dusk, with the endless peaks behind you and the wound burning above.
- **Back:** violet-to-ember dusk sky. The wound high on the right. Three ridges of sharp peaks with mist lying between
  them.
- **Middle:** a rock face rising on the left, in chunky lit strata with grass on its ledges. Wind-bent pines on the far
  ledge to the right. A rope fence on posts along the drop. Two lanterns on crooked posts. A stone cairn as a
  waymarker.
- **Floor:** packed earth, smoother where people walk. Two old ruts, pebbles, grass creeping in from the sides.
- **Light:** two warm lanterns, and a red glow from the wound.
- The run's map screens sit over this road too.

### 3 · The Drowned Court (built)
**One idea:** an old stone court at the foot of the sea cliffs, half taken by the tide. The Shell Beast's home.
- **Back:** stormy dusk with a red break at the horizon. The wound faint through the clouds. The sea, with the red light
  broken across it. Broken columns standing in the water, and a fallen arch far out.
- **Middle:** a dark wet sea cliff on the right. The court's broken back edge, with foam along it. Lanterns on two
  iron poles.
- **Floor:** wet flagstones with sky-coloured sheen, weed in the joints, barnacles at the edges, puddles and tide pools.
- **Light:** cold blue air, with the lanterns warm.
- The boss banner now reads "AREA 1 · THE DROWNED COURT".

### 4 · The Wayside Shrine
**One idea:** the stone shrine on the cliff road at sunset, where the mage was found.
- **Back:** gold sunset. The shrine's stone front, with a dark doorway. Prayer cords strung with small cloth strips.
- **Middle:** stone lanterns on each side. Worn steps up to the door. Frost still clinging where she fought.
- **Floor:** the shrine's swept stone plaza, with a carved circle (a cousin of the Yard's ring).
- **Light:** gold sun behind. Two stone lanterns. A faint blue from the frost.
- **Used for:** area 1's elites, and the Duskwing fight at the shrine.

### 5 · Mistpine Hollow
**One idea:** a hushed pine forest at dawn, with shafts of light falling through mist (Octopath's forests).
- **Back:** tall dark trunks fading into mist, layer after layer.
- **Middle:** roots, ferns, a fallen trunk with moss, a moss-covered stone marker.
- **Floor:** needle-covered earth, with soft pools of light where the shafts land.
- **Light:** cool green air. Two or three slanting light shafts as the main lights, which suits the duelist's glides.
- **Used for:** area 2's fights.

### 6 · The Frozen Mere
**One idea:** a frozen lake in a high bowl of snowy peaks, under a pale moon. The ice holds the sky.
- **Back:** night-blue sky with stars (sparse, single pixels, never a busy field). Snow peaks. The wound as a red
  smear behind thin cloud.
- **Middle:** dead reeds standing out of the ice. A frozen waterfall on one side. A wrecked boat in the ice.
- **Floor:** ice, with deep cracks and snow drifts at the edges. A mirror-like band of reflection behind the
  fighters.
- **Light:** moonlight from above, plus the cold glow of the ice. The mage's frost glows warmer here than anywhere.
- **Used for:** area 2's boss, which asks for all three.

### 7 · The Lantern Abbey
**One idea:** a ruined abbey's great hall at night, its roof gone, hundreds of small lanterns still hung.
- **Back:** tall broken windows with coloured glass, and the night sky and the wound through the missing roof.
- **Middle:** pillars, a bell hanging in a broken tower, candle niches.
- **Floor:** a tiled floor in a worn pattern, with rubble and rugs at the edges.
- **Light:** many small warm points (the healer's lantern and bells belong here), plus coloured light from the windows.
- **Used for:** the healer's area.

### 8 · Hollowdeep Mine
**One idea:** a cavern in an old mine, lit by glowing crystal veins and one hanging lamp.
- **Back:** a deep cavern fading to black. Timber props. A minecart track running off into the dark.
- **Middle:** crystal clusters glowing teal in the walls, a broken cart, a winch.
- **Floor:** rough rock and gravel, rails crossing behind the fighters.
- **Light:** teal crystal glow, and one warm lamp. Strong shadows: a different mood from the open sky.
- **Used for:** the archer's area and cave fights. No wound here (the only underground field).

### 9 · The Ashfall Steppe
**One idea:** high on the mountain, where embers fall from the wound like slow snow, and the land is burnt black.
- **Back:** a red-black sky with the wound huge overhead. Black peaks. Smoke drifting.
- **Middle:** charred trees, glowing cracks in the rock, an old watchtower burnt hollow.
- **Floor:** black ash and cinder, with cooling cracks that glow orange.
- **Light:** the wound itself, red, from above. The cracks glow from below.
- Falling embers drawn as one soft drifting heat haze, never specks (your fire rule).
- **Used for:** the late areas.

### 10 · The Torn Sky
**One idea:** the end of the climb: broken islands of the mountain floating at the edge of the wound.
- **Back:** the wound fills the sky, white-gold at its heart, with torn clouds pulled into it.
- **Middle:** floating rocks, chains hanging into nothing, a ruined stair going up.
- **Floor:** a floating stone platform with broken edges, open sky showing at the front edge.
- **Light:** blinding white-gold from behind. The fighters are rim-lit hard on both sides.
- **Used for:** the last area and the final boss.

## How it's built (v0.36.0)
- `js/fields.js` holds the fields (`FIELDS`), shared painting helpers (sky, ridges, mist, wound, clouds, lanterns, the
  front silhouettes), and `fieldFor(def, runKind)`, which picks a field for a fight.
- `Stage.use(id)` switches field: its picture, its lanterns and sun (which light the fighters), and its ambient air.
  Each field is painted once and kept.
- A fight can name its own field (`def.field`). Otherwise:
  - a lesson, a golem or a spar → the Yard;
  - a boss → the Drowned Court;
  - everything else → the Cliff Road.
- `tools/film.html?field=cliff` films any fight in any field.

## Built v0.39.0
- All ten are built. Fields 4 to 10 are in `js/fields2.js`. Area 1's elites fight at the Wayside Shrine. The others
  wait for their areas, and Options → Field shows any of them in a practice fight.

## Next
- Hook each field to its area as the area is built (`def.field`, or a rule in `fieldFor`).
- Later, small life in each field: the sea's foam moving, lantern glow, mist drifting. They're still for now.

## Moving parts and shading (v0.40.0)
Every field moves the way the camp does (`js/fields-anim.js`, `FIELD_ANIM[id]` with back, front, glow, tick and
under). Each field also gets a shading pass after it is painted (`fieldFinish`, `FIELD_DETAIL[id]`): contact shadow,
foot shadows, its lights' colour in the floor, and extra details. New fields get both from the start.

## Sources
- Unreal Engine, "Octopath Traveler's HD-2D art style": https://www.unrealengine.com/spotlights/octopath-traveler-s-hd-2d-art-style-and-story-make-for-a-jrpg-dream-come-true
- Unreal Engine, Octopath Traveler II interview: https://www.unrealengine.com/developer-interviews/octopath-traveler-ii-builds-a-bigger-bolder-world-in-its-stunning-hd-2d-style
- Wikipedia, "HD-2D": https://en.wikipedia.org/wiki/HD-2D
- TV Tropes, "Fight Woosh": https://tvtropes.org/pmwiki/pmwiki.php/Main/FightWoosh
