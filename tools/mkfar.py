"""The look sheets for plan 72's three secret bosses: python tools/mkfar.py [climber juggler tailor]
Big and plain on top (standing, then in the middle of a move), then all three beside Ash on a real stage. Output: docs/look/foes/area4/."""
import base64, io, os, pathlib, re, shutil, subprocess, sys, tempfile
import tidy          # (a temp folder of its own, gone when it ends)
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFont
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
HERE = pathlib.Path(os.path.dirname(os.path.abspath(__file__))); OUT = HERE.parent / 'docs/look/foes/area4'; OUT.mkdir(parents=True, exist_ok=True)
B = {
  'climber': ('The Climber', 'Area 4, act 1. Someone else doing runs, by your rules. Dark clothes, one spring green, and the pack.', 'cl', 'tornedge', [
    ('A   The Veteran', 'goggles, a fur collar, going grey at the front', 'Strap: the whole pack swung overhead'),
    ('B   The Kid', 'a poncho, bare knees, a pack twice their size', 'Leapfrog: the pack goes up, the kick goes in'),
    ('C   The Long Road', 'a plait, half a white cloak, a plain long sword', 'Light Feet: the pack is off and it cracks the floor')]),
  'juggler': ('The Juggler', 'Area 4, act 2. What is in the air is the next attack. Ink dark and cream, one hot coral.', 'ju', 'laststair', [
    ('A   The Showstopper', 'a tailcoat, a little hat, white gloves', 'One Wheel: through the party with everything still up'),
    ('B   The Tumbler', 'an acrobat, one very long tail of hair, bare feet', 'Knife Act: three knives at one fighter'),
    ('C   The Little Star', 'small, neat, a star for a collar with bells on it', 'Off the Top: on their hands, with their feet')]),
  'tailor': ('The Tailor', 'Area 4, act 3. The hardest in the game. The lining is the piece of sky they cut out. The only red is the thread.', 'ta', 'woundin', [
    ('A   The Fitter', 'silver hair, glasses on a chain, a tape round the neck', 'Cut to Fit: a blade on each side of you'),
    ('B   The Dressmaker', 'a skirt sewn from night, sea, sunset and storm', 'On the Bias: the shears apart, a cut left open in the air'),
    ('C   The Apprentice', 'a hood with the sky inside it, hair to the knees', 'Running Stitch: over, under, and the thread behind')]),
  'blossom': ('Lord Haru', 'Plan 74. Area 3, act 1. The gate with no wall. The one bright colour is the blossom.', 'bs', 'laststair', [
    ('A   The Lord', 'long loose black hair, a plum coat with a pink lining', 'Excuse Me: one step past you, cutting on the way'),
    ('B   The Bare Branch', 'hair tied with a white cord, one bare branch on the robe', 'The drawn cut, after "Bloom.": the branch flowers, the hair is down'),
    ('C   The Long Watch', 'a straw hat with petals on it, armour on one shoulder', 'Watch the Branch: he cuts it off and rides it down')]),
}
OUTS = {'blossom': HERE.parent / 'docs/look/foes/blossom'}
def shot(q):
    prof = tempfile.mkdtemp(prefix='mkfar-'); url = (HERE / 'roadboss.html').as_uri() + '?' + q
    dom = subprocess.run([CHROME, '--headless=new', *tidy.FLAGS, '--disk-cache-size=1', f'--user-data-dir={prof}', '--virtual-time-budget=60000', '--dump-dom', url], capture_output=True, timeout=120).stdout.decode('utf8', 'replace')
    shutil.rmtree(prof, ignore_errors=True); err = re.search(r'id="err">(.*?)</pre>', dom, re.S); m = re.search(r'id="frames">data:image/png;base64,([^<]+)', dom)
    if err or not m: sys.exit(f'{q}: {err.group(1) if err else "no picture"}')
    return Image.open(io.BytesIO(base64.b64decode(m.group(1)))).convert('RGB')
F = lambda n, s: ImageFont.truetype(n, s)
def sheet(n):
    title, sub, k, field, L = B[n]; K = [k + c for c in 'ABC']; W = 1860
    with ThreadPoolExecutor(3) as ex:
        idle, act, stage = ex.map(shot, [f"sheet=1&kinds={','.join(K)}&z=5&cw=124&ch={126 if n == 'juggler' else 112}&fx=0.5", f"sheet=1&kinds={','.join(x + 's' for x in K)}&z=3&cw=206&ch=158&fx={'0.55' if n == 'tailor' else '0.42' if n == 'climber' else '0.5'}", f"kinds={','.join(K)}&xs=335,430,530&field={field}&t=1.2"])
    st = stage.crop((190 * 2, 128 * 2, 620 * 2, 312 * 2)); st = st.resize((W, round(st.height * W / st.width)), Image.LANCZOS)
    y1 = 96; y2 = y1 + 64 + idle.height; y3 = y2 + 34 + act.height; H = y3 + 40 + st.height
    im = Image.new('RGB', (W, H), (8, 7, 14)); d = ImageDraw.Draw(im)
    d.text((18, 12), title, font=F('segoeuib.ttf', 38), fill=(255, 250, 240)); d.text((20, 60), sub, font=F('segoeui.ttf', 20), fill=(190, 186, 204))
    for i, (a, b, c) in enumerate(L): d.text((i * 620 + 18, y1 + 2), a, font=F('segoeuib.ttf', 26), fill=(255, 240, 220)); d.text((i * 620 + 18, y1 + 35), b, font=F('segoeui.ttf', 18), fill=(190, 186, 204)); d.text((i * 620 + 18, y2 + 5), c, font=F('segoeui.ttf', 18), fill=(255, 214, 180))
    im.paste(idle, (0, y1 + 64)); im.paste(act, (1, y2 + 34)); d.text((18, y3 + 8), 'Beside Ash, on the last climb' if n == 'blossom' else 'Beside Ash, on a stage (area 4 has none yet, so this one is from area 3)', font=F('segoeui.ttf', 18), fill=(190, 186, 204)); im.paste(st, (0, y3 + 40))
    o = OUTS.get(n, OUT); o.mkdir(parents=True, exist_ok=True); p = o / f'{n}-looks.png'; im.save(p, optimize=True); print(p, im.size)
for n in sys.argv[1:] or list(B): sheet(n)
