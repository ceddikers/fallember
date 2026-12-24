"""Films a whole scene (tools/campscene.html) and saves it as one MP4, and a small GIF beside it.

    python tools/mkscene.py OUT [from] [to] [fps] [page]
    python tools/mkscene.py docs/look/campscene/first-campfire            (the whole scene, 30 frames a second)
    python tools/mkscene.py OUT 44 62                                     (only that stretch of it)
    python tools/mkscene.py docs/look/campscene/first-night 0 67.4 30 "campscene&scene=night"   (the first night with the mage)

A scene is too long to film in one go the way tools/mkgif.py films a move, so this films it four seconds
at a time (headless Chrome, the page opened from disk with dump=1, like mkgif.py), keeps the frames on disk
and has ffmpeg join them: OUT.mp4 at full size, OUT.gif at 480 wide and 12 frames a second. Needs ffmpeg on
the PATH. Run one at a time.
"""
import base64, os, pathlib, re, shutil, subprocess, sys, tempfile, time
import tidy          # (a temp folder of its own, gone when it ends)

CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
PIECE = 4.0


def frames_of(page, a, b, fps, tries=4):
    root = pathlib.Path(os.path.dirname(os.path.abspath(__file__)), "..").resolve().as_uri()
    page, _, extra = page.partition("&")          # (a page can carry its own settings: campscene&scene=night)
    url = f"{root}/tools/{page}.html?dump=1&jpg=1&{extra + '&' if extra else ''}from={a:.4f}&to={b - 0.5 / fps:.4f}&every={1 / fps:.6f}&v={int(time.time())}"
    for n in range(tries):
        prof = tempfile.mkdtemp(prefix="mkscene-")
        dom = subprocess.run([CHROME, "--headless=new", *tidy.FLAGS, "--disk-cache-size=1", f"--user-data-dir={prof}", "--virtual-time-budget=90000", "--dump-dom", url],
                             capture_output=True, text=True, timeout=600).stdout
        shutil.rmtree(prof, ignore_errors=True)
        m = re.search(r'<pre id="frames">(.*?)</pre>', dom or "", re.S)
        if m:
            return [base64.b64decode(u.split(",", 1)[1]) for u in m.group(1).split()]
        err = re.findall(r'<pre id="err">(.*?)</pre>', dom or "", re.S)
        if err:
            sys.exit("the page failed: " + " | ".join(e[:300] for e in err[:4]))
        time.sleep(3)
    sys.exit(f"no frames from {a} to {b}")


def main():
    out = sys.argv[1]
    a = float(sys.argv[2]) if len(sys.argv) > 2 else 0.0
    b = float(sys.argv[3]) if len(sys.argv) > 3 else None
    fps = int(sys.argv[4]) if len(sys.argv) > 4 else 30
    page = sys.argv[5] if len(sys.argv) > 5 else "campscene"
    ff = shutil.which("ffmpeg")
    if not ff:
        sys.exit("ffmpeg is not on the PATH")
    if b is None:
        b = 77.0          # (the first campfire's length: CampScene.len, shown on the page with &raw=1)
    d = tempfile.mkdtemp(prefix="mkscene-f-")
    n, t = 0, a
    while t < b - 1e-6:
        e = min(b, t + PIECE)
        for f in frames_of(page, t, e, fps):
            open(os.path.join(d, f"f{n:05d}.jpg"), "wb").write(f)
            n += 1
        print(f"{t:6.1f} to {e:6.1f} s: {n} frames", flush=True)
        t = e
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    subprocess.run([ff, "-y", "-loglevel", "error", "-framerate", str(fps), "-i", os.path.join(d, "f%05d.jpg"), "-c:v", "libx264", "-pix_fmt", "yuv420p",
                    "-crf", "17", "-movflags", "+faststart", out + ".mp4"], check=True)
    subprocess.run([ff, "-y", "-loglevel", "error", "-i", out + ".mp4", "-vf",
                    "fps=12,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle",
                    out + ".gif"], check=True)
    shutil.rmtree(d, ignore_errors=True)
    print(f"{out}.mp4 {os.path.getsize(out + '.mp4') // 1024} KB, {out}.gif {os.path.getsize(out + '.gif') // 1024} KB, {n} frames")


if __name__ == "__main__":
    main()
