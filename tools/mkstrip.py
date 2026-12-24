"""Writes a motion strip (tools/strip.html) as a PNG.

    python tools/mkstrip.py OUT.png "fight=showDusk&emove=rake&from=0.6&to=1.8&box=170,130,330,170" [z] [cols]

The fighters alone on a plain backdrop, one frame each 1/30 s, posed by the game's own view; a tick on
the floor every 10 pixels shows whether a planted foot stays put. Opens the page from disk in headless
Chrome, like tools/mkgif.py. Run one at a time.
"""
import atexit, base64, os, pathlib, re, shutil, subprocess, sys, tempfile, time
import tidy          # (a temp folder of its own, gone when it ends)

CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"


def main():
    out, q = sys.argv[1], sys.argv[2]
    z = sys.argv[3] if len(sys.argv) > 3 else "2"
    cols = sys.argv[4] if len(sys.argv) > 4 else "8"
    root = pathlib.Path(os.path.dirname(os.path.abspath(__file__)), "..").resolve().as_uri()
    url = f"{root}/tools/strip.html?{q}&z={z}&cols={cols}&v={int(time.time())}"
    prof = tempfile.mkdtemp(prefix="mkstrip-")
    atexit.register(shutil.rmtree, prof, ignore_errors=True)          # (2026-12-13: 80 GB of these had piled up in the temp folder)
    for tries in range(4):
        dom = subprocess.run([CHROME, "--headless=new", *tidy.FLAGS, "--disk-cache-size=1", f"--user-data-dir={prof}", "--allow-file-access-from-files",
                              "--virtual-time-budget=60000", "--dump-dom", url], capture_output=True, text=True, timeout=300).stdout
        m = re.search(r'<pre id="frames">(.*?)</pre>', dom or "", re.S)
        if m:
            open(out, "wb").write(base64.b64decode(m.group(1).split(",", 1)[1]))
            print(out)
            return
        err = re.findall(r'<pre id="err">(.*?)</pre>', dom or "", re.S)
        if err:
            sys.exit("the page failed: " + " | ".join(e[:300] for e in err[:4]))
        time.sleep(3)
    sys.exit("no strip in the page")


if __name__ == "__main__":
    main()
