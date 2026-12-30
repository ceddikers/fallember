# Changing one of them later

Written 2026-12-29. Everything is built since 2026-12-30: the Hushowl and the Sawyers were the last two. This is how each one was made, for when the user wants one changed.

1. What to aim for: `brief.md`. What a judge saw in the old ones, move by move: the `area…-act….md` files. Shapes other enemies already use: `done.md`.
2. Each one was built by one helper, with the job in `scripts/wf-one.js` (arguments such as `{"k": ["sawyers"], "a": "a2"}`, about two hours each). Its paths point to a temp folder. If that's gone: `BRIEF.md` is `brief.md`, `audit/a2.md` is `area1-act2.md`, `DONE.md` is `done.md`, and the picture tools are in `tools/still/`.
3. `scripts/rules.js` compares a rebuilt enemy's rules with an older copy of the game in a folder `base` next to it. Make one with `git archive HEAD js index.html | tar -x -C base`.
4. After each one, by hand: look at `tools/still/hs.js` (every hit up close) and `strip.js`, play its sounds (`scripts/sndone.sh KIND`), and play its whole fights in a real browser with `tools/still/fullfight.js` (server: `scripts/serve.py`).
5. What's inside `K.hit(...)` runs for one frame only. In files that use `reDo` (all `re-*.js`), the helper keeps anything asked for in there for a later time and does it when the time comes (since 2026-12-30). It doesn't know how the hit went: marks of being pulled or thrown need a look at `b.grade` first. The older files with `clbDo` do the same since then, except the Arena's (`ar-*.js`), which were left as approved. Where a file uses neither helper and calls `due(...)` itself, a later time still has to be asked for outside the hit, and every sound needs its own name. `scripts/uni.js` finds what's lost in any move of any enemy or of the party (`late-effects.md` says how to run it).
6. Then the table and "What's left" in plan 90, `docs/changelog.md` (areas-1-to-3-again-2026-12-29) and `docs/open-verdicts.md`.
