"""Writes the look sheets of area 3's enemies (tools/stair.html) as PNGs, one headless Chrome at a time.

    python tools/mkstair.py OUT_DIR [gm lt ...]        python tools/mkstair.py OUT.png "sheet=1&kinds=gmA,gmAs&z=4&cw=170&ch=110"
"""
import base64, pathlib, re, shutil, subprocess, sys, tempfile
import tidy          # (a temp folder of its own, gone when it ends)

CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
FIELD = "bridge" if set(sys.argv[2:]) & set("cp gm cw bc lt sw rm gl".split()) else "tornsky"
root = pathlib.Path(__file__).resolve().parent.parent.as_uri()


def shot(out, q):
    prof = tempfile.mkdtemp(prefix="mkstair-")
    try:
        dom = subprocess.run([CHROME, "--headless=new", *tidy.FLAGS, "--disk-cache-size=1", f"--user-data-dir={prof}", "--allow-file-access-from-files",
                              "--virtual-time-budget=60000", "--dump-dom", f"{root}/tools/stair.html?{q}"],
                             capture_output=True, text=True, encoding="utf-8", timeout=300).stdout or ""
    finally:
        shutil.rmtree(prof, ignore_errors=True)
    for e in re.findall(r'<pre id="err">(.*?)</pre>', dom, re.S):
        print(e)
    m = re.search(r'<pre id="frames">(.*?)</pre>', dom, re.S)
    if not m:
        sys.exit("no picture in the page for " + q)
    pathlib.Path(out).write_bytes(base64.b64decode(m.group(1).split(",", 1)[1]))
    print(out)


if "=" in (sys.argv[2] if len(sys.argv) > 2 else ""):
    shot(sys.argv[1], sys.argv[2])
else:
    for k in sys.argv[2:]:
        shot(f"{sys.argv[1]}/{k}.png", f"looks={k}&field={FIELD}")
