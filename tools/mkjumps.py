"""Finds animation pops: a part of a fighter that snaps in one frame instead of moving.

    python tools/mkjumps.py "fight=stranger&with=archer,healer&auto=1" [seconds=90] [seeds=1]

It plays the fight in headless Chrome through tools/film.html (&jumps=1: no pictures), 30 frames a second,
records every fighter's place and pose channels each frame, and lists the frames where something jumped:
one big step with the frames on both sides nearly still. Grouped by fighter, what it was doing (move:blow,
r:reaction, fall, or idle) and the channels, so a key that is too short or a pose that is swapped in whole
shows up as one line with its count. A pop is not always a mistake (a blink, a key meant to snap on impact),
so read the list; don't just drive it to zero. A channel's size is how far it moves across all of the
fighter's poses; the frames around a blow's landing are left out (JUMPS_LANDS=1 keeps them).
"""
import atexit, json, os, pathlib, re, shutil, subprocess, sys, tempfile, time
import tidy          # (a temp folder of its own, gone when it ends)
from collections import defaultdict

CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
ROOT = pathlib.Path(os.path.dirname(os.path.abspath(__file__)), "..").resolve()


def film(q, secs, seed):
    url = f"{ROOT.as_uri()}/tools/film.html?{q}&seed={seed}&jumps=1&every=0.033333&from=0&to={secs}&hud=0&v={int(time.time())}"
    prof = tempfile.mkdtemp(prefix="mkjumps-")
    atexit.register(shutil.rmtree, prof, ignore_errors=True)          # (2026-12-13: 80 GB of these had piled up in the temp folder)
    dom = subprocess.run([CHROME, "--headless=new", *tidy.FLAGS, "--disk-cache-size=1", f"--user-data-dir={prof}", "--virtual-time-budget=60000", "--dump-dom", url],
                         capture_output=True, text=True, timeout=600, encoding="utf-8", errors="replace").stdout
    m = re.findall(r'<pre id="jumps">(\{.*?)</pre>', dom or "", re.S)
    if not m:
        err = re.findall(r'<pre id="err">(.*?)</pre>', dom or "", re.S)
        sys.exit("no data in the page" + (": " + err[0][:300] if err else ""))
    return json.loads(m[-1].replace("&quot;", '"').replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">"))


def pops(series, get, rng, floor, ratio=0.2):
    """Frames i where the step into i is big and the steps on both sides are small."""
    out = []
    for i in range(1, len(series) - 1):
        if series[i][0] - series[i - 1][0] > 0.05 or series[i + 1][0] - series[i][0] > 0.05:
            continue
        a, b, c = get(series[i - 1]), get(series[i]), get(series[i + 1])
        if a is None or b is None or c is None:
            continue
        d = abs(b - a)
        if d >= max(floor, 0.3 * rng) and abs(c - b) <= ratio * d:
            # and the step before it was still too (a swing that ends hard is fine: it was moving)
            if i >= 2 and get(series[i - 2]) is not None and abs(a - get(series[i - 2])) > ratio * d:
                continue
            out.append(i)
    return out


LANDS = os.environ.get("JUMPS_LANDS") == "1"          # JUMPS_LANDS=1: count the frames around a blow's landing too


def main():
    q = sys.argv[1]
    secs = float(sys.argv[2]) if len(sys.argv) > 2 else 90
    seeds = int(sys.argv[3]) if len(sys.argv) > 3 else 1
    groups = defaultdict(lambda: {"n": 0, "t": [], "d": 0})
    for seed in range(1, seeds + 1):
        data = film(q, secs, seed)
        for uid, r in data.items():
            if uid == "_lands":          # where each blow landed (tools/mkcontact.py), not a fighter
                continue
            S = r["s"]
            if len(S) < 4:
                continue
            chans = sorted({k for f in S for k in f[3]})
            for c in chans + ["@x", "@y"]:
                if c == "@x":
                    get = lambda f: f[1]
                elif c == "@y":
                    get = lambda f: f[2]
                else:
                    get = lambda f, c=c: f[3].get(c)
                vals = sorted(v for v in (get(f) for f in S) if v is not None)
                if not vals or len(set(vals)) <= 3:
                    continue          # (a switch, such as an arrow shown in her hand: on or off, never moving)
                rng = max(vals[int(len(vals) * 0.98) - 1] - vals[int(len(vals) * 0.02)], r.get("rng", {}).get(c, 0))
                floor = 8 if c.startswith("@") else 1e-3
                if rng < 1e-6 and not c.startswith("@"):
                    continue
                for i in pops(S, get, rng if not c.startswith("@") else 0, floor):
                    if S[i][5] and not LANDS:
                        continue          # a blow's own contact frames: a strike is meant to be fast (its smear covers it)
                    ctx0, ctx1 = S[i - 1][4].strip() or "idle", S[i][4].strip() or "idle"
                    where = ctx1 if ctx0 == ctx1 else f"{ctx0} -> {ctx1}"
                    where = re.sub(r" over$", "", where)
                    g = groups[(r["kind"], where, c)]
                    g["n"] += 1
                    g["d"] = max(g["d"], abs(get(S[i]) - get(S[i - 1])) / (rng or 1) if not c.startswith("@") else abs(get(S[i]) - get(S[i - 1])))
                    if len(g["t"]) < 3:
                        g["t"].append(f"s{seed}@{S[i][0]:.2f}")
    # one line per fighter and moment, its channels together
    lines = defaultdict(list)
    for (kind, where, c), g in groups.items():
        lines[(kind, where)].append((c, g))
    print(f"{q}: {sum(g['n'] for g in groups.values())} pops in {len(lines)} places")
    for (kind, where), L in sorted(lines.items(), key=lambda e: -sum(g["n"] for _, g in e[1])):
        n = sum(g["n"] for _, g in L)
        ch = ", ".join(f"{c} {g['d']:.0%}" if not c.startswith("@") else f"{c} {g['d']:.0f}px" for c, g in sorted(L, key=lambda e: -e[1]["d"])[:6])
        ts = sorted({t for _, g in L for t in g["t"]})[:3]
        print(f"  {n:3d}  {kind:10s} {where:34s} {ch}   ({' '.join(ts)})")


if __name__ == "__main__":
    main()
