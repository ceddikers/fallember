# 91, Tess: every move again

*Started 2026-12-29, right after Simon. The rules of this whole pass are in [91, Ash](91-every-move-again-ash.md) ("Rules for this pass"). Every choice here is Claude's: the user is asleep and asked for the work to go on.*

**Status:** built and checked, 2026-12-29: her attack, ten skills, Falling Star, the extra hits of the creature moves, the Ammonite and the Dragon, and the four new ones. Waiting for the user's verdict. To play them: `Try-Moves.html`, Try Tess's moves. `index.html?tess=old` shows the older ones as they were.

- Files: js/plus/tess-kit.js (the arrow, wood, leaves, wind), tess-again-a/b/c.js (the older moves), tess-lore.js (the monsters that turn up), tess-calls.js (the Ammonite and the Dragon), tess-end*.js (the new ones), tess-sfx.js.
- Falling Star changed from the row below: four arrows leave stars that make a bow over her head, and the fifth is shot out of it. All Clean, the four stars come down one after another.
- Timber's last hit is the tree itself. All Clean, it was full of apples.

## Who she is when she fights

A hunter who grew up in the woods, loud and quick, and never close to what she's shooting at. She learns from animals. She doesn't make light or magic: she shoots **a real arrow**, and something wild comes along with it. That is the difference from the others:

| | what their moves are made of |
|---|---|
| Ash | fire, from the sword |
| Sophie | the six elements, from her book |
| Simon | thin lines that hang in the air |
| **Tess** | **arrows of wood, iron and feather, and whatever they wake up: roots, wind, a hawk, a tree** |

## What was wrong

Photographed on a golem and on three tuskers before anything was changed:

- Every shot was the same thin green line, then the same bright lime burst. Eleven moves, one look.
- The enemy went nearly white at each hit, with the number and CLEAN on top of it.
- The shapes were flat and pasted on: a disc, two leaf halves, a ball of thorns.
- The arrow itself was ten pixels of line. The thing she does all day couldn't be seen.
- The camera never moved in. She stands far away, so she was tiny in all of them.
- Falling Star, an ultimate, was four small stars and a pale puff.

## How they're drawn now

- `js/plus/tess-kit.js`. An arrow is an arrow: iron head, wooden shaft lit from above, three feathers. It stays in what it hit.
- Wood, leaves and feathers are **solid**, with a light side and a dark side. Wind is thin moving bands, near half in front of people and far half behind them.
- Each move has a material and a color of its own (the table below), so green isn't everywhere.
- Her press stays what it was: hold, let go on the mark. The bar for it is part of the interface, so no camera can hide it. An arrow never leaves before the player lets go, and one held too long flutters down into the floor.
- She stays where she shoots from. What moves is her body (hop, slide, spin, a flip) and what she shot.

## The older moves

| Move | Made of | The idea | One more hit, all Clean |
|---|---|---|---|
| **Loose** (attack) | wood, feathers | The second arrow splits the first one down the middle | A third splits the second, and it all goes out through the back |
| **Study** | a small bird | The arrow opens its wings, and has a good look round them | It comes back for one peck on the head |
| **Pinning Shot** | roots | It goes on into the floor, and roots come up and hold them | The roots lift them and put them down again, hard |
| **Gale Shot** | wind | The arrow drags a tunnel of wind through them. It comes back round to her: that's the Haste | The wind turns, and hits them from behind |
| **Heartseeker** | a red light | It goes dark, and she hears where the heart is. Then she shoots that | Two more beats, and on the second it bursts |
| **Arrow Rain** | iron | One goes up. Fifty come down, and stay standing in the floor | The one she shot comes down last, and it's big |
| **Piercing Shot** | a trick shot | Straight through all of them, and the leaves on the floor get up behind it | It hits something off the picture, comes back through all of them, and she catches it |
| **Hawk Dive** | feathers | From the top of her jump the arrow is a hawk, and it comes down on them with its feet | It takes them up with it, and lets go |
| **Quickdraw** | five colors of feather | She keeps them up in the air with every shot | Without looking, one that nails them to the floor |
| **Sunder Shot** | stone, amber | A heavy head that cracks them like a nut | The cracks light up, and the shell comes off in pieces |
| **Falling Star** (ultimate) | stars | Each arrow leaves a star up there. The last one shoots them down as one | The others come too, all in the same place |
| **The Ammonite, The Dragon** (Arena) | as they were | as they were | one more pass from the beast |

**The moves she learned from monsters** kept their looks in the first round. The user asked for them too on 2026-12-29 ("her study moves need to be done too!"), so all eighteen are being made again: see the last section. All Clean, **the monster she learned it from turns up for one hit**: its own body, in green light, doing the thing it does. The tusker charges, the Duskwing drops on them, the golem's fist comes down. Eighteen monsters, eighteen ways to arrive. The ones for allies have no hit.

## The four new ones

| Move | Level | Focus | The idea in a sentence |
|---|---|---|---|
| **Joyride** | 33 | 4 | She shoots an arrow as big as a boat, jumps on, and rides it at them |
| **Timber** (all enemies) | 38 | 5 | She shoots a seed. It's a tree. She shoots the tree down on them |
| **Long Shot** | 43 | 5 | She leaves. Nothing happens. Then it hits, and the sound comes after |
| **Run Wild** (ultimate) | 48 | 6 | She whistles, and everything she ever learned from comes running |

- **Joyride.** Three presses: the big one leaves the bow; one from on top of it, riding; and the last as she's flipped off the back, into the tail of it, to drive it through. All Clean: she comes down on the end of it with both feet.
- **Timber.** Three presses: the seed (it goes into the floor under them and they go up with the tree), one into the trunk (it cracks), and one more to bring it down. It falls the length of the picture. All Clean: it was full of apples.
- **Long Shot.** One long press, and she isn't there: a glint, very far away. The picture is quiet for as long as she draws. Then a line across everything, no sound at all, and them bent round it. All Clean: the sound arrives, and that hits too.
- **Run Wild.** Seven keys (it's her whistle), and then it plays. Eyes open in the dark all round. The small ones come first, then the big ones, and she goes from back to back as they run, till they're all one animal, and it jumps. All Clean: it turns round. (Its ending was made again on 2026-12-29, js/plus/tess-end-wild.js: the great beast rears up and howls till the leaves are off the trees and the moon is out, leaps through the treetops and right across the moon with the herd behind it, and comes down on them. All Clean, it calls and they all come once more.)

## The Last Dragon's new head (2026-12-29)

"The Last Dragon, could look MUCH cooler. its mouth is super derpy." The old one was drawn with its mouth open and had to stay that way. The new one is sculpted closed, in parts: `python tools/dragon-parts.py` writes js/foes/ar-dragon-art.js, and js/foes/ar-dragon.js opens it. Long jaws that shut, horns that sweep back, the eyes deep under a heavy brow, and light in the seams and by the mouth when it's breathing. How far it's open goes from 0 to 1 (`op`), and it's shut unless it roars or breathes. js/arena-call-dragon.js is the call, and Mantle (the Arena boss, js/foes/ar-mantle-*.js) is the same animal.

## The eighteen study moves, made again (2026-12-29)

Every press, hit and number is as it was. The four that help the party last a little longer, so what they do can be seen. `?tess=old` shows the old ones.

| File | Moves |
|---|---|
| js/plus/tess-lore-a.js | Gore Shot, Wingbeat, Tether Shot, Burrow Shot |
| js/plus/tess-lore-b.js | Pop Fly, Ghost Herd, Rime Coffin, Snare Line, Knell |
| js/plus/tess-lore-c.js | Still Second, Vent Shot, Snatch |
| js/plus/tess-lore-e.js | Thunderhead, Rod Arrow |
| js/plus/tess-lore-d.js | Stoneskin, Shell Ward, Kept Light, Mist Veil |

- **Still Second.** She stamps, and everything stops and goes blue: the leaves in the air, the enemy, Ash. Only she moves. She leaves an arrow in the air on every side of them, walks back, and lets time go. All four go in at once.
- **Vent Shot.** She strikes the arrow round on the floor like a match until the head glows and the stones under her are red. It goes in, what's left of the fire on the floor runs into it, they swell and glow from inside, and it all blows out of their back.
- **Snatch.** A grapnel on a rope. It catches in what they carry, the rope goes tight, they pull against each other, and it tears loose, flies over in an arc and lands in her hands.
- **Thunderhead.** She lies back and shoots straight up. A cloud rolls in where the arrow went. The hair on them stands up, and the arrow comes back down inside the great bolt. It stands there and burns in the rain.
- **Rod Arrow.** She winds copper wire round a rod by turning with it. It goes up out of the picture, tumbles down again, hangs over them point down, and goes into the floor in front of them. The wire uncoils and ties them to it. One small bolt finds the copper, and the extra hit is the storm going between two rods.

The four in the last file hit nobody, and each leaves something standing between the turns (`PtK.always` in js/plus/party-kit.js draws it):

- **Stoneskin.** She stamps and shoots into the floor by their feet. Slabs of mossy rock break out of it and shut round them one after another, the cracks glow, and it sinks into the skin.
- **Shell Ward.** A great shell comes down plate by plate and shuts over the whole party. Then it splits, and everybody keeps a piece of it standing in front of them. It cracks as the ward wears down and breaks with it.
- **Kept Light.** One firefly out of her hands, onto the arrowhead, and up. Others come out of the dark, go round them once and settle in a small lantern by their shoulder, cream paper in a dark wooden frame. When Revive is used up the lantern opens and they all go up.
- **Mist Veil.** She shoots between her own boots and the marsh comes: dark water, reeds, low mist. She sinks into it, and the reeds stand round her till she comes out.

### Where this stands (handover, 2026-12-29, 18:20)

- Judged and fixed: the nine in tess-lore-a.js and -b.js.
- Whole, playing clean from start to end, being judged now by somebody who didn't build them and then fixed: Still Second, Vent Shot, Snatch, Thunderhead, Rod Arrow, and after those the four for her own side.
- tess-lore-c.js is joined out of parts (head, ss, vs, sn, tail) that lie in the working folder of the chat that built it, scratchpad/lore-c/, with build.sh. If those parts are gone, edit the file itself.
- Ghost Herd: the mist and what trails after the stags is painted ahead now, so it's lighter to draw. Knell: on one enemy the pieces of the bell land on both sides of it, none behind its legs. Thunderhead: the kite's lightning starts at its wings, and the great bolt is kept between frames.
- 18:45: all 18 were played at full speed on the real page (Try-Moves, one big enemy): no errors, 30 to 54 frames a second on a busy computer. The first nine need nothing more. Rod Arrow had half a second of empty floor before the hit: the rod tumbles in and hangs there now. Kept Light's lamp looked like a pineapple: it's a lantern now. Both are for the judge to look at too.
- Way back: copies of all five files as they were at 17:56 are in the scratchpad of the chat that finished this, way-back/.
