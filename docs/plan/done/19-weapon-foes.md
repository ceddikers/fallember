# 19 · Foes that carry something (2026-12-07)

**Status, v0.61.0:** the user picked look B, the Sackhead (a wheel on a hook-pole), for act 1, and asked for look A,
the Quarry Ox (a millstone maul), as an enemy of its own too. Both are built and in act 1: js/foes/sackhead*.js,
js/foes/quarryox*.js, notes docs/changelog.md#v0.61.0. v0.62.2: look C, the Old Miller, is the Millstone Man (js/foes/miller*.js, notes docs/changelog.md#v0.62.2),
with moves of his own: Back Drop, Seesaw, Flour Sack, Turn the Stone. The user's direction: the rival's level of cool attacks for
humanoids, without copying his moves, so that even basic enemies are fun to fight. Next: the Eel-Netter (act 2), the
Lamplighter (act 3), then each animal's own-part basic attack.

You sent a chat with your friend. Their points:
- The basic enemies all had the same moves: "attack with face or scratch/punch". That's because they're animals.
- The easy fix is a very specific look: "Big bat man swings with big bat." This works for simple mobs, but not bosses.
- You: "weapons and not body".
- They liked the Shell Beast's moves.

## Where we are
Area 1's eight regular monsters attack like this:

| Monster | Its blows |
|---|---|
| Tusker | gore, charge, rear and stamp, tusk rip |
| Duskwing | rake, dive, flurry, snap |
| Shellback | snap, claw flurry, shell roll, shell slam |
| Rockjaw | head butt, lunge bite, burrow |
| Fogfang | snap, lunge |
| Mire Stalker | talon kicks, wing buffet, spear lunge (its beak) |
| Lantern Moth | wing buffet, dart, lantern drop |
| Mine Crawler | drop bite, fang flurry, rush bite |

Your friend is right. Out of about 30 blows, about 20 are a bite, a claw or a head. Area 2 (jackal, beetle, ram, kite,
whelp) has the same problem. The bosses, the rival and the elites don't. They each carry something or have a trick.

## What I'll do

### 1. One new foe per act that carries a weapon
Each one has a single big thing that is the whole design: a "big bat man". The weapon says what it does before it
swings, and every move is that weapon used a different way. They are people of the world, not animals. That gives
area 1 a human side it hasn't had: people the wound has bent, and people who serve the stranger.

**Act 1 · plates: the Millstone Man** (stand-in name)
- **The look:** a huge quarry worker, bent nearly double under a millstone on a pole across his shoulders. The stone is
  wider than he is.
- **His moves:**
  - **Grind:** he rolls the stone at you along the ground, and it rolls back to him like a yo-yo.
  - **Toll:** he swings it overhead and down, so the floor jumps under everyone.
  - **Stand Behind:** he sets the stone on its edge in front of him, as a plate the mage has to break. This fits the
    act's rule.
- **Its fight:** the act 1 lesson again, but with a person behind it.

**Act 2 · mist and dodging: the Eel-Netter**
- **The look:** a thin figure in waders from the Frozen Mere, with a long hooked pole and a weighted net.
- **Her moves:**
  - **Cast Net:** the net catches one fighter and lowers their Evasion. This is the mist act turned around: here, she
    takes your dodging away.
  - **Hook and Drag:** she hooks a fighter from far back and pulls them to the front.
  - **Pole Vault:** she plants the pole and swings both feet into you.

**Act 3 · out of reach and harms: the Lamplighter**
- **The look:** one of the stranger's people, in a long coat. He carries a lamp-pole three times his height, with a
  burning censer swinging on a chain at the top.
- **His moves:**
  - **Censer Swing:** the censer swings wide, hits the whole row and leaves burn.
  - **Lamp-Pole Thrust:** the pole reaches the back row, out of the sword's reach.
  - **Douse:** he snuffs the censer and smoke blinds the field.
- **Its fight:** he ties act 3 to the stranger before the Abbey fight. His waltz shows in how he moves, polite and turning.

Area 2 gets the same: one per act (an ash-rider with a glaive, a lightning-rod bearer, a dragon-cult brazier
carrier). I'll design those when we get to area 2.

### 2. The animals: each one's basic attack uses its own thing
Animals can't hold a bat, but each one has a part that is its weapon. I'll make its basic attack about that, so no two
look alike:

| Monster | Basic attack, from | Basic attack, to |
|---|---|---|
| Tusker | gore | **Tusk Toss:** scoops up a clod of earth and flings it, or hooks you and tosses you over its back |
| Duskwing | rake | **Wing Blade:** the wing's hard edge, used like a scythe in one wide pass |
| Shellback | snap | **Shell Spin:** spins on its back like a top, a buzz-saw at shin height |
| Rockjaw | head butt | **Hammerhead:** neck pulled far back, the stone head swung down like a hammer, cracking the floor |
| Fogfang | snap | **Pack Relay:** the pack passes you between them, each bite from a different side |
| Mire Stalker | talon kicks | (already its spear beak, kept) |
| Lantern Moth | dart | **Lamp Swing:** its glowing lure swung on its feeler like a flail |
| Mine Crawler | drop bite | **Ore Whip:** its tail is crusted with ore, so it whips you with a stone club |

The old bites stay as second moves, so a fight still has one.

### 3. The order
1. Draw the three weapon foes, two or three looks each, for you to pick. The Millstone Man first.
2. Build their moves and put them into the acts' fights.
3. The animals' new basic attacks, one at a time, with GIFs.
4. The auto-battle AI learns each new move, and the playtest notes list what to check.

Names are stand-ins. You name them.

**Status (v0.63.0):** the Road Ogre (kind `ogre`, js/foes/ogre*.js), look A "the Nailed Club", is built and is act 1's
elite in place of the Sparring Golem. Moves: Nail Driver, Wide Swing, Batting Practice, Hammer It In. Not approved yet.
