"""Packs music/samples into music/packs: one script per instrument, plus index.js.

    python tools/mkmusicpacks.py

The game is played by double-clicking index.html, and a browser refuses fetch() from a file:// page. A
<script> tag still loads, so each instrument's recordings are written into a script that adds them to
window.SAMPLE_BUNDLE (js/score.js reads from there). The game loads only the instruments a song uses,
when it first needs them. Run this again after adding or changing a sample.

The samples (and music/samples/CREDITS.txt) came from Gravecaller's music/samples on 2026-12-05.
"""
import base64, json, os

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.normpath(os.path.join(HERE, '..', 'music', 'samples'))
OUT = os.path.normpath(os.path.join(HERE, '..', 'music', 'packs'))
HEAD = 'window.SAMPLE_BUNDLE = window.SAMPLE_BUNDLE || { files: {} };\n'

os.makedirs(OUT, exist_ok=True)
index = json.load(open(os.path.join(SRC, 'index.json'), encoding='utf-8'))
with open(os.path.join(OUT, 'index.js'), 'w', encoding='utf-8') as f:
    f.write('// Made by tools/mkmusicpacks.py from music/samples/index.json. Do not edit.\n' + HEAD)
    f.write("window.SAMPLE_BUNDLE['index.json'] = " + json.dumps(index, separators=(',', ':')) + ';\n')
total = 0
for inst, info in index.items():
    files = {}
    for n in info['notes']:
        with open(os.path.join(SRC, n['f']), 'rb') as s:
            files[n['f']] = base64.b64encode(s.read()).decode('ascii')
    body = '// Made by tools/mkmusicpacks.py from music/samples/%s. Do not edit.\n' % inst + HEAD
    body += 'Object.assign(window.SAMPLE_BUNDLE.files, ' + json.dumps(files, separators=(',', ':')) + ');\n'
    with open(os.path.join(OUT, inst + '.js'), 'w', encoding='ascii') as f:
        f.write(body)
    total += len(body)
print('%d instruments, %.1f MB in music/packs' % (len(index), total / 1e6))
