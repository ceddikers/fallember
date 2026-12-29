# 97. A first chance to follow up

Give both roads into Simon's party one chance to try a follow-up. A player can still take another boon and keep playing without a lesson.

## Plan

1. Arm a one-time offer when Simon first joins. Use the recruitment battle reward, the won Rival duel after warning Simon, or the next eligible party victory after losing that duel. Count real triggers already owned or rolled. Prefer Second Blade when filling a slot. Keep reward size, special cards, ordinary rerolls and save behavior intact.
2. Keep the card explanation available. Let Sophie and Simon offer their optional conversation only when a follow-up is usable in a shared fight. Give new controls and the first tag out priority.
3. Mark the first connected follow-up with a short portrait and sound. Respect motion and sound preferences. Leave combat timing and power alone.
4. Exercise reward generation, saves, a lost duel, a declined offer, late ownership and the first hit independently. Play both routes from empty profiles through the Abbey with the real menus and timing bot. Check which choices, prompts and attacks players actually see.

## What changed

This revises the generic follow-up hint in plan 96. The first time Simon joins, the game remembers whether a source is still due. Reward generation rolls the usual cards, then checks the result before saving the reward. It uses an ordinary slot for Second Blade only if necessary. A card that improves damage alone cannot count. The decision consumes no extra random draw. Declining closes the guarantee. Saves that already met Simon keep their existing reward progression.

Not Yet sometimes showed a third card because a general boon was being appended after the party slot went away. General cards now fit inside that limit. Open Hand still adds one. Boss pacts, special cards and the existing Tess offer are separate.

The glossary definition unlocks at the reward. The optional two-page conversation waits for a shared fight, both speakers and a usable follow-up. The hint names a setup the current lineup can use. New controls and a real swap opportunity take precedence. A reply in the glossary now shows the speaker's own name and portrait.

The first damaging follow-up in the campaign earns a 1.4-second name and portrait beside the action and a short sound at impact. A reserve shot says BENCH FOLLOW-UP. A killing blow keeps its larger portrait. Reduced motion removes the slide, muting suppresses the sound, and practice leaves the cue available. The campaign checkpoint remembers the cue without writing mid-fight resources into it.

## Fresh saves through the Abbey

Each row started from the title in a separate empty Chrome profile. The driver uses the real campaign, menus and saves, with Auto off and a timing bot for combat. It speeds through story and rendering. It opened the optional conversations with G only on the first route. The bot verifies sequence and controls. These counts do not measure build strength.

| Route | First offer and first hit | What the player saw | Result |
| --- | --- | --- | --- |
| Fight alongside Sophie and Simon, fight at the mine | Second Blade after In the mist. Simon followed up three times against the next Mire Stalker. | The Marks hint appeared in that fight. Tess tagged in at the mine. Both help pages returned to the same decision. | Cleared, 21 follow-ups |
| Take the shrine alone, warn Simon, win the duel, hold the path | Loose Magic after the Rival. Sophie followed up against the Mire Stalker. | Simon's first sweep had priority there. The Echo hint waited for the White Stag. Celestia tagged in against two Lantern Moths. | Cleared, 42 follow-ups including 31 later from Fan the Flames |
| Warn Simon and lose the duel | No card for losing. Second Blade after the next party win over the Mire Stalker. | Simon's first follow-up and the Marks hint both came at the White Stag. | Cleared, 27 follow-ups |
| Warn Simon, win and pass every source | Passed Loose Magic and any later sources. | No follow-up prompt, pause or first-hit cue. The normal swap hint still appeared. | Cleared, 0 follow-ups |

No unsolicited lessons or stacked combat prompts appeared. Keep the order on the warning route. Sophie's first portrait shows what happened while the player is learning Simon's controls. The optional explanation can wait one fight.

## Verification

Both acceptance routes cleared again with first-hit captures. The same offers, first attacks, prompt order and swaps appeared. The fight route recorded 42 follow-ups on the repeat with Simon still active for the final boss. The warning route recorded 41. One warning-route clear ran long at the Stranger with 87 Braces across 250 actions and only Celestia left standing. On repeat the same starting trio used 10 Braces across 101 actions. Keep an eye on the bot's endgame behavior before drawing a balance conclusion.

On two starter snapshots with no source, I varied the reward seed from 1 through 1,000 for each route with and without Not Yet. The ordinary rolls supplied 275 and 108 sources after the recruitment fight, and 160 and 71 after winning the Rival duel. The one-time rule filled the remaining 3,386 offers. All 4,000 had a source, with the same number of cards, the same next random state and no change to an offer that already included a source. This tests the reward generator, separate from the full clears above.

The targeted checks covered a failed recruitment and retry, winning and losing the duel, reloading at map and reward, accepting, passing, pre-owned triggers, 160 capped rolls, late hints, reserves and the correct glossary portraits. Seven first-hit cases checked timing, sound output, muted and reduced-motion settings, repetition, finishing blows and checkpoint preservation. The combat, lineup, 240 map forks and progression checks passed.

The browser assertions passed. The harness exited nonzero because the separate Area 2 Ember Whelp rework in `js/foes/re-whelp.js` moved `ewBite` from 0.62 to 0.90 seconds and tripped the load check in `js/anim62-foes.js`. This was outside these Area 1 encounters. Leave the timing check enabled.

## Repeat the checks

Use a separate invocation for each fresh profile. Add `"shotFollow":true` to either acceptance run to capture the first hit in the folder set by `SHOTS`.

```powershell
node tools/audit.js tools/audit/first-road.js "" 1 '{"through":true,"swap":"archer","readTeam":true,"takeFollow":true,"slowStart":true,"skill":0.89}'
node tools/audit.js tools/audit/first-road.js "" 1 '{"through":true,"alternate":true,"swap":"healer","takeFollow":true,"skill":0.84}'
node tools/audit.js tools/audit/first-road.js "" 1 '{"through":true,"alternate":true,"loseRival":true,"takeFollow":true,"skill":0.89}'
node tools/audit.js tools/audit/first-road.js "" 1 '{"through":true,"alternate":true,"swap":"healer","skipFollow":true,"skill":0.84}'
node tools/audit.js tools/audit/simon-offer.js "" 1
node tools/audit.js tools/audit/first-feedback.js "" 1 '{"shots":true}'
node tools/audit.js tools/audit/first-follow-hit.js "" 1 '{"shots":true}'
node tools/audit.js tools/audit/rival-duel.js "" 1
node tools/audit.js tools/audit/boon-eligibility.js "" 1
node tools/follow-up-check.js
node tools/lineup-check.js
node tools/early-encounter-check.js 240
node tools/skill-curve-check.js
```
