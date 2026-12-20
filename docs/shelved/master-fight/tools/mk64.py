"""Plan 64 step 1: the three-stance stills (tools/master64.html ?f=1..6), shot in headless Chrome.

    python tools/mk64.py OUTDIR [frames=1,2,3,4,5,6] [page=master64]   (plan 65's storyboards: page master65, frames A,B,C)
"""
import base64, os, pathlib, re, subprocess, sys, tempfile, shutil
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
out = sys.argv[1]; page = sys.argv[3] if len(sys.argv) > 3 else 'master64'; frames = (sys.argv[2] if len(sys.argv) > 2 else '1,2,3,4,5,6').split(',')
root = pathlib.Path(os.path.dirname(os.path.abspath(__file__)), '..').resolve().as_uri()
os.makedirs(out, exist_ok=True)
for f in frames:
    prof = tempfile.mkdtemp(prefix='mk64-')
    dom = subprocess.run([CHROME, '--headless=new', '--allow-file-access-from-files', '--disk-cache-size=1', f'--user-data-dir={prof}',
                          '--virtual-time-budget=60000', '--dump-dom', f"{root}/tools/{page}.html?f={f}&fresh={os.getpid()}"], capture_output=True, timeout=180).stdout.decode('utf8', 'replace')
    shutil.rmtree(prof, ignore_errors=True)
    err = re.search(r'id="err">(.*?)</pre>', dom, re.S); m = re.search(r'id="frames">data:image/png;base64,([^<]+)', dom)
    if err: print(f, 'ERROR', err.group(1))
    if not m: print(f, 'no picture'); continue
    p = os.path.join(out, f"{page.replace('master', 'm')}-{f}.png"); open(p, 'wb').write(base64.b64decode(m.group(1))); print(p)
