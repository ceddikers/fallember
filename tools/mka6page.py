"""The page area 6's enemies are picked from: every design picture, tap to pick.

    python tools/mka6page.py       writes docs/look/foes/area6/page/index.html and copies the pictures to page/img
"""
import json, pathlib
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
import mka6cards as m
D = m.D / 'page'; (D / 'img').mkdir(parents=True, exist_ok=True)
MINE = 'pendulum hourglass kneeler flock wake siren armor horizon hester gunnarA smuggler unseen archer longspear legion struck duneshand ninefaces swift three champion fortyswords duel tiger skylark ringdancer shadows duskwing thunderhead stranger'.split()
L = []
def webp(p, w): Image.open(p).convert('RGB').save(w, 'WEBP', lossless=True, quality=60, method=4)
pool, jobs = ThreadPoolExecutor(6), []
for e in m.L:
    p = m.D / f'{m.stem(e)}.png'
    if not p.exists(): print('no picture', p.name); continue
    w = D / 'img' / (p.stem + '.webp')
    if not w.exists() or w.stat().st_mtime < p.stat().st_mtime: jobs.append(pool.submit(webp, p, w))
    L.append(dict(n=e['n'], id=e['id'], act=e['act'], tier=e['tier'], name=e['name'], t=e['t'], pic=w.name, mine=e['id'] in MINE))
for j in jobs: j.result()
t = (m.root / 'tools/area6looks/page.html').read_text('utf-8'); assert t.count('/*LIST*/[]') == 1
(D / 'index.html').write_text(t.replace('/*LIST*/[]', '[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False) for x in L) + '\n]'), 'utf-8', newline='\n'); print(len(L), 'pictures')
