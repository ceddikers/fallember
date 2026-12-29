# 103. More for the road: eleven events, five runaways, and boons that travel

The user, 2026-12-28. Asked about more road events for area 6 and "one new rare runaway enemy each for Areas 2 to 6": "do both please". Then, about how many boons area 2 has: "i want it to be like, once its unlocked, maybe it can start showing up in any act in any area?"

Built 2026-12-29 and online since the same day. Not seen by the user yet.

## 1. The runaways

Area 1's Quickscale (plan 30, section 11) was meant to be one of six. These are the other five. They share its rules (js/foes/quickscale-moves.js, `QS_KINDS`): about one ordinary fight in 25, alone or next to one common enemy, once a run at most and never a run's first fight. They don't attack. They take three turns, then run. A caught one gives five fights' worth of XP for its area, a few embers and one material that comes from nowhere else.

They're animals, not characters. Each has its own way of not being where you hit, and each has a way around it. The Glasscrab needs sand to dig in, so it's on the beach and in the dunes (acts 17 and 18), not out at sea.

| Area | Who | What it is | How it gets away from you | How to catch it |
|---|---|---|---|---|
| 2 | Flintfoot | a jerboa with flint claws | hops off whatever comes at it | attacks on all enemies are twice as likely to catch it |
| 3 | Winterstoat | a stoat in its winter coat | dances out of the way | every turn it ends up closer, and easier to hit |
| 4 | Huefin | a small cuttlefish | jets backward | it takes an element's color every turn, and that element always hits it |
| 5 | Stormpatter | a storm petrel | stays up in the wind, where only arrows and spells reach | every other turn it comes down, and it's easy to hit there |
| 6 | Glasscrab | a ghost crab made of clear shell | keeps an eye on each of the last two who attacked it | the third one to attack isn't seen |

Marks still pin any of them, and one that's asleep, stunned or frozen can't dodge. A press out of time never catches one.

An icon on each enemy says what it's doing now: hopping, how close it is, its color, up or down, whose attacks it's watching.

**How often they're caught.** 40 fights each at three levels of play (0.4, 0.6 and 0.8 of the presses good), with three parties. See section 5 for the numbers. The Quickscale is the yardstick: about 60%, 77% and 85%.

## 2. What the smith makes of them

The smith doesn't know any of these until the first of its kind is caught, and no enemy drops a blueprint for one. js/runaways-gear.js.

| Charm | From | What it does | At +5 |
|---|---|---|---|
| Flint Anklet | Flint Claw | attacks that hit every enemy also give each one 1 Burn | 2 Burn |
| Turncoat Collar | Winter Pelt | changes color every turn. Brown: 18% more damage. White: 18% less taken | 26% |
| Cuttlebone Brooch | Cuttlebone | the basic attack changes to an element the enemy is weak to | and 25% more damage when it does |
| Storm Pin | Storm Plume | the first hit after each of the wearer's turns does 35% less | 50% |
| Third Eye | Clear Shell | if 2 allies have hit an enemy since the wearer's last turn, the wearer's first hit on it is always critical | and 30% stronger |

Two first ideas were dropped because the game already has them: more damage for each turn without being hit is the Untouched boon, and a plain damage bonus on attacks that hit everyone said nothing about the animal.

## 3. Boons you've unlocked turn up everywhere

js/boons-everywhere.js. Until now a boon that belonged to one area was offered only there, and a secret boss's boons only by beating that boss again.

- **An area's ordinary boons** join the draw everywhere as soon as that area has been reached.
- **A secret boss's boons** can turn up in any act of any area once that boss has been beaten, on any run.
- **A keepsake** can once it has been held, on any run.

They turn up after fights, in shops and at the Trader.

- On a save where everything has been won, about one ordinary offer in six or seven has one of them. About one in four or five of the better offers does.
- A save that hasn't won it never sees it.
- Something that would do nothing there stays out: a boon about an act's own rule outside that act, or a Burn or Static one without anybody who can use it.
- Winning a keepsake that's already held gives 40 gold instead.
- Things that belong to a person or an event stay where they are: the hats, the receipt, the painting, the scarf.

**Why area 2 had 57 of its own:** only 12 of them were ordinary boons that belonged to it. The other 45 or so come from its fights and events. It has nine secret bosses that offer about three boons each (the Collector has eight), nine elites that each leave a keepsake, and the most road events of any area (33).

## 4. Eleven road events for area 6

js/area6-events2.js. Act 16: haroldHat, whoseMap, oneOar, holdThis. Act 17: castle, theQueue, bandstand, oneTooMany. Act 18: pathNest, onePlank, kite. Area 6 had six and now has seventeen. Every choice was run and gives exactly what it says.

## 5. Checks

Run 2026-12-29.

- **On the road** (14 fights a run, 120 runs in each act): 1 fight in 22 to 28, never twice in a run, about two thirds of the time alone.
- **Caught**, out of 30 fights for each party, at 0.4 / 0.6 / 0.8 of the presses good: Flintfoot 60–63 / 73–80 / 87–93%, Winterstoat 63–83 / 73–87 / 80–98%, Huefin 70–77 / 73–83 / 87–97%, Stormpatter 57–80 / 77–83 / 83–97%. Glasscrab 73–90 / 73–90 / 77–100% (its odds came down about a tenth on the way).
- **Whole fights to the reward screen**: caught and got away for all six, with the right title, material and embers. A getaway gives nothing.
- **Charms** (`node tools/runawaycheck.js`): each does what its text says, at +0 and +5, and the numbers the game shows before an attack match.
- **Boons** in all 18 acts: nothing locked is ever offered, and none is offered twice in one pick. Checked too: the Deck, a shop, Room in the Seams, and an elite whose keepsake is already held.
- **On the real page** (`node tools/audit.js tools/audit/runaways.js "" 1`): eleven fights drawn, alone and beside somebody, with the charms worn. No error in any frame. All 7,253 sounds play, and the new ones are as loud as the Quickscale's.
- **Drawn and looked at**: every move, arrival, dodge and fall, each animal in its own area, the five charms' effects and the ten item pictures.

Found on the way and fixed: the crab was digging in open water in act 16, so it stays on the sand. The note about a keepsake you already have used to replace the line with the gold; now it's under it. And the Archive only knew acts 1 to 9 (js/town.js `bookActs`), so no enemy of areas 4 to 6 said where it lives, and all of them were sorted into one heap at the end.
