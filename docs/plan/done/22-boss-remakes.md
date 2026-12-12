# Plan 22: two new boss fights (the Frozen Bearer and the Stranger)

The user, 2026-12-07, after seeing both bosses' GIFs next to Sable: "remake both, they're sorry excuses compared to
sable i feel like. go look into all the studies we've done on these sorts of fights and the things we've looked at for
building new bosses. take those ideas and make the moves actually interesting. dont just remake the moves/revamp them,
i want entirely new fights with these".

So both fights are new from the ground up: new mechanics, new moves, new set pieces, a world change each, new music.
What stays: who they are (plan 12's story), where they're fought, which party members they need, and their bodies
(the look isn't being changed without asking; their poses, effects and stages are all new).

## What the studies and the corrections say (and what Sable has that they don't)

| Lesson (where from) | The old fights | The new fights |
|---|---|---|
| A boss has one idea every move expresses (Sable: time, gravity, void; the rival: gold lightning) | Bits and pieces: bells, lamps, a question, a swap | Bearer: **the frozen mere and its reflection**. Stranger: **light that keeps the dead** |
| A big set piece; a world change is one kind, used only when it fits (Sable's Other Side). The user, 2026-12-07: "new worlds arent necessarily needed all the time" | The stage never changes | Bearer: the ice gives way and the fight goes **under the ice**. Stranger: **the Vigil**, a thousand lanterns rise and fill the Abbey |
| Every move its own take, with flair and real contact (the rival, plan 00 section 1) | Glides, taps, rings from where he stands | Whole-body moves at boss size: a toppling giant, a pole-vaulting old man, a censer on a chain round the whole hall |
| Three kinds of move: physical, magic, cunning (plan 12 section 8) | Mostly one kind each | Each fight has all three, plus a trick that changes the rules for a few turns |
| Each boss owns its mechanics; no reuse (plan 00 section 3) | The Bearer used plates (the Shell Beast's) and Evasion; the Stranger used aloft lamps (the Roof's) and bell harms (the Wardens') | All new: **the reflection tells the truth**, **ice coffins**, **the pressure ring**, **kept embers**, **the Hymn**, **window light** |
| A grand ultimate with camera, slow motion and darkness (the rival, Sable's World's Seam) | None | Bearer: **The Long Winter Ends**. Stranger: **What the Light Keeps** |
| Every cue readable, one beat per hit, cued well ahead (Sable's Well and Pendulum fixes) | Some hits hard to read | Every party-wide move gives each fighter their own beat, at least 0.42 s apart, cued 0.9 s ahead |
| The first time a trick appears it's survivable; then it's mixed (plan 12 section 8) | | Each signature trick opens gently, then mixes |
| Personality in the idle (Sable's stare, scrape and silent laugh) | | Bearer: ice creaking, a breath of frost, a hand flexing like it remembers. Stranger: trims the wick, hums, looks at each of them kindly |
| Each boss its own two-part theme, the second at the world change (plan 09) | The Bearer shares the trio's theme | Both get their own; the change comes with the world |
| Threatening at about 40% timing, beatable (plan 00 section 7) | | Same bot tests as Sable, aimed at each act's level |

## 1. The Frozen Bearer (act 2 boss, the Mere): hero, mage, duelist

**The idea:** a bearer from long ago, frozen into the mere. Above the ice stands a giant made of ice with him inside
it. Below the ice, in the reflection, he is still moving. The reflection tells the truth. In the end his own ember
wakes up, and the ice fights the fire one last time.

**Phase 1, The Frozen Giant (100-60%).** The ice has grown over him into a giant twice his size (ice drawn round his
body in code: a great frozen crust, icicles, a sword grown into a blade of ice). Slow and huge. The floor of the Mere
is a mirror: his reflection is drawn under the ice, and it doesn't always do what he does.
**Phase 2, Under the Ice (60-25%).** The set piece breaks the ice and the fight goes under it: dark teal water, light
coming down through the ice above, the giant's empty crust stuck in the ceiling. Now it's the man himself, lean and
fast, in the hero's own school. Everything is slow and heavy in the water, then sudden.
**Phase 3, The Last Ember (25-0%).** His ember wakes. The water boils into steam, the ice above glows from below. He
burns gold for the end: an ice bearer fighting with fire.

### Its mechanics (all new)
1. **The reflection tells the truth.** In phase 1 his reflection under the ice moves on its own clock. When they
   differ, the reflection's blow is the real one: the giant's sword lifts as a feint, while the reflection's blade
   comes up through the ice. The first time, the two are far apart and a ripple marks the real one; later they're
   close and mixed.
2. **Ice coffins.** He can freeze one of them solid. They can't act, but they're safe inside (no damage). Any spell
   on the coffin melts it at once (the mage aims at her friend); a fire move melts it too; a sword chips it (three
   hits). In phase 2 a coffin left two turns starts to hurt the one inside.
3. **The pressure ring.** Under the ice, every heavy blow pushes a ring of water ahead of it. The ring reaches the
   fighter exactly when the blow lands, so the ring is the cue. Rings can come from far off the screen.
4. **Why it needs all three:** the mage melts coffins; in phase 2 the man has a fencer's high guard (Evasion 40,
   then 25 in phase 3) that the duelist's Marks wear down; the hero's fire does extra to the giant's ice in phase 1.
   (As built, the ember wakes on its own at 25%; in phase 3 he turns: weak to frost and water, fire does half.)

### Its moves

| Phase | Move | What it does | Kind |
|---|---|---|---|
| 1 | **Glacier Fall** | The whole giant tips forward like a falling tower onto one of them, then pushes itself back up off the floor, ice cracking | physical, 1 huge |
| 1 | **Mere Breaker** | A stamp. The ice heaves up in a wave of shards that runs along the floor through each of them in turn | physical, 1 each |
| 1 | **Reflection Cut** | The giant lifts its sword (the feint); the reflection's sword comes up through the ice under the target | cunning, 1-2 |
| 1 | **Frost Crown** | Icicles grow out of his shoulders and are flung out in a fan, one at each of them | magic, 1 each |
| 1 | **Coffin** | A breath of white frost over one of them: an ice coffin | magic |
| 1 to 2 | **Set piece: The Mere Gives Way** | He drives the ice sword into the floor. Cracks spread across the whole stage. The floor drops away and the camera follows the party down under the ice. The giant's crust is left frozen in the ceiling, and he steps out of it | |
| 2 | **Silt Lunge** | He sinks into a crouch, then shoots along the bottom at one of them, a ring closing ahead of him | physical, 1 |
| 2 | **Dead Calm** | The water goes dead still and he vanishes in it. A ring forms on one of them, then he's there; then another | cunning, 2 |
| 2 | **Anchor** | He swims up to the ice ceiling, turns over, and dives sword first onto one of them | physical, 1 heavy |
| 2 | **Coffin** | As in phase 1, but here a coffin left two of his turns hurts the one inside | magic |
| 2 to 3 | **Set piece: The Ember Wakes** (at 25%) | The camera comes in; a hand to his chest; the ember lights and flares; the water turns hot gold, his sword catches fire, and the steam pushes out at each of them | |
| 3 | **Steam Cut** | He cuts through a column of steam he made; the cut comes out of it burning | magic, 2 |
| 3 | Silt Lunge, Anchor | Back again, now with a burning blade | |
| 3 | **Thaw** (ultimate, once, at 15%) | The camera comes in on his chest as the ember flares. The ice ceiling breaks into a thousand shards, all lit gold. They rain on the party, each fighter blocking their own string as their shards glint. Then one cut of fire through all three, and the steam blows out to the edges of the screen | ultimate |

**The end:** he kneels. The ember in his chest goes out slowly. One line, about the form he kept (a hint that the
master taught others). The light comes back down through the water, then the Mere again.

## 2. The Stranger, fight 1 (act 3 boss, the Lantern Abbey): all five

**The idea:** the gentle head of the house. He keeps the embers of the dead in lanterns so nobody is ever fully gone,
and he's teaching, not killing. Everything he does is light: lantern, candle, stained glass, the glow of the kept.
He's tall and old, and he moves better than anyone expects.

**Phase 1, Vespers (100-60%).** The Abbey hall at evening, light slanting through its stained-glass windows. He
fights with his staff and his lantern.
**Phase 2, The Vigil (60-30%).** The set piece: he lifts the lantern and a thousand small lanterns rise off the floor
and fill the hall, warm and gold, each one someone kept. One of them burns the hero's own ember colour.
**The end (30%).** His ultimate, then he stops the fight himself, thanks them, and goes.

### His mechanics (all new)
1. **Kept embers (the archer's job).** When one of them would fall, they don't: their ember is drawn into a lantern
   that floats up to the rafters (they're out of the fight, shown small inside it). His move Keeping can take one who
   is still standing. Only arrows and spells reach the rafters; a broken lantern brings them back with 30% of their
   health. Left three turns, the lantern goes dim and they're out for the fight.
2. **The Hymn (the healer's job).** He sings. Each of his turns adds a verse (gold rings round him, one to three). At
   three, The Last Hymn: the whole party falls asleep where they stand, and he walks among them. Her songs are his
   songs (he taught her): each one she sings takes a verse back off him. Two lines of light notes cross the hall and
   push against each other.
3. **Window light.** The Abbey's stained-glass windows are his. He tilts the lantern and its light goes through one
   window and onto the floor under one of them. The colour says the harm: blue for Sleep, red for Burn, green for
   Poison, violet for Silence. The healer's cleanse takes them off.

### His moves

| Phase | Move | What it does | Kind |
|---|---|---|---|
| 1 | **Censer** | The lantern let out on a long chain and swung in a great circle round him, his whole body turning, robes out; it sweeps through each of them in turn and leaves a ring of gold smoke | physical, 1 each |
| 1 | **Vault** | He plants the staff and vaults, high and easy, and comes down on one of them staff first. An old man shouldn't move like that | physical, 1 heavy |
| 1 | **Window Light** | Light through one of the windows, onto one of them (above) | magic, 1 + harm |
| 1 | **A Kindness** | He heals one of them all the way, then they fall into a peaceful sleep | cunning |
| 1 | **Verse** | He sings a verse (above) | the Hymn |
| 1 to 2 | **Set piece: The Vigil** | The windows go dark. He lifts the lantern and the hall fills with rising lanterns. The camera pulls up to the rafters, then back down to him | |
| 2 | **Keeping** | He holds up the lantern to one of them and their ember is drawn out into a lantern above them (above). A long cue; a perfect block keeps it in | cunning |
| 2 | **Procession of Lights** | Lanterns come down out of the dark in a slow line, one onto each of them in turn, each landing in a bloom of light | magic, 1 each |
| 2 | **Lights Out** | He shuts the lantern. The hall goes dark except for the kept lanterns. His staff comes out of the dark three times, lit only by the click of the lantern opening on each blow | cunning, 3 |
| 2 | **Wick** | The lantern held out at arm's length, the flame pulled out of it into a long whip of light that cracks across one of them twice | magic, 2 |
| 2 | **The Last Hymn** | At three verses (above) | the Hymn |
| 30% | **What the Light Keeps** (ultimate, once) | The camera comes close. He opens the lantern all the way. Every lantern in the hall comes down at once in a slow spiral, one string for each of them, each lantern glowing as it comes. The last three are big and come together. Then the light goes out of all of them at once, and he lowers the lantern | ultimate |

**The end:** "That's enough." He thanks them, and he means it. The lanterns rise back up as he goes.

## 3. Build order

1. **The Bearer** (act 2 comes first). Its new stages (the mirror floor, under the ice, the steam), its ice crust
   for phase 1, the reflection, the coffins and the rings in the engine, its moves phase by phase, filmed as GIFs.
2. **The Stranger.** The Vigil stage, the kept lanterns, the Hymn and window light in the engine, his moves, filmed.
3. **Their themes:** the Bearer's own two-part theme (phase 2 under the ice, the music muffled as if heard through
   water), the Stranger's new second part for the Vigil.
4. **The auto-battle AI** learns both (free coffins and kept lanterns, answer the Hymn), then balance with the bot
   runs: the Bearer at act 2's level, the Stranger at act 3's.
5. The old fights stay in the code as fallbacks until the new ones are approved.

## Status

Written 2026-12-07.

**The Bearer, built 2026-12-07 (unapproved).** js/foes/bearer2-moves.js (moves, coffins, phases, its mind, the
auto-battle's coffin sense) and js/foes/bearer2-fx.js (the giant's ice, the reflection, the world under the ice, the
hot water, effects, sounds). Test fights: fight=bearer2, bearer2p2 (under the ice), bearer2p3 (the last ember). GIFs of
every move in docs/look/foes/bearer2/. The old kit stays as KITS.bearerOld.
Balance (bot, whole party at level 5, 20 fights each): 40% timing wins 1 of 20, 50% wins 13 of 20, 60% wins 18 of 20.
HP 11,800, Strength 54. Phase 2's single hits were softened so one missed block never takes a fighter out.
Theme: js/songs/boss-bearer.js ("The Long Winter", then "Under the Ice" muffled through S.muffle).
Changed after the user's notes ("could look less stupid", "more and more moves for the final form"): the giant's ice
redrawn (thinner legs, shards, spines, swept icicles); Glacier Fall gets a growing shadow and spires that burst and
shatter; The Ember Wakes heals him to 35%; the final form adds Boiling Point (fgBoil) at 32% and The Last Form (fgForm,
four hanging cuts that go off together) at 14%, where he also gets 30% faster. A coffin holding the last one standing
cracks open.

**The Stranger, built 2026-12-07 (unapproved).** js/foes/stranger2-moves.js (moves, his three rules, his mind, what the
auto-battle knows about him) and js/foes/stranger2-fx.js (his poses, the kept lanterns, the Vigil, effects, sounds). Test
fights: fight=stranger2 (the hero alone), stranger2Act (act 3's party: hero, archer and healer on the stage; mage and
duelist on the bench). GIFs of every move, the Vigil, the ultimate and the yield are in docs/look/foes/stranger2/. The old kit stays
as KITS.strangerOld. His body is drawn as before; only his poses are new.
What changed from the plan above while building:
- **Kept embers.** The three lanterns are in the fight from the start, dark, over the party's side, and never count for
  winning. They hang out of reach, so swords do little to them while arrows and spells do full damage. Breaking one
  brings the fighter back with 30% health. After three of his turns it goes dim and they are out for the fight. Her
  raising moves can't reach the kept. Shown as a "Kept" icon with the turns left.
- **The Hymn.** It shows as an icon on him ("Hymn", verses to go). Verse adds two verses; his other turns add one only after the Vigil (changed 2026-12-07: in phase 1 the healer had to sing every turn and never healed).
  Every healer song takes one back ("VERSE UNSUNG"). The Last Hymn: one beat on each of them, and a beat not blocked
  puts them to sleep. Then he walks among them, saying "Rest. I'll keep watch."
- **Window Light.** It hits only one of them. On the healer it is only ever Sleep or Silence (so she has a reason to
  be cleansed). On the others it is any of the four harms. The shaft falls through one of the three windows.
- **Cues.** Every blow is guarded. A gold ring closes on the floor under whoever is next, about 0.9 s ahead, and it is still for the last
  quarter second. Party moves are at least 0.45 s apart.
- **The Vigil.** At 60%, once. The windows go dark: "Now. Be still a moment." He lifts the lantern and about ninety
  lanterns rise off the floor, with each fighter's own ember colour among them. The camera goes up to the rafters and
  back down. After it, the lanterns hang in the sky for the rest of the fight. There is one gentle beat on each of them.
- **The ultimate (30%).** A close-up: "Look. This is what I keep." The lantern opens. Strings of lanterns spiral down,
  one string for each fighter (2 hits each), then three big ones. Then the light goes out of all of them.
- **The yield.** "That's enough." then "Thank you. All of you." He bows, and every lantern in the hall rises, the
  kept ones too ("LET GO"). Then he turns and walks off to the right, fading out.
- **Idle.** He hums (small gold notes) and trims the wick. He looks at each of them in turn. His verses circle his
  head as small gold notes.
- **Music.** "The Vigil" (js/songs/boss-stranger.js, boss-stranger-vigil). It starts when the lanterns rise. First, the windows go dark. Then First Light, kept: the choir sings the main theme over organ, harp, cello and
  bells. Then the Vigil swell: choir, violins and horns, with his ember motif on trombones. E-flat, 76 bpm.
- **Balance** (the bot, act 3's party at level 7, all five, HP 20,000, 10 fights each), after the Hymn change and his
  speed 38 to 31, strength 112 to 100, magic 120 to 110, Vault's blow lighter: 40% timing wins 1 of 10, 60% wins 6 of
  10, 80% wins 10 of 10. (Before: 0, 38% and 93%; the low end was a wipe in phase 1.)
