# Stats, equipment, the party, light story and events · proposal (2026-12-04)

A proposal for the user to decide on. Nothing here is built.

**Sections 1 and 2 (stats and equipment) are replaced by `03-stats-v2.md`.** The user asked for
scaling numbers, magic, speed-costed moves and a weapon, armor and charm. Sections 3 to 5 still stand.

The user asked: "can we make it so that there are random events that appear too? eventually i want
there to be 3 party members too, as you unlock them. I want there to be a light story but nothing you
need to focus on - but maybe a reason for unlocking party members/upgrading yourself. ... Let's think
about how stats and the like work first, though. For a game like this, what kind of stats would be
good? Should we do equipment?"

Starting points:

- Pillar 1 is that every turn is played with the hands.
- Section 4 says "skill is tested, not stats", and that gear is crafted, never dropped by luck.
- Today every number is fixed:
  - the hero has 60 health and speed 12;
  - his blows deal 4 to 9 and enemy blows 8 to 22;
  - boons change them for one run.

---

## 1. Stats

### The rule that shapes everything: no luck stats

In a game where timing is the skill, a stat that rolls dice fights the player's hands. That rules out
crit chance, evasion and accuracy. Two jobs those stats usually do are already done by play:

- **The clean press is your critical hit.** It already deals 1.5 times damage, earns Focus and builds
  stagger.
- **The perfect block is your evasion,** and it is better: no damage, and toward a counter.

So no stat adds randomness. Every stat either makes good play hit harder or makes mistakes cheaper,
never the other way round.

### Four stats per hero, small numbers

| Stat | What it does | Range |
|---|---|---|
| **Health** | How much damage the hero can take | 40 to 90 |
| **Power** | Added to every blow the hero lands, before the timing multiplier | 0 to 4 |
| **Guard** | Taken off every enemy blow that isn't blocked perfectly (never below 1) | 0 to 4 |
| **Speed** | How often the hero acts; the turn strip shows it | 8 to 14 |

Why these four:

- **Power is added per blow, not as a percentage.**
  - +1 on a 5-damage cut is +20%, so a small number is felt.
  - Multi-blow moves and the three-cut chain gain the most, which favours playing them out cleanly.
  - On a clean press it is multiplied too, so better hands get more out of it.
- **Guard only helps when you slip.** A perfect block already takes nothing, and a good block takes
  half. Guard comes off whatever is left, so it softens mistakes and is worth nothing to a perfect
  player. This is exactly section 4's "levels make mistakes cheaper, never pointless".
- **Speed is the stat you can see.** The turn strip already exists, so a faster hero visibly gets more
  turns.
- **Health** needs no explaining.

Four numbers fit on one line of the party panel and can each be compared at a glance.

### Shared by the party: Focus

- Focus stays one pool for the party (section 3): up to 8, starting at 2. (Changed in v0.16.0: each
  hero has their own, docs/plan/06.)
- Boons and gear change how much you start with and how you earn it. It is not a per-hero stat.

### Deliberately not stats

These are game rules, so they are left alone:

- the timing windows themselves;
- stagger strength;
- the counter's damage;
- Focus costs.

Boons and gear may bend them in small, named ways (the Breaker boon already does). One exception may
be worth having: a rare charm that widens the good window a little, as an accessibility aid.

### Each hero is a kit first, numbers second

- **The hero (striker):** fast, high Power, low Guard, presses.
- **Party member 2:** for example a heavy defender, high Guard and slow, whose kit is holds and
  counters.
- **Party member 3:** for example a ranged caster with low Health, whose kit is rhythm strings.

That matches section 3, where each hero leans on a different kind of press.

### Enemies use the same four

Enemies get Health, Power (their blow damage), Guard and Speed, plus their stagger gauge.

- An armoured enemy has Guard 2. Your weak hits barely scratch it, so you break it with stagger
  instead.
- That gives each enemy a reason to be fought differently without adding a new rule.

### Maybe: weak points

The party could have one element each: ember for the hero, and something for each of the others.
Some enemies take **double stagger** from one element. It makes "who attacks whom" a real choice once
there are three heroes. It only touches stagger, never damage, so it stays readable. Decide when
party member 2 is designed.

---

## 2. Equipment

### Recommendation: yes, but only as lasting gear, and only two pieces each

- **Inside a run, boons are the gear.** Adding weapon drops too would be two systems doing one job,
  and a menu to manage between every fight.
- **Between runs, each hero has two pieces:**
  - **a weapon**, which raises Power and later Speed;
  - **a charm**, which raises Health and Guard.
- **Gear is forged at the home base,** never found by luck (section 4). The materials come from runs,
  failed runs included:
  - trophies from elites and bosses;
  - **embers**, a currency kept between runs.

  This is the reason to keep playing after a lost run.
- **Each forging step gives a small stat rise.** Every few steps also give a **technique**, which
  changes how a move plays rather than its numbers. For example:
  - the chain gets a fourth cut;
  - a counter strikes every enemy;
  - a held skill can be held one beat longer for more.

  Techniques are the "talents" of section 4, folded into gear so there is one system, not three.
- **Gear changes how the hero looks.** A new blade shape, glow and trim, as the plan already wants.

### What this replaces

- **Levels:** none. A roguelike run doesn't level characters. Lasting growth comes from the forge.
- **Talent trees:** none. They become the forge's techniques.
- **Items in fights:** kept out for now. Health is managed between fights: rests, the shop's mending,
  Field Dressing. Items can come later as a boon or an event reward.

### What carries between runs

| Kept | Lost when a run ends |
|---|---|
| Heroes unlocked, gear and its techniques, ultimates learned, embers, story seen | Health, gold, boons, the run's map |

---

## 3. The party of three, unlocked over time

- **Runs start with the hero alone.** Party member 2 joins after the first story milestone, and
  member 3 after the second. Once unlocked, a hero comes on every run. The party is chosen at the base
  only if more than three ever exist.
- **A fight with three heroes:**
  - the turn strip already handles any number of fighters;
  - the command menu opens by whichever hero is acting;
  - an enemy blow aims at one hero, and you guard or dodge for that hero;
  - a sweeping move is answered with one press for the party (section 3).
- **Each hero learns ultimates from the story or the forge.** Ultimates stay keyed QWER cutscenes.

---

## 4. A light story, as a reason to go on

Kept in small doses, Hades-style: a few lines at the base after a run, a recurring stranger met in
events, and one line from a boss. Nothing to read at length. Two ingredients:

1. **Why the runs happen:** a place the hero keeps setting out from, and something at the end of the
   road he keeps failing to reach.
2. **Why things unlock:** each unlock is a person or object brought back from a run.
   - Party members are met on the road first as **events**: you help, or fight beside, a stranger.
     After a certain number of meetings, or after a certain boss, they join at the base.
   - The forge is run by someone who also gives the story a voice.

A sketch only (the world and characters are the user's to decide):

> The hero's sword holds a living ember. Fiends pour up the cliff road from a wound in the world,
> and each run is a climb to close it. Each time he falls, the ember carries him back to the camp
> below, a little stronger. The people he saves on the way follow him back.

---

## 5. Random events

### What the study of other games found

The study covered Slay the Spire, FTL, Darkest Dungeon, Hades, Inscryption, Griftlands, Cobalt Core,
Enter the Gungeon and Rogue Legacy.

- **The effect goes on the button,** never only in the story text. Monster Train players missed
  upgrades whose hint was in the prose.
- **No plain "leave".** Slay the Spire 2's events always ask for a real choice. Skipping is allowed,
  but it costs something small or gives something small.
- **Pay in more than health.** Use gold, max health, Focus, boons, a "burden", the map itself, or a
  fight. "Lose X health, get Y" over and over gets dull.
- **Options unlocked by what you own** (FTL's blue options):
  - an option appears only if you carry a certain boon or have a certain party member;
  - it is strong, but not always the best choice.
- **Luck only when chosen.** A forced gamble feels like a slot machine. Let the player choose the
  risk, or tilt the odds with what they own.
- **Skill trials pay in tiers.** Enter the Gungeon's shooting gallery pays more the more you hit, and
  acing it three times unlocks something for good. This is where our timed presses come in.
- **Recurring characters carry the story** in a few lines per meeting (Hades: Sisyphus, Eurydice).
  Each visit gives a small reward; over many runs they unlock a companion.
- **How often:** a "?" stop is usually an event (Slay the Spire about 85%), sometimes a fight, shop or
  treasure, with **a safeguard**: each time one kind doesn't come up, its chance rises. Each event
  appears once per run and has conditions (enough gold, enough health, the right area).

### How events work here

- **A new "?" stop on the map,** two or three per run in the middle rows. Its icon is a sealed scroll,
  and the legend adds it. Odds of what it turns out to be: event 75%, fight 12%, treasure 8%, shop 5%,
  with the safeguard above.
- **An event screen in the same style as the reward screen:**
  - a small pixel picture of the scene;
  - two or three lines of text;
  - two to four choices, each with its effect written on it (gains in gold, costs in red);
  - an option that needs a boon or a party member shows the need in ember and is otherwise hidden.
- **Trials are played on the stage with the fight engine:**
  - you face an object or a stranger instead of a monster;
  - its "blows" are the presses;
  - the result tier (all clean, some misses, mostly missed) decides the reward.

  No new input is needed.
- **A new kind of boon: the burden.** A bad boon, such as "Rusted: start every fight with 1 less
  Focus". Some events give one as the price of something good. A rest can cleanse one instead of
  healing, and the shop can remove one for gold.

### Proposed events (original, built on what this game has)

**Trials, played with the hands:**

1. **The Masked Duelist.** A swordsman bars the road and asks for an exchange.
   - **Accept:** block his five-blow string.
     - All perfect: you counter, he bows, and you get a rare boon.
     - Three or more perfect: a boon.
     - Fewer: you take the blows that land, and he leaves laughing.
   - **[Riposte]:** "Show him your counter first". He yields without a fight, and you get 40 gold.
   - **Refuse:** pay a 15-gold toll.

   He comes back on later runs, and his string gets longer each time. A good candidate for party
   member 2's story.
2. **The Bell Tower.** A cracked bell over the cliffs: ring it in time with its own echo, a
   six-press rhythm you hear before you play it.
   - All clean: +2 Focus at the start of every fight this run.
   - Most clean: heal 20.
   - Badly: the noise brings a Duskwing pack down on you (a fight).
   - **Or:** take the bell's bronze, and get 35 gold and the burden "Ringing Ears" (blocks of the next
     two fights are judged as good at best).
3. **The Cold Anvil.** Temper your blade: three hammer strokes, each timed as the hammer peaks.
   - Three clean: +1 Power for the run.
   - Two clean: +4 max health.
   - Fewer: the blade chips, and you get the burden "Notched" (−1 Power until a rest).
   - **Or:** sell the anvil's scrap for 30 gold.
4. **Rockslide.** Stones come down the cliff road: dodge four, each with its own sound and shadow.
   Each one you miss costs 6 health.
   - Get through cleanly and you find **a hidden path:** pick any stop in the next row, not only the
     linked ones.
   - **Or** go round: the next stop becomes a fight.

**Choices, with a price:**

5. **The Ember Shrine.** Feed the sword's ember.
   - Give 8 max health: a rare boon.
   - Give 40 gold: an ordinary boon.
   - **[Party member]** Let them pray: everyone heals 15.

   The ember says one line of the story each time.
6. **The Drowned Peddler** (near the sea). A waterlogged merchant sells cheap, cursed goods.
   - A rare boon for 25 gold, with a burden attached.
   - Or trade one of your boons for one of a higher tier, if you carry at least two.
7. **The Bookmaker.** A smiling man takes bets on you (it uses the tally shown after a fight).
   - "30 gold says you take no damage next fight": win 90.
   - "20 gold says you land ten clean presses": win 50.
   - **Or** buy a tip: he tells you what the next elite is, and what is under each "?" ahead.

   Skill, not luck: you bet on your own hands.
8. **The Nest.** Young fiends asleep in the rocks.
   - Smash it: a fight with a small pack, and extra gold.
   - Steal an egg: a boon that does nothing for two fights, then **hatches** into a rare one.
   - Creep past: take 5 damage from a waking one.
9. **The Old Sparring Master.** A retired fighter offers to show you one of this area's monsters'
   strings, slowed down, with the moment of each blow marked: a practice round with no damage.
   - **Study it:** blocks against that monster are judged a little more generously this run.
   - Pay 20 gold: study two.
   - Spar instead: heal to full, but start the next fight with no Focus.

   Of all the events, this one helps most with the thing the game is about: learning patterns.
10. **The Cartographer.** Pay 25 gold to turn one stop ahead into a rest, or into an elite. Or reveal
    every "?" on the map.
11. **The River Ford.** The river (drawn on the map) crosses the road.
    - Wade: lose 8 health.
    - Leap the stones: three timed presses. A miss costs 5 health.
    - **[Party member 2]** They hold the rope: cross safely, and everyone gets +2 max health.
12. **Hot Springs.** Bathe and heal 25, but the next fight starts with no Focus. Or bottle the water:
    the next rest heals double.
13. **Where You Fell.** This appears only on the row where your last run ended. Your old sword-mark
    is in the stone, and the boon you held longest last time is lying there.
    - Take it back: you get the boon, and lose 10 max health.
    - Leave it as a marker: from now on the forge pays 20 more embers for this run.

**The start of every run:** the ember offers one of three blessings:

- a small sure one;
- a big one with a burden;
- a swap of a random boon.

The offer is better if the last run reached the boss. This is also where the story speaks each run,
in one or two lines.

### Party members met on the road

- Each of the two future party members has a short line of **recurring events:** three meetings,
  over different runs.
  - At the first, you help them in a fight: they fight beside you as a guest for that one fight.
  - At the second, they ask something of you.
  - At the third, they come back to the camp with you, unlocked for good.
- The Masked Duelist could be one of them, and the other could be found in the Nest or at the Ford.
  Who they are is the user's to decide.

### Suggested order to build

1. The "?" stop, its odds and safeguard, the event screen, the burden.
2. Four events to prove it out:
   - one trial on the fight engine (the Masked Duelist or the Cold Anvil);
   - the Ember Shrine;
   - the Bookmaker;
   - Hot Springs.
3. The rest of the events. The party member lines wait until party member 2 is designed.
