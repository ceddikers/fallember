# Plan 29: the archer's lore, round two

The user, 2026-12-09: lore from "elites bosses and normal enemies that have something unique they do", with new
animations ("dont reuse old animations and create new ones since you have a better idea of what i like").

So only foes with a move nothing else has teach her. A plain biter teaches nothing. She carries four
(LORE_MAX) and picks them at the Gate.

Every lore move follows the same rules:
- It is done her way: drawn and let go on the notch (her press style). A move may have two draws, but never presses
  during a hit.
- It has its own take on the enemy's trick, not a copy of it.
- Its poses and effects are new. No reused draw or loose frames, and no stock rings or bursts in the big moments.
  Effects are drawn at Sable's level.
- What it does besides damage is plain and shown on the move's note.

The four built in v0.44.0 stay as they are: Gore Shot (Tusker), Wingbeat (Duskwing), Stoneskin (Golem) and
Shell Ward (Shell Beast).

## The list

| # | Learned from | She sees | Move | Focus | What it does |
|---|---|---|---|---|---|
| 1 | Sackhead (act 1) | Yo-Yo Roll | **Tether Shot** | 2 | A corded arrow flies past the target and sticks in the ground. Her second draw is the yank: it rips back through the target from behind. Two hits, and the yank can't miss. |
| 2 | Rockjaw (acts 1, 3) | Burrow | **Burrow Shot** | 2 | She shoots straight down into the floor. A ridge runs under the stage, the floor cracks, and the arrow bursts up under the target with the rock. It never misses, and a clean shot Blinds. |
| 3 | Road Ogre (act 1 elite) | Batting Practice | **Pop Fly** | 3 | A low skipping arrow kicks the target up into the air. Her second draw shoots it at the top, and it crashes down. Big stagger, and its next turn comes later. |
| 4 | Mire Stalker (act 2) | Hide in Mist | **Mist Veil** | 2 | An arrow into the floor at her feet bursts into mist, and she sinks into it. Until her next turn, enemies aim at someone else, and her next shot is a critical hit. |
| 5 | White Stag (act 2 elite) | Ghost Tracks | **Ghost Herd** | 3 | The arrow breaks into a herd of pale spirit deer that run through every enemy. A clean shot Slows them. |
| 6 | Frozen Bearer (act 2 boss) | Coffin | **Rime Coffin** | 3 | An arrow of ice. Frost climbs the target from where it hits and shuts it in a coffin. A clean shot Freezes it (no turns; a physical blow shatters it for more). |
| 7 | Thing on the Roof (act 3 elite) | Snatch | **Snare Line** | 2 | A weighted line wraps the target and she hauls it down. One that hangs out of reach is pulled down and stays down for 2 turns; one already on the floor loses time. |
| 8 | Bell Wardens (act 3 elite) | Full Peal | **Knell** | 3 | An arrow with a ringing head. It strikes one enemy, and the ring spreads through them all. A clean shot Silences every enemy. |
| 9 | The Stranger (act 3 boss) | Keeping | **Kept Light** | 3 | An arrow hangs a small lantern over one ally. If they fall, the lantern brings them back (Revive). |
| 10 | Sable (optional boss) | Stopped Second | **Still Second** | 4 | Time stops on her loose. The screen goes grey, and she looses three more arrows into the stopped second. When time starts again, they all land at once, and the target's next turn comes much later. |
| 11 | Storm Kite (area 2, act 2) | Lightning Drop | **Thunderhead** | 3 | An arrow straight up into the clouds. A branching bolt comes down on the target, and a clean shot Stuns it. |

There's no Hunter lore. Her Snatch is too close to the Roof's, and Snare Line covers it. The Rival fights the
hero alone, so the archer never sees him.

Area 2's bosses are still stand-ins, so their lore waits for the real fights.

## Build order

This follows the order she meets them in a run: 1, 2, 3, then 4 to 11. Each one is filmed frame by frame
(tools/mkgif.py, tools/mkstrip.py) before the next one starts, and shown to the user for approval. Each needs:

- its MOVES data and notches, and its LORE entry (with what she says when she has it);
- the auto-battle taught (js/auto.js);
- Analyze and the Archive showing it.

## Built (v0.82.0, 2026-12-09)

The user on Tether Shot: "the animation looks great! keep up new ideas like that please and do the rest", and "the majority of the lore moves should be giving effects". So Tether Shot's haul now Slows, and all ten others were built in one go, each with its own poses and effects (js/plus/archer-lore.js):

| Move | Effect besides damage | How it looks |
|---|---|---|
| Tether Shot | haul Slows 2 turns | knot, shot through, slack cord, winding haul, yank, catch |
| Burrow Shot | never misses; clean Blinds | shot down at her toes, palm on the floor, a ridge runs under the stage, slabs burst up, dust cloud |
| Pop Fly | big stagger, next turn later | skips off the floor twice, kicks it up, it hangs (slow motion), shot from one knee, crashes down |
| Mist Veil | enemies aim at others; next shot crits | shot into the floor at her feet, mist rolls out and climbs round her, stays till she shoots |
| Ghost Herd | every enemy; clean Slows all | the arrow breaks into a herd of spirit deer that gallop through them and leap away |
| Rime Coffin | clean Freezes | breath on the head, crystals hang in its wake, frost lines, ice pillars close into a coffin |
| Snare Line | pulls a hanging foe to the floor 2 turns, else delays | whirled weighted line, wraps it in coils, two drags with her heel set |
| Knell | every enemy; clean Silences all | taps the head (ting), singing shot, the ring hums through each, then stops dead |
| Kept Light | Revive on an ally | spark blown into the head, high arc, a paper lantern drifts down and hangs over them; burns up when used |
| Still Second | four hits, next turn much later | the world goes grey and still, three more arrows hang beside the first, a snap, all land at once |
| Thunderhead | clean Stuns | shot straight up, a storm cloud boils over the target, she brings her arm down, a branching bolt |

Engine: party blows can Slow (slows), pull a foe down (ground), and Mist Veil's veil (enemies pass her over; her next shot crits). tools/loretest.js runs each in a real fight and prints what it did. Verdict pending.
