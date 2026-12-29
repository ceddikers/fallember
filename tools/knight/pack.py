# Packs what bake.js all wrote into js/knight-data.js: every layer cut to its box, as a lossless WebP.
#   python tools/knight/pack.py RAWDIR [OUT.js]
#   python tools/knight/pack.py RAWDIR OUT.js shot,shot       only those are packed again; the rest stay as they are in OUT.js
import sys, os, json, glob, base64, io
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
raw = sys.argv[1]; dst = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(__file__), '..', '..', 'js', 'knight-data.js')
order = ['hand', 'climb', 'arm', 'mantle', 'wings', 'heart', 'grasp', 'tall', 'hero', 'look', 'swing', 'over', 'sit']
only = sys.argv[3].split(',') if len(sys.argv) > 3 else None
have = {}
if only:
    t = open(dst, encoding='utf8').read(); have = json.loads(t[t.index('const KNIGHT_ART = ') + 19:t.rindex(';')])
def one(a):
    W, H, L = a; im = Image.frombytes('RGBA', (W, H), open(os.path.join(raw, L['f']), 'rb').read()); box = im.getchannel('A').getbbox(); c = im.crop(box); b = io.BytesIO(); c.save(b, 'WEBP', lossless=True, quality=100, method=6, exact=True)
    back = Image.open(io.BytesIO(b.getvalue())).convert('RGBA'); assert back.tobytes() == c.tobytes(), L['f']
    return [L['i'], L['p'], L['still'], box[0], box[1], base64.b64encode(b.getvalue()).decode()]
out = {}; tot = 0
with ThreadPoolExecutor(6) as ex:
    for s in order:
        if only and s not in only:
            if s in have: out[s] = have[s]
            continue
        f = os.path.join(raw, s + '.json')
        if not os.path.exists(f): print('missing', s); continue
        m = json.load(open(f)); L = list(ex.map(one, [(m['W'], m['H'], l) for l in m['layers']])); k = sum(len(l[5]) for l in L); tot += k; print(s, m['n'], 'drawings', len(L), 'layers', k // 1024, 'KB'); out[s] = {'W': m['W'], 'H': m['H'], 'n': m['n'], 'at': m['at'], 'L': L}
with open(dst, 'w', encoding='utf8', newline='\n') as f:
    f.write('// The knight of the team move, carved by tools/knight (bake.js all, then pack.py). Do not edit by hand.\n// shot: { W, H, n: drawings, at: where things are in each [x, y], L: layers [drawing, part, 1 if it is the same all through, x, y, lossless WebP] }\nconst KNIGHT_ART = ' + json.dumps(out, separators=(',', ':')) + ';\n')
print(tot // 1024, 'KB in all')
