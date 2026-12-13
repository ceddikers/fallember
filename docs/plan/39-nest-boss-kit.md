# Plan 39: the Nest boss, a boss-level kit

2026-12-11. The user: "the fly up move looks tacky ... the cut to whatever that is also isnt very cool, can we study up
on dragon moves and revamp her kit to make it boss level, like use the rival as a baseline for vfx and fun".

The boss is the Hunter grown old, a storm wyvern at her nest (body: js/foes/nest-body.js, from docs/look/foes/nest-ref.webp).
This plan replaces her stage 2 kit. Stage 1 (the loss on purpose that unlocks Kindle) keeps its story beat, The Storm
Comes Down.

## 1. What great dragon fights do (the study)

- **A breath that rakes.** The best dragon breaths (Elden Ring's Midir, Bayle and Placidusax; FF's Bahamut beam in
  Dissidia) do not just fire. The head turns and drags the beam across the ground, and the scorched path stays behind.
  You read who it hits by watching the head.
- **The tell is on the body.** Monster Hunter's lightning monsters show their charge on themselves: Zinogre glows as it
  charges, Astalos lights its wings and tail, Kirin lights the ground first. The danger can be read from the creature,
  not from a marker.
- **A powered-up state.** Zinogre charges itself up mid-fight and gets fiercer versions of its moves; a hard hit knocks
  the charge out and drops it. This is the fun loop: watch her charge, break her out of it.
- **A grab.** Rathalos and Kalameet's grabs are the moments players remember: one fighter taken up, carried and thrown down.
- **A flying pass.** Rathalos and Placidusax fly across the arena breathing down. The arena feels big because she uses it.
- **Grand set pieces at half health,** as FF's Megaflare countdown and Placidusax's storm form are. Our rival's Golden Wheel
  ("Okay. Now I'm trying.") is the same idea, and the user's favourite.
- **What to avoid:** Placidusax is criticised for teleporting and feeling stiff; the user said the same of her ("I don't
  really like it when it teleports"). Nothing in her kit vanishes or blinks; every move is her body going there.

## 2. The rival as the bar

What makes the rival's kit fun, and what she takes from it:
- **Every move its own take**, with its own rhythm (quick pairs, a held wait, one heavy hit). No two moves share a shape.
- **A signature element everywhere:** his white-gold fire on every cut. Hers: blue-white storm lightning held in her body.
  Her throat glands, wing ribs and crest are where it lives and builds, so her charge is seen.
- **Flair:** named moves in a banner, a pose after big strings that leaves an opening.
- **A rule to play against:** his parry and his opening pose. Hers: the Storm Charge and the knockdown (§3).

House rules that apply to every move:
- No cutaways. Everything happens on the stage with her in it, and the camera follows her (pan or tilt) rather than
  cutting to another view. The current Thunder Wall's sky scene goes.
- She never comes up to one fighter and hits another. Each hit is her body striking that fighter, or something seen
  leaving her and reaching them (plan 30 and memory: physical-enemy-motion).
- Moves on more than one of them: she stays in one spot and turns her head and body to each (View.strikeAt a.multi).
- Marks show who is hit, never when.
- Effects at the rival's and Sable's level. Each climax has an effect of its own, not a borrowed burst.

## 3. Her rule: Storm Charge

- **Draw the Storm** (a move) charges her for three of her turns. While charged, her throat glands, wing ribs and crest
  glow and spark, sparks drip off her wingtips, and every move gains a lightning part (listed per move below).
- **Knocked down:** a Kindled fighter's perfect guard of a charged blow, or of any dive, throws the charge out of her
  body in a burst. She crashes to the ground and loses her next turn, takes 30% more (Vulnerable) for two of her turns,
  and loses the charge. This replaces stage 2's "knocked out of the air" rule and widens it.
- **The opening:** after Storm Breath, Strafing Run and Eye of the Storm she stands panting with her head low and her
  sparks dying until her next move, like the rival's pose. A hit in time on her then does more and fills her stagger.

## 4. The kit (stage 2)

Hit times are a guide for the builder. "Row" means one blow on each fighter, nearest first from the one she chose (foeRow).

| Move | What it is | Hits | Charged adds |
|---|---|---|---|
| **Pounce** (kept) | hips up, one downstroke throws her along the floor, both front feet on the one she picked, then the beak | 2 | her talons leave a jagged spark trail; the beak hit bursts |
| **Wing Smash** (kept) | a bound in, rears with the near wing back, drives it flat through them all | row | the wing drags a sheet of sparks along the floor |
| **Tail Hammer** (kept) | back turned, the tail high, down on the one she picked, cracks out to the others | 1 + cracks | the cracks fill with lightning and burst |
| **Storm Breath** (new, signature) | she rears and coils her neck back; the glands light one by one from chest to jaw; the jaw opens and a jagged lightning beam hits the floor in front of the nearest, then rakes across the row as her head turns, hitting each one as it crosses them. The floor is left scarred and smoking. Then her opening. | row | the beam is twice as thick and ends in a blast where it stops |
| **Carry Off** (new, the grab) | a low launch; her hind talons take the one she picked (hit 1); two beats carry them up, still in frame, the camera tilting with her; she rolls over and hurls them down into the floor (hit 2), then lands beside the crater | 2 | the throw is wrapped in lightning and the crater sparks |
| **Draw the Storm** (new, the rule) | she plants, spreads her wings and screams at the cloud; a bolt strikes her crest and runs down her wing ribs and neck. The roar's blast of rain shoves the party back: a light hit on each that pushes their turns back. She is charged. | row (light) | (can't be used while charged) |
| **Strafing Run** (new, replaces Thunder Wall) | a crouch and a leap up and back; she wheels and flies a low pass from right to left over them, breathing a line of lightning down that rakes across each one as she passes; at the far side she banks round (the camera pans with her) and comes back to land at home with a skid. Then her opening. | row | a second pass back the other way |
| **Nest Toss** (kept) | the dead tree from the nest, thrown with her whole body; splinters to the ones beside | 1 + splinters | the tree is burning with lightning |
| **The Marked One / Reckoning** (kept, remade) | she turns her scarred eye on whoever hurt her most; next turn she climbs on visible beats, hangs screaming, turns over and makes one straight stoop at them. A dive. | 1 heavy | a column of lightning follows her down |
| **Eye of the Storm** (new, set piece) | at half health, the first time and then every fifth turn: she rises and the storm turns round the arena into a funnel. She circles inside it, passing in front of and behind them through the rain, raking one with her talons on each of three passes. Then she climbs to the top of the funnel and comes down in one lightning-wrapped stoop into the middle of them, and the funnel blows out. Then her opening. | 3 + row | always charged |
| **Last Flight** (kept, remade) | her final one, at low health: the grandest climb and stoop | as built | |

**Retired:** Eye Wall, Forked Sky and Thunder Wall. Their parts that work go into Strafing Run and Storm Breath. The
Storm Comes Down stays in stage 1 only.

Every new move needs a foe tell line in the js/foetells.js style ("She breathes a storm across them").

## 5. Her mind

- She opens with Pounce or Wing Smash.
- She uses Draw the Storm when she isn't charged, about every fourth turn, sooner below half health.
- Storm Breath and Strafing Run are her big turns, never two in a row.
- Carry Off goes for whoever is furthest back.
- Eye of the Storm comes at half health, the first time and then every fifth turn.
- She never uses the same move twice in a row.
- Teach the auto-battle AI to guard Carry Off and the dives, and that a Kindled perfect guard of a charged blow knocks her down.

## 6. Balance

She's too easy now (13, 17 and 20 wins out of 20 at 40%, 60% and 80% timing, level 11). Tune with tools/area2bal.js to
a real boss: at 60% timing, about half the runs win.

## 7. Build order

1. Storm Charge rule and Draw the Storm, with the glow on her body.
2. Storm Breath.
3. Carry Off.
4. Strafing Run, replacing Thunder Wall's sky scene.
5. Charged parts on the kept moves.
6. Reckoning remade without a cutaway.
7. Eye of the Storm.
8. Mind, auto-battle AI, tells, balance.
9. Films of every move, and a frame-by-frame check of each with tools/mkstrip.py.

## 8. Built (2026-12-11, unapproved, nothing committed)

All nine steps are done. Code: js/foes/nest-moves.js (moves, rule, mind), js/foes/nest-body.js (poses, appended at the
end), js/foes/nest.js (the plan 39 block at the end of the file: paths, lightning, charge glow, camera, effects,
sounds), js/foetells.js, js/auto.js. Films: docs/look/foes/nest/.

- **Storm Charge.** `F.nest.charge` counts her turns left (3). While charged her str and mag are 15% up, her throat,
  wing ribs and crest spark, sparks drip off her wingtips, and every move gets its lightning part. A Kindled fighter's
  perfect guard of any charged blow (or of a dive) knocks her down: the charge bursts out of her ("CHARGE BROKEN"), she
  loses her turn and is Vulnerable. Flying moves knocked out of the air drop her where she is.
- **The opening.** After Storm Breath, Strafing Run and Eye of the Storm she pants (nkPant) until her next move; hits
  then do 30% more and fill her stagger faster. The auto AI values hits on her more then.
- **Draw the Storm**: planted, wings spread, screaming; a bolt strikes her crest and runs down her neck and wing ribs;
  the roar's rain blast pushes their turns back.
- **Storm Breath**: reared, the glands in her throat light one by one, chest to jaw; the beam hits in front of the
  nearest and rakes across the row; the floor is left scarred. Charged: a heavier beam and a blast at the end.
- **Carry Off**: goes for whoever is furthest back; grab, two beats up with them hanging from her talons (the camera
  follows and tilts), rolls over and throws them down; a crater of burnt spokes; she lands beside it. Charged: the throw
  is wrapped in lightning and the crater bursts.
- **Strafing Run** (Thunder Wall and its sky scene are gone): crouch, leap up and back, a low pass right to left
  breathing a line of lightning that rakes each of them, bank at the far side, back home in a skid. Charged
  (`hnStrafe2`): a second pass back the other way. The camera pans with her.
- **Kept moves, charged**: Pounce trails sparks from her talons and bursts on the beak; Wing Smash drags sparks and
  scars along the floor; Tail Hammer's cracks fill with lightning and burst under the others; Nest Toss's tree burns
  with lightning; Reckoning brings a lightning column down with her.
- **Reckoning / Last Flight**: no cutaway and no floor shadow. She stays in sight: lower climbs (hov was off the top of
  the screen), a hang, the turn over, one stoop. Last Flight hangs screaming while the storm strikes her four times.
- **Eye of the Storm** (half health, then every fifth turn; always charged): the storm turns into a funnel round the
  stage (walls of lit cloud, wind streaks, lightning in the walls, the middle kept clear); she wheels inside it, raking
  one on each of three passes; climbs to the top, struck twice, stoops lightning-wrapped into the middle one, the shock
  cracks out to the others; the funnel blows out. A dive.
- **Mind** as §5. Stage 1 now uses Pounce, Wing, Tail, Toss, Breath and Carry, then the Storm on her seventh turn.
- **Balance**: HP 16000 → 19000, str 52 → 64, mag 80 → 98. tools/area2bal.js at level 11: 4/30, 19/30, 26/30 at 40%,
  60%, 80% timing (60 runs at 60%: 30/60).
- **Checks**: check.js clean for her; aimcheck normal and ko=1 leave only the old hnTail crack flag (the crack follows
  its target each frame; aimcheck records where it was spawned).
- Still in the file and unused: the hnAbove and nmShadow effects, NS_UP/NS_CLIMB (stage 1 Storm doesn't use them).

## 9. Fewer party hits, doable presses, smoother Strafe, wilder lightning (2026-12-11, unapproved)

The user: "i think the boss needs fewer team attacks ... make sure the team attacks that do stay are actually doable by
the player. i like strafe but it could look smoother from movement from player to player, the lightning overall in the
fight could be a bit more erratic/less line-y".

- **Party moves cut to three:** Storm Breath, Strafing Run, and Eye of the Storm (plus The Storm Comes Down in stage 1).
  - Wing Smash, Tail Hammer, Nest Toss and Last Flight hit one fighter now, a little harder. Their side cracks and
    splinters are only to look at.
  - Eye of the Storm's stoop hits only the middle one. The lightning cracking out to the others doesn't hit.
  - Draw the Storm has no hit. When it ends, the roar pushes every fighter's turn back a little (0.2).
  - Her mind lets a party move come at most once in four of her turns (`NEST_PARTY`, `m.sinceParty`), Eye of the Storm
    included after its first time.
- **One press per blow:** blows on different fighters are now at least 0.45 s apart.
  - Storm Breath: 1.62, 2.07, 2.52. Her head turns to the next one through the gap.
  - Strafing Run: 1.3, 1.8, 2.3. The charged pass back comes at 3.7, 4.2, 4.7.
  - Eye of the Storm: rakes 1.2 s apart.
  - The Storm Comes Down: 0.45 s apart in a pass, 1.4 s between passes.
- **Tested with the human-like bot** (tools/humanbot.js, in node, so it sees only her poses and sounds). Twelve fights
  per move:

  | Move | Shortest gap | Skilled: clean / in time | Average: clean / in time | Auto AI at 80%: clean / in time |
  |---|---|---|---|---|
  | Storm Breath | 0.45 s | 92% / 97% | 67% / 81% | 72% / 89% |
  | Strafing Run | 0.50 s | 92% / 97% | 64% / 81% | 72% / 89% |
  | Strafing Run, charged | 0.50 s | 93% / 97% | 64% / 85% | 78% / 90% |
  | Eye of the Storm | 1.20 s | 94% / 100% | 75% / 90% | 77% / 90% |
  | The Storm Comes Down | 0.45 s | 94% / 100% | 75% / 90% | 81% / 93% |

  These are as doable as her single-fighter moves (Pounce: skilled 96%, average 71% clean).
- **Strafing Run, smoother.** The pass is planned once, as one curve.
  - The point where her breath meets the floor runs through each fighter as their blow lands. It's a monotone cubic
    curve, so it never overshoots or steps back.
  - Her body rides along it, her jaw ahead of her. The path is sampled 15 times a second, so it flows.
  - The beam follows that same curve along the floor. She flies higher (74 px up), so the beam has length.
  - The charged turn at the far side is one wide climbing curve.
- **Lightning:** every bolt in her fight now has these, each re-routed every frame or two:
  - hard random kinks;
  - thickness that swells and pinches along it;
  - a white core with a soft dithered glow;
  - forks that last a frame or two.

  The breath beam has no straight bar any more: a crackling core with arcs snaking round it and spurs splashing out
  along the floor.
- **Eased 2026-12-13:** HP 17500, str 57, mag 89. Wins at 40/60/80% timing: 5, 31 and 39 of 40.
- **Balance:** str 62, mag 96 (HP 19000). At 60% timing: 45/80 wins over 80 runs. 30 runs each before the last trim:
  3/30, 10/30 and 26/30 at 40%, 60% and 80%.
- **Checks:** check.js clean; aimcheck normal and ko=1, 0 misses. View.partyCounter left alone.

## 10. Round 3 (2026-12-11): the funnel ridden, Last Flight remade

The user: "last could look much cooler and funnel should be more crazy like with the boss moving, like sped up a bit? going with the funnel?"

**Eye of the Storm** (js/foes/nest-moves.js `hnFunnel`, `nsPlanFunnel`; js/foes/nest.js `nmFunnel`)
- She rides the funnel's spin: an orbit round the whole stage (passing in front of the party and behind it) that speeds up every lap (angle 1.5 s + 0.42 s²), sampled 30 times a second into her path. She leans into the curve (a whole-body roll worked out from how fast her heading turns) and flies in a new swept-wing pose, `nfBank`.
- The rakes (2.50, 3.50, 4.30) are dives out of the orbit onto the one hit, then she is flung back into it. Her head turns to them first (`nfBank` → `nfRake`), and afterimages trail the dives. Then she climbs to the top of the funnel and stoops (5.50). The move is 0.5 s shorter than before and now has a name banner.
- The funnel spins faster each second and is denser: 150 cloud tufts and longer wind streaks, plus sheets of rain, sticks off the nest and feathers whipping round, and lightning that climbs the walls from floor to top.

**Last Flight** (`hnLast`, `nsPlanLast`, and a new block at the end of js/foes/nest.js; the old effects were removed)
- A rising spiral round the one she picked: 1.75 turns, narrowing as she climbs, with a glowing ribbon left behind her. The sky splits open from side to side (`nmSplit`).
- At the top she pulls the storm in: 3, then 4, then 6 bolts strike her body at once from the split. Arcs crackle round her (`nmAura`) and her whole body is lit.
- One stoop, slow off the top and faster all the way down, with two bolts winding round its line (`nmHelix`), afterimages, and the camera following her down.
- Impact (4.05): a lightning crater in the floor that cools from white to violet to black (`nmCrater`), and a ring blowing rain, splinters and grit outward (`nmShock`).
- Then she lies spent (`nkGround`) while the sparks on her come slower and stop, and she drags herself home. It still hits one fighter at str 1.9 and lasts 5.8 s in all.
- All effects are new kinds; nothing is reused from her other moves.

**Checks**
- check.js clean; aimcheck normal and ko=1: 0 misses.
- Human-like bot, gaps and clean / in-time %:

| Move | Shortest gap between fighters | Skilled | Average | Auto at 80% |
|---|---|---|---|---|
| Funnel | 0.80 s | 94 / 100 | 75 / 90 | 77 / 90 |
| Last | one target | 100 / 100 | 42 / 67 | 58 / 92 |

  A mid-stoop pose change and a crackle at −0.33 s give the average player something to time Last Flight from. The average bot now matches Reckoning and the Tail Slam.
- Balance at level 11, 60% timing: 23/40 wins (it was 45/80).
- Films: docs/look/foes/nest/hnFunnel.gif (0.5 scale, cropped to 1200×580, whole orbit in frame) and hnLast.gif.
- Backups from before this round: scratchpad nest*.v5.js.

## 11. Round 4 (2026-12-11): Last Flight as her true ultimate

The user: "i think there should be more to last. its the ultimate right?"

Last Flight still fires once, below a fifth of her health (`nestAi`: `m.lastFlown`). It has a name banner, her line ("{N} screams, and the whole storm answers her"), the stage darkened in her colours (`cineDark`), and its own camera. It is 10.75 s in five parts:

1. **The scream (0.75):** she screams on the ground (`nlxRoar`, `nlxRoar2`), lightning goes up off her beak, and the storm answers with thunder. The stage goes dark and violet. The rain stops dead in the air: js/fields-nest.js runs its rain on its own clock, `nestRainT`, which stands still while `nsRainHeld` says so, from the scream until the dive.
2. **The climb (1.9–3.6):** the spiral and glowing trail as before. The sky splits open at 2.4.
3. **Calling the storm down (4.30, 5.15, 6.00):** the only blows on the party, one on each fighter in turn, left to right, 0.85 s apart, str 0.5 each. Before each: her head turns to them (`nlxEye`) and a ragged ring of static crackles on the ground under them (`nmSigil`; it says who, not when, and does not shrink or count down). Her wing goes up (`nlxCall`) with a crackle 0.3 s before. Then she flings it down (`nlxCast`) and a bolt forks off her raised wing onto them, with two thinner ones from her other wing and crest. Where it lands, the ground splashes up in a star of short arcs and a blink of a light column (`nmSmite`).
4. **The charge-up:** she flies over the one she picked. Bolts strike her from the split: 3, 4, 6, then 8 at once. The arcs and glow build until she is blinding (`nmBlind`: rays and a white core), wings spread to their full width (`nlxSpread`), the camera pushing in to 1.42. Two heartbeats, then a 0.5 s silence.
5. **The dive (9.00):** the stoop with its mid-dive pose change and the crackle 0.33 s out (the tells from round 3), the lightning helix and afterimages, and str 2.0, the biggest blow of the fight. Then the crater and shockwave, a little bigger. She lies spent while the storm breaks: pale shafts of daylight come through the torn cloud (`nmBreak`) and the light returns. This is her opening.

**Checks**
- check.js clean (one intended hold before the dive); aimcheck normal and ko=1: 0 misses.
- Human-like bot, all four blows over 12 fights: shortest gap 0.85 s; skilled 94% clean / 100% in time; average 71% / 83%; auto at 80% 77% / 90%.
- Balance at level 11, 60% timing: 21/40 wins.
- Film: docs/look/foes/nest/hnLast.gif (0.5 scale, cropped to 1080×520; the full 1200×600 timed out at 11 s).
- Backups from before this round: scratchpad *.v6.

## 12. Last Flight's crash smoothed (2026-12-11)

The user: "make it less stuttery as it crashes into the player". I logged every frame from 0.5 s before the hit to 1 s after with tools/film.html's new `&camlog=kind` option (each frame: her drawn place, lean and roll, the camera, the shake, the clock's rate and the move's shown time). These were the causes:

- **Two freezes stacked.** The engine holds her pose from contact until the press is settled, then held it again for the blow's weight: 0.15 s, because a hit taken holds 0.05 + 0.06 × weight. Together that was about 8 frames. Now `View.enemyLands` is wrapped for this one blow so the hold is 0.07 s minus however long the press took to settle, never under 0.02 s. With a press on time that is 2 frames. With no press it is 4, because the engine still waits the length of the guard window.
- **Two random shakes.** Hers was 9 px, and the engine's (from the blow's weight) reached 19 px. Both jumped the picture to a new random place every frame. Both are gone for this blow, along with the engine's punch-in. The camera now does one small eased push in and one decaying 6 Hz bounce.
- **A 1-frame braking pose on contact.** `nlFlare` flipped her lean from 70 to −33 to 18. It is gone. She eases from the stoop into the contact pose (lean 44) and then into a new drive-into-the-ground pose, `nlxDrive`, over 0.36 s (`nsFollow`) while the crater blooms. Then she lies spent.
- **The bank roll swinging on the straight stoop** (−32 → 0 → 24 → 20 → 10 → −3). Banking now only happens on the climb.
- **The camera.**
  - The zoom snapped from 1.42 to 1.24 when the stoop began, and from 1.18 to 1.0 when the climb began. Both now ease.
  - On the stoop the camera locked to her every frame. It now slides along one eased curve from where the dive starts to where she lands.
  - The impact bounce restarted when the engine settled the press. It is now timed from contact.

The clock's rate stays at the battle speed (no slow motion is involved). The hit time is unchanged, and so are the tells: the mid-dive pose change at −0.35 s and the crackle at −0.33 s.

**Checks**
- check.js clean; aimcheck normal and ko=1: 0 misses.
- Human-like bot: unchanged (shortest gap 0.85 s; skilled 94% clean, average 71%, auto at 80% 77%).
- A contact sheet at 1/30 s steps from 8.5 to 9.6 shows one steady stoop, a short hold and an eased follow-through.
- hnLast.gif re-filmed at the same crop.

## 13. Up into the sky, and the plummet (2026-12-11)

The user: "the transition to charging up to flying into someone could be more epic, like make it fly higher, camera shows dragon in the sky, and then plummets onto someone".

**The engine: looking above the stage.** The scene canvas is only the stage plus a 16 px border, and the camera only crops and zooms it, so it could never look above the top. There is now a world shift, `Cam.wy` (art px): the whole stage is drawn that much lower, so the space above it comes into view.
- js/lens.js (`begin`, `chunky`) and js/stage.js (`Light.apply`) offset their drawing by it.
- js/view.js passes a camera's `wy` through `View.camera` into `Cam.wy`.
- js/main.js resets it between fights.
- It is 0 unless a set piece's camera sets it, so nothing else changes.

**The sky.** `nsSkyDraw` in js/foes/nest.js, called from the nest field's new `under` layer. Banded storm dark that lightens toward the split; 30 torn cloud bands turning round her (faster nearer her), lit along their tops; bolts jumping between the clouds. The split (`nmSplit`, now placed by `nsSplitY`) is "far off": it moves only 18% as far as the stage, so it stays near the top of the screen as the camera tilts up. The bolts into her come from it wherever it is. The stage's own darkening fades while the camera is up (the sky has its own).

**The move.** The hit moved from 9.0 to 10.0; the move is now 12.0 s.
1. **The climb (6.3–7.3).** After the calls she beats straight up to up 330 (the stage top is past by about up 150). The camera goes with her in one eased tilt (`wy` grows up to about 360) and keeps her a little above the middle of the screen. As she leaves, the "who" ring (`nmSigil`) appears under the fighter she picked and stays until she lands. It says who, never when.
2. **The charge-up in the sky.** Bolts strike her 3, 4, 6, then 8 at once; she glows until blinding; wings spread to their full width; a gentle push in to 1.18. Two heartbeats at −1.45 and −1.27 s, then silence. At −0.95 s her head turns down hard to the one she picked (`nlxSpot`), then she folds (`nlxTip`).
3. **The plummet (−0.8 s to 0).**
   - Her height falls as the 2.1 power of time, so she speeds up the whole way.
   - Afterimages, a speed trail behind her (`nmFall`), wind tearing up past her (`nmRush`) and the lightning helix.
   - The camera holds her near the same place on the screen (she drifts up it by about 27 px over the fall) while the stage rises fast under her. The tilt reaches zero exactly at contact, with no corner, and her place on the screen never doubles back.
   - The tells are kept: the mid-dive pose change at −0.35 s and the crackle at −0.33 s.
4. **The crash:** unchanged from §12 (one short hold, one decaying bounce, no random shake).

**Checks**
- check.js clean; aimcheck normal and ko=1: 0 misses.
- Human-like bot: unchanged (shortest gap 0.85 s; skilled 94% clean, average 71%, auto at 80% 77%).
- Balance at level 11, 60% timing: 21/40 wins.
- A frame log of the fall (film.html `&camlog`, which now also logs `wy`) shows her screen place moving one way only and the tilt easing to 0 at contact.
- Film: hnLast.gif, 0.5 scale, cropped to 960×540 from the top of the frame, so the sky shot and the split are in it.

## 14. Final pass on Last Flight (2026-12-11): no sky shot, and the dive on the right one

The user: "hmm maybe moving camera isnt the move, just make it hit the target its actually targeted on and we'll call it".

**The sky shot is gone.**
- js/lens.js, js/stage.js, js/view.js and js/main.js are byte for byte as they were before §13 (checked against the copies taken then).
- `Cam.wy`, `nsSkyDraw`, `nmFall`, `nmRush` and the nest field's `under` layer are removed.
- The move is §12's again: the hit at 9.0 and the smooth crash.
- Kept from §13:
  - her head turning down hard to the one she picked before she folds (`nlxSpot`, at −0.85 s);
  - the "who" ring (`nmSigil`) under them from the start of the charge-up until she lands.
- The swirling clouds were drawn in the sky above the stage, so they went with it.

**Why the dive looked like it hit someone else.** The engine's targets were never wrong. A frame log with `&aim=` (film.html `&camlog` now also logs the ringed one, every blow's target and her pick) shows the ring, each blow's target, her pick and the damage all on the same fighter. What the player saw was the camera and where she came down:
- **The camera hid the target.** While she took the storm in, it pushed in to 1.42 on her alone, so the fighter she picked (and the ring under them) was off the screen or cut at the edge. The fighter left on screen looked like the target. Now the camera frames her and the one she picked together (zoom up to 1.16), and the stoop starts from that framing.
- **She came down beside them.** She landed 34 px past the one she picked; in the formation (mage 222, duelist 254, hero 264) her body came down on the fighter next to them. She now lands 16 px past them (`NS_LAND`), with her talons and chest on them, and the crater and shockwave are centred on them.
- **A retarget wasn't followed.** If the picked one went down to one of the called bolts (or left the stage), the engine aimed the dive at someone else, but her path, sign and crater stayed on the first one. Now `fightResolve` notices and plans her flight again (`nsPlanLast(F, a, true)`: only the path, the targets left alone), before she goes over to them.

**Checks**
- check.js clean; aimcheck normal and ko=1: 0 misses.
- Human-like bot unchanged: shortest gap 0.85 s; skilled 94% clean, average 71%, auto at 80% 77%.
- Aimed at hero, mage and duelist in turn, the ring, her head, the dive, the crater and the damage are on that fighter each time. docs/look/foes/nest/last-aim.png shows one frame at contact for each.
- hnLast.gif re-filmed (0.5 scale, 1080×520).
