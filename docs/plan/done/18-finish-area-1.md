# Plan 18 · Finish area 1

The user, 2026-12-07: "finish area 1 completely and once it's done let me know to check the gifs, once you get to it,
give the boss a lot variety of moves and make it fun to fight".

Area 1 still has three stand-ins (js/act2.js, js/acts.js). This plan replaces them with bodies, moves and fights of
their own, from plan 12 (story) sections 6-8. Names stay roles: the user names everyone.

| Who | Where | Stand-in now | Built here |
|---|---|---|---|
| The stranger (the villain), fight 1 | act 3 boss, the Lantern Abbey | golem, golem, tusker | js/foes/stranger*.js |
| The rival, duel 1 | act 2, the third row, once | the hero recoloured gold | js/foes/rival*.js |
| The hunter (mother Duskwing) | drops into one act 2/3 fight a run | the Duskwing recoloured | js/foes/hunter*.js |

Every rule from the sprite library holds (sprite-library/GUIDE.md, DESIGN-PHILOSOPHY.md): their own skeleton,
near-black with one glow, one signature image, each move its own outline, sound, range and reason, warnings in the
exact shape that hits, nothing moving in the last 0.24-0.35 s before a blow, landings readable at every battle speed.
Checked with 24+ bot fights, the timing audit and `node tools/check.js`; every move filmed as GIFs.

## 1. The stranger, fight 1 (act 3 boss)

Plan 12: he fights from the middle of the Abbey hall and hardly moves. Calm. Lanterns high up shield and mend him
(the archer shoots them down). Bells ring harms (the healer's songs undo them). The great bell swings across the
field on its chain. Lantern light puts one of them to sleep. He sings the healer's songs back slightly wrong. He ends
the fight himself and thanks them.

**Body.** A tall man, about twice the hero's height, in long layered grey-black robes that hide his feet; long grey
hair, a kind lined face; a tall crooked staff with a paper lantern hanging from its hook. Strips of cloth with small
bells hang from his stole. Near-black with one glow: the pale gold of his lantern. Signature image: standing still in
the middle of the hall, the lantern held high, three lamps hanging in the dark above him.

**The lamps.** Three hanging lamps (their own units, high up: swords do a third of their damage, arrows and spells all
of it). While any lamp burns he is warded (he takes half damage). On their turns the lamps mend him or pour a sleeping
light on one of the party. In his second phase he relights the fallen ones once.

**His moves** (a lot of them, each its own rhythm):
- Lantern Arc (quick): the staff swung low from where he stands; the lantern swings on after it on its hook. 2 hits, uneven.
- The Long Walk (slow): he walks right up to one of them, lantern high, unhurried, and taps them with the staff. 1 heavy hit after a long walk.
- Hand Bell (medium): three rings of a small bell; each wave rolls over one of them; the last silences.
- A Question (cunning): he asks one of them something from their own story. A long quiet, then one press: only a perfect block keeps them steady (else Weak).
- Banked Fire (cunning, phase 2): he closes his hand over his lantern and the hero's ember dims: no fire skills for two turns unless blocked perfectly.
- Call by Name (cunning, phase 2): he calls one of them off the stage: a forced swap with the bench, unless blocked.
- The Wrong Song (magic, phase 2): he sings the healer's song back with the last notes late. 4 hits on her rhythm, the last off it; Confused.
- Relight (phase 2, once): the fallen lamps are lit again.
- The Great Bell (set piece, opens phase 2, then every fifth turn): the Abbey's bell swings in across the field on its chain, back, and across again: three passes over the whole party.
- Lantern Fall (set piece, opens phase 3): he lets every lamp fall; each comes down on one of them and bursts.
- Last Light (phase 3): the lantern lifted, its light gathered to a point and loosed in a beam. 1 hit, very slow, huge.

**The end.** At a quarter of his health he stops. He lowers the lantern, thanks them, and walks away (the fight is won).

## 2. The rival, duel 1 (act 2)

Plan 12: a proud, likeable show-off with his own ember blade, a different-coloured fire. Showy fast strings with a
pose at the end that is a real opening. He calls his moves out loud. He blocks out-of-time cuts and counters a sloppy
string. Losing doesn't end the run; he leaves a potion. Music: "Crossed Blades", "Steel Unbound".

Body of his own on the party's rig (js/cast.js), drawn like the duelist: taller than the hero, long gold-trimmed
coat, his own hair, a broad ember blade burning white-gold. Moves of his own (5+), his called names as words over
him, a pose after each string that he can be hit out of for extra.

## 3. The hunter (mother Duskwing)

Plan 12: far bigger than her flock, a scar over one eye. She drops into one fight a run from act 2, diving from off
screen; she carries a storm that changes the sky; she grabs a back member and carries them off for a turn.

Body: the Duskwing's skeleton (js/wyvern.js) with her own build drawn on it: much bigger, heavier neck and crest,
torn wing membrane, the scar, storm-dark colours with one gold eye. Moves: the Storm Call and Skyfall kept and
redrawn, plus the grab-and-carry, a diving entrance, and more.

## 4. Wiring and checks

Each goes into the acts (js/acts.js, js/act2.js), its story scene (stand-in panels; prompts in
docs/look/cutscenes/prompts.txt and docs/look/art-wanted.md), and music. Then the checks and GIFs in
docs/look/foes/, with a verdict list in docs/playtest/.
