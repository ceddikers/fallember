# Plan 60: the movement rework for the whole party

2026-12-16. The user, after Simon's weight pass: "can we use this new idea and revamp ALL of the animations in the game
for player characters?" The idea is Ash's rework (docs/anim-pass/ash-rework-study.md): drawn 60 times a second, each
part of the body on its own clock into a hit (feet, hips, shoulders, hands, the weapon last), real time into each hit,
weight that moves from the back foot to the front, planted (no knock back). Everything is behind `ANIM59`; `?kit=old`
shows the old version.

## The shared tools (js/cast.js)

- `castStroke`, `castBlend`: the stroke into hits for the bodies built on js/cast.js (Simon, Tess, Celestia).
- `castLive(P, who, art, blend)`: switches a fighter on (60 a second, the stroke, planted). `blend` chooses which keys get
  a stroke.
- `castRetime(who, o)`: gives hits time. Each hit lands when it did, and the keys before it move earlier.
- `castWeigh(P, C, w, names, sink)`: puts the hips `w` of the way from the back foot to the front. The feet stay on
  their spots and the hips travel (`hx`, placed by `View.hipsOf`). A stance wider than the legs keeps the back foot
  planted closer in, with that leg straight.

## Who got what

| Fighter | 60 a second | Stroke order | Timing into hits | Weight |
|---|---|---|---|---|
| Ash | yes (E: rework) | yes (E: rework) | rework, plus Hearthguard 0.045 → 0.11 s | rework |
| Simon | yes | yes | 0.035–0.05 → 0.09 (thrusts) / 0.11 s | wind-ups 33%, hits 60%, follow-through 64%, one-foot moves over the standing foot |
| Celestia | yes | yes | tolls: lift and strike 0.04/0.03 → 0.08 s each; Lantern Comet throw 0.1 s | foot to foot with the song: lift 33%, toll 62%, stamp 68%, the other side 40%, knee up 25% |
| Tess | yes | draws: feet, hips, shoulders, bow arm, then the string; a release snaps the string hand back first | releases stay 0.04 s (a string is fast); her body blows 0.09 s | full draw 42% (a pixel lower), release 50%, follow-through 57%; shots with their own body move keep theirs |
| Sophie | yes | hips, shoulders, then the hand and grimoire last; a long throw curves out | casts 0.04–0.07 → 0.08 s | her legs are whole drawings, so her weight shows in her hips and shoulders arriving before her hand |

## Everything else they do (second pass, 2026-12-16)

The user asked for the rework in everything the fighters do, to the same standard as Ash's.

- **Between poses** (`castFlow`, `castMover` in js/cast.js): wind-ups, follow-throughs, going home, items, a guard,
  dodging and being hit no longer move every part at once. The hips and feet go first, the shoulders and head a moment
  later, then the arms, and the weapon trails in last. Walkers lift a foot that travels more than 3 px; Simon glides.
  Coming home from a blow gives a small skip. Sophie has her own version (`mageFlow`, js/plus/mage.js).
- **Reactions** (`View.reactAt`): drawn 60 a second, with the same motion.
- **Items** and **Furnace Heart** now use it. Last Ember and Twin Embers still don't (they share Last Ember's poses).
- **Pair moves** (js/paircharge.js, the end): both of the pair. The partner's track is drawn 60 a second and knows its
  move. Hits get each fighter's time, and so do the blows in the middle of a run; wind-ups between hits take at least
  0.08 s out of the hold before them. Nothing lands at a new time. A pair scene's own paths keep the hips' travel
  (`View.hipsAlong`). The four enemy pair moves are left as they were.
- **Celestia:** weight back when hit or hopping away (35%), braced behind the staff (40-42%), hips over the standing
  foot with a knee up, and Lantern Comet's staff swing 0.04 → 0.09 s.
- **Sophie:** gathers a pixel back before a cast thrown forward and puts her shoulders a pixel further into it.
- **Simon** (a full move-by-move pass, in three blocks at the end of js/plus/duelist.js): a dozen copied poses that
  missed the first weight pass (Riposte, Death Spiral's coil, Crossfire and Great Bell cuts); a deeper Fleche; weight
  back when hit or guarding; level blades on contact (rising cut, split leap, Great Bell); Remise's spin no longer
  starts before the glide ends; the axel's take-off 0.05 → 0.08 s, and he lands from his lowest turn.
- **Tess** (a full move-by-move pass, the block at the end of js/plus/archer-lore2.js): she takes an arrow from the
  quiver and nocks it before every draw (her string hand used to jump 8-15 px in one drawing); her fingers leave the
  string on the first drawing of a release; the string reaches her face at 80% of the draw and she settles; a foot
  that moves is lifted (sliding feet 33 → 7, the 7 on purpose). Gore Shot lunges after the arrow; Heartseeker is back
  on one knee (Knell had taken its pose names); Gale Shot and Falling Star's last shot snap the string, then throw the
  body; Tether Shot and Snatch haul back over the back foot (19%, 10%); Hawk Dive's spring 0.12 s, evened out.

## Left alone on purpose

- Last Ember and Twin Embers, as the rework left them. Last Ember's poses are not to be touched.
- Tess's arrow releases (a string is fast).
- Simon's teleport cuts and taps (Coup, Rend, Expose, Death Spiral, Last Curtain), where he is somewhere new for each
  hit.
- The Lock Horns moves (one boss's struggle), made after these files load.

## Checks

The press timing check (`tools/cuecheck.js`) gave 1478 cue frames and 0 faults. The judging check (`tools/check.js 20`)
gave "judged differently 0" on every row. No console errors.
