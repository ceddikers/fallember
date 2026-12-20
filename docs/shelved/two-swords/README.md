# Ash with two swords (shelved 2026-12-19)

The user, after the second try: "if we can really make it look and feel good, but now it feels tacked on, maybe just give him the sword as
an equip? not as a dual sword". The rival's sword is now a weapon (js/rivalsword.js). Nothing here is loaded by the game.

- js/      twoswords.js (stance, one sword at a time), twoswords-moves.js (Flint and Steel, the skill; Carry It Home, the ultimate),
           twoswords-fx.js (their effects), hero-gc.with-hooks.js.txt (js/hero-gc.js as it was with the small hooks in it)
- tools/   the viewer
- hunter-second-sword.patch   the second sword in the left hand, in js/gc/hunter.js and tools/gcbundle.py

To use it again: move js/ and tools/ back, add the three script tags after js/hero-gc.js's friends in index.html and the tools' pages
(twoswords-moves before -fx), `git apply` the patch, and copy the `p.two` / `path2` / `edge2` lines back from the .txt into js/hero-gc.js.
js/skillfx.js flamePath: the colour was `TwoSwords.is ? (TwoSwords.gold(d) ? TwoSwords.goldPal : TwoSwords.red) : undefined`.
Do not re-run tools/gcbundle.py; patch hunter.js by hand.
