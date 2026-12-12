# 35 · Boons that change how you play (2026-12-09)

You said, after playing to the second boss: "I think the boons could be a little bit better adjusted, just more fun
overall." Then: "run through them."

## What's wrong now

There are 45 boons. Almost all of them are a number in a sentence: "+25%", "+2 Focus", "heals 3%". That makes them:
- **invisible.** After the pick, nothing on screen is different. You only know you took it by reading the list.
- **interchangeable.** Three "+%" cards in a row aren't a choice, they're a sum.
- **dead ends.** A boon you own is never offered again, so there's nothing to build toward.

What makes a boon fun in the games this one learns from (Hades, Slay the Spire, Expedition 33's Pictos) is that
the moment you take it, a move you already know **does something new that you can see**, and a second pick can
**build on the first**.

## The changes

### 1. Signature boons: a move does something new
Three for each fighter. Each one changes one of their moves, with its own effect on screen. The old "+%" boons
for that fighter stay, as the common picks.

| Fighter | Boon | What it does |
|---|---|---|
| Hero | **Burning Ground** | His attack's last cut leaves fire on the ground under the enemy. An enemy that starts its turn on it gets Burn. |
| Hero | **Return Cut** | A clean counter is followed at once by a second, free cut. |
| Hero | **Flare** | When all three cuts of his attack are clean, the last one bursts and hits every enemy for a third of the damage. |
| Mage | **Overflow** | A spell with every key clean casts a smaller copy at another enemy. |
| Mage | **Brittle** | Frost spells leave Chill. The next physical hit on a chilled enemy shatters it for extra damage. |
| Mage | **Spring Rain** | Her water spells also heal the fighter with the lowest HP. |
| Duelist | **Riposte Step** | A dodge in time leaves a Mark on the attacker. |
| Duelist | **Encore** | If a finisher knocks an enemy out, the Marks left over jump to the next enemy. |
| Duelist | **Afterimage** | His string's last cut is repeated by a copy of him for half damage. |
| Archer | **Ricochet** | A perfect release bounces to a second enemy. |
| Archer | **Pinned** | A clean Pinning Shot pushes the enemy's next turn back. |
| Archer | **Fire Arrows** | Her shots set Burn on an enemy the hero hit last turn. |
| Healer | **Ringing Note** | A clean song also hits the enemy in front for a small amount. |
| Healer | **Overflowing Cup** | Healing past full HP becomes a shield. |
| Healer | **Bell Toll** | Her third song in a fight rings for everyone: all get 1 Focus. |

### 2. Pick it again to make it stronger
A boon you own can be offered again. Taking it again raises it a level (I, II, III), with the number said plainly
("Burning Ground II: the fire lasts 2 turns"). The card shows its level as pips. So a run builds toward something.

### 3. Pair boons
When two fighters each own a signature boon of matching kinds, a **pair boon** can come up, with both their faces on
the card. Examples:
- **Steam** (hero fire + mage water): water on a burning enemy bursts into steam that hits every enemy.
- **Hunting Mark** (duelist Marks + archer): her arrows count as a Mark on enemies he has marked.
- **Lantern Fire** (hero + healer): her heals also give the hero 1 Heat.

### 4. The pick screen shows what it does
- The card names what changes and on which move, in the plain-words rule.
- The fighter it's for does a short pose on the card when it's selected.
- A signature boon has a gold edge, a pair boon has both fighters' colours.

### 5. Trim
Retire boons nobody can feel: Tailwind (Haste +1 turn), Pilgrim's Purse (shop -20%), Layered Wards (+33% wards).
Their room goes to the new ones.

## Build order
1. Levels for boons (section 2), since every later boon uses them.
2. The hero's three and the mage's three, with their effects. Films of each.
3. The other three fighters.
4. Pair boons.
5. The pick screen.
6. Balance with tools/area1bal.js and tools/area2bal.js, and the autopilot taught to value them.
