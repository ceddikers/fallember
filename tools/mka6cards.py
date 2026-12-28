"""Area 6's design pictures with their number, name and power written under them, for looking at on a phone.

    python tools/mka6cards.py [act | id ...]      reads docs/look/foes/area6/NN-id.png and tools/area6looks/list.json, writes docs/look/foes/area6/cards/NN-id.png
"""
import json, pathlib, sys
from PIL import Image, ImageDraw, ImageFont
root = pathlib.Path(__file__).resolve().parent.parent; D = root / 'docs/look/foes/area6'; (D / 'cards').mkdir(parents=True, exist_ok=True)
L = json.loads((root / 'tools/area6looks/list.json').read_text('utf-8')); want = sys.argv[1:]
F = lambda f, z: ImageFont.truetype(r'C:\Windows\Fonts' + '\\' + f, z)
NUM, NAME, TIER, TXT = F('segoeuib.ttf', 64), F('segoeuib.ttf', 60), F('segoeui.ttf', 36), F('segoeui.ttf', 41); COL = {1: '#ffb070', 2: '#ffb4a8', 3: '#ffd860'}
stem = lambda e: f"{int(''.join(c for c in e['n'] if c.isdigit())):02d}{''.join(c for c in e['n'] if c.isalpha()).lower()}-{e['id']}"
if __name__ == '__main__':
    for e in L:
        if want and str(e['act']) not in want and e['id'] not in want: continue
        p = D / f'{stem(e)}.png'
        if not p.exists(): print('no picture', p.name); continue
        im = Image.open(p).convert('RGB'); m = ImageDraw.Draw(im); W = im.width; rows, cur = [], ''
        for w in e['t'].split():
            q = (cur + ' ' + w).strip()
            if m.textlength(q, font=TXT) > W - 88: rows.append(cur); cur = w
            else: cur = q
        rows.append(cur); H = 26 + 78 + 14 + 54 * len(rows) + 34; c = Image.new('RGB', (W, im.height + H), '#0a0d18'); c.paste(im, (0, 0)); d = ImageDraw.Draw(c); y = im.height + 22
        d.text((44, y - 3), e['n'], font=NUM, fill=COL[e['act']]); x = 44 + d.textlength(e['n'], font=NUM) + 26; d.text((x, y), e['name'], font=NAME, fill='#f6f1e6')
        d.text((W - 44 - d.textlength(e['tier'], font=TIER), y + 27), e['tier'], font=TIER, fill='#8d96b0')
        for i, r in enumerate(rows): d.text((44, y + 92 + 54 * i), r, font=TXT, fill='#ccd0dc')
        c.save(D / 'cards' / f'{stem(e)}.png', optimize=True); print(stem(e), c.size)
