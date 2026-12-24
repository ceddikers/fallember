"""Packs music/samples into music/packs: one script per instrument, plus index.js.

    python tools/mkmusicpacks.py

The game is played by double-clicking index.html, and a browser refuses fetch() from a file:// page. A
<script> tag still loads, so each instrument's recordings are written into a script that adds them to
window.SAMPLE_BUNDLE (js/score.js reads from there). The game loads only the instruments a song uses,
when it first needs them. Run this again after adding or changing a sample.

The samples (and music/samples/CREDITS.txt) came from Gravecaller's music/samples on 2026-12-05.
"""
import base64, hashlib, json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.normpath(os.path.join(HERE, '..', 'music', 'samples'))
OUT = os.path.normpath(os.path.join(HERE, '..', 'music', 'packs'))
HEAD = 'window.SAMPLE_BUNDLE = window.SAMPLE_BUNDLE || { files: {} };\n'

os.makedirs(OUT, exist_ok=True)
index = json.load(open(os.path.join(SRC, 'index.json'), encoding='utf-8'))
with open(os.path.join(OUT, 'index.js'), 'w', encoding='utf-8', newline='\n') as f:
    f.write('// Made by tools/mkmusicpacks.py from music/samples/index.json. Do not edit.\n' + HEAD)
    f.write("window.SAMPLE_BUNDLE['index.json'] = " + json.dumps(index, separators=(',', ':')) + ';\n')
total, stamp = 0, hashlib.sha1(json.dumps(index, sort_keys=True).encode())
# recordings that belong to an instrument but sit in a folder of their own (the flute's long notes) get a pack by that folder's name
packs = {}
for inst, info in index.items():
    for n in info['notes']:
        packs.setdefault(n['f'].split('/')[0], {'notes': {}})['notes'][n['f']] = n
# Finished mixes use the same lazy, file://-safe transport as individual notes.
packs['first-light'] = {'notes': {'hybrid': {'f': 'first-light/hybrid.mp3'}}}
for inst, info in ((k, {'notes': list(v['notes'].values())}) for k, v in packs.items()):
    files = {}
    for n in info['notes']:
        if n['f'].split('/')[0] != inst:          # shares another instrument's recordings (the piano is the concert grand's)
            continue
        with open(os.path.join(SRC, n['f']), 'rb') as s:
            files[n['f']] = base64.b64encode(s.read()).decode('ascii')
    body = '// Made by tools/mkmusicpacks.py from music/samples/%s. Do not edit.\n' % inst + HEAD
    body += 'Object.assign(window.SAMPLE_BUNDLE.files, ' + json.dumps(files, separators=(',', ':')) + ');\n'
    with open(os.path.join(OUT, inst + '.js'), 'w', encoding='ascii', newline='\n') as f:
        f.write(body)
    total += len(body)
    stamp.update(body.encode('ascii'))
for f in os.listdir(OUT):
    if f.endswith('.js') and f != 'index.js' and f[:-3] not in packs:
        os.remove(os.path.join(OUT, f))
print('%d instruments, %.1f MB in music/packs' % (len(index), total / 1e6))
# js/music.js asks for the packs by this stamp, so a browser never goes on using old ones it kept
MUSIC = os.path.normpath(os.path.join(HERE, '..', 'js', 'music.js'))
js = open(MUSIC, encoding='utf-8', newline='').read()
new, n = re.subn(r"const PACKS = '[0-9a-f]*'", "const PACKS = '%s'" % stamp.hexdigest()[:8], js)
assert n == 1, 'js/music.js: no PACKS line'
if new != js:
    open(MUSIC, 'w', encoding='utf-8', newline='').write(new)
