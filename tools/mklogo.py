"""Draws the game's name as a pixel-art logo, in three looks, and shows each on the title picture.

    python tools/mklogo.py            -> docs/look/logo/logo-a.png, -b, -c and docs/look/logo/compare.png,
                                         and the chosen look into js/logo-data.js (the game reads it)

The user chose A, CROWNED (2026-12-05). To rename the game, change NAME below and run this again (and GAME_NAME
in js/core.js, for anywhere the name is written as text).

The user, 2026-12-05, of FALLEMBER in the game's block letters: "change the font to be way more fitting than
that please". Each look starts from a classic serif installed with Windows (rendered large, then brought down to
the game's own pixels and hardened, so the edges are crisp pixels, not blur) and is finished by hand-made rules:
a colour ramp in bands, a lit top edge, a dark outline, a shadow, a glow, and its own ornament.

The three differ in shape, as asked for the interface (memory: ui-own-identity):
  A  CROWNED    engraved roman capitals (Castellar), gold, a fine rule beneath with an ember star at its middle
  B  EMBER-CUT  sharp roman capitals (Felix Titling), tall F and E (Fall / Ember), fire colours, the game's
                sword cut through the word, heat rising off it (one glow, no specks: memory fire-style-feedback)
  C  STORYBOOK  book letters (Palatino), a large F and lower case, ivory, a swash curling beneath
"""
import base64, io, math, os, re
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..'))
OUT = os.path.join(ROOT, 'docs', 'look', 'logo')
FONTS = 'C:/Windows/Fonts/'
S = 8                      # rendered at 8 times the game's pixels, then brought down
NAME = 'FALLEMBER'
CHOSEN = 'A'               # the user's pick, 2026-12-05


def hexc(h, a=255):
    h = h.lstrip('#')
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


def font_for(file, cap_px):
    """A font sized so its capitals stand cap_px game pixels tall."""
    probe = ImageFont.truetype(FONTS + file, 200)
    b = probe.getbbox('H')
    cap = b[3] - b[1]
    return ImageFont.truetype(FONTS + file, max(8, round(cap_px * S * 200 / cap)))


def render(parts, track, extra=None):
    """parts: [(text, font file, cap height in pixels)], laid on one baseline. Returns a hard mask (bool array),
    and the cap top and baseline rows, in game pixels."""
    W, H, base = 700 * S, 120 * S, 90 * S
    im = Image.new('L', (W, H), 0)
    d = ImageDraw.Draw(im)
    x, tallest = 8 * S, 0
    for text, file, cap in parts:
        f = font_for(file, cap)
        tallest = max(tallest, cap)
        for ch in text:
            d.text((x, base), ch, font=f, fill=255, anchor='ls')
            x += f.getlength(ch) + track * S
    if extra: extra(d, 8 * S, x, base)     # an ornament drawn with the letters, so it is hardened and outlined with them
    small = im.resize((W // S, H // S), Image.BOX)
    m = np.array(small) >= 118
    ys, xs = np.nonzero(m)
    m = m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    base_row = base // S - ys.min()
    return m, base_row - tallest, base_row


def dilate(m, r=1):
    out = m.copy()
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            if dx * dx + dy * dy <= r * r + r:
                out |= np.roll(np.roll(m, dy, 0), dx, 1)
    return out


def pad(m, p):
    return np.pad(m, p, constant_values=False)


def finish(m, top, base, ramp, outline, hi, lo, glow=None, glow_a=0.0, shadow=0.55, rise=0):
    """Colours a hard mask: a ramp in bands from the cap top to the baseline, the top edge lit, the bottom edge
    darkened, a one-pixel outline, a soft drop shadow, and a glow. Returns an RGBA image."""
    P = 8 + 3 * rise
    m = pad(m, P); top += P; base += P
    h, w = m.shape
    img = np.zeros((h, w, 4), np.float32)

    def put(mask, col, alpha=1.0):
        c = np.array(hexc(col), np.float32) / 255
        a = alpha * mask.astype(np.float32)
        img[..., :3] = img[..., :3] * (1 - a[..., None]) + c[:3] * a[..., None]
        img[..., 3] = img[..., 3] * (1 - a) + a

    ring = dilate(m) & ~m
    if glow:
        src = dilate(m, 2)
        for k in range(1, rise + 1): src = src | np.roll(src, -1, 0)     # heat: the glow drawn up off the letters
        g = Image.fromarray((src * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3.2 + rise * 0.4))
        ga = np.array(g, np.float32) / 255 * glow_a
        c = np.array(hexc(glow), np.float32) / 255
        img[..., :3] = c[:3]; img[..., 3] = ga
    sh = np.roll(np.roll(dilate(m), 2, 0), 1, 1) & ~dilate(m)
    put(sh, '#0a0405', shadow)
    put(ring, outline)
    rows = np.arange(h)[:, None].repeat(w, 1)
    k = np.clip((rows - top) / max(1, base - top), 0, 0.999)
    band = (k * len(ramp)).astype(int)
    for i, col in enumerate(ramp):
        put(m & (band == i), col)
    put(m & ~np.roll(m, 1, 0), hi)                 # lit from above
    put(m & ~np.roll(m, -1, 0) & (rows > top + 3), lo)
    out = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8), 'RGBA')
    return out, P


def px(img, x, y, col, a=255):
    if 0 <= x < img.width and 0 <= y < img.height:
        under = img.getpixel((x, y))
        c = hexc(col)
        t = a / 255
        img.putpixel((x, y), tuple(round(under[i] * (1 - t) + c[i] * t) for i in range(3)) + (max(under[3], a),))


# ---------------------------------------------------------------- the three looks

def look_a():
    m, top, base = render([(NAME, 'CASTELAR.TTF', 30)], 2)
    img, P = finish(m, top, base, ['#fff4d2', '#ffe2a2', '#f4c56c', '#e0a04a', '#b86c30'], '#1c0d08', '#fffaf0', '#8a4a22',
                    glow='#ff9a40', glow_a=0.28)
    # beneath: a fine rule that fades at both ends, and an ember star at its middle
    w, y = img.width, P + base + 5
    img = img.crop((0, 0, w, y + 6))
    for x in range(P, w - P):
        t = 1 - abs((x - w / 2) / (w / 2 - P)) ** 1.6
        px(img, x, y, '#f4c56c', round(255 * max(0, t)))
        px(img, x, y + 1, '#1c0d08', round(160 * max(0, t)))
    cx = w // 2
    for (dx, dy, c) in [(0, -3, '#ffe2a2'), (0, -2, '#fff4d2'), (-1, -1, '#ffd890'), (0, -1, '#ffffff'), (1, -1, '#ffd890'),
                        (-3, 0, '#f4c56c'), (-2, 0, '#ffe2a2'), (-1, 0, '#ffffff'), (0, 0, '#ffffff'), (1, 0, '#ffffff'), (2, 0, '#ffe2a2'), (3, 0, '#f4c56c'),
                        (-1, 1, '#ffd890'), (0, 1, '#ffffff'), (1, 1, '#ffd890'), (0, 2, '#fff4d2'), (0, 3, '#ffe2a2')]:
        px(img, cx + dx, y + dy, c)
    return img


def look_b():
    parts = [('F', 'FELIXTI.TTF', 38), ('ALL', 'FELIXTI.TTF', 27), ('E', 'FELIXTI.TTF', 38), ('MBER', 'FELIXTI.TTF', 27)]
    m, top, base = render(parts, 2)
    small_top = base - 27
    img, P = finish(m, small_top, base, ['#fffbe6', '#ffe48e', '#ffbe58', '#f8913c', '#e0602a', '#a8361c'], '#140806', '#ffffff', '#6e1c12',
                    glow='#ff7a2a', glow_a=0.42, rise=6)
    # the sword cut: a hot hairline through the word on a slight rise, running out past both ends
    w, h = img.width, img.height
    y0, y1 = P + base - 9, P + base - 15
    for x in range(-2, w + 2):
        y = round(y0 + (y1 - y0) * x / w)
        out = max(0, P - x, x - (w - P))
        a = 255 if out == 0 else max(0, 255 - out * 40)
        px(img, x, y, '#fff0c0', a)
        px(img, x, y + 1, '#ff8a3a', round(a * 0.7))
    return img


def look_c():
    def swash(d, x0, x1, base):
        # out from under the F's foot, a long sweep beneath the word, rising to a fine tip past the r
        pts = []
        ex, ey = x1 + 3 * S, base - 7 * S                      # where the sweep ends: past the r, half way up
        for i in range(400):
            t = i / 399
            x = x0 + 3 * S + (ex - x0 - 3 * S) * t
            y = base + 2.5 * S + 6 * S * math.sin(t * math.pi * 0.85) - (base + 2.5 * S - ey) * t ** 3
            pts.append((x, y, 2.4 - 1.7 * t))          # tapering to a fine tip
        for x, y, wpx in pts:
            rr = wpx * S / 2
            d.ellipse((x - rr, y - rr, x + rr, y + rr), fill=255)
    parts = [('F', 'palab.ttf', 40), ('allember', 'palab.ttf', 29)]
    m, top, base = render(parts, 1, swash)
    img, P = finish(m, base - 29, base, ['#fffaf0', '#f8ead0', '#ecd2a8', '#d4ae80', '#a87c56'], '#24140e', '#ffffff', '#6a4630',
                    glow='#ffb070', glow_a=0.32)
    return img


# ---------------------------------------------------------------- on the title picture

def title_picture():
    src = open(os.path.join(ROOT, 'js', 'portraits-data.js'), encoding='utf-8').read()
    b64 = re.search(r"'scene\.title': \[640, 360, 'data:image/(?:png|webp);base64,([^']+)'", src).group(1)
    return Image.open(io.BytesIO(base64.b64decode(b64))).convert('RGBA')


def on_title(logo, cx=292, top=8):
    pic = title_picture()
    pic.alpha_composite(logo, (cx - logo.width // 2, top))
    return pic


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    looks = [('A', 'CROWNED', 'engraved roman capitals, gold, a rule and an ember star', look_a()),
             ('B', 'EMBER-CUT', 'sharp roman capitals, tall F and E, fire, the sword cut, heat', look_b()),
             ('C', 'STORYBOOK', 'book letters, a large F, ivory, a swash sweeping beneath', look_c())]
    panels = []
    for key, name, words, logo in looks:
        logo.save(os.path.join(OUT, 'logo-%s.png' % key.lower()))
        print(key, name, logo.size)
        # line the letters up (not the glow around them): the first row with solid ink sits at y 12
        al = np.array(logo)[..., 3]
        ink = int(np.nonzero((al > 250).any(1))[0][0])
        big = on_title(logo, top=12 - ink).resize((1280, 720), Image.NEAREST)
        lab = Image.new('RGBA', (1280, 44), (12, 8, 7, 255))
        ImageDraw.Draw(lab).text((16, 10), '%s  ·  %s  ·  %s' % (key, name, words), font=ImageFont.truetype(FONTS + 'arialbd.ttf', 22), fill=(255, 226, 168, 255))
        panels.append(lab); panels.append(big)
    sheet = Image.new('RGBA', (1280, sum(p.height for p in panels)), (0, 0, 0, 255))
    y = 0
    for p in panels:
        sheet.paste(p, (0, y)); y += p.height
    sheet.convert('RGB').save(os.path.join(OUT, 'compare.png'))
    # close-ups: each logo alone at four times, on the sky's colour
    ups = [l.resize((l.width * 4, l.height * 4), Image.NEAREST) for _, _, _, l in looks]
    cw, ch = max(u.width for u in ups) + 40, sum(u.height for u in ups) + 40 * len(ups)
    close = Image.new('RGBA', (cw, ch), (92, 40, 56, 255))
    y = 20
    for u in ups:
        close.alpha_composite(u, ((cw - u.width) // 2, y)); y += u.height + 40
    close.convert('RGB').save(os.path.join(OUT, 'closeup.png'))
    print('docs/look/logo/compare.png, closeup.png')
    # the chosen look, for the game: [width, height, picture, the first row of solid ink]
    logo = [l for k, _, _, l in looks if k == CHOSEN][0]
    buf = io.BytesIO(); logo.save(buf, 'PNG')
    ink = int(np.nonzero((np.array(logo)[..., 3] > 250).any(1))[0][0])
    with open(os.path.join(ROOT, 'js', 'logo-data.js'), 'w', encoding='ascii') as f:
        f.write("// The game's name as a logo, look %s. Made by tools/mklogo.py; do not edit.\n" % CHOSEN)
        f.write("PORTRAIT_ART['logo.title'] = [%d, %d, 'data:image/png;base64,%s', %d];\n" % (logo.width, logo.height, base64.b64encode(buf.getvalue()).decode('ascii'), ink))
    print('js/logo-data.js: look', CHOSEN, logo.size)
