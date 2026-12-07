# Plan 20: road events (act events)

The user, 2026-12-07: "yeah more act events please! NO AI WRITING. please ask me a variety of questions and different
ways to write responses/narration/dialogue for them and ill choose which one i like the best and from there we can
develop a writing style."

## The style the user picked

- **Setup:** characters only, no narrator. The party, and whoever they meet, say what they see.
- **Before the choice:** a short back-and-forth. Most events have 4-6 lines; one or two in each act run to about 12.
- **Choices:** a plain action, with its cost or gain in small words under it ("Hero loses 20 HP").
- **After:** a mix. A couple of character lines, then one or two warm narrated lines, then the line saying what was gained.
- **Hero:** jokes to cover his nerves.
- **Mage:** "a bit of a clutz but means well and is sweet and positive. an optimist".
- **Tone:** warm.
- **Duelist** (picked 2026-12-07): "like sanji from one piece" — a gallant flirt who melts for girls and pretty
  things, rude and competitive with the boys, chivalrous to a fault, cool in a fight. Cocky but humble still holds.
- **Archer** (picked 2026-12-07): wild and loud — excitable outdoorsy kid, big reactions, jumps in first.
- **Healer** (picked 2026-12-07): gentle and soft — quiet, kind, nervous about fights, worries out loud.

## The approved sample (word for word in the game)

```
MAGE: Is that a mule? Why is it sideways?
HERO: It's not sideways. It's going over.
PEDDLER: Don't just stand there! Grab the strap!
MAGE: Got it! I've got-- no, that's my sleeve. Hang on!
HERO: Great. Now we're both going over.
MAGE: We're not! Probably! Pull!
[ Pull the mule up ]  Hero loses 20 HP
[ Freeze the wheel to the road ]  Mage starts the next fight with no Focus
[ Keep walking ]
(after pulling) MAGE: You did it! It bit you, but you did it!
HERO: It's fine. It was a friendly bite.
The peddler presses a jar of honey into the mage's hands and won't take it back.
+30 gold  +1 Honey
```

## Act 1: the eight events (built v0.63.0, js/roadevents.js)

| Event | What happens | The choices |
|---|---|---|
| The peddler's mule | The cart is going over | Pull: Hero -20 HP. Freeze the wheel: the mage has no Focus next fight. Both give +30 gold and +1 Honey. Or keep walking |
| The stacking stones | A luck shrine | Stack a stone: even odds that everyone heals 30%. Leave a coin: -15 gold, the mage gets +2 Focus next fight. Take the coins: +25 gold, Hero -50 HP |
| The cold camp | Someone didn't come back for their sword | Take it: +2 parts. Bury it: everyone gets +2 Focus next fight. Leave it |
| The duskwing chick | A chick has fallen out of its nest | Be the ladder: Hero -60 HP. Freeze a ramp: Mage -50 HP. Both give a boon. Or leave it for its mother |
| The soup cart | A cook (and a joke about his soup) | Buy: -20 gold, everyone heals 40%. Haggle: even odds of free soup or none. Learn the recipe: -10 gold, rests heal 10% more |
| Candles in order | A rune door | The candle game: watch them light, then press Q W E R in that order. Win: +2 parts and +1 Focus Draught. Or kick the door: Hero -50 HP, +1 part. Or leave it |
| The old bridge | A shortcut over a gorge | Cross: even odds of +40 gold, or everyone loses 15%. Freeze the planks: the mage has no Focus next fight, +40 gold. Or take the long road |
| The flooded bell tower (the long one) | A boy is stuck at the top of the tower | Swim: Hero -90 HP, +30 gold, a boon. Climb: fight the nest (two Duskwings), then +30 gold |

## How they work

- On act 1's drawn map (after the story map has been cleared), and on any act with events, two or three plain fights
  in rows 1, 2, 4 and 5 become road stops. They are never side by side on one row.
- Which event a stop holds is drawn when the party reaches it. It comes from the act's events not yet met this run.
- New this build:
  - Honey, a pouch item found only on the road: heals 20% and gives 2 Focus.
  - Next-fight effects (`s.nextFx`).
  - Rest bonus (`s.restMore`).
- Act 3's events: see below (written 2026-12-07).

## Act 2: Mistpine Hollow (written 2026-12-07, unapproved)

The first two only come before the duelist joins; the rest need him.

| Event | What happens | The choices |
|---|---|---|
| The sticky pine | The mage gets stuck to a tree that smells like cake | Pull: Mage -40 HP, +1 part. Freeze it: no Focus next fight, +1 part. Wait: everyone -10%, +1 Honey |
| A lantern in the mist | A light in the trees | Go: even odds of +2 parts, or Hero -50 HP (it's a moth). Keep to the path |
| The lost goats | A goatherd; the duelist offers to find ten of nine | Search: everyone -15%, +35 gold. He calls them: even odds of +35 gold, or a ram and -60 HP. Wish her luck |
| Fish under the ice | The duelist cooks | Fish: Hero -30 HP, everyone heals 35%. Freeze one out: no Focus next fight, everyone heals 35%. Walk on |
| The woodcutter's stump | Arm-wrestling; hero and duelist bicker ("fork arms") | Hero or duelist goes: even odds of +40 gold or -40 HP. Chop wood: -1 Focus next fight for all, +20 gold |
| The toll rope | Two toll sisters | Pay: -30 gold, everyone +2 Focus next fight. Step over: fight two Fogfangs, +30 gold |
| The cottage in the snow (the long one) | An old woman, wolves at her door | Stand at the door: fight three Fogfangs, +40 gold, +2 parts. Stay the night: everyone -20%, rests heal 10% more |

## Act 3: Hollowdeep (written 2026-12-07, unapproved)

The archer and healer join at the mine door (the act's second stop), so every one of these has them. The Crossroads
(Sable, plan 21) is also an act 3 road stop; its archer and healer lines were rewritten to these voices.

| Event | What happens | The choices |
|---|---|---|
| The runaway cart | A mine cart full of shiny rocks; the archer wants to ride it | Jump in: even odds of +40 gold, or everyone -15%. Stop it: Hero -50 HP, +2 parts (the duelist helps, rudely). Let it go by |
| The little yellow bird | A miners' canary in a cage at a side tunnel | Take it along: the healer gets +2 Focus next fight. Go down the tunnel: even odds of +3 parts, or everyone -20% (bad air). Open the cage |
| The glowing mushrooms | The archer wants to eat one | Let her: even odds of +3 Focus next fight for her, or Archer -60 HP. Let the healer pick: everyone heals 20%, the healer has no Focus next fight. Keep walking |
| The lamp seller | The duelist melts; the archer laughs at him | Buy a flask: -20 gold, everyone +1 Focus next fight. He haggles: even odds of +2 Focus for everyone, or he pays 40 gold. Walk on in the dark |
| The big echo | The archer yells in a cave and something yells back | Fight it (Lantern Moth and Rockjaw): +30 gold. Hush her and sneak past: the archer has 1 less Focus next fight (she sulks) |
| The coin in the roof | The archer bets the duelist she can shoot a coin down | Bet on her: even odds of +30 or -20 gold. Talk them out of it |
| The last miner (the long one) | An old miner won't leave his mine to the crawlers | Hold the east shaft: fight a Lantern Moth and two Mine Crawlers, +40 gold, +2 parts. Walk him up to daylight: +1 Potion, everyone -1 Focus next fight |

