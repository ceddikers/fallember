"""A picture from tools/hands.html: the giant's hands, three looks.

    python tools/mkhands.py OUT.png "look=A&pose=rest"      (or "sheet=1" for all three)
"""
import base64, pathlib, re, shutil, subprocess, sys, tempfile
import tidy          # (a temp folder of its own, gone when it ends)

CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
root = pathlib.Path(__file__).resolve().parent.parent.as_uri()


def shot(out, q):
    prof = tempfile.mkdtemp(prefix="mkhands-")
    try:
        dom = subprocess.run([CHROME, "--headless=new", *tidy.FLAGS, "--disk-cache-size=1", f"--user-data-dir={prof}", "--allow-file-access-from-files",
                              "--virtual-time-budget=60000", "--dump-dom", f"{root}/tools/hands.html?{q}"],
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


shot(sys.argv[1], sys.argv[2])
