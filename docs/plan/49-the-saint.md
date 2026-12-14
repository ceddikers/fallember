# Plan 49. The Saint

2026-12-13. The user picked her off One Wing's second sheet ("i love B and C ... change C a bit so it's like.. shes different than B"), then:
"start building that other character now", and "my goal is for them to have a fusion boss later" (plan 50). So she is built as the other half of
the Shrouded Man (plan 48): he is the night, she is the moon.

| | The Shrouded Man | The Saint |
|---|---|---|
| Colour | night, one rose light | black and midnight blue, ivory moon and hair, gold light, wine-red lining |
| Body | wrapped up, one eye showing | open and upright, nothing hidden but her eyes |
| Moving | always on his way somewhere | stands still and moves a finger; the blade does the rest. When she does go, she goes inside it |
| Weapon | a sword in five pieces | one crescent blade as tall as she is, with five phases |
| Words | two in the whole fight | soft, kind and sure of herself. She thinks she is helping |
| Full power | everything goes black | she takes you up to the moon |

## 1. Looks (round two: **B, the Moonblade**, picked 2026-12-13, "Build B")

Round one (pale striped robes, `saint-looks.png`, `tools/saint-concept.js`): "can you try some new designs, less.. bad looking? lol". The
picture she was picked from is nearly black with a few sharp lights, and the redraw had lost that.

Round two: `docs/look/foes/one-wing/saint-looks-2.png`, `tools/saint-concept2.js` (kinds `stA`, `stB`, `stC`; an `s` on the end is full power).
Dark and slim, folds and locks placed one by one, no texture, the moon a blade of ivory.

- **A, the Night Robe:** the picked picture without his wing and sword.
- **B, the Moonblade:** blindfolded, long coat, long legs, standing inside a crescent blade as tall as she is. My pick.
- **C, the Horned Moon:** she wears the moon like horns, with a black veil.

She is dark like him now, so what sets her apart is the ivory moon and hair against his black, and that he is wrapped up and she is not.
With B picked, she may move: "never leaves her place" is gone, and the sleeve moves with it (she has no long sleeves).

## 2. Her rule: the gift

She takes the halo from behind her head and puts it on one of you.

- The one wearing it deals 50% more and heals a little on each of their turns.
- Each turn they take fills the moon by one step: new, thin, half, nearly full, full.
- When it is full she takes it back, through them: **Give It Back**, the hardest blow she has.
- Brace, or swap the wearer out, and it moves to the next fighter with the moon as full as it was.
- While one of you has it she is bare-headed and takes 25% more.

The question it asks: how long do you keep a gift you know has to be paid for, and who is holding it when it's due? It shows over the
fighter's own head. It also has an icon with the turns left, for the tips and Analyze.

**Built 2026-12-13; accepted ("Yes, build her 2nd half").** The state is `F.saiHalo = { s, w, n }` in `saint-moves.js`; everything drawn is in `saint-halo.js`.

- **Wear This** (her third turn, then again three turns after she has it back): she draws a finger down the edge of the blade, the light comes
  off it as a ring, and she sends it to whoever has the least HP. Her blade is dark until it is hers again.
- The wearer: 50% more damage, 5% of max HP back after each of their turns, and each of those turns fills it one step, four in all.
- Brace passes it to whoever goes next; a swap passes it to the one coming in. If the wearer falls it goes home and nobody is hit.
- A well-timed press blocks Give It Back like any other blow. Missed, it takes most of a fighter's HP.
- The auto-battle counts the extra damage, and hands a full halo on (Brace or swap) when the wearer couldn't survive the hit.
- Lesson: the archer explains it the first time (`saiHalo` in `js/coach.js`).

Whole fights (`node tools/area2bal.js 12 "The Saint"`, level 14, before the change is built): 7 of 12 won at 80% timing, 1 of 12 at 60%. The
Shrouded Man at the same level: 7 of 12 and 0 of 12.

## 3. Moves before the change (first four built 2026-12-13, verdict pending)

Files: `js/foes/saint-moves.js`, `saint.js` (body), `saint-fx.js` (effects), `saint2-fx.js` (entrance, fall, sounds), `saint-halo.js` (her rule). Films:
`docs/look/foes/saint/`. In the game since 2026-12-13 (section 6).

| Move | What happens | Blows |
|---|---|---|
| **Moonwheel** | She steps inside the blade, holds on by hands and feet, and rolls through one of you. It slows, hangs, and comes back through you. | 2 |
| **Cradle** | The blade slides under one of you, picks them up and rocks them, further each time. Then the two points close. | 3, then 1 heavy |
| **Your Shadow** | The blade goes up behind one of you and is the only light left, so your shadow falls at her feet. She puts a foot on it. | 1 very heavy |
| **Still Water** (signature) | Two fingers to the floor and it is water. The blade goes round under it like a fin, and leaps at each of you in a random order. | 3 (one each) |
| **Give It Back** (built) | She holds out a hand. The halo leaves their head and grows until they are a dark shape in front of it. Her hand shuts, it turns edge on, and it comes home through them. | 1, her hardest |

Dropped: Long Sleeves and One Tear (they belonged to the robed look).

How she comes: the moon comes down out of the dark like a swing, and she is sitting in it. How she falls: to one knee, a hand up for the moon
as it wanes to a hairline and breaks.

## 4. The change (60%) (remade 2026-12-13, approved)

On the first version the user said: "the blindfold coming off and flying away should show it the whole time, make the transformation much
cooler please! full moon could be WAY more cinematic too and cooler, but overall its a cool boss just make it cooler with more attacks and
creative usage of the moon".

**Eyes Open**, no damage, 9.7 s, `js/foes/saint-eyes.js`. The blindfold is on screen from the knot until it leaves over the top of the sky:

1. Both hands go to the knot behind her head. The blade wanes to a line and breaks.
2. The knot gives. She draws the blindfold off and holds it up in the wind (a real ribbon: 26 linked points), then opens her fingers.
3. It blows back across her face, and the picture is her face, close up (`js/foes/saint-face.js`): the band over her eyes, then sliding off them.
4. Eyes shut, then open. There is a moon in each, and it fills from new to full.
5. The camera goes into one eye, and that moon turns out to be the great moon, behind her. The blindfold goes up across it and away.
6. Five small moons come out around her, and her feet no longer touch the floor.

The big pictures (her face, the moons, the stars) are painted a few rows per frame from the start of the fight (`saiJobs`), so nothing stops for them.

## 5. Moves after it (three added and one rebuilt 2026-12-13, approved)

Files: `js/foes/saint-sky.js` (the three new ones), `saint-open.js` (Moonfall, Look at Me, Five Moons), `saint-full.js`. Rules: `saint-moves.js`.

| Move | What happens | Blows |
|---|---|---|
| **In My Hand** (new) | She takes the moon out of the sky between two fingers, looks at it, and flicks it. Each time it bounces off somebody it is bigger. Then it goes back into the hole it left. | 3 |
| **Shadow Play** (new) | She jumps into the moon. Her shadow swings the blade in there, and the cuts land out here. Then the shadow grows until only her head, her eyes and the points of the blade fit. | 2, then 1 on all |
| **Moonbow** (new) | The blade is her bow. Each arrow takes a piece of the moon, with a short, middling or long draw. The last one goes up into the dark moon, lights it, and it rains on everyone. | 3, then 1 on all |
| **Moonfall** | Her blade goes up out of sight and hangs point down over one of you, for a different time each go. Her eyes catch the light just before it drops. | 1 very heavy |
| **Look at Me** | The great moon shuts and opens again as an eye. It looks at one of you, its pupil draws thin, and that slit opens in the air where you stand. | 4 |
| **Five Moons** | The great moon comes apart into five. They light one at a time, in a new order every time, then fall in that order. | 5 |
| **The Full Moon** (once, at 20%) | She lifts a hand. Stones, then all of you, leave the ground, and the ground curves away. In front of a moon as tall as the screen, which has gone dark, she cuts through you five ways, and each cut fills it a step, until everyone is a black shape. Then her, alone in the middle of it. The ground comes back up, you land, and the moon comes down on you. It breaks into huge pieces, and she lifts a hand and they go home. | 5, then 1 on all |

After the change she does the three new ones first, then the other three, each in a random order, before repeating any.

Whole fights, level 14, 28,000 HP: 33 of 60 won at 80% timing, about three and a half minutes each. At 60% timing nobody wins (0 of 12, measured
just before the last damage change). Close to half, as planned.

**How her hits are drawn** (2026-12-13; the user on the second half: "yeah thats great just make sure the impact looks good and not glitchy on
the models of the charactes"). Whoever is hit is always drawn in front of what hits them: cuts, beams, the slit, the breaking moons, the great
moon as it lands, and her as she goes by. Splinters are not drawn over the body (`saiOver`). Up in front of the moon there are no shadows and no
target rings. For every fight: a blow that gets through turns the body red at once, with no white frame first, and its outline stays dark.

## 6. Where she is met (built 2026-12-13, verdict pending)

**Lights Out**, in the Ember Hills (area 2, act 3), on any run after the dragon has been beaten once. The first run that can have her does; after
that, about half of them (her own dice, `QUIET_CHANCE`). Event `saintnight` in `js/quietnight.js`, scene `js/scene-lightsout.js`, place
`js/fields-hillsnight.js` (the Ember Hills painted as they are, then turned to night).

- The party comes in yawning. The braziers go out one by one, and the red goes out of the hills. There are people asleep on the road with a
  blanket over each of them, one of them using a jackal as a pillow.
- Where the hole in the sky was there is a full moon. It empties to a thin crescent with her sitting in it, and comes down to them.
- She put everyone to sleep because they looked tired, and nobody told her you wake people up again. One man has been there since the spring.
- Different from his scene: he talks about nothing and wants to be left alone, and she is kind and wants them to stay.

| Choice | What happens |
|---|---|
| **Wake everyone up** | She takes the light up with her and the fight starts in the dark. Winning: The Night Lamp (then a second Heartstone), 1 Heartstone, one of her three boons. Losing doesn't end the run. |
| **Sit down for a minute** | Her moon rocks, slower each time, and his eyelids come down over the picture. Press as it passes the middle, 3 of 4. Awake: Her Blanket (30% health for everyone if they have it). Asleep: the enemies go first in the next fight. |
| **Keep walking** | Nothing. |

She remembers (`Bank.story.saintMet`). After a win everyone is up and gone, she has slept for the first time ("Nine hours"), and she asks them
to do it again. After a loss there are more people on the road.

**Rewards** (rules in `js/engine.js`, `qn*`): boons **Full Moon** (every 4th turn a fighter takes, their attacks deal 75% more), **Give It Back**
(a hit for more than 20% of max HP, and their next attack deals 50% more), **Sleep It Off** (the bench heals 5% each time one of you starts a
turn). Keepsake **Her Blanket** (Regen for 2 turns at the start of each fight). Relic **The Night Lamp** for Celestia (MAG 28, HP 24): the last
fighter she healed deals 20% more damage until an attack hurts them, 30% fully tempered.

**Songs** (`js/songs/boss-saint.js`): "Lights Out", G minor: the tune she hums in the scene, on one violin over a slow heartbeat (written again 2026-12-14, plan 09 section 7). "Eyes Open" from the
moment her eyes open: the same tune with the whole choir. First Light is in the second half of her tune.

**Balance**, the usual five at 80% timing: 16 of 30 won at level 14, 19 of 30 at level 15. At 60% nobody wins; at 95%, 28 of 30 and 30 of 30.

To look at it: `tools/lightsout.html`; to play it: `tools/playroad.html?event=saintnight` (`&past=won&won=1` to meet her again).

## 7. Steps

1. Her look. Done: B.
2. Her body, her entrance, her fall, and the first four moves. Done, accepted.
3. The gift and Give It Back. Done, accepted.
4. The change and the moves after it. Remade with three more moves on the user's notes; approved; the hits cleaned up after it, accepted
5. Where she is met, scene, songs, rewards, balance. Built and in the game 2026-12-13, verdict pending (section 6).
6. The odds in plan 50, section 1, then the fusion.

Built with: `docs/enemy-checklist.md`, and the swing rules in plan 48 (every blow lands on a drawing of it landing).
