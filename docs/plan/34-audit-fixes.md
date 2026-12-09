# Plan 34: fixes from the whole-game audit

Written 2026-12-09, at v0.85.1 plus uncommitted work. Nothing here is built.

The user asked for a deep look at the whole game: what is missing, what got too big, what could be reduced,
hidden until unlocked, or explained better. This plan turns that audit into steps a later session can carry
out without the conversation behind it.

**The audit's verdict in one line:** the fights are not overcooked. The layers around them are, the first hour
teaches too much too early, and area 2 has more side systems than real content.

**How to use this plan:**
- Do the steps in order. Each step is one build (one version number, one playtest page in `docs/playtest/`).
- Read `docs/plan/00-design-philosophy.md` first, and `docs/plan/14-writing-style.md` before writing any
  player text.
- Line numbers are from v0.85.1. Find the code by the names given if the lines have moved.
- Steps marked **ASK** need the user's answer before building. Everything else has a default; build the
  default and list the choice in the playtest page so the user can redirect it.
- Commit only when asked. Push only on "push". No more than two helpers at a time.
- The working tree has uncommitted work from other sessions (plans 32/33, `js/vfxgen*.js`, `js/animgen.js`,
  `js/plus/hero2.js`, and edits to about 17 files). Do not revert or reformat any of it.

**Rules for every step:**
- Hiding means the row, tab, number or door is not drawn at all. No "???" rows, no greyed rows.
- Nothing is deleted from saves. A hidden thing that an old save already has stays usable.
- Old saves must still load. If a step retires a saved field, leave the loader tolerant of it.
- Every new or changed line of player text is short, plain, with no metaphors.
- The auto-battle AI (`js/auto.js`) is checked after any step that changes a command or a meter.
- Check each changed screen in the browser (`preview_start` "game", or `tools/runshot.html` with its URL
  options, which are documented at the top of its script). Show the user a screenshot.

---

## What the audit found (the facts the steps rest on)

**Teaching load**
- The forced first fight (`LESSON_COURSES` "basics" in `js/lessons.js:80`, plus the pop-up lessons "Commands"
  and "Timing" in `js/coach.js:22-124`) covers about 15 ideas: Attack, Skills, Focus, Items, Swap, Brace,
  Analyze, the ultimate ring, Clean / Good / Miss, block, counter, and the names of all six press styles.
- Swap is taught there, but there is no bench until area 1 act 3.
- Around the third fight the mage joins with a 6-page lesson, and the first level-up and the 4-page ultimate
  lesson land close to it (the timing was worked out from XP numbers, not from a played run: check it).
- The duelist's lesson is 10 pages. The archer and healer join in the same fight (5 and 3 pages).
- Dodge, Heat and the stagger gauge are taught only in optional Yard courses, yet Heat pips and the stagger
  bar are on screen from fight 1.
- Never taught outside the glossary: crits, elements and weakness, move speed and turn order, Evasion, boons,
  gold versus embers.
- Never taught beyond a menu row's own text: the Forge (craft, temper, break down), blueprints, rarities,
  trade-up, the map's stop types, Well, Smith, Unknown stops.

**Shown before it matters**
- Swap in the More menu from fight 1 (`js/main.js:1331`).
- The Gate's "Arts" row with nothing to choose until about level 8, and "Ultimate charge" with one option
  (`js/town.js:113-117`).
- The glossary's Harmful, Helpful and Battle tabs are not gated: boss-only entries (Ice Coffin, Hymn, Kept,
  Gloom, Dark blade, Hot shell) and area 2 entries show from the first press of G (`js/glossary.js:19-120`).
- The run side panel shows MAG, RES and CRIT DMG for a lone swordsman, "PACK empty" and "BOONS none yet"
  (`js/run.js:776-790`).
- The Tannery door can never open (`js/items.js:276-280`, `js/town.js:33`, `js/street.js:26`).
- Options has "Hero look" and "Enemy look" toggles that change only the hero and three monsters
  (`js/main.js:1841-1842`, `js/view.js:61-63`).
- The archer's Lore row shows "n / 15" (`js/main.js:1328`).

**Size**
- 12 ultimate charge modes, 3 per fighter (`OD_MODES`, `OD_KITS`, `OD_LEARN` in `js/engine.js:682-699`). One is
  known at the start; the others need 12 to 60 counted actions.
- Four meters per fighter (HP, Focus, their own gauge, the ring). Kindle would be a fifth.
- The glossary lists 43 statuses; the status table (`FX`, `js/engine.js:889-906`) has 16. Near-duplicates:
  Sleep / Stun / Frozen / Ice Coffin; Weak / Vulnerable / Exposed; Protect / Shell / Ward / Ice ward / Braced.
- About 14 reward tracks.
- Tempering exists twice: at the Forge for embers and at the Smith stop for gold.
- Moves are learned past the game's end: area 2 ends near level 14; hero moves in `js/plus/hero2.js:691-696`
  unlock at 15 to 22, the duelist's `deathSpiral` at 16.

**Missing**
- Area 2 (`js/area2.js`): all three bosses show "(stand-in)" in their names (lines 36, 54, 71); elites are
  doubled commons (33, 53, 70); every act uses the `steppe` field (20, 40, 58); foes drop area 1 parts
  (`js/foes/acts-foes.js:78-84`); no cutscenes; no music of its own. Plans 25 and 27 are unbuilt. The
  Ashwalker (`js/foes/ashwalker*.js`) is drawn but not loaded by `index.html`.
- No character has a name. Speakers show as HIM, THE GIRL, THE DUELIST, THE ARCHER, THE HEALER.
- Kindle is built but nothing sets `Bank.story.kindle`, so it can never unlock.
- Plan 33: 4 of 20 moves built.

**Unreachable**
- Statuses `doom` and `shell` (nothing inflicts them). Glossary entries `lampWard` and `darkBlade` (old kits).
- Songs `boss-trio`, `boss-trio-2`, `boss-stranger-2` (only old kits play them).
- The golem's lore move Stoneskin (`js/party-moves.js:387`): the golem is in no run.

**Small visible faults**
- `index.html:6` title is still "The first exchange".
- In a fight, the header ("AREA 1 · ACT 3 · LANTERN MOTH AND ROCKJA...") runs under the TURNS label.
- The glossary says the pouch holds 4 items (`js/glossary.js:186`); the code allows 5 (`js/moves.js:591-598`).
  Check which is right before changing either.
- A reward offered the same boon twice, once for the hero and once for the mage.
- "Wildfire" is a hero boon (`js/run.js:89`) and "Wildfire Relay" is a hero move (`js/plus/hero2.js:579`).
- The glossary says "Choose which ultimate each fighter carries" (`js/glossary.js:176`); only the hero has two.

**Dead code**
- Old boss kits: `bearerOld`, `shellbeastOld`, `stagOld`, `strangerOld` (with `slamp`), `bwtallOld`,
  `bwquickOld`, and their moves and effects.
- Party picking: `partyToggle`, `PARTY_MAX` (`js/items.js:247,269`), the town `party` mode
  (`js/town.js:120,418-435,668`).
- 10 retired stat boons marked `gone: true` (`js/run.js:25-48`).
- Focus-paid ultimates: `cost: 6` on every ultimate and `ultDiscount` (`js/engine.js:185,308`).
- Dead moves: `veil` (`js/party-moves.js:237`), `rear` (`js/moves.js:510`), `sbJet`
  (`js/shellbeast-moves.js:79`).
- `js/duskwing2.js`, `tools/sfx-old.js`, `builds/v0.2.1`.
- `js/act2.js:17-147` and `js/acts.js:33-47`: stand-in bodies, kits and pools that later files overwrite.
- Copy-paste: `scene()`, `at()`, `foes()`, `hitOf()`, `foeOf()` repeated in 8 or 9 `js/pair*.js` files; leg
  code identical in `js/foes/jackal.js:159-205`, `ram.js:122-185`, `whelp.js:132-223`; a one-pixel plot helper
  in 8 foe files; a glossary-push block in about 9 `*2-moves.js` files.

---

## Decisions that are the user's

Ask these together, once, before step 3. Steps 1 and 2 need none of them.

| # | Question | Default if the user says "you pick" |
|---|---|---|
| A | Ultimate charge modes: keep 3 per fighter, or cut to 2? | Keep all 12, hide the Gate row until a second mode is learned (step 2). No cut. |
| B | Kindle: keep it for area 2 act 2, or drop it? | Keep hidden. Wire the unlock when area 2 act 2's real boss is built (step 8). |
| C | Smith stop: keep tempering there, or give it a different job? | Keep, but make it the only place that tempers on a run and say so in its row text. No code cut. |
| D | Status near-duplicates: merge any? | Merge nothing that a boss owns as its own trick. Only remove `doom` and `shell`, which nothing uses. |
| E | Options "Old look" toggles: remove? | Remove. |
| F | The Tannery door: remove, or leave as a promise? | Remove the door and its list row until armour crafting has a plan. |
| G | Moves learned above level 14: lower the levels, or leave them for area 3? | Leave the levels. Hide nothing: unlearned moves are already not shown. |
| H | Character names (asked before; still open) | Keep stand-in labels. Do not invent names. |

---

## Step 1: small visible faults (one short build)

No design choices. Fix, check on screen, list in the playtest page.

1. **Page title.** `index.html:6`: use the game's name from `GAME_NAME` (find it in `js/title.js` or
   `js/core.js`). Set the `<title>` text to that name.
2. **Fight header under the TURNS label.** The header is drawn in `drawHud` (`js/main.js:542-806`), the strip
   in `drawStrip` (`js/main.js:1208-1301`). Measure the header's width; when it would reach the TURNS label,
   drop the foe names and keep "AREA 1 · ACT 3". Check with a two-foe and a three-foe fight, and with the
   longest act name.
3. **Pouch count.** Read `js/moves.js:591-598` and `fightPouch` to see the real limit, then make
   `js/glossary.js:186` say the same.
4. **Same boon twice in one pick.** In the offer builder (`Run.afterFight`, `js/run.js:512-554`, and whatever
   it calls to roll boons), a boon already offered for one fighter is not offered for another in the same
   pick. Check with `tools/runshot.html?screen=reward` over 20 seeds.
5. **Wildfire named twice.** ASK only if unsure: default is to leave the move ("Wildfire Relay", unapproved
   plan 33 work) and note the clash in plan 33's verdict list rather than rename an approved boon.
6. **Glossary line about ultimates** (`js/glossary.js:176`): say that the hero can choose between ultimates
   once he has more than one. Plain words.

**Done when:** all six are checked on screen and none of the uncommitted work from other sessions is
disturbed.

---

## Step 2: hide until it matters (one build)

Each item hides something until the player has a reason to see it. None removes a feature.

1. **Swap.** In `Menu.rows()` (`js/main.js:1331`), leave Swap out of More while `App.F.bench` is empty or
   missing. If that leaves More with only Brace and Analyze, keep More as it is.
   - The "Commands" lesson (`js/coach.js`) loses its Swap page; that page moves to step 3's bench lesson.
   - `js/auto.js`: confirm it never chooses Swap by menu position.
2. **Gate "Ultimate charge" row** (`js/town.js:117`): show it only when the fighter knows two or more modes
   (`odKnown`). When a second mode is first learned, the existing "learned" notice must say where to choose
   it ("Choose it at the Gate").
3. **Gate "Arts" row** (`js/town.js:115`): show it only when the fighter knows more skills than the carry cap,
   or more than one ultimate. When that first becomes true (a level-up or Twin Embers), show one line on the
   level-up or reward screen: "New: choose which moves to bring, at the Gate."
4. **Glossary gating** (`js/glossary.js`). Entries already take a `when` function (see line 189-194).
   - Status entries (Harmful and Helpful tabs): show only statuses the player has met. Add a saved record
     `Bank.metFx` (a map of status id to true), set in the one place statuses are applied (`inflict` /
     `grant` in `js/engine.js`) and in `unitStatuses` (`js/main.js:1034-1080`) for the hand-set ones such as
     Grudge and the tide states. Save through `Bank.save` (`js/items.js:189`); load tolerantly (`:162`).
   - Old saves: on load, if `Bank.metFx` is missing and `Bank.runs > 0`, mark every status met, so nobody
     loses pages they had.
   - Foe files push their own entries (about 9 `*2-moves.js` files and `sable`, `stranger2`, `bearer2`); gate
     those by `Bank.seen[kind].met`.
   - An empty tab is not drawn.
   - Battle tab: gate each entry by the same rule as the thing it describes (Auto already does this).
5. **Run side panel** (`drawSide`, `js/run.js:743-808`):
   - PACK line: hidden while the pack is empty.
   - BOONS heading: hidden while there are none.
   - Stats: for a fighter whose kit never uses MAG (hero, duelist, archer: check `KITS` and each move's
     damage stat), leave MAG out; leave STR out for the mage and healer on the same test. RES and CRIT DMG
     stay. Lay the remaining stats out two to a line as now.
   - Do the same in the Gate's stat panel (`js/town.js:558`) so the two agree.
6. **Tannery** (decision F; default remove): take it out of `PLACES` (`js/town.js:33`) and the street's door
   list (`js/street.js:26`). The building art in `js/street-lit.js:492,500,892` stays as an unlit house with
   no label and no prompt. Check that the street's camera limits and the keeper positions do not depend on
   its index.
7. **Options look toggles** (decision E; default remove): remove the two rows (`js/main.js:1841-1842`). Keep
   the setting read as "new" everywhere (`js/view.js:61-63`). Do not delete `js/hero.js`, `js/golem.js`,
   `js/tusker.js`, `js/duskwing.js`: their poses are the base of the current art.
8. **Lore count** (`js/main.js:1328`): show the number known only ("Lore 3"), not "3 / 15".
9. **Map legend** (`js/run.js`, the LEGEND box in `drawMap`): list only stop types that are on the current
   map or that the player has visited before. Record visited types in `Bank.story.stops` (a map).

**Done when:** a fresh save (clear `localStorage` on the test port, never on the user's play link) shows none
of the hidden things in fight 1, the first map, the Gate or the glossary, and a late save shows all of them.
Screenshots of both go in the playtest page.

---

## Step 3: teach one thing at a time (the largest step; two builds)

The aim: nothing is taught before the player can use it, no lesson is longer than 3 pages, and no fight
starts with more than one lesson.

### 3a. The first lesson

- The required course "basics" keeps its two golem lessons, cuts and block (`js/lessons.js:80`).
- The pop-up "Commands" lesson is cut to 2 pages: the menu opens on your turn; Attack. Nothing else.
- The pop-up "Timing" lesson is cut to 2 pages: Clean, Good, Miss; press as the hit lands. It names only the
  hero's press style. Each other style is named in its owner's joining lesson, where it already is.
- Each of these gets its own short lesson (1 or 2 pages), fired the first time it matters. Add them to
  `COACH` in `js/coach.js` with a trigger each:

| Lesson | Fires when |
|---|---|
| Skills and Focus | The first turn in a run fight where the hero has Focus for a skill |
| Counter | The first time an enemy string is blocked all clean (it already counters; the lesson names what happened), or fight 2, whichever is first |
| Heat | The first time Heat reaches 2 pips |
| Stagger and Break | The first time any enemy's stagger bar passes half |
| Items | The first turn anyone is under half HP with a bottle in the pouch |
| Dodge | The first enemy move marked as better dodged than blocked; if no such mark exists, fight 3 |
| Brace | Left out of pop-ups. One glossary page is enough |
| Analyze | The first elite fight's first turn |
| Ultimate | When a ring first fills (check this is already its trigger; cut it to 3 pages) |
| Swap and the bench | The first fight with someone on the bench (area 1 act 3) |
| Speed and turn order | The first time the player lights a move whose speed is not Normal: 1 page |
| Elements and weakness | The mage's second fight: 1 page |
| Evasion | The first fight against the Duskwings: 1 page |

- The optional Yard courses "The counter", "Focus and Heat" and "Breaking" stay as practice with their
  rewards. Their teaching no longer has to carry the rule, because the pop-up does.
- **One lesson a fight.** Add a queue in `js/coach.js`: if two triggers fire in one fight, the second waits
  for the next fight (a joining lesson always goes first). The level-up show and a lesson never share a
  screen.
- Every lesson already lands in the glossary's Lessons tab (`js/glossary.js:233`); the new ones must too.

### 3b. Joining lessons and the run's own screens

- Mage: 6 pages to 3 (cast keys; Echoes; one line on what her spells are for). Elements move to the lesson
  above.
- Duelist: 10 pages to 3 now (sweeps leave Marks; finishers spend them), and 2 more on the first turn he has
  5 Marks (unmask).
- Archer and healer join in one fight. Teach the archer there (3 pages). Hold the healer's lesson to the
  start of the next fight, with her bell rhythm page first. Study and Lore: its own 2-page lesson the first
  time Study is possible.
- First map of a first run: 2 pages. "Pick a stop. Lines show where you can go next." "Fights give gold and
  a boon. Gold is spent at shops on this run."
- First reward screen: 1 page on boons ("Pick one. It lasts for this run.").
- First return to town with embers: 1 page ("Embers come home with you. Spend them at the Forge.").
- First visit to the Forge: 2 pages (a blueprint plus parts plus embers makes a piece; Temper makes a piece
  stronger). First visit to the Stall: 1 page. These use the town's existing message style (`Town.say` or the
  homecoming news list, `js/town.js:175`), not a fight lesson.
- Well, Smith, Unknown: no lessons. Their legend line and row text must say what they do in under 8 words.
  Read each and fix any that doesn't.

**Text:** write every page from `docs/plan/14-writing-style.md`. The master speaks the fight lessons, in his
voice. Show the user the full new lesson script as a list before wiring it.

**Checks:**
- `tools/runshot.html?screen=lesson&course=basics` for the first lesson.
- Play a fresh save through area 1 act 1 in the browser and write down, fight by fight, which lesson fired.
  That list goes in the playtest page. No fight has two.
- Old saves: lessons already seen stay seen (`Bank.told` or wherever `COACH` records them; check). New
  lessons fire once for old saves too, which is fine.

**Done when:** the first forced fight teaches Attack, press timing and block only, and the fight-by-fight
list shows at most one lesson a fight through act 1.

---

## Step 4: trim what nothing uses (one build, code only)

No player-visible change except smaller glossary and Options. Run the checks after each group, not at the
end.

1. **Statuses:** remove `doom` and `shell` from `FX` (`js/engine.js:900,903`), their glossary entries and
   icons. Remove glossary entries `lampWard` (`js/glossary.js:51`) and `darkBlade` (`:119`).
2. **Old boss kits:** remove `bearerOld`, `shellbeastOld`, `stagOld`, `strangerOld`, `slamp`, `bwtallOld`,
   `bwquickOld`, with their moves and effects in `js/foes/bearer-moves.js`, `js/shellbeast-moves.js`,
   `js/foes/stag-moves.js`, `js/foes/stranger-moves.js` and the parts of `js/foes/stranger.js` only they use.
   Before each removal, grep `js/` and `tools/` for the name: several tool pages film old kits. A tool page
   that only exists for an old kit is removed with it; one that films both is edited.
3. **Songs** only old kits play (`boss-trio`, `boss-trio-2`, `boss-stranger-2`, `js/music.js:31,38`): ASK
   before deleting music. Default: leave the files, since the user may want the themes reused.
4. **Party picking:** remove `partyToggle`, `PARTY_MAX` and the town `party` mode. Keep `Bank.party` loading
   without error.
5. **Retired boons** (`gone: true`, `js/run.js:25-48`): keep the entries only if a saved run can still hold
   one. A run in progress is saved? Check `Run` for a saved-run loader; if runs are not saved across
   sessions, delete the ten.
6. **Focus-paid ultimates:** remove `cost: 6` from ultimates and `ultDiscount`, and fix the test pages that
   read them.
7. **Dead moves** `veil`, `rear`, `sbJet`; `js/duskwing2.js`; `tools/sfx-old.js`.
8. **Stand-in code:** `js/act2.js:17-147` and `js/acts.js:33-47`. The later files that overwrite them
   (`js/foes/bearer-moves.js:239`, `hunter-moves.js:212`, `js/foes/acts-foes.js`) name them as fallbacks;
   remove the fallback branches too. Keep the rest of `js/act2.js` (scenes, the rival duel, `hunterJoins`,
   sounds).
9. **The golem's lore move** Stoneskin: leave it and make it reachable instead. Default: the Sparring Golem
   can be Studied in a Yard spar when the archer is in the party. Check whether that already works.
10. **Do not touch:** `builds/` (ASK), `js/gc/hunter.js` (the rig; its unused Gravecaller beasts are not
    worth the risk), `js/vfxgen*.js`, `js/animgen.js`, `js/plus/hero2.js`.

**Checks after each group:** the game boots with no console errors; `tools/check.js`, `tools/autorun.html`
(a full area 1 run on the bot) and `tools/area1bal.js` / `tools/area2bal.js` still run and give the same
win rates as before the step (record them first).

**Done when:** all checks pass and the line count removed is reported.

---

## Step 5: shared helpers (one build, code only, optional)

Only worth doing before more pair moves or four-legged foes are added. Skip it if the next work is area 2
bosses.

1. `js/pairkit.js` (new, loaded before the `pair*.js` files in `index.html`): the one copy of `scene()`,
   `at()`, `foes()`, `hitOf()`, `foeOf()`, the blow-handler preamble and the blade flare. Move one pair file
   at a time and film that move before and after with `tools/film.html`; the frames must match.
2. `js/foes/legs.js` (new): the two-bone leg and gait code from jackal, ram and whelp. Same before-and-after
   filming.
3. A single `glossaryAdd(entries, kind)` in `js/glossary.js` for the foe files' push blocks; it applies step
   2's "met" gating in one place.
4. Do not split `drawHud` or other large functions. They are long but read in order.

---

## Step 6: ASK round

Put decisions A to H to the user in one message, each with its default. Then:

- **A, cut to 2 modes** (only if chosen): drop the third id from each list in `OD_KITS`, keep its counter
  harmless in saves, and if a save has a dropped mode picked, fall back to the first. Remove its glossary
  line.
- **C, Smith:** edit row and legend text only.
- **D, merges** (only if chosen): each merge is its own small build with the foe's fight re-filmed.
- **G, lower levels** (only if chosen): edit the level tables in `js/levels.js:65-71` and
  `js/plus/hero2.js:691-696`.

---

## Step 7: area 2, made real (many builds; this is the real work ahead)

This is plans 25 and 27, not new design. The audit only sets the order and the minimum that removes what a
player can see is unfinished. Follow those plans' own build orders inside each item. Every foe goes through
the usual process: look options as a sheet, the user picks, kit, films, verdict.

Before starting: plan 27 lists four story questions and the Herder verdict as pending. Ask them first.

1. **Act 1's real boss** (plan 25), with its own field and its own theme (plan 09). Remove "(stand-in)" from
   `js/area2.js:36`. The rival's held-back moves `rvStar` and `rvSun` (`js/foes/rival-moves.js:295`) belong
   to his second duel if plan 27 keeps one.
2. **Act 1's elites** (three, plan 25) in place of the doubled Beetles (`js/area2.js:33`), and the Ashwalker
   loaded into `index.html` and the act 1 pool.
3. **Area 2 parts and drops** (plan 27): new materials in `js/items.js`, drop tables in
   `js/foes/acts-foes.js:78-84`, Archive pages. Two or three pieces of gear to spend them on.
4. **Fields:** a second and third place (plan 11 lists ten fields; plan 27 names area 2's three). Acts 2 and
   3 stop using `steppe` for everything.
5. **Act 2:** its commons' plan 25 kits, three elites, the real boss, and the Kindle unlock at the nest loss
   (decision B): set `Bank.story.kindle = true` there, with its lesson.
6. **Act 3:** the same, ending in the dragon.
7. **Area 2 music:** commons, elites and each boss (plan 09's rule: every boss and elite has its own theme).
8. **Story scenes and the 24 road events** of plan 27, written from plan 14.
9. **An area 2 runaway** (the rare metal-slime-style foe; one per area).
10. **Balance** each act as it lands with `tools/area2bal.js`, to the win-rate targets used for area 1.

Until item 1 ships, a one-line guard: the Gate's area 2 row shows "unfinished" under it instead of the boss
names carrying "(stand-in)". ASK whether the user wants that label or would rather area 2 stay as it is.

---

## Step 8: after area 2

Not planned in detail here; listed so they are not lost.

- Plan 33's other 16 moves (they are learned at levels the game cannot reach until an area 3 exists, so they
  come after area 2, not before).
- Character names, when the user gives them: every speaker label in `js/camptalk.js:117`,
  `js/crossroads.js:52`, `js/campscene.js:45-46` and the Gate.
- Armour crafting and the Tannery, if wanted.

---

## Order and size at a glance

| Step | What | Size | Needs the user |
|---|---|---|---|
| 1 | Small visible faults | small | no |
| 2 | Hide until it matters | medium | no (defaults E, F) |
| 3 | Teach one thing at a time | large, two builds | lesson script shown first |
| 4 | Trim what nothing uses | medium | songs, builds folder |
| 5 | Shared helpers | medium, optional | no |
| 6 | Decisions A to H | small | yes |
| 7 | Area 2 made real | very large | yes, throughout |
| 8 | After area 2 | later | yes |

Steps 1 to 4 make the game that exists easier to get into. Step 7 is the neglected part. No new side system
(a new meter, reward track or menu) should be added until step 7's item 1 is done.
