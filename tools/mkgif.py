"""Films the real stage at 30 frames a second and saves a GIF.

    python tools/mkgif.py OUT.gif "fight=golem&move=heroChain&from=0.3&to=2.4&crop=380,300,620,330" [scale]
    python tools/mkgif.py OUT.png "...&every=0.1" [scale] [cols]   (a contact sheet of the frames instead, for checking)

A GIF is filmed in real time (&real=1 is added), so slow motion plays slowed; a sheet is in fight time unless &real=1 is given.

It opens tools/film.html (from disk; HYU_ORIGIN=http://... opens it from a server) in headless Chrome
with dump=1, reads the frames back from the page and writes them as one looping GIF. Frames alternate
30 and 40 ms, which is 30 a second on average (a GIF counts in hundredths).

With ffmpeg on the PATH the GIF is written by it: one palette for the whole film, and only the part of
each frame that changed, which makes a film of the whole screen several times smaller. Without it,
Pillow writes every frame whole. Each has its own browser profile, so two to four can run at once (2026-12-23; more is slower on this machine).
The server can drop script files under load ("no frames"): just run it again. HYU_ORIGIN (an environment
variable, default http://localhost:8765) films from another server.
"""
import atexit, base64, io, os, re, shutil, subprocess, sys, tempfile, time
import tidy          # (a temp folder of its own, gone when it ends)
from PIL import Image

CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"


def origin():
    """Where film.html is opened from. By default straight from disk (file://), like the game itself:
    over the dev server (python's http.server) headless Chrome now and then lost one of its ~30
    scripts, or hung on one, and the film came back empty. HYU_ORIGIN=http://... uses a server."""
    if os.environ.get("HYU_ORIGIN"):
        return os.environ["HYU_ORIGIN"]
    import pathlib
    return pathlib.Path(os.path.dirname(os.path.abspath(__file__)), "..").resolve().as_uri()


def receiver():
    """(2026-12-22) A small server on this computer only, for the page to hand its pictures to one by one (&post=). Read out of
    the page's text instead, a film of the whole screen took over five minutes and was given up on."""
    from http.server import BaseHTTPRequestHandler, HTTPServer
    import threading
    got = {}

    class H(BaseHTTPRequestHandler):
        def do_POST(self):
            body = self.rfile.read(int(self.headers.get("Content-Length") or 0))
            k = self.path.strip("/")
            if k.isdigit():
                got[int(k)] = body.decode("ascii", "replace")
            self.send_response(204)
            self.end_headers()

        def log_message(self, *a):
            pass

    srv = HTTPServer(("127.0.0.1", 0), H)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, got


def main():
    out, q = sys.argv[1], sys.argv[2]
    scale = float(sys.argv[3]) if len(sys.argv) > 3 else 1
    sheet = out.lower().endswith(".png")
    # (v0.24.1) page=camp films tools/camp.html (the campfire at a rest) instead of a fight
    pm = re.search(r"(?:^|&)page=(\w+)", q)
    # (2026-12-18) a GIF is filmed in real time unless told otherwise (&real=0): a counter's slow motion was squeezed into a
    # few frames and flickered ("whys the screen freak out on counters in the gif"). A sheet stays in fight time.
    if not sheet and not pm and "real=" not in q:
        q += "&real=1"
    url = f"{origin()}/tools/{pm.group(1) if pm else 'film'}.html?{q}{'' if 'every=' in q else '&every=0.033333'}{'' if 'hud=' in q else '&hud=0'}&dump=1&scale={scale}&cols=1&v={int(time.time())}"
    srv, got = receiver()
    url += f"&post=http://127.0.0.1:{srv.server_port}"
    prof = tempfile.mkdtemp(prefix="mkgif-")          # its own profile, so several can run at once
    atexit.register(shutil.rmtree, prof, ignore_errors=True)          # (2026-12-13: 80 GB of these had piled up in the temp folder)
    dom = subprocess.run([CHROME, "--headless=new", *tidy.FLAGS, "--disk-cache-size=1", f"--user-data-dir={prof}", "--virtual-time-budget=60000", "--dump-dom", url],
                         capture_output=True, text=True, timeout=int(os.environ.get("MKGIF_TIMEOUT", "300"))).stdout
    srv.shutdown()
    m = re.search(r'<pre id="frames">(.*?)</pre>', dom, re.S)
    urls = [got[k] for k in sorted(got)] + (m.group(1).split() if m else [])          # (whatever wasn't handed over is still in the page)
    if got and sorted(got) != list(range(len(got))):
        sys.exit("some pictures were lost on the way")
    if not m or not urls:
        if os.environ.get("MKGIF_DEBUG"):
            open(os.environ["MKGIF_DEBUG"], "w", encoding="utf-8").write(dom or "(empty)")
        err = re.findall(r'<pre id="err">(.*?)</pre>', dom or "", re.S)
        sys.exit("no frames in the page" + (": " + err[0][:300] if err else ""))
    frames = [Image.open(io.BytesIO(base64.b64decode(u.split(",", 1)[1]))).convert("RGB") for u in urls]
    if sheet:
        cols = int(sys.argv[4]) if len(sys.argv) > 4 else 6
        w, h = frames[0].size
        S = Image.new("RGB", (w * min(cols, len(frames)), h * ((len(frames) + cols - 1) // cols)))
        for i, f in enumerate(frames):
            S.paste(f, ((i % cols) * w, (i // cols) * h))
        S.save(out)
        print(f"{out}: {len(frames)} frames in a sheet")
        return
    # (plan 33) played at the speed it was filmed: one frame for each &every= step (it was always 30 a second, so a film
    # taken at wider steps played sped up)
    em = re.search(r"(?:^|&)every=([\d.]+)", q)
    step = float(em.group(1)) if em else 1 / 30
    ff = shutil.which("ffmpeg")
    if ff:
        d = tempfile.mkdtemp(prefix="mkgif-f-")
        for i, f in enumerate(frames):
            f.save(os.path.join(d, f"f{i:04d}.png"))
        r = subprocess.run([ff, "-y", "-loglevel", "error", "-framerate", f"{1 / step:.4f}", "-i", os.path.join(d, "f%04d.png"), "-filter_complex",
                            "[0:v]split[a][b];[a]palettegen=max_colors=256:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle",
                            "-loop", "0", out], capture_output=True, text=True)
        shutil.rmtree(d, ignore_errors=True)
        if r.returncode == 0:
            print(f"{out}: {len(frames)} frames, {frames[0].size[0]}x{frames[0].size[1]}, {os.path.getsize(out) / 1e6:.1f} MB")
            return
        print("ffmpeg failed, writing with Pillow:", r.stderr.strip()[:200])
    pal = [f.quantize(128, method=Image.Quantize.MEDIANCUT) for f in frames]
    pal[0].save(out, save_all=True, append_images=pal[1:], loop=0, duration=[round(step * 1000 * (i + 1)) - round(step * 1000 * i) for i in range(len(pal))], disposal=1)
    print(f"{out}: {len(frames)} frames, {frames[0].size[0]}x{frames[0].size[1]}")


if __name__ == "__main__":
    main()
