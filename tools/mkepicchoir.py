"""Makes the game's recorded choir from epic-choir, then run tools/mkmusicpacks.py.

    python -I tools/mkepicchoir.py <folder the four epic-choir zips were unpacked into>

epic-choir (github.com/thepok/epic-choir, CC BY 4.0) is 20 real singers holding ah, oh, oo, ee and eh, recorded for
the VocalSet dataset. The game keeps the women and the men, loud "ah", medium "oh" and loud "eh", one note a whole tone:
music/samples/choirwa, choirwo, choirwe (women) and choirma, choirmo, choirme (men). They sing no words; changing the
vowel from note to note (js/songs/house.js, sing) is what makes them sound as if they were.
"""
import json, os, re, subprocess, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, '..', 'music', 'samples'))
SRC = os.path.join(sys.argv[1], 'samples')
PC = {'C': 0, 'Cs': 1, 'D': 2, 'Ds': 3, 'E': 4, 'F': 5, 'Fs': 6, 'G': 7, 'Gs': 8, 'A': 9, 'As': 10, 'B': 11}
KEEP = 5.6      # seconds of each note
LEVEL = -19.0   # dB, every note brought to the same loudness


def notes(part, vowel, dyn):
    got = {}
    for f in os.listdir(os.path.join(SRC, part)):
        m = re.fullmatch(r'%s_%s_%s_([A-G]s?)(\d)\.wav' % (part, vowel, dyn), f)
        if m:
            got[12 * (int(m[2]) + 1) + PC[m[1]]] = os.path.join(SRC, part, f)
    return got


SR = 32000


def load(path):
    """The recording with the edge off its top, as its makers advise."""
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-af', 'treble=g=-2:f=6000', '-ar', str(SR), '-ac', '2', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, '<f4').reshape(-1, 2).astype('f8')


def tidy(x):
    """Singers swell into a note over a third of a second, which is late in a fast song. The note starts where the voices are
    already in, and its first moments are brought up to the level of the rest."""
    m = np.sqrt(np.convolve((x ** 2).mean(1), np.ones(1600) / 1600, 'same'))
    ref = np.median(m[int(0.6 * SR):int(4 * SR)])
    a = max(0, int(np.argmax(m > ref * 0.4)) - int(0.035 * SR))
    x, m = x[a:a + int(KEEP * SR)], m[a:a + int(KEEP * SR)]
    n = int(0.7 * SR)
    want = np.minimum(1, 0.35 + 0.65 * np.arange(n) / (0.09 * SR))
    g = np.ones(len(x))
    g[:n] = np.clip(want * ref / np.maximum(m[:n], ref * 0.05), 0.2, 2.4)
    g[:n] = np.maximum(g[:n] * (1 - np.arange(n) / n) ** 0.3 + 1 - (1 - np.arange(n) / n) ** 0.3, 0.2)
    g = np.convolve(np.pad(g, 400, 'edge'), np.ones(801) / 801, 'valid')
    x = x * g[:, None]
    x[:160] *= np.linspace(0, 1, 160)[:, None]
    out = int(0.25 * SR)
    x[-out:] *= np.linspace(1, 0, out)[:, None]
    body = np.sqrt((x[int(0.2 * SR):int(3 * SR)] ** 2).mean())
    return np.tanh(x * 10 ** (LEVEL / 20) / body * 1.0)


index_path = os.path.join(OUT, 'index.json')
index = json.load(open(index_path, encoding='utf-8'))
for side, low, high, split in (('w', 'A', 'S', 66), ('m', 'B', 'T', 55)):
    for v, vowel, dyn in (('a', 'ah', 'f'), ('o', 'oh', 'mf'), ('e', 'eh', 'f')):
        inst = 'choir' + side + v
        os.makedirs(os.path.join(OUT, inst), exist_ok=True)
        lo, hi, rows = notes(low, vowel, dyn), notes(high, vowel, dyn), []
        for m in sorted(set(lo) | set(hi)):
            src = lo.get(m) if (m < split or m not in hi) else hi[m]
            if src is None:
                src = hi[m]
            f = '%s/%d.m4a' % (inst, m)
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'aac', '-b:a', '80k', os.path.join(OUT, f)], input=tidy(load(src)).astype('<f4').tobytes(), check=True)
            rows.append({'m': m, 'f': f, 'tune': 0, 'len': KEEP, 'src': 'epic-choir ' + os.path.basename(src)})
        index[inst] = {'kind': 'sus', 'notes': rows}
        print(inst, [r['m'] for r in rows])
json.dump(index, open(index_path, 'w', encoding='utf-8', newline='\n'), indent=1)
