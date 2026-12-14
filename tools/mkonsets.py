"""Measures every pitched recording and writes two numbers into music/samples/index.json.

    python tools/mkonsets.py        then tools/mkmusicpacks.py

on: how long a held note takes to speak (seconds to half its level). db: how loud the note sounds next to the middle one of its
instrument (decibels, weighted the way ears weigh them). The recordings were never matched: two notes of the horn are 16 dB apart.
js/score.js uses both for songs that ask (o.quick and o.even, set by House.song in js/songs/house.js), so a fast tune on slow
bows lands on the beat, and a tune keeps its level as it goes up and down. Older songs play as they always did.
"""
import json, os, subprocess
import numpy as np

SRC = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'music', 'samples'))
path = os.path.join(SRC, 'index.json')
index = json.load(open(path, encoding='utf-8'))
for inst, info in index.items():
    if all(n.get('m') is None for n in info['notes']) or info['kind'] not in ('sus', 'hit'):
        continue
    sus, loud = info['kind'] == 'sus', []
    for n in info['notes']:
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(SRC, n['f']), '-af', 'highpass=f=90:p=1,treble=g=4:f=1700', '-ac', '1', '-ar', '32000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
        x, a = np.frombuffer(raw, '<f4'), 0
        if sus:
            e = np.sqrt(np.convolve(x ** 2, np.ones(800) / 800, 'same'))
            n['on'] = round(min(0.4, float(np.argmax(e > np.median(e[9600:64000]) * 0.5)) / 32000), 3)
            a = int(max(0, n['on'] - 0.03) * 32000)
        body = x[a:a + (25600 if sus else 12800)]
        loud.append(10 * np.log10(float((body ** 2).mean()) + 1e-9))
    mid = float(np.median(loud))
    for n, v in zip(info['notes'], loud):
        n['db'] = round(v - mid, 1)
json.dump(index, open(path, 'w', encoding='utf-8', newline='\n'), indent=1)
print('done')
