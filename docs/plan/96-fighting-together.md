# 96 · Learning to fight together

## Plan

1. Keep the timing, damage and rewards of normal fights. Fix invalid boon offers and recipients, Back in the swap picker, the party turn count and the order of automatic attacks.
2. Explain a follow-up on the boon choice itself. Let Sophie and Simon talk about a specific move in the next party fight after their meeting. Leave the solo Rival duel alone.
3. Meet Tess and Celestia in battle at the mine. If the player holds the path instead, wait for the next opportunity to swap. Keep the prompts optional and use the real menu, held keys and cooldown.
4. Test the rules in isolation, then take both sets of recruitment choices from the title through the Abbey in disposable profiles. Check what the player sees on the fast route, with help open and when passing up the new options.

## What the player sees

- A follow-up boon explains that the hit is automatic and costs neither a turn nor Focus. The first reward that offers one unlocks its entry in the glossary, even if the player passes.
- In Act 2 the header shows Simon and Sophie together. The wording changes with Second Blade, Loose Magic or Fan the Flames. Without a trigger it explains that follow-ups cost no turn. G opens their two-page exchange. No free boon or extra scripted hit is needed.
- At the mine, a small marker on More and Swap leads to the real picker. Tess and Celestia have a two-page exchange on G. The picker shows the entry input and target, who will act next, and when the next free hit is ready. Each new fighter gets a short reminder on their first available turn. The tip leaves when the decision ends. Both exchanges are available again in the glossary.
- Tess's damage tag identifies her reserve shots. Replacing a fighter with one of the recruits is optional. The regular three-turn recharge and equipment bonuses still apply.

## Rules checked

- Tag Out and Glare need a reserve and cannot be assigned or copied to Ash. Fresh Legs also needs a reserve. The Salt Arena preset gives Glare to Simon and Tess. Existing saved boons stay intact. Fan the Flames waits for an ally. Removing ineligible offers can change which cards appear on a given seed.
- Back from the outgoing list returns to the reserve that was selected. Reopening Sophie's menu with Double Cast leaves the cooldown alone.
- Entry attacks stand alone even when they cause a break. They skip Tess's extra roll and draw animation. Double Up repeats the first Cut In strike on a surviving target and adds only one golden Mark per enemy. A lethal first strike spends the repeat. A later archer cannot inherit it.

## Fresh profiles

The automated browser drive starts at the title, takes the Yard exercises and uses the normal saves, route choices, rewards and level decisions. It accelerates fights with the timing bot and records prompts. A separate browser check stages individual menu decisions and samples the rendered screens.

| Route | Mistpine Hollow | Hollowdeep | Outcome |
| --- | --- | --- | --- |
| Fought with the recruits, took offered follow-ups, opened both exchanges | Second Blade appeared after Simon's fight. The next shared fight was a Mire Stalker. Simon followed up three times there. | Tess swapped in at the mine. Her timing reminder came in the next encounter. | Cleared the Abbey with 21 follow-ups. Both pauses were requested with G. |
| Took the shrine alone, warned Simon and held the path | Simon's first sweep took priority at the Stalker. The pair's prompt waited for the White Stag. | No mine fight. The next fight was two Lantern Moths. Celestia entered there. | Cleared the Abbey without a follow-up or a coaching pause. |
| Same alternate choices, ignored both prompts and left the lineup alone at the mine | The general hint appeared once. | The prompt expired. The bot later swapped at the final boss. | Cleared the Abbey without a coaching pause. |

The baseline with the original coaching stopped for four pages on Swap at the mine and three pages on Tess during the final boss. The revised routes kept those menus playable. These are automated pacing checks. A first-time player's understanding still needs human playtesting.

## Replay

```powershell
node tools/audit.js tools/audit/first-road.js "" 1 '{"through":true,"swap":"archer","readTeam":true,"takeFollow":true,"slowStart":true,"skill":0.89}'
node tools/audit.js tools/audit/first-road.js "" 1 '{"through":true,"alternate":true,"swap":"healer","skill":0.84}'
node tools/audit.js tools/audit/first-road.js "" 1 '{"through":true,"alternate":true,"skill":0.84}'
node tools/audit.js tools/audit/first-feedback.js "" 1 '{"shots":true}'
node tools/audit.js tools/audit/boon-eligibility.js "" 1
node tools/audit.js tools/audit/swap-menu.js "" 1
node tools/lineup-check.js
node tools/follow-up-check.js
```
