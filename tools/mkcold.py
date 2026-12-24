"""The Stranger's seven cold swords (plan 54 section 3) as one sheet:  python tools/mkcold.py OUT.png
Opens tools/coldswords.html?cold=1 in headless Chrome (tools/coldswords.js draws it) and saves the picture."""
import base64, os, pathlib, re, shutil, subprocess, sys, tempfile, time
import tidy          # (a temp folder of its own, gone when it ends)
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
root = pathlib.Path(os.path.dirname(os.path.abspath(__file__)), '..').resolve().as_uri()
prof = tempfile.mkdtemp(prefix='mkcold-')
try:
    dom = subprocess.run([CHROME, '--headless=new', *tidy.FLAGS, '--allow-file-access-from-files', '--disk-cache-size=1', f'--user-data-dir={prof}', '--virtual-time-budget=90000', '--dump-dom',
                          f"{root}/tools/coldswords.html?cold=1&v={int(time.time())}"], capture_output=True, timeout=300).stdout.decode('utf8', 'replace')
finally:
    shutil.rmtree(prof, ignore_errors=True)
err = re.search(r'id="err">(.*?)</pre>', dom, re.S)
if err: print('ERROR', err.group(1))
m = re.search(r'id="frames">data:image/png;base64,([^<]+)', dom)
if not m: sys.exit('no picture')
open(sys.argv[1], 'wb').write(base64.b64decode(m.group(1))); print(sys.argv[1])
