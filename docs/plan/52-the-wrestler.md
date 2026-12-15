# Plan 52: the Wrestler, a sixth common enemy for the Storm Ridge

The user, 2026-12-15: "to test this cloud building I want you to design a new common enemy with the same level of design and
care as put into others following the entire design process".

Written and built without notes, to docs/plan/00-design-philosophy.md section 10: the calls are made, then shown with a list
of them (section 9 here) so any can be redirected. Names are stand-ins; the user names everyone. Every number is a first guess
until the balance run (section 8).

- Section 1: why the Storm Ridge. Section 2: who he is. Section 3: his rule. Section 4: his moves.
- Section 5: his life. Section 6: his company. Section 7: checked against what's in the game.
- Section 8: what the engine needs, and the order to build. Section 9: calls made without asking.

---

## 1. Why the Storm Ridge

Every act has five common enemies of its own since plan 46. A sixth goes where it does most:

| Act | Its own | Made to plan 44's way (plan 46) | Borrowed in its fight lists |
|---|---|---|---|
| Ash Flats | 5 | Strider, Doorman | - |
| **Storm Ridge** | 5 | **only the Cairn** | Ash Jackal, Ashwalker |
| Ember Hills | 5 | Stilt Walker, Hollow Mail, Coal Toad | Kite, Ram, Jackal |

The Storm Ridge has the fewest enemies made the new way, and its act rule is **perfect blocks as an attack** (Static, and a perfect
block throws it back: plan 27). The Kite, the Ram and the Rod Bearer all ask for good blocks; none of them makes a perfect block
*move* anything. He does. He is also a person, and the ridge's people are only the Rod Bearer and the Gleaner.

---

## 2. The Wrestler
*He has kept the pass for thirty winters. Nobody crosses until they've put him off it.*

A mountain herder who wrestles for the right of way, the old way: open hands, the belt, the feet. He isn't cruel. He likes a good
opponent, and he'll tell you so with a slap on his own chest.

**Look (three to draw, section 2.1).** Big and broad, a low centre, bare thick forearms with old rope scars. Bare feet bound in
leather for grip. A thick wrestler's belt you could grab. **Chalk:** a pouch of white dust at his belt, and white on his palms.
Dark, weathered body; the one bright thing is **the saffron sash** tied over the belt. Not violet (the duelist), not gold (the
rival), not the Cairn's blue-white.

### 2.1 Three looks, all the same body
| Look | What changes the shape |
|---|---|
| **A · The Herder** | A sheepskin vest worn fleece-out, so his shoulders are shaggy and twice as wide. One long braid down his back. |
| **B · The Champion** | Bare chest under a harness of crossed leather straps, a short topknot, a short cape of knotted cloth strips that flies when he moves. |
| **C · The Old Bear** | Grey-bearded. A heavy felt coat with its sleeves tied round his waist, so it hangs off his hips like a skirt, and a round fur hat. |

---

## 3. His rule: footing

**The fight is a shove for ground.** Everyone, him too, stands on a mark. Behind each of them the ridge is loose: two steps back
(16 px each) and you're on the edge.

- **A blow of his that you don't guard in time pushes you back a step** (Over the Hip pushes two). You skid; your heels leave
  grooves from your mark to where you stand. The grooves stay, so how far back everyone is can always be seen.
- **Guarded in time, you hold your ground**, unless it was one of his heavy blows (the last shove of Make Room, Over the Hip, the
  last clap): those still slide you a step. Only a perfect block stops them.
- **Guarded perfectly, you take a step forward and he goes back one.** Every perfect block is a shove of your own.
- **At two steps back you're on the edge:** grit runs off behind your heels and the ground cracks. One more push and you go
  over: you drop into the crack, catch the edge and haul yourself back up to your mark, hurt (a tenth of your health) and late
  (half a turn).
- **Swap someone out** and the bench pulls them up: whoever comes in starts on the mark.
- **The same is true of him.** Two steps back, he's on his edge. One more shove and **he goes over**: he hangs by his fingers
  from the crack for his whole next turn, and everything does half again as much while he's hanging. Then he climbs back to his
  mark.
- **What shoves him:** a perfect block, or a heavy attack of the party's (one that costs 3 Focus or more, an ultimate or a pair
  move). One step per attack, however many hits.

**How to answer it.** Block him perfectly and walk him back. If your blocks aren't there, spend Focus: two heavy attacks and two
of his moves blocked in time do the same. Or swap whoever is on the edge.

**What he asks:** who do you leave out on the edge? He goes for whoever is furthest back, so you always know who's next.

**His opening:** off the edge, a whole turn hanging there.

**One trick:** none. He's honest. Everything he does shows before it lands.

---

## 4. His moves

**Hits** is how many blows one fighter has to guard (or "row": one each). **The tell** is what the player can see before it lands.
One material in every move: **chalk.** A white puff at every contact, white handprints, white dust in the grooves.

| Move | What it does | Hits | The tell |
|---|---|---|---|
| **Make Room** | He walks up and shoves with open hands, left, right, and both together, the last one off his back foot. Each palm leaves a white print | 3 (light, light, heavy) | He claps the chalk off his hands as he goes |
| **Over the Hip** | He drops low with his arms wide, steps in, takes them by the belt, turns his hip under them and throws them over it. They land two steps back. Guarded perfectly, they set their feet and he can't lift them: he heaves, gives up, and is shoved back | 1 heavy, two steps | He sinks low and opens his arms, and waits a beat |
| **Thunderclap** | From his mark he spreads his arms as wide as they go, breathes in, and claps his hands together. The chalk goes up in a cloud and the crack of it rolls along the ridge through all of them, nearest first | row, one sweep | The arms go wide and his chest fills |
| **Dig In** | He spits in his palms, chalks them, and grinds his feet into the ground. He takes back a step of his own and can't be shoved until his next turn | none | The pouch opens |
| **Climb** | (only after he went over) He hauls himself up out of the crack onto his mark | none | His hands are on the edge |

The tells line for every move goes in js/foetells.js, in its style.

---

## 5. His life

- **Arrives:** walking up the ridge path, he stops, chalks his hands, and draws his mark: one long scrape of his heel across the
  ground. He steps up to it.
- **Idle:** low stance, weight foot to foot, rolls his shoulders. Now and then he slaps one thigh, then the other.
- **Aimed at:** he drops lower and opens his hands: come on, then.
- **Hurt:** he rocks back onto a heel and the arms go out for balance.
- **On his edge:** his heels are over nothing; arms out, wobbling, grit going over behind him.
- **Falls:** he sits down hard, looks at whoever beat him, and lies back with his arms out, the way you lie when you've lost a
  match. His chest goes up and down.
- **Moment of character:** **when someone blocks him perfectly he grins and slaps his chest once.** He likes a good one.
- **Effects:** chalk (white puffs that hang and drift, never specks), grooves in the ground that stay, grit that runs off the
  edge, the crack of the clap as a ring of pushed dust. The clap is the storm's sound, so it's the one move with thunder in it.

---

## 6. His company

**On his ground:** while he's standing, a heavy blow (`big`) from any of his friends that isn't guarded in time pushes a step too.
The Thunder Ram's charge, the Cairn's Bow, the Kite's dive all start walking you to the edge. He doesn't need a move for it: it's
his ground.

| Act | Early | Late |
|---|---|---|
| Storm Ridge | The Wrestler alone · Wrestler and Storm Kite | Wrestler and Thunder Ram · Wrestler and Rod Bearer |

Never more than three bodies; he always has room to walk to the one he's chosen.

---

## 7. Checked against what's in the game

| His | Closest thing | Why it isn't the same |
|---|---|---|
| Footing | The Hunter's Wing Buffet shoves fighters back across the floor | That's one move, and where you stand means nothing after. Here where you stand is the rule |
| Perfect blocks push him | The parry counter; the Ram's charge must be blocked perfectly | Those hit him or stop a stun. This moves him, and the ground you win is kept |
| Going over | The secret boss's Over the Edge | A one-off scene of a boss. This is a common enemy's rule, both ways |
| Who's next | The Hush Owl looks at one fighter | The owl's eyes are a lie in one move. He goes for whoever is furthest back, always |
| Dig In | The Cairn's Offering (less damage) | His is about ground, not damage |
| Thunderclap | The Ram's Storm Stamp | A stamp is the Ram's; a clap of the hands is his. Different body, different shape |

**The five questions:** hook = footing (section 3); shapes = section 4, a shove, a throw, a clap and a crouch; question = who do you
leave on the edge; life = section 5; company = section 6.

---

## 8. What the engine needs, and the order to build

Everything lives in his own three files (names start `wrs`), wrapping the engine the way the Cairn does:

- `js/foes/wrestler-moves.js`: moves, kit, the footing rule (u.wrsF on everyone, u.wrsHome; smooth skids in fightUpdate so nobody
  teleports), going over, Dig In, the swap reset, the company rule, the AI, the auto-battle (`wrsAuto`), status icons and glossary.
- `js/foes/wrestler.js`: his body, a jointed rig drawn in code like the Doorman's, with the three looks as costumes.
- `js/foes/wrestler-fx.js`: chalk, grooves, grit, the crack, the drop and climb, his entrance and fall, his sounds.

Order, one verdict per stage (all shown together this time, section 9):
1. This page.
2. Looks: `docs/look/foes/wrestler/looks.png`, three costumes on the same body.
3. Body, idle and life; then the moves one at a time, filmed.
4. Foe tells, archer's note, drops, the fights in js/area2.js, the auto-battle.
5. Checks: `node tools/check.js`, `python tools/aimcheck.py`, motion strips, then the act's win rates with `tools/area2bal.js`.

---

## 9. Calls made without asking

- The Storm Ridge, and a person.
- The rule moves fighters for real (their place on the stage changes), rather than being an icon.
- Going over costs a tenth of your health and half a turn, and you come back on your mark: no fighter is ever off the stage for
  a turn.
- Heavy attacks shove him too, so a party that can't block perfectly still has a way.
- He goes for whoever is furthest back.
- Look A (the Herder) is picked for the build; B and C are on the sheet to swap to.
- No theme of his own, as plan 46: the act's fight song.

---

## 10. Built (2026-12-15)

All of it is in the game, in one go, as section 8 says, with every verdict still to come.

- **Files:** `js/foes/wrestler-moves.js`, `js/foes/wrestler.js`, `js/foes/wrestler-fx.js`; fights in js/area2.js (early: The Wrestler,
  Wrestler and Storm Kite; late: Wrestler and Thunder Ram, Wrestler and Rod Bearer); drops `chargedWool`, `stormBarb`, `thunderCore`.
- **Looks:** `docs/look/foes/wrestler/looks.png` (tools/wrestler.html, tools/wrestler-concept.js: the three costumes as kinds wrA, wrB,
  wrC). A is in the game (`WRS_LOOK`).
- **Films:** `docs/look/foes/wrestler/` room, hip, clap, dig, climb, over (a clean block on his edge sends him over), entrance.
  `tools/film.html` takes `&wrsf=2` (him that many steps back), `&wrsh=1` (the party), `&wrshang=1` (him hanging).
- **Changed from the page above, after measuring:**
  - The edge is two steps of 16 px, not three of 12: at three, the party hardly ever reached its edge, and the rule was only his.
  - A skill must cost 3 Focus (not 2) to shove him: at 2 he went over in nearly every fight and spent most of his turns digging in
    and climbing back up.
  - His heavy blows guarded in time still slide you a step: otherwise a party that blocks in time never gave any ground at all.
  - Dig In: only when he's two steps back, 45% of the time, and not within three turns of the last.
- **Win rates** (`tools/area2bal.js`, 40 tries a timing, at 40 / 60 / 80%): alone 38 / 40 / 40, with a Storm Kite 35 / 40 / 40 (early,
  level 10); with a Thunder Ram 35 / 40 / 40, with a Rod Bearer 38 / 40 / 40 (late, level 11). In line with the Cairn's.
- **Checks:** `node tools/check.js` has nothing of his; `python tools/aimcheck.py kinds=wrestler` (and `ko=1`, `aim=mage&goes=1`,
  `walk=1`) has no misses. The walk check says Make Room, aimed at the mage, is struck from 42 px off the hero, as the Doorman's and
  the Rod Bearer's moves are.
- **Not yet checked:** his fall on film, and every sound (unheard).
