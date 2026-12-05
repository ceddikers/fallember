# Stats v2: scaling numbers, magic, speed-costed moves, weapon/armor/charm · proposal (2026-12-04)

**Updated by `04-crits-items-crafting-town.md`:** Technique is replaced by CRIT and CDMG, moves scale
on STR and MAG (hybrids too), gear is only crafted (never found whole, apart from rare relics), and
there are five rarities. Where the two files differ, 04 wins.

This replaces sections 1 and 2 of `02-stats-gear-party-events.md`. The rest of that file (the
party, the story, the events) still stands. Nothing here is built yet.

The user: "I'd like the numbers for damage to scale a bit, so i dont wanna keep it at 0-4. can we
design a better system? eventually, id like to add magic, too! ... i do like the idea of just going
into runs with a weapon, armor, and a charm. each having its own special effect, maybe rarities? ...
i like speed affecting it like FFX dynamic turn order, where even certain moves have a speed attached
to them and if you click them, you can see how your turn order will changed. a heavy, strong move will
cost more "speed" than a, well, fast slash which could even have a side effect of speeding you up."

---

## 1. Scale: hundreds, growing to thousands

Health is in the hundreds, and hits do tens to hundreds. Numbers roughly double from one area to the
next, so growth is felt. The model in section 8 keeps fights as long as they are today: about three
clean chains for a Tusker.

## 2. Seven stats

| Stat | What it does | Hero at the start |
|---|---|---|
| **HP** | Health | 520 |
| **STR** (Strength) | Physical damage: the sword, the chain, counters | 30 |
| **MAG** (Magic) | Spell damage and healing | 14 |
| **DEF** (Defense) | Cuts physical damage taken | 20 |
| **RES** (Resistance) | Cuts magic damage taken | 12 |
| **SPD** (Speed) | How often you act (section 4) | 24 |
| **TEC** (Technique) | How much good timing pays (below) | 10 |

- **No luck stats** (no crit chance, evasion or accuracy). The clean press is the crit, and the
  perfect block is the evasion. Nothing is left to dice.
- **TEC is this game's own stat.** It raises what your hands earn:
  - the clean-press multiplier (×1.5 plus TEC ÷ 100, so ×1.6 at the start and ×1.8 later);
  - counter damage;
  - the stagger from clean presses.

  It is worth nothing to a player who never presses cleanly, and a lot to one who does.
- Each hero has their own spread. The hero is high in STR and SPD and low in MAG and RES. A future
  mage is the reverse.

## 3. Damage

```
physical blow = power x STR x 3 x 100 / (100 + target DEF) x timing x element x broken
magic blow    = power x MAG x 3 x 100 / (100 + target RES) x timing x element x broken
```

- **power:** set by the move, per blow. The chain's cuts are 1.0, 1.0 and 1.6; a big skill blow might
  be 2.5. It replaces today's fixed damage numbers.
- **DEF and RES never make you immune.** 100 DEF halves physical damage, and 300 takes it to a
  quarter. Every point helps less than the one before, so no build breaks the game.
- **timing:** clean ×(1.5 + TEC÷100), good ×1, miss ×0.5 (as today, plus TEC).
- **element:** ×1.5 against a weakness, ×0.5 against a resistance, ×1 otherwise. A weakness also
  fills stagger twice as fast.
- **broken:** ×1.5 while the enemy is broken (as today).
- **Your blocks:** a perfect block takes 0, a good block half, a miss all of it. DEF or RES applies
  first. Brace halves it again.
- No random spread: the same press against the same enemy always deals the same number, so you can
  learn the game by its numbers.

## 4. Speed and turn order (FFX style)

The engine already works this way. Each fighter's next turn comes after `100 ÷ SPD × the move's
delay`, and the turn strip already shows where your next turn would fall as you choose. What's new is
making it a visible part of every choice.

- **Every move has a speed class**, shown on its menu row as a small hourglass with 1 to 5 grains:

| Class | Delay | Example |
|---|---|---|
| **Swift** | ×0.6 | Quick Slash: a light cut that can haste you |
| **Quick** | ×0.8 | Brace |
| **Normal** | ×1.0 | The three-cut chain |
| **Heavy** | ×1.4 | Rising Ember |
| **Crushing** | ×1.8 | Heartfire, a heavy cleave |

- **When you highlight a move,** the turn strip shows it:
  - a ghost of your portrait slides to where your next turn would land;
  - enemies who would now act before you flash;
  - the hourglass on the row shows the cost.

  You read the cost of a move before you commit.
- **Turn effects:**
  - **Haste** (your delays ×0.7 for a few turns);
  - **Slow** (×1.4);
  - **Delay strike** (pushes the target's next turn back).
- **The timing decides how strong the effect is.** A clean Quick Slash gives 2 turns of Haste, a good
  one 1, a miss none. A clean Delay strike pushes further. Speed is in your hands too.
- **Enemies have speed classes,** and the strip shows them. The Duskwing is quick. The golem's smash is
  crushing, so it acts rarely, and you see its next big turn coming a long way off.

## 5. Magic

- Spells use MAG against RES, and elements (proposed: Fire, Frost, Storm, Light, plus non-elemental).
  Enemies have weaknesses and resistances, learned by trying (shown as "?" until found, as in
  Octopath).
- **Spells cost Focus,** like skills. One shared pool keeps timing at the heart: clean play pays for
  magic too. No separate MP.
- **Spells are cast with a short QWER sequence** (2 to 4 keys, a beat apart), like the keyed ultimate
  you approved ("legend of dragoon style"). Every key in time gives full power; a slip weakens the
  spell. That makes magic its own kind of input, different from the sword's presses.
- **The hero's ember moves are physical and fire.** They use STR but carry the Fire element, so they
  get double stagger against enemies weak to fire. Party member 2 or 3 would be the true mage.

## 6. Weapon, armor, charm

**You go into a run with three pieces:** a weapon, an armor and a charm, chosen at the camp from what
you own.

- **Weapon:** STR or MAG, sometimes TEC or SPD, and a special effect on attacks.
- **Armor:** HP, DEF and RES, and a special effect on defence.
- **Charm:** SPD, TEC or Focus, and a special effect on tempo, Focus or the run.

**Rarity, shown by colour and gem count** (the colours are the interface's own):

| Rarity | Gems | Stats | Special |
|---|---|---|---|
| Common | 1, cream | small | none, or a small one |
| Rare | 2, ember | medium | one effect |
| Epic | 3, gold | large | one strong effect |
| Legendary | 4, white-hot | large | a unique effect that changes how you play |

**Where gear comes from, and why you keep playing:**

- **During a run** you find gear: elites, the boss, treasure and events. You can put it on at once.
- **When the run ends, you keep what you found.** All of it if you beat the boss, one piece of your
  choice if you fell.
- **At the camp's forge,** spare pieces break down into embers. Embers temper a piece from +1 to +5
  (more stats each step), so a favourite common sword can stay useful.

**Examples of special effects:**

- **Weapons:**
  - **Ashen Blade** (rare): clean presses scorch, and the enemy takes 5% of the damage again on its
    turn.
  - **Twinfang** (epic): the chain gains a fourth cut.
  - **Heartwood Staff** (rare): spells in time restore 1 Focus.
  - **Last Light** (legendary): Last Ember can be cast twice per fight.
- **Armor:**
  - **Bastion Coat** (rare): perfect blocks restore 2% HP.
  - **Mirror Mail** (epic): a counter also reflects the blow's damage.
  - **Windrunner Leathers** (rare): dodges in time give Haste for 1 turn.
- **Charms:**
  - **Hourglass Charm** (rare): Swift moves cost ×0.5 instead of ×0.6.
  - **Ember Locket** (epic): start every fight with 4 Focus.
  - **Tuning Fork** (rare): TEC +12.
  - **Gambler's Die** (legendary): turns can't be previewed, but every clean press gives +1 Focus.

## 7. Boons in the new numbers

Boons stay as the run's own upgrades, retuned to the new scale:

- Whetstone: STR +4.
- Iron Lungs: HP +80, and heal 80.
- Steady Stance: a good block lets through a quarter, not half.

Some become speed boons, such as "Swift moves give Haste on a good press too".

## 8. The model: today against the proposal

Example stats: the hero as in section 2, and Tusker HP 1500, STR 36, DEF 15.

| Point in a run | Hero | A Tusker takes | It hits you for |
|---|---|---|---|
| **Today** | 60 HP | 2.8 clean chains | gore 15% of HP |
| **Run start** (common gear) | 580 HP, STR 36, TEC 10 | cut 94, clean 150; **2.8** clean chains | gore 86 (15%), charge 120 (21%) |
| **Late in area 1** (rare weapon, 3 boons) | 700 HP, STR 52, TEC 20 | cut 136, clean 231; **1.8** chains | gore 82 (12%) |
| **Area 2** (epic gear, 6 boons; enemies ×1.7) | 860 HP, STR 74, TEC 30 | cut 176, clean 317; **2.2** chains | gore 129 (15%) |

- The elite golem: 8.6 clean chains at the start (today about 7). It smashes for 28% of your HP.
- The Duskwing: 1.2 chains, and it hits for 10%.
- (Script: `node statmodel.js` in the session scratchpad. It goes into `tools/` when this is built.)

## 9. Questions for the user

1. **Seven stats** (HP, STR, MAG, DEF, RES, SPD, TEC): right, or too many?
2. **Magic cast by short QWER sequences** and paid with Focus: does that fit what you imagine?
3. **Gear kept after a run:** everything found on a win, one piece on a loss. Too generous, or too
   harsh?
4. **Four rarities** (common, rare, epic, legendary): yes?

## 10. Building it, once approved

1. **Stats and the formula in the engine:**
   - each kit gets the seven stats;
   - moves get `power` instead of `dmg`;
   - enemies get stats;
   - the bot fights confirm that fight lengths match the model.
2. **Speed classes** on every move, the hourglass on the menu, the turn strip's preview, Haste, Slow
   and Delay strike, and a Quick Slash skill.
3. **Gear:** data for the three slots, rarity, effects as fight rules; a loadout screen at the start
   of a run; gear found in runs. The forge comes later, with the camp.
4. **Magic:** waits for the first mage party member.
