# The polish pass (2026-12-22 and 23): every change, and how to drop one

Kept, all of it: "yeah they all look good commit and push it all" (the user, 2026-12-23). It was made on the branch `polish-pass` and is in `main` on GitHub.
Each line is one commit. `git show HASH` shows it, and `git revert HASH` takes that one out again.
The ones marked * touch lines that a later change also touched, so taking them out needs a little hand work.

## Look at these first: they change how the game plays

- 20f4ff1 The Ink Master and Six-Shot are very hard. **You had approved their old difficulty on 2026-12-12**, so drop this one to keep it
- 3912c46* The other nine optional bosses are very hard: more health, speed and strength
- f2b5aa9* Act bosses put up a fight, and area 3's elites last longer than a common fight
- 8d30872 Elites from area 2's second act on are 15% quicker and take 60% more to break, so you see their best moves
- e83fcb7 Enemies sometimes hold their last hit for up to 0.4 s (from area 2 on, and area 1's elites after act 1)
- 8ab69b2* Ultimates hit like ultimates, and no skill is weaker than a free attack
- 3f517c0 Estoc, Twin Embers, Feint and Daybreak changed to be worth their cost
- 2e7dc7b* Pair moves beat the two ultimates they use up
- 886b378 Expose, Rend, Vent Shot and Rod Arrow stronger
- a835515 Ultimate rings fill about twice as fast in ordinary fights; Burning Pact starts them at 60%, not full
- b4a6a3c* Weak boons strengthened
- e1b55dd* Seventeen new pieces of gear, weak gear strengthened, fewer runs for materials
- 03118a3* One missed block never knocks out a fighter at full health
- 8fa076b* A common enemy on its own takes its first turn right after your first fighter
- 6eecfef Easier timing is offered after two lost runs in a row; the Shell Beast is a little lighter
- 4ceb37e*, 1bbfad6, 6ab26d8, 16d933d* hold smaller rule changes among their fixes

## The ??? update (2026-12-23, asked for on its own)

The user: "can we actually a ??? update and make him even cooler/enhancing his effects etc. or whatever you think he needs". Later ones build on earlier ones, so drop them from the bottom up.

- 33ed02c The Last Cut, his new final move, at a tenth of his health. Form 3's cut slides the place apart
- 583813b He can't be beaten before The Whole Road (a quarter of his health) and The Last Cut (a tenth)
- d8c6839 The rally's payoff: everybody strikes back, and the sixth catch breaks his guard. His swords speed up and more join in
- 0c7f5f2 His own marks for kicks, throws and drops in forms 1 to 3: black glass, a door, pages, and his eye opening behind you
- 02d7ea3 **Rules:** his last form does a third more damage, and everybody strikes back every second catch
- 818715e A guard for the two cuts, in case there is no picture to slide
- 864019c Form 3's cut goes through the pillars and slides further, so you can see it

## Things that are new to see

- 420be08* A new story beat: the huge one is seen flying over the plaza after the shrine fight
- 234a908 Bright fire keeps its colour everywhere. This changes the look of the whole game a little
- b40681f* The last hit of a fight is held
- 6d0db1c* When one of the party goes down, the clock drags and the colour drains for a breath
- ef7ed7d* The ultimate being ready is a moment
- dad6f25* Clean presses in a row are counted, each with a climbing note
- 1b7e234* Reaching a new act shows the place and its name
- 341d0af* Beating a boss or an elite strikes its face onto the VICTORY banner
- 10f90bd* Good play is named under VICTORY, with the better drops it gives
- 824587c* A record beaten is told
- 5dc6657* Losing shows how close it was
- 74dd639* Big finds get the screen to themselves
- ab647b8* A won fight pays out where you can see it
- 3b934f4* Taking a boon has a moment, and the end of a run counts up what came home
- 57bba09* Making a piece at the Forge is a moment
- 63081a1* Tess learning an enemy's move is a moment
- c32f15e*, 0221f39*, 8cb5984*, 634dc44* The Ember Well, the smith, the Trader, bonds, the Shrine, the chest and training are things you can see
- 5285701* Twelve road events for area 3
- 6f93b9d* A rematch with any boss or elite you have met, in the Yard
- aa50e4c*, ca03cdf* The Archive, the Hearth's wall of faces and records, and the Storehouse
- 5e485f7 Six more lines by the fire
- d782b96*, bd57fd2* A loading screen, and the game loads a third faster
- 1a90cb6* Controller play: the right button on every hint, and rumble

## Enemies' attacks

- f05bb52* Twenty more moves have their own shape when they hit
- 3abd399 A hundred blows have their own sound
- 354a24a Pulling moves really pull, and two bouncing shots stay on one fighter
- 17d5eeb*, 625899f, afd2b07*, 120c822, b153c51* Attacks that missed, hid or never came
- 415b075, bef006a, 6d90935* Whoever is hit, and whoever is attacking, stays in the picture
- 03c7312 Ash hops out of the way of an enemy walking up to the others, and comes back
- 656f9b1, c8f8ba8 Hits no longer vanish in a pile of light, and the Black Sun really winds round you
- b5ecbad Boss hits that hid or missed someone (??? in three forms, Two as One, the Collector, the Moon Reaper, the Saint, Sable). Waves, the burning wheel and the skipped ball cross the party one way
- b535c48 Five big boss moves that looked thin are bigger: Thaw, The Sea Goes Out, The Storm Comes Down, Storm Front and the Shrouded Man's cuts
- df946c4 Lines under enemy move names that were wrong or too long
- 83d080a*, a9d1d85* Two boss fights that could stop dead (the Storm Drummer, the Outrider)
- ba6825b Three fighters stand in a wedge

## Fight screen: what it says and where

- 4edc4e1*, 8460c7f*, b489d3f*, c654337*, 673b0a2*, 2004a54, 15eb06e, 26cab2e Names, numbers, keys and notes keep off each other
- 4451328* The aim card tells the truth
- 08bd5da, f785e51*, 2e030c6*, 39ae6e0* Moves that help the party, Tess's Study and her Kindle, and gear against a lone enemy
- aed07ac, 7ea1f6a*, 0e40372* Counts, faces and gear that were blank or silent
- 99a0f09, cdd528e* Keys pressed early count; bottles are never wasted

## Boons and town

- e223776*, 65c1e3e*, b87c55a Who gets a boon, what it goes with, and offers that lean toward your build
- 69ee301*, 6c06543 What you can make right now; fourteen bosses are written down when beaten
- 8396e21*, c6f0e55, 807f007*, 9a7635a* Many small screen fixes

## Sound and saves

- d3962bb*, ffd5968 Silent moments have sounds, volumes evened out, and a cut-off save comes back

## Tools and notes only (nothing in the game)

- 0bbb55b, 306b021*, c0d022f*, 6a68e40, 680fd9a, a799782, 48215b0
