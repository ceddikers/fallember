# Plan 56: three more secret bosses (the Dealer, the Outrider, the Magistrate)

2026-12-15. The user: "design a plan for like 3 more secret bosses with all of their own unique abilities and movesets
and rewards. one more for each area".

Nothing here is built. Names are stand-ins; the user names everyone. (Plan 52 keeps numbers 54 and 55 for area 3's
enemies and run, so this is 56.)

**How to read this plan:**
- Section 1 is the calls I made without asking. Any of them can be turned round.
- Sections 2 to 4 are the three designs: look, life, rule, every move, how they're met, how hard, reward, score.
- Section 5 is what they need from the engine and the rest of the game.
- Section 6 is the build order, with a stop for the user's verdict wherever taste is involved.
- Section 7 is what I need from the user.

| | Area and act | Their rule in one line | What makes the fight |
|---|---|---|---|
| **The Dealer** | Area 1, act 1 (The Road) | Damage from both sides also piles up in a pot. One card at the end of the round decides who the pot hits | One press with everything riding on it |
| **The Outrider** | Area 2, act 1 (the steppe) | She fights from the saddle and gets faster every turn. Rider and horse are two targets | Slow her down, or let her reach a gallop and knock her off |
| **The Magistrate** | Area 3, act 2 (the torn edge) | Each round he makes a law that binds both sides. You may break it, and then he sentences you | Which law is worth breaking, and who pays |

---

## 1. Calls made without asking

| Question | My call | Why |
|---|---|---|
| Which acts? | **Area 1 act 1, area 2 act 1, area 3 act 2.** | Area 1 act 1 has no optional boss. Area 2 act 1 has only Six-Shot, while acts 2 and 3 share five. Area 3 act 2 has ruins hanging on chains, which is where a court belongs |
| How are they met? | An ordinary event stop by their own chance, then their own icon and a sure stop after the first fight, won or lost (js/secretbosses.js) | The user's rule for every secret boss |
| Does a loss end the run? | **No.** The party walks on with the damage | The user's Sable ruling |
| Walking away? | Free, and a joke. They call after you in their own voice | The user's rule for road bosses |
| How hard? | The Dealer is the gentlest optional boss in the game, because new players meet him first. The Outrider is as hard as Six-Shot. The Magistrate is the hardest after the secret boss of plan 51 | "Optional bosses hit hard", but the first one a player sees should teach that these fights exist |
| Story ties? | None. Three strangers, each with their own reason to be there | The story's big fights are set (plans 12 and 52) |
| All human? | Yes, like the rival and Sable. The Outrider's horse is the one new beast | The user's words for plan 44: "like rival, sable, etc." |

**Taken already, and avoided:** lightning and flying sword energy (the rival); time, void, the two blades, the shadow
echo and the dark stage (Sable); ink strokes and the seal (Ink Master); the cylinder, the coin and the reload
(Six-Shot); taking moves and nine weapons (the Collector); the sword that shuts on your actions (the Shrouded Man);
the lent halo (the Saint); countering anything short of perfect, doing your move back to you, and the eyes (plan 51);
wind and stances (the Storm Dancer); plates; rhythm volleys; Burn, Static and the wind; area 3's falling embers, the
pull and fallen embers; the rival's false move names and the Stranger's called swaps, lantern and questions.

**Three overlaps I steered round:**
- **Six-Shot flips a coin and his keepsake is a coin.** So the Dealer has no coin anywhere: cards, dice and chips only.
- **Area 3's foes fake their tells.** The Dealer never does. The card on the table is the card he throws. He is the
  one honest gambler on the mountain, and proud of it.
- **The Ink Master's ultimate is a herd of ink horses.** The Outrider's is one real horse, ridden straight at you.

---

## 2. The Dealer (area 1, act 1)

A card player with a folding table who sets up by the cliff road and plays anyone who walks past. He bets on
everything, and he pays what he owes.

### 2.1 Look (three options to draw, the user picks)
All three: dark body, one accent of table green, a deck that never leaves his hands. Same height as the party.
- **A · The Road Sharp:** long travelling coat, flat wide hat, sleeves pinned up to show he hides nothing, the table
  folded on his back like a pack.
- **B · The House:** waistcoat and arm garters, neat hair, an eyeshade. He looks like he works somewhere much nicer
  and got lost.
- **C · The Old Hand:** grey, a blanket over his shoulders, fingerless gloves, a pipe. He shuffles slower than the
  others and never drops a card.

### 2.2 His life
- **Arrives:** he flips the table open with one hand, snaps the legs down, and sets the deck on it. Then he steps
  round in front of it.
- **Idle (a long loop):** one-handed cuts, a riffle, a card walked over his knuckles. He looks at his own cards more
  than at the party. Sometimes he lifts the corner of the Showdown card and nods to himself.
- **When aimed at:** he fans the deck in front of his face and looks over the top of it.
- **Hurt:** cards spill out of his hand. He catches all of them but one, and watches that one fall.
- **Falls:** he sits down at his table, lays his hand face up (it's a bad one), and pushes his chips across.
- **One moment of character:** he squares the deck against the table before every Showdown, however hurt he is.

### 2.3 His rule: the pot
- **The pot** is a stack of chips on his table, in the middle of the stage. A third of all damage dealt in a round,
  by either side, is also added to it. The stack grows where you can see it, and its icon shows the number.
- **The Showdown.** After everyone has acted, he throws one card at the fighter who put the most in.
  - **Guard it CLEAN:** the whole pot hits him, and fills his stagger bar.
  - **Guard it in time, but not clean:** a tie. The pot stays for next round.
  - **Miss:** the whole pot hits that fighter (never more than 70% of their full health at once).
- **The card lies face up on the table all round.** Its suit is how it will fly. Four suits, four throws:

| Suit | How it flies |
|---|---|
| **Blade** | Flat and fast, straight at the chest |
| **Cup** | A high slow lob that drops on the head |
| **Leaf** | Curves out wide and comes in from the side |
| **Stone** | Skips off the floor once, then hits: two beats |

- **Fold.** A fighter who Braces takes their chips out of the pot and can't be the Showdown's target. If everyone
  folds, he takes a small cut of the pot as health and the rest stays.
- **From half health: two cards.** Two suits lie on the table. He throws both, one after the other, half the pot on each.
- **From a quarter: face down.** The cards lie face down. He turns each one over as he picks it up to throw, at
  least half a second before it leaves his hand.
- **The question he asks:** how big do you let the pot get when one press decides it? Big skills make a big pot.
  And who should be holding the most chips when the round ends: the fighter you trust to guard.
- **Fits a small party.** Act 1 is the hero and the mage. He only turns up once the mage has joined.

### 2.4 His moves
His element is paper and bone: cards that cut the air with a thin white edge and a flutter, dice that crack on
stone, chips that ring. No magic glow at all until the ultimate.

| When | Move | What it does | Hits |
|---|---|---|---|
| Any | **Deal** | He thumbs three cards off the top in one motion. They fan out and come in at three heights, low, middle, high | 3 |
| Any | **Cut the Deck** | He springs the deck from hand to hand in a long ribbon, steps in, and whips the ribbon across one fighter and back. The cards slap back into his palm | 2 |
| Any | **Bones** | He rolls two big bone dice along the floor. They tumble and bounce through one fighter, one after the other. Where they stop, the pips showing are added to the pot from his own pocket | 2 |
| Any | **Palm** | He walks up with a hand out to shake. The other hand comes up with a card from his sleeve: one close cut. It takes 2 Focus and puts it in the pot as chips | 1 |
| Any | **Ante** | No attack. He pushes a stack of his own chips in (the pot grows) and his next move hits harder. A plain opening for the party | 0 |
| End of round | **The Showdown** | See the rule. He squares the deck, picks up the card, and throws it | 1 or 2 |
| Once, at half | **Full House** (ultimate) | Below | 1 per fighter, twice, + 1 |

**Full House.** He throws the whole deck straight up. The cards come down on their edges and stand, row on row,
until a house of cards the size of a hall stands round the stage, with one lamp hanging over the table. (The stage
stays this way until the fight ends.) He taps one wall. The house comes down inward: one sheet of cards slides onto
each fielded fighter (one press each, at least 0.5 s apart, the sheet leaning toward its fighter first), then a
second round from the other side, and the roof last, on whoever holds the most chips. Everything that lands goes into
the pot in full, so the Showdown after it is the biggest of the fight.

**His AI:** never the same move twice in a row. Ante when the pot is small. Palm on whoever has the most Focus.
Bones when the pot is already big.

### 2.5 How he's met: THE TABLE (area 1, act 1, The Road)
A road event with a scene. A folding table at the edge of the cliff road with a lantern on it. He's playing
against an empty chair and losing. The mage wants to know the rules. The hero says they don't have time, and sits
down anyway.
- **Play him for real:** the fight.
- **Play one hand for coin:** no fight. A real, small bet: the player picks one of three face-down cards. Win or lose
  some coin.
- **Walk on:** free. He calls after them that the chair is still warm.

### 2.6 How hard
- Built for **act 1's usual level plus two** (the number is in js/levels.js).
- Targets: 40% timing wins about a quarter, **60% wins about half**, 80% wins nearly always.
- The pot is the damage. His other moves alone should never beat a party that guards the Showdowns.

### 2.7 Reward
- **His boons, a pick of three only he gives:**
  - **House Edge:** a CLEAN guard gives that fighter 2 Focus.
  - **Double Down:** after a skill with every press CLEAN, the same fighter's next skill deals 50% more.
  - **Last Card:** once a fight, a fighter who would fall stays up on 1 HP if their last guard was CLEAN.
- **The Ace:** a legendary sword for the hero, thin and square-tipped like a card held on edge. His first hit in
  every fight is a critical hit.
- **A keepsake: the Deck.** Once a run, at any pick of three (boons, gear, a level-up skill), deal again for three new ones.
- Beaten again: a Heartstone in place of the sword.

### 2.8 Keeping score
His table remembers. Each run he won leaves a stack of chips on his side; each run the party won leaves a notch cut
in the table's edge. After three notches he opens every fight with an Ante.

### 2.9 Voice (the user picks)
- **1 (my pick): calm and fair, pleased by good play.** "Nicely done. That one's yours."
- **2: a fast talker who narrates every hand.** "Blade on the table, lady and gentleman, Blade on the table."

---

## 3. The Outrider (area 2, act 1)

A rider who has never lost a race on the steppe and has stopped finding anyone to race. She fights from the saddle.
She is the only mounted fighter in the game.

### 3.1 Look (three options to draw, the user picks)
All three: ash-grey and black, one accent of sky blue (a pennant, a sash, the horse's blanket). The horse is drawn
with the same care as she is, and it's part of the choice.
- **A · The Lancer:** long coat split for riding, hair in one long braid, a lance twice her height with a blue
  pennant. A heavy dark horse with feathered feet.
- **B · The Courier:** light leathers, goggles pushed up, a scarf, a short spear and a coiled rope. A lean pale horse
  built for speed, with a blue saddle blanket.
- **C · The Horse-Lord:** fur collar, lamellar plates, a tall crest on the helm. A broad shaggy steppe horse in a
  plated blanket, head low like a bull's.

### 3.2 Her life
- **Arrives:** she is a line of dust on the horizon behind the stage. It gets closer. She comes in from the side at
  a canter, circles the party once, and pulls up.
- **Idle (a long loop):** the horse shifts its weight, stamps, shakes its mane, pulls at the bit. She leans forward
  and says something in its ear. She rests the lance across her knees. Tail and pennant trail the wind.
- **When aimed at:** the horse turns side-on and she looks down the lance at whoever is aiming.
- **Hurt:** a hit on her rocks her in the saddle and the horse steps to keep under her. A hit on the horse makes it
  toss its head and dance sideways, and she steadies it with a hand on its neck.
- **Falls:** she slides off, slowly, and leans on the horse's shoulder. It stands still for her. She doesn't lie down.
- **One moment of character:** after every pass she pats the horse's neck twice.

### 3.3 Her rule: the gait
- **Three gaits: Walk, Canter, Gallop.** It goes up one on each of her turns. The horse shows it (how it moves, how
  much dust), and an icon with a hover says it. Her moves get more hits and hit harder with each gait.
- **Two targets on one body: her and the horse.**
  - **She** has the health bar. Hurting her is the only way to win. At a Gallop, close blows on her do half; arrows
    and spells do full.
  - **The horse** has no health. It has **Wind**, a bar of its own. Hitting the horse drains Wind. At empty the gait
    drops to Walk and she has to rest it for a turn: she takes more damage and her stagger bar fills twice as fast.
- **Knock her off.** Guard a lance pass CLEAN while she is at a Gallop and the lance catches: she's thrown from the
  saddle. At lower gaits a CLEAN guard only costs Wind.
- **On foot** she fights with a curved sabre, takes 50% more, and the horse runs loose as a second enemy with its own
  turns (kicks and a trample). On her second turn on foot she whistles, the horse runs past, and she swings up onto
  it at a run. Hit the loose horse hard enough and it shies: one more turn on foot.
- **The question she asks:** keep the horse tired and the fight slow and safe? Or let her reach a Gallop, where she
  hits hardest, for the chance to knock her off with one clean press? And every turn: her, or the horse?

### 3.4 Her moves
Her element is dust and speed: one rolling body of dust behind the hooves, a white streak down the lance, clods of
earth thrown up on every turn, the pennant cracking. Passes use the whole width of the stage and reach toward the
screen's edge.

| When | Move | What it does | Hits |
|---|---|---|---|
| Mounted | **Pass** | She rides a wide arc out to the edge of the stage, lowers the lance, and comes through one fighter. At a Canter the horse kicks back as it goes by. At a Gallop she wheels and comes through again | 1 / 2 / 3 |
| Mounted | **Rear** | She rides up to one fighter and the horse goes up on its back legs over them. Both front hooves come down, one after the other | 2 heavy |
| Mounted | **Ring** | She rides a circle round the whole party. The dust rises into a wall. From inside it she strikes each fielded fighter once with the butt of the lance, in random order, at least 0.5 s apart. Her outline and the pennant show through the dust | 1 per fighter |
| Mounted | **Heels** | The horse turns its back on one fighter and kicks with both hind legs. The fighter is knocked to the back and their next turn comes later | 1 |
| Mounted, from half | **Rope** | She swings a rope overhead and throws the loop over one fighter. She rides the length of the stage and back with them dragged behind. Three presses on the way. A CLEAN one means the fighter digs their heels in: the rope goes tight, the horse is pulled up short, and it loses half its Wind | 3 |
| On foot | **Drawn Cut** | She runs at one fighter with the sabre still in its sheath, draws through them, and turns the blade back on the way past | 2 |
| On foot | **Vault** | She pulls the lance out of the ground and vaults on it: both heels, a flip back to it, and the point of it | 2 |
| On foot | **Whistle** | Two fingers in her mouth. The horse comes from wherever it is, and she mounts at a run. The gait starts again at Canter | 0 |
| The horse, loose | **Kick, Trample** | A back kick at whoever is nearest; a run through the row, nearest first | 1; 1 per fighter |
| Once, at half | **The Long Ride** (ultimate) | Below | 1 + 1 per fighter + 1 |

**The Long Ride.** She turns the horse and rides away, straight toward the horizon, until she is a dot with a line
of dust behind it. The camera stays on the party. The dot turns. She comes back the whole way at full gallop, getting
bigger, the dust behind her as wide as the stage. First pass: the lance through one fighter. She doesn't stop.
Second pass: the horse jumps the whole party and comes down on them three times on the way over (any order, often
twice on one). Third pass: she drops the reins, stands in the stirrups with the lance in both hands, and comes down the
middle at one fighter. Guard that last one CLEAN and she is thrown, whatever the gait. After it she starts each
ride at a Canter, and the Rope joins her kit.

**Her AI:** never the same move twice in a row. Pass whenever she reaches a Gallop. Ring when three fighters are up.
Heels on whoever acts next. Rope on whoever hit the horse last.

### 3.5 How she's met: DUST ON THE FLATS (area 2, act 1)
A road event with a scene. A rider keeps pace with the party along the next rise, all morning. When they stop, she
stops. Simon waves. She rides down and asks which of them is the fast one. Nobody answers, then all five do.
- **Stand in the road:** the fight.
- **Race her to the marker stone:** no fight. The party loses, badly, and arrives out of breath (each fighter loses a
  tenth of their health). She leaves them a waterskin (an item) for being good sports.
- **Step aside:** free. She says the horse is disappointed, and the horse looks it.

### 3.6 How hard
- Built for **level 11** (area 2 act 1's usual 9, plus two).
- Targets: 60% timing rarely wins, **80% wins about half**.
- A party that never touches the horse should be worn down by Gallop passes before she's at half.

### 3.7 Reward
- **Her boons, a pick of three only she gives:**
  - **Spur:** each turn a fighter takes without being hit makes them a little faster, three steps. Being hit clears it.
  - **Second Wind:** the first time each fight a fighter drops under 30% health, they get their next turn at once.
  - **Running Start:** a fighter who has just swapped in deals 50% more with their first move.
- **The Long Sabre:** a legendary weapon for Simon, long and curved, with a blue cord on the hilt. His first cut
  after any glide deals 40% more.
- **A keepsake: the Whistle.** Once a fight, any fighter can spend their turn to whistle. Her horse gallops across
  the stage, hits every enemy once and pushes their turns back.
- Beaten again: a Heartstone in place of the sabre.

### 3.8 Keeping score
The marker stone by the road has lines scratched on it, one side hers, one side the party's. If the party has ever
knocked her off, the horse wears a second blue ribbon in its mane, and she says it was the horse's idea.

### 3.9 Voice (the user picks)
- **1 (my pick): easy and teasing, talks to the horse as much as to you.** "Did you see that? No, me neither."
- **2: proud, formal, few words.** "You stood. Good."

---

## 4. The Magistrate (area 3, act 2)

The last officer of a court that was torn off the mountain with the ground it stood on. The courtroom hangs on
chains over nothing, and he still sits there. He obeys every law he makes.

### 4.1 Look (three options to draw, the user picks)
All three: dark robes, one accent of old gold, a maul with a square stone head on a handle as long as he is tall
(a judge's gavel made for two hands), and stone tablets that hang behind him on chains.
- **A · The High Bench:** very tall and thin, layered robes to the floor, a stiff high collar, a small flat cap. The
  tablets float behind him like a chair back.
- **B · The Bailiff:** broad, robes over old armour, a ring of keys at his belt, the tablets carried on his back like
  a pack frame. He looks like he also throws people out.
- **C · The Hooded Bench:** a deep hood with only a long white beard showing, sleeves that hide his hands, the maul's
  head hung on a chain so it swings.

### 4.2 His life
- **Arrives:** he's already seated, on a bench made of his own tablets, reading. He closes the book, stands, and the
  tablets lift off the floor behind him. The maul comes up last.
- **Idle (a long loop):** he turns a page of a small book in one hand. He taps the maul's handle on the floor, once,
  slowly. He looks up at the law hanging over the stage, as if checking it's still there. Robes and chains sway late.
- **When aimed at:** he raises one finger at the fighter, the way you'd ask someone to wait.
- **Hurt:** he takes it, straightens his collar, and writes something down.
- **Falls:** he lowers himself onto the bench, sets the maul across his knees and shuts the book. The tablets settle
  to the floor one by one.
- **One moment of character:** when a law stops him doing what he wanted, he sighs and does the other thing.

### 4.3 His rule: the laws
- **A law each round.** At the top of the round he strikes the floor, and a law is cut into a tablet that hangs
  over the stage. It shows as an icon with a hover, and it lasts the round.
- **Every law binds him too,** and he never breaks one.
- **You may break one.** The action works. Then comes **the Sentence**, at once, on whoever broke it: one heavy blow
  from the maul.
  - **Guard it CLEAN:** the tablet cracks. That law is struck from his book for the rest of the fight.
  - **Miss it:** heavy damage, and that fighter is **Held** (they lose their next turn).
- **The laws** (eight in his book):

| Law | For the party | For him |
|---|---|---|
| **No Mending** | No heals, no healing items | He can't use Recess |
| **Plain Arms** | No skills that cost Focus | Plain swings of the maul only |
| **Stay Where You Stand** | No swaps | He can't leave his spot: tablet moves only |
| **Wait Your Turn** | No turn pushes, no extra turns, no Haste | The same |
| **One Voice** | Only one fighter may attack this round | He attacks only once this round |
| **Not Twice** | Nobody uses the move they used last turn | The same |
| **An Eye for an Eye** | Whoever deals damage takes a tenth of it back | The same |
| **Let the Small Speak** | The fighter with the least health acts first | He acts last |

- **From half health: two laws a round.** From a quarter, laws last two rounds, so they overlap.
- **Objection.** When his stagger bar fills, he isn't dazed like other foes. He sits down, and **the party writes the
  next law**: a pick of three that bind only him for two rounds. ("The Bench hits for half." "The Bench must rest
  this round." "The Bench takes double.") It's the one menu in the game the player gets in the middle of an enemy's
  turn.
- **The question he asks:** every round, a new one. Can you win this round inside the law? If you can't, which
  fighter breaks it, and can they guard the Sentence? And which laws are worth cracking for good: break No Mending
  early and you can heal for the rest of the fight.

### 4.4 His moves
His element is stone and chain: grey dust and chips off every blow, a ring of cracked floor under the maul, chains
that clink and pull straight, cut letters that glow old gold for a moment. Heavy and slow, with long tells and hard
landings.

| When | Move | What it does | Hits |
|---|---|---|---|
| Any | **Order** | He lifts the maul over his head in both hands, holds it, and brings it down on one fighter. The floor cracks outward | 1 heavy |
| Any | **Cross-Examine** | He walks to one fighter and swings three times without hurry: low, high, then the butt of the handle. The gaps between them aren't even | 3 |
| Any | **Read the Charges** | He stays put. The tablets swing out on their chains like pendulums, one through each fielded fighter, in random order, at least 0.5 s apart. Each tablet leans toward its fighter before it swings | 1 per fighter |
| Any | **The Dock** | A chain runs out of his sleeve, wraps one fighter and pulls them to the front. His next blow goes to them and hits 50% harder. Swapping them out frees them (unless Stay Where You Stand is the law) | 1 |
| Any | **Recess** | He sits on the bench and reads. He heals a little and his stagger bar empties, unless the party lands three hits on him before his next turn. Then the book is knocked out of his hand and he takes double until he picks it up | 0 |
| When a law is broken | **The Sentence** | See the rule. He points at the fighter, says the law's name, and the maul comes down | 1 heavy |
| Once, at half | **Final Ruling** (ultimate) | Below | 1 per fighter + 1 |

**Final Ruling.** He strikes the floor three times. The ruins hanging round the stage are pulled in on their chains:
pillars drop into place, a gallery closes the back, and a high bench rises under him until he stands over the party.
(The courtroom stays until the fight ends.) He reads three laws at once; all three hang over the stage for this
round. Then the maul comes down from the bench once on each fielded fighter, in random order, its shadow falling on
each one first. The last blow is on whoever broke the most laws this fight (anyone, if nobody has). After it, two
laws a round.

**His AI:** he picks the law that hurts the party's last round most (they healed: No Mending; they swapped: Stay
Where You Stand), never the same law twice running, and never one that's been struck. He uses Recess only when No
Mending isn't up. He uses The Dock on whoever broke a law last.

### 4.5 How he's met: COURT IS IN SESSION (area 3, act 2)
A road event with a scene. A round stone room with no roof and half a floor, hanging on four chains. He's seated at
the far end. He tells the party they are late, and reads their names off a list. All five are on it. Tess asks what
they're charged with. He says that's what he is here to find out.
- **Stand trial:** the fight.
- **Pay the fine:** no fight. It costs coin. He writes a receipt and hands it over (a keepsake that does nothing,
  with the amount on it).
- **Leave the room:** free. He notes it in the book, out loud, with the time.

### 4.6 How hard
- Built for **level 19** (area 3 act 2's usual 17, plus two).
- Targets: 60% timing almost never wins, **80% wins about four times in ten**. Harder than Sable and the Collector,
  easier than the secret boss.
- A party that obeys every law should run out of health before he does. A party that breaks every law and misses
  the Sentences should lose faster. The win is in choosing.

### 4.7 Reward
- **His boons, a pick of three only he gives:**
  - **Good Standing:** a fighter who hasn't missed a guard this fight deals 20% more.
  - **Letter of the Law:** three different moves in three turns, and the third deals 60% more.
  - **Overruled:** the first bad status laid on the party each fight goes back onto whoever laid it.
- **A legendary weapon for Celestia.** Its shape is the user's pick from a sheet. Her heals work through anything
  that blocks healing, and each one also clears a bad status.
- **A keepsake: the Blank Tablet.** At the start of every boss fight, the party may pick one of three laws to hang
  over that fight. It binds both sides. This is his own rule, handed to the player.
- Beaten again: a Heartstone in place of the weapon.

### 4.8 Keeping score
The book. The next time he's met he reads the last verdict back: who broke which law, and whether the Sentence
landed. Laws the party cracked last time are the first ones he reaches for.

### 4.9 Voice (the user picks)
- **1 (my pick): dry, exact, never raises his voice, and a little bit funny without meaning to be.** "Noted. Again, noted."
- **2: tired and kind. He'd like to go home and can't.** "Let's get through this, shall we."

---

## 5. What they need

### 5.1 Engine and shared code (each done once, in shared files)
| Need | For | Where |
|---|---|---|
| A running total fed by a share of all damage, shown on the stage and as an icon | Dealer | engine.js, view.js |
| A move at the end of every round, outside the turn order, shown on the turn strip | Dealer | engine.js; tools/turncheck.js must read it |
| A guard with three results that matter (clean, in time, missed) | Dealer | engine.js already knows the three; the pot reads them |
| Brace that also opts a fighter out of something | Dealer | engine.js |
| One enemy with two targets, and a second bar that isn't health | Outrider | engine.js, the aim cursor in view.js |
| An enemy that splits into two units and joins up again | Outrider | engine.js; the Nest boss and the Two as One are the nearest things to read first |
| A foe that rides off toward the horizon and back while staying on screen | Outrider | view.js (a back plane the body can travel on, drawn smaller, never a cut) |
| Rules for a round that switch off commands for both sides, with the greyed command saying why | Magistrate | engine.js, the fight menu, auto.js |
| An instant enemy blow in answer to a player action, outside its turn | Magistrate | engine.js (the secret boss's counter is the nearest thing) |
| A pick of three in the middle of a fight | Magistrate | the fight menu, in the game's own slab style |
| A stage that changes for the rest of a fight | Dealer, Magistrate | Sable's switch, with a new painting each |
| A keepsake that adds a command (the Whistle) or a choice before boss fights (the Blank Tablet) | rewards | engine.js, run.js |
| A road fight that can be lost without ending the run | all | already there (js/roadevents.js) |

### 5.2 For each boss
The same list as plan 44 §5.2: three files in `js/foes/`, a body of their own, entrance, idle, aimed-at, hurt, fall
and victory, effects at Sable's level with a new effect for each big moment, their own sounds, a foe tell line for
every move, glossary entries and hover text, a lesson note the first time the rule shows up, a Destination foe card,
talk portraits from the user's pictures, the event scene in their voice, a two-part theme in the house style with
First Light inside, the auto-battle AI and the human-like bot taught the rule, rewards, every check in
`docs/enemy-checklist.md`, films of every move.

Each one also gets an entry in `js/secretbosses.js` with its own map icon:

| id | acts | colour | Icon |
|---|---|---|---|
| `dealer` | 1 | table green | A fan of three cards, one turned face up |
| `outrider` | 4 | sky blue | A horseshoe with a blue ribbon through it |
| `magistrate` | 8 | old gold | The maul's stone head over a cracked tablet |

### 5.3 What the auto-battle must learn
- **Dealer:** give the most chips to its best guarder; Brace out a fighter who can't guard the suit on the table;
  hold big skills when the pot is already large.
- **Outrider:** hit the horse when the gait is Canter or more and its own guard rate is low; hit her when she rests
  or is on foot; save ultimates for those turns.
- **Magistrate:** read the round's laws before picking; break a law only with a fighter above half health; use
  Objection to pick "takes double" when an ultimate is ready.

---

## 6. Build order

One boss at a time, each playable before the next starts. Stops for the user are marked **(verdict)**.

**Step 0. Looks for all three at once.** One sheet per boss with its three looks, stance and one action pose each
(the Outrider's with the horse). Art prompts for talk portraits once looks are picked. **(verdict: one look and one
voice each, and any change to section 1)**

**The Dealer** (first: area 1 is the most finished, and his rule needs the least new engine work)
1. Body, table, idle, aimed-at, hurt, entrance, fall. Films. **(verdict)** *Approved 2026-12-20.*
2. The pot and the Showdown with the four suits, and his plain moves. Films. **(verdict)** *Built 2026-12-20 (dealer-moves.js, dealer-fx.js, tools/dealercheck.js), accepted 2026-12-21.*
3. Two cards, face down, and Full House at half speed. **(verdict)** *Built 2026-12-21 (dealer2-moves.js, dealer2-fx.js), accepted 2026-12-21.*
4. THE TABLE scene, the one-hand bet, the walk-away line, keeping score. *Built 2026-12-21 (js/table.js, js/scene-table.js); he is in the game. Verdict pending.*
5. Rewards: three boons, the Ace (shape shown first), the Deck. **(verdict on the sword's shape)** *Built 2026-12-21 (js/dealer-gifts.js). The Ace's shape picked: "B", the Spade. Last Card reads the guard before the blow, and the Deck works on boons only (changelog, dealer-gifts). Verdict pending.*
6. His theme, the AI, the lesson note, balance to the targets, the checklist. *Built 2026-12-21: two songs (js/songs/boss-dealer.js), the AI reads the pot, Sophie's lesson "THE POT", health 7000 and half of all damage into the pot. At level 5 the bot wins 29% / 83% / 99% at 40/60/80% skill: the middle is above the 50% target (changelog, dealer-step6). Verdict pending.*

**The Outrider**
7. Horse and rider: bodies, the three gaits as real walk, canter and gallop cycles, idle, hurt for each, entrance,
   fall, mount and dismount. This is the biggest drawing job in the plan. Films. **(verdict)**
   **Built 2026-12-19** (`js/foes/outrider.js`), approved 2026-12-20. The dismount is in her fall; the mount is `OU_MOUNT`, used in step 9.
8. Two targets, Wind, the gait, and the mounted moves. Films. **(verdict)**
   **Built 2026-12-20** (`js/foes/outrider-moves.js`, `js/foes/outrider-fx.js`), approved 2026-12-20.
9. Knocked off: the sabre moves, the loose horse, the Whistle. Films. **(verdict)**
   **Built 2026-12-20** (`js/foes/outrider-onfoot-moves.js`, `js/foes/outrider-onfoot-fx.js`), approved 2026-12-20.
10. The Rope and The Long Ride at half speed. **(verdict)**
   **Built 2026-12-20** (`js/foes/outrider-ride-moves.js`, `-fx.js`, `-fx2.js`) with a new move on foot, the Vault. Approved 2026-12-20.
11. DUST ON THE FLATS, the race, the marker stone.
   **Built 2026-12-20** (`js/flats.js`, `js/scene-flats.js`), and she is in the game. Approved 2026-12-20 ("Start her rewards").
12. Rewards: three boons, the Long Sabre (shape shown first), the Whistle. **(verdict)**
   **Built 2026-12-20** (`js/outrider-gifts.js`). Second Wind is called Back in the Saddle, because a boon already has that name. The sabre's
   shape picked 2026-12-20: "Slim, no guard" (A). The boons and the Whistle: verdict pending.
13. Her theme, the AI, the lesson note, balance, the checklist.
   **Built 2026-12-20.** Changed while balancing: the horse slows one step at half Wind, and out of Wind she loses a whole turn and takes 60%
   more (was 30%). Verdict pending.

**The Magistrate** (last. Area 3's act 2 field is built, 2026-12-20: `tornedge`, so he can start)
14. Body, tablets, maul, idle, aimed-at, hurt, entrance, fall. Films. **(verdict)** *Built and approved 2026-12-20 (js/foes/magistrate.js; "Start his laws"); films in docs/look/foes/secret56/magistrate/.*
15. The laws, the Sentence, and the greyed commands in the menu. His plain moves. Films. **(verdict)** *Built 2026-12-20 (magistrate-moves.js, magistrate-fx.js, tools/lawcheck.js), then made harder the same day (uneven timings, MJ_BEATS), verdict pending.*
16. Objection's pick of three, two laws a round, Final Ruling at half speed. **(verdict)** Built 2026-12-20, verdict pending (docs/changelog.md, magistrate-ruling).
    Two laws come after the ruling, and under a quarter of his health one old law stays up beside them.
    js/foes/magistrate2-moves.js and magistrate2-fx.js; check with `node tools/lawcheck.js`.
17. COURT IS IN SESSION, the fine and its receipt, the book. Built 2026-12-20, verdict pending (docs/changelog.md, magistrate-court).
    The fight is held in his room (hangcourt). Winning gives 2 Heartstones until step 18.
18. Rewards: three boons, Celestia's weapon (a sheet of shapes first), the Blank Tablet. **(verdict)** Built 2026-12-20
    (docs/changelog.md, magistrate-gifts): the user picked the scales, now the Fair Scales.
19. His theme, the AI, the lesson note, balance, the checklist. Built 2026-12-20, verdict pending (docs/changelog.md, magistrate-done).

**Last.** 20. All three in `js/secretbosses.js` with their icons, a whole autopilot run of each area with them in
it, and the human-like bot through each fight. *Done 2026-12-21 (changelog, secret56-runs): all three come up and play out in whole runs, with no errors. The Dealer was missing from roadPick's list and is in it now. The human-like bot finds the Dealer easy (average 30 of 30); that is open.*

---

## 7. What I need from the user
1. **A yes or no on the three ideas.** If one doesn't land, I have others (a puppeteer whose puppet does the
   fighting; a fortune teller whose cards come true unless you stop them).
2. **Looks and voices,** once the sheets are drawn (step 0).
3. **Guessed without asking, easy to turn round:**
   - The acts each one lives in (section 1).
   - The Dealer as the gentlest optional boss, since he's the first one a new player can meet.
   - Who gets each weapon: the hero, Simon, Celestia. (The mage and Tess already have one from the Ink Master and
     Six-Shot.)
   - The three keepsakes change how runs play: the Deck deals a pick again, the Whistle calls the horse, the Blank
     Tablet puts a law on boss fights. They're stronger than the older keepsakes on purpose.
   - Whether the Outrider's mount is a horse at all. A ram or a great hound would work with the same rule.
