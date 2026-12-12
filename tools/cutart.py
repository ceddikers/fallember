"""Cut the generated menu art (docs/look/menu-art/src) into game pictures (tools/proto/art).

python tools/cutart.py

Each sheet is split into its poses (menu: 4 across, card: 2 across, victory: 1), the flat background is removed by
flooding in from the edges, the figure is cropped and scaled to its size in the game with a box filter, the edge made
hard (no half-see-through pixels), and the colours cut to a small palette so it sits with the game's pixel art.
"""
import os, sys
from collections import deque
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'docs', 'look', 'menu-art', 'src')
OUT = os.path.join(ROOT, 'tools', 'proto', 'art')
WHO = ['hero', 'mage', 'duelist', 'archer', 'healer']
# set: (poses across, height in the game's 640 x 360 pixels)
SETS = {'menu': (4, 190), 'card': (2, 210), 'victory': (1, 250)}


def cut_bg(im, tol=26):
    """Alpha mask: the background, found by flooding from the edges through pixels near the corner colour."""
    w, h = im.size
    px = im.load()
    edge = [px[x, y] for x, y in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1), (w // 2, 0), (0, h // 2)]]
    bg = tuple(sorted(c[i] for c in edge)[len(edge) // 2] for i in range(3))
    near = lambda c: abs(c[0] - bg[0]) + abs(c[1] - bg[1]) + abs(c[2] - bg[2]) < tol * 2
    seen = bytearray(w * h)
    q = deque()
    for x in range(w):
        q.append((x, 0)); q.append((x, h - 1))
    for y in range(h):
        q.append((0, y)); q.append((w - 1, y))
    while q:
        x, y = q.popleft()
        i = y * w + x
        if seen[i] or not near(px[x, y]):
            continue
        seen[i] = 1
        if x > 0: q.append((x - 1, y))
        if x < w - 1: q.append((x + 1, y))
        if y > 0: q.append((x, y - 1))
        if y < h - 1: q.append((x, y + 1))
    a = Image.new('L', (w, h))
    a.putdata([0 if s else 255 for s in seen])
    return a


def make(im, height):
    rgba = im.convert('RGBA')
    rgba.putalpha(cut_bg(im))
    box = rgba.getbbox()
    if not box:
        return None
    rgba = rgba.crop(box)
    w, h = rgba.size
    k = height / h
    small = rgba.resize((max(1, round(w * k)), height), Image.BOX)
    # hard edge, and a small palette (the colours of the figure, not the background)
    a = small.getchannel('A').point(lambda v: 255 if v >= 140 else 0)
    rgb = small.convert('RGB').quantize(colors=48, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    out = rgb.convert('RGBA')
    out.putalpha(a)
    # drop specks: lone pixels with no neighbour
    p, al = out.load(), a.load()
    W, H = out.size
    for y in range(H):
        for x in range(W):
            if al[x, y] and not any(0 <= x + i < W and 0 <= y + j < H and al[x + i, y + j] for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                p[x, y] = (0, 0, 0, 0)
    return out.crop(out.getbbox())


def main():
    os.makedirs(OUT, exist_ok=True)
    for who in WHO:
        for s, (n, hgt) in SETS.items():
            f = os.path.join(SRC, f'{who}-{s}.png')
            if not os.path.exists(f):
                continue
            im = Image.open(f).convert('RGB')
            cw = im.width // n
            for i in range(n):
                # two sizes: the full one, and a half one (-s) for the small places (the Gate's line-up, the Gear screen)
                for suf, hh in (('', hgt), ('-s', hgt // 2)):
                    pic = make(im.crop((i * cw, 0, (i + 1) * cw, im.height)), hh)
                    if pic:
                        name = (f'{who}-{s}-{i}' if n > 1 else f'{who}-{s}') + suf + '.png'
                        pic.save(os.path.join(OUT, name))
                        print(name, pic.size)


if __name__ == '__main__':
    main()
