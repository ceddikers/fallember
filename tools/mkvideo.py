"""Films a fight with its sound: the picture, the sound effects and the music, as the game plays them. Makes an .mp4.

    python tools/mkvideo.py out.mp4 "fight=nobody3&with=mage,duelist&from=10&to=60&..." [songs to load, with commas]

The query is tools/film.html's. It runs in headless Chrome, one picture at a time, 30 to a second of real time (slow motion is filmed slow). The sounds
and the notes are laid on an OfflineAudioContext whose clock is the film's own, so they fall where they would in the game, at the game's levels.
"""
import http.server, os, re, shutil, subprocess, sys, tempfile, threading
import tidy          # (a temp folder of its own, gone when it ends)

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
CHROME = next(p for p in (r'C:\Program Files\Google\Chrome\Application\chrome.exe', r'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe') if os.path.exists(p))
out, q, songs = sys.argv[1], sys.argv[2], (sys.argv[3] if len(sys.argv) > 3 else '')
FPS, done, tmp = 30, threading.Event(), tempfile.mkdtemp(prefix='mkvideo-')
count = [0]

INIT = """
const VID = { t: 0, n: 0, on: false, post: (p, b) => fetch('/' + p, { method: 'POST', body: b }) };
window.onerror = (m, f, l) => { VID.post('log', 'ERROR ' + m + ' ' + l); }; window.onunhandledrejection = e => VID.post('fail', String(e.reason && e.reason.stack || e.reason));
async function vidInit() {
  if (document.readyState !== 'complete') await new Promise(ok => addEventListener('load', ok)); await new Promise(ok => setTimeout(ok, 50));
  SCORE.packs = '../music/packs/'; Music.preloading = true; for (const id of SONGLIST) await Score.need(id);
  const ac = new OfflineAudioContext(2, Math.ceil(44100 * ((num('to', 6) - num('from', 0)) * 1.7 + 6)), 44100); Object.defineProperty(ac, 'currentTime', { get: () => VID.t });
  VID.ac = ac; window.setTimeout = () => 0;          // (an old song's way out is taken apart some seconds later: not before it has been heard)
}
async function vidFrame(cv) {
  if (!VID.on) { VID.on = true; Sfx.attach(VID.ac); }          // (nothing from before the first picture is heard)
  Music.update(); const b = await new Promise(ok => cv.toBlob(ok, 'image/png')); await VID.post('frame', b); VID.n++; VID.t = VID.n / FPSN;
}
async function vidDone() {
  const b = await VID.ac.startRendering(), N = Math.min(b.length, Math.ceil(VID.t * 44100)), d = new Int16Array(N * 2), x = b.getChannelData(0), y = b.getChannelData(1);
  for (let j = 0; j < N; j++) { d[2 * j] = Math.max(-1, Math.min(1, x[j])) * 32767; d[2 * j + 1] = Math.max(-1, Math.min(1, y[j])) * 32767; }
  await VID.post('audio', d.buffer);
}
"""


def page():
    s = open(os.path.join(ROOT, 'tools', 'film.html'), encoding='utf-8').read()

    def sub(a, b):
        nonlocal s
        assert s.count(a) == 1, (a, s.count(a))
        s = s.replace(a, b)
    s = re.sub(r'<script src="\.\./js/songs/[^>]*></script>\s*', '', s)
    every = ''.join('<script src="../js/songs/%s.js"></script>\n' % n for n in re.findall(r'src="js/songs/([\w-]+)\.js', open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()))
    s = re.sub(r'(<script src="\.\./js/music\.js)', lambda m: every + m[1], s, count=1)
    sub('const times = Q.has', INIT.replace('SONGLIST', repr([x for x in songs.split(',') if x])).replace('FPSN', str(FPS)) + '\nconst times = Q.has')
    sub('\nfor (const T of times) {', '\n(async () => { await vidInit();\nfor (const T of times) {')
    sub('  if (KEYS) drawKeys(App.ctx, F.t);', '  if (KEYS) drawKeys(App.ctx, F.t);\n  await vidFrame(c);')
    sub('\nif (REAL && !DUMP && i) {', '\nawait vidDone(); return;\nif (REAL && !DUMP && i) {')
    i = s.rindex('</script>')
    return (s[:i] + '})();\n' + s[i:]).encode('utf-8')


class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a): super().__init__(*a, directory=ROOT)
    def log_message(s, *a): pass

    def do_GET(s):
        if not s.path.startswith('/tools/_video.html'):
            return super().do_GET()
        b = page(); s.send_response(200); s.send_header('content-type', 'text/html; charset=utf-8'); s.end_headers(); s.wfile.write(b)

    def do_POST(s):
        b = s.rfile.read(int(s.headers.get('content-length') or 0)); n = s.path[1:]
        if n == 'frame':
            video.stdin.write(b); count[0] += 1
            if count[0] % 300 == 0: print(count[0], 'pictures', flush=True)
        elif n == 'audio':
            open(os.path.join(tmp, 'a.pcm'), 'wb').write(b); done.set()
        else:
            print(b.decode('utf-8', 'replace')[:500], flush=True)
            if n == 'fail': done.set()
        s.send_response(200); s.end_headers()


video = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'png', '-framerate', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', os.environ.get('CRF', '21'), '-pix_fmt', 'yuv420p', os.path.join(tmp, 'v.mp4')], stdin=subprocess.PIPE)
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
url = 'http://127.0.0.1:%d/tools/_video.html?%s&real=1&every=%.6f' % (srv.server_port, q, 1 / FPS)
chrome = subprocess.Popen([CHROME, '--headless=new', *tidy.FLAGS, '--user-data-dir=' + os.path.join(tmp, 'p'), '--disable-background-timer-throttling', url], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
ok = done.wait(3000); chrome.terminate(); chrome.wait(); video.stdin.close(); video.wait()
pcm = os.path.join(tmp, 'a.pcm')
if ok and os.path.exists(pcm):
    L = count[0] / FPS
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', os.path.join(tmp, 'v.mp4'), '-f', 's16le', '-ar', '44100', '-ac', '2', '-i', pcm, '-c:v', 'copy', '-af', 'afade=t=out:st=%.2f:d=2' % (L - 2), '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out], check=True)
    print('%s: %.1f s, %.1f MB' % (out, L, os.path.getsize(out) / 1e6))
else:
    print('FAILED after', count[0], 'pictures')
shutil.rmtree(tmp, ignore_errors=True)
