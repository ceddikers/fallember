# Enemy checklist

Run every new enemy, and every new or changed enemy move, through this list before showing it to the user.
It collects what the user has asked for, in their words where we have them. Each item says how to check it.

## The five questions (from plan 30)

Every enemy needs a clear answer to all five. Questions 1, 3 and 5 are about design; 2 and 4 are about animation.

- [ ] **Its hook.** What does it do that no other enemy does? It needs a rule of its own, not just its act's rule.
- [ ] **Its shapes.** Can you tell its moves apart from a still frame, and from other enemies' moves? Each move needs its
      own wind-up pose, rhythm and effect.
- [ ] **Its question.** What does it ask of the player beyond "block in time"? Who to hit, when to hit, who to swap in,
      or which fighter to use.
- [ ] **Its life.** How does it arrive, stand idle, take a hit and fall? Give each its own version, with one moment of
      character.
- [ ] **Its company.** Does it change when it fights beside others? At least its common pairings should do something
      together.

## Design: before any drawing

- [ ] **Its own body.** It doesn't reuse another foe's model or moves, and bosses never do. ("shoudl have a new model
      that isnt a repeat")
- [ ] **No mouths.** No mouth, teeth or grin on any sprite, people or animals, not even in an attack pose; beards must not read as teeth.
      Only the painted talk portraits have mouths. ("remember no mouths")
- [ ] **No repeated moves.** No two moves in its kit share a shape, and none copies another foe's mechanic. Rhythm
      volleys are only the Duskwing's.
- [ ] **Its own take, with flair.** Every move has its own idea, a signature element and real contact, at the rival's
      level. ("use the rival as a baseline for vfx and fun")
- [ ] **A rule to play against** (elites and bosses): something the player learns and beats, like the rival's parry and
      pose or the Nest's Storm Charge.
- [ ] **Boss moves are set pieces.** A boss has one big move at half health and a modest first ultimate.
- [ ] **Studied.** For a creature type (dragon, beast, knight), look at how the best games do it first.

## Body motion

- [ ] **A reason for every motion.** Every movement has a reason and looks like real body movement. ("make sure when
      the enemy does stuff, there's a reason for it and it looks natural")
- [ ] **Anticipation, then follow-through.** A wind-up the player can read, a fast strike, then overshoot and settle.
      No linear slides between poses and no pose flashes.
- [ ] **Overlapping motion.** The head, tail, wings, hair and cloth trail the body and settle late.
- [ ] **Weight.** Landings compress, feet stay planted, and wingbeats are uneven (the downstroke lifts the body).
- [ ] **Turns and spins read as turns.** A three-quarter view if needed, never a half turn.
- [ ] **Every contact is an attack animation.** Nothing touches a fighter without a strike. ("make sure any time it
      comes in contact with people theres an actual animation for attacking")
- [ ] **No teleporting.** Nothing jumps from one spot to another; every change of place is the body travelling.
      ("I don't really like it when it teleports")
- [ ] **No cutaways.** It stays on the stage and the camera follows it. ("the cut to whatever that is also isnt very cool")
- [ ] **Entrance and fall.** It has its own entrance and its own fall.

How to check: run `python tools/mkstrip.py` and look at the frames one by one.

## Targets: who gets hit

- [ ] **It hits who it's next to.** It never comes up to one fighter and hits another, unless that's the point of the
      move. ("it's weird when the boss flies up to one of the characters and then attacks a different one")
- [ ] **Projectiles hit their target.** Every shot leaves the enemy and lands on the fighter being hit, and follows them
      if they move. ("make sure the enemy actually shoots their tareget")
- [ ] **The blade does the hitting, not the shaft.** At each blow, work out where the blade is (chest height) and set `reach` and the
  pose so it goes through the fighter. The fighter stays visible: a big blade is drawn just behind them, with less glow.
- [ ] **A multi-hit move is one motion that reaches everyone.** No light, wave or missile hopping from fighter to fighter: the body or
      weapon itself gets to each of them, or the move hits one. ("having a projectile move from player to player is overdone")
- [ ] **Not one hit each.** A move with a hit of its own for each blow has `wild: true` as well as `mix: true`, so it can stay on one fighter,
      jump away or come back. A kit has one move at most that sweeps through everyone. (2026-12-20: "less predictable than now")
- [ ] **The order is random.** A row move with its own shot for each fighter has `mix: true`, so the order changes every
      time. Bosses that walk to each fighter do the same, with the last extra blow on any of them ("make sure the full team
      targets are randomly chosen"). Only one sweep that passes along the row goes nearest first. ("make sure targeting is random")
- [ ] **It walks to the right fighter first.** It goes to the fighter it picked, not always the hero. Row moves start
      with the one it picked (`foeRow`).
- [ ] **Moves that hit the whole party stay in one place.** Unless the body itself hits each fighter, it stays in one spot
      and turns toward each one (`a.multi`). Moves that do walk the row are marked `walks: true`, and a single blow that
      goes to its fighter is marked `goes: true`.
- [ ] **It reacts when the counter hits, not on the block.** Until the counter reaches it, it holds the end of its own attack: no hurt pose,
      knock back or slide before that. ("the boss's hit animation ... it looks early")
- [ ] **Who is hit always reads.** The player can tell who's next from the body and the head, as well as the marks.
- [ ] **Few team attacks, and each one doable.** Bosses use few whole-party moves. In any that stay, blows on
      different fighters are at least 0.45 s apart, and the next target reads before the hit. Check with the human-like
      test bot.
- [ ] **Everyone is in the picture for the wind-up.** However big the scene, the camera has her and whoever is hit in it from before she
      goes until it lands, and the mark is on them only. ("the new part should be a bit easier to understand when or who the hit is")
- [ ] **Waits come before she goes.** Once she moves, it always takes the same time to land, so it can be learned.
- [ ] **Its effects have a page.** A row in `JOURNAL` (js/journal.js) for its own effects; `node tools/still/nlab.js tools/journal-check.js` finds any without a home, and says if the enemy is missing. A new act or Arena boss needs its picture of the place: tools/journal-places.js.
- [ ] **Marks show who, never when.** No rings or effects that count down to the hit. Timing is the player's job.
      ("i dont want the red circle under the character to tell you when the enemy hits, thats the player's job")
- [ ] **Aim lines are right.** Blows aim about 20 px up the target; the party are all one height.

How to check: run `python tools/aimcheck.py`, then again with each of `ko=1`, `aim=mage` with `goes=1`, and `walk=1`.

## Effects

- [ ] **Effects at Sable's level.** Every move has its own trails, impacts and sparks. ("those simple vfx add so much
      more")
- [ ] **A new effect for each climax.** No borrowed bursts at a move's big moment.
- [ ] **Effects come from the body.** Each effect leaves from the enemy's body or weapon and lands where the hit lands.
      No stray trail lines.
- [ ] **Lightning is jagged.** Bolts are erratic and branching, with kinks and flicker, never clean straight lines.
- [ ] **Fire looks like one body of heat.** Draw it as a single heat field, never specks or separate tongues.
- [ ] **It stands out.** Its outline reads against the stage it fights on; add a rim light if it's dark on dark.

## Readability and words

- [ ] **A foe tell line for every move,** one short sentence that says what happens and nothing else ("The orcas make a wave",
      "The Tusker throws an angry combo"). At most 44 letters. Never how the move works, how many hits, when to block or what a
      block earns (user, 2026-12-26: "NOT an entire move explanation"). They live in js/foetells.js, or in `tells:` in the
      enemy's own hooks file. A move that always hits everyone says so in the line ("all of you", "everyone", "each of you"); there's no
      WHOLE PARTY sign any more. Run `node tools/movecheck.js OUT --says --nopics --chunk=300 --jobs=4`: every list must be "none".
- [ ] **Statuses are icons.** Statuses show as icons with a hover, never as text.
- [ ] **Nothing covers it.** Its name isn't on it or on the enemy beside it, and it isn't behind the party's health bars, in every pairing the
      road can make: `node tools/audit.js tools/audit/hidden.js "" 6 '{"only":["part of its name"]}'` (user, 2026-12-25: "swordfish is blocked by the names")
- [ ] **Plain words.** Move names and lines use plain words a middle schooler can read: no AI tells, no stand-ins for
      plain words.
- [ ] **No text collisions.** Numbers and words don't overlap.

## Engine and balance

- [ ] **check.js is clean.** `node tools/check.js` shows no warnings for its moves (gathers, poses on landings,
      key order), and the replay digests match.
- [ ] **The auto-battle AI knows its moves.** Teach the AI every new move.
- [ ] **Balance hits the area's targets.** For area 1 use the 40/60/80% timing targets; for area 2 use
      `tools/area2bal.js`.
- [ ] **It works against any party.** Test it with one enemy and with a full party, with swaps, and with a fighter
      falling partway through a move.

## Hooks a new enemy or move needs (2026-12-23)

Each of these was missing on some enemy when everything was gone over, and nothing complained.

- [ ] **Its face in the turn order and at the Hearth.** Look at it: a shoulder or an empty card is not a face.
- [ ] **A shape of its own when it hits** (js/foeboost.js, js/foeboost-things.js) **and a sound of its own** (`FOE_HIT_SND`
      in js/foehitsnd.js), timed to the contact.
- [ ] **Varied waits.** A move whose hits come evenly goes in js/foerhythm.js, after
      `node tools/hitsync.js OUT.json --only=ID --rhythm=1,0.3` shows its body follows the change.
- [ ] **It lands on whoever it's aimed at, in any row.** Effects that run along the floor go to the target's own line, not the enemy's.
- [ ] **The attacker and the one being hit are both in the picture.** A flier that attacks from high up has `camTall` on the
      move. Look at the party panel's corner too.
- [ ] **The number of hits the Archive shows** is right (`FOE_HITS` in js/foehits.js), if the move's length varies.
- [ ] **A tell line for moves it learns later,** not just the first ones.
- [ ] **Elites are in `ELITE_KIND`** (js/items.js); optional bosses are written down when beaten (no materials needed).
- [ ] **A new status has an icon,** and the enemy's count on screen is a number, not an object. Run
      `node tools/audit.js tools/audit/drawn.js "" 6` and `tools/audit/badtext.js`: they draw every fight and catch both.
- [ ] **A file that changes motion or timing is in tools/film.html by hand.** `node tools/syncpages.js` does the other pages, not this one.
- [ ] **Hits send people the right way.** A blow that comes from behind them or from straight above needs `art.hitWay` (js/hitway.js), or they fall back towards it. Look at every hit close up: `node tools/smoothcheck.js OUT --hits MOVE:FIGHT::skill=1;noguard=1`.
- [ ] **It's smooth.** The same tool lists jumps, flickers and slow pictures. A light that isn't a hit needs `in` (seconds to come up).

## Showing it

- [ ] **Film every move.** Make a GIF of each move (one mkgif at a time) and send them to the user.
- [ ] **Clean up after.** Close your headless Chromes, and delete the films once the user has seen them.
- **Anything that happens as a turn starts** goes in TURN_STEPS, turnMends or anyFoeTurn (js/engine.js), with its time in turnFxTime, so it plays before anyone acts. Run tools/turnfxcheck.js
