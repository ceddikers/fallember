# Pictures of the fights without a browser

Made 2026-12-29 while the fights of areas 1 to 3 were being made again. The game runs in Node on a canvas written in plain JavaScript, so a sheet of pictures takes seconds and no Chrome is opened. It draws the field, the bodies, the effects and the light. It does not draw text, the HUD or picture files, and it has no sound.

Run everything from the project folder. `OUT` is any folder outside the project.

| To see | Command |
|---|---|
| every hit of every move, close up | `node tools/still/nlab.js tools/still/hs.js --out=OUT --arg="kind=tusker"` |
| moments of one move, big | `node tools/still/nlab.js tools/still/zoom.js --out=OUT --arg="kind=miller move=mlDrop at=-0.3,0,0.1,0.4"` |
| every move as a strip | `node tools/still/nlab.js tools/still/strip.js --out=OUT --arg="kinds=tusker cols=8"` |
| how they stand, arrive, get hurt and fall | `node tools/still/nlab.js tools/still/close.js --out=OUT --arg="kinds=tusker mode=life"` |
| story and road scenes | `node tools/still/nlab.js tools/still/scn.js --out=OUT --arg="only=pairMeet n=6 name=x"` |

| To check | Command |
|---|---|
| two of the same enemy in one fight, beaten in the middle of a move | `node tools/still/nlab.js tools/still/two.js --out=OUT --arg="kinds=tusker"` |
| old shared hit shapes that could be drawn over the new ones | `node tools/still/nlab.js tools/still/shapes.js --out=OUT` |
| the game's own `hitsync` and `movecheck`, without a browser | `node tools/still/ntool.js tools/hitsync.js OUT/x.json --only=hkToss --jobs=1` |
| all scripts loaded as one (two files using the same name) | `node tools/still/onebig.js` |
| a new file changing a `const` of another file | `python tools/still/constcheck.py` |

In a real browser: `fullfight.js` plays whole fights with Auto, sped up, and says what broke and how long a picture takes. How to load it is in its first lines. Use a server that can take all the files at once: Python's plain `http.server` refuses some of them.

More options are in the first line of each script. The first run is slow (about 20 seconds): it loads all the game's scripts once and keeps them in the temp folder, `fallember-still`. Set `NR_LIMIT=600` (seconds) for long jobs.

Names in effects that other files already use for something else: `mir` (??? marks what he stole with it), `keep` on a field (must be a list).
