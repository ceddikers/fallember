"""Makes the concert grand (music/samples/grand, soft, and grandf, louder) from the Salamander Grand Piano.

    python tools/mkgrand.py <folder with the .flac files>        then tools/mkmusicpacks.py

Salamander Grand Piano V3 by Alexander Holm, CC BY 3.0, the sfz edition at https://github.com/sfzinstruments/SalamanderGrandPiano
(Samples/A4v6.flac and so on; here the sharps are saved as As4, Ds4, Fs4). Two of its sixteen loudnesses, 6 and 10. Each note starts where
the hammer lands, keeps both sides, gets a little more of its top and less of its bottom, and is brought near the loudness of its neighbours.
"""
import json, os, re, subprocess, sys
import numpy as np

SRC, SR, PC = sys.argv[1], 32000, {'A': 9, 'C': 0, 'Ds': 3, 'Fs': 6}
OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'music', 'samples'))
path = os.path.join(OUT, 'index.json')
index = json.load(open(path, encoding='utf-8'))


def read(f, af, ch):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-af', af, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, '<f4').reshape(-1, ch).astype('f8')


for inst, layer in (('grand', 6), ('grandf', 10)):
    os.makedirs(os.path.join(OUT, inst), exist_ok=True)
    got = []
    for f in os.listdir(SRC):
        k = re.fullmatch(r'(A|C|Ds|Fs)(\d)v%d\.flac' % layer, f)
        m = k and 12 * (int(k[2]) + 1) + PC[k[1]]
        if m and 27 <= m <= 90:
            x = read(os.path.join(SRC, f), 'highpass=f=30,bass=g=-2.5:f=130,treble=g=6:f=2300,treble=g=2:f=6500', 2)
            mid, side = (x[:, :1] + x[:, 1:]) / 2, (x[:, :1] - x[:, 1:]) / 2          # recorded very wide, right over the strings: brought in by a third
            x = np.hstack([mid + side * 0.68, mid - side * 0.68])
            on = int(np.argmax(abs(x).max(1) > abs(x).max() * 0.08))
            x = x[max(0, on - 64):][:int((8.5 if m < 72 else 6.5) * SR)]
            x[:48] *= np.linspace(0, 1, 48)[:, None]
            n = int(1.5 * SR)
            x[-n:] *= (np.cos(np.linspace(0, np.pi, n)) * 0.5 + 0.5)[:, None]
            got.append((m, f, x, 10 * np.log10((x[:int(0.6 * SR)] ** 2).mean())))
    got.sort(key=lambda g: g[0])
    ms, dbs = np.array([g[0] for g in got]), np.array([g[3] for g in got])
    line = np.polyval(np.polyfit(ms, dbs, 2), ms)          # how loud the whole keyboard is, smoothed: a note that sticks out is brought back to it
    rows = []
    for (m, f, x, db), want in zip(got, line):
        x = x * 10 ** ((want - db) * 0.8 / 20) * 10 ** ((-22 - line.mean()) / 20)
        x = x / max(1, abs(x).max() / 0.97)
        name = '%s/%d.m4a' % (inst, m)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'aac', '-b:a', '112k', os.path.join(OUT, name)], input=x.astype('<f4').tobytes(), check=True)
        rows.append({'m': int(m), 'f': name, 'tune': 0, 'len': round(len(x) / SR, 2), 'src': 'Salamander ' + f})
    index[inst] = {'kind': 'hit', 'clear': 1, 'notes': rows}
    print(inst, [r['m'] for r in rows], 'spread before %.1f dB' % np.ptp(dbs - line))
json.dump(index, open(path, 'w', encoding='utf-8', newline='\n'), indent=1)
