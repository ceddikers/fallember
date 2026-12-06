"""Cuts the generated talk sheets (docs/look/portraits/*.webp) into the game's talk portraits.

    python tools/mkportraits.py

Each sheet is a grid of square cells, one expression a cell. Every cell is cut, scaled down to 64 x 64
and 32 x 32 art pixels with a box filter (each new pixel is the average of the block it covers), and
the background (the sheets' flat grey-violet) is made clear. Each character is then brought down to one
palette of its own (NCOL colours, no dithering) so the faces read as pixel art beside the fight sprites
and stay the same colours from one expression to the next.

Writes js/portraits-data.js (the two atlases as data URLs, so the game needs no image files and works
from disk; a file:// image would also taint the canvas that tools/mkgif.py reads back), and
docs/look/portraits/atlas-64.png / atlas-32.png to look at.
"""
import base64, io, os
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SRC = os.path.join(ROOT, "docs", "look", "portraits")
BG = (46, 35, 50)          # the sheets' background
NCOL = 40                  # colours per character
INSET = 0.02               # trimmed off each cell's edges, so a neighbour never bleeds in

# who: (sheet, columns, rows, first cell, expressions in reading order, facing)
# facing: 1 looks right (toward the text when drawn on the left), -1 looks left.
# FRAME (optional, per character): (zoom, centre x, top), as fractions of the cell. Zoom < 1 cuts a smaller
# square round the head, so the face is bigger in the 64 x 64 (the hero's face is small in his cells).
FRAME = {"hero": (0.8, 0.47, 0.03), "duelist": (0.86, 0.47, 0.02), "duelistBare": (0.86, 0.47, 0.02),
         "archer": (0.9, 0.52, 0.0), "healer": (0.86, 0.42, 0.0)}
CAST = [
    ("hero", "hero-talk", 4, 3, 0, "neutral half smirk determined angry shout surprised deadpan worried sad hurt embarrassed", 1),
    ("mage", "mage-talk", 4, 3, 0, "neutral happy giggle determined casting pout surprised worried sad crying hurt flustered", 1),
    ("duelist", "duelist-talk", 4, 6, 0, "neutral smirk bow sly cold angry surprised laughing bored sad hurt flustered", 1),
    ("duelistBare", "duelist-talk", 4, 6, 12, "neutral smirk bow sly cold angry surprised laughing bored sad hurt flustered", 1),
    ("archer", "archer-talk", 4, 3, 0, "neutral grin cocky aiming determined angry surprised laughing sulking worried sad hurt", 1),
    ("healer", "healer-talk", 4, 3, 0, "neutral smile amused healing stern angry surprised worried sad tired hurt teasing", 1),
    ("smith", "keepers-talk-1", 6, 3, 0, "neutral laugh appraise proud unimpressed working", -1),
    ("gate", "keepers-talk-1", 6, 3, 6, "neutral hatup smile concerned order salute", -1),
    ("master", "keepers-talk-1", 6, 3, 12, "neutral eyeopen laugh lesson impressed sigh", -1),
    ("scholar", "keepers-talk-2", 6, 3, 0, "neutral lookup excited puzzled thinking worried", -1),
    ("charm", "keepers-talk-2", 6, 3, 6, "neutral holdup wink laugh haggle offended", -1),
    ("armourer", "keepers-talk-2", 6, 3, 12, "neutral unimpressed thinking thankful laughing haggle", -1),
    # (v0.56.0) the user's sheets for the kind stranger and the rival (docs/look/portrait-prompts.md sections 10, 11)
    ("stranger", "stranger-talk", 4, 3, 0, "neutral smile thankful concerned listening asking sad closed lantern firm cold hurt", 1),
    ("rival", "rival-talk", 4, 3, 0, "neutral grin laughing posing shout impressed annoyed generous serious quiet surprised hurt", 1),
]


def clear_bg(im):
    """RGBA: pixels near the background colour, joined to the cell's top or sides, become clear."""
    im = im.convert("RGBA")
    w, h = im.size
    px = im.load()
    near = lambda c: sum((c[i] - BG[i]) ** 2 for i in range(3)) < 22 ** 2
    seen, stack = set(), [(x, 0) for x in range(w)] + [(0, y) for y in range(h)] + [(w - 1, y) for y in range(h)]
    while stack:
        x, y = stack.pop()
        if (x, y) in seen or not (0 <= x < w and 0 <= y < h) or not near(px[x, y]):
            continue
        seen.add((x, y))
        stack += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    for x, y in seen:
        px[x, y] = (0, 0, 0, 0)
    return im


def cells(sheet, cols, rows, first, n, frame=None):
    im = Image.open(os.path.join(SRC, sheet + ".webp")).convert("RGB")
    cw, ch = im.width / cols, im.height / rows
    out = []
    for k in range(first, first + n):
        c, r = k % cols, k // cols
        x0, y0 = c * cw + cw * INSET, r * ch + ch * INSET
        x1, y1 = (c + 1) * cw - cw * INSET, (r + 1) * ch - ch * INSET
        side = min(x1 - x0, y1 - y0)
        if frame:
            z, fx, top = frame
            sd, cx, ty = side * z, x0 + (x1 - x0) * fx, y0 + (y1 - y0) * top
            cx = min(max(cx, x0 + sd / 2), x1 - sd / 2)
            out.append(im.crop((round(cx - sd / 2), round(ty), round(cx + sd / 2), round(ty + sd))))
            continue
        # a square, kept to the bottom of the cell (the bust is cut by the cell's bottom edge)
        cx = (x0 + x1) / 2
        out.append(im.crop((round(cx - side / 2), round(y1 - side), round(cx + side / 2), round(y1))))
    return out


def shrink(cell, s):
    """Box filter on colour, with the clear background shrunk alongside (a pixel stays only if most of
    its block was figure)."""
    rgba = clear_bg(cell)
    a = rgba.getchannel("A").resize((s, s), Image.BOX).point(lambda v: 255 if v >= 128 else 0)
    rgb = Image.new("RGB", rgba.size, BG)
    rgb.paste(rgba, mask=rgba.getchannel("A"))
    rgb = rgb.resize((s, s), Image.BOX)
    out = rgb.convert("RGBA")
    out.putalpha(a)
    return out


def palette_of(tiles):
    """One palette for a character, from all its expressions side by side."""
    strip = Image.new("RGB", (sum(t.width for t in tiles), tiles[0].height), BG)
    x = 0
    for t in tiles:
        strip.paste(t.convert("RGB"), (x, 0), t.getchannel("A")); x += t.width
    return strip.quantize(NCOL, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)


def to_palette(tile, pal):
    q = tile.convert("RGB").quantize(palette=pal, dither=Image.Dither.NONE).convert("RGBA")
    q.putalpha(tile.getchannel("A"))
    return q


def build(s):
    cols = max(len(c[5].split()) for c in CAST)
    atlas = Image.new("RGBA", (cols * s, len(CAST) * s), (0, 0, 0, 0))
    layout = {}
    for row, (who, sheet, nc, nr, first, moods, facing) in enumerate(CAST):
        moods = moods.split()
        tiles = [shrink(c, s) for c in cells(sheet, nc, nr, first, len(moods), FRAME.get(who))]
        pal = palette_of(tiles)
        for i, t in enumerate(tiles):
            atlas.paste(to_palette(t, pal), (i * s, row * s))
        layout[who] = {"row": row, "face": facing, "moods": moods}
    return atlas, layout


def data_url(im):
    b = io.BytesIO()
    im.save(b, "PNG", optimize=True)
    return "data:image/png;base64," + base64.b64encode(b.getvalue()).decode()


# ---------------------------------------------------------------- the other sheets (2026-12-05)

PARTY = ["hero", "mage", "duelist", "archer", "healer"]
FACE_STATES = ["normal", "hurt", "low", "down", "ready"]   # small-faces.webp: one row each, in PARTY order
FULL_H, HALF_H = 120, 110                                  # full-body and half-body heights, in art pixels


def bands(im, axis, k=6, th=1):
    """Runs of rows (axis 0) or columns (axis 1) holding figure pixels, in sheet pixels."""
    w, h = im.size
    sm = im.convert("RGB").resize((max(1, w // k), max(1, h // k)), Image.BOX)
    W, H = sm.size
    px = sm.load()
    on = lambda x, y: sum((px[x, y][i] - BG[i]) ** 2 for i in range(3)) > 30 ** 2
    prof = [sum(on(x, y) for x in range(W)) for y in range(H)] if axis == 0 else [sum(on(x, y) for y in range(H)) for x in range(W)]
    out, start = [], None
    for i, v in enumerate(prof + [0]):
        if v > th and start is None:
            start = i
        if v <= th and start is not None:
            out.append((start * k, min(i * k, h if axis == 0 else w))); start = None
    return out


def figures(sheet, row):
    """The figures in one row of a pose sheet, left to right, each cut to its own box."""
    im = Image.open(os.path.join(SRC, sheet + ".webp")).convert("RGB")
    y0, y1 = bands(im, 0)[row]
    strip = im.crop((0, y0, im.width, y1))
    out = []
    for x0, x1 in bands(strip, 1, th=2):
        if x1 - x0 < 60:
            continue
        cell = strip.crop((x0, 0, x1, strip.height))
        ys = bands(cell, 0, th=0)
        out.append(cell.crop((0, ys[0][0], cell.width, ys[-1][1])))
    return out


def shrink_free(im, w, h, ncol):
    """A figure on the sheets' background, scaled to w x h by box filter, background clear, ncol colours."""
    rgba = clear_bg(im)
    a = rgba.getchannel("A").resize((w, h), Image.BOX).point(lambda v: 255 if v >= 128 else 0)
    rgb = Image.new("RGB", rgba.size, BG)
    rgb.paste(rgba, mask=rgba.getchannel("A"))
    q = rgb.resize((w, h), Image.BOX).quantize(ncol, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert("RGBA")
    q.putalpha(a)
    return q


def flat(im, w, h, ncol):
    """A whole picture (a scene or a strip), scaled by box filter, ncol colours."""
    return im.convert("RGB").resize((w, h), Image.BOX).quantize(ncol, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert("RGB")


def build_art():
    """Everything else, by name: {name: image}."""
    art = {}
    # the small faces in five states, at the turn strip's two card sizes and the HUD's
    sheet = Image.open(os.path.join(SRC, "small-faces.webp")).convert("RGB")
    rows, cols = bands(sheet, 0), bands(sheet, 1)
    for r, who in enumerate(PARTY):
        for c, state in enumerate(FACE_STATES):
            cell = sheet.crop((cols[c][0], rows[r][0], cols[c][1], rows[r][1]))
            side = min(cell.size)
            cell = cell.crop((0, 0, side, side))
            for s in (20, 26, 32):
                art[f"face.{who}.{state}.{s}"] = shrink_free(cell, s, s, 32)
    # the ultimate cut-ins: five strips one above another, split by white lines; 640 wide
    cut = Image.open(os.path.join(SRC, "ult-cutins.webp")).convert("RGB")
    for who, (y0, y1) in zip(PARTY, [(0, 137), (143, 288), (294, 418), (423, 557), (563, 667)]):
        st = cut.crop((0, y0, cut.width, y1))
        art[f"cutin.{who}"] = flat(st, 640, round(640 * st.height / st.width), 64)
    # the two scenes, at the interface's own size
    for name in ("title", "hearth"):
        art[f"scene.{name}"] = flat(Image.open(os.path.join(SRC, name + "-scene.webp")), 640, 360, 128)
    # full bodies (row 2 of each pose sheet): standing, action, victory, fallen, at one scale per
    # character (the standing figure FULL_H tall); half bodies (row 1), four poses
    for who in PARTY:
        figs = figures(who + "-poses", 1)
        if len(figs) < 4:
            print("  (only", len(figs), "full figures found for", who, ")")
        k = FULL_H / figs[0].height
        for name, f in zip(["stand", "action", "victory", "fallen"], figs):
            art[f"full.{who}.{name}"] = shrink_free(f, max(1, round(f.width * k)), max(1, round(f.height * k)), 64)
        for i, f in enumerate(figures(who + "-poses", 0)[:4]):
            art[f"half.{who}.{i}"] = shrink_free(f, max(1, round(f.width * HALF_H / f.height)), HALF_H, 64)
    return art


def main():
    import json
    a64, layout = build(64)
    a32, _ = build(32)
    art = build_art()
    prev = os.path.join(SRC, "art-preview")
    os.makedirs(prev, exist_ok=True)
    for name, im in art.items():
        if not name.startswith("face.") or name.endswith(".32"):
            im.save(os.path.join(prev, name + ".png"))
    a64.save(os.path.join(SRC, "atlas-64.png"))
    a32.save(os.path.join(SRC, "atlas-32.png"))
    big = a64.resize((a64.width * 3, a64.height * 3), Image.NEAREST)
    bg = Image.new("RGBA", big.size, (24, 18, 22, 255)); bg.alpha_composite(big)
    bg.save(os.path.join(SRC, "atlas-64-x3.png"))
    js = ("// Made by tools/mkportraits.py from docs/look/portraits/*.webp. Do not edit by hand: run it again.\n"
          "// The talk portraits: one row per character, one cell per expression, at 64 and 32 art pixels.\n"
          "const PORTRAIT_LAYOUT = " + json.dumps(layout, separators=(",", ":")) + ";\n"
          "const PORTRAIT_PNG = {\n  64: '" + data_url(a64) + "',\n  32: '" + data_url(a32) + "',\n};\n"
          "// The rest, by name (face.WHO.STATE.SIZE, cutin.WHO, scene.title|hearth, full.WHO.stand|action|victory|fallen,\n"
          "// half.WHO.0-3): [width, height, data URL].\n"
          "const PORTRAIT_ART = {\n" + "".join("  '%s': [%d, %d, '%s'],\n" % (n, im.width, im.height, data_url(im)) for n, im in art.items()) + "};\n")
    with open(os.path.join(ROOT, "js", "portraits-data.js"), "w", encoding="utf-8") as f:
        f.write(js)
    print("atlas", a64.size, a32.size, "js", len(js) // 1024, "KB")


if __name__ == "__main__":
    main()
