# Plan 51: the secret boss

2026-12-13. The user: "can we design an outright just insane fight? ... someone cool, mysterious, with various forms. a full heal, just
ridiculous combos, a true 'secret boss' that the player would never be required to beat but beating them gives an amazing reward."

**What the user picked:**
- **Who:** a total stranger. The game never explains them.
- **Forms:** they stop holding back, one limit at a time.
- **Finding them:** several ways. "there'll be many secret bosses so dont restrict that list so much".
- **Reward:** "a weapon for whoever last hits it! but they wont know that until they grind it, and maybe some costumes". Joining the party
  is for later, if ever: "lets design it first".

Everything else here is my design. The three looks are drawn (step 0); nothing is built.
**"Nobody" is a stand-in name.** (Area 1's boss is already called the Stranger.) The health bar only ever says **???**. "They" until a
look is picked.

---

## 1. The idea in five lines

1. They fight with their **hands in their pockets**. You win. The victory music starts.
2. They sit up, put one finger on their empty health bar, and **push it back to full.**
3. Each time you beat them they stop holding back a little more: one hand, both hands, then everything.
4. They only get back up **if you made it interesting.** Bore them and they leave. So the first time you meet them you may think you won.
5. The last form takes place on a piece of road they kicked into the sky, and it is **falling the whole time you fight.**

## 2. Who they are

- **Bored, and then not.** They aren't evil and don't want anything. Nobody has been worth a fight in a very long time. Over the four forms
  they go from half asleep to laughing. That change is the story.
- **They whistle.** It's First Light, the game's main song. They shouldn't know it, and nobody asks them about it.
- **Small clues, never an answer:** their footprints only go one way and stop in the middle of the road. The archer says nobody lives up
  there. The master, asked about them in town, asks if they were whistling. Then he changes the subject.
- **Even their effects hold back.** Form 1 has no magic at all, only dust, wind and cracked ground. Then a thin shine shows along one hand, like
  oil on water: green, pink and blue sliding over black. By form 4 it's all over them. No one else in the game has that colour.

### Looks (three to draw, the user picks)

| | Look | What comes off with each form |
|---|---|---|
| **A, the Traveller** (my pick) | Long coat, high collar, messy hair over one eye, heavy boots, something long wrapped in cloth on their back. Hands deep in the pockets | One hand out. Then the cloth off the thing. Then half of them goes black, and the coat opens up (it stays on) |
| **B, the Mask** | Slim and dark, a smooth white mask with no holes for eyes | The mask cracks. Then half of it falls. Then you see the face |
| **C, the Gloves** | A sharp suit, long hair tied back, neat white gloves | One glove. Both gloves. Then the jacket and the hair tie |

All three: near-black, slim, few hard lights, the same height as the party. They should look like the least dangerous boss in the game.

### Voice (the user picks)

- **A (my pick): bored, very few words, and they warm up.** "Hm." "Again." "Oh, that was good." They get chattier the more fun they have.
- **B: talks like they already know you.** "You got taller." Nobody has ever met them.
- **C: never says a word.** Only whistles, until one line at the very end.

## 3. What stays the same in every form

### Their combos, and how you break one
This is what the fight is about. Each combo is made of **links**: two to five quick hits, then one big kick or blow that sends you into the next link.

- **They never look at you, except on the last hit of a link.** Then their eyes come up and meet yours. That's the only tell, and it never lies.
- Block that hit CLEAN and **the combo stops there.** They're knocked back and the fighter who blocked gets a free hit in.
- Miss it and the next link starts, usually with you in the air.
- Nobody dies to one missed press. A whole combo with no blocks at all knocks out a healthy fighter.
- Their hit counter runs in the corner, like a fighting game. The longest one you've ever taken is kept on their card.
- Quickest hits: 0.42 s apart in forms 1 to 3, 0.36 s in form 4. The look always comes at least 0.5 s before its hit.

The engine already knows how to end a string early (it does it when the player misses), so this is a small change.

### Mine: anything less than perfect is his
The user, 2026-12-13: "i truly want his kit to be insane / like if you dont perfect your timing he counters?" This is now the main rule of the fight.

- Only a **perfect** press touches him. A miss he leans away from. One that was nearly right he **stops on the sole of his boot**.
- Either way your move ends there, and **he does the rest of it to you**: one kick for every hit you had left (the one he caught counts), in your own
  move's rhythm, stretched if it was too quick to block (never under 0.42 s apart, six at most). The last one is an axe kick.
- **Block every kick perfectly and you get it back.** The hits he took land on him after all.
- So a slip on the first press of a long move costs the most, and a slip on the last press costs one kick.
- One counter a move. It doesn't use up his own turn. Ultimates and pair moves play to the end, then he answers the hits he caught.
- While he's dazed a nearly right press lands as usual. Heals and songs are never countered.
- How big "perfect" is follows the player's timing setting, so Generous helps here too.

It grows with him:

| Form | What his counter becomes |
|---|---|
| 1 | Kicks, hands in his pockets |
| 2 | **He does your move, for real:** your fire, your ice, your arrow, with one hand (the user: "the guy legitimately using the ability", "from form 2 and 3 but just kicks and stuff in form 1") |
| 3 | The same with the black metal in your weapon's shape: your own move, the size of a house |
| 4 | **It doesn't stop.** Block his counter perfectly and you counter him, with a press of your own. He counters that. Each swing is quicker and 10% stronger than the last, until somebody slips. This is the rally (section 7) |

It isn't the Rival's parry (he turns a bad cut aside, and only a sloppy string brings his counter, always the same one) or the Storm Dancer's slap (one
slap, in one stance). Here what comes back is the move you chose.

### Interest
A row of five small eyes by their health bar, opening one by one.

| Opens an eye | Closes one |
|---|---|
| Breaking a combo | The same fighter using the same move twice in a row |
| A move they haven't seen yet this fight | Taking every kick of his counter with no block |
| An ultimate or a pair move | Two turns in a row with no attack |
| A skill with every press CLEAN | |
| Getting a move back from him (Mine) | |

When their health runs out:
- **Enough eyes open:** they get back up, full health, next form.
- **Not enough:** "Not bad." They yawn, put their hands back in their pockets and walk off. You win, you get paid, and that's it for this run.

How many are needed: three after form 1, four after form 2, all five after form 3.

**The player isn't told what the eyes are for** until the first time they get back up. Before that, pointing at them only says "How interested they
are." After that, the list above is written there in full.

## 4. Form 1: hands in their pockets

Only kicks. Only dust and wind. No song, just the whistling, footsteps and a slow drum.

| Move | What they do | Links and hits |
|---|---|---|
| **Stroll** | They walk straight at one of you, not looking. A shoulder bump. A heel behind the knee. You drop, and a knee is already there. Then a side kick that sends you up. They wander over to where you'll come down, kick you up again with a heel over their own back, wait, and step aside to let you land | 3 links: 2+1, 2+1, 1 |
| **Pebble** | They kick a stone off the road. It bounces off one of you and comes back, and they keep it up like a football: knee, heel, knee, next one of you. The last kick breaks the stone | Row, in random order, then 1 on anyone |
| **Stepping Stones** | They walk up the party: a boot on a knee, on a shoulder, on the next head, on the tip of somebody's weapon. They stop up there and look at the view. Then they drop | Row, then 1 heavy |
| **One Leg** (once, at half health) | They lift one leg straight up over their head. Nothing happens for far too long. A bird lands on the boot. Then it comes down, and the whole road jumps: everyone is in the air at once, and the same leg goes through all three before they land | 1 on everyone, then row |

**The Last Cut** (the user, 2026-12-13: "sometimes grab for his sword and act like hes about to use it but not, like really make him dislikable").
He takes hold of the thing on his back. The banner for a great move comes up, the wind gets up round him, the road shakes. He runs at you, pulls, and
stops. **"NAH."** Then one of two things:
- You held still: most times he pats you on the head and strolls home, so he has wasted his own turn. One time in three he turns his back and heels
  you in the face anyway.
- **You pressed block while he had hold of it: you flinched.** "HA!", and the heel always comes. You can still block it.

Never on his first turn, never twice in a row. His eyes stay shut through the act and open before the real kick, so the look still never lies.
In form 3 he does exactly the same show again, and that time he draws it.

**Life:** they yawn. They lean out of the way of a missed press with their eyes shut. They balance on the edge of the road. Hit them hard and
they look at the dust on their sleeve.

### The false win
Their health hits zero and they fall flat on their back. The victory song starts. Your fighters do their victory poses. The results come up. Behind them,
they sit up and watch. They walk over to the empty health bar, one hand comes out of a pocket, and **one finger pushes it
back to full.** The song winds down like a toy. "Hm."

The results shown here are true: that XP and gold is already yours, whatever happens next.

## 5. Form 2: one hand

The other hand stays in its pocket. The shine runs along the fingers. The whistling has a bass and drums under it.

**Its rule: "You."** Every round they point at one of you and crook a finger.
- That fighter does 50% more damage to them, and is the one who'll be attacked.
- Everyone else does half. They lean out of the way without looking.
- Swap that fighter out and an eye closes.

The question: who have you got ready, and can the others set them up? Heals, buffs and breaking their guard all still work from anyone.

| Move | What they do | Links and hits |
|---|---|---|
| **Flick** | They walk up, bend down a little, and hold a finger against your forehead. It takes its time. Then it's slow motion, and you're going backwards through a boulder | 1 very heavy |
| **Handful** | Caught by the collar. Elbow, back of the fist, elbow. Thrown straight up. They run up your falling body, turn over the top of you, and put a palm in your chest all the way to the ground | 4 links: 3+1, 1, 4+1, 1 |
| **Borrow This** | They take your weapon out of your hand with two fingers, look at it, do one perfect cut with it, and give it back handle first. Every fighter's weapon is used differently | 2, then 1 |
| **Down the Road** | They grab your collar and run. The camera runs alongside: through the ground, up the side of the cliff, off the top, and down. They walk back. You're a bit behind | 3 links: 4+1, 2+1, 1 very heavy |

### The second heal
No fall this time. Your last hit lands and they catch it between two fingers. The bar empties and fills again in one movement, before your fighter
has even let go. They look at their other pocket. "Both, then."

## 6. Form 3: both hands, and the thing on their back

They pull the cloth off it. It's a bar of black metal with the shine running over it, and it has no shape. Guitars and horns join the song.

**Its rule: it turns into the weapon of whoever hit them last.** Not a copy of your weapon: a huge, ridiculous one. So the last fighter to
hit them before their turn chooses what's coming.

| Last hit by | It becomes | The combo |
|---|---|---|
| **The hero** | A sword longer than the stage is tall | **Too Big.** They can't swing it, so they kick it. It drops flat, they run up it, jump off the end, and the other end comes up under you. Then they catch it and finally do swing it. 3 links: 2+1, 3+1, 1 |
| **Sophie** | A book the size of a door | **Read It to Me.** They open it anywhere, and whatever's on the page comes out. Fire, ice, wind: they boot each one at you as it appears. Then they shut the book, with you in it. 3 links: 2+1, 2+1, 1 |
| **Simon** | A needle as long as a street | **May I?** A bow first. Then a dance with you as the partner: a thrust on every step, a spin, a dip, and the last one while they're holding you up. 4 links: 3+1, 3+1, 2, 1 |
| **Tess** | A bow so big they draw it lying down, with both feet | **Going Up.** Three arrows like fence posts. They let the last one go, **jump on it and ride it into you,** up through the clouds and back down. 3 links: 2+1, 4+1, 1 |
| **Celestia** | Her crook, as tall as a tree, with a lantern the size of a cart | **Lights Out.** The crook hooks you off the ground and hangs you up. The lantern swings past on its chain, a near miss, a near miss, and then not. 3 links: 2+1, 2+1, 1 |

- The metal changes the moment someone new hits them, so the player can always see what's coming.
- A heal or a Brace doesn't change it. Burn and other damage over time doesn't either.
- It's also the **hint for the reward** (section 8). Nobody says so.
- How it differs from the Collector: he owns nine real weapons and you pick from a menu before the fight. This is one thing that answers what you just did,
  and it's always too big for them.

### The third heal: yours
Their health runs out and they go down on one knee. They start laughing, for the first time. They look at the party, and at how tired everyone is.
"No. Not like this."

They walk down the row and put a finger on each of **your** health bars, and push them all to full. Everyone back on their feet, everyone's ultimate ring
full, every bad status gone. Then they do their own. The coat opens out, the shine pours through the inside of it, and half of them goes black.

So the last form is always a fair fight, and no one walks into it already beaten.

## 7. Form 4: everything

They stamp once. The road breaks off the mountain with everyone standing on it, and goes up through the clouds. At the top it hangs. **Then it
starts to fall, and it falls for the whole form.** The sky goes by behind you: stars, clouds, the mountain top, the whole road you walked. How near
the ground is tells you how much health they have left. No timer: it never lands early.

The whole band plays First Light, fast. The shine pours off them and off everything they touch.

**The metal finally has shapes of its own. Three of them** (the user, 2026-12-13: "I love them all, combine them all lol like at different points doing
different things"). In form 3 it copied whoever hit them. Now it's theirs. One body and one coat all the way through; the weapon, the way they stand and
the way the coat hangs change together, so the pose always tells you what's coming.

| Shape | How they stand | What it does | What to watch |
|---|---|---|---|
| **The Long Blade** | One hand still in a pocket, the blade dragging behind, the coat one great wave | Long cuts that go through all of you, one after another | Who's next: the edge lights up toward them |
| **The Split Blade** | Held out level at one of you, light down the gap, the coat in long tails | Every hit is two: the halves close one after the other | The second half. Blocking only the first isn't enough |
| **The Slab** | Planted in the road, a hand resting on it, the coat pouring along the ground | Slow and very heavy. Pieces of road come up. They take less damage while it's planted | How long they wait before they pull it out |

- They open form 4 with the Long Blade. **Break a combo and the metal changes** to the next shape, so a party that blocks well sees all three fast.
- The changes happen mid-combo too: the Slab kicked over becomes the Long Blade as it falls, the Long Blade caught in both hands splits.
- The five answers below stay quick and close (knee, palm, heel), with the weapon behind them. The big hit at the end of each link is the weapon's.
- **The Whole Road** uses all three, one for every two places.

**Its rule: the rally.** They stop waiting for a turn.
- You attack. They answer at once, with one short link on the fighter who hit them, even when every press was perfect. A press that wasn't is
  countered as well (Mine, section 3).
- Block its last hit CLEAN and **your next fighter goes straight in,** doing 10% more. And again, and again, up to 100% more.
- Miss it and the rally is over. They finish with a full combo, then it starts again.
- After a miss the party gets one calm turn first, for healing.

| Move | What they do | Links and hits |
|---|---|---|
| **Answers** (five of them) | A knee. A palm. A heel over the back. A headbutt. And one where they just catch your wrist and shake their head | 1 link each: 1+1 to 3+1 |
| **Keep Up** | The combo for a broken rally. All of them, all over the rock, in the air more than on it, going from one of you to the next without landing | 5 links, about 18 hits |
| **Over the Edge** | They kick you off the side and jump after you. The fight carries on next to the falling rock, down past it, under it, and up the other side | 4 links: 3+1, 3+1, 2+1, 1 |
| **All of It** (instead of Same Again) | **Every move he took from you this fight, back to back,** each one on the fighter it came from, changing weapon shape between them. Six at most, the newest ones. If he never took any, he claps, and loses the turn | One link for each move, your own rhythms |

### The last move: The Whole Road (once, at 25%)
"Last one." They crack their neck, and kick someone **out of the sky.**

The combo goes down the whole game. One link in each place, a different fighter in each, with the scenery smashing past between them: through the clouds
into the burnt steppe, through the Lantern Abbey's front doors, across the ice of the Frozen Mere, through the mist, along the Cliff Road where the game
began. Then straight up, all the way back, to where the rock is still falling. They come down on it with everything, on everyone.

- 6 links, about 24 hits, then one last hit on all of you. About 25 seconds.
- Break a link and that fighter is thrown back up to the rock, and the next place is one hit shorter. Break all six and the last hit does half.
- Only places the player has been to are used.
- After it, the road lands. Nobody moves for a moment. Then it's the last quarter of their health on solid ground, with no rule and no tricks.

### How they lose
They lie on their back and look at the sky, out of breath. They've never been out of breath. "...Oh, that was *good*." They get up, wince, and laugh at
having winced. They hold the black bar out to whoever hit them last.

Then the hands go back in the pockets and they walk off, whistling. The footprints stop halfway down the road.

### If you lose
They crouch down next to whoever fell last. "Nearly. Eat something." They leave a potion. The event is over, the run isn't. You keep what you won from
each form you beat.

## 8. What you win

Each form pays the moment it falls, so pushing on is never a bad bet.

| Beaten | What you get |
|---|---|
| Form 1 | XP, gold and a Heartstone |
| Form 2 | One of their three boons |
| Form 3 | A sure rare forge part, and another boon |
| **Form 4** | **The weapon, for whoever landed the last hit.** It takes that fighter's weapon's shape as they grab it |
| Form 4, with nobody knocked out in that form | That fighter's **outfit** as well |

**The secret:** there are five weapons and five outfits, and the game never says so. It gives you one and calls it "the weapon". The fighter only says what they
see: "It was a sword a second ago." The second win is when a player finds out.

**Who counts as the last hit:**
- A counter: whoever blocked.
- A pair move: whoever's turn it was.
- Burn and the like: whoever put it there.
- If that fighter already has theirs: an outfit they're missing, or two Heartstones.

**The five weapons** (first ideas; numbers when they're built):

| For | What it does |
|---|---|
| **The hero** | Land every press of a skill and he does its last cut again, for free |
| **Sophie** | A perfect spell stays in the air and goes off a second time at the start of her next turn |
| **Simon** | A finisher with no misses gives him back half the Marks he spent |
| **Tess** | A perfect shot goes through, turns round and hits again on the way back |
| **Celestia** | After a perfect song, whoever she sang to takes their next turn right away |

Each one is their fight handed to you: something extra for doing it perfectly. Each has its own shape with the shine on it, and none is a recolour.

**The outfits:** their style, cut for each fighter, worn at the Gate. They change nothing but the look. The game has no outfits today, so this is a new
system (step 10), and each one is redrawn, not recoloured.

## 9. How you find them

Any of these can happen, and more can be added. None is written down anywhere in the game.

| Way | What happens |
|---|---|
| **Luck** | Rarely, a road stop is them, asleep on a rock |
| **Show off** | Win an elite fight with every hit blocked. Someone, somewhere, claps once. They're at the next road stop |
| **Cause trouble** | Beat **any two** secret bosses in one run. They've come to see who's doing it. This counts wins and not names, so new secret bosses join in without a change here |
| **The sixth seat** | At a camp, there's one person too many round the fire, and only the player notices. Talk to them before the night ends |
| **Follow the whistling** | Some road stops have a faint whistle in them. Pick the quiet option three times in a run and you find where it's coming from |

**Before you ever meet them:** now and then, far back in a fight's scenery, someone is leaning on something with their hands in their pockets. They're gone the next
time you look. This can start in area 1.

**When you find them,** three choices, with the cost under each:
- **Wake them up.** The fight from form 1.
- **"Take your hands out of your pockets."** Starts at form 2 with three eyes open. Only there once you've seen form 2. It saves time for anyone going for all
  five weapons.
- **Leave them some food.** It costs a potion. They'll be easier to find next run.

**Where:** area 3, which doesn't exist yet. Until it does, the fight lives on its own test page. If the user doesn't want to wait, area 2's last act could hold them.

## 10. How hard

- **The hardest fight in the game, above the fusion (plan 50).** Nobody has to win it.
- Targets with the auto-battle, at the top level of the area they're in:

| Timing | Form 1 | Through form 2 | Through form 3 | All four |
|---|---|---|---|---|
| 60% | 60% | 10% | 0% | 0% |
| 80% | 95% | 50% | 20% | 5% |
| 95% | 100% | 95% | 80% | 45% |

- About ten minutes for all four forms: one and a half, two, three and three and a half.
- The auto-battle has to know: break links, don't repeat a move, who was pointed at, who should hit last, and when to heal in the rally.

## 11. Checked against the other bosses

| This has | Closest to | Why it isn't the same |
|---|---|---|
| Hand-to-hand, all kicks and throws | Nobody. No boss fights bare-handed | |
| A weapon that changes | The Collector | See section 6 |
| Going for whoever acted last | The Shrouded Man, the chain whip | There it decides who's hit. Here it decides what with |
| No turn of their own in form 4 | The Shrouded Man | His sword fills up over a few turns. This is one for one, like tennis |
| Juggling | The Collector's fork | He does it once, as one ultimate. Here it's the base of every combo, and you can stop it |
| A hit cut short by a CLEAN block | The Collector's halberd | There it resets his damage. Here the rest of the attack never happens |
| The sky breaking | The Shrouded Man | Nothing breaks here. The ground leaves |

**Never give them:** stars, night, moons, stopped time, black holes, lightning, or anything that looks like a spell they're casting. It's all body.

## 12. Steps (each ends with films and a verdict)

0. Three looks drawn, as a sheet. The user picks, with the voice. **Drawn 2026-12-13, waiting for the pick** (the user: "begin plan 51").
   Sheet: `docs/look/foes/secret-boss/secret-boss-looks.png`. Code: `tools/nobody-concept.js`, seen with
   `tools/roadboss.html?kinds=nbA,nbAs,nbAf&xs=310,410,515&field=mistpine` (`s` the kick, `f` form 4). Standing, they are about 8 px taller
   than the party: at exactly party height the long kicks looked like a child's. C keeps one hand on a cane, so only one is in a pocket.
   **Picked 2026-12-13: A, the Traveller** ("I really like the first design but the third form looks lame"). The last form, in the user's
   answers: cool and stylish; the body half changed (still a person, the black shine has part of them); the big things are the coat, the
   weapon and the world around them; the feeling of Malenia, Sephiroth, Seymour, Simon (Expedition 33) and Yozora, never their designs.
   Redrawn three ways the same day (`tools/nobody-full.js`, kinds nbX nbY nbZ, sheet `secret-boss-last-form.png` beside the first): 1 the
   Long Blade, 2 the Split Blade, 3 the Slab. **Picked the same day: all three**, at different points (section 7). The voice wasn't picked, so it goes on as A
   (bored, few words, warms up) until the user says otherwise. In all three the coat stays on (section 2's
   table said it comes off), they stand a head taller, and the black bar has shapes of its own, so form 4 was
   changed to use it.
1. The body in form 1: standing, yawning, dodging, walking, hit, falling down. **Built 2026-12-13, verdict pending.** `js/foes/nobody.js` (body,
   poses, entrance, fall, sounds), `js/foes/nobody-moves.js` (kit; one move with no blow, `nobPace`). Not in `index.html` yet: seen with
   `tools/film.html?fight=nobody&field=mistpine` (`&arrive=1` the entrance, `&first=hero&move=heroChain&skill=0` the dodges, `&ehp=0.01` the fall).
   New rule: a press you miss never touches them (kit `leans`, one line in `engine.js`): they lean out of the way with their eyes shut.
   **Mine (section 3), form 1's version, built 2026-12-13, verdict pending:** `nobSlip`, `nobMinePlan` and the `fightEndAction` wrap in
   `nobody-moves.js`; the catch, three kicks and the axe in `nobody.js`. **The Last Cut (section 4), built the same day** (the user: "yeah thats great"): `nobBluff`.
   **He does your move (section 3, form 2), tried on three 2026-12-13, approved ("yeah thats perfect"):** Three Cuts, Frost Lance, Loose, then Passata for the rapier (`NOB_TAKES`, `nobTake`, kit
   `nobody2`). None is coded again: `js/foes/nobody-take.js` has an unseen stand-in do the party's own move, and draws it the other way round. His sword is made
   of the shine. Moves not on the list, ultimates and pair moves still get kicks. A missed key on a spell counts now too (its last hit isn't a press, so it got past him).
   **His own sass on it (the user asked, same day), verdict pending:** the shine creeps round the edge of the stolen effect, thicker with each hit, and after the
   last the black runs through the whole of it (`NobShine`, works on any move). The taunts with words and
   jokes (EASY, BRR, BANG, the yawn) were cut: "less dialogue but more cool". Now he doesn't say a thing (`NOB_SASS`). **A sword or rapier is drawn out of the coat and slid back
   into it** (the user: never just appearing), and on the click the cuts open again as black lines. A finished spell hangs there while he shuts his eyes, so it lands
   0.75 s late; then he turns his back and snaps his fingers, and it goes black. After an arrow he shuts his fist. Block it all perfectly and you get his one word, "HUH.". **Approved the same day ("yeah thats the move").**
   **Opened up to all of the party's moves that do damage, 2026-12-13** (about 50; not ultimates, pair moves or the tug of war): each filmed and looked at. A flurry (Coup, Rend)
   goes by at its own speed and only the beats you can answer are yours to block. Every arrow she would draw is there on his palm. Still to do: his copies leave no
   burn, freeze or other status on you, and a move that hits everyone only hits one of you.
2. Links and the look, then form 1's four moves.
   **Links, the look and Stroll built 2026-12-13, verdict pending.** The rule: `links` / `end` in `nobody-moves.js`; poses, where everyone is in the air, the glint and the
   hit counter: `nobody-links.js`. Block the big one perfectly and it stops, with a counter that is stronger for each blow blocked perfectly so far. Dodge it in time and it stops
   too, with no hit back. Film: `fight=nobody&wait=1&emove=nobStroll&bot=0&hpx=3`. The user: "keep going".
   **Pebble, Stepping Stones and One Leg built 2026-12-13, verdict pending.** Timings in `nobPebblePlan`, `nobStonesPlan`, `nobLegPlan`; where he, the stone and each fighter
   are: `NOB_WAY`, `nobStoneAt`, `NOB_TOSS` in `nobody-links.js`. One Leg comes once, at half health; its first hit lands on everyone and takes one press (`crash`). When the party
   strikes back while he is in the air, they jump up to him (`view.js` partyCounter, only for `links` moves). Film: `wait=all&with=mage,duelist&emove=nobLeg1`.
3. Interest, and the false win.
   - **Built 2026-12-13, verdict pending** (rules in js/foes/nobody-moves.js, the scene in js/foes/nobody-rise.js; films 31 and 32).
     The win is the game's own: he falls, the song, the poses, VICTORY and what you earned. On SPACE (or after a moment) he gets up, jumps
     onto the word, and his empty bar drops in beside him. A hand comes out of the pocket, ink-black shine runs over it, and he walks
     along the word with one finger on the bar. The bar fills, a letter falls for each step and each is a note of First Light. Then he takes
     the bar by its end, turns once with it (it knocks the fallen letters away) and throws it off the screen (the user: "grab the hp bar and
     fling it off screen"). He kicks off what is left, lands, "ONE HAND". The close-up of the hand is js/foes/nobody-hand.js. The eyes are at the
     top left, always in view, with what opened or shut one. The party keeps its health as it is.
   - Too few eyes open (under three): the win stands. He gets up behind the word, yawns and leaves.
   - Auto-battle, level 14, 20 fights, both forms in one go: 40% timing 0 wins, 60% 0, 80% 11. At 80% he always gets back up.
   - Still to do when he goes into the game: really paying the 600 XP and 150 gold shown (placeholder amounts), and keeping them after a loss.
4. Form 2: the pointing, its four moves, the second heal. **"You.", Flick, Handful approved 2026-12-13** ("yeah keep going, build borrow this and down the
   road"). **Down the Road approved 2026-12-14 but for its end, now redone. Borrow This redone; all approved 2026-12-14** ("yeah keep going, build the second heal"). Rules js/foes/nobody2-moves.js; looks nobody2.js,
   nobody2-borrow.js, nobody2-road.js, nobody2-more.js.
   - Borrow This: your real equipped weapon leaves your hand and is drawn in theirs. Sword: two full swings, then a cut that hangs across the stage and
     opens a moment later. Rapier: an N written round you, the last stroke throws you up. Bow: two knocks, then drawn with the bow on their boot. Grimoire:
     two bops, reads a page, claps it shut in your face. Staff: blows the lantern out, lines you up and tees off. Handed back handle first.
   - Down the Road: the collar, a signpost, a milestone, a log pile, a wall, up a cliff through two ledges and the top of it, a look at the view, and down. The road
     is the fight's own field drawn over and over, so it works in any field. The move itself is approved; the user asked for a new end (2026-12-14): he picks you out
     of the hole by the collar, turns, and throws you back to your spot, then jumps home. Redone 2026-12-13 (the user: "a bit disconnected once they
     start running vertically"): your collar hangs from his real hand in every frame (drHand), and his fist is drawn over it (drGrip).
   - Borrow This, redone 2026-12-14 (the user: "awkward tap, tap, tap"): no taps. Whole-body swings. The weapon leaves your hand from where it really is, he bends to
     it, flips it and catches it by the grip; the same backwards when it's given back.
   - **Three more moves built and approved 2026-12-14** (the user wanted a few more before the second heal), js/foes/nobody2-more.js:
     - Knock Knock: two knuckles on each forehead, in a rhythm that changes each time. He walks past you and turns his back, and the same rhythm comes back for real,
       last knock first. Black marks over each head show how many are still to come. He looks round for the last one and snaps his fingers.
     - Borrow You: he trips one of you, takes them by the ankle, and hits the other two with them, then the road, then spins and throws them at both.
     - Pull the Rug: he takes hold of the edge of the road and shakes it (a wave along the row, then a bigger one), then pulls it out from under everybody. You hang
       there a moment, then land on bare ground. He flaps it flat again and pats the corner down with his boot.
   - **The second heal built and approved 2026-12-14** ("sounds good, lets develop 2 hands kit") (js/foes/nobody2-both.js; rule at the end of nobody2-moves.js). It needs four eyes; with fewer he goes
     down, gets up and walks off, and you've won. He catches your last hit in two fingers: the sword or rapier by its tip, the arrow (he snaps it), ice (it cracks),
     any other spell as a flame he pinches out. The bar empties and fills while he holds it. Then the second hand comes out, black strings between his hands, a snap, "BOTH HANDS".
     Burn and bleed can't land the last hit: they stop at 1 HP. After an ultimate or a pair move, he catches what is left of it.
     It catches damage, not a list of moves, so new moves need nothing. `node tools/catchcheck.js` (part of tools/check.js) tries every move as the last hit; a pair move
     has to be filmed (all ten seen 2026-12-14). Only a new look needs work: a new melee fighter's pose in HELD, a new element's colors in NB_EL (nobody2-both.js).
     Form 3 (`nobody3`) falls back on form 2's moves for any shape whose own combo isn't built yet. Form 2 to here, level 14, 30 fights: 60% timing gets to form 3 once, 80% 24 times, 95% 30.
   - Form 2 alone with all seven moves, level 14, 30 fights: 60% timing 2 wins, 80% 28, 95% 30.
   - Form 2 alone with the first four: 60% timing 3 wins, 80% 29, 95% 30. Both forms back to back: 60% 0 wins, 80% 21.
   - Film: `fight=nobody2&wait=all&bot=0&hpx=9&emove=nobBorrow&with=archer&nyou=archer` (`nyou`: whoever they have picked). Close-ups stall the film tool: one second
     at a time, then join, each piece started 0.5 s early and those frames dropped (a piece's first frame shows him back at his own spot: the user saw it as him running back over and over).
5. Form 3: the black metal and its five shapes, one at a time. The third heal. **Begun 2026-12-14; verdict pending on what is built so far:**

   - Rules js/foes/nobody3-moves.js: `u.mem.metal` is whoever hurt him last (a blow he leaned away from, a heal, a Brace and burn don't count). His next attack uses that weapon.
   - The metal js/foes/nobody3.js: all five shapes (sword, book, needle, bow, crook with a lantern). It stands behind him and he leans on each one differently. A new hit sinks it into a pool and the new
     shape comes up. Point at it for a note saying what it is. His first turn in this form pulls the cloth off (No More Cloth).
   - Too Big js/foes/nobody3-big.js (the hero's sword). He can't lift it, so he kicks it over on everyone and slides down it, a boot each | jumps on the handle and the far end throws everyone up |
     catches it, drags it through the road and up into them, and it carries on over the top and leaves him hanging off the end. A perfect block of the stamp or the swing stops it.
   - Form 3 alone so far, level 14, 30 fights: 60% timing 0 wins, 80% 25, 95% 30. Film: `fight=nobody3&metal=hero&emove=nobBig` (`&metal=hero,mage&mt=2` changes it at 2 s; `&bare=0`: the cloth is still on).
   - The other four combos, on one shared kit (js/foes/nobody3-kit.js): Read It to Me (nobody3-book.js), May I? (nobody3-dance.js), Going Up (nobody3-post.js), Hang In There (nobody3-lamp.js;
     Celestia's, because "Lights Out" is the Saint's event). One perfect block of a big blow stops each of them.
   - The Last Cut js/foes/nobody3-cut.js: the same show as the bluff, "NAH.", he walks off, and then he really draws. His 4th turn in this form, and now and then after. It cuts the scenery too.
   - Mine with the metal js/foes/nobody3-take.js: the metal turns into that fighter's weapon and he does your move at nearly twice the size.
   - The third heal js/foes/nobody3-yours.js (rules: `F.nobKneel`, `nobMend`, `nobForm4`). Needs all five eyes; with fewer he walks off and you win. The open coat and the black half (`NobCoat`) stay on for form 4.
   - Form 4 is a stand-in for now (`nobody4`): the open coat with form 3's moves, so the fight can be played to the end.
   - Level 14, 30 fights, starting at form 3 and going on through the stand-in form 4: 60% timing 0 wins, 80% 20, 95% 30 (95% sees the third heal in 28 of 30, 80% in 11).
   - Film of the heal: `fight=nobody3&field=mistpine&skill=1&ehp=0.00008&eyes=5&hpx=9&with=mage,duelist&move=heroChain&first=hero&metal=mage&hhp=0.3,0.12,0`. `node tools/catchcheck.js` checks both heals against every move.
6. Form 4: the road going up, the rally, the answers, Keep Up, Over the Edge, All of It.
   **Built 2026-12-14, the start of step 6 (film 75; sounds unheard, verdict pending): the road goes up** (`js/foes/nobody4-sky.js`). The user: "make this transition insane". It plays as the end of the third heal: coat, one boot up and quiet, the stamp, a crack round everybody's feet, the road tears off and goes up through three cloud layers and out on top with the sun behind him; it stops, everyone floats; (the world flip that came here was cut, see below); then "EVERYTHING", and it falls for all of form 4. How near the ground is shows his health, and it lands when he is beaten. The high sky is gold, not stars, so it stays apart from the Saint, the Shrouded Man and the fused boss. The sky is painted a few rows at a time from half of form 3 on.

   **He changes** (2026-12-14, film 77; sounds unheard, verdict pending; `js/foes/nobody4-bloom.js`, the wings in `NobCoat` of `nobody3-yours.js`). The user on film 75: "I think the transformation could be more anime, lets make it way cooler!" Now: he holds a hand out flat, and the black he let go into the road runs back to him from every side; it shuts round him like a bud and comes up off the road while everything goes dark; it beats four times; quiet, and a line of light runs down it; ink pages, black on white and white on black; he hangs there with the coat out on both sides as two wings, over a page of speed lines; he looks at you, and his eye leaves a line; he drops, and that is the stamp. At the top he goes up in front of the sun with the wings out, looks down, and drops, and that landing is what knocks the road out of the sky. **No world flip** (film 77): the user on 76, "i dont think we need the world flip in the cutscene, just like a really cool transformation and world changing". Reduced motion skips the ink pages. Replaces the boot lifted in the quiet.

   **The wings are going** (2026-12-14). The user: "i think i wanna change the final form wings as they are a bit extra, can we find some other forms or ideas". Five quieter last forms (`tools/nobody-quiet.js`, kinds nqA to nqE, sheet `secret-boss-quiet-forms.png`): 1 coat on the shoulders, 2 coat off, 3 two tails, 4 inside out, 5 the shadow. Not picked yet. They also want the change itself subtle, "woah did that just happen?": three ideas given (during his heal, with a wing-shaped shadow as a clue; in a blink; on your own hit). Not picked yet.

   On those five: "Can we get some other ideas? and i dont really want his hair to change". **His hair stays as it is in every form.** Six more, drawn over the fight's own sprite (`tools/nobody-quiet2.js`, kinds nrA to nrF, sheet `secret-boss-quiet-forms-2.png`): 6 collar down, 7 both hands, 8 half of him, 9 the reflection, 10 three blades, 11 ink. Not picked yet.

   The user picked **10, three blades**, and asked for more: "I want there to be a transition where he also gets an angel wing or something too? Can we have him grow the wing and levitate with the swords around him?" Four wings and a strip of how it grows (`tools/nobody-wing.js`, kinds nwA to nwD and nw0 to nw5, sheet `secret-boss-one-wing.png`): A black, B white, C black into white, D half shut. Real feathers, because the Shrouded Man's wing is steel and light and is made of the sword. Wing not picked yet.

   On those: "a little bit more design like look up angeal from ff crisis core's wing or stuff like that". Looked at; what was taken is the build (a high arch, clear layers of feathers, long tips that stand apart, strays at the wrist, a small second wing under the big one), not the character. Four redrawn (`tools/nobody-wing2.js`, kinds nvA to nvD, sheet `secret-boss-one-wing-2.png`): 1 big and small, 2 black over white, 3 the curl, 4 held up. Not picked yet.

   **Picked and built** (2026-12-14, film 78; sounds unheard, verdict pending). The user: "I like the held up with the blurred together feathers": the white wing held straight up, its feathers running together, with the small one under it; his three blades hang in the air round him, and he floats. His hair, coat and pockets are as they always were; half of him no longer goes black. `js/foes/nobody4-wing.js` (the wing, the blades, the floating, feathers coming down). The wing sweeps back when he attacks.
   **How he gets it** (2026-12-14, films 81 and 82, `js/foes/nobody4-turn.js`; sounds unheard, verdict pending). The user: "i want the transition to be more epic than that", then "i want the wing sprouting to be way more epic and drawn out, just overall much more care put into it!". About 19 seconds from when he is home, after the third heal:
   1. It goes dark. Three blades burst up through the road, one after another, over his head and down round him.
   2. They go round faster and faster until they are a wall, cut a ring in the road, and carry him and the loose stones up. They stop dead.
   3. Something moves under his coat. Three heaves, each bringing out more of the wing, folded, each throwing feathers and shoving the swords away. Then it forces itself half way open, shaking, and sticks.
   4. It opens all at once, from the shoulder to the tip, as tall as the picture, and blows the dark away.
   5. He looks at you and beats it once. Feathers go across everything. The road comes off the ground and you go up with it: past the mountains, through the clouds, out of the top.
   6. It stops; the party leave their feet for a moment. He hangs in front of the sun with the swords standing out round him, comes down, and his bar fills. Then the road starts to fall.
   Version 80 is kept in `docs/look/foes/secret-boss/old-change/`.
   **The swords go round him, always, and are part of him** (2026-12-14, the user's sketch, then "make them follow his movement and they turn and adjust with him" and "maybe a bit more physics to them as they float around"; film 83). One turn in 3.6 seconds. The ring stands on his chest: it leans and turns over when he does and whips half round when he turns round. Each sword hangs a little crooked its own way, rides up and down by itself, comes along late when he moves, and swings past and back when he stops. `spots()` and `follow()` in `nobody4-wing.js`, `turns()` in `nobody4-turn.js`; the ones in front are drawn by `drawOver` in `js/view.js`.
   Still to do: his own moves with the three blades. Until then he uses form 3's.

   **The wing, the circling swords and the change are approved** (2026-12-14, films 81 to 83: "okay yeah this is it, start developing the moves").
   **His first three moves of form 4** (2026-12-14; approved the same day: "yeah these are sick, i want like 5 more moves before the rally"; sounds unheard). One for each sword. The sword leaves the ring first, so the ring tells you what is coming, and it goes back after. Rules `js/foes/nobody4-moves.js`, shared code `nobody4-kit.js`.
   - **Coming Through** (`nobody4-ride.js`): he rides the long sword like a surfboard, hands in his pockets, through each of you in a random order, then over the top upside down and down along all of you.
   - **Half Each** (`nobody4-half.js`): the split sword comes apart. Two cuts each, the last one late; then a boot under the chin, four cuts in the air, and the halves shut like scissors.
   - **Heads Up** (`nobody4-drop.js`): he kicks the heavy sword into the sky. It lands huge on your end and the road tips; he jumps on his end, you all go up, and he swats you back one at a time, then brings it down flat on everyone.
   - He opens with the first. Stop a combo and the next one comes; let it finish and it is either of the others. Level 14, 40 fights from form 3 on: 80% timing wins 19 (48%). Form 4 alone: 28.
   **Five more** (2026-12-14, films 87 to 91; sounds unheard, verdict pending). Rules `js/foes/nobody4b-moves.js` (a rules file must end in `-moves.js`, or the test tools never load it).
   - **Not Looking** (`nobody4-back.js`): he yawns, turns his back on all of you and fights with the wing: slaps, a sweep along the row, and one slam that leaves its print in the road.
   - **Take a Seat** (`nobody4-seat.js`): the three swords make a chair. He kicks at you from it, spins through all of you in it, then brings the whole chair down.
   - **Which One?** (`nobody4-which.js`): three huge swords stand up in front of you and he is behind one. The feathers over the top say which. Then they fall on you like dominoes.
   - **Over the Edge** (`nobody4-edge.js`): he sweeps all of you off the road and fights you on the way down, then carries you up past it and drops you back on it.
   - **All of It** (`nobody4-all.js`): dark copies of your party come up out of the road, one for each move he has taken this fight (six at most, the newest), and one goes into him each time he does one. They hit at 0.6 of a normal Mine, and a perfect block still sends that one back. With nothing taken he claps and loses the turn.
   - He never repeats one of his last four moves. Win rates at 80% timing: 45% from form 3, 30% for the whole fight from form 1 (40 fights each; 100% timing always wins).
   **The rally** (2026-12-14; films 92 to 96, no verdict yet). Rules in js/foes/nobody4c-moves.js, drawn in nobody4-answer.js, nobody4-keep.js and nobody4-rally.js.
   - **Starts** with a perfect press on the last hit of any of his combos. **Goes on** with a perfect press on the last hit of each answer. Each count is +10% damage (at most +100%), and his answers get 12% stronger.
   - **A miss** brings a full combo at once, Keep Up the first time. Then one attack he lets go. A move that isn't an attack ends it with no punishment.
   - **The answers:** Right Back (flies in with a knee, lands behind them, kicks), Stay (a push with one palm), Behind You (he is behind them already), Hello (nose to nose, then his forehead), No (holds their wrist, taps their face, throws them).
   - **Keep Up:** up with one of them, through the next with the long sword, the three swords kicked at another, round everyone, the wing lifts them all, and down with all three swords. The road cracks and the evening light comes up through it.
   - **Win rates at 80% timing:** 30% for the whole fight, 40% from form 3.
   - Left in step 6: nothing. Next is step 7.
   **Built 2026-12-14, the start of step 7 (films 97 to 99; sounds unheard, verdict pending): The Whole Road, and the landing.** Rules `js/foes/nobody4d-moves.js`, the places
   `nobody4-place.js`, how it looks `nobody4-road.js`. Sky (through the road, stood on all the way down), Steppe (swung over his head by the ankle, then through the Abbey's doors), Abbey (the
   three swords do it while he yawns, then out through the window), Mere (he skates round you, then the heavy one splits the ice), Mistpine (out of the mist from three sides, then through a
   tree), Cliff Road (everything stops, three shoves, and up), then down on everyone with all three swords under him, and the road lands. Different from the plan: whoever breaks a place
   stays in the fall and isn't thrown back up to the rock. He goes through all five places even if the player has not been to one: do that in step 11, with how he is found.
   Film 100: the snaps fixed in the earlier moves.
   **Built 2026-12-14, the end of step 7 (films 101 to 103; sounds unheard, verdict pending): how he loses and how you lose** (`js/foes/nobody4-end.js`, `F.nobFake.fin`).
   - Left in step 7: nothing. Next is step 8, the song in four layers.
   - For step 9: `NobEnd`'s `who` picks who gets the weapon (the last hitter; if his own move did it, whoever stopped that). It doesn't follow burn back to whoever put it there yet.
   - For step 11: after a loss, +1 potion, and the run goes on (as `RoadEv.afterLoss` does for the other road bosses).
   **How hard he hits** (`NOB_HARD` in `js/foes/nobody3-moves.js`): 1.4 times from form 3, 1.6 times in form 4, for "i want 80% to be at 50% win rate or lower". Level 14, auto-battle. From form 3 on (100 fights): 60% timing wins 1, 80% wins 39, 95% wins 91. The whole fight (60 fights): 80% wins 14, 95% wins 56. Part of the wins are him walking off bored, with too few eyes opened. Form 4 still uses form 3's moves, without Down the Road and Pull the Rug; run these numbers again when it has its own.
7. The Whole Road, the landing, how they lose and how you do.
8. The song in four layers. Sounds.
   **Built 2026-12-14 (song 4 approved 2026-12-15, the rest pending): `js/songs/boss-nobody.js`**, four songs: boss-nobody, -2, -3, -4. How they are made is at the top of the file. No guitars: the house style is orchestra only. The files for forms 2 to 4 aren't in index.html yet (step 11), so only form 1's song can be reached there.
   The sounds were made with each move; nobody has listened to them.
9. The five weapons and the boons.
   **Shapes and names approved 2026-12-15 ("perfect"): `js/weapons-nobody.js`.** Named the way he talks: One More (Ash), Read It Again (Sophie), Keep the Change (Simon), Return to Sender
   (Tess), Go On, Then (Celestia). Black metal, the moving shine, old cloth. Only tools/weapons.html loads the file so far. Next: what they do, then who gets one, then his three boons.
   **Built 2026-12-15 (verdict pending on the boons' names and the weapons' effects):** what the weapons do (`js/weapons-nobody-fx.js`), the three boons and what each form pays (`js/nobodyroad.js`).
10. Outfits: the system, then one for each fighter.
   **Built 2026-12-15 (verdict pending): `js/outfits.js`**, picture `docs/look/foes/secret-boss/outfits.png`. An OUTFIT tab on a fighter's page at the Gate, only once theirs is owned; it is put on
   as soon as it is won. Ash: The Long Coat (his tails blow out behind him). Sophie: The Big Coat (far too big, her hands lost in the sleeves; her pink bow kept). Simon: The Coat on the Shoulders
   (nobody's arms in it). Tess: The One With No Sleeves (grey cloth round her arms and over her mouth). Celestia: The Coat Dress (her hood down for once). Every pose looked at. Their painted portraits
   still show the usual clothes.
11. How you find them, the figure in the background, balance, the test bot, the checklist.
   **Built 2026-12-15 (verdict pending): `js/scene-nobody.js`, `js/nobodyroad.js`, test page `tools/nobodymeet.html`.** All five ways were seen to work in auto-played runs. He only comes once area 2 has been
   beaten, with all five in the party, from act 2 of area 2 on. Earned too late in a run, the meeting waits for the next one. He lies in the road, not on a rock. The Whole Road going only
   through places the player has been needed no work: by then they have seen all of them.
   **Balance, measured in real runs** (area 2 auto-played with rare gear and about nine boons, all four forms): 80% timing beats him 48% of the time (20 of 42), 95% timing 94% (32 of 34). Before 2026-12-15 he hit
   less hard and 80% timing won 60% (35 of 58), which `node tools/nobodybal.js` missed: it has no boons. `NOB_HARD` is now 1.3 / 1.6 / 2.5 / 3 for the four forms, and no single hit takes more than 75% of anyone's health
   (`NOB_MOST`). Section 10's 45% at 95% timing isn't met.

This is the biggest boss so far, about the size of the Collector (plan 45). Steps 0 to 3 already make a whole small fight you can play.

## 13. Things that could go wrong

- **Ten minutes, then a loss near the end.** The paid forms, the third heal and starting at form 2 are there for that. Watch it in testing.
- **The rally could be tiring.** The calm turn after each miss is the rest. If it's still too much, cap a rally at six.
- **The false win could annoy someone who really wanted to be done.** They've been paid, and losing costs nothing.
- **The falling road and The Whole Road draw a lot of scenery.** Paint all of it before the form starts (the worker from 2026-12-13 can), and measure it.
- **Mine could be too hard for an ordinary player.** With only a pacing boss and this rule, the auto-battle at 40% timing still wins but takes 14 minutes
  (4 minutes at 80%). So his health in form 1 has to come down once his real moves are in, or weak timing turns into a very long fight.
- **Interest punishes a party with few moves.** Check it with the smallest set of skills a player could have in area 3.

## The update of 2026-12-23

A last ultimate for form 4 (The Last Cut), a payoff for the rally, marks of his own for his hits in forms 1 to 3, and his last form harder. What was built and measured: docs/changelog.md, "The ??? update".
