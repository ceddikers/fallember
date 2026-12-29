# Dialogue work

Before writing, editing or reviewing any spoken lines, narration, choices or combat banter, read [DIALOGUE.md](DIALOGUE.md). Apply it to the full exchange and check the affected game paths before finishing. Keep edits focused on the requested scenes.

# Pending push notes from Codex

Please include the following changes in the next authorized pushes. Clear the corresponding note once it has shipped.

- **Ember Whelp timing, hyuugame only.** (`js/foes/whelp-moves.js` and the audit are online since 2026-12-29. `js/foes/re-whelp.js` waits for the rest of the remade fights of areas 1 to 3.) Include `js/foes/re-whelp.js` with the Area 2 rework, `js/foes/whelp-moves.js`, both script versions in `index.html` and `tools/audit/whelp-timing.js`. No linked project changed. This resolves the page-load error reported in the earlier follow-up and Abbey tests. Keep the timing guard in `js/anim62-foes.js` enabled.
  - Ember Bite now uses its original 0.62 s guard beat, with the crouch and dust at takeoff, one growl and a visible drag after contact. Smoothed Tail Brand and Wing Fan between poses. All attack timings and damage values stay intact.
  - All seven Whelp tracks passed the motion audit. Verified clean and missed bites, one growl per bite, both Tail Brand blocks and Wing Fan with one to three heroes. Seven other browser audits and fresh clears through the Abbey on both routes passed without page errors. All 424 Abbey simulations matched the prior results. Checked 4,000 follow-up offers, entry attacks, follow-ups, early encounters and progression. Leave temporary profiles, captures and run data out of the push.
