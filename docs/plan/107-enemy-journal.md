# Plan 107: the enemy journal

The user, 2026-12-31: "Can we separate the effects like those that are specific to bosses into a separate like boss
journal cause having them all listed like that is weird? plan the look and then put it in, maybe inside the glossary?"

**What was wrong.** About 570 effects that belong to one enemy had no tab at all, so a hover note's G opened one long
nameless list. About 40 more sat between Burn and Slow in Harmful and Helpful.

The first version was one list of all enemies with a page beside it. The user, the same day: "I want to avoid the big lists so can we somehow make a new "enemy glossary" menu within it and then separate them based on area, type of enemy like normal elite road boss and act boss, etc. make it look more visually impressive"

## The look (second version)
Three steps, each one closer. Esc or the right mouse button goes one step back, G closes.
1. **The areas**, in the Glossary's Enemies tab: tall slanted pictures of their places, side by side. The chosen one opens
   wide, with the names of its acts, how many enemies have been met, and its last boss standing in it.
2. **One area**, the whole screen, one type at a time: act bosses, road bosses, elites, rare enemies, normal enemies, each
   with its number. A slanted card for each enemy, as large as the number of them allows, with the whole enemy standing in
   its place. The Arena has its own. The bar at the bottom says who the chosen one is, where it is met, how often it
   has been beaten and the weaknesses found so far. Q/E change the area.
3. **One enemy**, the whole screen: the whole body standing in its place, and beside it its type, its place, its own
   effects and a page with its attacks. Left/right go to the other enemies of the area, Space to the next page.
- G on a hover note opens the enemy's page at that effect. From there Esc goes straight back to the fight.
- Only enemies met, and only their effects seen. No empty places. An enemy met in several areas is in each one reached.

**"improve visuals and make sure the enemies fit their slots"** (the same day): the cards had cropped faces, all types on
one screen. Now every enemy is measured (the pixels it is drawn on), shown whole and scaled to its slot. Places and enemies
are drawn on the screen itself under the interface's sheet (`Journal.hi`, `Journal.flush`), so a giant made small stays sharp.

## Where the rest went
- Rules of a place (falling embers, the wound's pull, the pier's heave, the leaning deck, the lit turn, wet sand): Battle, "Places".
- The rules every Arena boss shares: Battle, "Arena".
- Effects of boons and equipment: Helpful, "Boons and equipment". Tess's arrows: her part of Characters.

## How it is built
`js/journal.js`: the table of who owns what (`JOURNAL`), who is in which area as what (worked out from the acts' pools in
`Journal.all`), and the three steps. An enemy in an act's pool is there by itself; one met only by an event or on the road
needs a row, and so do effects of its own. `JOURNAL_SIDE`: arms that come in from the
screen's edge and stay at the edge of their slot.
`js/journal-places.js`: small pictures of every act's place and each Arena boss's, made by `tools/journal-places.js`
(run it again when a new act or Arena boss comes in). `tools/journal-check.js` finds effects without a home, missing
enemies, and cards or texts that do not fit.
