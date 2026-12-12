"""The second round of the user's art, into the game (plan 42 part A, 2026-12-11).

    python tools/mkart2.py

Reads docs/look/art-round2/ and writes js/art2-data.js, which adds to PORTRAIT_ART (js/portraits.js PicArt):
  scene.title            the new title picture (640 x 360), in place of the old one
  pair.ID                each pair move's strip (ID: firestorm, crossfire, ... as the move's name), 640 wide
  cutin.rival|sable|stranger   the three foes' ultimate strips, 640 wide, letterbox bars cut off
  bond.ID                each pair's bond picture (640 x 360)
  area.road|steppe|top   the three area views (640 x 360)
  fullbig.rival|sable    standing full-body pictures, 200 tall, background cleared
Each is brought down with a box filter (every new pixel the average of the block it covers) and to a set number of
colours with no dithering, as tools/mkportraits.py and tools/mkcutscenes.py do, so it sits beside them as pixel art.
The two area 2 cutscene pictures go to docs/look/cutscenes/ (hollow, hand) for tools/mkcutscenes.py.
"""
import base64, io, os, shutil
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SRC = os.path.join(ROOT, "docs", "look", "art-round2")


def quant(im, n):
    return im.quantize(n, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)


def url(im):
    b = io.BytesIO(); im.save(b, "PNG", optimize=True)
    return "data:image/png;base64," + base64.b64encode(b.getvalue()).decode()


def wide(im, W=640, H=360, n=128):
    im = im.convert("RGB")
    r = im.width / im.height
    if r > W / H:
        w = round(im.height * W / H); x = (im.width - w) // 2; im = im.crop((x, 0, x + w, im.height))
    else:
        h = round(im.width * H / W); y = (im.height - h) // 2; im = im.crop((0, y, im.width, y + h))
    return quant(im.resize((W, H), Image.BOX), n)


def bars_off(im):
    """Cut flat letterbox bars off the top and bottom (rows with almost no change across them)."""
    im = im.convert("RGB"); w, h = im.size; px = im.load()
    def busy(y):
        vals = [sum(px[x, y]) for x in range(0, w, 8)]
        return max(vals) - min(vals) > 60
    y0 = next(y for y in range(h) if busy(y)); y1 = next(y for y in range(h - 1, -1, -1) if busy(y)) + 1
    return im.crop((0, y0, w, y1))


def strip(im, W=640, n=96, H=None):
    im = im.convert("RGB")
    if H:          # a band round the middle, W : H
        h = round(im.width * H / W); y = (im.height - h) // 2; im = im.crop((0, max(0, y), im.width, min(im.height, y + h)))
    h = round(W * im.height / im.width)
    return quant(im.resize((W, h), Image.BOX), n)


def cutout(im, H=200, n=96, tol=34):
    """Clear the flat background (flood from the edges, near the corners' colour), scale to H tall."""
    im = im.convert("RGBA"); w, h = im.size; px = im.load()
    cs = [px[2, 2], px[w - 3, 2], px[2, h - 3], px[w - 3, h - 3]]
    bg = tuple(sorted(c[i] for c in cs)[1] for i in range(3))
    near = lambda c: sum((c[i] - bg[i]) ** 2 for i in range(3)) < tol * tol
    # the background is a soft gradient: a pixel joins it if it is close to the background pixel next to it (a small
    # step) and not far from the corners' colour (so the flood can't walk up a slow ramp into the figure)
    seen = bytearray(w * h); src = im.copy().load()
    st = [(x, y, src[x, y]) for x in range(w) for y in (0, h - 1)] + [(x, y, src[x, y]) for y in range(h) for x in (0, w - 1)]
    step = lambda a, b: sum((a[i] - b[i]) ** 2 for i in range(3)) < 9 * 9
    far = lambda c: sum((c[i] - bg[i]) ** 2 for i in range(3)) < 70 * 70
    while st:
        x, y, prev = st.pop()
        if x < 0 or y < 0 or x >= w or y >= h or seen[y * w + x]: continue
        c = src[x, y]
        if not (step(c, prev) and far(c)): continue
        seen[y * w + x] = 1
        px[x, y] = (0, 0, 0, 0)
        st += [(x + 1, y, c), (x - 1, y, c), (x, y + 1, c), (x, y - 1, c)]
    box = im.getchannel("A").getbbox(); im = im.crop(box)
    sc = H / im.height; ww = max(1, round(im.width * sc))
    a = im.getchannel("A").resize((ww, H), Image.BOX).point(lambda v: 255 if v >= 140 else 0)
    rgb = Image.new("RGB", im.size, bg); rgb.paste(im, mask=im.getchannel("A"))
    t = quant(rgb.resize((ww, H), Image.BOX), n).convert("RGBA"); t.putalpha(a)
    return t


def main():
    art = {}
    def put(name, im):
        im = im.convert("RGBA") if im.mode == "RGBA" else im
        art[name] = (im.width, im.height, url(im))
    put("scene.title", wide(Image.open(os.path.join(SRC, "title", "title-screen.png"))))
    for f in sorted(os.listdir(os.path.join(SRC, "pair-strips"))):
        put("pair." + f[:-4], strip(Image.open(os.path.join(SRC, "pair-strips", f)), 640, 96, 104))
    for who in ("rival", "sable", "stranger"):
        put("cutin." + who, strip(bars_off(Image.open(os.path.join(SRC, "foe-ultimate-strips", who + "-ultimate.webp"))), 640, 96, 72))
    for f in sorted(os.listdir(os.path.join(SRC, "bond-pictures"))):
        put("bond." + f[:-4], wide(Image.open(os.path.join(SRC, "bond-pictures", f))))
    for f in sorted(os.listdir(os.path.join(SRC, "area-views"))):
        put("area." + f[:-4], wide(Image.open(os.path.join(SRC, "area-views", f))))
    put("fullbig.rival", cutout(Image.open(os.path.join(SRC, "full-body", "rival.png"))))
    # (Sable's black coat is the colour of her dark background, so she keeps it: a framed picture, not a cut-out)
    sb = Image.open(os.path.join(SRC, "full-body", "sable.png")).convert("RGB")
    sb = sb.crop((0, round(sb.height * 0.08), sb.width, round(sb.height * 0.96)))
    put("fullbig.sable", quant(sb.resize((round(200 * sb.width / sb.height), 200), Image.BOX), 96))
    prev = os.path.join(SRC, "preview"); os.makedirs(prev, exist_ok=True)
    for k, (w, h, u) in art.items():
        open(os.path.join(prev, k + ".png"), "wb").write(base64.b64decode(u.split(",", 1)[1]))
    cs = os.path.join(ROOT, "docs", "look", "cutscenes")
    for a, b in (("the-hollow", "hollow"), ("the-hand", "hand")):
        shutil.copy(os.path.join(SRC, "area2-cutscenes", a + ".webp"), os.path.join(cs, b + ".webp"))
    lines = ["// Made by tools/mkart2.py from docs/look/art-round2/ (plan 42). Do not edit by hand: run it again.",
             "// Adds the second round of the user's art to PORTRAIT_ART (js/portraits.js PicArt)."]
    for k, (w, h, u) in art.items():
        lines.append("PORTRAIT_ART[%r] = [%d, %d, '%s'];" % (k, w, h, u))
    js = "\n".join(lines) + "\n"
    open(os.path.join(ROOT, "js", "art2-data.js"), "w", encoding="utf-8").write(js)
    print(len(art), "pictures,", len(js) // 1024, "KB")


if __name__ == "__main__":
    main()
