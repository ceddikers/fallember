# 91, Celestia: every move again

*Started 2026-12-29, 05:50, right after Tess. The rules of this whole pass are in [91, Ash](91-every-move-again-ash.md) ("Rules for this pass"). Every choice here is Claude's: the user is asleep and asked for the work to go on.*

**Status:** built and checked, 2026-12-29: her attack, ten skills, two ultimates and the four new ones. Waiting for the user's verdict. To play them: `Try-Moves.html`, Try Celestia's moves. `index.html?celestia=old` shows the older ones as they were.

## Who she is when she fights

Quiet, nervous, kind, with her hood up. She carries a lantern on a crook and sings. Nothing she does is violent on purpose. What makes it strong is that **it gets dark, and then her light is on something**. The later the move, the less careful she is with it.

| | what their moves are made of |
|---|---|
| Ash | fire, from the sword |
| Sophie | the six elements, from her book |
| Simon | thin lines that hang in the air |
| Tess | arrows, and whatever they wake up |
| **Celestia** | **things with a light in them: glass, paper lanterns, candles, windows, a door left open** |

## What was wrong

Photographed on a golem before anything was changed:

- A gold ring and a gold ball round her staff, in every one of her twelve moves, on every note.
- What the song did was a flat yellow outline: a bell, a wing, an arch, a crescent.
- Dazzle and Lantern Comet ended in the same burst of gold spikes.
- She was forty pixels tall in all of it. The camera never moved.
- Daybreak, her ultimate, was a half sun the size of the enemy's foot.

## How they're drawn now

- `js/plus/cel-kit.js`: glass, paper, wax, petals and cloth are **solid**, lit from inside. Beams of light are dithered, so what's in them can be seen. Nothing goes white.
- **Every note builds a piece of it.** Four notes, four panes of the window. A missed note leaves its piece out.
- The notes, when they're played and when they're answered stay as they were. So do the healing, the costs and the damage.
- The strip with the notes is part of the interface, so no camera can hide it.

## The older moves

| Move | Made of | The idea | One more hit, all Clean |
|---|---|---|---|
| **Lantern Song** (attack) | glass | Every note is a glass bead with a flame in it. They go over and knock on them, one after another | They come back off the floor, all together |
| **Mending Light** | petals | A flower opens under them, one ring of petals a note, and closes round them | One petal is left over. It goes and finds an enemy |
| **Blessing** | a sword as tall as a house | It touches one shoulder, then the other, and goes into their weapon | It swings once by itself first |
| **Benediction** | paper lanterns | The floor lets go of a hundred of them. They take the hurt up with them | They come down on the enemies |
| **Dazzle** | a flash | She opens the shutter. Their shadows stay on the floor behind them, burnt in | The shadows get up |
| **Lullaby** | a mobile, moonlight | A moon, a star and a sheep come down on strings over them, and turn | The star comes off its string |
| **Sanctuary** | stained glass | A window goes up round the party, a piece a note, and its colors lie on all of them | The light goes on through it, in five colors |
| **Lantern Comet** | brass, on a chain | She throws the lantern itself | It comes back, and they're in the way |
| **Vespers** | cloth | She pulls the evening over everybody like a curtain, with the stars on it | She shakes it out |
| **Vigil** | wax | A candle a note round whoever has fallen, and the smoke pulls them up | She blows them out |
| **Daybreak** (ultimate) | the sun | Every key lets the sky go one color lighter. Then it's really there, behind them, and the light comes along the floor | It clears the ground |
| **The Black Peacock** (Arena) | as it was | as it was | one more feather |

A heal's extra hit goes to the enemies. It's a small one: the point of the move is still the heal.

## The four new ones

| Move | Level | Focus | The idea in a sentence |
|---|---|---|---|
| **Hold On Tight** | 33 | 4 | She hooks her crook on a star and swings through them, higher every time |
| **Open the Door** (all enemies) | 38 | 5 | A door in the dark, with light under it. She knocks. It opens |
| **Lighthouse** | 43 | 5 | She sticks her crook in the ground and it's a lighthouse, and it stops turning when it finds them |
| **As Loud as I Can** (ultimate, all enemies) | 48 | 6 | She has always sung quietly. This time she runs along the keys of an organ as big as a church |

- **Hold On Tight.** Three presses, one at the bottom of every swing, on the enemy. Each one hits. The third time she lets go at the top, turns over, and comes down on them with both feet. All Clean: the star she was hanging from comes down too.
- **Open the Door.** Something behind the door knocks first (that's the call). She knocks back the same way. It opens a crack, then all the way, and what comes out is a river of light: it hits every enemy, and the party gets some of their HP back. All Clean: the door shuts, on them.
- **Lighthouse.** The floor goes dark and wet like a sea. The beam goes round, and she presses each time it comes over them. The third time it stays, gets narrow, and all of it goes into them. All Clean: the horn, and a ship comes out of the fog and runs them down.
- **As Loud as I Can.** Seven keys, and then it plays. One thin note, her own. The first pipe comes up out of the ground, then the rest, until there's a church front behind them. The floor is the keyboard, and she runs down it: every key she steps on, a pipe comes up under an enemy and throws them higher. At the top she jumps, and comes down with both feet on the lowest one. The great pipe comes up under all of them, as wide as the road, and then it sounds. All Clean: it's over, she tiptoes off, and steps on one more key. One little pipe toots and tosses them up. Then eleven others come up in a crown round them, every one turned at them, and play the last chord through them in six colors.
