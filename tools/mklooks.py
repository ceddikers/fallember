"""One sheet of several looks beside the hero: a row per pose, a column per look.

    python tools/mklooks.py OUT.png brazier hills "bzA:A  The Yoke,bzB:B  The Hearth" "idle:At rest,pour:Pour" [from hero y height]

Opens tools/<page>.html (a still of the stage) once per pose in headless Chrome, and closes it.
"""
import base64, io, os, pathlib, re, subprocess, sys, tempfile, shutil
from PIL import Image, ImageDraw, ImageFont
CHROME = os.environ.get("CHROME", r"C:\Program Files\Google\Chrome\Application\chrome.exe")          # (CHROME=... for another machine)
out, page, field, looks, poses = sys.argv[1:6]
looks = [x.split(':') for x in looks.split(',')]; poses = [x.split(':') for x in poses.split(',')]
xs = [345 + i * 110 for i in range(len(looks))]
root = pathlib.Path(os.path.dirname(os.path.abspath(__file__)), '..').resolve().as_uri()
rows = []
for p, label in poses:
    url = f"{root}/tools/{page}.html?kinds={','.join(k for k, _ in looks)}&xs={','.join(map(str, xs))}&pose={p}&field={field}&t=1.2"
    prof = tempfile.mkdtemp(prefix='mklooks-')
    dom = subprocess.run([CHROME, '--headless=new', '--disk-cache-size=1', f'--user-data-dir={prof}', '--virtual-time-budget=60000', '--dump-dom', url], capture_output=True, timeout=120).stdout.decode('utf8', 'replace')
    shutil.rmtree(prof, ignore_errors=True)
    err = re.search(r'id="err">(.*?)</pre>', dom, re.S); m = re.search(r'id="frames">data:image/png;base64,([^<]+)', dom)
    if err: print(p, 'ERROR', err.group(1))
    if not m: sys.exit(f'{p}: no picture')
    rows.append((label, Image.open(io.BytesIO(base64.b64decode(m.group(1)))).convert('RGB')))
x0, y0, x1, y1 = 190 * 2, 140 * 2, 630 * 2, 316 * 2
W, H = x1 - x0, y1 - y0
im = Image.new('RGB', (W, 36 + len(rows) * (H + 4)), (5, 4, 10)); d = ImageDraw.Draw(im)
def font(n):
    for name in ('segoeui.ttf', 'DejaVuSans.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'):
        try: return ImageFont.truetype(name, n)
        except OSError: pass
    return ImageFont.load_default()
f = font(19); g = font(15)
d.text((20, 6), 'the hero, for size', font=f, fill=(230, 220, 210))
for (k, n), x in zip(looks, xs): d.text((x * 2 - x0 - 60, 6), n, font=f, fill=(255, 240, 220))
for i, (label, r) in enumerate(rows):
    y = 36 + i * (H + 4); im.paste(r.crop((x0, y0, x1, y1)), (0, y)); d.text((10, y + 6), label, font=g, fill=(255, 225, 190))
im.save(out); print(out, im.size)
