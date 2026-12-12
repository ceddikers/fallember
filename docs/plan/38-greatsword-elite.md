# Plan 38: the greatsword elite of the Ember Hills (2026-12-10)

The user's idea: one of the ash people, a man who carries a greatsword across his shoulders, with an aura of ash
around him that can be electrically charged. Drawn as three looks (docs/look/foes/greatsword-looks.png). The user
liked A (the Pilgrim) and B (the Stormborne), and kept him for the Ember Hills. This plan builds him as look A,
the ember one, because the Ember Hills are fire country. B stays possible: only the colours and the head change.

Working name: **the Ash Pilgrim** (the user names everyone; this is a stand-in).

Approved by the user 2026-12-12 ("Keep both": him and the stronger ash). His sounds are unheard.

## As built (2026-12-12; where this differs from the plan below, this is right)

js/foes/pilgrim-moves.js (kit), pilgrim.js (body, sword, poses), pilgrim-fx.js (effects, sounds, entrance, fall).
In ACTS[6]'s elite pool, and so in the hand-set first trip. tools/film.html takes `&ash=0..3` for his cloud.

- **Numbers:** HP 8,200 · STR 80 · MAG 70 (the plan's were too easy: 28 of 30 won at 40% timing; now 16 of 30, as the
  Ember Smith is). 60%: 29 of 30. 80%: 30 of 30.
- **Landings:** Drop 1.6 · Mill 1.5, 1.98, 2.56 in random order · Yoke Spin 1.4, 1.82, 2.2, all on one fighter · Grave
  Marker 1.4 and 2.8 · Grind 1.9 · Shake Off 1.6, 2.1, 2.6 · Dirty Thunder 1.9, 2.4, 2.9 · The Long Road 2.3, 3.2, 4.1.
- **Yoke Spin** hits one fighter three times (the user wants mostly single-target moves).
- **Millwheel** is swung from one spot; whoever the sword can't reach is hit by a sheet of hot ash thrown off its edge.
- **After The Long Road** the storm stays in the sword (violet crack, violet trails), but it still goes back on his shoulders.
- **Entrance:** he walks in bowed under the sword, stops, the ash comes off him, he looks up. **Fall:** he plants the
  sword, kneels behind it, bows his head and blows away as ash. The sword stays standing.

## Where he stands

Area 2, act 3 (the Ember Hills), one of the act's elites, beside the plan 25 three. He is one of the ash people who
walk the road between the braziers. He doesn't serve the dragon. He walks to it, carrying a sword big enough to kill
it, and he has been walking for a long time. The party is in his way.

## Numbers

HP 6,800 [17,000] · STR 70 [203] · MAG 60 · DEF 26 · RES 18 · SPD 22 · stagger 50. Weak: water. Resists: fire.
Slow and heavy. He hits harder than anything else in the act, and he acts less often than anything else in it.

## His rule: the ash cloud

He carries a cloud of ash with him. Real ash clouds make their own lightning, and his does too.

- **Ash (0 to 3, shown as icons and as the cloud round him).** He gains 1 Ash at the end of each of his turns, and
  1 more each time a fire move hits him (he feeds on fire, and the hero is fire).
- **Each Ash makes him take 10% less damage.** The cloud eats the blows.
- **At 3 Ash the cloud is charged.** Sparks run through it and it hums. His next attack becomes **Dirty Thunder**
  (below), and then his Ash drops to 0.
- **Clearing it:**
  - A wind move blows all the Ash away (the mage's wind spells, the Storm Dancer's wind does it too if she is there).
  - A water move takes 2 Ash and the charge.
  - Breaking his stagger knocks all the Ash off him.
- **The question it asks:** don't hit him with fire, and clear the cloud before it charges. The hero's fire becomes a
  choice instead of the obvious move.

## How he moves

He is heavy, and the sword is heavier. Every swing starts with getting the sword off his shoulders, and that takes
time, which is the tell. Between moves the sword goes back up on his shoulders, wrists hooked over it like a yoke.
Idle: he shifts the weight from one shoulder to the other, and ash falls off him when he does.
Sounds: the blade grinding on his shoulder plates, a long hum when the cloud charges, thunder that sounds wrong.

## His moves

| # | Move | How it moves | Effects | Lands at, and the tell | Damage, and if not blocked |
|---|---|---|---|---|---|
| 1 | **Shoulder Drop** (physical, one) | He walks up, rolls the blade forward off his shoulders over his head, and lets it fall. He barely swings it: the weight does the work | The blade hits the floor past them and the floor cracks in a line | 1.60. Tell: the sword tips forward off his shoulders | 1.3 (520) |
| 2 | **Millwheel** (physical, the row) | He winds the blade back low behind him, then sweeps it flat at hip height with his whole body, turning all the way round so his back shows, and puts it back on his shoulders | A wide flat trail of ember and ash at hip height, through each fighter in turn | 1.50, 1.85, 2.20 | 0.5 each (200) |
| 3 | **Yoke Spin** (physical, each of them) | Sword across his shoulders, arms hooked over it, he spins and walks through the row. The two ends of the blade whirl like a propeller | Two rings of ash, one from each end, and the ground scraped in a spiral | 1.40, 1.80, 2.20 | 0.4 each (160). Gains 1 Ash |
| 4 | **Grave Marker** (physical, one) | He throws the sword. It turns end over end and sticks in the ground in front of them. He walks up to it, takes the grip with both hands, and rips it out up through them | The throw, the sword standing and swaying, then a rising cut with the ground torn open | 1.30 (it lands), 2.60 (he rips it out) | 0.4 (160), 1.1 (440) |
| 5 | **Ember Grind** (physical and fire, one) | He drags the tip along the ground toward them until it glows white, then cuts upward | A line of sparks along the floor, a glowing tip, a rising arc of fire | 1.80. Tell: the tip goes white 0.3 s before | 0.9 + mag 0.4 (420). Leaves a burning place |
| 6 | **Shake Off** (cunning, each of them) | He plants the sword point down, leans on it, and shakes himself like a dog. Ash pours off him in a wave | A rolling wave of grey ash across the stage | 1.50, 1.95, 2.40 | 0.2 each (80). Blind 1. Gains 1 Ash |
| 7 | **Dirty Thunder** (storm, each of them; at 3 Ash, takes the place of his next attack) | He lifts the sword straight up over his head into the cloud. The cloud flashes, lightning comes down into the blade, and he brings it down in front of him. The bolt jumps from the blade to each fighter | Purple-white lightning through grey ash, a ring of light at each fighter | 1.90, 2.30, 2.70. Tell: the cloud lights up from inside 0.5 s before the first | 0.6 + mag 0.4 each (290). Ash back to 0 |
| 8 | **Signature: The Long Road** (once, at 50%) | He stops, takes the sword off his shoulders and holds it two-handed for the first time. The cloud goes down into the blade. Then he walks the whole row, one heavy cut on each fighter, no turning back | Every cut leaves lightning standing in the ground behind him | 1.80, 2.60, 3.40 | 0.8 each (320). After it, he keeps the sword in his hands: faster (SPD +6), and Ash can't go above 2, so no more Dirty Thunder. The second half is a quicker, cleaner fight |

**Mind:** Shoulder Drop and Millwheel most. Grave Marker at whoever has the most health. Ember Grind at whoever
stands on no burning place. Shake Off when his Ash is 0. Dirty Thunder whenever he is charged.

**Auto-battle:** uses wind or water on him at 2 Ash; keeps fire moves off him.

## Build order

1. Kit and rule (data and engine): js/foes/pilgrim-moves.js, foe tells, statuses, glossary, auto-battle.
2. Look A as a real sprite: js/foes/pilgrim.js, from tools/knight-concept.js.
3. Every move animated and filmed one by one (docs/look/foes/pilgrim/), the Millwheel first (its swing is the
   one the user already saw).
4. Into the act: ACTS[6] elite pool and the hand-set first run.
