"""Writes one of the Moon Reaper's design sheets (tools/roadboss.html?design=...) as a PNG, in headless Chrome.

    python tools/mkdesign.py OUT.png look      (look, size, poses, wheat, idle; film, reach; or a whole query
    such as "kinds=reaper&xs=330&field=hillsnight")
"""
import base64, pathlib, re, shutil, subprocess, sys, tempfile
import tidy          # (a temp folder of its own, gone when it ends)

CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
root = pathlib.Path(__file__).resolve().parent.parent.as_uri()
prof = tempfile.mkdtemp(prefix="mkdesign-")
try:
    dom = subprocess.run([CHROME, "--headless=new", *tidy.FLAGS, "--disk-cache-size=1", f"--user-data-dir={prof}", "--allow-file-access-from-files",
                          "--virtual-time-budget=60000", "--dump-dom", f"{root}/tools/roadboss.html?{sys.argv[2] if '=' in sys.argv[2] else 'design=' + sys.argv[2]}"],
                         capture_output=True, text=True, encoding="utf-8", timeout=300).stdout or ""
finally:
    shutil.rmtree(prof, ignore_errors=True)
for e in re.findall(r'<pre id="(?:err|reach)">(.*?)</pre>', dom, re.S):
    print(e.replace("&lt;", "<"))
m = re.search(r'<pre id="frames">(.*?)</pre>', dom, re.S)
if not m:
    sys.exit("no picture in the page")
open(sys.argv[1], "wb").write(base64.b64decode(m.group(1).split(",", 1)[1]))
