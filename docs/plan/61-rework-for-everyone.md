# Plan 61: Ash's rework for everyone

2026-12-16. The user asked for "everything the characters do" to move with the same quality as Ash's rework: weight
that loads, transfers and lands, and body movement realistic to an extent. Then they sent a handoff they wrote
(E:\hyuugame\docs\reference\ash-animation-handoff.md, with ash-movement-study.html and the same documents in a zip).
It widens the job to every enemy and all eight secret bosses, and says how to show the result.

What the handoff asks for, in short:

- Each fighter keeps their own mass, temperament and rhythm. A heavy one has to catch their momentum, a fast one is
  decisive, a hovering one visibly moves in the air and recovers.
- Every action shows a load, a plant, a drive (hips, then chest, then hand), a contact silhouette on time, a
  follow-through and a recovery.
- Nothing about play changes: hit times, input and guard windows, tells, fake-outs, hit counts, targets, phases, slow
  motion, the clock.
- Edit whatever owns the visible motion (keys, procedural paths, effect paths), not only the keys.
- In pair moves the giver and the receiver load and recover at different moments, and meet on the shared event.
- Show old against new on the same seed, at game speed and slowed down, labelled, with a list of what is covered.

Everything is behind `ANIM59`; `?kit=old` shows the old version.

## Tools

- Party: `castStroke`, `castFlow`, `castMover`, `castLive`, `castRetime`, `castWeigh` (js/cast.js); plan 60.
- Enemies: `smStage(art, { feet, hips, chest, arms, point })` (js/moves.js). On any move from a still pose each part
  keeps its own clock: into a hit the feet first, then hips, chest, arms, and the striking point last at speed; into
  any other pose the same order, softer. Keys land when they did. On a smoothed enemy it adds to the smoothing (lag,
  holds and run-on are kept, and a lagged part is never staged); on any other it is a pose blend. Staged arts are
  drawn 60 a second.
- Pair moves: both of the pair, at 60 a second, with each fighter's own timing (js/paircharge.js, the end).

## Order

1. Pilots: Simon's Passata, the golem's Haymaker, the Saint's Moonwheel.
2. The eight secret bosses (two helpers): Ink Master, Sable, Six-Shot, Shrouded Man (js/stage/bosses-a.js);
   Collector, Saint, Nobody's four forms, Two as One (js/stage/bosses-b.js).
3. The regular enemies (js/stage/foes.js): the people on the party's body, then each beast's own staging.
4. Pair moves: the hand-offs, starting with Crossfire's two sword passes.
5. Films: old against new, game speed and half speed, labelled.

## Where it stands

| Group | Done |
|---|---|
| Party, every move | plan 60 and its second pass (castFlow, reactions, items, Simon's and Tess's move-by-move passes) |
| Pair moves | timing and weight for both of the pair; Crossfire's two sword passes staged (Simon gathers and reaches up for the catch, the sword's weight dips him; Ash reaches up for it on the way back); paths push off from standing and brake into a stop where nothing is hit (psWeigh, js/pairscene.js); a partner's own hit freezes the partner, not the move's owner |
| Golem, tusker, Duskwing, Nest Hunter, Shell Beast | staged, with a temperament each (heavy, quick, air: SM_TEMPER in js/moves.js) |
| The people (Ash Walkers, Rod Bearer, Gleaner, Storm Dancer, Bell Wardens, the Stranger, the rival, Sackhead, Quarry Ox, Miller, Netter, Keg Runner, Lamplighter, Brazier Bearer, Ash Pilgrim, Tamer, Ash Painter, Thorn Knight, Lancer, Smith, Road Ogre) | staged |
| Secret bosses | done: Ink Master (heavy), Sable (quick), Six-Shot (quick, his act's timings kept), the Shrouded Man (air) in js/stage/bosses-a.js; the Saint (air), the Collector (heavy), Nobody (quick, form 4 air), the Two as One (heavy, then air) in js/stage/bosses-b.js. Ledgers: docs/anim-pass/coverage-61-bosses-a.csv and -b.csv |
| The other beasts (staged with their own channel groups in js/stage/foes.js; per-move weight poses still to do: stag, Bearer, Shellback, Rockjaw, Fogfang, Stalker, Moth, Crawler, Jackal, Beetle, Kite, Ram, Whelp, the Thing on the Roof, Quickscale, Coal Toad, Stilt Walker, the mail and door foes, Strider, Cairn, Drake, Ash Mother, Cloud Eel, Hoard, Black Sun, Sawyers, Hush Owl, Swarm) | to do |
| The Master | left to the other session (its files are theirs) |

The coverage lists are docs/anim-pass/coverage-61-*.csv.

## Fixes found while filming (2026-12-16)

- Ash's ultimates and pair moves were sampled 30 times a second: View.dispTime asked his kit's art (ART.hero, no rate) and not
  the art he is drawn with (heroGC, 60). Now 60, except Last Ember and Twin Embers, which stay as they were.
- In a pair move, the freeze on a partner's hit held the owner's clock (who wasn't hitting), then rushed it to catch up and
  skipped the start of their next step, while the partner who struck kept moving. Now the partner freezes on their own hit
  and eases back to the clock (w.part), and the owner is not held.
- View.hipsOf moved every art with an hx channel by it; many use hx for a part of their own (Nobody's hips in his own rig,
  the crawler's neck, the hush owl's head, Six-Shot's hat). Now only arts with hipsHx (the three cast-rig party members,
  Sable, the Ink Master).
- Before and after: tools/compare.html runs the old (&kit=old) and the rework side by side in the live game code, started
  together (tools/film.html &show=1 on each side). It has the ten pair moves and eight secret-boss moves; add more to CLIPS.
- Films: tools/film.html &pairwide=1 holds the camera on the whole stage through a pair move; with &crop=0,0,1280,720 the
  whole screen is filmed (the default crop is a 820x330 box round the fighters).

Open, from the helpers: after a hit freeze an enemy's drawing catches up at about twice the speed (Sable's second wind-up plays in about 0.06 s); smStage's
blend has no planted-foot hold (it only matters for arts whose hx is the hips); the Two as One's sword tip jumps where
asoRig clamps it to the floor.
