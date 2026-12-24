"""Do enemy projectiles reach the fighter they are aimed at? Runs tools/aimcheck.html headless and prints the misses.

    python tools/aimcheck.py [kinds=dancer,kite] [tol=6]

Run one at a time (it uses its own Chrome profile and removes it after).
"""
import json, os, pathlib, re, shutil, subprocess, sys, tempfile, time
import tidy          # (a temp folder of its own, gone when it ends)

CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
root = pathlib.Path(os.path.dirname(os.path.abspath(__file__)), "..").resolve().as_uri()
q = "&".join(a for a in sys.argv[1:])
url = f"{root}/tools/aimcheck.html?{q}&v={int(time.time())}"
prof = tempfile.mkdtemp(prefix="aimcheck-")
try:
    dom = subprocess.run([CHROME, "--headless=new", *tidy.FLAGS, f"--user-data-dir={prof}", "--allow-file-access-from-files",
                          "--virtual-time-budget=600000", "--dump-dom", url], capture_output=True, text=True, timeout=1200).stdout
finally:
    shutil.rmtree(prof, ignore_errors=True)
M = re.findall(r'<pre id="out">({.*?)</pre>', dom or "", re.S); m = M[-1] if M else None
if not m:
    err = re.findall(r'<pre id="err">(.*?)</pre>', dom or "", re.S)
    sys.exit("no result " + " ".join(err)[:2000])
o = json.loads(m.replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">"))
print(f"shots judged {o.get('checked2',0)}, untimed kinds {len(o['untimed'])}; moves {o['moves']}, played {o['checked']}, misses {len(o['misses'])}, off-time {len(o['late'])}")
for r in o["misses"]:
    print(f"MISS  {r['kind']:12} {r['move']:14} {r['fx']:14} ends {r['end']} target {r['target']} at {r['at']}  off {r['off']} px  late {r['late']}")
for r in o["late"]:
    print(f"TIME  {r['kind']:12} {r['move']:14} {r['fx']:14} arrives {r['late']:+} s from the hit")
S = re.findall(r'<pre id="shots">data:image/png;base64,([^<]*)</pre>', dom or "")
if S:
    import base64
    open("aimcheck-shots.png", "wb").write(base64.b64decode(S[-1])); print("shots: aimcheck-shots.png")
for g in o.get("goes", []):
    print(f"GOES  {g['kind']:14} {g['move']:14} {'ranged' if g['ranged'] else 'melee '} at {g['L']:.2f} body goes for {g['going']:8} hit lands on {g['hits']:8}" + (f"  ({g['n']} hit at once)" if g['n'] > 1 else ""))
for w in o.get("walk", []):
    print(f"WALK  {w['kind']:12} {w['move']:14} strikes {w['tgt']:8} {w['gap']} px away, standing at {w['near']} ({w['gapNear']} px)  t {w['L']:.2f}")
for k in sorted(o["untimed"]):
    print("UNTIMED", k)
for e in o["errors"]:
    print("ERR ", e)
