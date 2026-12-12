# 15 · Kindle: the powered-up state (2026-12-06)

You said: "i want limits something else maybe?" I suggested a powered-up state, like Trance in Final Fantasy IX, in
place of a second big move. You said: "a powered up state could be cool! yeah i wanna do that, but maybe unlock it
at a hard boss battle? for area 2 act 1? or act 2? like its scripted that the hero team loses or something"

"Kindle" is a working name. You name things.

---

## 1. What it is
- **Ultimates stay as they are:** the big move you plan for and pay Focus for.
- **Kindle is the comeback:** it fills when a fight goes badly. When it's full, that fighter flares up for three of
  their turns. Their own moves get stronger and look different. No new command: it starts by itself at the start of
  their turn.

## 2. The gauge
- Each fighter has their own, from 0 to 100, drawn as a thin bar under their health in the party panel.
- **What fills it:**
  - Damage taken: losing all your health's worth fills about 120 (so a hard fight fills it about once).
  - A perfect guard: +6.
  - An ally falling: +25 for everyone still standing.
- It stays full until their next turn, then they kindle. It starts from empty in every fight.
- Kindled, the gauge drains one third each turn; when it's gone, they go back to normal.

## 3. What each fighter's Kindle does
Each changes how that fighter plays, not just their numbers.

| Who | Kindled |
|---|---|
| Hero | Every cut is fire: +30% damage, and a clean press sets the target burning. |
| Mage | Spells cost no Focus, and hit 25% harder. |
| Archer | Every arrow goes through: a hit on one enemy also hits each other enemy for half. |
| Duelist | Every cut in time leaves one more Mark. |
| Healer | Every mend reaches the whole party. |

All five: a light in their colour around them, motes rising off them, their sprite lit a little brighter, and the
word KINDLED with their name when it starts (a short zoom onto them, then their line).

## 4. When it's unlocked: area 2, act 2, the hunter's nest
**Why act 2, not act 1:** act 1's boss is the rival's second duel, which plan 12 wants even. The mother Duskwing at
her nest is the hard fight with a history: she has kept score on her body since area 1.

**How the fight goes:**
1. **Stage 1, the storm:** she fights on her own ground, in her storm, and it's built to be lost. Her blows grow
   each round and her storm keeps the party's turns back. Playing well makes it last longer, not end differently.
2. **The fall:** the last of the party drops. The screen goes still. No "run over".
3. **The ember speaks:** the voice from the hero's sword (plan 12, "the ember speaks") says one word. Each fallen
   fighter's gauge fills where they lie, one after another, in their own colour.
4. **They get up kindled,** all five, at half health.
5. **Stage 2:** the same fight, now winnable, with Kindle explained in one line as it starts ("Kindled: your moves
   are stronger for three turns").
6. After it, Kindle is part of every fight (`Bank.story.kindle`).

**The rule this breaks on purpose:** a lost boss fight ends the run. This one is scripted: stage 1 can't end the
run, and stage 2 is a normal fight with the normal rule.

## 5. What gets built now, and what waits
- **Now:** the gauge, the state, each fighter's Kindle, the look, the auto-battle using it, and a switch to test it
  (`Bank.story.kindle`, or `&kindle=1` on the test pages). Until the unlock, none of it shows in play.
- **With area 2:** the hunter's nest fight, its scripted stage 1, and the scene.
