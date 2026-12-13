# Plan 42: the second round of art, used as it was meant (2026-12-11)

The user sent every picture the three prompt packs asked for (docs/look/talk-art, extra-art, vfx-anim-art), and said:
"use all the art as it was intended and revamp everything". The pictures are in docs/look/art-round2/ and
docs/look/portraits/*-talk2.webp. Each one goes where its prompt said it would.

## Part A: pictures the game shows

| Step | Art | Where it goes |
|---|---|---|
| A1 | 14 talk sheets | The talk boxes' cut-outs (done: js/portraits-bust.js, `tools/mkportraits.py --bust`) |
| A2 | title-screen | The title screen, in place of the old picture made before three of the party existed |
| A3 | 10 pair strips | The finish card of each pair move: one strip with both of them, in place of two separate strips |
| A4 | 3 foe ultimate strips | A strip across the screen as the rival's Starfall Waltz, Sable's World's Seam and the man in grey's All Souls begin |
| A5 | 10 bond pictures | The end of each pair's third bond talk, when they work out their pair move |
| A6 | 3 area views | Behind each area on the Destination screen, and full screen the first time the party sets out for it |
| A7 | full-body rival, Sable | The Lore menu, and the screen after their fights |
| A8 | the-hollow, the-hand | Picture cutscenes before and after area 2's last boss (plan 27 rows 16 and 18) |

`tools/mkart2.py` brings A2 to A7 into js/art2-data.js (added to PORTRAIT_ART, like the cutscene pictures).

## Part B: what I draw again, with the references beside me

Each is drawn, filmed frame by frame (tools/mkstrip.py), and shown for approval. Two helpers at a time at most.

| Step | References | What changes |
|---|---|---|
| B1 | turnarounds, weapons-and-props, cycles D01 | Each fighter's sprite checked against their turnaround and props: colours, outfit parts, weapon shape; walk and run cycles redone from D01 |
| B2 | key poses D02-D08 | Each fighter's moves checked against their key-pose sheet: the poses that don't match are redrawn |
| B3 | effects C01-C09, C16 | The party's effects remade in the shapes of their sheets (gather, travel, impact, after) |
| B4 | effects C10-C12, key poses D09-D11, D01 | The rival, Sable and the man in grey: walk/run, moves and effects |
| B5 | effects C13-C15, wingbeat D12, tusker D13 | Ash and embers, the wound in the sky, the Duskwing's wingbeat, the Tusker's charge |
| B6 | place mood sheets | The town, the abbey, the hollow and the torn sky painted in code in their light and colours |
| B7 | hero-two-swords | Drawn when area 3 gives him the second sword (not before) |
| B8 | dragon-concepts | C built 2026-12-12, then turned down for the Black Sun (plan 25); its code was deleted 2026-12-13 |

## Waiting on the user

- The sibling: brother or sister (both sheets are cut in, as siblingB and siblingS).
