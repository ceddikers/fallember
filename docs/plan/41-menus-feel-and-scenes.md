# Plan 41: menus that feel good, each fighter's own look, and more animated scenes

The user's handwritten notes (2026-12-11), after seeing every menu in the plan 40 style. In their words, short:

1. Equipment gets its own menu for each kind, listing the equipment, letting you scroll and hover over it.
2. Skills work the same way, with a loadout that is easy to understand: **left side is not equipped, right side is
   equipped**. Drag and drop to move or replace.
3. The whole game has one style, but **each character has their own touches in their menus**: colour, slightly
   changed effects, even where the menu sits (outside combat only).
4. Every menu should feel good and never confuse. Stylish, not overwhelming. Pictures of characters are centred
   and look good.
5. Sounds matter. Menu music? (the user asks whether it is a good idea)
6. Menus should look, feel and sound amazing. Players always know what is going on.
7. Every kind of menu is in the new style, and nothing broke.
8. More animated cutscenes with characters interacting, like the soup campfire (js/campscene.js). Movement and
   actions smoothly animated so nothing feels cheap.
9. Write them from docs/plan/14-writing-style.md. Personality matters, but **scenes that flow with normal talk come
   first**.

## Answer to 5: yes, quiet menu music

The street keeps its song. Inside the town's menus (Gate, gear, Forge, Stall, Archive, Storehouse) a soft menu
piece fades in: First Light (plan 09's main theme) slowed down on soft keys and low strings, never louder than
the menu sounds. It fades back to the street song on leaving, and never restarts while moving between menus. In a
run, the run menu (Tab) lowers the field song rather than changing it.

## Steps, in order

1. **Gear menus** (town: the fighter's page). One tab per kind (weapon, armor, charm). Each tab is a list you
   scroll with the wheel, keys or a drag, and pointing at a piece shows it right away: its picture, stats, and the
   change against what is equipped (green up, red down). Click or Space equips it. The fighter's picture is
   centred in its own frame.
2. **Skills loadout**. Two columns: NOT EQUIPPED on the left, EQUIPPED on the right (the four slots, then the
   ultimate's own slot). Drag a skill right to equip it, onto a slot to replace what is there, or left to take it
   off. Keys work too: Space moves the chosen skill across, and choosing a slot while one is held swaps them. A
   full loadout is plainly marked, and the swap is shown before it happens.
3. **Each fighter's touches** (town and run menus; the fight keeps one layout so timing reads the same):
   - hero: ember orange, sparks; the list on the left (as now)
   - mage: frost white and rose, snow motes; the list on the right
   - duelist: violet and silver, thin fencing cuts; the list leans the other way
   - archer: moss green and brass, drifting leaves
   - healer: warm gold and white, soft rings
   In fights each fighter's command list only takes their colour and sparks.
4. **Pictures**. Every face, bust and pose in a menu sits centred in its frame at its natural size and never cut
   off by accident. Checked at 1x and 2x.
5. **Sound pass**. Each kind of action has its own sound (move, open, back, equip, take off, swap, refused,
   buy, forge), with a slight change of colour per fighter. Then the menu music.
6. **Animated scenes** (a helper, one scene at a time, shown for approval before the next):
   - first: the duelist joining (act 2), as a full scene in the style of the campfire one
   - then: the archer and the healer joining (act 3), and the bond talks at rank 5 (where the pair move is earned)
   - each with walking, turning, handing things over and reactions, filmed frame by frame (tools/mkscene.py) for
     smooth motion before it is shown
7. **Full check** (done 2026-12-12, results in docs/changelog.md v0.89.0): every menu with mouse and keys, a human-bot run of areas 1 and 2, the timing check
   (tools/cuecheck.js), and screenshots of every menu for the user.

## Step 6b: every cutscene animated (the user, 2026-12-11: "go and do this for all the cutscenes!!")

The duelist scene was approved ("looks good") once it was on a real frozen pond and his pop-in was fixed. Every
picture cutscene now gets the same treatment. How each one is wired: a file js/scene-NAME.js with its scene object
and `Object.assign(ANIM_SCENES, { cutsceneId: Scene })`. `Cutscene.play(id)` plays the animated scene when one has that
id (js/cutscene.js), so nothing else needs changing. A scene that holds an event's choice uses `scene:` on the event
(js/run.js), like duelistMeet. Each gets a tools/scene-NAME.html viewer and is filmed and checked frame by frame
(no pop-ins, no empty poses: scan pose values for NaN over the whole scene), the setting matches what the words say,
and the lines follow docs/plan/14-writing-style.md (tools/aitells.js clean). About 30-50 s each.

The cutscenes, in the order the game plays them:

| batch | ids | where | who |
|---|---|---|---|
| A | intro | the wound over the mountains, the ember in the sword, the yard at dawn | hero, master |
| A | shrine, shrineAfter (shrine event: scene + choice like duelistMeet) | cliff road shrine, sunset | hero, mage, Duskwings |
| A | lessonsDone | the yard | hero, master |
| B | rivalMeet, rivalWon, rivalLost | the mountain road | rival, hero, mage, duelist |
| B | bearerAfter | Frozen Mere at night, the fallen bearer | stranger, party |
| B | stranger | after the Stranger | stranger, party |
| C | archerMeet / healer (acts.js mine-mouth events, now text) | mine mouth, lanterns | archer, healer, party |
| C | ember | the ember carrying him home | hero |
| C | nestEggs | the nest | party |
| D | rivalTogether, rivalScore, rivalAgain, rivalBowl, rivalAfter (js/rival2-story.js) | the second rival duel | rival, party |

Batches A and B are built first, one helper each (two at a time at most); C and D follow.

2026-12-11: batches A-D all built (js/scene-duelist.js, js/scenes-a.js ... scenes-d.js); 16 scene ids in ANIM_SCENES. Awaiting the user's verdict per scene.
