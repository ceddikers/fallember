"""Area 6's first looks as pictures, one file each.

    python tools/mka6looks.py OUTDIR horizon wake ...      [plain: the figure alone on a flat ground]

Writes tools/area6looks.html afresh every time (index.html's scripts, then tools/area6looks/*.js), opens it in headless Chrome and saves what each look drew.
"""
import base64, os, pathlib, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
import tidy          # (a temp folder of its own, gone when it ends)
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
root = pathlib.Path(os.path.dirname(os.path.abspath(__file__)), '..').resolve()
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
plain = 'plain' in sys.argv[2:]; ids = [a for a in sys.argv[2:] if a != 'plain']
have = sorted(p.stem for p in (root / 'tools/area6looks').glob('*.js') if p.stem != 'scene')
ids = ids or have

src = [s for s in re.findall(r'<script src="(js/[^"?]+)[^"]*"></script>', (root / 'index.html').read_text('utf-8'))]
page = ['<!DOCTYPE html>', '<html lang="en">', '<head>', '<meta charset="utf-8">', '<title>Area 6: first looks</title>',
        '<style>html, body { margin: 0; background: #05060e; } canvas { display: block; margin: 0 auto 18px; image-rendering: pixelated; } .err { color: #f88; font: 14px monospace; white-space: pre-wrap; }</style>', '</head>', '<body>',
        '<!-- Not part of the game. Written by tools/mka6looks.py: change that, not this. ?ids=horizon,wake  &plain=1  &z=3 -->']
page += [f'<script src="../{s}"></script>' for s in src] + ['<script src="area6looks/scene.js"></script>'] + [f'<script src="area6looks/{i}.js"></script>' for i in have] + ['</body>', '</html>', '']
html = '\n'.join(page); f = root / 'tools/area6looks.html'
if not f.exists() or f.read_text('utf-8') != html:
    f.write_text(html, 'utf-8', newline='\n')


def one(part):
    prof = tempfile.mkdtemp(prefix='a6l-')
    url = f"{f.as_uri()}?ids={','.join(part)}{'&plain=1' if plain else ''}"
    try:
        dom = subprocess.run([CHROME, '--headless=new', *tidy.FLAGS, '--mute-audio', '--allow-file-access-from-files', '--disk-cache-size=1', f'--user-data-dir={prof}', '--virtual-time-budget=9000', '--dump-dom', url], capture_output=True, timeout=110).stdout.decode('utf8', 'replace')
    finally:
        shutil.rmtree(prof, ignore_errors=True)
    for e in re.findall(r'class="err">(.*?)</pre>', dom, re.S):
        print('ERROR', e[:400])
    for i in part:
        m = re.search(rf'id="shot-{i}"[^>]*>data:image/png;base64,([^<]+)', dom)
        if m:
            (out / f'{i}.png').write_bytes(base64.b64decode(m.group(1))); print(i, 'ok')
        else:
            print(i, 'no picture')


parts = [ids[k::2] for k in range(2)] if len(ids) > 1 else [ids]
with ThreadPoolExecutor(2) as ex:
    list(ex.map(one, [p for p in parts if p]))
