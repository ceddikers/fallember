"""The better strings, horn, oboe and flute (2026-12-14), from VSCO 2 Community Edition by Versilian Studios (CC0).

    python tools/mkvsco2.py <folder>        then tools/mkmusicpacks.py
    <folder> holds vln, vla, vc, svln, horn, oboe, flute: the .wav files of Strings/Violin Section/susVib, Viola Section/susvib, Cello Section/susvib,
    Solo Violin/Arco Vib, Brass/F Horn/sus, Woodwinds/Oboe/Vib and Woodwinds/Flute/expvib from https://github.com/sgossner/VSCO-2-CE

Until then each note had one recording, and for the horn, cellos and oboe it was the softest one there is. Now a note has a soft and a loud recording
(lay 0 and 1; js/score.js takes the one that fits how hard it is played, and goes from one to the other over a swell). svln is new: one violinist.
The flute keeps its notes and gets a second set that swells, for long notes (lay 2). The horn has nothing between C4 and D5, so four notes there are made
from its neighbours, moved in pitch without moving the sound of the bell. Violins are in stereo, the rest are seated by the player.
Also points 'piano' at the concert grand, at the old piano's loudness.
"""
import json, os, re, shutil, subprocess, sys
import numpy as np

SRC, SR = sys.argv[1], 32000
OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'music', 'samples'))
path = os.path.join(OUT, 'index.json')
index = json.load(open(path, encoding='utf-8'))
PC = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
WEIGH = 'highpass=f=90:p=1,treble=g=4:f=1700'


def run(args, data=None):
    return subprocess.run(['ffmpeg', '-v', 'error'] + args, input=data, capture_output=True, check=True).stdout


def read(f, af='anull', ch=2):
    return np.frombuffer(run(['-i', f, '-af', af, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-']), '<f4').reshape(-1, ch).astype('f8')


def filt(x, af):
    ch = x.shape[1]
    return np.frombuffer(run(['-f', 'f32le', '-ar', str(SR), '-ac', str(ch), '-i', '-', '-af', af, '-f', 'f32le', '-ac', str(ch), '-ar', str(SR), '-'], x.astype('<f4').tobytes()), '<f4').reshape(-1, ch).astype('f8')


def loud(x, a=0.0, n=1.6):
    """Decibels, weighted roughly the way ears weigh them."""
    y = filt(x, WEIGH)[int(a * SR):int((a + n) * SR)]
    return 10 * np.log10((y ** 2).mean() + 1e-12)


def old_loud(inst):
    """The median loudness of an instrument as the game had it, so the songs' balances still hold."""
    L = []
    for n in index[inst]['notes']:
        a = max(0, n.get('on') or 0)
        L.append(loud(read(os.path.join(OUT, n['f']), ch=1), a, 1.6 if index[inst]['kind'] == 'sus' else 0.4))
    return float(np.median(L))


def cents(x, m):
    """How far a note is from its pitch, vibrato averaged out."""
    y = x.mean(1)[int(0.5 * SR):int(3.5 * SR)]
    F, hz = abs(np.fft.rfft(y * np.hanning(len(y)))) ** 2, np.fft.rfftfreq(len(y), 1 / SR)
    f0, a, b = 440 * 2 ** ((m - 69) / 12), 0, 0
    for h in range(1, 7):
        w = (hz > f0 * h * 2 ** (-55 / 1200)) & (hz < f0 * h * 2 ** (55 / 1200))
        if F[w].sum() > 0:
            c = 1200 * np.log2(hz[w] / (f0 * h)); k = F[w].sum() ** 0.5 / F[w].sum()
            a += (F[w] * c).sum() * k; b += F[w].sum() * k
    return a / b


def cut(x, quick, keep):
    """Starts a note where it speaks. A slow soft start is brought forward and its first moments lifted, or a tune played softly would lag."""
    e = np.sqrt(np.convolve((x ** 2).mean(1), np.ones(1280) / 1280, 'same'))
    ref = np.median(e[int(0.8 * SR):int(5 * SR)])
    t = int(np.argmax(e > ref * 0.5))
    x = x[max(0, t - int(quick * SR)):][:int(keep * SR)].copy()
    e = np.sqrt(np.convolve((x ** 2).mean(1), np.ones(1280) / 1280, 'same'))
    n = int(0.5 * SR)
    g = np.clip(ref * np.minimum(1, 0.3 + 0.7 * np.arange(n) / (0.1 * SR)) / np.maximum(e[:n], ref * 0.05), 1, 2.2)
    g = np.convolve(np.pad(1 + (g - 1) * (1 - np.arange(n) / n), 500, 'edge'), np.ones(1001) / 1001, 'valid')
    x[:n] *= g[:, None]
    x[:120] *= np.linspace(0, 1, 120)[:, None]
    o = int(0.25 * SR)
    x[-o:] *= np.linspace(1, 0, o)[:, None]
    return x


def shift(x, st):
    return filt(x, 'rubberband=pitch=%.6f:formant=preserved:pitchq=quality' % 2 ** (st / 12))[:len(x)]


PLAN = {  # where the files' octaves start, which layers are soft and loud, seconds kept, stereo, seconds before it speaks, denoise for the soft ones
    'vln': (12, ['v1'], ['v2'], 5.5, 2, 0.06), 'vla': (12, ['v1'], ['v2'], 5.5, 1, 0.05), 'vc': (12, ['v1'], ['v3'], 5.5, 1, 0.05),
    'svln': (0, ['p'], ['f'], 6.5, 2, 0.05), 'horn': (12, ['v2', 'v1'], ['v4', 'v3', 'v1'], 5.5, 1, 0.04), 'oboe': (12, ['v1'], ['v3'], 5.0, 1, 0.03),
    'flute': (12, [], ['v1'], 6.0, 1, 0.05),
}
for inst, (up, soft, hard, keep, ch, quick) in PLAN.items():
    want = old_loud(inst) if inst in index and inst != 'svln' else old_loud('vln') if inst == 'svln' and 'was' not in index.get('vln', {}) else index['vln']['was']
    d = os.path.join(SRC, inst)
    by = {}
    for f in sorted(os.listdir(d)):
        k = re.search(r'_([A-G])(#?)(\d)_(v\d|p|f)', f) or re.search(r'_([A-G])(#?)(\d)_(v\d)', f)
        by.setdefault(12 * (int(k[3]) + 1) + PC[k[1]] + (k[2] == '#') + up, {}).setdefault(k[4], f)
    made = []
    for lay, names in ((0, soft), (1, hard)):
        if not names:
            continue
        for m, files in sorted(by.items()):
            f = next((files[n] for n in names if n in files), None)
            if not f:
                continue
            x = read(os.path.join(d, f), 'highpass=f=35' + (',afftdn=nr=9:nf=-58:tn=1' if lay == 0 and inst != 'horn' else ''))
            if ch == 1:
                x = x[:, [int(np.argmax((x ** 2).mean(0)))]]          # one microphone, not both added up, which hollows the sound
            x = cut(x, quick, keep)
            made.append([m, 2 if inst == 'flute' else lay, f, x, round(float(np.clip(cents(x, m), -30, 30)))])
    if inst == 'horn':
        for lay in (0, 1):
            near = {r[0]: r for r in made if r[1] == lay}
            for m, frm in ((63, 60), (66, 60), (69, 74), (71, 74)):
                r = near[frm]
                made.append([m, lay, '%s moved %+d' % (r[2], m - frm), shift(r[3], m - frm), r[4]])
        made.sort(key=lambda r: (r[1], r[0]))
    if inst == 'flute':
        rows = [n for n in index['flute']['notes'] if n.get('lay') != 2]
        if 'flute2' not in {n['f'].split('/')[0] for n in index['flute']['notes']}:
            rows = [dict(n, lay=1) for n in rows]
    else:
        rows = []
    folder = 'flute2' if inst == 'flute' else inst
    shutil.rmtree(os.path.join(OUT, folder), ignore_errors=True)
    os.makedirs(os.path.join(OUT, folder))
    for lay in sorted({r[1] for r in made}):
        part = [r for r in made if r[1] == lay]
        L = np.array([loud(r[3], quick) for r in part])
        ms = np.array([r[0] for r in part])
        line = np.polyval(np.polyfit(ms, L, 1), ms)          # a little of how the instrument itself grows or thins with height is kept
        line = want + np.clip((line - line.mean()) * 0.35, -3, 3)
        for r, l, w in zip(part, L, line):
            x = r[3] * 10 ** ((w - l) / 20)
            pk = abs(x).max()
            if pk > 0.95:
                x = np.tanh(x * 1.0) if pk < 1.5 else x * 0.95 / pk
            name = '%s/%d%s.m4a' % (folder, r[0], 'sf'[lay] if lay < 2 else '')
            run(['-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(ch), '-i', '-', '-c:a', 'aac', '-b:a', '96k' if ch == 2 else '64k', os.path.join(OUT, name)], x.astype('<f4').tobytes())
            rows.append({'m': int(r[0]), 'f': name, 'tune': r[4], 'len': round(len(x) / SR, 2), 'src': r[2], 'on': round(quick, 3), 'db': 0, 'lay': lay})
        print(inst, lay, [r[0] for r in part], 'tune', [r[4] for r in part], 'levels before %.0f..%.0f' % (L.min(), L.max()))
    index[inst] = {'kind': 'sus', 'clear': 0.55, 'was': round(want, 2), 'notes': rows}

# the piano: the concert grand's two recordings, soft and loud, where the old one had a single dull one
if not index['piano'].get('split'):
    want = old_loud('piano')
    have = float(np.median([loud(read(os.path.join(OUT, n['f']), ch=1), 0, 0.4) for g in ('grand', 'grandf') for n in index[g]['notes']]))
    index['piano'] = {'kind': 'hit', 'clear': 1, 'split': 1, 'gain': round(10 ** ((want - have) / 20), 3), 'notes': [dict(n, lay=l) for l, g in enumerate(('grand', 'grandf')) for n in index[g]['notes']]}
    print('piano gain', index['piano']['gain'])
json.dump(index, open(path, 'w', encoding='utf-8', newline='\n'), indent=1)
