# The game's pictures as lossless WebP (2026-12-23): python tools/webpart.py
# js/cutscenes-data.js, portraits-bust.js, portraits-data.js and art2-data.js hold their pictures as base64 PNG, 22.7 MB of the 41 MB that has to
# arrive before the title. As lossless WebP the same pixels take 9.3 MB. Each one is read back and compared, pixel for pixel, before it is kept.
# Run it after mkportraits.py, mkcutscenes.py or mkart2.py (they write PNG); pictures already converted are left as they are.
import re, base64, io, sys, concurrent.futures as cf
from pathlib import Path
from PIL import Image
FILES = ["cutscenes-data.js", "portraits-bust.js", "portraits-data.js", "art2-data.js"]
PNG = re.compile(rb"data:image/png;base64,([A-Za-z0-9+/=]+)")

def one(b):
    im = Image.open(io.BytesIO(base64.b64decode(b))); im.load()
    mode = "RGBA" if im.mode in ("RGBA", "LA") or "transparency" in im.info else "RGB"; a = im.convert(mode); o = io.BytesIO()
    a.save(o, "WEBP", lossless=True, quality=100, method=6, exact=True); w = base64.b64encode(o.getvalue())
    c = Image.open(io.BytesIO(o.getvalue())); c.load()
    return w if c.size == a.size and c.convert(mode).tobytes() == a.tobytes() and len(w) < len(b) else None

if __name__ == "__main__":
    js = Path(__file__).resolve().parent.parent / "js"
    for f in FILES:
        p = js / f; s = p.read_bytes(); found = PNG.findall(s)
        if not found: print(f, "nothing to do"); continue
        with cf.ProcessPoolExecutor(6) as ex: got = iter(list(ex.map(one, found)))
        kept = [0]
        def put(m):
            w = next(got)
            if w is None: kept[0] += 1; return m.group(0)
            return b"data:image/webp;base64," + w
        n = PNG.sub(put, s); p.write_bytes(n); print(f, len(found), "pictures", len(s) // 1000, "KB to", len(n) // 1000, "KB", ("(%d kept as PNG)" % kept[0]) if kept[0] else "")
