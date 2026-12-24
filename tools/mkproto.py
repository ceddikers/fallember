"""Films tools/menuproto.html (the menu prototype) and saves a GIF.

    python tools/mkproto.py OUT.gif "keys=0.8:ArrowDown,1.4:Enter&len=6&layout=0" [scale] [fps]

Opens the page from disk in headless Chrome with film=1, reads the frames back and writes one looping
GIF with ffmpeg (one palette for the whole film).
"""
import base64, os, pathlib, re, shutil, subprocess, sys, tempfile, time
import tidy          # (a temp folder of its own, gone when it ends)

CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"


def main():
    out, q = sys.argv[1], sys.argv[2]
    scale = int(sys.argv[3]) if len(sys.argv) > 3 else 2
    fps = int(sys.argv[4]) if len(sys.argv) > 4 else 20
    root = pathlib.Path(os.path.dirname(os.path.abspath(__file__)), "..").resolve().as_uri()
    page = "proto/index.html" if "start=" in q else "menuproto.html"
    url = f"{root}/tools/{page}?film=1&fps={fps}&{q}&v={int(time.time())}"
    prof = tempfile.mkdtemp(prefix="mkproto-")
    try:
        dom = subprocess.run([CHROME, "--headless=new", *tidy.FLAGS, "--disk-cache-size=1", f"--user-data-dir={prof}", "--allow-file-access-from-files",
                              "--virtual-time-budget=120000", "--dump-dom", url], capture_output=True, text=True, timeout=600).stdout
    finally:
        shutil.rmtree(prof, ignore_errors=True)
    m = re.search(r'<pre id="frames">(.*?)</pre>', dom, re.S)
    if not m:
        sys.exit("no frames")
    frames = [l for l in m.group(1).split("\n") if l.startswith("data:")]
    tmp = tempfile.mkdtemp(prefix="mkproto-f-")
    try:
        for i, d in enumerate(frames):
            with open(os.path.join(tmp, f"f{i:04d}.png"), "wb") as f:
                f.write(base64.b64decode(d.split(",", 1)[1]))
        vf = f"scale=iw*{scale}:ih*{scale}:flags=neighbor,split[a][b];[a]palettegen=max_colors=256:stats_mode=full[p];[b][p]paletteuse=dither=none"
        if out.endswith(".png"):
            shutil.copy(os.path.join(tmp, f"f{len(frames) - 1:04d}.png"), out)
        else:
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(fps), "-i", os.path.join(tmp, "f%04d.png"), "-vf", vf, "-loop", "0", out], check=True)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    print(out, len(frames), "frames")


if __name__ == "__main__":
    main()
