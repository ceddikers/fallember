# Plan 58: a payoff for clean play, for everyone

Written 2026-12-16. The user asked whether every character has "some sort of satisfying moment? they dont have to be slow
mo but stuff like simon swiping his sword to pop the procs etc", and after the survey below said: "yeah id like them to
get those satisfying moments, and please make simon's skill menu easier to understand what is a builder and spender but
keep it not AI written".

## What there was (2026-12-16)

- Ash: a slow-mo finishing hit on every attack when all presses are clean (plan 57), and a held follow-through.
- Simon: his Mark spenders end in a slow-mo set piece, but it plays with any Marks, perfect string or not. His builders'
  twirl plays on any finish. Feint and Estoc got nothing on a clean thrust.
- Sophie: a good key builds the same piece of the spell as a clean one, so an all-clean spell looked the same as an
  all-good one. Only the key row did something.
- Tess: a ting and a flash on each clean release. Her one-hold shots had nothing more.
- Celestia: a chime per clean answer and a flourish on the slab over her head. The song's light always looked the same.

## The rule

- When every press of a party member's move is clean, the move ends with a moment of its own: something in the fight,
  not just over the keys. Good presses never get it.
- It changes nothing in the numbers (Ash's finishing hit is the only one that adds damage). It is a reward you see and
  hear.
- Not for ultimates, pair moves or items. Not when that blow wins the fight (the win's own freeze plays then).
- Each fighter's is drawn new for them (no borrowed bursts) and fits how they fight.
- One shared hook, js/payoff.js: `Payoff.on[kind](V, e)` runs as the move's last blow lands, all clean.

## The moments

| Who | Moment |
|---|---|
| Simon, builders (Passata, Remise, Tierce, Arabesque, Flèche) | Every Mark he just laid lights up on the target one after another, a quick ripple, and he snaps the blade up in a salute with a glint down its length |
| Simon, single thrusts (Feint, Estoc) | He holds the lunge a beat longer, and a thin line of light runs off the point and on past them |
| Simon, spenders with a perfect string (Coup, Rend, Expose, Death Spiral) | After the burst, one flick of the blade pops a last ring of gold sparks off them, with its own sting |
| Sophie, every spell | Overcharge: as the spell lands, the pieces her keys built flare together once more in her element's colour, her grimoire flashes, and a short rising chord plays |
| Tess, every shot | The last arrow is followed in a short slow-mo, the camera on it, and it lands with a pin of light that stays in them a moment |
| Celestia, every song | The bell rings out in a full chord, and a soft column of light comes down on whoever the song was for |

## Simon's skill menu

- In the fight's skill list, his moves already said +MARK / USES MARKS. Now they say BUILDS MARKS or SPENDS MARKS.
- On the Skills screen (loadout), his rows get the same word next to the cost, and the card under them starts with one
  plain line saying what kind of move it is.

## Steps

1. The hook (js/payoff.js), and the words in Simon's menus.
2. Simon's three moments.
3. Sophie's overcharge.
4. Tess's arrow.
5. Celestia's chord.
6. Film every one, all clean and not all clean; run node tools/check.js and node tools/keytiming.js.
