"""Films the town's street and saves a GIF (30 frames a second).

    python tools/mkstreet.py OUT.gif "x=700&film=1:2.5,0:1.5,-1:2&crop=110,96,420,256"

x: where the hero starts. film: stretches of dir:seconds (1 runs right, -1 left, 0 stands). crop: the part
of the 640 x 360 screen to keep (x,y,w,h); the whole screen makes a very large file, since the street
scrolls. Keep a film under about 6 seconds.
It opens tools/runshot.html (served at http://localhost:8765) in headless Chrome, as tools/mkgif.py
does with film.html. Run one at a time. The test page never writes the save.
"""
import atexit, base64, io, os, re, shutil, subprocess, sys, tempfile, time
import tidy          # (a temp folder of its own, gone when it ends)
from PIL import Image

CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
out, q = sys.argv[1], sys.argv[2]
url = f"http://localhost:8765/tools/runshot.html?town=street&{q}&v={int(time.time())}"
prof = tempfile.mkdtemp(prefix="mkstreet-")
atexit.register(shutil.rmtree, prof, ignore_errors=True)          # (2026-12-13: 80 GB of these had piled up in the temp folder)
dom = subprocess.run([CHROME, "--headless=new", *tidy.FLAGS, "--disk-cache-size=1", f"--user-data-dir={prof}", "--virtual-time-budget=60000", "--dump-dom", url],
                     capture_output=True, text=True, timeout=300).stdout
m = re.search(r'<pre id="frames">(.*?)</pre>', dom, re.S)
if not m:
    sys.exit("no frames in the page (is the server running?)")
frames = [Image.open(io.BytesIO(base64.b64decode(u.split(",", 1)[1]))).convert("RGB") for u in m.group(1).split()]
ff = shutil.which("ffmpeg")
if ff:
    d = tempfile.mkdtemp(prefix="mkstreet-f-")
    for i, f in enumerate(frames):
        f.save(os.path.join(d, f"f{i:04d}.png"))
    r = subprocess.run([ff, "-y", "-loglevel", "error", "-framerate", "30", "-i", os.path.join(d, "f%04d.png"), "-filter_complex",
                        "[0:v]split[a][b];[a]palettegen=max_colors=256:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle",
                        "-loop", "0", out], capture_output=True, text=True)
    shutil.rmtree(d, ignore_errors=True)
    if r.returncode == 0:
        print(f"{out}: {len(frames)} frames, {os.path.getsize(out) / 1e6:.1f} MB"); sys.exit()
pal = [f.quantize(160, method=Image.Quantize.MEDIANCUT) for f in frames]
pal[0].save(out, save_all=True, append_images=pal[1:], loop=0, duration=[30 if i % 2 else 40 for i in range(len(pal))], disposal=1)
print(f"{out}: {len(frames)} frames")
