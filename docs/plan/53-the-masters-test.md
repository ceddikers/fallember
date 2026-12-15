# 53 · The master's test (2026-12-15)

The user, on area 3's first scene: "i think maybe we can open with the master fight actually, to test if they're ready
as a final area 2 act 3 boss (kinda secret but really just comes after the last boss)". Then: "i leave it to you and you
make stuff and i'll approve".

So: **after the dragon, the master fights the party in the yard.** It is area 2's real last fight. Beat it and area 3
opens. Nobody says it's coming.

## 1. Where it sits

| When | What happens |
|---|---|
| The dragon falls | As now: the embers rise, the hand on the edge of the wound, cut to black (scene 18, plan 27) |
| Home | **Five back** as now. It ends with the master: "Get some sleep. Ask me again when you can stand up straight." |
| The next morning, straight on (new) | **Stand up straight.** The yard at dawn. The hero is already out there with the practice swords. He asks again. The master puts his tea down. The others come out to watch, then the master tells them to pick up their weapons too. The fight |
| Won | **Good enough.** He stops the fight himself. The area 2 clear screen. Area 3 opens at the Gate |
| Lost | Nothing is taken: area 2 is still cleared, the run's spoils come home. Area 3 stays shut. The Gate gets a new destination, **The yard**, a single fight, to try again whenever they want |

- It isn't on the map and isn't marked anywhere. That's the "kinda secret" part. The first time, it just happens.
- **Every later area 2 clear doesn't bring it back.** Once won, the yard closes.
- The yard is the field the town already has (`yard`), at dawn.
- All five fight. The swap, Kindle and pair moves all work. He is alone.

## 2. Who he is in this fight

He taught the hero everything. He has watched every one of the party train in his yard between runs. **He knows their
habits, and he grades them out loud.** It's a test, not a fight to the death: he never draws a real blade, only the long
wooden practice sword he always carries.

- **Voice:** very few words. "Late." "Again." "Better." "Who's tired?" Dry, never cruel. He doesn't praise anyone until
  the end, and then it's two words.
- **Look:** the one in town (js/keepers.js KEEPER_MASTER): white topknot, white beard, dark green wrap, a gold knot at
  the belt, the wooden sword. Drawn again at fight size in the fighters' style. Three takes shown first (section 6).

## 3. What makes him his own

Checked against every boss so far (docs/enemy-checklist.md). The ones closest to him, and how he differs:
- The Frozen Bearer fights in the hero's style at half speed, then full. **The master doesn't copy anyone.**
- The rival blocks badly timed cuts and counters a sloppy string. The secret boss only lets perfect presses through.
  **The master lets everything through. What he punishes is the same mistake twice.**
- The Collector takes moves. **The master takes weapons, for one turn.**

His one rule: **"Again."** When a fighter blocks one of his blows badly (late, early or missed), he stops, says
"Again.", and does that exact blow to that fighter again on his next turn, slower the first time. Block it clean and he
says "Better." and moves on; that fighter gets a little Focus. Miss it twice and it lands full strength. It's a drill,
like a real lesson: it makes the player fix the thing they just got wrong.

## 4. His moves (ideas)

Every move: whole body, the sword lands with him, his own trails (pale wood-grain streaks and dust, no fire, no magic
glow). Damage is set later with the auto-battle runs.

| # | Move | Kind | What happens |
|---|---|---|---|
| 1 | **Basics** | Physical | Three plain cuts, high, low, high, at one fighter. The plainest thing in the game, done perfectly. Two-beat rhythm the player already knows from the hero |
| 2 | **Footwork** | Physical | He steps through the party's line without seeming to hurry and taps each of them once on the way, in a random order (`mix`). Light hits, five presses |
| 3 | **Who's tired?** | Cunning | He points his sword at whoever has been on the stage the longest and goes after them for two turns. Swap them out and he nods |
| 4 | **Pick it up** | Cunning | A flick that knocks one fighter's weapon out of their hands. It lands behind them. On their next turn they either fetch it (the turn is spent) or fight bare-handed (weaker, but they act sooner) |
| 5 | **Again.** | Rule | Section 3. Any badly blocked blow comes back |
| 6 | **Five Students** (set piece, phase 1, at 60%) | Physical | He moves so fast there are five of him, one in front of each fighter, each one in a different school stance. They all strike at once, one press each. **The fifth one, in front of the hero, is a girl with a ponytail, and her cut leaves a trail in the colour of the hero's ember.** The hero's sword hums. Nobody says anything. (The player may not catch it the first time. The second time they will) |
| 7 | **The First Form** (ultimate, phase 2, at 30%) | Physical | The school's first cut, the first thing he ever taught the hero. The stage goes quiet. He walks slowly to each fighter in turn and does it once: one long, honest wind-up, one press. Then he stops and lowers the sword. That is the end of the fight, win or lose the presses: block them all clean and the clear screen says so |

**Phase 2 (from 50%):** he takes the tea cup off the fence and sets it down somewhere safer. After that "Again." brings a
blow back at full speed, not slower.

**His second form (2026-12-15, the user: "i want him to go roshi on them in his second form"; look approved after three
rounds: "he looks dumb", "the neck is a bit awkward", "can you put some care into it", "the chest feels a bit too big", then
"Yes, build it").** At half health, instead of the tea cup: **Full Strength.** He sets the sword's point on the boards and
breathes in; a flash and a burst of steam, and he steps out of it twice the size, the top torn off and the sword through his
sash across his back, flexing. His head and moustache stay exactly as they were (the joke). From here he fights with his hands,
and "Again." comes back at full speed:
(2026-12-15, the user on the first set: "i think he could be way cooler, just change the moves overall to be more cool".)
- **Hundred Fists:** a dash in, four fists as fast as he can throw them, then an uppercut from the floor.
- **Earth Splitter:** he jumps out of sight, his shadow grows under the first of them, and he comes down with both fists;
  the floor splits down the line and bursts up under each of the others.
- **Who's tired?:** he points at whoever has been out longest, then charges them shoulder first and skids out past them.
- **Air Fist:** from where he stands, two punches at the air; balls of hard air cross the yard, maybe at two of them.
- **Whirlwind:** he spins across the yard with both arms out, hitting each of them in turn, then wobbles home dizzy.
- **Big Shout:** he breathes in until his chest swells, then shouts; the shout knocks into all of them, nearest first.
- **Too Slow:** he is suddenly behind one of them (afterimages trail him): a chop to the back of the neck, then in front
  again, a flat palm to the chest, then home in a blur.
- **Catch!:** he stamps, a slab of the floor jumps up into his hands, he staggers under it, then throws it at one of them.
- Earth Splitter lands where its shadow is (fixed 2026-12-15: the shadow had gone to the nearest, Ash, while he came down
  on the one the move was after, Sophie).
At 30% he is spent: he lets the breath out, shrinks back to himself under steam, and does The First Form with the sword.
Body: js/foes/master-big.js (a hand-typed torso, 28 by 24, never scaled; arms, legs and sash in code). Looks:
docs/look/foes/master/second-form*.png; films 7-12 in the same folder.

**He doesn't fall.** At 30% he does The First Form and stops. If the party falls first, he helps them up.

## 5. The scenes

Written in plan 14's voice: a second of quiet before the first words, nothing said straight out.

- **Stand up straight** (before): dawn. The hero is in the yard. "You said ask again." The master looks at him a long
  time, puts the cup on the fence post. "Fine. All of you, though." Celestia: "Before breakfast?" "Before breakfast."
- **Good enough** (after a win): he lowers the sword. Everyone's on the ground or nearly. "Good enough." Tess: "That's
  it?" "That's a lot." He picks the cup up again and it's cold. He drinks it anyway. Then, to the hero only, while the
  others are getting up: "She was faster." And he goes in before the hero can ask who. (The first time the player hears
  of "her" from anyone but the sword.)
- **Lost:** he helps each of them up, one at a time, and says one thing to each about what they did wrong. Then: "Come
  back when you've slept."

## 6. Order to build

1. **His fight body is his town model** (the user, on three new looks: "can't we just use the same model"). js/foes/master.js
   draws KEEPER_MASTER as in town; the only addition is that each leg leans to where its foot is, so he can step and lunge.
   Five poses drawn (docs/look/foes/master/poses.png, tools/master.html): at rest, ready, raised, cut, hit.
2. His body: idle, walk, hurt, the hand-up at the end. Filmed.
3. Moves 1 to 4 and the "Again." rule. Filmed. **Built 2026-12-15** (the user approved the poses: "yes build his moves"):
   js/foes/master-moves.js (moves, rule, choice of move), js/foes/master-fx.js (wood knocks, pale smears, dust, AGAIN. / BETTER.),
   films in docs/look/foes/master/. The First Form built with them; he stays at 30% until it's done, then yields (engine: kit
   `holds`). Simplified for now: Pick it up gives Weak for two turns instead of the fetch-or-bare choice; the tea cup at
   half health is not drawn (Again. still speeds up). Not yet in the run; stand-in numbers (node tools/area2bal.js 30 master).
4. Five Students and The First Form. Filmed. **Five Students built 2026-12-15** (film 17): at 60% (before Full Strength
   at 50%) he stays where he is with his sword low, and a pale copy of him in a different stance stands in front of each
   fighter on the stage; they cut a fifth of a second apart, one press each. The one in front of the hero is a girl with a
   ponytail, drawn from the hero's own body in his ember colour; her cut is ember too, and his sword hums after it.
   (Choices made alone: copies only for the fighters on the stage, not five every time; the girl uses the hero's body
   until the sister gets her own drawing in area 3.)
5. The scenes, the fight's place in the run (after Five back), the yard on the Gate after a loss, area 3 opening on a win.
   **Built 2026-12-15** (js/mastertest.js; films docs/look/foes/master/18-mt*.gif): "Five back" ends and the morning
   comes straight on, the first time only (Stand up straight, then the fight in the yard, the party as chosen, at full
   health). Won: Good enough, Bank.story.masterWon, area 3 at the Gate. Lost: he helps them up (one thing said to each),
   area 3 stays shut, and the Gate gets a row, The yard ("Ask him again."), which goes straight to the fight. Area 2 stays
   cleared either way. A save that had already seen "Five back" gets The yard too; one already past area 3's first act keeps
   area 3. Choices made alone: his three lines to the losers are general (not about what each did in that fight), and the
   retry has no scene before it. Still to do: the fight's end prompt says "the run is over" on a loss (main.js, after the
   plates change there is done).
6. The auto-battle taught: block clean on "Again.", swap on "Who's tired?", fetch the weapon or not.
   **Built 2026-12-15** (js/foes/master-moves.js, mtAutoOn; tools/area2bal.js calls it). Auto-battle swaps out whoever
   Who's tired? is after when someone on the bench has over half health (he nods), and Braces anyone he hunts or owes a
   blow to when that blow could drop them (the hero, who never leaves the stage, included). Auto-battle doesn't press keys,
   so "block clean on Again." is for the test bot: it blocks a repeat with half of its missing skill added back, as a
   player who heard "Again." would. Pick it up still gives Weak (step 3), so there is no fetch choice to teach yet.
   node tools/area2bal.js 12 master: 40% 0/12, 60% 6/12, 80% 10/12 (before: 0/6, 2/6, 4/6).
7. His song: the master's theme in the house style (it can use the yard's town music as its start).
   **Built 2026-12-16** (js/songs/boss-master.js; js/music.js plays it for him). "Again.", B-flat, 132: the yard's march
   tune on horn and violins, wooden swords knocking under it; AGAIN. plays its first two bars, stops dead on two knocks, and
   plays them again with more players; First Light on one violin in the slow part; the climb; the tune in C. "Who's Tired?",
   from his second form, B-flat minor, 152: the same tune heavy, giant drums; First Light with the choir in THE FIVE; the end
   in C minor. node tools/songcheck.js: clean. Verdict pending.
8. Balance: about half of runs win at 70% timing at area 2's end levels; a loss costs nothing.

## 7. Choices I made without asking (change any)
- It follows Five back straight away, the next morning, rather than waiting for the next trip out.
- Losing costs nothing, and the yard stays on the Gate until he's beaten.
- He never falls; 30% ends it.
- "She was faster." is the first time anyone but the sword mentions her.
- The fifth of the Five Students is her.
