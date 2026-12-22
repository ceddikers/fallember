# Writing conversations in Hyuugame

**What did the last person say or do that made this person speak now?**

Read the scene in play order, including the action before the first line and the moment after the last. If a reply could follow almost any line by the previous speaker, look for the missing connection. Sometimes the best edit is to cut the reply and let the action happen.

Use this guide alongside [the original writing notes](docs/plan/14-writing-style.md). Those examples are early drafts. Use the current game for names, relationships, lore and how people actually speak.

## Before touching a line

1. Identify what each person wants right now, what they know, and what they're reluctant to say. Check who can actually be there.
2. Read the player choice, the fight or action it triggers, and the first lines afterwards. Write down what changed. If you can't tell why anyone would fight, stay, leave or hand something over, fix that motivation first.
3. Find what's already working. Keep a good awkward pause, a small kindness or a joke that lands. Leave strong scenes alone unless the requested change affects them.

## Let people hear each other

- **Try deleting the previous line.** If the reply works just as well, ask whether the speaker is reacting to something visible, deliberately changing the subject, or simply waiting for their turn. Make a deliberate dodge legible. A person can answer by handing something back, going quiet or getting busy.
- **Follow the part that matters to the listener.** Someone who hears bad news may ask who's still there, object to one word, or sit down. They rarely need to summarize what everyone just heard. Avoid falling into a rhythm of question, complete explanation, next question.
- **Give a change of subject a cause.** A snagged bowstring can interrupt an argument. A character shouldn't abruptly start explaining a new ability because the next screen unlocks it. Let someone notice what happened and try it again.
- **Leave room for uneven reactions.** Two people can carry a five-person scene. Nobody owes the scene a signature line. If someone says something painful, give the others time to take it in. They don't all have to know what to say.
- **Let a joke end.** Keep the funny misunderstanding or embarrassing detail. Cut the extra comeback, the explanation of the joke and the third person declaring how typical that was. If the characters keep going, give them a reason to care about the answer.
- **Read it aloud without the speaker labels.** Listen for identical sentence lengths, tidy speeches, repeated fragments, polished little life lessons and everyone trading clever reversals. Use ordinary contractions. Save stammers, ellipses and interruptions for places where someone actually hesitates or gets cut off.

## Keep the rhythm uneven

Most scenes that didn't flow had the same fault: every line was a useful, medium-length sentence, and everyone took a turn. See [the check against FFX](docs/dialogue-check-ffx.md).

1. **After a line that matters, let someone just react.** One to three words, or a look. Then carry on.
2. **Pick two people to carry the scene.** The others speak only if they'd interrupt.
3. **Don't link lines with chores.** If someone asks to be passed something, it should matter to the scene.
4. **Never write three medium lines in a row.** Make one tiny, or let one run long.
5. **Echoing a word is fine** when the person is surprised by it.
6. **Before changing a line, search for later scenes that refer back to it.** Sophie's "It's still not finished" stopped making sense when the earlier "It's not finished!" was reworded.

## Voices under pressure

These are tendencies. Check the relationship and how far along it is before choosing a response.

| Character | What they tend to notice or do | Watch for |
| --- | --- | --- |
| Ash | Notices the practical problem. Can offer help more easily than an honest answer about himself. | Making every reply a dry one-liner or giving him a speech to explain a silence. |
| Sophie | Follows a detail that catches her attention. Asks a second question because the first answer surprised her. | Using her to ask for lore she already knows, or making every discovery equally exciting. |
| Tess | Tracks danger, supplies and who's missing. Let trust show in what she volunteers or lets someone do. | Treating bluntness as constant hostility. She can be precise, playful or quietly generous. |
| Simon | Enjoys an audience and notices how people respond. Can invite someone into a plan or let the performance drop. | Making him chase a laugh through somebody else's grief. |
| Celestia | Notices discomfort, offers practical care and holds her ground when she disagrees. | Making her settle every argument or name everyone's feelings for them. |
| Master | Watches what Ash does. Remembers the detail Ash hoped he'd missed. | Turning every correction into a proverb. Protect the counting scene's restraint. |

For rivals, bosses and strangers, start with what they were doing before the party arrived. Give them a reason to care about these particular people. Preserve what a mysterious character would choose to withhold.

## Scenes to read before matching the tone

**The Painter / Inkmaster** in [scene-painter.js](js/scene-painter.js). She warns you about the ink at your feet, stops you for a better look and asks you to pose. On the leave path she's already painted the legs. Sophie's suggestion about trees is funny because she's offering a solution to the Painter's actual problem. Check the fight ending too. The first exchange after a battle should remember what both sides agreed to beforehand.

**The Stranger after the Frozen Bearer** in [act2.js](js/act2.js) and [scenes-b.js](js/scenes-b.js). The breaking ice explains the arrival. The cold hilt gives the party something to examine. Asking to take the sword gives someone a reason to ask where it's going. That's when the Abbey belongs in the conversation. Preserve the order in which people learn things.

**Supper** in [campscene.js](js/campscene.js). A weaker version had everyone announce a separate plan for the future. In the current scene Tess wants to go home, Simon wonders if the people there would come see him perform, Celestia offers to cook and Sophie offers posters. Then Sophie asks Ash.

> **Ash**  ...  
> **Ash**  Soup's ready.

That dodge works because the question is still hanging there and he's been tending the pot. Don't add a line explaining why he avoided it. Don't copy this dodge into every quiet scene either.

## Before handing off a change

- Read each reachable version on its own. Check first meetings, repeat visits, wins, losses, refusals, optional rewards and missing companions where applicable. Read the last line of each branch straight into the next shared line. A shared reply must make sense after every route into it.
- Compare staged scenes with road event definitions, fallback dialogue and repeat variants. Search for a distinctive phrase and the event key. Keep parallel versions consistent while respecting differences in staging.
- Preserve IDs, speaker keys, party conditions, choice effects, placeholders such as `{hero}`, and reward conditions. Check `need`, `or`, cast filters and dynamically generated lines. Don't change gameplay to make a sentence work.
- Search for timing references such as `at(...)`, `atId(...)`, `S[...]` and `LINES[...]`. Gestures can depend on exact capitalization or line position. Update affected cues when changing the wording or moving lines. Check that a character can see or hold the thing they're talking about at that moment.
- Run `node --check` on each edited JavaScript file. Play the changed paths when possible. Check pauses, overlapping gestures, text fit and the transition into or out of combat. Report which paths you actually saw and which you only checked in code.

Finally, read the exchange once for pleasure. If the scene already feels right, stop polishing.
