"""Checks where each enemy is when its blows land: does the hit make sense on screen?

    python tools/mkcontact.py [kind,kind,...]  [--out FILE.json]

(v0.86.1, the user: "some of them, like their hit makes just no sense".) For every enemy kind (or the ones named)
and every move in its kit, it films the move once in headless Chrome through tools/film.html (&foes=KIND
&emove=MOVE &wait=all &jumps=1), 30 frames a second, and for each blow that lands reads:
  gap    how far the foe's body is from where the move says it strikes from (View.strikeAt), at the landing;
  near   how long before (-) or after (+) the landing the foe's body was nearest its target, when that was 6 px
         or more nearer than where it is at the landing;
  away   whether it was already moving back off the target at the landing.
A melee blow is flagged when the foe isn't where it strikes from (gap over 14 px), or it is closest to the
target more than 0.1 s from the landing, or it is moving away fast when it lands. Ranged moves only list. A flag is
where to look, frame by frame (tools/mkstrip.py), not proof: a body that reaches with a pose (a tail, a lunge of the
neck) can land well while its middle stands still.
"""
import atexit, json, os, pathlib, re, shutil, subprocess, sys, tempfile, time
import tidy          # (a temp folder of its own, gone when it ends)
from concurrent.futures import ThreadPoolExecutor

CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
ROOT = pathlib.Path(os.path.dirname(os.path.abspath(__file__)), "..").resolve()


def kits():
    js = r"""
const fs=require('fs'),vm=require('vm'),path=require('path');const root=process.argv[1];const ctx={console,Math};vm.createContext(ctx);
for (const f of ['core','engine','moves','shellbeast-moves',...fs.readdirSync(path.join(root,'js','foes')).filter(n=>n.endsWith('-moves.js')).map(n=>'foes/'+n.slice(0,-3)),'party-moves'])
  try { vm.runInContext(fs.readFileSync(path.join(root,'js',f+'.js'),'utf8').replace(/^const /gm,'var ').replace(/^let /gm,'var '),ctx); } catch(e) {}
vm.runInContext("var O={};for(const k in KITS){const K=KITS[k];if(['hero','mage','duelist','archer','healer'].includes(k)||!K.moves)continue;O[k]=K.moves.filter(m=>MOVES[m]&&MOVES[m].blows&&MOVES[m].blows.length);}",ctx);
console.log(JSON.stringify(ctx.O));"""
    out = subprocess.run(["node", "-e", js, str(ROOT)], capture_output=True, text=True, encoding="utf-8").stdout
    return json.loads(out)


def film(kind, move):
    q = f"foes={kind}&emove={move}&wait=all&jumps=1&every=0.033333&from=0&to=7&hud=0&seed=3"
    url = f"{ROOT.as_uri()}/tools/film.html?{q}&v={int(time.time()*1000)}"
    prof = tempfile.mkdtemp(prefix="mkcontact-")
    atexit.register(shutil.rmtree, prof, ignore_errors=True)          # (2026-12-13: 80 GB of these had piled up in the temp folder)
    dom = subprocess.run([CHROME, "--headless=new", *tidy.FLAGS, "--disk-cache-size=1", f"--user-data-dir={prof}", "--allow-file-access-from-files",
                          "--virtual-time-budget=60000", "--dump-dom", url], capture_output=True, text=True, timeout=600, encoding="utf-8", errors="replace").stdout
    m = re.findall(r'<pre id="jumps">(\{.*?)</pre>', dom or "", re.S)
    if not m:
        err = re.findall(r'<pre id="err">(.*?)</pre>', dom or "", re.S)
        return {"err": (err[0][:200] if err else "no data")}
    return json.loads(m[-1].replace("&quot;", '"').replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">"))


def at(series, t):
    best = min(series, key=lambda f: abs(f[0] - t))
    return best if abs(best[0] - t) < 0.05 else None


def judge(kind, move, J):
    if "err" in J:
        return [{"kind": kind, "move": move, "err": J["err"]}]
    out = []
    for key, ld in sorted((J.get("_lands") or {}).items(), key=lambda e: e[1]["L"]):
        if ld["side"] != "enemy" or ld["move"] != move:
            continue
        A, T = J.get(str(ld["actor"])), J.get(str(ld["target"]))
        if not A or not T:
            continue
        L = ld["L"]; a, tg = at(A["s"], L), at(T["s"], L)
        if not a or not tg:
            continue
        win = [f for f in A["s"] if L - 0.5 <= f[0] <= L + 0.3]
        tx = tg[1]
        dmin = min(abs(f[1] - tx) for f in win) if win else 0
        # the moment it was nearest, counting only a real difference (6 px or more nearer than at the landing)
        near = min(win, key=lambda f: abs(f[1] - tx))[0] - L if win and abs(a[1] - tx) - dmin >= 6 else 0
        prev, nxt = at(A["s"], L - 0.034), at(A["s"], L + 0.034)
        vel = ((abs(nxt[1] - tx) - abs(prev[1] - tx)) / 0.068) if prev and nxt else 0          # + : moving away from the target
        r = {"kind": kind, "move": move, "bi": ld["bi"], "L": L, "ranged": ld["ranged"], "dist": round(abs(a[1] - tx)), "reach": ld["reach"],
             "gap": round(abs(a[1] - ld["strike"])), "excess": round(abs(a[1] - tx) - dmin), "near": round(near, 2), "vel": round(vel), "lift": round(tg[2] - a[2])}
        flags = []
        if not ld["ranged"]:
            if r["gap"] > 14: flags.append("not at its strike point (%d px off)" % r["gap"])
            if abs(r["near"]) > 0.1: flags.append("%d px nearer %+.2f s from the landing" % (r["excess"], r["near"]))
            if r["vel"] > 120: flags.append("moving away at the landing (%d px/s)" % r["vel"])
        r["flags"] = flags
        out.append(r)
    if not out:
        out.append({"kind": kind, "move": move, "err": "no blow landed in 7 s"})
    return out


def main():
    args = sys.argv[1:]
    if "--out" in args:
        i = args.index("--out"); args = args[:i] + args[i + 2:]
    only = [a for a in args if not a.startswith("--")]
    K = kits()
    if only:
        K = {k: v for k, v in K.items() if k in only[0].split(",")}
    jobs = [(k, m) for k, ms in K.items() for m in ms]
    print(len(jobs), "moves to film", file=sys.stderr)
    res = []
    with ThreadPoolExecutor(4) as ex:
        for r in ex.map(lambda j: judge(j[0], j[1], film(*j)), jobs):
            res.extend(r)
    outp = sys.argv[sys.argv.index("--out") + 1] if "--out" in sys.argv else None
    if outp:
        json.dump(res, open(outp, "w"), indent=0)
    for r in res:
        if r.get("err"):
            print(f"{r['kind']:12} {r['move']:16} ?  {r['err']}")
        elif r["flags"]:
            print(f"{r['kind']:12} {r['move']:16} blow {r['bi']}  dist {r['dist']:4}  " + "; ".join(r["flags"]))
    bad = sum(1 for r in res if r.get("flags"))
    print(f"{len(res)} blows, {bad} flagged, {sum(1 for r in res if r.get('err'))} not filmed")


if __name__ == "__main__":
    main()
