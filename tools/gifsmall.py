"""Makes a film small enough to send (about a quarter of the size). A pixel keeps its last color while it has only changed a little, so shimmer on water or grass costs nothing.

    python tools/gifsmall.py IN.gif OUT.gif [threshold 28] [width 640] [from seconds] [to seconds]

For films made by tools/mkgif.py with &real=1&every=0.0667 (15 pictures a second). Needs ffmpeg."""
import subprocess, sys, numpy as np
from PIL import Image
src, out, th, W = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 18, int(sys.argv[4]) if len(sys.argv) > 4 else 800
im = Image.open(src); n = im.n_frames; durs = []; prev = None; k = W / im.width; H = int(round(im.height * k / 2)) * 2
fps = 15; p = None; A, B = (float(sys.argv[5]), float(sys.argv[6])) if len(sys.argv) > 6 else (0, 1e9)          # (from and to, in seconds)
for i in range(n):
    if i / fps < A or i / fps > B: continue
    im.seek(i); durs.append(im.info.get('duration', 67)); f = im.convert('RGB')
    if W != im.width: f = f.resize((W, H), Image.BOX if k <= 0.5 else Image.LANCZOS)
    a = np.asarray(f).astype(np.int16)
    if prev is None: prev = a.copy()
    else:
        d = np.abs(a - prev).max(axis=2) >= th; prev[d] = a[d]
    if p is None:
        p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(fps), '-i', '-', '-filter_complex', 'split[a][b];[a]palettegen=max_colors=160:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle', out], stdin=subprocess.PIPE)
    p.stdin.write(prev.astype(np.uint8).tobytes())
p.stdin.close(); p.wait(); import os; print(out.split('/')[-1], len(durs), 'frames', round(sum(durs) / 1000, 1), 's', round(os.path.getsize(out) / 1e6, 1), 'MB')
