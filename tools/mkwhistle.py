"""Makes the whistle (music/samples/whistle): somebody whistling with their lips, for the secret boss's songs (plan 51, step 8).

    python tools/mkwhistle.py        then tools/mkmusicpacks.py

Made here from nothing, not recorded and not downloaded. A lip whistle is very nearly one pure tone; what makes it sound like a person is what
goes wrong with it: the pitch wanders a few hundredths of a half step and settles at the start, the loudness trembles, a little of the octave
over it comes and goes, and air is heard round the note. The slow wobble a whistler adds on long notes is left to the song (o.vib).
"""
import json, os, subprocess
import numpy as np

SR, OUT = 32000, os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'music', 'samples'))
path = os.path.join(OUT, 'index.json')
index = json.load(open(path, encoding='utf-8'))
os.makedirs(os.path.join(OUT, 'whistle'), exist_ok=True)


def wander(rng, n, hz):
    """a slow random walk round nothing, about 1 high, that changes about hz times a second"""
    k = max(4, int(n / SR * hz) + 4)
    x = np.interp(np.linspace(0, k - 1, n), np.arange(k), rng.standard_normal(k))
    w = max(3, int(SR / hz / 2)); h = np.hanning(w); x = np.convolve(x, h / h.sum(), 'same')
    return x / (x.std() + 1e-9)


rows = []
for m in range(64, 98, 3):
    rng, n = np.random.default_rng(m), int(5.2 * SR)
    f0 = 440 * 2 ** ((m - 69) / 12); t = np.arange(n) / SR
    cents = 4 * wander(rng, n, 3) + 2.2 * wander(rng, n, 9) - 26 * np.exp(-t / 0.035)
    ph = 2 * np.pi * np.cumsum(f0 * 2 ** (cents / 1200)) / SR
    amp = (1 - np.exp(-t / 0.022)) * (1 + 0.05 * wander(rng, n, 5) + 0.03 * wander(rng, n, 14))
    tone = np.sin(ph) + 0.035 * (1 + 0.5 * wander(rng, n, 4)) * np.sin(2 * ph + 0.6) + 0.008 * np.sin(3 * ph)
    # the air: noise in a narrow band round the note, and a little wide hiss, louder as the note starts
    sp, fr = np.fft.rfft(rng.standard_normal(n)), np.fft.rfftfreq(n, 1 / SR)
    near = np.fft.irfft(sp * np.exp(-0.5 * ((fr - f0) / (f0 * 0.09)) ** 2), n); near /= near.std()
    hiss = np.fft.irfft(sp * np.exp(-0.5 * ((fr - 4200) / 1700) ** 2), n); hiss /= hiss.std()
    puff = 1 + 2.5 * np.exp(-t / 0.05)
    x = amp * (tone + 0.045 * near) + 0.009 * hiss * puff * (1 - np.exp(-t / 0.008))
    x[-int(0.5 * SR):] *= np.cos(np.linspace(0, np.pi / 2, int(0.5 * SR))) ** 2
    x *= 0.22 / np.sqrt((x ** 2).mean()); x /= max(1, abs(x).max() / 0.97)
    name = 'whistle/%d.m4a' % m
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'aac', '-b:a', '80k', os.path.join(OUT, name)], input=x.astype('<f4').tobytes(), check=True)
    rows.append({'m': m, 'f': name, 'tune': 0, 'len': 5.2, 'src': 'made by tools/mkwhistle.py', 'on': 0.03, 'db': 0})
index['whistle'] = {'kind': 'sus', 'clear': 1, 'notes': rows}
json.dump(index, open(path, 'w', encoding='utf-8', newline='\n'), indent=1)
print('whistle', [r['m'] for r in rows])
