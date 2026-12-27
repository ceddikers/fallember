"""Packs a big boss's portrait: the picture of its head at stage size (a PNG with nothing behind it) at half the size, in few colours, as one line of JS.
   python tools/arena-face.py HEAD.png x0 y0 OUT.js KIND [--eye=x,y,r] [--same]     (--same: the head's small enough already, so it takes a 140 by 144 piece as it is. x0, y0: the top left of the 280 by 288 piece. --eye: where it glows, those colours stay exact)
   OUT.js gets the line that fills Portraits.cache[KIND] (js/main.js). The face's middle goes in ART[KIND].face, in the small picture's own pixels."""
import base64, io, sys
import numpy as np
from PIL import Image
src, x0, y0, out, kind = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], sys.argv[5]
same = '--same' in sys.argv
eye = next(([float(v) for v in a[6:].split(',')] for a in sys.argv if a.startswith('--eye=')), None)
cr = Image.open(src).convert('RGBA').crop((x0, y0, x0 + (140 if same else 280), y0 + (144 if same else 288))); cr = cr.resize((280, 288), Image.NEAREST) if same else cr; A = np.asarray(cr).astype(float); al = A[..., 3:] / 255
w = al.reshape(144, 2, 140, 2, 1).sum((1, 3)); rgb = np.where(w > 0, (A[..., :3] * al).reshape(144, 2, 140, 2, 3).sum((1, 3)) / np.maximum(w, 1e-6), 0); m = w[..., 0] >= 1.5
hot = np.zeros(m.shape, bool)
if eye:
    z = 1 if same else 2; ex, ey, er = (eye[0] - x0) / z, (eye[1] - y0) / z, eye[2] / z; Y, X = np.mgrid[0:144, 0:140]; near = np.hypot(X - ex, Y - ey) < er
    full = A[1::2, 1::2, :3]; sat = full.max(2) - full.min(2); hot = near & m & (sat > 90); rgb[hot] = full[hot]          # (the glow: one real pixel, not the middle of four)
hc = np.unique(rgb[hot].astype(int), axis=0)[:12] if hot.any() else np.zeros((0, 3), int); n = 63 - len(hc)
q = Image.fromarray(rgb.astype('uint8'), 'RGB').quantize(n, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE); pal = (q.getpalette()[:n * 3] + [0] * (n * 3))[:n * 3]; ix = np.asarray(q).copy()
for i, c in enumerate(hc): ix[hot & (np.abs(rgb - c).sum(2) < 1)] = n + i
ix[~m] = 63; p = Image.fromarray(ix.astype('uint8'), 'P'); p.putpalette(pal + [int(v) for c in hc for v in c] + [0] * (3 * (63 - n - len(hc))) + [0, 0, 0]); b = io.BytesIO(); p.save(b, 'PNG', optimize=True, transparency=63)
line = "arFace('%s', '%s');\n" % (kind, base64.b64encode(b.getvalue()).decode()); open(out, 'w', newline='\n').write("'use strict';\n// Its portrait, for the turn order and the Arena's screens. Made with tools/arena-face.py from its own drawing.\n" + line); print(len(line), 'letters', len(hc), 'kept colours')
Image.open(io.BytesIO(b.getvalue())).convert('RGBA').resize((420, 432), Image.NEAREST).save(src.replace('.png', '-look.png'))
