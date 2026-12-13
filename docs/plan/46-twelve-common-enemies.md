# Plan 46: twelve common enemies to fill out the acts

The user, 2026-12-13: "start designing common enemies that we need to fill out the acts with the same sort of design
philosophy from three road bosses plan".

Design only. Nothing here is built. Names are stand-ins; the user names everyone. Every number is a first guess.

- Section 1: which acts are short, and by how many.
- Section 2: what plan 44 did right, cut down to the size of a common enemy.
- Sections 3 to 7: the twelve, act by act.
- Section 8: the fights they go in. Section 9: checks against what exists. Section 10: what the engine needs.
- Section 11: build order. Section 12: calls made without asking.

---

## 1. The gaps

Counted from the fight lists in js/foes/acts-foes.js and js/area2.js on 2026-12-13.

| Act | Its own common enemies now | Borrowed from earlier acts | New here | Then |
|---|---|---|---|---|
| Area 1, act 1 · the Road | 7: Tusker, Duskwing, Shellback, Rockjaw, Sackhead, Quarry Ox, Millstone Man | - | 0 | 7 |
| Area 1, act 2 · Mistpine Hollow | **2:** Fogfang, Mire Stalker | Duskwing, Shellback, Tusker | 3 | 5 |
| Area 1, act 3 · Hollowdeep | **2:** Lantern Moth, Mine Crawler | Rockjaw, Tusker, Fogfang | 3 | 5 |
| Area 2, act 1 · the Ash Flats | 3: Ash Jackal, Cinder Beetle, Ashwalker | - | 2 | 5 |
| Area 2, act 2 · the Storm Ridge | 4: Storm Kite, Thunder Ram, Rod Bearer, Gleaner | Jackal, Ashwalker | 1 | 5 |
| Area 2, act 3 · the Ember Hills | **2:** Ember Whelp, Brazier Bearer | Kite, Ram, Jackal | 3 | 5 |

Two more problems the new ones fix:
- **Area 1's acts 2 and 3 have no people in them.** Plan 19 promised one per act with a weapon (the Eel-Netter, the
  Lamplighter) and they were never built. Both are here, redesigned.
- **Six of the twelve carry a weapon or a tool, six are creatures,** so no act is all animals or all people.

---

## 2. Plan 44's way, for a common enemy

| What made the road bosses work | What it means for a common enemy |
|---|---|
| A person with their own reason to be on the road | One sentence says who it is and what it wants |
| **One rule, shown on the stage.** Wet strokes, six chambers, nine weapons | One rule, always in view. If you need to read a menu to know it, it's wrong |
| The player can do something about the rule | At least two ways to answer it, and one is open to every party |
| One signature thing in every move (ink, powder, tassels) | The same: one material, used a different way in every move |
| A moment when they're open, earned by the player | Every one has an opening you make happen |
| Lies the player can learn to read | One trick at most, and it always shows itself |
| Idle, aimed at, hurt, fall, one moment of character | All five, each its own |
| 12 to 20 moves and an ultimate | **4 moves,** a fifth if it fights beside a partner. No ultimate |
| Hard enough to lose to | Fights last 3 to 5 rounds. The rule opens gently in a run's first meeting |

**The new-enemy test** is docs/enemy-checklist.md. Section 9 is the first pass of it on paper.

How to read the moves: **Hits** is how many blows one fighter has to guard (or "row": one each, random order, at least
0.45 s apart). **The tell** is what the player can see or hear before it lands.

---

## 3. Mistpine Hollow (area 1, act 2)

The act is mist and dodging. Wolves hunt in it, a heron hides in it. These three live in it.

### 3.1 The Eel-Netter
*She fishes the Mere for eels, and you walked through her nets.*

**Look.** Tall and narrow. Oiled black waders to the chest, a coat of old net with cork floats and lead weights sewn
round its hem, a deep pointed oilskin hood. A long eel spear: a flat fan of five blunt iron teeth on an ash pole. A wet
net folded over one shoulder. A wicker eel trap on her back with something moving in it. Dark green-black; the one
bright thing is the **orange of the cork floats.**

**Her rule: tied together.** Her net doesn't catch one fighter. It catches two and ties them with a rope, drawn
between them on the stage. While two are tied, **a blow that gets past one pulls the other off their feet**: they
take half of it too. Alone against her, the hero is tied to a stone, and it's his next turn that comes later.
- **How to answer it:** either of the two blocks a blow perfectly and the rope is cut. Or swap one of them out: they
  slip the net as they go. Or daze her and she lets go.
- **What she asks:** who in your party can you trust with the next blow?
- **Her opening:** when the rope is cut while she's hauling on it, she sits down hard in the mud. Her next turn comes
  later.

| Move | What it does | Hits | The tell |
|---|---|---|---|
| **Cast** | She turns once with the net low, then opens her arms and it spreads flat in the air like a plate and drops over two of them. The lead weights hit first, in a ring. They're tied | row of 2 | Her shoulders turn before the net leaves |
| **Haul** (only if two are tied) | She wraps the rope round her hips and walks backwards, leaning her whole weight on it. The two are dragged together across the mud. At the end she lets one hand go and drives the spear's flat fan up between them | 1, then 1 on the other | The rope lifts off the floor and goes tight, shedding water |
| **Gig** | She stabs the spear into the floor three times, quick, the way you feel for eels in mud, each stab closer to one fighter's feet. The fourth comes up under them | 1 | Three stabs, then the spear's head vanishes into the mud |
| **Loose Eel** | She thumps the trap. An eel as long as her arm shoots out, flops twice across the floor, wraps one fighter's leg and throws them down. She whistles it back | 1 | The trap's lid jumps |

- **Life:** arrives wading in from the mist, one long step at a time, and shakes her net out. Idle: mends a hole in
  the net with her teeth. Aimed at: the hood comes up. Hurt: the corks rattle. Falls: wraps the net round herself and
  lies down in the mud. The eel slides out of the trap and leaves.
- **Moment of character:** after every blow that lands she checks the trap is still shut.
- **Effects:** brown water and lead. Rings on the floor, ropes shedding drops, mud that holds the mark of every stab.
- **With a Mire Stalker, Drive Them In:** she casts, the heron lands on the rope between the two tied fighters, and
  its weight pulls them down for its beak.

- **Built 2026-12-13:** js/foes/netter-moves.js, netter.js, netter-fx.js (names start `nt`; `nn` belongs to the Collector's
  Nine Rack). In act 2 with a Fogfang (early) and with a Mire Stalker (late). Changes from the design: the early fight is not
  her alone, because she fell before her rope mattered; "Drive Them In" is a Mire Stalker always going for a tied fighter, not
  a move of its own; alone, the hero is tied to a net stone and a blow that gets past him makes his next turn come later.
  Approved 2026-12-13 after an animation polish pass (the net comes down on a cord she works; three real heaves; the spear
  knocks on the trap).

### 3.2 The Hush Owl
*A judge in a feather cloak. It only believes what it's looking at.*

**Look.** An owl as tall as the hero that **stands upright and walks,** wings folded round it to the floor like a long
cloak. Dense layered feathers, bark-brown to black, the hem ragged. Two horn tufts like a hat with the sides turned
up. A pale flat face and two huge **amber eyes,** which can't move: it turns its whole head. Nothing else on it is
bright.

**Its rule: the stare.** The owl always looks straight at one fighter, and its eyes throw a faint amber light on
them. **It sees everything that one does and steps out of the way. It doesn't see anyone else.** A blow from a fighter
it isn't watching can't miss, and if it lands from behind its head it's a sure crit.
- At the end of its own turn its head turns (all the way round) to **whoever hurt it most since its last turn.** Its own
  moves go to the one it watches, except Not You. (The first draft had it look at whoever acted last. With a party taking
  turns, that is never the one about to strike, so the rule did nothing.)
- **How to answer it:** hit it with everyone it isn't watching, and have the watched one heal, help or swap out. Swap them
  out and it has lost them until its next turn. Or use the duelist's Marks, which wear its dodging down even under the
  stare. Ultimates and pair moves can't be dodged.
- **What it asks:** who do you want it watching next?
- **Built 2026-12-13:** js/foes/hushowl-moves.js, hushowl.js, hushowl-fx.js. In act 2 with one Fogfang, two Fogfangs, and as
  a pair. Auto-battle knows the rule. Verdict pending.
- **Its opening:** perfect-block Full Stop (below) and the light off the blade dazzles it. It looks at nobody for a
  round.

| Move | What it does | Hits | The tell |
|---|---|---|---|
| **Cloak** | It walks up, unhurried, opens the cloak, and it's all black inside. It folds both wings round one fighter and claps them shut | 1 | The hem lifts off the floor |
| **Long Step** | One leg comes out of the cloak, far longer than you'd think. It plants a foot on one fighter's chest and walks over them: foot, then the other foot | 2 | It leans back first, like someone about to climb a stair |
| **Not You** | It stares at one fighter, hard, eyes bright. Then the head stays where it is and the body turns under it and kicks somebody else | 1 | The body turns first. The eyes are the lie, and always a lie in this move |
| **Full Stop** | All sound in the fight stops: music, mist, footsteps. It rises straight up, hangs with its wings wide and its face on one fighter, and drops feet first | 1 heavy | The sound comes back 0.3 s before it lands |

- **Life:** arrives by opening its eyes. The amber lights were already there in the mist. Idle: the head tips over
  sideways until it's nearly upside down. Aimed at by the one it watches: it draws itself up, ready. Hurt: feathers puff, so it's twice
  as wide for a moment. Falls: it folds down inside the cloak until there's only a cloak, and the wind takes the
  feathers.
- **Moment of character:** when every blow of its move is blocked perfectly, it turns its head away as if it hadn't been trying.
- **Effects:** silence, soft feather edges that dust off the cloak, amber cones of light through the mist.
- **With Fogfangs, Look There:** it stares at one fighter and the pack goes for that one.

### 3.3 The Sawyers

**Built and approved 2026-12-13** (js/foes/sawyers-moves.js, sawyers.js, sawyers-fx.js). As built: hitting the same
sister twice running makes both fall and pushes their turn back 0.8, and then they can't be tipped over again until
they have made a move or two. Melee hits the big one, ranged hits the thin one, a pair move hits both. Two pines stand
on the stage from the start, so Timber can be used twice a fight. The fight with a Tusker has its own scale (hp 0.8,
str 0.85), because it was harder than the act's other late fights. View.props (js/view.js) draws things that stand
among the fighters in their order; art.blurK lets go of the depth blur while something is high up.
*Two sisters and one saw. Neither of them is any use without the other, and they know it.*

**Look.** **One enemy, two bodies.** A two-handed pit saw as long as both of them, bending and singing between them.
One sister is broad and stands low, the other is thin as a rail and stands high. Rolled sleeves, leather aprons,
sawdust in everything, red kerchiefs tied the same way. Dark wool; the bright things are the **steel of the saw** and
the red.

**Their rule: both ends.** One bar of health, two people. Every blow lands on one sister, and the saw tips that way.
**Hit the same one twice running and she loses her grip**: the saw springs back along itself and knocks the other one
over. They lose their next turn getting sorted out.
- But **the one you aren't hitting is winding up.** Each round the far sister is left alone, the next pull of the saw
  hits harder (up to two steps, and you can see her lean back).
- **How to answer it:** two blows on one end for the opening, or spread them to keep the saw weak.
- **What they ask:** go for the opening, or keep them even?

| Move | What it does | Hits | The tell |
|---|---|---|---|
| **Crosscut** | They run either side of one fighter with the saw between them and pull: one sister, the other, the first again. Chips fly | 3 | Whoever's leaning back pulls next |
| **Timber** | They saw through a pine at the edge of the stage in two strokes and shout. It comes down along the whole party, branches first | row, one sweep | The crack, then the shout, then the shadow |
| **Springboard** | The broad one plants her end and bends the saw to the floor. The thin one runs up it and is flung over the party, coming down on one fighter with both boots | 1 heavy | How far the saw bends |
| **Whet** | They sit down back to back and run a file along the teeth, which rings. The next Crosscut lays Vulnerable. Any blow that lands while they're at it makes one drop the file | none | The ring of the file |

- **Life:** arrive carrying a log on the saw, and argue about where to put it down. Idle: one leans on her end, which
  lifts the other's. Aimed at: they each point at the other. Hurt: the one who isn't hit winces. Fall: the first one
  sits, the other helps her up, looks at the party, and sits down next to her.
- **Moment of character:** when a move lands they slap hands without looking.
- **Effects:** sawdust and steel. Pale chips in fans, the blade's wobble drawn as light running up and down it, a
  real note when it bends.
- **They always come alone or with one Tusker.** Three bodies is enough.

---

## 4. Hollowdeep (area 1, act 3)

The act is things out of reach, and harms the healer can mend. The mine is the stranger's doorstep.

### 4.1 The Lamplighter
*He works for the kind stranger. He puts out lights that don't belong to the house.*

**Look.** One of the Abbey's people: a long narrow black coat with many small buttons, white gloves, a tall
collar, a soft low cap. A **lamp-pole three times his height** with a brass taper burning on one side of its tip and
a bell-shaped snuffer on the other. He holds it like a man holding an umbrella. Dark cloth; the bright thing is the
**small steady gold flame.**

**His rule: he puts you out.** The healer joins in this act, and her songs make everyone brighter. Every good effect
on one of the party shows as a small flame over their head while he's in the fight. **He snuffs one, and lights it
again on his own pole,** where it helps his side until you take it back. The pole has room for three.
- With nothing to snuff, he dims the hero's ember instead: the hero loses 1 Focus.
- **How to answer it:** block the snuffer perfectly and the flame jumps back to its owner. Any water spell puts out
  one of his. Or sing after he's been, not before.
- **What he asks:** is now the time to make yourselves stronger?
- **His opening:** with no flames left on the pole he stops to light his taper again, and that takes his turn.

| Move | What it does | Hits | The tell |
|---|---|---|---|
| **Snuff** | The pole tips slowly forward over the stage and the brass bell comes down over one fighter's head with a small *tink*. Then a hard rap | 1 | The bell swings to the front of the pole |
| **House Rules** | He turns a slow waltz step, the pole held upright and still, and at the end of the turn its whole length comes round flat at shoulder height | row, one sweep | One full turn, always one |
| **Back of the House** | He feeds the pole forward through his gloves hand over hand, past the front fighter, and hooks the one at the back by the collar. A tug, and they trip to the front | 1 | He looks over the front fighter's head |
| **Light the Way** | He touches the taper to the floor and a line of small gold flames runs to one fighter's feet and stands up round them | 1, Burn | Each flame lights the next: you can count them coming |

- **Life:** arrives lighting a lamp on the mine wall, and the stage gets brighter. Idle: polishes the brass. Aimed at:
  shades his eyes. Hurt: he saves the flame before he saves himself. Falls: he snuffs his own taper, and the light he
  brought goes out.
- **Moment of character:** he bows to a fighter after snuffing them.
- **Effects:** small gold flames that are each one clean body, a thread of smoke when one goes out, brass glints.
- **With a Lantern Moth, Good Evening:** he lights the moth's lantern off his pole. It can't help coming closer:
  it's in reach for a round, and its next Lantern Drop is bigger.

### 4.2 The Keg Runner
*He lost the mine to the crawlers. He'd rather blow it up than leave it to them.*

**Look.** Short and very wide, a miner's leather cap with a candle stub on the front, a beard singed on one side, thick
goggles, a blast apron patched with sheet iron. Six small powder kegs on a frame on his back, and a **flat coal
shovel.** Everything black with soot except the **white fuses and the red bands on the kegs.**

**His rule: send it back.** His kegs go *where they're hit.* He serves a lit one across with the shovel. **Block it
perfectly and it flies back at him,** and he hits it back again, faster. Up to four times across. It blows up on
whoever misses.
- A block in time stops it dead at your feet: it fizzes and goes off for half.
- The fuse gets shorter every time it crosses, so you can see how much of the rally is left. On the fourth it goes
  off on him, whatever he does.
- **How to answer it:** win the rally, or have anyone who isn't confident just dodge it (it rolls off and blows up
  behind you).
- **What he asks:** how brave are you? Every return is faster and worth more.
- **His opening:** a keg that goes off on him sets off the frame on his back: he's dazed.

| Move | What it does | Hits | The tell |
|---|---|---|---|
| **Serve** | He drops a keg off his shoulder, lets it bounce once, and bats it across with the flat of the shovel | 1 to 4, a rally | The bounce. Every return has the same arc, quicker |
| **Three on the Floor** | He rolls three kegs slowly across the stage, one at each of them, fuses at three lengths. They go off in order of length, not of distance | row | The shortest fuse goes first |
| **Fire in the Hole** | He sticks a keg in the floor, sits on it, pulls his cap down, and rides the blast across onto one fighter, shovel first | 1 heavy | He pats the keg and sits |
| **Dust Up** | He kicks over a keg with no fuse and black powder covers the floor. The next fire from anyone, his side or yours, lights all of it under whoever is standing in it: him too | none | The floor turns black |

- **Life:** arrives backwards out of a blast hole, coughing. Idle: lights his candle off a fuse and forgets to put the
  fuse out. Looks at it. Pinches it. Aimed at: holds a keg in front of himself. Hurt: checks the kegs, counts them.
  Falls: sits, finds one last fuse burning, covers his ears. It's a dud.
- **Moment of character:** he puts his fingers in his ears before every bang, and he's always right about when.
- **Effects:** white fuse light that travels, hard blast rings, soot marks that stay on the floor, flying hoops.
- **With Mine Crawlers, Wrong End:** he throws a keg and a crawler eats it. It runs at the party with its middle
  glowing.

### 4.3 The Swarm
*It's bats. It's one mind made of bats, and it likes to be things.*

**Look.** A few hundred bats flying as **one body that keeps taking shape:** a cloud at rest, then a hand, a
jaw, a wheel. Black, every edge made of wings, gaps that show the mine behind. The bright thing is **pairs of tiny
red eyes,** which all look the same way.

**Its rule: you can't punch a cloud.** **It opens round a heavy blow.** One big hit goes through the hole and does a
quarter. **Many small hits work in full,** and so does anything that hits the whole row. The more of it you've
knocked down, the thinner it gets to look at, and the smaller its shapes.
- **How to answer it:** the duelist's flurries, the archer's volleys, the mage's wide spells. Or wait for a shape:
  while it's a hand or a jaw it's packed tight, and the next heavy blow lands whole.
- **What it asks:** use the small moves you'd stopped using.
- **Its opening:** block a shape perfectly and it bursts. It spends its next turn finding itself, and packed
  together it takes everything in full.

| Move | What it does | Hits | The tell |
|---|---|---|---|
| **The Hand** | It pours itself into a hand as big as the stage, hangs, and slaps down flat. Bats spray out between the fingers | row, one blow each, finger by finger | Which finger lifts |
| **The Jaw** | It opens into a long head with no body and shuts on one fighter: top teeth, then bottom | 2 | It opens wider the moment before |
| **The Wheel** | It rolls up into a wheel of wings and goes over one fighter along the floor, comes apart against the wall, and the loose bats come back past them | 1, then 1 light | The wheel tightens |
| **Lights Out** | It lands on the lamp. The stage is dark but for the red eyes, for one round, and each of its blows is half as strong. The eyes are the tell | none | The eyes go to the lamp first |

- **Life:** arrives as a ceiling that lets go. Idle: it tries on the shape of whoever's standing opposite, badly.
  Aimed at: a hole opens where the blow would go. Hurt: a dozen fall, and flap back up if it isn't finished. Falls: it
  takes the shape of a person, loses it, and the last few bats leave by the top of the screen.
- **Moment of character:** it copies the hero's victory pose if it fells someone.
- **Effects:** wings in clumps with gaps, never loose specks; a rush of wind off every shape; squeaks that go up as it
  tightens.
- **With a Lantern Moth, Round the Lamp:** the bats circle the moth and nobody can hit the moth until the circle is
  thinned.

---

## 5. The Ash Flats (area 2, act 1)

The act is Burn that builds, and swapping on purpose.

### 5.1 The Strider
*One of the old herds, the last of them. It isn't angry. It's frightened.*

**Look.** The animal the ash people used to keep: **very tall, long thin legs, a long neck,** a shaggy coat that hangs
to its knees, matted and burnt black at the ends. A plain face with soft wide-set nostrils and long lashes. Two
short blunt horns wrapped in old ribbon. Round its neck a herder's iron bell, and across its back a saddle-cloth
somebody wove. Ash-black; the bright thing is the **faded red weave of the cloth.**

**Its rule: it spooks.** Three steps of fright, shown by its ears, its eyes and the bell: calm, twitching, white-eyed.
**Fire frightens it, and so does a crit or a heavy skill.** Plain blows don't. At the third step it bolts: straight
through **everybody, friend and enemy,** and out of the far side, then it trots back round, calm.
- **How to answer it:** frighten it when it's standing behind its friends, and it tramples them. Or use quiet moves
  and it stays gentle: a calm Strider only kicks when it's hit.
- **What it asks:** do you want this fight to be loud?
- **Its opening:** the round after it bolts it's blown, head down, and takes more.

| Move | What it does | Hits | The tell |
|---|---|---|---|
| **Long Kick** | It swings its hindquarters round, looks back over its shoulder at one fighter, and kicks with both back legs | 2 | It looks at them first |
| **Neck** | It swings its whole neck down and round in a big slow circle, like a man swinging a hammer, the bell clanging on the way | 1 heavy | The bell rings once at the top |
| **Ash Roll** | It folds its legs, lies down and rolls on its back. A wave of ash goes out along the party | row, Blind | Its knees go, front then back |
| **Bolt** | The rule. The gallop crosses the stage, hoofbeats first | row, both sides | White eyes, the bell shaking without stopping |

- **Life:** arrives walking out of the haze, the legs first, as if there were no body on them. Idle: pulls at the dead
  grass, stops, listens. Aimed at: one ear turns. Hurt: it cries out and looks for somebody. Falls: it lies down the
  way it would at night, and the bell rings once.
- **Moment of character:** if the fight goes a round with nobody hitting it, it starts to graze.
- **Effects:** ash off the coat in sheets, hoofprints that hold their shape, the bell's note.
- **With an Ashwalker, Come By:** the Herder whistles and swings up on its back. It can't be spooked while they ride,
  and their glaive reaches everyone. Knock the Herder off and it bolts at once.
- **It can be let go.** If the party wins without it ever bolting, it doesn't fall: it walks off into the ash (full
  reward).

### 5.2 The Doorman
*His house burnt down. He kept the door.*

**Look.** A big, stooped man wrapped to the eyes in grey cloth, with a **whole front door** strapped to one arm:
scorched oak planks, iron hinges, a letter slot, a brass knocker in the shape of a ring. Charcoal and ash; the
bright thing is the **brass knocker,** polished every day.

**His rule: the third one gets in.** The door takes blows for him, and he's behind it: shut, nothing gets through.
But every blow swings it a little: **shut, ajar, and the third one lands in full, on him, with the door wide open.**
Then he slams it and it starts again. Spells count the same as swords.
- **How to answer it:** make the third one your best one. Fire on the door sets it alight, and a burning door lets
  the second one in, but every blow of his burns you.
- **What he asks:** can three of you count together?
- **His opening:** guard Slam perfectly and the door bounces off you and hits him in the face.

| Move | What it does | Hits | The tell |
|---|---|---|---|
| **Slam** | He steps up to one fighter, holds the door open for them, politely, and slams it on them | 1 | The hinges creak as it opens |
| **Knock Knock** | He leans the door on one fighter and raps it twice with his fist from his side. Then he kicks it | 2 light, 1 heavy | Two knocks, a wait, the boot |
| **Backdraft** | He shuts himself in. The edges of the door glow. He throws it open and everything that was burning behind it comes out in one long breath | 1, Burn 2 | The light round the edges goes from red to white |
| **Doorstep** | He jumps on the door and rides it down the ash like a sled, through the row, and steps off at the end | row, one sweep | He lays it down flat and looks at the slope |

- **Life:** arrives by opening the door and walking through it. There was nobody behind it. Idle: polishes the knocker
  with his sleeve. Aimed at: the letter slot opens and two eyes look out. Hurt: he looks at the door first. Falls: he
  props it upright in the ash, goes through, and shuts it behind him. The door falls over. He's lying there.
- **Moment of character:** he wipes his feet.
- **Effects:** oak splinters, hot iron, a slab of firelight in the shape of a doorway lying across the floor.
- **With Ash Jackals, Let Them In:** he opens the door and they come through it already running.

---

## 6. The Storm Ridge (area 2, act 2)

### 6.1 The Cairn
*Travellers pile a stone on it for luck. It has had a hundred years of luck.*

**Look.** A stack of big flat stones **taller than the party,** balanced the way people balance them, leaning a little
and always correcting. No arms. Moss hangs off the top stone like hair; the second has two worn hollows that could
be eyes. Bits of travellers' offerings are wedged in it: a ribbon, a coin, a child's boot. Wet slate-black; the
bright thing is the **blue-white static that holds the stones apart,** showing in the gaps.

**Its rule: one too many.** It starts four stones high. **Every turn it calls another one up, and every stone makes
it hit harder and stand worse.** The stones are there to count. At seven or more, any good solid blow brings the whole
thing down on itself, and it loses a quarter of its health and two turns picking itself up.
- Knock it early and only a stone or two comes off: safe, slow.
- **How to answer it:** chip it down, or hold your nerve and let it grow. A perfect block knocks a stone out of it
  too.
- **What it asks:** now, or one more round?
- Storm moves feed it: lightning near it adds a stone at once. Earth shakes one loose.

| Move | What it does | Hits | The tell |
|---|---|---|---|
| **Skim** | The bottom stone shoots out from under it, skips across the floor once, twice and hits one fighter; the rest of the stack drops down a step with a clack, and the stone slides back in under | 1 | It sinks and wobbles first |
| **Bow** | It leans. And leans. The top stone comes down on one fighter at the end of the arc, and the whole stack swings itself upright again. The taller it is, the farther it reaches | 1 heavy | The lean is slow, then it isn't |
| **Scatter** | The gaps flash and every stone flies out in a ring, held by threads of light. They swing round through the party and stack again, out of order | row, 1 each (a second on somebody at six stones or more) | The light in the gaps goes white from the bottom up |
| **Offering** | It calls up a stone from the ground, and with it the coin, the ribbon and the boot. They orbit it. It takes less damage until its next turn | none | The small things lift first |

- **Life:** arrives as a landmark. It was in the background. Idle: a pebble falls off and climbs back on. Aimed at: it
  leans away. Hurt: the stones shuffle to cover the gap. Falls: one clean slide to the ground. The last stone lands,
  rocks, and stops.
- **Moment of character:** if a party member stands still for a round, it puts a pebble on them.
- **Effects:** static threads between the stones (branching, flickering), slate chips, dust rings, a deep clack that
  tunes lower as it grows.
- **With a Rod Bearer, Grounded:** the Rod Bearer calls a bolt onto it. It gains two stones.

---

## 7. The Ember Hills (area 2, act 3)

The act is the dragon's. More ash people, more fire, and the ones who came before you.

### 7.1 The Stilt Walker
*The ground is too hot to stand on. So they don't.*

**Look.** One of the ash people: the clay mask and burnt coat everyone knows by now, **on stilts taller than the hero,**
wrapped in wet cloth that steams. The coat's long tails hang down nearly to the floor. A short hooked coal rake in
one hand. Ash-black and bone; the bright thing is the **glowing iron shoe** at the foot of each stilt.

**Their rule: two legs, one leg, none.** Up there, a sword only reaches the stilts. **Each stilt breaks on its own,**
and each stage fights differently:
- **On two:** high, slow, long-reaching.
- **On one:** they hop, use the broken one as a spear, and can't stop moving.
- **On the ground:** half the size you thought, barefoot on the hot floor, quick and furious. And they take
  everything in full.
- **How to answer it:** break the stilts with swords, or reach the body over them with arrows and spells. Broken, they
  stand on the same hot floor you do: a burning place under them hurts them too.
- **What they ask:** bring them down, or shoot them where they are?

| Move | Stage | What it does | Hits | The tell |
|---|---|---|---|---|
| **Stride** | two | Three enormous steps across the stage. The third comes down on one fighter, iron shoe first | 1 heavy | The shadow of the foot |
| **Rake Coals** | two | They bend right down from the waist, coat over their head, and rake a line of fire out of the ground under the row. A burning place stays where it ends | row | The line glows before it opens |
| **Pole Dance** | one | They hop in, swing all the way round the one stilt like a flag, and kick one fighter off their feet, then jab with the broken one on the way past | 2 | Which way the coat swings |
| **Hot Feet** | none | They run at one fighter, shouting, over the fire, and hammer them with both rakes' handles, hopping from foot to foot | 3 light | The hopping is the rhythm |

- **Life:** arrives as two thin lines in the smoke, and only then a person. Idle: shifts weight from stilt to stilt,
  like someone waiting for a kettle. Aimed at: lifts a foot. Hurt: both stilts sway and the arms go out. Falls: on the
  ground, they pick up the pieces of a stilt, try them together, and sit down.
- **Moment of character:** on two, they step carefully over anything small.
- **Effects:** steam off the wraps, a hiss and a black print at every step, coals raked up in one glowing sheet.
- **With a Brazier Bearer, Stoke the Floor:** the Bearer pours the fire out along the row; the Stilt Walker strides
  through it untouched.

### 7.2 The Hollow Mail
*Somebody went up the hill to kill the dragon. This is the armour. The dragon's smoke wears it now.*

**Look.** A knight's plate, burnt and half melted, **with nothing in it but smoke.** The smoke comes out of the neck
like a plume, out of the gaps like torn cloth, and stands a hand's width between the pieces, so you can see through
it at every joint. No legs below the knee: just greaves that walk by themselves. A long sword broken off halfway.
Scorched iron; the bright thing is one **dull red coal where the heart would be,** seen through a hole in the chest.

**Its rule: the smoke moves house.** Beat the armour and it falls in a heap, but **the smoke comes out and looks for
somewhere else to live.** It drifts to one of its friends and puts the pieces on them: helmet, chestplate. That one
hits harder and takes less until the pieces are knocked off.
- **How to answer it:** kill it last, and the smoke has nowhere to go. Or put the smoke out while it's drifting: one
  water spell, or any perfect block, before its friend's next turn.
- **What it asks:** which of them do you finish first?
- **Its opening:** a perfect block knocks one piece flying. It has to fetch it, and that's its turn.

| Move | What it does | Hits | The tell |
|---|---|---|---|
| **Long Arm** | It swings the broken sword from where it stands. The arm comes off at the shoulder and goes on swinging, all the way to one fighter, on a rope of smoke | 1 | The shoulder lifts away from the body |
| **March** | The greaves walk over by themselves, kick one fighter twice and stand on their foot. Then the rest of it arrives from above | 2, then 1 | The legs go without it |
| **Helm Toss** | It takes its head off, looks at it, and bowls it. It clangs from one to the next and comes back up the arm into place | row | The visor opens |
| **Last Order** | It kneels on the sword and the coal burns up bright. For one breath there's a man in the smoke. He gets up and makes one perfect, proper cut, the way he was taught | 1 heavy | The man's eyes. The armour fits him |

- **Life:** arrives as scrap on the ground that the smoke picks up, piece by piece, one of them the wrong way round.
  Idle: puts a hand up to a helmet that has drifted, and settles it. Aimed at: the visor drops. Hurt: a piece spins all
  the way round. Falls: piece by piece, the helmet last. With no friends left, the smoke goes up the hill.
- **Moment of character:** between blows it salutes, to somebody who isn't there.
- **Effects:** smoke as one thick body with a torn edge, iron ringing on stone, orange heat in the cracks.
- **With Ember Whelps, Hand-me-down:** a whelp in the helmet. It can't see.

### 7.3 The Coal Toad
*It eats whatever's on fire. On this hill, that's everything.*

**Look.** A toad as wide as the party, as low as their knees. Cracked black hide like a lava crust, warts that
glow and fade as it breathes, a great loose throat. Small gold eyes set very far apart. The skin of its **throat
is thin enough to see through,** and that's the bright thing: you can see what it's just eaten.

**Its rule: what's in its mouth is what comes out.** It spends a turn eating something off the stage, and it sits
there glowing in its throat until its next turn. **The player can see what it is, and so knows what's coming.**

| It eats | What it looks like | Next turn |
|---|---|---|
| A burning place on your side (it's gone: thank you) | A red glow | **Belch:** one long breath of fire at one fighter, 1 hit, Burn 2 |
| A rock | A hard dark lump | **Cannon:** one heavy shot, 1 hit |
| A cloud of ash | A grey blur | **Smokestack:** ash over the row, light hits, Blind |
| **A friend** (a whelp, a jackal) | The friend, upside down, kicking | **Express:** it spits them at you. They land attacking, 2 hits from two bodies |

- **How to answer it:** hit it hard in the throat while it's holding something and it swallows wrong: it goes off
  inside, and the toad's dazed. But a light hit only makes it hiccup and spit early.
- **What it asks:** you can see what's loaded. Do you spend your big hit now to stop it?
- **The Brazier Bearer feeds it.** Two coals at once is two breaths.

| Move with nothing in its mouth | What it does | Hits | The tell |
|---|---|---|---|
| **Tongue** | The tongue comes out across the whole stage, sticks to one fighter's weapon arm, and it hauls *itself* across on it and lands on them | 1, then 1 | Its eyes close before the tongue goes |
| **Belly Flop** | It jumps straight up off the screen. Its shadow goes looking for someone | 1 heavy | The shadow stops |

- **Life:** arrives under a heap of embers that blinks. Idle: burps a smoke ring and eats it. Aimed at: shuts one eye.
  Hurt: the throat wobbles. Falls: rolls over, and everything it ever ate glows through its belly and slowly goes out.
- **Moment of character:** if what it spits misses, it looks for it.
- **Effects:** light from inside, cast on the floor in front of it. One body of fire for Belch. A wet slap you can feel.

---

## 8. Which fights they join

New line-ups. The old ones stay. Never more than three bodies.

| Act | Early | Late |
|---|---|---|
| Mistpine | Eel-Netter and Fogfang · The Sawyers · Hush Owl and Fogfang | Eel-Netter and Mire Stalker · Hush Owl and two Fogfangs · The Sawyers and a Tusker · Two Hush Owls |
| Hollowdeep | A Keg Runner · The Swarm · Lamplighter and Lantern Moth | Keg Runner and two Mine Crawlers · Swarm and Lantern Moth · Lamplighter and Rockjaw · Lamplighter and Swarm |
| Ash Flats | A Strider · A Doorman | Strider and Ashwalker · Doorman and two Ash Jackals · Strider and two Ash Jackals · Doorman and Cinder Beetle |
| Storm Ridge | A Cairn · Cairn and Storm Kite | Cairn and Rod Bearer · Cairn and Thunder Ram |
| Ember Hills | A Stilt Walker · Coal Toad and Whelp · Hollow Mail and Whelp | Stilt Walker and Brazier Bearer · Coal Toad and Brazier Bearer · Hollow Mail and two Whelps · Stilt Walker and Coal Toad |

The first run's hand-set maps (STORY_STOPS and the three STOPS lists in js/area2.js) keep their fights until these are
approved. Then one new one goes into each act's hand-set map, alone, so its rule is met without company.

**The ash people still grow act by act** (plan 25): the Doorman is not one of them (he's from the burnt town), the
Strider is their lost animal, and the Stilt Walker is their third kind, in act 3 where there should be most.

---

## 9. Checked against what's already in the game

| New rule | Closest thing | Why it isn't the same |
|---|---|---|
| Tied together (Eel-Netter) | The Collector's Wrap: a rope round one fighter | Hers joins two of the party to each other. Nothing in the game does that |
| The stare (Hush Owl) | The Rockjaw's soft back | The Rockjaw turns its back after certain moves. The owl turns to whoever acted last, so the player aims its head |
| Both ends (Sawyers) | The Bell Wardens, the Brood Tamer and her drake | Those are two enemies. This is one enemy with two ends |
| He puts you out (Lamplighter) | The Stranger keeps embers | He takes good effects, not embers, and you can watch him wear them |
| Send it back (Keg Runner) | The parry counter | The keg itself goes back and forth. No other blow is a rally |
| You can't punch a cloud (Swarm) | Evasion | It isn't a miss. Small hits are worth more than big ones |
| It spooks (Strider) | The Tusker's Rampage | The player sets it off, and it tramples its own side |
| The third one gets in (Doorman) | Plates | Nothing breaks and the mage isn't needed. It's a count |
| One too many (Cairn) | The Ogre's nails, the Stag's crown | Those are only bad for you. This is bad for it too |
| Two legs, one, none (Stilt Walker) | The Thing on the Roof (hangs out of reach) | A sword always has something to hit, and there are three ways of fighting |
| The smoke moves house (Hollow Mail) | The Crawler's ore tail (a part you break) | It matters after it's dead, and decides who you kill first |
| What's in its mouth (Coal Toad) | Six-Shot's cylinder | One thing at a time, taken off the stage in front of you |

**Two planned elites to keep clear of** (plan 25, not built): the Scaled Lancer jumps, so the Hollow Mail doesn't; the
Thunder Knight counts between flash and thunder, so the Cairn doesn't.

**The five questions,** each answered in its section: hook = the rule; shapes = the moves; question = "what it asks";
life = the life line; company = the pairing.

---

## 10. What the engine needs

Small hooks, one per enemy. Each lives in that enemy's own file where it can.

| Enemy | Needs |
|---|---|
| Eel-Netter | A tie between two fighters: a status on both, half of an unguarded blow carried over, cut on a perfect block or a swap |
| Hush Owl | Who it's watching; Evasion by attacker; a sure crit for the rest |
| Sawyers | One unit drawn as two bodies; which end the last blow hit |
| Lamplighter | Taking a good effect off a fighter and holding it; giving it back |
| Keg Runner | **A rally:** a blow that only comes if the last one was blocked perfectly. The biggest piece here |
| Swarm | Damage by the size of each hit; a "packed" state |
| Strider | Fright steps; a row blow that hits both sides; "walks away" as a win |
| Doorman | A count of blows; nothing, nothing, full |
| Cairn | A stone count that sets Strength, stagger and how it's drawn |
| Stilt Walker | Two parts with their own health, then the body; move list by stage |
| Hollow Mail | Something that happens on death: the drifting smoke, a worn-armour effect |
| Coal Toad | What it's holding; eating a burning place |

The auto-battle AI learns each rule in the same build. js/foetells.js gets a line for every move.

## 11. Order to build

Each one: look approved, then body and life, then moves filmed one at a time, then balance. One verdict per stage.

1. **Looks for Mistpine's three.** Drawn 2026-12-13, waiting on a verdict: docs/look/foes/common46/mistpine-looks.png, from
   `tools/mistpine-concept.js` and `mistpine2-concept.js` (viewer: `tools/mistpine.html`).
2. **Mistpine:** Hush Owl, Eel-Netter, Sawyers. The act with the least in it, and the one the player meets soonest.
3. **Hollowdeep:** Keg Runner, Swarm, Lamplighter. Looks approved 2026-12-13, Lamplighter built and approved 2026-12-13 (js/foes/lamplighter*.js, names start with `wick`; `tools/film.html?fight=lamplighterAct`, `lampMothAct`), Swarm built and approved 2026-12-13 (js/foes/swarm*.js, names start with `flk`; `tools/film.html?fight=swarm`, `swarmMoth`, `swarmAct`), Keg Runner built and approved (js/foes/kegrunner*.js, names start with `kr`):
   docs/look/foes/common46/hollowdeep-looks.png, from `tools/hollowdeep-concept.js` (viewer: `tools/hollowdeep.html`).
4. **Ember Hills:** Coal Toad (built and approved 2026-12-13: js/foes/coaltoad*.js, names start with `toad`; `tools/film.html?fight=coaltoadAct`, `toadWhelpAct`, `toadBrazier`), Stilt Walker (built and approved 2026-12-13: js/foes/stiltwalker*.js, names start with `stw`, moves with `stilt`; `tools/film.html?fight=stiltAct&legs=2|1|0&wood=0..1`, `stiltBrazierAct`, `stiltToad`), Hollow Mail (built 2026-12-13, awaits a verdict: js/foes/hollowmail*.js, names start with `hml`, moves with `hmail`, sounds with `hmf`; `tools/film.html?fight=hollowmailAct`, `hmailWhelpAct`, `hmailWhelpsAct`). Looks approved 2026-12-13: docs/look/foes/common46/emberhills-looks.png, from `tools/emberhills-concept.js` (viewer: `tools/emberhills.html`).
5. **Ash Flats:** Doorman, Strider. Looks approved 2026-12-13. Strider built and approved 2026-12-13 (js/foes/strider*.js, names start with `strd`; `tools/film.html?fight=striderAct`, `strdDogsAct`, `strdWalkerAct`). Riding is one Ashwalker move, Come By (`awRide`), open only while it's calm. Doorman built and approved 2026-12-13 (js/foes/doorman*.js, names start with `dman`; `tools/film.html?fight=doormanAct`, `dmanDogsAct`). Looks: docs/look/foes/common46/ashflats-looks.png, from
   `tools/ashflats-concept.js` (viewer: `tools/ashflats.html`). The Doorman carries the frame as well as the door, so the door can swing.
6. **Storm Ridge:** the Cairn. Look A (the Stack) picked 2026-12-13 and built the same day (js/foes/cairn*.js, names start with `cnr`; `tools/film.html?fight=cairnAct`, `cnrKiteAct`, `cnrRodAct`, `cnrRamAct`). It stops at seven stones, not eight. Approved 2026-12-13. Looks: `docs/look/foes/common46/stormridge-looks.png`.
7. Every act's win rates measured again (area 1: plan 36's table; area 2: tools/area2bal.js). Done 2026-12-13: docs/changelog.md#all-acts-balance-2026-12-13. The plan is finished.

## 12. Calls made without asking

- Five of its own for every act but the first, which keeps its seven.
- The Eel-Netter's and the Lamplighter's old moves from plan 19 are mostly dropped, because the Collector and the
  Bell Wardens have since used pulling ropes and things on chains.
- The Strider can be let go without a fall.
- The Sawyers are sisters. The Keg Runner is the only other user of powder besides Six-Shot, and he has no gun.
- None of them has a theme of its own; they're common enemies and use their act's fight song.
