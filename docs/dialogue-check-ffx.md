# Dialogue check against Final Fantasy X (2026-12-22)

*(2026-12-22) The rewrites are in the game now, and go further than the drafts below. Line numbers and measurements here are from before the change. See docs/changelog.md.*

You asked for your dialogue to be checked against the FFX script (auronlu.istad.org/ffx-script), and said the
conversations don't feel like they flow. Nothing in the game has been changed. This is the check and what I'd fix.

## The short version

**You're right, and there's a clear cause.** Your lines mostly make sense one after another. What's missing is people
*reacting*. In FFX about one line in three is three words or fewer. In your game it's about one in seven, and in the
area 2 events about one in seventeen. Without those beats, every line is a full, useful sentence, and a scene turns into
people taking turns handing each other information.

**The 21 December rewrite made it worse** (commit 0c5c1c8, "Dialogue rewritten to sound like people"). It gave each
line a logical link to the one before, but often by cutting the small reaction and adding stage business ("Here, take
my hand", "Can you see...", "Let me...").

**The best parts of your game are already as good as this gets.** The bond talks, the soup scene, the bridge, and the
truth at the top of area 3 all flow. The job is to bring the weak scenes up to those.

## The numbers

The same script measured both. FFX here means its party conversations only (1,696 lines). Yours is 2,153 spoken lines.

| What | FFX | Your game | Your bond talks | Your area 2 events |
|---|---|---|---|---|
| Lines of 3 words or fewer | **33%** | 14% | 26% | **6%** |
| One-word lines | 11% | 3% | 6% | 1% |
| Three medium lines in a row (6 to 14 words each) | **5%** | 20% | 9% | **33%** |
| Lines of 20 words or more | 8% | 2% | 2% | under 1% |
| Five lines in a row from five different people | 3% | 7% | 0% | **24%** |
| Scenes mostly carried by two people | 69% | 54% | 100% | 17% |
| Lines with "!" | 31% | 10% | 3% | 10% |
| Lines with "..." | 17% | 4% | 11% | 2% |

Two more:
- **People who speak only once in a scene:** 28% in FFX, 49% in yours.
- **Stage business lines:** 1% in FFX. Yours went from 4% before the 21 December rewrite to 10% after it
  (counted in eleven of the main dialogue files).

What the rewrite did to lines of 3 words or fewer, with almost the same number of lines:

| | Before | After |
|---|---|---|
| Road events | 19% | 13% |
| Area 2 events | 12% | 7% |
| Bond talks | 32% | 26% |
| A Clear Night | 34% | 17% |
| The mine (Tess and Celestia join) | 28% | 17% |

**What turned out not to matter:** ending a line on a tacked-on question (FFX does it slightly more than you), and
repeating a word from the line before (about 14% in both). The writing guide tells you to cut echoes. FFX uses them all
the time as glue: someone catches one word and says it back.

## Why FFX flows

1. **The listener pulls the next line out.** At the Kilika sending, the new guy asks what a sending is. He gets one long
   answer, then only tiny replies and silences. He repeats one worrying word back, nobody wants to answer, and when the
   answer comes he has one word for it. The dread is all in the short lines.
2. **Silence is a turn.** The transcript marks well over a hundred moments where a character is "given the line" and only
   looks, nods or turns away. The others react to that.
3. **Two people talk, and a third barges in.** In the ice under Macalania, Rikku and Tidus are talking about Lulu while
   Tidus is also asking Kimahri for a way out. Kimahri's answers to one question get heard as answers to the other.
   Nobody waits for their turn.
4. **Everyone aims at one person.** The bed-hair morning at Djose is Wakka, Lulu and Auron all teasing Yuna, and she reacts after each
   one. It works because it's one target, not four topics.
5. **Long next to short.** One person gets a real speech, then someone answers with a word. Yours are nearly all the same size.
6. **People push back.** Rikku tells Auron he was harsh. He defends himself. She says the same thing again. Nobody wins.
7. **Things come back.** Learning to whistle, practising a smile, the cheerful plans. Each returns later meaning
   something else.

**Don't copy everything.** FFX has voices and faces, so a grunt works there. In your game a one-word box costs a button
press. Aim for about **one line in four**, like your bond talks. FFX also over-explains in places, and its villain gets
weaker the more he talks. Your Stranger is better than he is.

## Already great, leave these alone

- **The truth at the top** (`js/stranger3-story.js`). "That's my sister." / "Hi. He never told you about me, did he?" /
  "It didn't come up." The best scene in the game.
- **The bridge** (`js/rival3-rest.js`). "...What." is a perfect beat. So is "Also your scarf's on fire."
- **"Soup's ready."** (`js/campscene.js`)
- **The bond talks** (`js/bonds.js`), above all Hero and Archer, and Mage and Archer.
- **The rival at the fire.** "Does yours ever say anything?" / "No." He's lying, and nobody points it out.
- **The Master before area 3.** "So come back." / "He didn't count us."
- **The Painter's walk-away, the man asleep in the road, and the Magistrate's receipt.**

## What to fix, in order

Suggested lines are drafts in your characters' voices. Several bring back lines you had before 21 December.

### 1. A callback that broke: the camp after the second rival duel
`js/area2-story.js:604`. At the nest, Simon asks Sophie about "The thing you won't show us?" and she says "It's *still* not
finished." The camp line that set this up was rewritten, so she never refused to show anything. It was also the first hint
that she's worked out what embers are. The scene now ends on finding a page and holding a light.

> **Tess** You think his talks to him?
> **Sophie** Okay, wait. Nobody talk. I need to write something down.
> **Ash** What is it?
> **Sophie** It's not finished! It might be wrong. I hope it's wrong, actually.
> **Celestia** You can tell us when it's ready. Who's on first watch?
> **Tess** Me.

### 2. The Abbey, before the first Stranger fight
`js/foes/stranger.js:913`. This is area 1's biggest moment, and it reads like directions.
- Ash announces their goal to a man who already knows it.
- Sophie keeps wondering about the lantern man: twice she says she never asked his name, and at camp she asks Celestia if
  she knows him. Then all three are in one room and it passes in a line. Nobody ever does ask his name.
- **Celestia's teacher says he'll fight them, and she says nothing.**

> **Stranger** You made it. How was the ice on the way back?
> **Sophie** It's you! Celestia, this is him! The man with the lantern!
> **Celestia** ...He's the one who fixed your arm?
> **Stranger** Hello, Celestia. I still keep your seat for you.
> **Celestia** He taught me every song I know.
> **Ash** Can we get up to the wound from here?
> **Stranger** Only through this hall. I was hoping you'd come to see the swords, and go home again.
> **Tess** There'll be monsters on that road again tomorrow.
> **Stranger** I know. I used to pray somebody would close it. Then I learned what else we'd lose.
> **Simon** What would we lose?
> **Stranger** Not here. If you get past me, I'll meet you at the wound and tell you everything. I promise.
> **Celestia** Past you?
> **Stranger** I'm sorry, Celestia.

### 3. The night before the dragon
`js/area2-story.js:626`. Celestia says she keeps feeling more people are coming. Ash answers "Might be the echo", which
doesn't follow. Then Sophie explains the dragon, which the area 2 view has already done.

> **Celestia** There's a second pot coming. I know nobody asked for one.
> **Ash** This shell's bigger than the inn.
> **Sophie** And that's just what it hatched out of.
> **Simon** Great.
> **Simon** Does your book say how to beat it?
> **Sophie** No.
> **Tess** Thirty-one arrows.
> **Simon** You said that an hour ago.
> **Tess** I counted again.
> **Celestia** What about you? You haven't touched your bowl.
> **Ash** I'm listening for it.
> **Sophie** Can you hear it?
> **Ash** Yeah. It's asleep.

Then on to "Is anyone actually going to sleep tonight?" as it is now.

### 4. The nest
`js/nest-story.js:29`, and the copy in `js/scenes-c.js:763`. Sophie now explains the embers in one tidy line. Before, you
watched her work it out.

> **Ash** Four.
> **Sophie** Why would she need embers? They're warm, and... oh.
> **Simon** That's a lot of embers. The smith would pay double.
> **Celestia** No.
> *Celestia pulls the wing back down over the nest and tucks the edge in.*
> **Celestia** Leave them. All of them.
> **Simon** I was only saying.

### 5. A Clear Night, all four openings
`js/scene-clearnight.js:34` to `65`. Seven medium lines in a row, each describing something. The scene should feel eerie.

> **Sophie** Did the rain just stop?
> **Tess** Only right here.
> **Ash** Sixty. Sixty-one.
> **Celestia** Stop. There's a man ahead of us.
> **Simon** He wasn't there before. I looked twice.
> **Sophie** Excuse me! Can we get past?
> **Tess** He heard you.

### 6. The roll-call events
Everyone says one line about the scenery, then the choice comes up. These are the stiffest:

- The Ash Camp, The Ash Wind, The Spilled Basket, The Copper Fence, The Ember Rows (area 2)
- The Kite on the Ridge, The Glass Field, The Hot Spring

**The fix is the same for all: pick two people and let the rest stay quiet.** The Ash Camp:

> **Tess** Get down.
> **Sophie** What? Where?
> **Tess** By the rocks. There's a camp.
> **Sophie** They're sorting embers. All the little ones go in one basket.
> **Tess** Why?
> **Sophie** I don't know. They turn each one uphill when it's full.
> **Ash** My sword's getting warm.
> **Tess** Then keep it down.

### 7. Small ones, a line or two each

| Where | Now | Try |
|---|---|---|
| Sword in the Ground, take it (`area2-events.js:62`) | "Can you hear that rattling? It's mine..." then Celestia explains why | **Ash** Okay. My sword won't stop shaking. **Celestia** It's a grave. **Ash** I know. |
| The Pups, she sings (`area2-events.js:190`) | "I didn't. It worked on the dogs at the Abbey..." | **Tess** How did you do that? **Celestia** Same way I do it with you. |
| The mine (`scenes-c.js:145`) | Mid-fight, everyone reports positions | **Tess** Five arrows left. / **Ash** Three of them. / **Tess** You with the sword. Help us or move. |
| The Lamp Seller, haggle and lose (`roadevents.js:783`) | "We're going to have to make those four hundred steps back up." Hard to follow | **Simon** Fifteen? **Seller** Forty. **Simon** You said twenty! |
| The Lost Goats, search (`roadevents.js:465`) | Ash repeats what the goatherd just told them about the drop | **Ash** It's going for the drop! |

## What I'd change in DIALOGUE.md

The guide's main question, "What did the last person say that made this person speak now?", is a good one. But it's what
pushed every line into being useful. I'd add:

1. **After a line that matters, let someone just react.** One to three words, or a look. Then carry on.
2. **Pick two people per scene.** Others speak only if they'd interrupt.
3. **Don't link lines with chores.** If someone asks to be passed something, it should matter to the scene.
4. **Never three medium lines in a row.** Make one tiny, or let one run long.
5. **Echoing a word is fine** when the person is surprised by it.
6. **Before changing a line, search for later scenes that refer back to it.** That's how number 1 broke.

## How I checked, and what I didn't

- I read nearly all the story scenes, camps, events, bond talks and road boss scenes, but as text from the code. I didn't
  play them, so pauses and gestures that already cover a gap may make some scenes better than they read.
- I measured all 15 main FFX chapters and read about a dozen scenes from them closely, not the whole script.
- I wrote the stage business search after noticing the habit in your lines, so its gap with FFX is probably a bit
  exaggerated. The before and after comparison of your own game is fair.
- The older versions had problems too, mostly "Okay, so" in every other Sophie line. I wouldn't undo the whole rewrite.
- The files for scenes 1, 3, 4 and 5 have gestures timed to particular lines, so those cues need checking along with the words.
