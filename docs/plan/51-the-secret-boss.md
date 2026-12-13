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
4. Form 2: the pointing, its four moves, the second heal.
5. Form 3: the black metal and its five shapes, one at a time. The third heal.
6. Form 4: the road going up, the rally, the answers, Keep Up, Over the Edge, All of It.
7. The Whole Road, the landing, how they lose and how you do.
8. The song in four layers. Sounds.
9. The five weapons and the boons.
10. Outfits: the system, then one for each fighter.
11. How you find them, the figure in the background, balance, the test bot, the checklist.

This is the biggest boss so far, about the size of the Collector (plan 45). Steps 0 to 3 already make a whole small fight you can play.

## 13. Things that could go wrong

- **Ten minutes, then a loss near the end.** The paid forms, the third heal and starting at form 2 are there for that. Watch it in testing.
- **The rally could be tiring.** The calm turn after each miss is the rest. If it's still too much, cap a rally at six.
- **The false win could annoy someone who really wanted to be done.** They've been paid, and losing costs nothing.
- **The falling road and The Whole Road draw a lot of scenery.** Paint all of it before the form starts (the worker from 2026-12-13 can), and measure it.
- **Mine could be too hard for an ordinary player.** With only a pacing boss and this rule, the auto-battle at 40% timing still wins but takes 14 minutes
  (4 minutes at 80%). So his health in form 1 has to come down once his real moves are in, or weak timing turns into a very long fight.
- **Interest punishes a party with few moves.** Check it with the smallest set of skills a player could have in area 3.
