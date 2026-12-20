"""Plan 53 section 0, step 0: the Old War stills (tools/master-war.html ?f=1..5), shot in headless Chrome.

    python tools/mkwar53.py OUTDIR [frames=1,2,3,4,5]
"""
import base64, os, pathlib, re, subprocess, sys, tempfile, shutil
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
out = sys.argv[1]; frames = (sys.argv[2] if len(sys.argv) > 2 else '1,2,3,4,5').split(',')
root = pathlib.Path(os.path.dirname(os.path.abspath(__file__)), '..').resolve().as_uri()
os.makedirs(out, exist_ok=True)
for f in frames:
    prof = tempfile.mkdtemp(prefix='mkwar53-')
    dom = subprocess.run([CHROME, '--headless=new', '--allow-file-access-from-files', '--disk-cache-size=1', f'--user-data-dir={prof}',
                          '--virtual-time-budget=60000', '--dump-dom', f"{root}/tools/master-war.html?f={f}&fresh={os.getpid()}"], capture_output=True, timeout=180).stdout.decode('utf8', 'replace')
    shutil.rmtree(prof, ignore_errors=True)
    err = re.search(r'id="err">(.*?)</pre>', dom, re.S); m = re.search(r'id="frames">data:image/png;base64,([^<]+)', dom)
    if err: print(f, 'ERROR', err.group(1))
    if not m: print(f, 'no picture'); continue
    p = os.path.join(out, f'war-{f}.png'); open(p, 'wb').write(base64.b64decode(m.group(1))); print(p)
