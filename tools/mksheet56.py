"""Plan 56, step 0: one boss's three looks on its own field, a row per look, the rest pose and the action pose beside the hero.

    python tools/mksheet56.py OUT.png FIELD "dlA|A  The Road Sharp|caption;dlB|B  The House|caption;..." [xs=350,480]

Opens tools/secret56.html once per look in headless Chrome (kinds=dlA,dlAs) and stacks the stills, labelled, like
docs/look/foes/road-bosses/six-shot-looks.png.
"""
import base64, io, os, pathlib, re, subprocess, sys, tempfile, shutil
import tidy          # (a temp folder of its own, gone when it ends)
from PIL import Image, ImageDraw, ImageFont
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
out, field, looks = sys.argv[1:4]
xs = sys.argv[4] if len(sys.argv) > 4 else '350,480'
top = int(sys.argv[5]) if len(sys.argv) > 5 else 196          # (the stage y the crop starts at: lower it for a tall body)
looks = [x.split('|') for x in looks.split(';')]
root = pathlib.Path(os.path.dirname(os.path.abspath(__file__)), '..').resolve().as_uri()
rows = []
for k, name, cap in looks:
    url = f"{root}/tools/secret56.html?kinds={k},{k}s&xs={xs}&field={field}&t=1.2&fresh={os.getpid()}"
    prof = tempfile.mkdtemp(prefix='mksheet56-')
    dom = subprocess.run([CHROME, '--headless=new', *tidy.FLAGS, '--allow-file-access-from-files', '--disk-cache-size=1', f'--user-data-dir={prof}',
                          '--virtual-time-budget=60000', '--dump-dom', url], capture_output=True, timeout=180).stdout.decode('utf8', 'replace')
    shutil.rmtree(prof, ignore_errors=True)
    err = re.search(r'id="err">(.*?)</pre>', dom, re.S); m = re.search(r'id="frames">data:image/png;base64,([^<]+)', dom)
    if err: print(k, 'ERROR', err.group(1))
    if not m: sys.exit(f'{k}: no picture')
    rows.append((name, cap, Image.open(io.BytesIO(base64.b64decode(m.group(1)))).convert('RGB')))
x0, y0, x1, y1 = 190 * 2, top * 2, 600 * 2, 312 * 2
W, H = (x1 - x0) * 2, (y1 - y0) * 2
f = ImageFont.truetype('segoeuib.ttf', 24); g = ImageFont.truetype('segoeui.ttf', 19)
im = Image.new('RGB', (W, len(rows) * (H + 44)), (8, 8, 16)); d = ImageDraw.Draw(im)
for i, (name, cap, r) in enumerate(rows):
    y = i * (H + 44)
    d.text((14, y + 6), name, font=f, fill=(255, 255, 255)); w = d.textlength(name, font=f)
    d.text((14 + w + 18, y + 10), cap, font=g, fill=(200, 200, 210))
    im.paste(r.crop((x0, y0, x1, y1)).resize((W, H), Image.NEAREST), (0, y + 44))
im.save(out); print(out, im.size)
