"""Pictures cut out of the Arena fighters' first looks (tools/arenalooks/), for the fights that use them. Not part of the game.

    python tools/arena-parts.py SCRIPT.js KIND js/foes/ar-NAME-art.js [--look=DIR] [--colors=48] [--only=a,b]

SCRIPT.js runs in the same page as the looks (index.html's scripts, area 6's picture kit, tools/arenalooks/place.js) and returns { name: { c: canvas, ox, oy } }: ox, oy is the point of the picture that gets put down.
Empty edges are cut off, the colors are counted down (--colors), and it's all written as one arxArt(KIND, { name: [ox, oy, 'png'] }) call. --look: every part by itself as a PNG too, three times as big.
"""
import base64, io, json, os, pathlib, re, shutil, subprocess, sys, tempfile
from PIL import Image
import tidy          # (a temp folder of its own, gone when it ends)
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
root = pathlib.Path(os.path.dirname(os.path.abspath(__file__)), '..').resolve()
A = [a for a in sys.argv[1:] if not a.startswith('--')]; O = dict(a[2:].split('=', 1) for a in sys.argv[1:] if a.startswith('--')); script, kind, dest = A[0], A[1], pathlib.Path(A[2]); colors = int(O.get('colors', 48))
src = [s for s in re.findall(r'<script src="(js/[^"?]+)[^"]*"></script>', (root / 'index.html').read_text('utf-8')) if s != 'js/foes/a6-kit.js']
body = pathlib.Path(script).read_text('utf-8')
page = ['<!DOCTYPE html><html><head><meta charset="utf-8"></head><body>'] + [f'<script src="{(root / s).as_uri()}"></script>' for s in src] + [f'<script src="{(root / "tools/area6looks/scene.js").as_uri()}"></script>', f'<script src="{(root / "tools/arenalooks/place.js").as_uri()}"></script>',
        '<script>window.addEventListener("load", () => setTimeout(() => { const pre = document.createElement("pre"); pre.id = "parts"; try { const L = (() => {' + body.replace('</script', '<\\/script') + '\n})(); pre.textContent = "OK" + JSON.stringify(Object.fromEntries(Object.entries(L).map(([k, p]) => [k, [p.ox || 0, p.oy || 0, p.c.toDataURL("image/png").split(",")[1], p.colors || 0]]))) + "END"; } catch (e) { pre.textContent = "FAIL " + e.stack; } document.body.innerHTML = ""; document.body.appendChild(pre); }, 60));</script></body></html>']
tmp = tempfile.mkdtemp(prefix='arp-'); f = pathlib.Path(tmp, 'page.html'); f.write_text('\n'.join(page), 'utf-8')
try:
    dom = subprocess.run([CHROME, '--headless=new', *tidy.FLAGS, '--mute-audio', '--allow-file-access-from-files', '--disk-cache-size=1', f'--user-data-dir={tmp}/p', '--virtual-time-budget=20000', '--dump-dom', f.as_uri()], capture_output=True, timeout=110).stdout.decode('utf8', 'replace')
finally:
    shutil.rmtree(tmp, ignore_errors=True)
m = re.search(r'<pre id="parts">(.*?)</pre>', dom, re.S)
if not m or not m.group(1).startswith('OK'): sys.exit('no parts: ' + (m.group(1)[:900] if m else dom[-400:]))
L = json.loads(m.group(1)[2:m.group(1).rindex('END')]); only = set(O['only'].split(',')) if 'only' in O else None; rows, total = [], 0
for name, (ox, oy, b, nc) in L.items():
    im = Image.open(io.BytesIO(base64.b64decode(b))).convert('RGBA'); box = im.getbbox()
    if not box: print(name, 'EMPTY'); continue
    im = im.crop(box); ox -= box[0]; oy -= box[1]; a = im.getchannel('A'); im2 = im.copy(); q = im2.quantize(nc or colors, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE); s = io.BytesIO(); q.save(s, 'PNG', optimize=True); s2 = io.BytesIO(); im.save(s2, 'PNG', optimize=True); best = min((s.getvalue(), s2.getvalue()), key=len); total += len(best)
    if 'look' in O:
        pathlib.Path(O['look']).mkdir(parents=True, exist_ok=True); bg = Image.new('RGBA', im.size, (52, 60, 84, 255)); bg.alpha_composite(Image.open(io.BytesIO(best)).convert('RGBA')); z = 3 if im.size[0] < 260 else 2; bg.resize((im.size[0] * z, im.size[1] * z), Image.NEAREST).convert('RGB').save(pathlib.Path(O['look'], f'{kind}-{name}.png'))
    rows.append(f"  {name}: [{round(ox)}, {round(oy)}, '{base64.b64encode(best).decode()}'],"); print(name, im.size, 'from', (round(ox), round(oy)), len(best), 'bytes')
if not only:
    dest.write_text("'use strict';\n// Pictures for this fight, cut out of its first look. Written by tools/arena-parts.py: change that and its script, not this. { name: [the point it's put down by, x and y, the picture] }\narxArt('" + kind + "', {\n" + '\n'.join(rows) + '\n});\n', 'utf-8', newline='\n'); print('wrote', dest, total, 'bytes of pictures')
