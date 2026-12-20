# 66. The Storm Drummer: an optional boss for the Ash Flats

Built 2026-12-19 on the user's ask: "Design an epic secret boss and build the whole thing".

The first build was a huge kneeling giant held by four chains. The user: "I wanted something more like pixel art like
the six shot or ink master or nobody". Three human-sized looks for the chained idea were drawn and turned down: "no like
just give me a new epic cool boss". The giant and its files are gone. This is the new boss. Every choice is mine and is
waiting on a verdict (docs/open-verdicts.md).

## Who

A festival drummer practising alone by the road. White hair swept back like a cloud, red paint under one eye, bare
arms, wide dark trousers, a thick red rope round his waist. On his back, a gold hoop with five small drums. He plays
them with two sticks, and lightning comes down where he means it to.

Drawn the way Six-Shot and the Ink Master are: head and torso in pixel letters, limbs, sticks and ring in code. Dark
body, one glow (the gold-white of a lit drum and of lightning), one accent (red rope, red paint).

Voice: a band leader. Short, exact, counts people in. Pleased by anyone who keeps time.

## The rule: Five Drums

- Every attack of his that gets through lights one drum (Storm Front lights two).
- Each lit drum makes him hit 10% harder.
- With all five lit, his next turn is Five Thunders on everyone. Then the drums go dark.
- A CLEAN block puts one lit drum out. Breaking him puts them all out.

The ring on his back is the meter: the lit drums glow. A status icon counts them too. Good blocking keeps him from
ever reaching five, and the event pays extra for that.

## Moves

| Move | What |
| --- | --- |
| Two-Beat | two quick beats, two small bolts on one fighter |
| Thunderclap | both sticks on the top drums, one great bolt on one fighter |
| Rolling Thunder | a roll round the ring, a bolt on each of three fighters |
| Skyfall | he jumps high and comes down on one fighter, sticks first |
| Storm Front | a spin, both sticks out: wind and sparks on three fighters, and two drums lit |
| Five Thunders | the ring opens wide over him, the sky goes dark, five drums, five bolts, the last the biggest |

Every bolt is led by its drum: the drum flashes, a thread of light goes up from it, then the bolt lands. Blows on
different fighters are 0.45 s or more apart. Row moves pick their order at random.

## Where and what he gives

Act 4 (the Ash Flats), all five met, row 3 or later, half of all runs. Road event `drumman` (js/drumman.js). His stop
gets its own map icon once fought. Losing ends the event, not the run. Walking away: he plays the party down the road
and they find themselves marching in step.

- **His Spare Stick** (keepsake, party): every 3rd clean block gives everyone 1 Focus.
- **Thunderhead** (relic, hero), the first win: every 4th clean hit knocks a quarter off the enemy's stagger bar (every 3rd at 5 stars).
- +1 Heartstone, +1 more if he never got to play Five Thunders, +1 more if they already have the sword.

## Music

Two songs on one tune, the big drums in front (js/songs/boss-drummer.js). "Keep Time": D minor, 144 bpm, a festival
beat, bars where only the drums play, First Light on one violin in the calm. "Five Thunders", from the first time all
five are lit: E minor, 160 bpm, everybody, organ, choir at the end.

## Files

- js/foes/drummer-moves.js: the rule, the moves, the kit, the status icon and glossary
- js/foes/drummer.js: his body, poses, the ring
- js/foes/drummer-fx.js: lightning, sounds, how he is found, how he falls
- js/drumman.js: the road event, prizes, map icon, what he remembers
- js/songs/boss-drummer.js: both songs
- one line each in js/main.js, js/music.js, js/foetells.js, js/coach.js (the FIVE DRUMS lesson)
- Play: tools/playroad.html?event=drumman. Film fights: `drummer`, `thd3`, `thd5` (drums lit at the start), each with an `...Act` version.

## Balance (tools/area2bal.js 6 Drummer, level 10)

40% skill: won 4/6. 60%: won 6/6 with 56% HP left, 131 s. 80%: won 6/6 with 68% left, 106 s. (Six-Shot runs about 130 s.)

## Not done

- No drawn scene for the road stop: the event uses the plain talk window.
- Auto-battle has no special knowledge of him. Nothing about him needs a choice of target.
- Nobody has played him by hand yet.
