"""Brings the user's cutscene pictures into the game (v0.19.0, docs/plan/done/08).

    python tools/mkcutscenes.py

Every picture in docs/look/cutscenes/ (.png, .webp or .jpg; its file name is its panel's name, as in
js/cutscene.js: intro-wound, intro-ember, intro-yard, shrine, shrine-together, ...) is cut to 16:9 round
its middle, brought down to the interface's 640 x 360 with a box filter (each new pixel the average of the
block it covers) and to 128 colours with no dithering, as tools/mkportraits.py does the title and Hearth
scenes, so it sits beside them as pixel art. Writes js/cutscenes-data.js, which adds each one to
PORTRAIT_ART as scene.cs.NAME (data URLs: the game needs no image files and still runs from disk), and a
preview of each to docs/look/cutscenes/preview/. A panel with no picture shows a stand-in in the game.
"""
import base64, io, os
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SRC = os.path.join(ROOT, "docs", "look", "cutscenes")
W, H, NCOL = 640, 360, 128


def fit(im):
    im = im.convert("RGB")
    r = im.width / im.height
    if r > W / H:
        w = round(im.height * W / H); x = (im.width - w) // 2; im = im.crop((x, 0, x + w, im.height))
    else:
        h = round(im.width * H / W); y = (im.height - h) // 2; im = im.crop((0, y, im.width, y + h))
    return im.resize((W, H), Image.BOX).quantize(NCOL, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert("RGB")


def main():
    os.makedirs(os.path.join(SRC, "preview"), exist_ok=True)
    art = {}
    for f in sorted(os.listdir(SRC)):
        name, ext = os.path.splitext(f)
        if ext.lower() not in (".png", ".webp", ".jpg", ".jpeg"):
            continue
        im = fit(Image.open(os.path.join(SRC, f)))
        im.save(os.path.join(SRC, "preview", name + ".png"))
        b = io.BytesIO(); im.save(b, "PNG")
        art["scene.cs." + name] = (W, H, "data:image/png;base64," + base64.b64encode(b.getvalue()).decode())
        print("  scene.cs." + name)
    with open(os.path.join(ROOT, "js", "cutscenes-data.js"), "w", encoding="utf-8", newline="\n") as o:
        o.write("'use strict';\n// The cutscene pictures, made by tools/mkcutscenes.py from docs/look/cutscenes/ (do not edit by hand).\n")
        o.write("Object.assign(PORTRAIT_ART, {\n")
        for k, (w, h, url) in art.items():
            o.write(f"  {k!r}: [{w}, {h}, {url!r}],\n".replace("'", '"'))
        o.write("});\n")
    print(len(art), "pictures into js/cutscenes-data.js")


if __name__ == "__main__":
    main()
